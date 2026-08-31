from __future__ import annotations

import json
import frappe

PAGES = [
    ("لوحة القيادة", "elite-dashboard"),
    ("المبيعات", "elite-sales"),
    ("المشتريات", "elite-purchases"),
    ("الحسابات", "elite-accounts"),
    ("المخزون", "elite-stock"),
    ("المشاريع", "elite-projects"),
    ("الموارد البشرية", "elite-hr"),
    ("التصنيع", "elite-manufacturing"),
    ("الجودة", "elite-quality"),
]


def _ensure_workspace():
    """Best-effort public workspace. The dashboards themselves are app Pages and do not depend on this."""
    try:
        if not frappe.db.exists("DocType", "Workspace"):
            return
        name = "Elite ERP"
        doc = frappe.get_doc("Workspace", name) if frappe.db.exists("Workspace", name) else frappe.new_doc("Workspace")
        if doc.is_new():
            doc.name = name
        meta = frappe.get_meta("Workspace")
        values = {
            "title": "Elite ERP",
            "label": "Elite ERP",
            "module": "Elite ERPNext Theme",
            "public": 1,
            "is_hidden": 0,
            "sequence_id": 1,
        }
        for field, value in values.items():
            if meta.has_field(field):
                setattr(doc, field, value)

        if meta.has_field("content"):
            cards = []
            for label, route in PAGES:
                cards.append({
                    "id": route,
                    "type": "shortcut",
                    "data": {"shortcut_name": label, "col": 3},
                })
            doc.content = json.dumps(cards, ensure_ascii=False)

        # Child links differ slightly between Frappe builds; populate only if the field exists.
        if meta.has_field("links"):
            doc.set("links", [])
            for idx, (label, route) in enumerate(PAGES, 1):
                row = doc.append("links", {})
                for f, v in {
                    "label": label,
                    "type": "Link",
                    "link_type": "Page",
                    "link_to": route,
                    "hidden": 0,
                    "idx": idx,
                }.items():
                    if row.meta.has_field(f):
                        setattr(row, f, v)
        doc.flags.ignore_permissions = True
        doc.save(ignore_permissions=True)
    except Exception:
        frappe.log_error(frappe.get_traceback(), "Elite ERP workspace setup")


def _set_defaults():
    try:
        frappe.db.set_default("elite_erp_installed", "1")
        frappe.clear_cache()
    except Exception:
        frappe.log_error(frappe.get_traceback(), "Elite ERP defaults")


def after_install():
    _ensure_workspace()
    _set_defaults()
    frappe.db.commit()


def after_migrate():
    _ensure_workspace()
    _set_defaults()
    frappe.db.commit()
