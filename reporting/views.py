# View functions for the Reporting app
import json
import os

from django.conf import settings
from django.http import JsonResponse
from django.shortcuts import render


def _load_json_data():
    # Helper to load management data from json
    json_path = os.path.join(settings.MEDIA_ROOT, 'management.json')
    try:
        with open(json_path, 'r', encoding='utf-8') as f:
            data = json.load(f)
        return data, None
    except FileNotFoundError:
        error_msg = (
            f"management.json not found at: {json_path}. "
            "Please place the JSON file in the 'media/' folder."
        )
        return None, error_msg
    except json.JSONDecodeError as exc:
        error_msg = f"management.json contains invalid JSON: {exc}"
        return None, error_msg


def dashboard(request):
    # Main dashboard view
    data, error = _load_json_data()

    if error:
        context = {'error': error}
        return render(request, 'reporting/dashboard.html', context)

    context = {
        # Raw data dict
        'data': data,

        # JSON serialized string for JavaScript ApexCharts
        'jsonData': json.dumps(data),

        # Shortcuts for template access
        'key_metrics': data.get('key_metrics', {}),
        'zonestats': data.get('zonestats', {}),
        'inprogress': data.get('inprogress', {}),
        'completed': data.get('completed', {}),
        'docstats': data.get('docstats', []),
        'dttm': data.get('dttm', ''),
    }

    return render(request, 'reporting/dashboard.html', context)


def get_json_data(request):
    # Debug/API endpoint returning raw JSON response
    data, error = _load_json_data()

    if error:
        return JsonResponse({'error': error}, status=500)

    return JsonResponse(data)
