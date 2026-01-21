from pydantic import BaseModel, Field


class LocaleCreate(BaseModel):
    code: str = Field(..., examples=["en_US"])
    name: str = Field(..., examples=["English (US)"])
    flag_code: str = Field(..., examples=["us"])
    is_active: bool = True
    is_default: bool = False


class LocaleUpdate(BaseModel):
    name: str | None = None
    flag_code: str | None = None
    is_active: bool | None = None


class LocaleOut(BaseModel):
    code: str
    name: str
    flag_code: str
    is_active: bool
    is_default: bool

    model_config = {"from_attributes": True}


class KeyCreate(BaseModel):
    key: str = Field(..., examples=["home.title"])
    description: str | None = None


class KeyOut(BaseModel):
    key: str
    description: str | None = None

    model_config = {"from_attributes": True}


class TranslationUpsert(BaseModel):
    text: str = ""


class TranslationItem(BaseModel):
    locale_code: str
    text: str



class PageMeta(BaseModel):
    page: int
    page_size: int
    total: int


class LocaleCreate(BaseModel):
    code: str = Field(..., examples=["en_US"])
    name: str = Field(..., examples=["English (US)"])
    flag_code: str = Field(..., examples=["us"])
    is_active: bool = True
    is_default: bool = False


class LocaleUpdate(BaseModel):
    name: str | None = None
    flag_code: str | None = None
    is_active: bool | None = None


class LocaleOut(BaseModel):
    code: str
    name: str
    flag_code: str
    is_active: bool
    is_default: bool

    model_config = {"from_attributes": True}


class PaginatedLocales(BaseModel):
    meta: PageMeta
    items: list[LocaleOut]


class KeyOut(BaseModel):
    key: str
    description: str | None = None

    model_config = {"from_attributes": True}


class LocaleStringRow(BaseModel):
    key: str
    description: str | None = None
    text: str | None = None              # translation in selected locale (None if missing)
    default_text: str | None = None      # translation in default locale (None if missing)


class PaginatedLocaleStrings(BaseModel):
    meta: PageMeta
    locale: str
    default_locale: str
    items: list[LocaleStringRow]


class BulkUpsertItem(BaseModel):
    key: str
    text: str


class BulkUpsertRequest(BaseModel):
    items: list[BulkUpsertItem]


class KeyUpdate(BaseModel):
    # optional rename (use carefully)
    key: str | None = None
    description: str | None = None


class PaginatedKeys(BaseModel):
    meta: PageMeta
    items: list[KeyOut]


class TranslationBulkUpsert(BaseModel):
    items: list[TranslationItem]  # reuse your existing TranslationItem { locale_code, text }