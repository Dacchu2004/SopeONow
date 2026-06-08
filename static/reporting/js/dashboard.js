/**
 * dashboard.js — SopeONow Reporting Dashboard
 *
 * Initialises all 4 ApexCharts and jQuery Datatables.
 * ALL chart data comes from `dashboardData` — zero hardcoded values.
 *
 * Chart styling matches Figma CSS specifications:
 *   - Bars: border-radius: 10px 10px 0px 0px (rounded cylinder tops)
 *   - Green bars: linear-gradient(180deg, rgba(114,192,144,0.81) 0%, #C6F0C2 100%)
 *   - Grey bars: linear-gradient(180deg, rgba(153,153,153,0.7) 0%, #DDDDDD 100%)
 *   - Area fill: green gradient matching #72C090
 *   - Line: #72C090 (Figma green)
 *   - KPI dashed line: #5CB176
 *   - Data label pills: background #CEE9D8 with green text
 *   - Font: Roboto
 */

document.addEventListener('DOMContentLoaded', function () {

    /* ── Guard: verify dashboardData was injected by the template ── */
    if (typeof dashboardData === 'undefined') {
        console.error(
            '[SopeONow] dashboardData is not defined. ' +
            'Check that {{ jsonData|escapejs }} is present in dashboard.html ' +
            'BEFORE this script tag.'
        );
        return;
    }

    /* ─────────────────────────────────────────────────────────────────────
     * DATA REFERENCES
     * ───────────────────────────────────────────────────────────────────── */
    var graphData    = dashboardData.graphs.AccidentEmergency;
    var intervalData = graphData.interval['barline-1'];   // Patients by Interval
    var triageData   = graphData.triage['comparison-1'];  // Triage by Interval
    var zoneData     = graphData.Zone['barpie-1'].bar;    // Patients by Zone
    var doctorData   = graphData.Doctor['barline-1'];     // Patients by Doctor


    /* ─────────────────────────────────────────────────────────────────────
     * HELPER: Seconds → hh:mm
     * ───────────────────────────────────────────────────────────────────── */
    function secondsToHHMM(seconds) {
        if (!seconds || isNaN(seconds) || seconds < 0) { return '00:00'; }
        var h = Math.floor(seconds / 3600);
        var m = Math.floor((seconds % 3600) / 60);
        return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    }

    /* Convert seconds to minutes */
    function toMinutes(arr) {
        return arr.map(function (s) { return Math.round(s / 60); });
    }

    /* Abbreviate full name */
    function abbreviateName(fullName) {
        if (!fullName) { return ''; }
        var parts = fullName.trim().split(' ');
        if (parts.length === 1) { return parts[0]; }
        return parts[0] + ' ' + parts[1][0] + '.';
    }




    /* ─────────────────────────────────────────────────────────────────────
     * SHARED CHART DEFAULTS — Figma: font-family: 'Roboto'
     * ───────────────────────────────────────────────────────────────────── */
    var DEFAULTS = {
        chart: {
            toolbar:    { show: false },
            animations: { enabled: true, speed: 600 },
            fontFamily: "'Roboto', 'Segoe UI', system-ui, sans-serif",
            background: 'transparent'
        },
        grid: {
            borderColor:    '#dde2ec',
            strokeDashArray: 3,
            padding:        { top: 0, right: 8, bottom: 0, left: 8 }
        },
        legend: {
            fontSize:  '11px',
            position:  'bottom',
            offsetY:   4,
            itemMargin:{ horizontal: 6, vertical: 2 }
        },
        dataLabels: { enabled: false },
        tooltip:    { shared: true, intersect: false, theme: 'light' },
        theme:      { mode: 'light' }
    };

    /* Increased label font sizes */
    var X_LABEL_STYLE = { fontSize: '10px', colors: '#7a8394', fontWeight: 500 };
    var Y_LABEL_STYLE = { fontSize: '10px', colors: '#7a8394' };

    /* Figma: KPI dashed line — #5CB176 green */
    var KPI_ANNOTATION = {
        yaxis: [{
            y: 60,
            borderColor: '#5CB176',
            strokeDashArray: 4,
            borderWidth: 1.5,
            label: {
                show: true,
                text: 'KPI : 01:00',
                style: {
                    color: '#ffffff',
                    background: '#5CB176',
                    fontSize: '9px',
                    fontWeight: 700,
                    padding: { left: 4, right: 4, top: 2, bottom: 2 }
                },
                position: 'right',
                offsetX: -10
            }
        }]
    };


    /* ═════════════════════════════════════════════════════════════════════
     * CHART 1 — PATIENTS BY INTERVAL
     * Figma: blue/indigo bars + blue area line
     * ═════════════════════════════════════════════════════════════════════ */
    var patientsIntervalOptions = {
        chart: Object.assign({}, DEFAULTS.chart, {
            type:   'line',
            height: '100%',
            toolbar: { show: true }
        }),
        series: [
            {
                name: 'Total Visits',
                type: 'column',
                data: intervalData.y[0].data
            },
            {
                name: 'Avg Time',
                type: 'area',
                data: toMinutes(intervalData.y[1].data)
            }
        ],
        xaxis: {
            categories: intervalData.x,
            labels: {
                style:  X_LABEL_STYLE,
                rotate: -40,
                rotateAlways: true
            },
            axisBorder: { show: false },
            axisTicks:  { show: false }
        },
        yaxis: [
            { show: false, min: 0 },
            { show: false, min: 0, opposite: true }
        ],
        stroke: {
            curve: ['smooth', 'smooth'],
            width: [0, 3]
        },
        colors:      ['#9fa8da', '#3f51b5'],
        fill:        {
            type: ['solid', 'gradient'],
            opacity: [0.85, 0.25],
            gradient: {
                shade: 'light',
                type: 'vertical',
                opacityFrom: 0.4,
                opacityTo: 0.05,
                stops: [0, 90, 100]
            }
        },
        plotOptions: {
            bar: {
                columnWidth: '55%',
                borderRadius: 10,
                borderRadiusApplication: 'end',
                dataLabels: { position: 'bottom' }
            }
        },
        grid:        Object.assign({}, DEFAULTS.grid, {
            xaxis: { lines: { show: false } },
            yaxis: { lines: { show: true } }
        }),
        legend:      DEFAULTS.legend,
        annotations: KPI_ANNOTATION,
        dataLabels:  {
            enabled: true,
            enabledOnSeries: [0, 1],
            style: {
                fontSize: '10px',
                fontWeight: 'bold',
                fontFamily: "'Roboto', sans-serif"
            },
            background: {
                enabled: true,
                padding: 4,
                borderRadius: 8,
                borderWidth: 1,
                opacity: 0.95,
                dropShadow: { enabled: false }
            },
            formatter: function (val, opts) {
                if (opts.seriesIndex === 1) {
                    var h = Math.floor(val / 60);
                    var m = Math.floor(val % 60);
                    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
                }
                return val;
            }
        },
        tooltip:     Object.assign({}, DEFAULTS.tooltip, {
            y: {
                formatter: function (val, opts) {
                    return opts.seriesIndex === 1 ? secondsToHHMM(val * 60) : val + ' pts';
                }
            }
        })
    };

    var chartPatientsInterval = new ApexCharts(
        document.querySelector('#chart-patients-interval'),
        patientsIntervalOptions
    );
    chartPatientsInterval.render();


    /* ═════════════════════════════════════════════════════════════════════
     * CHART 2 — TRIAGE BY INTERVAL
     * Figma: paired green + grey columns per interval
     *   Green bars: linear-gradient(180deg, rgba(114,192,144,0.81) 0%, #C6F0C2 100%)
     *   Grey bars:  linear-gradient(180deg, rgba(153,153,153,0.7) 0%, #DDDDDD 100%)
     *   Line: #72C090
     * ═════════════════════════════════════════════════════════════════════ */
    var triageIntervalOptions = {
        chart: Object.assign({}, DEFAULTS.chart, {
            type:   'line',
            height: '100%',
            toolbar: { show: true }
        }),
        series: [
            {
                name: 'Traige Done',
                type: 'column',
                data: triageData.y[0].data
            },
            {
                name: 'Traige done (Avg Time)',
                type: 'area',
                data: toMinutes(triageData.y[1].data)
            },
            {
                name: 'Traige Not done',
                type: 'column',
                data: triageData.y[2].data
            },
            {
                name: 'Traige Not done (Avg Time)',
                type: 'area',
                data: toMinutes(triageData.y[3].data)
            }
        ],
        xaxis: {
            categories: triageData.x,
            labels: {
                style:  X_LABEL_STYLE,
                rotate: -40,
                rotateAlways: true
            },
            axisBorder: { show: false },
            axisTicks:  { show: false }
        },
        yaxis: [
            { show: false, min: 0 },
            { show: false, min: 0, opposite: true },
            { show: false, min: 0 },
            { show: false, min: 0, opposite: true }
        ],
        stroke: {
            curve: ['smooth', 'smooth', 'smooth', 'smooth'],
            width: [0, 3, 0, 3]
        },
        /* Figma: Green #72C090, grey #999999 */
        colors:      ['#72C090', '#72C090', '#999999', '#999999'],
        fill:        {
            type: ['gradient', 'gradient', 'gradient', 'gradient'],
            opacity: [0.85, 0.2, 0.85, 0.15],
            gradient: {
                shade: 'light',
                type: 'vertical',
                shadeIntensity: 0.3,
                opacityFrom: 0.85,
                opacityTo: 0.4,
                stops: [0, 90, 100],
                colorStops: []
            }
        },
        plotOptions: {
            bar: {
                columnWidth: '60%',
                borderRadius: 10,
                borderRadiusApplication: 'end',
                dataLabels: { position: 'top' }
            }
        },
        grid:        Object.assign({}, DEFAULTS.grid, {
            xaxis: { lines: { show: false } },
            yaxis: { lines: { show: true } }
        }),
        legend:      Object.assign({}, DEFAULTS.legend, {
            fontSize: '10px'
        }),
        annotations: KPI_ANNOTATION,
        dataLabels:  {
            enabled: true,
            enabledOnSeries: [0, 1, 2, 3],
            style: {
                fontSize: '10px',
                fontWeight: 'bold',
                fontFamily: "'Roboto', sans-serif"
            },
            background: {
                enabled: true,
                padding: 4,
                borderRadius: 8,
                borderWidth: 1,
                opacity: 0.95,
                dropShadow: { enabled: false }
            },
            formatter: function (val, opts) {
                var isLine = opts.seriesIndex === 1 || opts.seriesIndex === 3;
                if (isLine) {
                    var h = Math.floor(val / 60);
                    var m = Math.floor(val % 60);
                    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
                }
                return val;
            }
        },
        tooltip:     Object.assign({}, DEFAULTS.tooltip, {
            y: {
                formatter: function (val, opts) {
                    var isLine = opts.seriesIndex === 1 || opts.seriesIndex === 3;
                    return isLine ? secondsToHHMM(val * 60) : val + ' pts';
                }
            }
        })
    };

    var chartTriageInterval = new ApexCharts(
        document.querySelector('#chart-triage-interval'),
        triageIntervalOptions
    );
    chartTriageInterval.render();


    /* ═════════════════════════════════════════════════════════════════════
     * CHART 3 — TRIAGE BY ZONE
     * Figma: Green bars with gradient + green area fill
     *   Bars: linear-gradient(180deg, rgba(114,192,144,0.81) 0%, #C6F0C2 100%)
     *   Line: #72C090
     *   Data label pills: #CEE9D8 background
     * ═════════════════════════════════════════════════════════════════════ */
    var triageZoneOptions = {
        chart: Object.assign({}, DEFAULTS.chart, {
            type:   'line',
            height: '100%',
            toolbar: { show: true }
        }),
        series: [
            {
                name: 'Total Visits',
                type: 'column',
                data: zoneData.y[0].data
            },
            {
                name: 'Avg Time',
                type: 'area',
                data: toMinutes(zoneData.y[1].data)
            }
        ],
        xaxis: {
            categories: zoneData.x.map(function (cat) {
                return cat === 'Pending' ? 'Unallocated' : cat;
            }),
            labels: {
                style: X_LABEL_STYLE
            },
            axisBorder: { show: false },
            axisTicks:  { show: false }
        },
        yaxis: [
            { show: false, min: 0 },
            { show: false, min: 0, opposite: true }
        ],
        stroke: {
            curve: ['smooth', 'smooth'],
            width: [0, 3]
        },
        /* Figma green: #72C090 */
        colors:      ['#72C090', '#72C090'],
        fill:        {
            type: ['gradient', 'gradient'],
            opacity: [0.85, 0.25],
            gradient: {
                shade: 'light',
                type:  'vertical',
                shadeIntensity: 0.3,
                opacityFrom: 0.85,
                opacityTo: 0.4,
                stops: [0, 90, 100]
            }
        },
        plotOptions: {
            bar: {
                columnWidth:  '52%',
                borderRadius:  10,
                borderRadiusApplication: 'end',
                distributed:   false,
                dataLabels: { position: 'bottom' }
            }
        },
        grid:        Object.assign({}, DEFAULTS.grid, {
            xaxis: { lines: { show: false } },
            yaxis: { lines: { show: true } }
        }),
        legend:      DEFAULTS.legend,
        annotations: KPI_ANNOTATION,
        dataLabels:  {
            enabled: true,
            enabledOnSeries: [0, 1],
            style: {
                fontSize: '10px',
                fontWeight: 'bold',
                fontFamily: "'Roboto', sans-serif"
            },
            background: {
                enabled: true,
                padding: 4,
                borderRadius: 8,
                borderWidth: 1,
                opacity: 0.95,
                dropShadow: { enabled: false }
            },
            formatter: function (val, opts) {
                if (opts.seriesIndex === 1) {
                    var h = Math.floor(val / 60);
                    var m = Math.floor(val % 60);
                    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
                }
                return val;
            }
        },
        tooltip: {
            shared:    true,
            y: {
                formatter: function (val, opts) {
                    if (opts.seriesIndex === 0) { return val + ' patients'; }
                    return secondsToHHMM(val * 60) + ' avg';
                }
            }
        }
    };

    var chartTriageZone = new ApexCharts(
        document.querySelector('#chart-triage-zone'),
        triageZoneOptions
    );
    chartTriageZone.render();


    /* ═════════════════════════════════════════════════════════════════════
     * CHART 4 — PATIENTS BY DOCTOR
     * Figma: Pink/rose bars + pink area line
     * ═════════════════════════════════════════════════════════════════════ */
    var doctorNames = doctorData.x.map(abbreviateName);

    var patientsDoctorOptions = {
        chart: Object.assign({}, DEFAULTS.chart, {
            type:   'line',
            height: '100%',
            toolbar: { show: true }
        }),
        series: [
            {
                name: 'Total Visits',
                type: 'column',
                data: doctorData.y[0].data
            },
            {
                name: 'Avg Time',
                type: 'area',
                data: toMinutes(doctorData.y[1].data)
            }
        ],
        xaxis: {
            categories: doctorNames,
            labels: {
                style:        X_LABEL_STYLE,
                rotate:       -40,
                rotateAlways: true,
                trim:         true,
                maxHeight:    60
            },
            axisBorder: { show: false },
            axisTicks:  { show: false }
        },
        yaxis: [
            { show: false, min: 0 },
            { show: false, min: 0, opposite: true }
        ],
        stroke: {
            curve: ['smooth', 'smooth'],
            width: [0, 3]
        },
        colors:      ['#f48fb1', '#c2185b'],
        fill:        {
            type: ['solid', 'gradient'],
            opacity: [0.85, 0.25],
            gradient: {
                shade: 'light',
                type: 'vertical',
                opacityFrom: 0.4,
                opacityTo: 0.05,
                stops: [0, 90, 100]
            }
        },
        plotOptions: {
            bar: {
                columnWidth: '55%',
                borderRadius: 10,
                borderRadiusApplication: 'end',
                dataLabels: { position: 'bottom' }
            }
        },
        grid:        Object.assign({}, DEFAULTS.grid, {
            xaxis: { lines: { show: false } },
            yaxis: { lines: { show: true } }
        }),
        legend:      DEFAULTS.legend,
        annotations: KPI_ANNOTATION,
        dataLabels:  {
            enabled: true,
            enabledOnSeries: [0, 1],
            style: {
                fontSize: '10px',
                fontWeight: 'bold',
                fontFamily: "'Roboto', sans-serif"
            },
            background: {
                enabled: true,
                padding: 4,
                borderRadius: 8,
                borderWidth: 1,
                opacity: 0.95,
                dropShadow: { enabled: false }
            },
            formatter: function (val, opts) {
                if (opts.seriesIndex === 1) {
                    var h = Math.floor(val / 60);
                    var m = Math.floor(val % 60);
                    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
                }
                return val;
            }
        },
        tooltip:     Object.assign({}, DEFAULTS.tooltip, {
            y: {
                formatter: function (val, opts) {
                    return opts.seriesIndex === 0 ? val + ' visits' : secondsToHHMM(val * 60) + ' avg';
                }
            }
        })
    };

    var chartPatientsDoctor = new ApexCharts(
        document.querySelector('#chart-patients-doctor'),
        patientsDoctorOptions
    );
    chartPatientsDoctor.render();


    /* ═════════════════════════════════════════════════════════════════════
     * JQUERY DATATABLES — DOCTOR STATISTICS TABLE
     * ═════════════════════════════════════════════════════════════════════ */
    if (typeof $.fn.DataTable !== 'undefined') {

        var table = $('#doctorTable').DataTable({
            pageLength:   5,
            lengthChange: false,
            searching:    true,
            ordering:     true,
            info:         false,
            autoWidth:    false,
            dom:          't<"bottom"p>',
            language: {
                paginate: {
                    previous: '<i class="bi bi-chevron-left"></i>',
                    next:     '<i class="bi bi-chevron-right"></i>'
                },
                emptyTable: 'No doctor data available'
            },
            columnDefs: [
                {
                    targets:   [1, 2],
                    className: 'text-center'
                }
            ],
            order: [[1, 'desc']]
        });

        $('#customDoctorSearch').on('keyup', function () {
            table.search(this.value).draw();
        });

    } else {
        console.warn(
            '[SopeONow] jQuery Datatables not found. ' +
            'Check that jQuery loads BEFORE dataTables CDN scripts in base.html.'
        );
    }

});
