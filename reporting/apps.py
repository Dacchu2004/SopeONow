# App configuration for the 'reporting' Django app
from django.apps import AppConfig


class ReportingConfig(AppConfig):
    # Default primary key type
    default_auto_field = 'django.db.models.BigAutoField'

    # Python package name for the app
    name = 'reporting'
