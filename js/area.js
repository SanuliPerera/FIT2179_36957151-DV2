const areaChart = {
  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",

  "width": "container",
  "height": 300,

  "data": {
    "url": "data/set1.csv"
  },

  "transform": [
    { "filter": "datum.blood_type != 'all'" },

    {
      "filter":
        "toDate(datum.date) >= toDate('2010-01-01') && toDate(datum.date) <= toDate('2025-12-31')"
    },

    { "timeUnit": "year", "field": "date", "as": "year" },

    {
      "aggregate": [
        {
          "op": "sum",
          "field": "donations",
          "as": "total_donations"
        }
      ],
      "groupby": ["year", "blood_type"]
    }
  ],

  "mark": {
    "type": "area",
    "interpolate": "monotone",
    "opacity": 0.65
  },

  "encoding": {
    "x": {
      "field": "year",
      "type": "temporal",
      "title": "Year"
    },

    "y": {
      "field": "total_donations",
      "type": "quantitative",
      "title": "Total Donations",
      "stack": "zero"
    },

    "color": {
      "field": "blood_type",
      "type": "nominal",

      "scale": {
        "range": [
          "#d8a2ae",
          "#ea708a",
          "#ba1c46",
          "#640125"
        ]
      },

      "legend": {
        "title": null, // <-- Setting this to null removes the legend title
        "titleFontWeight": "normal",
        "orient": "top",
        "direction": "horizontal",
        "titleOrient": "left"
      }
    },

    "tooltip": [
      {
        "field": "year",
        "type": "temporal",
        "format": "%Y"
      },
      { "field": "blood_type" },
      { "field": "total_donations" }
    ]
  },

  "autosize": {
    "type": "fit-x",
    "contains": "padding"
  }
};

vegaEmbed("#areaChart", areaChart, { actions: false });