from __future__ import annotations

from fastapi import HTTPException, status
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.models import Locale


def _get_locale_by_code(db: Session, code: str) -> Locale:
    locale = db.scalar(select(Locale).where(Locale.code == code))
    if not locale:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Locale '{code}' not found",
        )
    return locale


def _count_locales(db: Session) -> int:
    return int(db.scalar(select(func.count(Locale.id))) or 0)


def _count_active_locales(db: Session) -> int:
    return int(db.scalar(select(func.count(Locale.id)).where(Locale.is_active.is_(True))) or 0)


def _pick_replacement_default(db: Session, exclude_locale_id: int) -> Locale:
    """
    Picks a replacement default locale, preferring active locales first.
    Raises 409 if none exist (should only happen if you're trying to remove the last locale).
    """
    replacement = db.scalar(
        select(Locale)
        .where(Locale.id != exclude_locale_id, Locale.is_active.is_(True))
        .order_by(Locale.id.asc())
        .limit(1)
    )
    if replacement:
        return replacement

    # fall back to any remaining locale (even inactive)
    replacement = db.scalar(
        select(Locale)
        .where(Locale.id != exclude_locale_id)
        .order_by(Locale.id.asc())
        .limit(1)
    )
    if replacement:
        return replacement

    raise HTTPException(
        status_code=status.HTTP_409_CONFLICT,
        detail="No replacement locale exists (cannot remove the last locale).",
    )


def set_default_locale(db: Session, code: str) -> Locale:
    """
    Makes the given locale the single default locale.
    Also ensures the default locale is active.
    """
    locale = _get_locale_by_code(db, code)

    # One transaction: unset all defaults, set this one.
    db.execute(update(Locale).values(is_default=False))
    locale.is_default = True
    locale.is_active = True  # sensible rule: default should be selectable

    db.commit()
    db.refresh(locale)
    return locale


def activate_locale(db: Session, code: str) -> Locale:
    locale = _get_locale_by_code(db, code)
    if not locale.is_active:
        locale.is_active = True
        db.commit()
        db.refresh(locale)
    return locale


def deactivate_locale(db: Session, code: str) -> Locale:
    """
    Deactivates a locale, but guarantees:
    - at least one locale remains active
    - if you deactivate the default, another locale becomes default
      (prefers an active replacement)
    """
    locale = _get_locale_by_code(db, code)

    if not locale.is_active:
        return locale  # already inactive

    active_count = _count_active_locales(db)
    if active_count <= 1:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot deactivate the last active locale.",
        )

    # If you're deactivating the default, pick replacement default first
    if locale.is_default:
        replacement = _pick_replacement_default(db, exclude_locale_id=locale.id)
        db.execute(update(Locale).values(is_default=False))
        replacement.is_default = True
        replacement.is_active = True
        locale.is_default = False

    locale.is_active = False

    db.commit()
    db.refresh(locale)
    return locale


def delete_locale(db: Session, code: str) -> None:
    """
    Deletes a locale, but guarantees:
    - at least one locale remains in the system
    - at least one active locale remains
    - if you delete the default, another locale becomes default
    """
    locale = _get_locale_by_code(db, code)

    total_count = _count_locales(db)
    if total_count <= 1:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete the last locale.",
        )

    # If this is the last active locale, block deletion
    if locale.is_active and _count_active_locales(db) <= 1:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete the last active locale.",
        )

    # If deleting the default, choose replacement *before* deleting
    if locale.is_default:
        replacement = _pick_replacement_default(db, exclude_locale_id=locale.id)
        db.execute(update(Locale).values(is_default=False))
        replacement.is_default = True
        replacement.is_active = True

    db.delete(locale)
    db.commit()