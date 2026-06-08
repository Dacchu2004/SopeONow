"""
reporting/views.py — View functions for the Reporting app.

A Django "view" is the equivalent of an Express route handler:
  app.get('/', (req, res) => { res.render('dashboard', data); })

In Django:
  def dashboard(request):
      return render(request, 'dashboard.html', context)

The 'context' dictionary is how you pass Python data to HTML templates.
Every key in context becomes a template variable accessible as {{ key }}.
"""

import json
import os

from django.conf import settings
from django.http import JsonResponse
from django.shortcuts import render


def _load_json_data():
    """
    Helper function: read and parse management.json from the media folder.

    Constructs the absolute file path using MEDIA_ROOT from settings.py,
    then uses Python's built-in json module to parse it into a dict.

    Returns:
        tuple: (data_dict, error_string)
            - On success: (dict, None)
            - On failure: (None, error_message_string)
    """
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
    """
    Main dashboard view — reads management.json and renders the dashboard.

    Context variables passed to dashboard.html:
      data        — full Python dict (for direct template access like
                    {{ data.key_metrics.total.count }})
      jsonData    — JSON string (for JavaScript/ApexCharts via escapejs)
      key_metrics — shortcut to data['key_metrics'] (cleaner in templates)
      zonestats   — shortcut to data['zonestats']
      inprogress  — shortcut to data['inprogress']
      completed   — shortcut to data['completed']
      docstats    — shortcut to data['docstats'] (list of doctor dicts)
      dttm        — timestamp string from the JSON

    json.dumps(data) converts the Python dict back to a JSON string.
    This string is embedded in the HTML template via {{ jsonData|escapejs }},
    which escapes quotes/backslashes so it is safe inside a JS string literal.
    JavaScript then runs JSON.parse("...") to get a native JS object for
    ApexCharts — this is the bridge between Django (Python) and the browser.
    """
    data, error = _load_json_data()

    if error:
        # Render an error state — the template can check {{ error }} and show
        # a helpful message instead of crashing with a 500 error.
        context = {'error': error}
        return render(request, 'reporting/dashboard.html', context)

    context = {
        # Full dict — used for any template variable not in the shortcuts below
        'data': data,

        # JSON string for JavaScript — ApexCharts reads from this
        # json.dumps() is the Python equivalent of JSON.stringify()
        'jsonData': json.dumps(data),

        # Convenience shortcuts — keeps template variables concise
        'key_metrics': data.get('key_metrics', {}),
        'zonestats': data.get('zonestats', {}),
        'inprogress': data.get('inprogress', {}),
        'completed': data.get('completed', {}),
        'docstats': data.get('docstats', []),
        'dttm': data.get('dttm', ''),
    }

    return render(request, 'reporting/dashboard.html', context)


def get_json_data(request):
    """
    Debug/API endpoint — returns the raw JSON data as a JSON HTTP response.

    Visit http://127.0.0.1:8000/api/data/ in the browser to inspect the full
    JSON payload and verify the file is loading correctly.

    JsonResponse is Django's equivalent of Express's res.json(data).
    It automatically sets Content-Type: application/json and serialises the dict.
    """
    data, error = _load_json_data()

    if error:
        return JsonResponse({'error': error}, status=500)

    return JsonResponse(data)
