const butterflyChart = {
  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
  "autosize": { "type": "fit-x", "contains": "padding" },
  "padding": 10,
  "width": "container",
  "height": 400,

  "data": { "url": "data/summary.csv" },

  "transform": [
    // Remove Kuala Lumpur
    { "filter": "datum.state != 'Kuala Lumpur'" },

    // Totals
    {
      "joinaggregate": [
        { "op": "sum", "field": "donations", "as": "total_donations" },
        { "op": "sum", "field": "pledges", "as": "total_pledges" }
      ]
    },

    // Exact percentages
    {
      "calculate": "(datum.donations / datum.total_donations) * 100",
      "as": "donations_pct_raw"
    },
    {
      "calculate": "(datum.pledges / datum.total_pledges) * 100",
      "as": "pledges_pct_raw"
    },

    // Rounded percentages (1 decimal place)
    {
      "calculate": "round(datum.donations_pct_raw * 10) / 10",
      "as": "donations_pct_round"
    },
    {
      "calculate": "round(datum.pledges_pct_raw * 10) / 10",
      "as": "pledges_pct_round"
    },

    // Rank rows so we can adjust the final row
    {
      "window": [
        { "op": "row_number", "as": "row_num" }
      ],
      "sort": [{ "field": "state", "order": "ascending" }]
    },

    // Count rows
    {
      "joinaggregate": [
        { "op": "count", "as": "total_rows" }
      ]
    },

    // Sum rounded percentages
    {
      "joinaggregate": [
        { "op": "sum", "field": "donations_pct_round", "as": "don_round_sum" },
        { "op": "sum", "field": "pledges_pct_round", "as": "pledge_round_sum" }
      ]
    },

    // Adjustment amounts
    {
      "calculate": "100 - datum.don_round_sum",
      "as": "don_adjust"
    },
    {
      "calculate": "100 - datum.pledge_round_sum",
      "as": "pledge_adjust"
    },

    // Apply adjustment ONLY to last row
    {
      "calculate":
        "datum.row_num == datum.total_rows ? datum.donations_pct_round + datum.don_adjust : datum.donations_pct_round",
      "as": "donations_pct_final"
    },
    {
      "calculate":
        "datum.row_num == datum.total_rows ? datum.pledges_pct_round + datum.pledge_adjust : datum.pledges_pct_round",
      "as": "pledges_pct_final"
    },

    // Make donations negative for butterfly layout
    {
      "calculate": "-datum.donations_pct_final",
      "as": "donations_pct"
    },

    // Labels
    {
      "calculate": "format(abs(datum.donations_pct_final), '.1f') + '%'",
      "as": "donations_label"
    },
    {
      "calculate": "format(datum.pledges_pct_final, '.1f') + '%'",
      "as": "pledges_label"
    }
  ],

  "layer": [
    {
      "mark": { "type": "bar", "color": "#3273a7" },
      "encoding": {
        "y": {
          "field": "state",
          "type": "ordinal",
          "sort": { "field": "donations_pct", "order": "descending" }
        },
        "x": {
          "field": "donations_pct",
          "type": "quantitative",
          "scale": { "domain": [-50, 50] },
          "axis": {
            "title": "Share of Total (%)",
            "labelExpr": "abs(datum.value)"
          }
        },
        "tooltip": [
          { "field": "state", "type": "nominal", "title": "State" },
          {
            "field": "donations",
            "type": "quantitative",
            "title": "Total Donations",
            "format": ",d"
          },
          {
            "field": "donations_label",
            "type": "nominal",
            "title": "National Share"
          }
        ]
      }
    },

    {
      "mark": { "type": "bar", "color": "#F28E2B" },
      "encoding": {
        "y": { "field": "state", "type": "ordinal" },
        "x": {
          "field": "pledges_pct_final",
          "type": "quantitative"
        },
        "tooltip": [
          { "field": "state", "type": "nominal", "title": "State" },
          {
            "field": "pledges",
            "type": "quantitative",
            "title": "Total Pledges",
            "format": ",d"
          },
          {
            "field": "pledges_label",
            "type": "nominal",
            "title": "National Share"
          }
        ]
      }
    },

    {
      "mark": {
        "type": "text",
        "align": "right",
        "dx": -5,
        "baseline": "middle"
      },
      "encoding": {
        "y": { "field": "state", "type": "ordinal" },
        "x": { "field": "donations_pct", "type": "quantitative" },
        "text": { "field": "donations_label", "type": "nominal" }
      }
    },

    {
      "mark": {
        "type": "text",
        "align": "left",
        "dx": 5,
        "baseline": "middle"
      },
      "encoding": {
        "y": { "field": "state", "type": "ordinal" },
        "x": {
          "field": "pledges_pct_final",
          "type": "quantitative"
        },
        "text": { "field": "pledges_label", "type": "nominal" }
      }
    },

    {
      "mark": { "type": "rule", "color": "#484747" },
      "encoding": {
        "x": { "datum": 0 }
      }
    }
  ],

  "config": {
    "view": { "stroke": null },

    "axis": {
      "labelFont": "Inter",
      "titleFont": "Inter",
      "grid": true
    },

    "x": {
      "axis": {
        "grid": false
      }
    },

    "y": {
      "axis": {
        "grid": true
      }
    }
  }
};

vegaEmbed("#butterflyChart", butterflyChart, {
  actions: false,
  renderer: "canvas"
});