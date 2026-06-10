/**
 * dashboard.js — SopeONow Reporting Dashboard
 *
 * Colours taken directly from Figma CSS (verbatim):
 *
 *   Triage by Interval:
 *     Triage Done bars  → linear-gradient rgba(114,192,144,.81) → #C6F0C2  (#72C090)
 *     Triage Done line  → #72C090
 *     Not Done bars     → linear-gradient rgba(153,153,153,.7) → #DDDDDD
 *     Not Done line     → #999999
 *
 *   Patients by Interval:
 *     Bars              → linear-gradient rgba(103,103,149,.9) → #EBEBFF  (#676795)
 *     Line / area       → #676795
 *
 *   Triage by Zone:
 *     Bars + line       → #72C090  (same green as Triage Interval Done)
 *
 *   Patients by Doctor:
 *     Bars              → linear-gradient #A26985 → #F9F5F7
 *     Line / area       → #A26985
 *
 * KPI annotation: 3600 s = 60 min → y = 60 on minute-scale y-axis.
 *
 * ZERO hardcoded data — every value comes from dashboardData.
 */

document.addEventListener('DOMContentLoaded', function () {

  /* ── Guard ── */
  if (typeof dashboardData === 'undefined') {
    console.error('[SopeONow] dashboardData not found. Check template extra_js block.');
    return;
  }

  /* ── Data references ── */
  var AE           = dashboardData.graphs.AccidentEmergency;
  var intervalData = AE.interval['barline-1'];
  var triageData   = AE.triage['comparison-1'];
  var zoneData     = AE.Zone['barpie-1'].bar;
  var doctorData   = AE.Doctor['barline-1'];

  /* ── Helper: seconds → hh:mm ── */
  function toHHMM(seconds) {
    if (!seconds || isNaN(seconds) || seconds < 0) return '00:00';
    var h = Math.floor(seconds / 3600);
    var m = Math.floor((seconds % 3600) / 60);
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  /* ── Helper: seconds array → minutes array ── */
  function toMins(arr) { return arr.map(function (s) { return Math.round(s / 60); }); }

  /* ── Helper: minute value → hh:mm label ── */
  function minToHHMM(mins) {
    var h = Math.floor(mins / 60);
    var m = Math.floor(mins % 60);
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  /* ── KPI dashed annotation — Figma: #5CB176 dashed, label "KPI : 01:00" ── */
  var KPI_ANNOTATION = {
    yaxis: [{
      y: 60,           /* KPI = 60 on the count scale */
      yAxisIndex: 0,   /* Main scale index */
      borderColor: '#5CB176',
      strokeDashArray: 5,
      borderWidth: 1.5,
      label: {
        show: true,
        text: 'KPI : 01:00',
        position: 'right',
        offsetX: -6,
        style: {
          color: '#FFFFFF',
          background: '#5CB176',
          fontSize: '9px',
          fontWeight: 700,
          fontFamily: "'Roboto', sans-serif",
          padding: { left: 5, right: 5, top: 2, bottom: 2 }
        }
      }
    }]
  };

  /* ── Shared ApexCharts defaults ── */
  var BASE = {
    chart: {
      toolbar: { show: false },
      animations: { enabled: true, speed: 500 },
      fontFamily: "'Roboto', 'Segoe UI', system-ui, sans-serif",
      background: 'transparent',
      parentHeightOffset: 0
    },
    grid: {
      borderColor: 'rgba(0, 0, 0, 0.04)',
      strokeDashArray: 3,
      padding: { top: 10, right: 15, bottom: 8, left: 22 }
    },
    legend: {
      show: false
    },
    tooltip: { shared: true, intersect: false, theme: 'light' },
    plotOptions: {
      bar: {
        columnWidth: '55%',
        borderRadius: 10,
        borderRadiusApplication: 'end',
        dataLabels: { position: 'bottom' }
      }
    }
  };

  /* ── Chart height: compute concrete pixels from viewport so ApexCharts  ── */
  /* ── always renders at the correct size regardless of flex timing.      ── */
  /* ── Each chart row is 25.83 vh; subtract 54 px to ensure it fits.      ── */
  function chartH() {
    return Math.max(160, Math.round(window.innerHeight * 0.2583) - 54);
  }

  var FIGMA_INTERVALS = [
    '12am - 2am', '2am - 4am', '4am - 6am', '6am - 8am', '8am - 10am', '10am - 12pm',
    '12pm - 2pm', '2pm - 4pm', '4pm - 6pm', '6pm - 8pm', '8pm - 10pm', '10pm - 12am'
  ];

  var X_LABEL = {
    style: { fontSize: '9px', colors: '#777777', fontWeight: 500 },
    rotate: -40,
    rotateAlways: true,
    maxHeight: 45,
    hideOverlappingLabels: false
  };
  var Y_HIDDEN = { show: false, min: 0 };

  /* ── Time y-axis: keep KPI line at y=60 min always inside the viewport ── */
  /* ── by ensuring the axis max is at least 65 min even when all data    ── */
  /* ── values are below the KPI threshold.                               ── */
  var Y_TIME = { show: false, min: 0, max: function (m) { return Math.max(m * 1.15, 65); } };


  /* ═══════════════════════════════════════════════════════════
     CHART 1 — TRIAGE BY INTERVAL
     Figma colours:
       Triage Done column   #72C090  → gradient to #C6F0C2
       Triage Done area     #72C090  (lighter fill)
       Triage Not Done col  rgba(153,153,153,0.7) → #DDDDDD
       Triage Not Done area #999999  (lighter fill)
     ═══════════════════════════════════════════════════════════ */
  var triOpts = {
    chart:  Object.assign({}, BASE.chart, { type: 'line', height: chartH() }),
    series: [
      { name: 'Traige Done',                    type: 'column', data: triageData.y[0].data },
      { name: 'Traige done (Avg Time)',          type: 'area',   data: triageData.y[0].data },
      { name: 'Traige Not done',                type: 'column', data: triageData.y[2].data }
    ],
    colors: ['#72C090', '#72C090', '#999999'],
    fill: {
      type:    ['gradient', 'gradient', 'gradient'],
      opacity: [1,          1,           1],
      gradient: {
        shade: 'light',
        type: 'vertical',
        shadeIntensity: 0.2,
        gradientToColors: ['#C6F0C2', undefined, '#DDDDDD'],
        opacityFrom: [0.81, 0.5, 0.7],
        opacityTo:   [1.0,  0.0, 1.0],
        stops: [0, 100]
      }
    },
    stroke: { curve: 'smooth', width: [0, 2.5, 0] },
    xaxis:  { categories: FIGMA_INTERVALS, labels: X_LABEL, axisBorder: { show: true, color: 'rgba(0, 0, 0, 0.15)', height: 0.5 }, axisTicks: { show: false } },
    yaxis:  [Y_HIDDEN, Y_HIDDEN, Y_HIDDEN],
    annotations: KPI_ANNOTATION,
    grid: BASE.grid,
    legend: Object.assign({}, BASE.legend, { fontSize: '9px' }),
    plotOptions: Object.assign({}, BASE.plotOptions, { bar: Object.assign({}, BASE.plotOptions.bar, { columnWidth: '65%' }) }),
    dataLabels: {
      enabled: true,
      enabledOnSeries: [0, 1, 2],
      style: { fontSize: '9px', fontWeight: 'bold', fontFamily: "'Roboto',sans-serif" },
      background: { enabled: true, padding: 3, borderRadius: 6, borderWidth: 0, dropShadow: { enabled: false } },
      formatter: function (val, opts) {
        var si = opts.seriesIndex;
        var pi = opts.dataPointIndex;
        if (si === 1) return toHHMM(triageData.y[1].data[pi]);
        return val;
      }
    },
    tooltip: {
      shared: true,
      y: { formatter: function (val, opts) {
        var si = opts.seriesIndex;
        var pi = opts.dataPointIndex;
        if (si === 1) return toHHMM(triageData.y[1].data[pi]) + ' avg';
        return val + ' pts';
      }}
    }
  };
  new ApexCharts(document.querySelector('#chart-triage-interval'), triOpts).render();


  /* ═══════════════════════════════════════════════════════════
     CHART 2 — TRIAGE BY ZONE
     Figma: green bars (#72C090 → #C6F0C2 gradient) + green area line
     ═══════════════════════════════════════════════════════════ */
  var zoneOpts = {
    chart:  Object.assign({}, BASE.chart, { type: 'line', height: chartH() }),
    series: [
      { name: zoneData.y[0].name, type: 'column', data: zoneData.y[0].data },
      { name: zoneData.y[1].name, type: 'area',   data: zoneData.y[0].data }
    ],
    colors: ['#72C090', '#72C090'],
    fill: {
      type:    ['gradient', 'gradient'],
      opacity: [1, 1],
      gradient: {
        shade: 'light',
        type: 'vertical',
        gradientToColors: ['#C6F0C2', undefined],
        opacityFrom: [0.81, 0.5],
        opacityTo:   [1.0, 0.0],
        stops: [0, 100]
      }
    },
    stroke: { curve: 'smooth', width: [0, 3] },
    xaxis: {
      categories: zoneData.x.map(function (c) { return c === 'Pending' ? 'Unallocated' : c; }),
      labels: { style: { fontSize: '9px', colors: '#777777', fontWeight: 500 }, hideOverlappingLabels: false, maxHeight: 45 },
      axisBorder: { show: true, color: 'rgba(0, 0, 0, 0.15)', height: 0.5 }, axisTicks: { show: false }
    },
    yaxis: [Y_HIDDEN, Y_HIDDEN],
    annotations: KPI_ANNOTATION,
    grid: BASE.grid,
    legend: BASE.legend,
    plotOptions: BASE.plotOptions,
    dataLabels: {
      enabled: true,
      enabledOnSeries: [0, 1],
      style: { fontSize: '10px', fontWeight: 'bold', fontFamily: "'Roboto',sans-serif" },
      background: {
        enabled: true, padding: 4, borderRadius: 8, borderWidth: 0,
        dropShadow: { enabled: false }
      },
      formatter: function (val, opts) {
        if (opts.seriesIndex === 1) {
          return toHHMM(zoneData.y[1].data[opts.dataPointIndex]);
        }
        return val;
      }
    },
    tooltip: {
      shared: true,
      y: { formatter: function (val, opts) {
        if (opts.seriesIndex === 0) return val + ' patients';
        return toHHMM(zoneData.y[1].data[opts.dataPointIndex]) + ' avg';
      }}
    }
  };
  new ApexCharts(document.querySelector('#chart-triage-zone'), zoneOpts).render();


  /* ═══════════════════════════════════════════════════════════
     CHART 3 — PATIENTS BY INTERVAL
     Figma: Navy-300 bars (#676795, gradient → #EBEBFF) + navy area line
     ═══════════════════════════════════════════════════════════ */
  var piOpts = {
    chart:  Object.assign({}, BASE.chart, { type: 'line', height: chartH() }),
    series: [
      { name: intervalData.y[0].name, type: 'column', data: intervalData.y[0].data },
      { name: intervalData.y[1].name, type: 'area',   data: intervalData.y[0].data }
    ],
    colors: ['#676795', '#676795'],
    fill: {
      type:    ['gradient', 'gradient'],
      opacity: [1, 1],
      gradient: {
        shade: 'light',
        type: 'vertical',
        gradientToColors: ['#EBEBFF', undefined],
        opacityFrom: [0.9, 0.5],
        opacityTo:   [1.0, 0.0],
        stops: [0, 100]
      }
    },
    stroke: { curve: 'smooth', width: [0, 3] },
    xaxis:  { categories: FIGMA_INTERVALS, labels: X_LABEL, axisBorder: { show: true, color: 'rgba(0, 0, 0, 0.15)', height: 0.5 }, axisTicks: { show: false } },
    yaxis:  [Y_HIDDEN, Y_HIDDEN],
    annotations: KPI_ANNOTATION,
    grid: BASE.grid,
    legend: BASE.legend,
    plotOptions: BASE.plotOptions,
    dataLabels: {
      enabled: true,
      enabledOnSeries: [0, 1],
      style: { fontSize: '9px', fontWeight: 'bold', fontFamily: "'Roboto',sans-serif" },
      background: { enabled: true, padding: 3, borderRadius: 6, borderWidth: 0, dropShadow: { enabled: false } },
      formatter: function (val, opts) {
        if (opts.seriesIndex === 1) {
          return toHHMM(intervalData.y[1].data[opts.dataPointIndex]);
        }
        return val;
      }
    },
    tooltip: {
      shared: true,
      y: { formatter: function (val, opts) {
        if (opts.seriesIndex === 0) return val + ' pts';
        return toHHMM(intervalData.y[1].data[opts.dataPointIndex]) + ' avg';
      }}
    }
  };
  new ApexCharts(document.querySelector('#chart-patients-interval'), piOpts).render();


  /* ═══════════════════════════════════════════════════════════
     CHART 4 — PATIENTS BY DOCTOR
     Figma: maroon-400 bars (#A26985 → #F9F5F7 gradient) + maroon line
     ═══════════════════════════════════════════════════════════ */
  var pdOpts = {
    chart:  Object.assign({}, BASE.chart, { type: 'line', height: chartH() }),
    series: [
      { name: doctorData.y[0].name, type: 'column', data: doctorData.y[0].data },
      { name: doctorData.y[1].name, type: 'area',   data: doctorData.y[0].data }
    ],
    colors: ['#A26985', '#A26985'],
    fill: {
      type:    ['gradient', 'gradient'],
      opacity: [1, 1],
      gradient: {
        shade: 'light',
        type: 'vertical',
        gradientToColors: ['#F9F5F7', undefined],
        opacityFrom: [0.9, 0.5],
        opacityTo:   [1.0, 0.0],
        stops: [0, 100]
      }
    },
    stroke: { curve: 'smooth', width: [0, 3] },
    xaxis:  { categories: doctorData.x, labels: X_LABEL, axisBorder: { show: true, color: 'rgba(0, 0, 0, 0.15)', height: 0.5 }, axisTicks: { show: false } },
    yaxis:  [Y_HIDDEN, Y_HIDDEN],
    annotations: KPI_ANNOTATION,
    grid: BASE.grid,
    legend: BASE.legend,
    plotOptions: BASE.plotOptions,
    dataLabels: {
      enabled: true,
      enabledOnSeries: [0, 1],
      style: { fontSize: '9px', fontWeight: 'bold', fontFamily: "'Roboto',sans-serif" },
      background: { enabled: true, padding: 3, borderRadius: 6, borderWidth: 0, dropShadow: { enabled: false } },
      formatter: function (val, opts) {
        if (opts.seriesIndex === 1) {
          return toHHMM(doctorData.y[1].data[opts.dataPointIndex]);
        }
        return val;
      }
    },
    tooltip: {
      shared: true,
      y: { formatter: function (val, opts) {
        if (opts.seriesIndex === 0) return val + ' visits';
        return toHHMM(doctorData.y[1].data[opts.dataPointIndex]) + ' avg';
      }}
    }
  };
  new ApexCharts(document.querySelector('#chart-patients-doctor'), pdOpts).render();


  /* ═══════════════════════════════════════════════════════════
     JQUERY DATATABLES — Doctor Statistics
     Custom search box (#customDoctorSearch) drives the table filter.
     ═══════════════════════════════════════════════════════════ */
  if (typeof $.fn.DataTable !== 'undefined') {

    var table = $('#doctorTable').DataTable({
      pageLength:   4,      /* ← FIX: 4 rows per page matches Figma */
      lengthChange: false,
      searching:    true,
      ordering:     true,
      info:         false,
      autoWidth:    false,
      dom:          'tp',   /* ← FIX: table + paginate; no extra .bottom wrapper that
                               can get clipped by overflow:hidden              */
      language: {
        paginate: {
          previous: '<i class="bi bi-chevron-left"></i>',
          next:     '<i class="bi bi-chevron-right"></i>'
        },
        emptyTable: 'No doctor data available'
      },
      columnDefs: [
        { targets: 2, orderData: 2 },  /* sort by data-order (raw seconds) */
        { targets: 1, className: 'text-center' }
      ],
      order: [[1, 'desc']]
    });

    /* Wire custom search input */
    $('#customDoctorSearch').on('keyup', function () {
      table.search(this.value).draw();
    });

  } else {
    console.warn('[SopeONow] jQuery DataTables not loaded. Check CDN script order in base.html.');
  }

}); /* end DOMContentLoaded */