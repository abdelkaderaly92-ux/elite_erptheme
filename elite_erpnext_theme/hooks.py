app_name = "elite_erpnext_theme"
app_title = "Elite ERPNext Theme"
app_publisher = "Elite Control"
app_description = "Complete RTL ERPNext v15 UI + automatic dashboards"
app_email = "info@elitecontrol.com"
app_license = "MIT"

app_include_css = ["/assets/elite_erpnext_theme/css/elite_erp.css"]
app_include_js = [
    "/assets/elite_erpnext_theme/js/elite_dashboard_engine.js",
    "/assets/elite_erpnext_theme/js/elite_erp.js",
]

after_install = "elite_erpnext_theme.install.after_install"
after_migrate = "elite_erpnext_theme.install.after_migrate"

fixtures = []
