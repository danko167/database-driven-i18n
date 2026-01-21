from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Locale, StringKey, Translation
from app.schemas import (
    BulkUpsertRequest,
    LocaleCreate,
    LocaleOut,
    LocaleStringRow,
    LocaleUpdate,
    PageMeta,
    PaginatedLocaleStrings,
    PaginatedLocales,
)
from app.services.locales import (
    activate_locale,
    deactivate_locale,
    delete_locale,
    set_default_locale,
)

router = APIRouter(prefix="/api/admin/locales", tags=["admin-locales"])


@router.get("", response_model=PaginatedLocales)
def list_locales(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    include_inactive: bool = Query(True),
    db: Session = Depends(get_db),
):
    where_clause = True if include_inactive else (Locale.is_active.is_(True))

    total = int(db.scalar(select(func.count(Locale.id)).where(where_clause)) or 0)

    stmt = (
        select(Locale)
        .where(where_clause)
        .order_by(Locale.is_default.desc(), Locale.code.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    items = list(db.scalars(stmt).all())

    return {
        "meta": PageMeta(page=page, page_size=page_size, total=total),
        "items": items,
    }


@router.post("", response_model=LocaleOut, status_code=status.HTTP_201_CREATED)
def create_locale(payload: LocaleCreate, db: Session = Depends(get_db)):
    existing = db.scalar(select(Locale).where(Locale.code == payload.code))
    if existing:
        raise HTTPException(status_code=409, detail="Locale code already exists")

    locale = Locale(
        code=payload.code,
        name=payload.name,
        flag_code=payload.flag_code,
        is_active=payload.is_active,
        is_default=False,
    )
    db.add(locale)
    db.commit()
    db.refresh(locale)

    if payload.is_default:
        locale = set_default_locale(db, payload.code)

    return locale


@router.patch("/{code}", response_model=LocaleOut)
def update_locale(code: str, payload: LocaleUpdate, db: Session = Depends(get_db)):
    locale = db.scalar(select(Locale).where(Locale.code == code))
    if not locale:
        raise HTTPException(status_code=404, detail="Locale not found")

    if payload.name is not None:
        locale.name = payload.name
    if payload.flag_code is not None:
        locale.flag_code = payload.flag_code

    # enforce invariants via services for active toggles
    if payload.is_active is True and not locale.is_active:
        return activate_locale(db, code)
    if payload.is_active is False and locale.is_active:
        return deactivate_locale(db, code)

    db.commit()
    db.refresh(locale)
    return locale


@router.post("/{code}/make-default", response_model=LocaleOut)
def make_default(code: str, db: Session = Depends(get_db)):
    return set_default_locale(db, code)


@router.delete("/{code}", status_code=status.HTTP_204_NO_CONTENT)
def remove(code: str, db: Session = Depends(get_db)):
    delete_locale(db, code)
    return None


# ---------- Per-locale editing view ----------

@router.get("/{code}/strings", response_model=PaginatedLocaleStrings)
def list_strings_for_locale(
    code: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=25),
    q: str | None = Query(None, description="Optional search (matches key)"),
    db: Session = Depends(get_db),
):
    locale = db.scalar(select(Locale).where(Locale.code == code))
    if not locale:
        raise HTTPException(status_code=404, detail="Locale not found")

    default_locale = db.scalar(select(Locale).where(Locale.is_default.is_(True)))
    if not default_locale:
        raise HTTPException(status_code=409, detail="No default locale configured")

    key_filter = True
    if q:
        # simple key search; you can make this richer later
        key_filter = StringKey.key.ilike(f"%{q}%")

    total = int(db.scalar(select(func.count(StringKey.id)).where(key_filter)) or 0)

    keys_stmt = (
        select(StringKey)
        .where(key_filter)
        .order_by(StringKey.key.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    keys = list(db.scalars(keys_stmt).all())
    if not keys:
        return {
            "meta": PageMeta(page=page, page_size=page_size, total=total),
            "locale": locale.code,
            "default_locale": default_locale.code,
            "items": [],
        }

    key_ids = [k.id for k in keys]

    # Grab translations for selected locale for those keys
    loc_rows = db.execute(
        select(Translation.string_key_id, Translation.text)
        .where(Translation.locale_id == locale.id, Translation.string_key_id.in_(key_ids))
    ).all()
    loc_map = {kid: text for (kid, text) in loc_rows}

    # Grab default translations for those keys
    def_rows = db.execute(
        select(Translation.string_key_id, Translation.text)
        .where(
            Translation.locale_id == default_locale.id,
            Translation.string_key_id.in_(key_ids),
        )
    ).all()
    def_map = {kid: text for (kid, text) in def_rows}

    items: list[LocaleStringRow] = []
    for k in keys:
        items.append(
            {
                "key": k.key,
                "description": k.description,
                "text": loc_map.get(k.id),
                "default_text": def_map.get(k.id),
            }
        )

    return {
        "meta": PageMeta(page=page, page_size=page_size, total=total),
        "locale": locale.code,
        "default_locale": default_locale.code,
        "items": items,
    }


@router.put("/{code}/strings")
def bulk_upsert_strings_for_locale(
    code: str,
    payload: BulkUpsertRequest,
    db: Session = Depends(get_db),
):
    """
    Bulk upsert translations for one locale.

    Notes:
    - Requires keys to already exist (you can add an endpoint to create keys separately).
    - This is designed for a grid UI: edit many rows, save once.
    """
    locale = db.scalar(select(Locale).where(Locale.code == code))
    if not locale:
        raise HTTPException(status_code=404, detail="Locale not found")

    if not payload.items:
        return {"updated": 0, "created": 0}

    # Load StringKey rows for provided keys
    keys = [it.key for it in payload.items]
    sk_rows = db.scalars(select(StringKey).where(StringKey.key.in_(keys))).all()
    sk_by_key = {sk.key: sk for sk in sk_rows}

    missing = [k for k in keys if k not in sk_by_key]
    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown keys: {missing[:10]}{'...' if len(missing) > 10 else ''}",
        )

    # Load existing translations for these key_ids and this locale
    key_ids = [sk_by_key[k].id for k in keys]
    existing_rows = db.scalars(
        select(Translation).where(
            Translation.locale_id == locale.id,
            Translation.string_key_id.in_(key_ids),
        )
    ).all()
    existing_map = {(t.string_key_id): t for t in existing_rows}

    created = 0
    updated = 0

    for it in payload.items:
        sk = sk_by_key[it.key]
        t = existing_map.get(sk.id)
        if t:
            if t.text != it.text:
                t.text = it.text
                updated += 1
        else:
            db.add(Translation(string_key_id=sk.id, locale_id=locale.id, text=it.text))
            created += 1

    db.commit()
    return {"updated": updated, "created": created}
