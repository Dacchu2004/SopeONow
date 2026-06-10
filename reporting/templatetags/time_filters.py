# Custom template filters for time conversions
from django import template

register = template.Library()


@register.filter(name='seconds_to_hhmm')
def seconds_to_hhmm(value):
    # Convert seconds to hh:mm format
    try:
        value = int(value)
        if value < 0:
            return '00:00'
        hours = value // 3600
        minutes = (value % 3600) // 60
        return f'{hours:02d}:{minutes:02d}'
    except (ValueError, TypeError):
        return '00:00'
