# URL patterns for the Reporting app
from django.urls import path
from . import views


urlpatterns = [
    # Main dashboard view
    path('', views.dashboard, name='dashboard'),

    # API endpoint to retrieve raw JSON data
    path('api/data/', views.get_json_data, name='api_data'),
]
