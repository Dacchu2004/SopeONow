"""
sopeonow/urls.py — Root URL configuration for the SOPEONOW project.

Django's equivalent of Express's app.use() / router setup.
All routes are delegated to the 'reporting' app via include().
"""

from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

# ---------------------------------------------------------------------------
# ROOT URL PATTERNS
# path('', include('reporting.urls')) means:
#   "For ALL incoming URLs, hand off to reporting/urls.py to decide which
#    view handles it."
# This is exactly like Express: app.use('/', require('./routes/reporting'))
#
# The empty string '' does NOT mean "match only /". It means "match the
# start of every URL" and let reporting.urls handle the rest of the path.
# ---------------------------------------------------------------------------
urlpatterns = [
    path('', include('reporting.urls')),
]

# ---------------------------------------------------------------------------
# MEDIA FILE SERVING (development only)
# In production, Nginx/Apache serves the media folder directly.
# In development, Django needs this explicit rule to serve files in MEDIA_ROOT
# when they are requested at the MEDIA_URL prefix ('/media/').
# This line APPENDS to urlpatterns after the list is defined.
# ---------------------------------------------------------------------------
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
