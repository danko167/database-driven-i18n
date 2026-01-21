from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import Locale, StringKey, Translation
from app.schemas import TranslationItem, TranslationUpsert, TranslationBulkUpsert

router = APIRouter(prefix="/api/admin/translations", tags=["admin-translations"])


@router.get("/{key}", response_model=list[TranslationItem])
def get_translations_for_key(key: str, db: Session = Depends(get_db)):
    sk = db.scalar(select(StringKey).where(StringKey.key == key))
    if not sk:
        raise HTTPException(status_code=404, detail="Key not found")

    stmt = (
        select(Locale.code, Translation.text)
        .join(Translation, Translation.locale_id == Locale.id)
        .where(Translation.string_key_id == sk.id)
        .order_by(Locale.code.asc())
    )
    rows = db.execute(stmt).all()
    return [{"locale_code": code, "text": text} for (code, text) in rows]


@router.put("/{key}/{locale_code}")
def upsert_translation(
    key: str,
    locale_code: str,
    payload: TranslationUpsert,
    db: Session = Depends(get_db),
):
    sk = db.scalar(select(StringKey).where(StringKey.key == key))
    if not sk:
        raise HTTPException(status_code=404, detail="Key not found")

    locale = db.scalar(select(Locale).where(Locale.code == locale_code))
    if not locale:
        raise HTTPException(status_code=404, detail="Locale not found")

    existing = db.scalar(
        select(Translation).where(
            Translation.string_key_id == sk.id,
            Translation.locale_id == locale.id,
        )
    )

    if existing:
        existing.text = payload.text
        db.commit()
        return {"updated": True}

    t = Translation(string_key_id=sk.id, locale_id=locale.id, text=payload.text)
    db.add(t)
    db.commit()
    return {"created": True}



@router.put("/{key}")
def bulk_upsert_translations_for_key(
    key: str,
    payload: TranslationBulkUpsert,
    db: Session = Depends(get_db),
):
    sk = db.scalar(select(StringKey).where(StringKey.key == key))
    if not sk:
        raise HTTPException(status_code=404, detail="Key not found")

    if not payload.items:
        return {"updated": 0, "created": 0}

    # Load locales
    locale_codes = [it.locale_code for it in payload.items]
    locale_rows = db.scalars(select(Locale).where(Locale.code.in_(locale_codes))).all()
    locale_by_code = {l.code: l for l in locale_rows}

    missing = [c for c in locale_codes if c not in locale_by_code]
    if missing:
        raise HTTPException(status_code=400, detail=f"Unknown locales: {missing}")

    # Load existing translations for this key + those locales
    locale_ids = [locale_by_code[c].id for c in locale_codes]
    existing_rows = db.scalars(
        select(Translation).where(
            Translation.string_key_id == sk.id,
            Translation.locale_id.in_(locale_ids),
        )
    ).all()
    existing_map = {(t.locale_id): t for t in existing_rows}

    created = 0
    updated = 0

    for it in payload.items:
        loc = locale_by_code[it.locale_code]
        existing = existing_map.get(loc.id)
        if existing:
            if existing.text != it.text:
                existing.text = it.text
                updated += 1
        else:
            db.add(Translation(string_key_id=sk.id, locale_id=loc.id, text=it.text))
            created += 1

    db.commit()
    return {"updated": updated, "created": created}