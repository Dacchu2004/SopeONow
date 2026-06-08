"""
reporting/templatetags/time_filters.py — Custom Django template filters.

Django's template tag system lets you write Python functions that are
callable directly inside HTML templates using the | pipe syntax:
  {{ some_value|seconds_to_hhmm }}

This is equivalent to:
  - A custom EJS helper:       <%- secondsToHHMM(someValue) %>
  - A Handlebars helper:       {{secondsToHHMM someValue}}
  - A React utility function:  {secondsToHHMM(someValue)}

To use a custom filter in a template, you must first load it:
  {% load time_filters %}   ← like: import { secondsToHHMM } from './utils'

Then use it anywhere on the page:
  {{ someSeconds|seconds_to_hhmm }}  → '01:41'

IMPORTANT: The 'reporting/templatetags/' folder MUST contain an __init__.py
file (even if empty). Without it, Python does not recognise the folder as a
package, and Django cannot find or import time_filters.py at all.
"""

from django import template

# ---------------------------------------------------------------------------
# register: the Library object that registers our functions into Django's
# global template tag registry. Every custom tag/filter file needs this.
# ---------------------------------------------------------------------------
register = template.Library()


@register.filter(name='seconds_to_hhmm')
def seconds_to_hhmm(value):
    """
    Convert a time value in seconds to hh:mm string format.

    The management.json stores all time durations as integer seconds.
    This filter converts them to a human-readable hh:mm display.

    Examples:
        6084  → '01:41'   (1 hour 41 minutes)
        3540  → '00:59'   (59 minutes)
        229   → '00:03'   (3 minutes 49 seconds — minutes only, seconds dropped)
        0     → '00:00'
        None  → '00:00'   (safe fallback for missing JSON keys)

    The // operator is Python integer (floor) division:
        6084 // 3600 = 1         (hours)
        6084 % 3600  = 884
        884  // 60   = 14        (minutes)

    The f-string format {hours:02d} zero-pads to 2 digits: 1 → '01'.

    Args:
        value: Integer seconds (or any value castable to int).

    Returns:
        str: Time in 'hh:mm' format, or '00:00' on any error.
    """
    try:
        value = int(value)
        if value < 0:
            return '00:00'
        hours = value // 3600
        minutes = (value % 3600) // 60
        return f'{hours:02d}:{minutes:02d}'
    except (ValueError, TypeError):
        # Handles None, non-numeric strings, or any unexpected type
        # gracefully — returns '00:00' instead of crashing the page render.
        return '00:00'
