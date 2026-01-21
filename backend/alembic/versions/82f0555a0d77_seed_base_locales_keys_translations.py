"""seed base locales keys translations

Revision ID: 82f0555a0d77
Revises: f5fff40a0d9b
Create Date: 2026-01-21 19:50:14.770983

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '82f0555a0d77'
down_revision: Union[str, Sequence[str], None] = 'f5fff40a0d9b'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None



def upgrade() -> None:
    conn = op.get_bind()

    # --- table “shapes” for bulk_insert (no ORM needed in migrations) ---
    locales_t = sa.table(
        "locales",
        sa.column("code", sa.String),
        sa.column("name", sa.String),
        sa.column("flag_code", sa.String),
        sa.column("is_active", sa.Boolean),
        sa.column("is_default", sa.Boolean),
    )

    string_keys_t = sa.table(
        "string_keys",
        sa.column("key", sa.String),
        sa.column("description", sa.String),
    )

    translations_t = sa.table(
        "translations",
        sa.column("string_key_id", sa.Integer),
        sa.column("locale_id", sa.Integer),
        sa.column("text", sa.Text),
    )

    # ------------------------------------------------------------
    # 1) Seed locales (en_GB default)
    # ------------------------------------------------------------
    locales = [
        {"code": "en_GB", "name": "English (UK)", "flag_code": "gb", "is_active": True, "is_default": True},
        {"code": "de_DE", "name": "Deutsch", "flag_code": "de", "is_active": True, "is_default": False},
        {"code": "cs_CZ", "name": "Čeština", "flag_code": "cz", "is_active": True, "is_default": False},
    ]

    existing_locale_codes = {
        row[0] for row in conn.execute(sa.text("SELECT code FROM locales"))
    }
    locales_to_insert = [l for l in locales if l["code"] not in existing_locale_codes]
    if locales_to_insert:
        op.bulk_insert(locales_t, locales_to_insert)

    # Ensure single default = en_GB (practical for demo apps)
    conn.execute(
        sa.text(
            """
            UPDATE locales
            SET is_default = CASE WHEN code = :code THEN 1 ELSE 0 END
            """
        ),
        {"code": "en_GB"},
    )

    locale_id_by_code = dict(
        conn.execute(sa.text("SELECT code, id FROM locales")).all()
    )

    # ------------------------------------------------------------
    # 2) Seed string keys (all keys used so far)
    # ------------------------------------------------------------
    keys = [
        # common
        ("common.cancel", "Cancel button"),
        ("common.create", "Create button"),
        ("common.save", "Save button"),
        ("common.delete", "Delete button"),
        ("common.refresh", "Refresh button"),
        ("common.loading", "Loading label"),
        ("common.selected", "Selected label"),

        # navigation + app
        ("nav.brand.title", "Navigation brand title"),
        ("nav.brand.subtitle", "Navigation brand subtitle"),
        ("nav.home", "Navigation: Home"),
        ("nav.admin", "Navigation: Admin"),
        ("nav.contact.tooltip", "Contact button tooltip"),
        ("nav.contact.aria", "Contact button aria-label"),
        ("nav.contact.label", "Contact menu label"),
        ("nav.contact.email", "Contact: Email"),
        ("nav.contact.linkedin", "Contact: LinkedIn"),
        ("nav.contact.github", "Contact: GitHub"),
        ("nav.contact.portfolio", "Contact: Portfolio"),
        ("nav.language.aria", "Language selector aria-label"),
        ("nav.language.label", "Language menu label"),
        ("nav.language.loading", "Language loading placeholder"),
        ("app.not_found", "404 not found text"),

        # home
        ("home.title", "Home page title"),
        ("home.subtitle", "Home page subtitle"),
        ("home.card1.title", "Home card 1 title"),
        ("home.card1.body", "Home card 1 body"),
        ("home.card1.cta", "Home card 1 CTA"),
        ("home.card2.title", "Home card 2 title"),
        ("home.card2.body", "Home card 2 body"),
        ("home.card2.cta", "Home card 2 CTA"),
        ("home.card1.key_label", "Home card 1: 'Key' label"),
        ("home.card2.key_label", "Home card 2: 'Key' label"),
        ("home.card2.note", "Home card 2 note on the right of the button"),

        ("home.proof.title", "Home proof section title"),
        ("home.proof.subtitle", "Home proof section subtitle"),
        ("home.proof.row1.label", "Home proof row 1 label"),
        ("home.proof.row1.value", "Home proof row 1 value text"),
        ("home.proof.key_label", "Home proof: 'Key' label"),

        ("home.fallback.title", "Home fallback section title"),
        ("home.fallback.body", "Home fallback section body"),
        ("home.fallback.key_label", "Home fallback: 'Key' label"),

        # admin: base
        ("admin.title", "Admin page title"),
        ("admin.subtitle", "Admin page subtitle"),
        ("admin.modal.create_locale_title", "Create locale modal title"),
        ("admin.modal.create_key_title", "Create key modal title"),
        ("admin.validation.required", "Validation: required"),
        ("admin.errors.load_locales_title", "Error title: load locales"),
        ("admin.errors.load_strings_title", "Error title: load strings"),
        ("admin.errors.save_failed_title", "Error title: save failed"),
        ("admin.success.saved_title", "Success title: saved"),
        ("admin.success.locale_created_title", "Success title: locale created"),
        ("admin.success.key_created_title", "Success title: key created"),
        ("admin.confirm.delete_locale", "Confirm delete locale"),
        ("admin.confirm.delete_key", "Confirm delete key"),

        ("admin.locales.title", "Locales section title"),
        ("admin.locales.filter.all", "Locales filter: all"),
        ("admin.locales.filter.active_only", "Locales filter: active only"),
        ("admin.locales.badge.default", "Badge: default"),
        ("admin.locales.badge.inactive", "Badge: inactive"),
        ("admin.locales.activate", "Activate locale"),
        ("admin.locales.deactivate", "Deactivate locale"),
        ("admin.locales.make_default", "Make default locale"),
        ("admin.locales.none", "No locales found"),
        ("admin.locales.flag", "Flag label"),

        ("admin.strings.title", "Strings section title"),
        ("admin.strings.search_placeholder", "Search placeholder"),
        ("admin.strings.badge.edited", "Edited badge"),
        ("admin.strings.text_label", "Text label"),
        ("admin.strings.default_label", "Default label"),
        ("admin.strings.none", "No keys found"),
        ("admin.strings.total", "Total keys label"),
        ("admin.strings.editing", "Editing locale label"),
        ("admin.strings.default", "Default label (inline)"),
        ("admin.strings.select_locale", "Select a locale prompt"),

        ("admin.keys.delete_key_tooltip", "Tooltip: delete key"),
        ("admin.buttons.locale", "Locale button"),
        ("admin.buttons.key", "Key button"),
        ("admin.actions.create_locale", "Tooltip: create locale"),
        ("admin.actions.create_key", "Tooltip: create key"),

        # admin: missing keys from Admin.tsx
        ("admin.errors.unknown_error", "Admin: unknown error message"),
        ("admin.info.nothing_to_save_title", "Admin: info title when nothing to save"),
        ("admin.info.nothing_to_save_msg", "Admin: info message when nothing to save"),
        ("admin.success.saved_msg", "Admin: save success message (details)"),

        ("admin.errors.create_locale_failed_title", "Admin: error title when creating locale fails"),
        ("admin.success.locale_deleted_title", "Admin: success title when locale deleted"),
        ("admin.errors.delete_failed_title", "Admin: error title when delete fails"),

        ("admin.success.locale_updated_title", "Admin: success title when locale updated"),
        ("admin.success.locale_updated_msg", "Admin: success message when locale updated (active/inactive)"),
        ("admin.errors.update_failed_title", "Admin: error title when update fails"),

        ("admin.success.default_set_title", "Admin: success title when default locale set"),
        ("admin.errors.make_default_failed_title", "Admin: error title when setting default locale fails"),

        ("admin.errors.create_key_failed_title", "Admin: error title when creating key fails"),
        ("admin.success.key_deleted_title", "Admin: success title when key deleted"),
        ("admin.errors.delete_key_failed_title", "Admin: error title when deleting key fails"),

        ("admin.tabs.translations", "Admin: tab label - Translations"),
        ("admin.tabs.locales", "Admin: tab label - Locales"),

        # panels
        ("admin.editor.placeholder", "Admin editor placeholder when no key selected"),
        ("admin.locales.show_inactive_inputs", "Admin editor toggle label: show inactive inputs"),
        ("admin.editor.default_text", "Admin editor placeholder for default locale text input"),
        ("admin.table.key", "Admin keys table column header: key"),
        ("admin.table.description", "Admin keys table column header: description"),

        # modals
        ("admin.fields.key", "Admin create key form field label: key"),
        ("admin.fields.description_optional", "Admin create key form field label: description (optional)"),
        ("admin.placeholders.description", "Admin create key form placeholder: description example"),
        ("admin.fields.locale_code", "Admin create locale form field label: locale code"),
        ("admin.fields.locale_name", "Admin create locale form field label: locale name"),
        ("admin.fields.flag_code", "Admin create locale form field label: flag code"),
        ("admin.fields.active", "Admin create locale form field label: active toggle"),
        ("admin.fields.make_default", "Admin create locale form field label: make default toggle"),
        ("admin.modal.delete_key_title", "Delete key"),
        ("admin.modal.delete_locale_title", "Delete locale"),
    ]

    existing_keys = {
        row[0] for row in conn.execute(sa.text("SELECT key FROM string_keys"))
    }
    keys_to_insert = [{"key": k, "description": d} for (k, d) in keys if k not in existing_keys]
    if keys_to_insert:
        op.bulk_insert(string_keys_t, keys_to_insert)

    key_id_by_key = dict(
        conn.execute(sa.text("SELECT key, id FROM string_keys")).all()
    )

    # ------------------------------------------------------------
    # 3) Seed translations for en_GB, de_DE, cs_CZ
    # ------------------------------------------------------------
    def seed_locale_values(locale_code: str, values: dict[str, str]) -> None:
        locale_id = locale_id_by_code.get(locale_code)
        if not locale_id:
            return

        existing_pairs = set(
            conn.execute(
                sa.text(
                    """
                    SELECT string_key_id, locale_id
                    FROM translations
                    WHERE locale_id = :lid
                    """
                ),
                {"lid": locale_id},
            ).all()
        )

        to_insert = []
        for k, text in values.items():
            key_id = key_id_by_key.get(k)
            if not key_id:
                continue
            pair = (key_id, locale_id)
            if pair in existing_pairs:
                continue
            to_insert.append({"string_key_id": key_id, "locale_id": locale_id, "text": text})

        if to_insert:
            op.bulk_insert(translations_t, to_insert)

    # en_GB
    en_gb = {
        "nav.brand.title": "Database-driven i18n",
        "nav.brand.subtitle": "Example localisation app",
        "nav.home": "Home",
        "nav.admin": "Admin",
        "nav.contact.tooltip": "Contact",
        "nav.contact.aria": "Contact",
        "nav.contact.label": "Contact",
        "nav.contact.email": "Email",
        "nav.contact.linkedin": "LinkedIn",
        "nav.contact.github": "GitHub",
        "nav.contact.portfolio": "Portfolio",
        "nav.language.aria": "Language selector",
        "nav.language.label": "Language",
        "nav.language.loading": "…",
        "app.not_found": "Not found",

        "common.cancel": "Cancel",
        "common.create": "Create",
        "common.save": "Save",
        "common.delete": "Delete",
        "common.refresh": "Refresh",
        "common.loading": "Loading",
        "common.selected": "Selected",

        "home.title": "Welcome",
        "home.subtitle": "Pick a language and see the UI update.",
        "home.card1.title": "Example content",
        "home.card1.body": "These strings come from the backend translations table.",
        "home.card1.cta": "Click me",
        "home.card2.title": "Try editing in Admin",
        "home.card2.body": "Go to /admin, add locales and keys, then return here to see updates.",
        "home.card2.cta": "Open Admin",
        "home.card1.key_label": "Key",
        "home.card2.key_label": "Key",
        "home.card2.note": "No rebuild needed",

        "home.proof.title": "Live proof (what you're seeing)",
        "home.proof.subtitle": "Every visible string on this page is looked up by key at runtime.",
        "home.proof.row1.label": "This sentence comes from the DB",
        "home.proof.row1.value": "Change me in Admin for one locale only, then switch languages to see the contrast.",
        "home.proof.key_label": "Key",

        "home.fallback.title": "Fallback behavior",
        "home.fallback.body": "If a translation is missing for the selected language, the app can fall back to default text instead of breaking the UI.",
        "home.fallback.key_label": "Key",

        "admin.title": "Admin",
        "admin.subtitle": "Manage locales, keys, and translations.",
        "admin.tabs.translations": "Translations",
        "admin.tabs.locales": "Locales",
        "admin.modal.create_locale_title": "Add new language",
        "admin.modal.create_key_title": "Add new key",
        "admin.validation.required": "Required",

        "admin.errors.unknown_error": "Unknown error",
        "admin.errors.load_locales_title": "Failed to load locales",
        "admin.errors.load_strings_title": "Failed to load keys",
        "admin.errors.save_failed_title": "Save failed",
        "admin.errors.create_locale_failed_title": "Create locale failed",
        "admin.errors.create_key_failed_title": "Create key failed",
        "admin.errors.delete_failed_title": "Delete failed",
        "admin.errors.delete_key_failed_title": "Delete key failed",
        "admin.errors.update_failed_title": "Update failed",
        "admin.errors.make_default_failed_title": "Make default failed",

        "admin.success.saved_title": "Saved",
        "admin.success.saved_msg": "Changes saved.",
        "admin.success.locale_created_title": "Locale created",
        "admin.success.locale_deleted_title": "Locale deleted",
        "admin.success.locale_updated_title": "Locale updated",
        "admin.success.locale_updated_msg": "Updated.",
        "admin.success.default_set_title": "Default locale set",
        "admin.success.key_created_title": "Key created",
        "admin.success.key_deleted_title": "Key deleted",

        "admin.info.nothing_to_save_title": "Nothing to save",
        "admin.info.nothing_to_save_msg": "No changes detected for this key.",

        "admin.confirm.delete_locale": "Delete this locale? This will delete its translations too.",
        "admin.confirm.delete_key": "Delete this key? This will remove translations across all locales.",

        "admin.locales.title": "Localisations (languages)",
        "admin.locales.filter.all": "All",
        "admin.locales.filter.active_only": "Active only",
        "admin.locales.badge.default": "default",
        "admin.locales.badge.inactive": "inactive",
        "admin.locales.activate": "Activate",
        "admin.locales.deactivate": "Deactivate",
        "admin.locales.make_default": "Make default",
        "admin.locales.none": "No locales found.",
        "admin.locales.flag": "flag",

        "admin.locales.show_inactive_inputs": "Show inactive inputs",

        "admin.strings.title": "Keys",
        "admin.strings.search_placeholder": "Search keys...",
        "admin.strings.badge.edited": "edited",
        "admin.strings.default": "default",
        "admin.strings.default_label": "Default",
        "admin.strings.none": "No keys found for this search.",
        "admin.strings.total": "Total keys",
        "admin.strings.select_locale": "Select a locale",
        "admin.strings.text_label": "Text",
        "admin.strings.editing": "Editing",

        "admin.table.key": "Key",
        "admin.table.description": "Description",

        "admin.keys.delete_key_tooltip": "Delete key (all locales)",
        "admin.editor.placeholder": "Select a key from the list to edit translations.",
        "admin.editor.default_text": "Default text",

        "admin.actions.create_locale": "Create locale",
        "admin.actions.create_key": "Create key",
        "admin.buttons.locale": "Add new language",
        "admin.buttons.key": "Key",

        "admin.fields.key": "Key",
        "admin.fields.description_optional": "Description (optional)",
        "admin.placeholders.description": "Homepage hero title",
        "admin.fields.locale_code": "Code",
        "admin.fields.locale_name": "Name",
        "admin.fields.flag_code": "Flag code",
        "admin.fields.active": "Active",
        "admin.fields.make_default": "Make default",

        "admin.modal.delete_key_title": "Delete key",
        "admin.modal.delete_locale_title": "Delete locale",
    }

    # de_DE
    de_de = {
        "nav.brand.title": "Datenbankgestützte i18n",
        "nav.brand.subtitle": "Beispiel-App für Lokalisierung",
        "nav.home": "Start",
        "nav.admin": "Admin",
        "nav.contact.tooltip": "Kontakt",
        "nav.contact.aria": "Kontakt",
        "nav.contact.label": "Kontakt",
        "nav.contact.email": "E-Mail",
        "nav.contact.linkedin": "LinkedIn",
        "nav.contact.github": "GitHub",
        "nav.contact.portfolio": "Portfolio",
        "nav.language.aria": "Sprachauswahl",
        "nav.language.label": "Sprache",
        "nav.language.loading": "…",
        "app.not_found": "Nicht gefunden",

        "common.cancel": "Abbrechen",
        "common.create": "Erstellen",
        "common.save": "Speichern",
        "common.delete": "Löschen",
        "common.refresh": "Aktualisieren",
        "common.loading": "Lädt",
        "common.selected": "Ausgewählt",

        "home.title": "Willkommen",
        "home.subtitle": "Wähle eine Sprache und sieh, wie sich die UI aktualisiert.",
        "home.card1.title": "Beispielinhalt",
        "home.card1.body": "Diese Texte kommen aus der Backend-Übersetzungstabelle.",
        "home.card1.cta": "Klick mich",
        "home.card2.title": "Im Admin bearbeiten",
        "home.card2.body": "Gehe zu /admin, füge Sprachen und Keys hinzu und kehre dann hierher zurück.",
        "home.card2.cta": "Admin öffnen",

        "home.card1.key_label": "Key",
        "home.card2.key_label": "Key",
        "home.card2.note": "Kein Neubuild nötig",

        "home.proof.title": "Live-Beweis (was du gerade siehst)",
        "home.proof.subtitle": "Jeder sichtbare Text auf dieser Seite wird zur Laufzeit per Key aus der DB geladen.",
        "home.proof.row1.label": "Dieser Satz kommt aus der DB",
        "home.proof.row1.value": "Ändere mich im Admin nur für eine Sprache und wechsle dann die Sprache, um den Unterschied zu sehen.",
        "home.proof.key_label": "Key",

        "home.fallback.title": "Fallback-Verhalten",
        "home.fallback.body": "Wenn für die ausgewählte Sprache eine Übersetzung fehlt, kann die App auf den Standardtext zurückfallen, statt die UI zu zerstören.",
        "home.fallback.key_label": "Key",

        "admin.title": "Admin",
        "admin.subtitle": "Verwalte Sprachen, Keys und Übersetzungen.",
        "admin.tabs.translations": "Übersetzungen",
        "admin.tabs.locales": "Sprachen",
        "admin.modal.create_locale_title": "Neue Sprache hinzufügen",
        "admin.modal.create_key_title": "Neuen Key hinzufügen",
        "admin.validation.required": "Erforderlich",

        "admin.errors.unknown_error": "Unbekannter Fehler",
        "admin.errors.load_locales_title": "Sprachen konnten nicht geladen werden",
        "admin.errors.load_strings_title": "Keys konnten nicht geladen werden",
        "admin.errors.save_failed_title": "Speichern fehlgeschlagen",
        "admin.errors.create_locale_failed_title": "Sprache erstellen fehlgeschlagen",
        "admin.errors.create_key_failed_title": "Key erstellen fehlgeschlagen",
        "admin.errors.delete_failed_title": "Löschen fehlgeschlagen",
        "admin.errors.delete_key_failed_title": "Key löschen fehlgeschlagen",
        "admin.errors.update_failed_title": "Aktualisieren fehlgeschlagen",
        "admin.errors.make_default_failed_title": "Standard setzen fehlgeschlagen",

        "admin.success.saved_title": "Gespeichert",
        "admin.success.saved_msg": "Änderungen gespeichert.",
        "admin.success.locale_created_title": "Sprache erstellt",
        "admin.success.locale_deleted_title": "Sprache gelöscht",
        "admin.success.locale_updated_title": "Sprache aktualisiert",
        "admin.success.locale_updated_msg": "Aktualisiert.",
        "admin.success.default_set_title": "Standardsprache gesetzt",
        "admin.success.key_created_title": "Key erstellt",
        "admin.success.key_deleted_title": "Key gelöscht",

        "admin.info.nothing_to_save_title": "Nichts zu speichern",
        "admin.info.nothing_to_save_msg": "Keine Änderungen für diesen Key.",

        "admin.confirm.delete_locale": "Sprache löschen? Dadurch werden auch Übersetzungen gelöscht.",
        "admin.confirm.delete_key": "Key löschen? Dadurch werden Übersetzungen in allen Sprachen entfernt.",

        "admin.locales.title": "Lokalisierungen (Sprachen)",
        "admin.locales.filter.all": "Alle",
        "admin.locales.filter.active_only": "Nur aktiv",
        "admin.locales.badge.default": "standard",
        "admin.locales.badge.inactive": "inaktiv",
        "admin.locales.activate": "Aktivieren",
        "admin.locales.deactivate": "Deaktivieren",
        "admin.locales.make_default": "Als Standard",
        "admin.locales.none": "Keine Sprachen gefunden.",
        "admin.locales.flag": "Flagge",

        "admin.locales.show_inactive_inputs": "Inaktive Eingaben anzeigen",

        "admin.strings.title": "Keys",
        "admin.strings.search_placeholder": "Keys suchen...",
        "admin.strings.badge.edited": "bearbeitet",
        "admin.strings.default": "standard",
        "admin.strings.default_label": "Standard",
        "admin.strings.none": "Keine Keys für diese Suche gefunden.",
        "admin.strings.total": "Keys gesamt",
        "admin.strings.select_locale": "Sprache auswählen",
        "admin.strings.text_label": "Text",
        "admin.strings.editing": "Bearbeitung",

        "admin.table.key": "Key",
        "admin.table.description": "Beschreibung",

        "admin.keys.delete_key_tooltip": "Key löschen (alle Sprachen)",
        "admin.editor.placeholder": "Wähle einen Key aus der Liste, um Übersetzungen zu bearbeiten.",
        "admin.editor.default_text": "Standardtext",

        "admin.actions.create_locale": "Sprache erstellen",
        "admin.actions.create_key": "Key erstellen",
        "admin.buttons.locale": "Neue Sprache",
        "admin.buttons.key": "Key",

        "admin.fields.key": "Key",
        "admin.fields.description_optional": "Beschreibung (optional)",
        "admin.placeholders.description": "Titel der Startseite",
        "admin.fields.locale_code": "Code",
        "admin.fields.locale_name": "Name",
        "admin.fields.flag_code": "Flaggencode",
        "admin.fields.active": "Aktiv",
        "admin.fields.make_default": "Als Standard",

        "admin.modal.delete_key_title": "Schlüssel löschen",
        "admin.modal.delete_locale_title": "Sprache löschen",
    }

    # cs_CZ
    cs_cz = {
        "nav.brand.title": "Databázové i18n",
        "nav.brand.subtitle": "Ukázková lokalizační aplikace",
        "nav.home": "Domů",
        "nav.admin": "Admin",
        "nav.contact.tooltip": "Kontakt",
        "nav.contact.aria": "Kontakt",
        "nav.contact.label": "Kontakt",
        "nav.contact.email": "E-mail",
        "nav.contact.linkedin": "LinkedIn",
        "nav.contact.github": "GitHub",
        "nav.contact.portfolio": "Portfolio",
        "nav.language.aria": "Výběr jazyka",
        "nav.language.label": "Jazyk",
        "nav.language.loading": "…",
        "app.not_found": "Nenalezeno",

        "common.cancel": "Zrušit",
        "common.create": "Vytvořit",
        "common.save": "Uložit",
        "common.delete": "Smazat",
        "common.refresh": "Obnovit",
        "common.loading": "Načítání",
        "common.selected": "Vybráno",

        "home.title": "Vítejte",
        "home.subtitle": "Vyberte jazyk a sledujte, jak se UI aktualizuje.",
        "home.card1.title": "Ukázkový obsah",
        "home.card1.body": "Tyto texty pocházejí z backendové tabulky překladů.",
        "home.card1.cta": "Klikni na mě",
        "home.card2.title": "Zkuste úpravy v Adminu",
        "home.card2.body": "Přejděte na /admin, přidejte jazyky a klíče a pak se vraťte sem.",
        "home.card2.cta": "Otevřít Admin",
        "home.card1.key_label": "Klíč",
        "home.card2.key_label": "Klíč",
        "home.card2.note": "Bez nutnosti buildu",

        "home.proof.title": "Živý důkaz (co právě vidíte)",
        "home.proof.subtitle": "Každý viditelný text na této stránce se za běhu načítá podle klíče.",
        "home.proof.row1.label": "Tato věta pochází z DB",
        "home.proof.row1.value": "Změňte mě v Adminu jen pro jeden jazyk a pak přepněte jazyk, abyste viděli rozdíl.",
        "home.proof.key_label": "Klíč",

        "home.fallback.title": "Chování fallbacku",
        "home.fallback.body": "Pokud pro zvolený jazyk chybí překlad, aplikace může použít výchozí text místo rozbití UI.",
        "home.fallback.key_label": "Klíč",

        "admin.title": "Admin",
        "admin.subtitle": "Spravujte jazyky, klíče a překlady.",
        "admin.tabs.translations": "Překlady",
        "admin.tabs.locales": "Jazyky",
        "admin.modal.create_locale_title": "Přidat nový jazyk",
        "admin.modal.create_key_title": "Přidat nový klíč",
        "admin.validation.required": "Povinné",

        "admin.errors.unknown_error": "Neznámá chyba",
        "admin.errors.load_locales_title": "Nepodařilo se načíst jazyky",
        "admin.errors.load_strings_title": "Nepodařilo se načíst klíče",
        "admin.errors.save_failed_title": "Uložení se nezdařilo",
        "admin.errors.create_locale_failed_title": "Vytvoření jazyka se nezdařilo",
        "admin.errors.create_key_failed_title": "Vytvoření klíče se nezdařilo",
        "admin.errors.delete_failed_title": "Smazání se nezdařilo",
        "admin.errors.delete_key_failed_title": "Smazání klíče se nezdařilo",
        "admin.errors.update_failed_title": "Aktualizace se nezdařila",
        "admin.errors.make_default_failed_title": "Nastavení výchozího jazyka se nezdařilo",

        "admin.success.saved_title": "Uloženo",
        "admin.success.saved_msg": "Změny byly uloženy.",
        "admin.success.locale_created_title": "Jazyk vytvořen",
        "admin.success.locale_deleted_title": "Jazyk smazán",
        "admin.success.locale_updated_title": "Jazyk aktualizován",
        "admin.success.locale_updated_msg": "Aktualizováno.",
        "admin.success.default_set_title": "Výchozí jazyk nastaven",
        "admin.success.key_created_title": "Klíč vytvořen",
        "admin.success.key_deleted_title": "Klíč smazán",

        "admin.info.nothing_to_save_title": "Není co uložit",
        "admin.info.nothing_to_save_msg": "Pro tento klíč nebyly zjištěny žádné změny.",

        "admin.confirm.delete_locale": "Smazat jazyk? Tím se smažou i jeho překlady.",
        "admin.confirm.delete_key": "Smazat klíč? Tím se smažou překlady ve všech jazycích.",

        "admin.locales.title": "Lokalizace (jazyky)",
        "admin.locales.filter.all": "Vše",
        "admin.locales.filter.active_only": "Pouze aktivní",
        "admin.locales.badge.default": "výchozí",
        "admin.locales.badge.inactive": "neaktivní",
        "admin.locales.activate": "Aktivovat",
        "admin.locales.deactivate": "Deaktivovat",
        "admin.locales.make_default": "Nastavit jako výchozí",
        "admin.locales.none": "Nenalezeny žádné jazyky.",
        "admin.locales.flag": "vlajka",

        "admin.locales.show_inactive_inputs": "Zobrazit neaktivní vstupy",

        "admin.strings.title": "Klíče",
        "admin.strings.search_placeholder": "Hledat klíče...",
        "admin.strings.badge.edited": "upraveno",
        "admin.strings.default": "výchozí",
        "admin.strings.default_label": "Výchozí",
        "admin.strings.none": "Pro toto hledání nebyly nalezeny žádné klíče.",
        "admin.strings.total": "Celkem klíčů",
        "admin.strings.select_locale": "Vyberte jazyk",
        "admin.strings.text_label": "Text",
        "admin.strings.editing": "Upravujete",

        "admin.table.key": "Klíč",
        "admin.table.description": "Popis",

        "admin.keys.delete_key_tooltip": "Smazat klíč (všechny jazyky)",
        "admin.editor.placeholder": "Vyberte klíč ze seznamu pro úpravu překladů.",
        "admin.editor.default_text": "Výchozí text",

        "admin.actions.create_locale": "Vytvořit jazyk",
        "admin.actions.create_key": "Vytvořit klíč",
        "admin.buttons.locale": "Přidat jazyk",
        "admin.buttons.key": "Klíč",

        "admin.fields.key": "Klíč",
        "admin.fields.description_optional": "Popis (volitelné)",
        "admin.placeholders.description": "Titulek úvodní sekce",
        "admin.fields.locale_code": "Kód",
        "admin.fields.locale_name": "Název",
        "admin.fields.flag_code": "Kód vlajky",
        "admin.fields.active": "Aktivní",
        "admin.fields.make_default": "Nastavit jako výchozí",

        "admin.modal.delete_key_title": "Smazat klíč",
        "admin.modal.delete_locale_title": "Smazat jazyk",
    }

    seed_locale_values("en_GB", en_gb)
    seed_locale_values("de_DE", de_de)
    seed_locale_values("cs_CZ", cs_cz)


def downgrade() -> None:
    # Seed data intentionally not removed.
    pass