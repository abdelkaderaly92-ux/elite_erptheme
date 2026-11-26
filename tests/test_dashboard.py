import importlib.util
import sys
import types
import unittest
from unittest.mock import Mock
from pathlib import Path

frappe = types.ModuleType('frappe')
frappe.utils = types.ModuleType('frappe.utils')
frappe.utils.flt = lambda value: float(value or 0)
frappe.utils.nowdate = lambda: '2026-11-26'
frappe.utils.get_first_day = Mock()
frappe.utils.get_last_day = Mock()
frappe.whitelist = lambda: lambda f: f
sys.modules['frappe'] = frappe
sys.modules['frappe.utils'] = frappe.utils
spec = importlib.util.spec_from_file_location('dashboard', Path(__file__).resolve().parents[1]/'elite_erpnext_theme/api/dashboard.py')
d = importlib.util.module_from_spec(spec)
spec.loader.exec_module(d)

class DashboardTests(unittest.TestCase):
    def setUp(self):
        self.token = d._context.set({'company':'A', 'currency':'SAR', 'warnings':[]})
        frappe.db = types.SimpleNamespace(exists=Mock(return_value=True))
        frappe.has_permission = Mock(return_value=True)
        frappe.get_meta = Mock(return_value=types.SimpleNamespace(has_field=lambda f: f=='company'))
        frappe.get_list = Mock(return_value=[])
        frappe.log_error = Mock()
        frappe.get_traceback = Mock(return_value='private failure')

    def tearDown(self):
        d._context.reset(self.token)

    def test_count_above_5000_and_company_permissions(self):
        frappe.get_list.return_value=[{'total':7001}]
        self.assertEqual(d._count('Customer'),7001)
        args=frappe.get_list.call_args.kwargs
        self.assertEqual(args['filters']['company'],'A')
        self.assertEqual(args['fields'],['count(distinct name) as total'])
        self.assertNotIn('ignore_permissions',args)

    def test_base_currency_sum(self):
        frappe.get_list.return_value=[{'total':475}]
        self.assertEqual(d._sum('Sales Invoice',{},'grand_total'),475)
        self.assertEqual(frappe.get_list.call_args.kwargs['fields'],['sum(base_grand_total) as total'])

    def test_outstanding_currency_conversion_and_ranking(self):
        frappe.get_list.return_value=[
            {'customer':'C','party_account_currency':'SAR','currency':'USD','conversion_rate':3.75,'total':100},
            {'customer':'C','party_account_currency':'USD','currency':'USD','conversion_rate':3.75,'total':100},
        ]
        self.assertEqual(d._sum('Sales Invoice',{},'outstanding_amount'),475)
        self.assertEqual(d._group_sum('Sales Invoice','customer','outstanding_amount'),[{'customer':'C','total':475}])

    def test_invalid_conversion_does_not_report_partial_total(self):
        frappe.get_list.return_value=[{'party_account_currency':'EUR','currency':'USD','conversion_rate':3.75,'total':100}]
        self.assertIsNone(d._sum('Sales Invoice',{},'outstanding_amount'))
        self.assertTrue(d._context.get()['warnings'])

    def test_failure_not_zero_and_no_private_error_leak(self):
        frappe.get_list.side_effect=RuntimeError('private failure')
        self.assertIsNone(d._count('Item'))
        self.assertIsNone(d._sum('Sales Invoice',{},'grand_total'))
        self.assertIsNone(d._difference(None,10))
        self.assertNotIn('private failure',str(d._context.get()['warnings']))
        self.assertTrue(frappe.log_error.called)

    def test_no_permission_never_queries(self):
        frappe.has_permission.return_value=False
        self.assertIsNone(d._count('Employee'))
        frappe.get_list.assert_not_called()

    def test_recent_currency_fields(self):
        d._recent('Sales Invoice',['name','grand_total','outstanding_amount'])
        fields=frappe.get_list.call_args.kwargs['fields']
        self.assertIn('base_grand_total as grand_total',fields)
        self.assertIn('party_account_currency as display_currency',fields)

    def test_company_selection_and_context_cleanup(self):
        frappe.get_list.return_value=[{'name':'B','default_currency':'USD'}]
        frappe.defaults=types.SimpleNamespace(get_user_default=lambda key:'B')
        original=d.BUILDERS['dashboard']
        d.BUILDERS['dashboard']=lambda:{'company':d._context.get()['company'],'ranking':{}}
        try:
            result=d.get_dashboard(company='B')
            self.assertEqual(result['company'],'B')
            self.assertEqual(d._context.get()['company'],'A')
        finally:
            d.BUILDERS['dashboard']=original

    def test_forbidden_company_rejected(self):
        frappe.get_list.return_value=[{'name':'A','default_currency':'SAR'}]
        frappe.PermissionError=PermissionError
        frappe.throw=Mock(side_effect=PermissionError('denied'))
        with self.assertRaises(PermissionError):
            d.get_dashboard(company='B')

if __name__=='__main__': unittest.main(verbosity=2)
