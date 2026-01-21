from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Locale, StringKey, Translation

router = APIRouter(prefix="/api/public", tags=["public"])


@router.get("/locales")
def list_active_locales(db: Session = Depends(get_db)):
    locales = db.scalars(
        select(Locale)
        .where(Locale.is_active.is_(True))
        .order_by(Locale.is_default.desc(), Locale.code.asc())
    ).all()

    return [
        {
            "code": l.code,
            "name": l.name,
            "flag_code": l.flag_code,
            "is_default": l.is_default,
        }
        for l in locales
    ]


@router.get("/strings")
def get_strings(
    locale: str = Query(..., description="Locale code like en_US"),
    db: Session = Depends(get_db),
):
    # Find requested locale (must exist + active)
    requested = db.scalar(select(Locale).where(Locale.code == locale))
    if not requested or not requested.is_active:
        # If the FE asks for a locale that doesn't exist or is inactive,
        # we fall back to default locale automatically.
        requested = None

    default_locale = db.scalar(select(Locale).where(Locale.is_default.is_(True)))
    if not default_locale:
        # Should not happen due to startup seeding + service rules
        return {}

    target_locale = requested or default_locale

    # Pull translations for target locale into {key: text}
    stmt = (
        select(StringKey.key, Translation.text)
        .join(Translation, Translation.string_key_id == StringKey.id)
        .join(Locale, Locale.id == Translation.locale_id)
        .where(Locale.id == target_locale.id)
    )

    rows = db.execute(stmt).all()
    data = {k: v for (k, v) in rows}

    # Fallback: fill missing keys from default locale (if target isn't default)
    if target_locale.id != default_locale.id:
        default_stmt = (
            select(StringKey.key, Translation.text)
            .join(Translation, Translation.string_key_id == StringKey.id)
            .join(Locale, Locale.id == Translation.locale_id)
            .where(Locale.id == default_locale.id)
        )
        default_rows = db.execute(default_stmt).all()
        for k, v in default_rows:
            data.setdefault(k, v)

    return {
        "locale": target_locale.code,
        "default_locale": default_locale.code,
        "strings": data,
    }
