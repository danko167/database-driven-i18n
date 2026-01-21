from __future__ import annotations

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    ForeignKey,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base


class Locale(Base):
    """
    Represents a selectable locale option in your app (e.g. en_US, en_GB).
    """
    __tablename__ = "locales"

    id: Mapped[int] = mapped_column(primary_key=True)

    # Examples: "en_US", "en_GB", "de_DE"
    code: Mapped[str] = mapped_column(String(20), unique=True, index=True)

    # Human-friendly label for UI: "English (US)"
    name: Mapped[str] = mapped_column(String(100))

    # Whether the locale should be shown/usable in the app
    is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)

    # Frontend icon mapping. Often ISO 3166-1 alpha-2 like "us", "gb", "de".
    flag_code: Mapped[str] = mapped_column(String(10))

    # One locale should be the default fallback
    is_default: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    translations: Mapped[list[Translation]] = relationship(
        back_populates="locale",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    __table_args__ = (
        CheckConstraint("length(code) > 0", name="ck_locales_code_nonempty"),
        CheckConstraint("length(flag_code) > 0", name="ck_locales_flag_code_nonempty"),
    )


class StringKey(Base):
    """
    A stable key that gets translated (e.g. "home.title", "checkout.pay_button").
    """
    __tablename__ = "string_keys"

    id: Mapped[int] = mapped_column(primary_key=True)

    key: Mapped[str] = mapped_column(String(200), unique=True, index=True)

    # Optional translator/dev note
    description: Mapped[str | None] = mapped_column(String(500), nullable=True)

    translations: Mapped[list[Translation]] = relationship(
        back_populates="string_key",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )

    __table_args__ = (
        CheckConstraint("length(key) > 0", name="ck_string_keys_key_nonempty"),
    )


class Translation(Base):
    """
    One translation for one key in one locale.
    """
    __tablename__ = "translations"

    id: Mapped[int] = mapped_column(primary_key=True)

    string_key_id: Mapped[int] = mapped_column(
        ForeignKey("string_keys.id", ondelete="CASCADE"),
        index=True,
    )

    locale_id: Mapped[int] = mapped_column(
        ForeignKey("locales.id", ondelete="CASCADE"),
        index=True,
    )

    text: Mapped[str] = mapped_column(Text, default="", nullable=False)

    string_key: Mapped[StringKey] = relationship(back_populates="translations")
    locale: Mapped[Locale] = relationship(back_populates="translations")

    __table_args__ = (
        UniqueConstraint("string_key_id", "locale_id", name="uq_translation_key_locale"),
    )
