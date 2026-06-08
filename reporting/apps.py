"""
reporting/apps.py — App configuration for the 'reporting' Django app.

Django auto-generates this file when you run: python manage.py startapp reporting
It is Django's equivalent of the "name" field in package.json — it identifies
the app and provides a hook for app-level startup logic (if ever needed).

When INSTALLED_APPS contains 'reporting' (short form), Django looks at this
file to find the AppConfig class and reads the 'name' attribute to confirm
the app's Python package name.
"""

from django.apps import AppConfig


class ReportingConfig(AppConfig):
    """Configuration class for the Reporting app."""

    # Use BigAutoField as the default primary key type for any future models.
    default_auto_field = 'django.db.models.BigAutoField'

    # 'name' must match the Python package name (the folder name: 'reporting').
    # Django uses this to locate the app in the project.
    name = 'reporting'
