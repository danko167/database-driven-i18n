from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.db import get_db
from app.models import StringKey
from app.schemas import KeyCreate, KeyOut, KeyUpdate, PageMeta, PaginatedKeys

router = APIRouter(prefix="/api/admin/keys", tags=["admin-keys"])


@router.get("", response_model=PaginatedKeys)
def list_keys(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    q: str | None = Query(None, description="Search (matches key and description)"),
    db: Session = Depends(get_db),
):
    where_clause = True
    if q:
        like = f"%{q}%"
        where_clause = (StringKey.key.ilike(like)) | (StringKey.description.ilike(like))

    total = int(db.scalar(select(func.count(StringKey.id)).where(where_clause)) or 0)

    stmt = (
        select(StringKey)
        .where(where_clause)
        .order_by(StringKey.key.asc())
        .offset((page - 1) * page_size)
        .limit(page_size)
    )
    items = list(db.scalars(stmt).all())

    return {
        "meta": PageMeta(page=page, page_size=page_size, total=total),
        "items": items,
    }


@router.post("", response_model=KeyOut, status_code=status.HTTP_201_CREATED)
def create_key(payload: KeyCreate, db: Session = Depends(get_db)):
    existing = db.scalar(select(StringKey).where(StringKey.key == payload.key))
    if existing:
        raise HTTPException(status_code=409, detail="Key already exists")

    sk = StringKey(key=payload.key, description=payload.description)
    db.add(sk)
    db.commit()
    db.refresh(sk)
    return sk


@router.patch("/{key}", response_model=KeyOut)
def update_key(key: str, payload: KeyUpdate, db: Session = Depends(get_db)):
    sk = db.scalar(select(StringKey).where(StringKey.key == key))
    if not sk:
        raise HTTPException(status_code=404, detail="Key not found")

    # Update description
    if payload.description is not None:
        sk.description = payload.description

    # Optional rename
    if payload.key is not None and payload.key != sk.key:
        existing = db.scalar(select(StringKey).where(StringKey.key == payload.key))
        if existing:
            raise HTTPException(status_code=409, detail="New key already exists")
        sk.key = payload.key

    db.commit()
    db.refresh(sk)
    return sk


@router.delete("/{key}", status_code=status.HTTP_204_NO_CONTENT)
def delete_key(key: str, db: Session = Depends(get_db)):
    sk = db.scalar(select(StringKey).where(StringKey.key == key))
    if not sk:
        raise HTTPException(status_code=404, detail="Key not found")

    db.delete(sk)  # translations cascade due to FK ondelete=CASCADE
    db.commit()
    return None
