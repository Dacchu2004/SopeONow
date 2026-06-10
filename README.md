# SopeONow — Management Dashboard

### Django · Bootstrap 5 · ApexCharts · jQuery Datatables

A hospital Accident & Emergency management dashboard built with Django
server-side rendering. Reads live data from a JSON file and renders dynamic
charts, KPI metrics, zone statistics, and an interactive doctor table — all
within a no-scroll viewport layout.

---

## Features

- **Real-time A&E metrics** — triage times, zone breakdowns, consultation
  wait counts, payor and residency splits, IP transfer tracking
- **4 dynamic ApexCharts** (mixed column/line) — zero hardcoded data points;
  every value sourced from `management.json` via the Django template engine
- **Zone Statistics table** — Green / Yellow / Red zone comparison with
  colour-coded headers and `hh:mm` time formatting
- **Doctor Statistics table** — jQuery Datatables with live search,
  sortable columns, and 5-per-page pagination
- **Waiting Status cards** — live counts and average wait times for triage
  and consultation queues
- **No-scroll layout** — entire dashboard fits in `100vh` using CSS Grid
  and viewport units; tested at 1920×1080, 1440×900, and 1366×768
- **Custom Django template tag** — `seconds_to_hhmm` converts raw seconds
  from JSON into `hh:mm` display format across all metrics
- **Zero inline styles** — every CSS rule lives in `dashboard.css`
- **No React, no Node.js** — pure Django server-side rendering with
  Bootstrap, vanilla JS, and CDN-loaded libraries

---

## Tech Stack

| Layer       | Technology                              |
|-------------|-----------------------------------------|
| Backend     | Python 3.9+ · Django 4.2+              |
| Templating  | Django Template Language (DTL)          |
| Styling     | CSS (viewport units) · Bootstrap 5.3   |
| Charts      | ApexCharts (CDN)                        |
| Tables      | jQuery Datatables 1.13 (CDN)            |
| Icons       | Bootstrap Icons 1.11 (CDN)             |
| Data source | `media/management.json` (JSON file)     |

---

## Prerequisites

- Python 3.9 or higher (`python --version` to check)
- pip (bundled with Python 3.4+)
- An internet connection on first load (CDN libraries)

No Node.js, no npm, no build step required.

---

## Setup & Run

### 1 — Unzip the project

```bash
unzip sopeonow-project.zip
cd sopeonow-project
```

### 2 — Create a virtual environment

```bash
python -m venv venv
```

Activate it:

```bash
# macOS / Linux
source venv/bin/activate

# Windows (Command Prompt)
venv\Scripts\activate.bat

# Windows (PowerShell)
venv\Scripts\Activate.ps1
```

Your terminal prompt will change to show `(venv)` when active.

### 3 — Install dependencies

```bash
pip install -r requirements.txt
```

This installs Django only. All frontend libraries load from CDN at runtime.

### 4 — Verify the data file

`media/management.json` is included in the submission. Confirm it exists:

```bash
# macOS / Linux
ls media/management.json

# Windows
dir media\management.json
```

If the file is missing, place it in the `media/` folder manually.

### 5 — Run the development server

```bash
python manage.py runserver
```

Expected output:
```
Django version X.X, using settings 'sopeonow.settings'
Starting development server at http://127.0.0.1:8000/
Quit the server with CONTROL-C.
```

### 6 — Open the dashboard

Visit **http://127.0.0.1:8000** in your browser.

A debug endpoint is also available to inspect the raw JSON data:
**http://127.0.0.1:8000/api/data/**

---

## Project Structure

```
sopeonow-project/
│
├── manage.py                        ← Django management CLI entry point
├── requirements.txt                 ← Python dependencies (Django only)
├── README.md                        ← This file
│
├── sopeonow/                        ← Django project configuration
│   ├── settings.py                  ← INSTALLED_APPS, STATIC, MEDIA config
│   └── urls.py                      ← Root URL dispatcher → reporting.urls
│
├── reporting/                       ← Django app: "Reporting"
│   ├── views.py                     ← Reads JSON, builds context, renders template
│   ├── urls.py                      ← App URL patterns (/ and /api/data/)
│   ├── apps.py                      ← App configuration (name = 'reporting')
│   └── templatetags/
│       ├── __init__.py              ← Required Python package marker (empty)
│       └── time_filters.py          ← Custom filter: seconds_to_hhmm
│
├── media/
│   └── management.json              ← A&E data source (single source of truth)
│
├── static/reporting/
│   ├── css/dashboard.css            ← All styles; viewport units; no inline styles
│   └── js/dashboard.js             ← ApexCharts init + jQuery Datatables init
│
└── templates/reporting/
    ├── base.html                    ← CDN links, layout shell, block definitions
    └── dashboard.html               ← Full dashboard; extends base; all template vars
```

---

## Key Implementation Notes

### Time Conversion: `seconds_to_hhmm`

All durations in `management.json` are stored as integer seconds.
A custom Django template filter converts them to `hh:mm` for display:

```python
# reporting/templatetags/time_filters.py
@register.filter(name='seconds_to_hhmm')
def seconds_to_hhmm(value):
    hours   = value // 3600
    minutes = (value % 3600) // 60
    return f'{hours:02d}:{minutes:02d}'
```

Usage in templates (after `{% load time_filters %}`):

```django
{{ completed.avg_act_tm|seconds_to_hhmm }}   {# 6084 → "01:41" #}
{{ key_metrics.triage_done.time|seconds_to_hhmm }}  {# 229 → "00:03" #}
```

A matching JavaScript helper in `dashboard.js` ensures tooltip values
display in the same format.

### No-Scroll Layout

The entire dashboard fits in `100vh`. The grid math is exact:

| Container           | Measurement              | Total     |
|---------------------|--------------------------|-----------|
| `.app-wrapper` rows | `5.19vh + 94.81vh`       | = 100vh ✓ |
| `.main-content-area` columns | `5.21vw + 27.92vw + 66.87vw` | = 100vw ✓ |
| `.charts-area` rows | `25.83vh (top) + 25.83vh (mid) + 39.44vh (bot)` | = 91.10vh (plus padding/gaps = 94.81vh) ✓ |

Every container has `overflow: hidden`. Scrollbars are suppressed globally
via `scrollbar-width: none` and `::-webkit-scrollbar { display: none }`.

### Dynamic Charts (Zero Hardcoded Data)

`views.py` passes the full JSON dict as a string to the template:

```python
context = {
    'jsonData': json.dumps(data),   # Python dict → JSON string
    ...
}
```

`dashboard.html` embeds it safely for JavaScript:

```django
<script>
    var dashboardData = JSON.parse("{{ jsonData|escapejs }}");
</script>
```

`dashboard.js` reads every chart value from this object — x-axis labels,
series names, data arrays, and series types all come from `dashboardData`:

```javascript
var intervalData = dashboardData.graphs.AccidentEmergency.interval['barline-1'];
series: [
    { name: intervalData.y[0].name, type: intervalData.y[0].type,
      data: intervalData.y[0].data }
]
```

### jQuery Datatables

The doctor statistics HTML table is rendered server-side by Django's
`{% for doc in docstats %}` loop. Datatables enhances it client-side with
search and pagination — no server round-trip needed.

The time column stores raw seconds in `data-seconds` for numeric sorting,
while displaying the human-readable `hh:mm` value from the template tag.

---

## Evaluation Checklist

| Criterion                  | Implementation                                         |
|----------------------------|--------------------------------------------------------|
| Django project structure   | `sopeonow/` + `reporting/` app, correct `INSTALLED_APPS` |
| Custom template tag        | `reporting/templatetags/time_filters.py`               |
| JSON read from backend     | `views.py` via `json.load()` + `settings.MEDIA_ROOT`   |
| No inline styles           | Zero `style=""` attributes; all rules in `dashboard.css` |
| No hardcoded chart data    | Verified: no literal arrays in `dashboard.js`           |
| No scroll                  | `overflow: hidden` + `vh` units throughout              |
| 4 ApexCharts               | Interval, Triage, Zone, Doctor — all mixed column/line  |
| jQuery Datatables          | Search + sort + pagination on `#doctorTable`            |
| Template inheritance       | `dashboard.html` extends `base.html` via `{% extends %}` |
| PEP 8 compliance           | All Python files formatted; docstrings on all functions  |

---

## API Endpoint (Debugging)

`GET http://127.0.0.1:8000/api/data/`

Returns the raw contents of `management.json` as a JSON HTTP response.
Useful to verify the file is loading correctly before inspecting the UI.

---

## Troubleshooting

**`TemplateDoesNotExist: reporting/dashboard.html`**
Check that `TEMPLATES['DIRS']` in `settings.py` includes `BASE_DIR / 'templates'`.

**`management.json not found` error on the dashboard**
Ensure the file is at `sopeonow-project/media/management.json`.
Visit `/api/data/` — if it returns an error, the path is wrong.

**Static files returning 404 (`dashboard.css`, `dashboard.js`)**
Confirm `STATICFILES_DIRS = [BASE_DIR / 'static']` is in `settings.py`
and the virtual environment is activated.

**Charts render as empty boxes**
Open DevTools → Console. A missing `ApexCharts is not defined` error means
the CDN script order in `base.html` is wrong — ApexCharts must load before
`dashboard.js`.

**`'seconds_to_hhmm' is not a valid filter`**
The `templatetags/__init__.py` file is missing (must exist, even if empty),
or `{% load time_filters %}` is absent from the template.

---

*Built by Dharshan S · B.E. AI & ML, DBIT Bengaluru (2022–2026)*
*Assignment submission for SopeONow full-stack developer shortlisting*
