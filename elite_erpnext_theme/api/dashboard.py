from __future__ import annotations

from datetime import date
import frappe
from frappe.utils import flt, get_first_day, get_last_day, nowdate


# Per-request state; never share company selection across users.
from contextvars import ContextVar

_context = ContextVar("elite_dashboard_context")


def _warning(message):
    warnings = _context.get()["warnings"]
    if message not in warnings:
        warnings.append(message)


def _can_read(doctype):
    if not frappe.db.exists("DocType", doctype) or not frappe.has_permission(doctype, "read"):
        _warning(f"بيانات {doctype} غير متاحة أو ليست لديك صلاحية قراءتها.")
        return False
    return True


def _filters(doctype, filters=None):
    result = dict(filters or {})
    if frappe.get_meta(doctype).has_field("company"):
        result["company"] = _context.get()["company"]
    return result


def _query(doctype, **kwargs):
    # get_list retains Frappe's row-level/user permissions.
    try:
        kwargs["filters"] = _filters(doctype, kwargs.get("filters"))
        return frappe.get_list(doctype, **kwargs)
    except Exception:
        frappe.log_error(title="Elite dashboard query", message=frappe.get_traceback())
        _warning(f"تعذر تحميل بيانات {doctype}. راجع سجل الأخطاء.")
        return None


def _outstanding(doctype, filters, group_field=None):
    # Outstanding is in party-account currency, not necessarily invoice currency.
    groups = ([group_field] if group_field else []) + ["party_account_currency", "currency", "conversion_rate"]
    rows = _query(doctype, filters=filters, fields=groups + ["sum(outstanding_amount) as total"],
                  group_by=", ".join(groups), order_by="", limit_page_length=0)
    if rows is None:
        return None
    totals = {}
    for row in rows:
        value = flt(row.get("total"))
        if row.get("party_account_currency") != _currency():
            if row.get("party_account_currency") != row.get("currency") or flt(row.get("conversion_rate")) <= 0:
                _warning("تعذر تحويل بعض الذمم إلى عملة الشركة؛ لم يتم عرض إجمالي غير مكتمل.")
                return None
            value *= flt(row["conversion_rate"])
        key = row.get(group_field) if group_field else "total"
        totals[key] = totals.get(key, 0) + value
    return totals


def _sum(doctype, filters, field):
    if not _can_read(doctype):
        return None
    if field == "outstanding_amount":
        totals = _outstanding(doctype, filters)
        return totals.get("total", 0) if totals is not None else None
    field = "base_grand_total" if field == "grand_total" else field
    rows = _query(doctype, filters=filters, fields=[f"sum({field}) as total"], order_by="", limit_page_length=1)
    return (flt(rows[0].get("total")) if rows else 0.0) if rows is not None else None


def _count(doctype, filters=None):
    if not _can_read(doctype):
        return None
    rows = _query(doctype, filters=filters, fields=["count(distinct name) as total"], order_by="", limit_page_length=1)
    return int(rows[0]["total"]) if rows else (0 if rows is not None else None)


def _recent(doctype, fields, filters=None, limit=6, order_by="modified desc"):
    if not _can_read(doctype):
        return []
    fields = list(fields)
    if "grand_total" in fields:
        fields[fields.index("grand_total")] = "base_grand_total as grand_total"
    if "paid_amount" in fields and doctype == "Payment Entry":
        fields[fields.index("paid_amount")] = "base_paid_amount as paid_amount"
    if "outstanding_amount" in fields:
        fields.append("party_account_currency as display_currency")
    return _query(doctype, filters=filters, fields=fields, order_by=order_by, limit_page_length=limit) or []


def _group_sum(doctype, group_field, amount_field, filters=None, limit=5):
    if not _can_read(doctype):
        return []
    if amount_field == "outstanding_amount":
        totals = _outstanding(doctype, filters, group_field)
        if totals is None:
            return []
        return [{group_field: key, "total": value} for key, value in sorted(totals.items(), key=lambda x: x[1], reverse=True)[:limit]]
    amount_field = "base_grand_total" if amount_field == "grand_total" else amount_field
    return _query(doctype, filters=filters, fields=[group_field, f"sum({amount_field}) as total"],
                  group_by=group_field, order_by="total desc", limit_page_length=limit) or []


def _difference(left, right):
    return left - right if left is not None and right is not None else None


def _monthly_sum(doctype: str, date_field: str, amount_field: str, base_filters: dict | None = None):
    year = int(nowdate()[:4])
    out = []
    for month in range(1, 13):
        start = date(year, month, 1)
        end = get_last_day(start)
        filters = dict(base_filters or {})
        filters[date_field] = ["between", [start, end]]
        out.append({"month": month, "value": _sum(doctype, filters, amount_field)})
    return out


def _currency():
    return _context.get()["currency"]


def _base_payload(module: str, title: str):
    return {
        "module": module,
        "title": title,
        "currency": _currency(),
        "company": _context.get()["company"],
        "warnings": _context.get()["warnings"],
        "generated_on": frappe.utils.now_datetime(),
        "kpis": [],
        "chart": {"title": "", "values": []},
        "ranking": {"title": "", "rows": []},
        "tables": [],
        "quick_actions": [],
    }


def _kpi(label, value, icon="activity", tone="blue", money=False):
    return {"label": label, "value": value, "icon": icon, "tone": tone, "money": money}


def _action(label, doctype, icon="plus", route=None):
    return {"label": label, "doctype": doctype, "icon": icon, "route": route}


def _table(title, columns, rows, doctype=None):
    return {"title": title, "columns": columns, "rows": rows, "doctype": doctype}


def _sales():
    today = nowdate()
    start, end = get_first_day(today), get_last_day(today)
    p = _base_payload("sales", "المبيعات")
    p["kpis"] = [
        _kpi("مبيعات اليوم", _sum("Sales Invoice", {"docstatus": 1, "posting_date": today, "is_return": 0}, "grand_total"), "calendar", "blue", True),
        _kpi("مبيعات الشهر", _sum("Sales Invoice", {"docstatus": 1, "posting_date": ["between", [start, end]], "is_return": 0}, "grand_total"), "shopping-bag", "purple", True),
        _kpi("المبالغ المستحقة", _sum("Sales Invoice", {"docstatus": 1, "outstanding_amount": [">", 0], "is_return": 0}, "outstanding_amount"), "credit-card", "orange", True),
        _kpi("عروض الأسعار المفتوحة", _count("Quotation", {"docstatus": ["<", 2], "status": ["not in", ["Lost", "Ordered"]]}), "tag", "green"),
        _kpi("طلبات البيع", _count("Sales Order", {"docstatus": 1, "status": ["not in", ["Completed", "Closed"]]}), "file-text", "blue"),
        _kpi("العملاء", _count("Customer"), "users", "purple"),
    ]
    p["chart"] = {"title": "مبيعات السنة الحالية", "values": _monthly_sum("Sales Invoice", "posting_date", "grand_total", {"docstatus": 1, "is_return": 0})}
    p["ranking"] = {"title": "أفضل العملاء هذا الشهر", "rows": _group_sum("Sales Invoice", "customer", "grand_total", {"docstatus": 1, "posting_date": ["between", [start, end]], "is_return": 0})}
    p["quick_actions"] = [
        _action("فاتورة جديدة", "Sales Invoice", "file-plus"), _action("عرض سعر", "Quotation", "tag"),
        _action("طلب بيع", "Sales Order", "file-text"), _action("عميل جديد", "Customer", "user-plus"),
        _action("تحصيل دفعة", "Payment Entry", "credit-card"), _action("كشف حساب عميل", "Customer", "book-open", "/app/query-report/Accounts Receivable"),
    ]
    p["tables"] = [
        _table("آخر الفواتير", [{"field":"name","label":"الفاتورة"},{"field":"customer","label":"العميل"},{"field":"posting_date","label":"التاريخ"},{"field":"grand_total","label":"المبلغ","money":1}], _recent("Sales Invoice", ["name","customer","posting_date","grand_total"], {"docstatus":1,"is_return":0}), "Sales Invoice"),
        _table("عروض الأسعار المفتوحة", [{"field":"name","label":"العرض"},{"field":"party_name","label":"العميل"},{"field":"transaction_date","label":"التاريخ"},{"field":"grand_total","label":"المبلغ","money":1}], _recent("Quotation", ["name","party_name","transaction_date","grand_total"], {"docstatus":["<",2]}), "Quotation"),
        _table("المبالغ المتأخرة", [{"field":"name","label":"الفاتورة"},{"field":"customer","label":"العميل"},{"field":"due_date","label":"الاستحقاق"},{"field":"outstanding_amount","label":"المتأخر","money":1,"danger":1}], _recent("Sales Invoice", ["name","customer","due_date","outstanding_amount"], {"docstatus":1,"outstanding_amount":[">",0],"due_date":["<",today],"is_return":0}, order_by="due_date asc"), "Sales Invoice"),
        _table("الطلبات قيد التنفيذ", [{"field":"name","label":"الطلب"},{"field":"customer","label":"العميل"},{"field":"delivery_date","label":"التسليم"},{"field":"grand_total","label":"القيمة","money":1}], _recent("Sales Order", ["name","customer","delivery_date","grand_total"], {"docstatus":1,"status":["not in",["Completed","Closed"]]}), "Sales Order"),
    ]
    return p


def _purchases():
    today = nowdate(); start, end = get_first_day(today), get_last_day(today)
    p = _base_payload("purchases", "المشتريات")
    p["kpis"] = [
        _kpi("مشتريات الشهر", _sum("Purchase Invoice", {"docstatus":1,"posting_date":["between",[start,end]],"is_return":0}, "grand_total"), "shopping-cart", "purple", True),
        _kpi("مستحقات الموردين", _sum("Purchase Invoice", {"docstatus":1,"outstanding_amount":[">",0],"is_return":0}, "outstanding_amount"), "credit-card", "orange", True),
        _kpi("طلبات الشراء المفتوحة", _count("Material Request", {"docstatus":1,"material_request_type":"Purchase","status":["not in",["Stopped","Cancelled","Transferred"]]}), "file-text", "blue"),
        _kpi("أوامر الشراء المفتوحة", _count("Purchase Order", {"docstatus":1,"status":["not in",["Completed","Closed"]]}), "clipboard", "green"),
        _kpi("الموردون", _count("Supplier"), "users", "purple"),
        _kpi("فواتير هذا الشهر", _count("Purchase Invoice", {"docstatus":1,"posting_date":["between",[start,end]],"is_return":0}), "file", "blue"),
    ]
    p["chart"] = {"title":"المشتريات الشهرية", "values":_monthly_sum("Purchase Invoice","posting_date","grand_total",{"docstatus":1,"is_return":0})}
    p["ranking"] = {"title":"أعلى الموردين هذا الشهر", "rows":_group_sum("Purchase Invoice","supplier","grand_total",{"docstatus":1,"posting_date":["between",[start,end]],"is_return":0})}
    p["quick_actions"] = [_action("أمر شراء", "Purchase Order","shopping-cart"),_action("فاتورة شراء","Purchase Invoice","file-plus"),_action("طلب شراء","Material Request","file-text"),_action("مورد جديد","Supplier","user-plus"),_action("دفعة مورد","Payment Entry","credit-card"),_action("استلام مشتريات","Purchase Receipt","package")]
    p["tables"] = [
        _table("آخر أوامر الشراء", [{"field":"name","label":"الأمر"},{"field":"supplier","label":"المورد"},{"field":"transaction_date","label":"التاريخ"},{"field":"grand_total","label":"القيمة","money":1}], _recent("Purchase Order",["name","supplier","transaction_date","grand_total"],{"docstatus":1}),"Purchase Order"),
        _table("آخر فواتير الشراء", [{"field":"name","label":"الفاتورة"},{"field":"supplier","label":"المورد"},{"field":"posting_date","label":"التاريخ"},{"field":"grand_total","label":"القيمة","money":1}], _recent("Purchase Invoice",["name","supplier","posting_date","grand_total"],{"docstatus":1,"is_return":0}),"Purchase Invoice"),
        _table("مستحقات الموردين", [{"field":"name","label":"الفاتورة"},{"field":"supplier","label":"المورد"},{"field":"due_date","label":"الاستحقاق"},{"field":"outstanding_amount","label":"المستحق","money":1,"danger":1}], _recent("Purchase Invoice",["name","supplier","due_date","outstanding_amount"],{"docstatus":1,"outstanding_amount":[">",0],"is_return":0},order_by="due_date asc"),"Purchase Invoice"),
        _table("طلبات الشراء", [{"field":"name","label":"الطلب"},{"field":"transaction_date","label":"التاريخ"},{"field":"status","label":"الحالة"},{"field":"company","label":"الشركة"}], _recent("Material Request",["name","transaction_date","status","company"],{"docstatus":1,"material_request_type":"Purchase"}),"Material Request"),
    ]
    return p


def _accounts():
    today=nowdate(); start,end=get_first_day(today),get_last_day(today)
    p=_base_payload("accounts","الحسابات")
    income=_sum("Sales Invoice",{"docstatus":1,"posting_date":["between",[start,end]],"is_return":0},"grand_total")
    expense=_sum("Purchase Invoice",{"docstatus":1,"posting_date":["between",[start,end]],"is_return":0},"grand_total")
    p["kpis"]=[
        _kpi("فواتير مبيعات الشهر",income,"trending-up","green",True),_kpi("فواتير مشتريات الشهر",expense,"trending-down","orange",True),
        _kpi("فرق الفواتير (ليس صافي الربح)",_difference(income, expense),"activity","blue",True),_kpi("الذمم المدينة",_sum("Sales Invoice",{"docstatus":1,"outstanding_amount":[">",0],"is_return":0},"outstanding_amount"),"users","purple",True),
        _kpi("الذمم الدائنة",_sum("Purchase Invoice",{"docstatus":1,"outstanding_amount":[">",0],"is_return":0},"outstanding_amount"),"credit-card","orange",True),
        _kpi("قيود هذا الشهر",_count("Journal Entry",{"docstatus":1,"posting_date":["between",[start,end]]}),"book-open","blue")]
    p["chart"]={"title":"الفواتير مبيعات الشهرية", "values":_monthly_sum("Sales Invoice","posting_date","grand_total",{"docstatus":1,"is_return":0})}
    p["ranking"]={"title":"أعلى العملاء مديونية", "rows":_group_sum("Sales Invoice","customer","outstanding_amount",{"docstatus":1,"outstanding_amount":[">",0],"is_return":0})}
    p["quick_actions"]=[_action("قيد يومية","Journal Entry","book-open"),_action("سند قبض/صرف","Payment Entry","credit-card"),_action("فاتورة مبيعات","Sales Invoice","file-plus"),_action("فاتورة مشتريات","Purchase Invoice","file-plus"),_action("تسوية بنكية","Bank Reconciliation Tool","repeat","/app/bank-reconciliation-tool"),_action("الأستاذ العام","General Ledger","bar-chart-2","/app/query-report/General Ledger")]
    p["tables"]=[
        _table("آخر القيود",[{"field":"name","label":"القيد"},{"field":"posting_date","label":"التاريخ"},{"field":"voucher_type","label":"النوع"},{"field":"total_debit","label":"مدين","money":1}],_recent("Journal Entry",["name","posting_date","voucher_type","total_debit"],{"docstatus":1}),"Journal Entry"),
        _table("آخر الدفعات",[{"field":"name","label":"السند"},{"field":"party","label":"الطرف"},{"field":"posting_date","label":"التاريخ"},{"field":"paid_amount","label":"المبلغ","money":1}],_recent("Payment Entry",["name","party","posting_date","paid_amount"],{"docstatus":1}),"Payment Entry"),
        _table("ذمم العملاء",[{"field":"name","label":"الفاتورة"},{"field":"customer","label":"العميل"},{"field":"due_date","label":"الاستحقاق"},{"field":"outstanding_amount","label":"المستحق","money":1}],_recent("Sales Invoice",["name","customer","due_date","outstanding_amount"],{"docstatus":1,"outstanding_amount":[">",0],"is_return":0},order_by="outstanding_amount desc"),"Sales Invoice"),
        _table("ذمم الموردين",[{"field":"name","label":"الفاتورة"},{"field":"supplier","label":"المورد"},{"field":"due_date","label":"الاستحقاق"},{"field":"outstanding_amount","label":"المستحق","money":1}],_recent("Purchase Invoice",["name","supplier","due_date","outstanding_amount"],{"docstatus":1,"outstanding_amount":[">",0],"is_return":0},order_by="outstanding_amount desc"),"Purchase Invoice")]
    return p


def _stock():
    p=_base_payload("stock","المخزون")
    p["kpis"]=[_kpi("الأصناف",_count("Item",{"disabled":0}),"package","blue"),_kpi("المخازن",_count("Warehouse",{"disabled":0}),"archive","purple"),_kpi("طلبات نقل المواد",_count("Stock Entry",{"docstatus":0}),"repeat","orange"),_kpi("استلامات مفتوحة",_count("Purchase Receipt",{"docstatus":1,"status":["not in",["Completed","Closed"]]}),"truck","green"),_kpi("تسليمات مفتوحة",_count("Delivery Note",{"docstatus":1,"status":["not in",["Completed","Closed"]]}),"truck","blue"),_kpi("طلبات مواد",_count("Material Request",{"docstatus":1}),"file-text","purple")]
    p["chart"]={"title":"قيمة الاستلامات الشهرية","values":_monthly_sum("Purchase Receipt","posting_date","grand_total",{"docstatus":1,"is_return":0})}
    p["ranking"]={"title":"أكثر الأصناف حركة", "rows":_group_sum("Delivery Note Item","item_code","qty",{},5) if _can_read("Delivery Note Item") else []}
    p["quick_actions"]=[_action("صنف جديد","Item","package"),_action("حركة مخزون","Stock Entry","repeat"),_action("طلب مواد","Material Request","file-text"),_action("استلام شراء","Purchase Receipt","truck"),_action("إشعار تسليم","Delivery Note","truck"),_action("جرد مخزون","Stock Reconciliation","check-square")]
    p["tables"]=[_table("آخر حركات المخزون",[{"field":"name","label":"الحركة"},{"field":"stock_entry_type","label":"النوع"},{"field":"posting_date","label":"التاريخ"},{"field":"docstatus","label":"الحالة"}],_recent("Stock Entry",["name","stock_entry_type","posting_date","docstatus"]),"Stock Entry"),_table("آخر الاستلامات",[{"field":"name","label":"الاستلام"},{"field":"supplier","label":"المورد"},{"field":"posting_date","label":"التاريخ"},{"field":"grand_total","label":"القيمة","money":1}],_recent("Purchase Receipt",["name","supplier","posting_date","grand_total"],{"docstatus":1}),"Purchase Receipt"),_table("آخر التسليمات",[{"field":"name","label":"التسليم"},{"field":"customer","label":"العميل"},{"field":"posting_date","label":"التاريخ"},{"field":"grand_total","label":"القيمة","money":1}],_recent("Delivery Note",["name","customer","posting_date","grand_total"],{"docstatus":1}),"Delivery Note"),_table("طلبات المواد",[{"field":"name","label":"الطلب"},{"field":"material_request_type","label":"النوع"},{"field":"transaction_date","label":"التاريخ"},{"field":"status","label":"الحالة"}],_recent("Material Request",["name","material_request_type","transaction_date","status"],{"docstatus":1}),"Material Request")]
    return p


def _projects():
    p=_base_payload("projects","المشاريع")
    p["kpis"]=[_kpi("المشاريع المفتوحة",_count("Project",{"status":"Open"}),"briefcase","blue"),_kpi("المشاريع المكتملة",_count("Project",{"status":"Completed"}),"check-circle","green"),_kpi("المهام المفتوحة",_count("Task",{"status":["not in",["Completed","Cancelled"]]}),"check-square","purple"),_kpi("المهام المتأخرة",_count("Task",{"status":["not in",["Completed","Cancelled"]],"exp_end_date":["<",nowdate()]}),"alert-triangle","orange"),_kpi("ساعات العمل",_sum("Timesheet",{"docstatus":1},"total_hours"),"clock","blue"),_kpi("المشاريع",_count("Project"),"folder","purple")]
    p["chart"]={"title":"ساعات العمل الشهرية","values":_monthly_sum("Timesheet","start_date","total_hours",{"docstatus":1})}
    p["ranking"]={"title":"المشاريع الأعلى تكلفة", "rows":_group_sum("Project","name","total_costing_amount",{},5)}
    p["quick_actions"]=[_action("مشروع جديد","Project","briefcase"),_action("مهمة جديدة","Task","check-square"),_action("سجل ساعات","Timesheet","clock"),_action("مصروف مشروع","Expense Claim","credit-card"),_action("طلب شراء","Material Request","file-text"),_action("عرض المشاريع","Project","folder","/app/project")]
    p["tables"]=[_table("آخر المشاريع",[{"field":"name","label":"المشروع"},{"field":"status","label":"الحالة"},{"field":"expected_start_date","label":"البداية"},{"field":"expected_end_date","label":"النهاية"}],_recent("Project",["name","status","expected_start_date","expected_end_date"]),"Project"),_table("المهام المفتوحة",[{"field":"name","label":"المهمة"},{"field":"project","label":"المشروع"},{"field":"exp_end_date","label":"الاستحقاق"},{"field":"status","label":"الحالة"}],_recent("Task",["name","project","exp_end_date","status"],{"status":["not in",["Completed","Cancelled"]]}),"Task"),_table("المهام المتأخرة",[{"field":"name","label":"المهمة"},{"field":"project","label":"المشروع"},{"field":"exp_end_date","label":"الاستحقاق"},{"field":"status","label":"الحالة"}],_recent("Task",["name","project","exp_end_date","status"],{"status":["not in",["Completed","Cancelled"]],"exp_end_date":["<",nowdate()]},order_by="exp_end_date asc"),"Task"),_table("آخر سجلات الوقت",[{"field":"name","label":"السجل"},{"field":"employee","label":"الموظف"},{"field":"start_date","label":"التاريخ"},{"field":"total_hours","label":"الساعات"}],_recent("Timesheet",["name","employee","start_date","total_hours"],{"docstatus":1}),"Timesheet")]
    return p


def _hr():
    p=_base_payload("hr","الموارد البشرية")
    p["kpis"]=[_kpi("الموظفون النشطون",_count("Employee",{"status":"Active"}),"users","blue"),_kpi("الحضور اليوم",_count("Attendance",{"attendance_date":nowdate(),"status":"Present","docstatus":1}),"user-check","green"),_kpi("الإجازات المفتوحة",_count("Leave Application",{"docstatus":1,"status":"Open"}),"calendar","purple"),_kpi("مطالبات المصروفات",_count("Expense Claim",{"docstatus":1,"status":["not in",["Paid","Rejected"]]}),"credit-card","orange"),_kpi("طلبات سلفة",_count("Employee Advance",{"docstatus":1,"status":["not in",["Paid","Cancelled","Returned"]]}),"dollar-sign","blue"),_kpi("الوظائف الشاغرة",_count("Job Opening",{"status":"Open"}),"briefcase","purple")]
    p["chart"]={"title":"الفواتير مشتريات الشهرية للموظفين","values":_monthly_sum("Expense Claim","posting_date","total_claimed_amount",{"docstatus":1})}
    p["ranking"]={"title":"أعلى مطالبات المصروفات", "rows":_group_sum("Expense Claim","employee_name","total_claimed_amount",{"docstatus":1},5)}
    p["quick_actions"]=[_action("موظف جديد","Employee","user-plus"),_action("حضور","Attendance","user-check"),_action("طلب إجازة","Leave Application","calendar"),_action("مطالبة مصروف","Expense Claim","credit-card"),_action("سلفة موظف","Employee Advance","dollar-sign"),_action("مسير رواتب","Payroll Entry","file-text")]
    p["tables"]=[_table("آخر الموظفين",[{"field":"name","label":"الكود"},{"field":"employee_name","label":"الموظف"},{"field":"department","label":"القسم"},{"field":"status","label":"الحالة"}],_recent("Employee",["name","employee_name","department","status"]),"Employee"),_table("الإجازات",[{"field":"name","label":"الطلب"},{"field":"employee_name","label":"الموظف"},{"field":"from_date","label":"من"},{"field":"to_date","label":"إلى"}],_recent("Leave Application",["name","employee_name","from_date","to_date"],{"docstatus":1}),"Leave Application"),_table("مطالبات المصروف",[{"field":"name","label":"المطالبة"},{"field":"employee_name","label":"الموظف"},{"field":"posting_date","label":"التاريخ"},{"field":"total_claimed_amount","label":"المبلغ","money":1}],_recent("Expense Claim",["name","employee_name","posting_date","total_claimed_amount"],{"docstatus":1}),"Expense Claim"),_table("الحضور اليوم",[{"field":"name","label":"السجل"},{"field":"employee_name","label":"الموظف"},{"field":"status","label":"الحالة"},{"field":"attendance_date","label":"التاريخ"}],_recent("Attendance",["name","employee_name","status","attendance_date"],{"attendance_date":nowdate(),"docstatus":1}),"Attendance")]
    return p


def _manufacturing():
    p=_base_payload("manufacturing","التصنيع")
    p["kpis"]=[_kpi("أوامر العمل المفتوحة",_count("Work Order",{"docstatus":1,"status":["not in",["Completed","Stopped","Closed"]]}),"settings","blue"),_kpi("أوامر مكتملة",_count("Work Order",{"docstatus":1,"status":"Completed"}),"check-circle","green"),_kpi("BOM فعال",_count("BOM",{"docstatus":1,"is_active":1}),"layers","purple"),_kpi("خطط الإنتاج",_count("Production Plan",{"docstatus":1}),"clipboard","orange"),_kpi("بطاقات العمل",_count("Job Card",{"docstatus":1,"status":["not in",["Completed","Cancelled"]]}),"tool","blue"),_kpi("حركات تصنيع",_count("Stock Entry",{"docstatus":1,"stock_entry_type":"Manufacture"}),"repeat","purple")]
    p["chart"]={"title":"الإنتاج المخطط شهريًا","values":_monthly_sum("Work Order","planned_start_date","qty",{"docstatus":1})}
    p["ranking"]={"title":"أكبر أوامر العمل", "rows":_group_sum("Work Order","production_item","qty",{"docstatus":1},5)}
    p["quick_actions"]=[_action("أمر عمل","Work Order","settings"),_action("BOM جديد","BOM","layers"),_action("خطة إنتاج","Production Plan","clipboard"),_action("بطاقة عمل","Job Card","tool"),_action("حركة تصنيع","Stock Entry","repeat"),_action("صنف","Item","package")]
    p["tables"]=[_table("أوامر العمل",[{"field":"name","label":"الأمر"},{"field":"production_item","label":"الصنف"},{"field":"qty","label":"الكمية"},{"field":"status","label":"الحالة"}],_recent("Work Order",["name","production_item","qty","status"],{"docstatus":1}),"Work Order"),_table("خطط الإنتاج",[{"field":"name","label":"الخطة"},{"field":"posting_date","label":"التاريخ"},{"field":"status","label":"الحالة"},{"field":"company","label":"الشركة"}],_recent("Production Plan",["name","posting_date","status","company"],{"docstatus":1}),"Production Plan"),_table("بطاقات العمل",[{"field":"name","label":"البطاقة"},{"field":"work_order","label":"أمر العمل"},{"field":"operation","label":"العملية"},{"field":"status","label":"الحالة"}],_recent("Job Card",["name","work_order","operation","status"],{"docstatus":1}),"Job Card"),_table("آخر BOM",[{"field":"name","label":"BOM"},{"field":"item","label":"الصنف"},{"field":"quantity","label":"الكمية"},{"field":"is_active","label":"نشط"}],_recent("BOM",["name","item","quantity","is_active"],{"docstatus":1}),"BOM")]
    return p


def _quality():
    p=_base_payload("quality","الجودة")
    p["kpis"]=[_kpi("فحوص الجودة",_count("Quality Inspection"),"shield","blue"),_kpi("مقبول",_count("Quality Inspection",{"docstatus":1,"status":"Accepted"}),"check-circle","green"),_kpi("مرفوض",_count("Quality Inspection",{"docstatus":1,"status":"Rejected"}),"x-circle","orange"),_kpi("إجراءات جودة",_count("Quality Action"),"activity","purple"),_kpi("اجتماعات جودة",_count("Quality Meeting"),"users","blue"),_kpi("ملاحظات جودة",_count("Quality Feedback"),"message-square","purple")]
    p["chart"]={"title":"فحوص الجودة الشهرية","values":_monthly_sum("Quality Inspection","report_date","sample_size",{"docstatus":1})}
    p["ranking"]={"title":"أكثر الأصناف فحصًا", "rows":_group_sum("Quality Inspection","item_code","sample_size",{"docstatus":1},5)}
    p["quick_actions"]=[_action("فحص جودة","Quality Inspection","shield"),_action("إجراء جودة","Quality Action","activity"),_action("اجتماع جودة","Quality Meeting","users"),_action("ملاحظات جودة","Quality Feedback","message-square"),_action("هدف جودة","Quality Goal","target"),_action("مراجعة جودة","Quality Review","check-square")]
    p["tables"]=[_table("آخر الفحوص",[{"field":"name","label":"الفحص"},{"field":"item_code","label":"الصنف"},{"field":"report_date","label":"التاريخ"},{"field":"status","label":"الحالة"}],_recent("Quality Inspection",["name","item_code","report_date","status"]),"Quality Inspection"),_table("إجراءات الجودة",[{"field":"name","label":"الإجراء"},{"field":"corrective_preventive","label":"النوع"},{"field":"status","label":"الحالة"},{"field":"review_date","label":"المراجعة"}],_recent("Quality Action",["name","corrective_preventive","status","review_date"]),"Quality Action"),_table("اجتماعات الجودة",[{"field":"name","label":"الاجتماع"},{"field":"date","label":"التاريخ"},{"field":"status","label":"الحالة"},{"field":"minutes","label":"المحضر"}],_recent("Quality Meeting",["name","date","status","minutes"]),"Quality Meeting"),_table("ملاحظات الجودة",[{"field":"name","label":"الملاحظة"},{"field":"customer","label":"العميل"},{"field":"date","label":"التاريخ"},{"field":"document_type","label":"المستند"}],_recent("Quality Feedback",["name","customer","date","document_type"]),"Quality Feedback")]
    return p


def _executive():
    today=nowdate(); start,end=get_first_day(today),get_last_day(today)
    p=_base_payload("dashboard","لوحة القيادة")
    income=_sum("Sales Invoice",{"docstatus":1,"posting_date":["between",[start,end]],"is_return":0},"grand_total")
    purchases=_sum("Purchase Invoice",{"docstatus":1,"posting_date":["between",[start,end]],"is_return":0},"grand_total")
    p["kpis"]=[_kpi("مبيعات الشهر",income,"trending-up","green",True),_kpi("مشتريات الشهر",purchases,"shopping-cart","purple",True),_kpi("فرق الفواتير (ليس صافي الربح)",_difference(income, purchases),"activity","blue",True),_kpi("مستحقات العملاء",_sum("Sales Invoice",{"docstatus":1,"outstanding_amount":[">",0],"is_return":0},"outstanding_amount"),"credit-card","orange",True),_kpi("المشاريع المفتوحة",_count("Project",{"status":"Open"}),"briefcase","blue"),_kpi("الموظفون",_count("Employee",{"status":"Active"}),"users","purple")]
    p["chart"]={"title":"المبيعات الشهرية","values":_monthly_sum("Sales Invoice","posting_date","grand_total",{"docstatus":1,"is_return":0})}
    p["ranking"]={"title":"أفضل العملاء", "rows":_group_sum("Sales Invoice","customer","grand_total",{"docstatus":1,"posting_date":["between",[start,end]],"is_return":0})}
    p["quick_actions"]=[_action("المبيعات","","trending-up","/app/elite-sales"),_action("المشتريات","","shopping-cart","/app/elite-purchases"),_action("الحسابات","","bar-chart-2","/app/elite-accounts"),_action("المخزون","","package","/app/elite-stock"),_action("المشاريع","","briefcase","/app/elite-projects"),_action("الموارد البشرية","","users","/app/elite-hr")]
    p["tables"]=[_table("آخر فواتير المبيعات",[{"field":"name","label":"الفاتورة"},{"field":"customer","label":"العميل"},{"field":"posting_date","label":"التاريخ"},{"field":"grand_total","label":"القيمة","money":1}],_recent("Sales Invoice",["name","customer","posting_date","grand_total"],{"docstatus":1,"is_return":0}),"Sales Invoice"),_table("آخر أوامر الشراء",[{"field":"name","label":"الأمر"},{"field":"supplier","label":"المورد"},{"field":"transaction_date","label":"التاريخ"},{"field":"grand_total","label":"القيمة","money":1}],_recent("Purchase Order",["name","supplier","transaction_date","grand_total"],{"docstatus":1}),"Purchase Order"),_table("المشاريع المفتوحة",[{"field":"name","label":"المشروع"},{"field":"status","label":"الحالة"},{"field":"expected_start_date","label":"البداية"},{"field":"expected_end_date","label":"النهاية"}],_recent("Project",["name","status","expected_start_date","expected_end_date"],{"status":"Open"}),"Project"),_table("المهام المتأخرة",[{"field":"name","label":"المهمة"},{"field":"project","label":"المشروع"},{"field":"exp_end_date","label":"الاستحقاق"},{"field":"status","label":"الحالة"}],_recent("Task",["name","project","exp_end_date","status"],{"status":["not in",["Completed","Cancelled"]],"exp_end_date":["<",today]},order_by="exp_end_date asc"),"Task")]
    return p


BUILDERS={"dashboard":_executive,"sales":_sales,"purchases":_purchases,"accounts":_accounts,"stock":_stock,"projects":_projects,"hr":_hr,"manufacturing":_manufacturing,"quality":_quality}


@frappe.whitelist()
def get_dashboard(module="dashboard", company=None):
    module=(module or "dashboard").strip().lower()
    if module not in BUILDERS:
        frappe.throw("Unknown Elite dashboard module")
    companies = frappe.get_list("Company", fields=["name", "default_currency"], order_by="name", limit_page_length=0)
    if not companies:
        frappe.throw("لا توجد شركة متاحة لعرض بياناتها.")
    preferred = company or frappe.defaults.get_user_default("Company")
    selected = next((row for row in companies if row["name"] == preferred), None)
    if company and selected is None:
        frappe.throw("الشركة المطلوبة غير متاحة.", frappe.PermissionError)
    selected = selected or companies[0]
    token = _context.set({"company": selected["name"], "currency": selected["default_currency"], "warnings": []})
    try:
        result = BUILDERS[module]()
        result["companies"] = [row["name"] for row in companies]
        result["ranking"]["money"] = module in {"dashboard", "sales", "purchases", "accounts", "projects", "hr"}
        return result
    finally:
        _context.reset(token)
