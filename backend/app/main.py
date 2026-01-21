from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db import SessionLocal
from app.models import Locale

from app.api.public import router as public_router
from app.api.admin_locales import router as admin_locales_router
from app.api.admin_keys import router as admin_keys_router
from app.api.admin_translations import router as admin_translations_router
from app.services.locales import set_default_locale


@asynccontextmanager
async def lifespan(app: FastAPI):
    db: Session = SessionLocal()
    try:
        locale_exists = db.scalar(select(Locale.id).limit(1)) is not None
        if not locale_exists:
            db.add(
                Locale(
                    code="en_US",
                    name="English (US)",
                    flag_code="us",
                    is_active=True,
                    is_default=True,
                )
            )
            db.commit()
        else:
            default_exists = db.scalar(select(Locale.id).where(Locale.is_default.is_(True)).limit(1))
            if not default_exists:
                first_locale = db.scalar(select(Locale).order_by(Locale.id).limit(1))
                if first_locale:
                    set_default_locale(db, first_locale.code)

        yield
    finally:
        db.close()


def create_app() -> FastAPI:
    app = FastAPI(title="Localization Service", version="0.1.0", lifespan=lifespan)

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",  # Vite dev server
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    app.include_router(public_router)
    app.include_router(admin_locales_router)
    app.include_router(admin_keys_router)
    app.include_router(admin_translations_router)

    return app


app = create_app()
