"""
reporting/urls.py — URL patterns for the Reporting app.

CREATE this file manually — Django does NOT generate it with startapp.
This is the app-level router: equivalent to Express's sub-router
  const router = express.Router();
  router.get('/', dashboardHandler);
  module.exports = router;

The '.' in 'from . import views' means "from the current Python package"
(i.e., the 'reporting' folder). This is Python's relative import syntax —
equivalent to const views = require('./views') in Node.js.

The name='dashboard' argument lets templates generate URLs dynamically:
  {% url 'dashboard' %}  →  '/'
This is safer than hardcoding '/' everywhere — if the URL ever changes,
only this file needs updating.
"""

from django.urls import path
from . import views


urlpatterns = [
    # Root URL '/' → the main dashboard view
    path('', views.dashboard, name='dashboard'),

    # Debug endpoint — returns raw JSON so you can verify data is loading.
    # Visit http://127.0.0.1:8000/api/data/ to inspect the full JSON payload.
    path('api/data/', views.get_json_data, name='api_data'),
]
