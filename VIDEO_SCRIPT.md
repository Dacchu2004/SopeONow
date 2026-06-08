# SopeONow Assignment — Video Walkthrough Script
### Dharshan S | Target duration: 4–5 minutes
### Read at a natural conversational pace — pause at [PAUSE] markers

---

## OPENING (20–25 seconds)

Hi, I'm Dharshan S — B.E. graduate in AI and Machine Learning from Don
Bosco Institute of Technology, Bengaluru, batch of 2022 to 2026, with a
CGPA of 8.38. This is my technical assignment submission for SopeONow.

The assignment listed Django as an add-on advantage for shortlisting. I had
never written Django before, so I learned it specifically for this — and I
want to walk you through what I built and how it works.

The tech stack is Django for the backend and server-side rendering,
Bootstrap 5 for layout, ApexCharts for all four charts, and jQuery
Datatables for the doctor statistics table.

---

## DEMO SECTION 1 — Dashboard Overview (30–35 seconds)

[PAUSE — navigate to http://127.0.0.1:8000 in the browser, full screen]

This is the complete dashboard at localhost 8000. Let me give you a
quick orientation before diving in.

On the far left is the icon sidebar — navigation icons for different
sections of the system. Next to it is the Key Metrics panel, which shows
all the patient flow KPIs. The top right of the main area has the Zone
Statistics table — that's the comparison between Green, Yellow, and Red
zones. And on the far right is the Triage by Interval chart, the Waiting
Status cards, and the Doctor Statistics table.

The three charts along the bottom show Patients by Zone, Patients by
Interval, and Consultation by Doctor.

One thing to note right away — every time value you see on this page is in
hh:mm format, not raw seconds. I'll show exactly how that conversion
happens when I walk through the code.

And all of this data — every number, every label, every chart data point —
is coming live from the management.json file read on the Django backend.
Nothing is hardcoded.

---

## DEMO SECTION 2 — Key Metrics Panel (30–40 seconds)

[PAUSE — point to the Key Metrics panel on the left]

The Key Metrics panel shows the patient journey from registration through
to discharge, broken into stages.

The KPI Target is one hour — that's the A&E performance benchmark —
showing as 01:00. Compliance is 52%, meaning just over half of the 17
completed patients finished their visit within that one-hour target.

[PAUSE — point to the triage row]

Triage Done shows 35 patients, with an average triage time of 00:03 —
three minutes. Triage Waiting shows 32 patients still waiting.

[PAUSE — point to the footer]

At the bottom, the large numbers show Total Visits — 67 — and Visit Time,
which is 01:41. That's the average time from registration to discharge for
the 17 completed patients. The JSON stores that as 6084 seconds. I'll show
you in a moment how I convert that.

Below that is the payor breakdown — Insurance had 17 completed patients,
Self Pay had zero. And the residency split — all 17 are local.

---

## DEMO SECTION 3 — Zone Statistics Table (20–25 seconds)

[PAUSE — point to the Zone Statistics table]

The Zone Statistics table compares patient data across the three clinical
zones — Green, Yellow, and Red — colour-coded in the header to match the
zones themselves.

Yellow Zone had 24 total visits, 13 are still active, 11 have been
discharged. The average triage time for Yellow Zone is 00:04 — four
minutes. The average visit time, from entry to discharge, is 01:57.

Green Zone had 11 visits, with an average visit time of 00:57.

Red Zone had zero visits in this data snapshot.

---

## DEMO SECTION 4 — Charts (40–50 seconds)

[PAUSE — point to the bottom three charts]

Let me walk through the charts.

Patients by Interval on the right shows patient volume across ten time
slots through the day — 12am to 6am, 6am to 8am, and so on. The blue bars
are the patient counts. The red line is the average time in minutes for
each interval. The 8am to 10am slot has the highest average time — around
138 minutes.

[PAUSE — point to the Patients by Zone chart on the left]

Patients by Zone shows the same zone data as the table, but as a chart.
Yellow Zone had 24 patients with an average of about 125 minutes. Green
Zone had 11 patients at about 58 minutes. Red Zone and Pending both had
zero.

[PAUSE — point to the Doctor chart]

Consultation by Doctor shows the ten doctors on the x-axis — abbreviated
to first name plus last initial — with their total visit counts as bars
and average consultation time as a line. Nazima Chaudhary handled the most
visits at 10, and Ameen Uddin Mohammed had the highest average time at
around 39 minutes.

[PAUSE — point to the Triage by Interval chart on the right panel]

The Triage by Interval chart compares Triage Done versus Triage Not Done
across the same ten time intervals — four series total, two column groups
and two reference lines. This gives the clinical team a visual of when
patients were triaged versus when they arrived without triage.

Every single data point in all four charts comes from the dashboardData
JavaScript object — which is the JSON file passed through Django's template
system. I verified this: there are literally no hardcoded arrays in the
JavaScript file.

---

## DEMO SECTION 5 — Doctor Statistics Table (25–30 seconds)

[PAUSE — point to the Doctor Statistics table in the right panel]

The Doctor Statistics table lists the ten doctors with their patient counts
and average visit times. It's sorted by patient count descending on load,
so the busiest doctors appear first.

[PAUSE — type "Na" in the search box]

The search filters in real time — typing "Na" shows Nazima Chaudhary and
Naglaa Mahmoud only. This is jQuery Datatables working on top of the HTML
table that Django rendered.

[PAUSE — click to page 2]

Page 2 shows the remaining five doctors. Five per page, two pages total
for ten doctors.

[PAUSE — click the Pts column header]

And columns are sortable — clicking Pts re-sorts by patient count
ascending, so the doctors with fewest patients appear first.

---

## CODE WALKTHROUGH (50–60 seconds)

[PAUSE — switch to VS Code, open reporting/views.py]

Let me show you three key pieces of code.

First, views.py. This is the Django view function — the equivalent of an
Express route handler. I open management.json using os.path.join with
settings.MEDIA_ROOT, parse it with Python's built-in json.load, then build
a context dictionary. I pass the full dictionary as 'data' for template
variables, and also pass json.dumps of data as 'jsonData' — that's a JSON
string specifically for the charts. The view wraps the file read in a
try-except so a missing file shows a helpful error instead of a 500 crash.

[PAUSE — open reporting/templatetags/time_filters.py]

Second, time_filters.py. This is a Django custom template filter. The
register.filter decorator registers the seconds_to_hhmm function with
Django's template engine. Once registered, I write
{% load time_filters %} at the top of any template, and then I can use
{{ someValue|seconds_to_hhmm }} anywhere on the page. 6084 seconds becomes
01:41. 292 seconds becomes 00:04. The try-except handles None values
gracefully so a missing JSON key doesn't bring down the whole page.

[PAUSE — open templates/reporting/dashboard.html, find the script tag]

Third, the bridge between Django and JavaScript. This single line:
var dashboardData = JSON.parse with the escapejs filter, takes the JSON
string that views.py generated, embeds it safely in the HTML, and
JavaScript parses it back into a native object. Every chart in dashboard.js
reads from this object — intervalData.x for x-axis labels, intervalData.y
arrays for series data. Zero hardcoded values.

---

## CLOSING (20–25 seconds)

If I had more time, there are a few things I'd add: a date picker to load
different JSON snapshots and compare days, real-time data polling using
Django Channels, and a compliance breakdown pie chart from the KPI_BASED
data that's already in the JSON but not currently visualised.

I'd also add responsive breakpoints for tablets — right now the layout is
optimised for desktop at 1366px width and above.

Django's template-first architecture is genuinely elegant for data-heavy
dashboards like this one. The server handles all the data processing and
the browser just renders the output — it makes the frontend logic much
cleaner. I'd genuinely enjoy working on more projects like this at
SopeONow.

Thank you for your time.

---

## PRE-RECORDING CHECKLIST

Run through all ten before pressing record:

1.  [ ] Virtual environment is activated — terminal shows `(venv)` prefix
2.  [ ] Django server is running — terminal shows `Starting development
        server at http://127.0.0.1:8000/`
3.  [ ] `media/management.json` loads correctly — visit `/api/data/` and
        confirm raw JSON appears in the browser
4.  [ ] Dashboard opens cleanly at `http://127.0.0.1:8000` with zero
        browser console errors (DevTools → Console tab)
5.  [ ] All 4 charts have rendered with actual data — no empty white boxes
6.  [ ] Key Metrics times show `hh:mm` format (e.g. `01:41`), not raw
        numbers like `6084`
7.  [ ] Zone Statistics table has coloured Green / Yellow / Red headers
        with data in all rows
8.  [ ] Doctor Statistics table has search input and pagination controls
        visible and functional
9.  [ ] Zero scroll — page fits completely in the browser window at
        fullscreen; test by pressing F11 (full screen) and scrolling
10. [ ] Recording software is open (Loom / OBS), microphone tested,
        browser is in fullscreen mode, notifications silenced

---

## TIMING GUIDE

| Section                    | Target   |
|----------------------------|----------|
| Opening                    | 0:00–0:25 |
| Dashboard Overview         | 0:25–1:00 |
| Key Metrics Panel          | 1:00–1:40 |
| Zone Statistics Table      | 1:40–2:05 |
| Charts                     | 2:05–2:55 |
| Doctor Statistics Table    | 2:55–3:25 |
| Code Walkthrough           | 3:25–4:25 |
| Closing                    | 4:25–4:50 |
| **Total**                  | **~4:50** |

---

*Read at a comfortable pace — don't rush. The evaluator is watching the
screen more than listening to the words. Let the demo breathe.*
