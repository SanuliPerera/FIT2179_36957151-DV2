document.addEventListener("DOMContentLoaded", function () {

  const dualLineChartGrowth = {
    "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
    "width": "container",
    "height": 300,
    "layer": [

      // 🔵 DONATIONS GROWTH LINE
      {
        "data": { "url": "data/set1.csv", "format": { "type": "csv" } },
        "transform": [
          { "calculate": "toDate(datum.date)", "as": "d" },
          { "filter": "year(datum.d) >= 2010 && year(datum.d) <= 2025" },
          { "timeUnit": "year", "field": "d", "as": "year" },
          { "aggregate": [{ "op": "sum", "field": "donations", "as": "value" }], "groupby": ["year"] },
          { "window": [{ "op": "lag", "field": "value", "as": "prevValue" }], "sort": [{ "field": "year" }] },
          { "calculate": "(datum.value - datum.prevValue)/datum.prevValue", "as": "growth" },
          // 👈 Create a tracking field for the legend
          { "calculate": "'Donations'", "as": "Type" }
        ],
        "mark": { "type": "line", "strokeWidth": 3, "point": {"size": 80, "filled": true} },
        "encoding": {
          "x": { "field": "year", "type": "temporal", "title": "Year" },
          "y": { 
            "field": "growth", 
            "type": "quantitative", 
            "title": "Growth Rate", 
            "scale": { "domain": [-7, 7] },
            "axis": { "format": ".0%" } 
          },
          // 👈 Bind the color to our new field
          "color": { 
            "field": "Type", 
            "type": "nominal",
            "scale": {
              "domain": ["Donations", "Pledges"],
              "range": ["#3273a7", "#F28E2B"]
            }
          },
          "tooltip": [
            { "field": "year", "type": "temporal", "title": "Year", "format": "%Y" },
            { "field": "growth", "type": "quantitative", "title": "Donations Growth", "format": ".1%" }
          ]
        }
      },

      // 🟠 PLEDGES GROWTH LINE
      {
        "data": { "url": "data/set3.csv", "format": { "type": "csv" } },
        "transform": [
          { "calculate": "toDate(datum.date)", "as": "d" },
          { "filter": "year(datum.d) >= 2010 && year(datum.d) <= 2025" },
          { "timeUnit": "year", "field": "d", "as": "year" },
          { "aggregate": [{ "op": "sum", "field": "pledges", "as": "value" }], "groupby": ["year"] },
          { "window": [{ "op": "lag", "field": "value", "as": "prevValue" }], "sort": [{ "field": "year" }] },
          { "calculate": "(datum.value - datum.prevValue)/datum.prevValue", "as": "growth" },
          // 👈 Create a tracking field for the legend
          { "calculate": "'Pledges'", "as": "Type" }
        ],
        "mark": { "type": "line", "strokeWidth": 3, "point": {"size": 80, "filled": true} },
        "encoding": {
          "x": { "field": "year", "type": "temporal" },
          "y": { 
            "field": "growth", 
            "type": "quantitative", 
            "scale": { "domain": [-7, 7] }, 
            "axis": { "format": ".0%" } 
          },
          // 👈 Bind to the same "Type" field so it merges into the single legend block
          "color": { 
            "field": "Type", 
            "type": "nominal"
          },
          "tooltip": [
            { "field": "year", "type": "temporal", "title": "Year", "format": "%Y" },
            { "field": "growth", "type": "quantitative", "title": "Pledges Growth", "format": ".1%" }
          ]
        }
      },

      // 📍 ANNOTATIONS - TEXT LAYER
      {
        "data": {
          "values": [
            { 
              "x": "2018", 
              "y": 6.50, 
              "text": "Pledges surged dramatically\nin 2022, but actual donations\nremained relatively stable.", 
              "align": "center" 
            },
            { 
              "x": "2014", 
              "y": -2.5, 
              "text": "Donation growth stays consistent\nover time, while pledge growth\nis far more volatile.", 
              "align": "center" 
            },
            { 
              "x": "2020", 
              "y": -4.0, 
              "text": "The sharp decline after 2022\nsuggests spikes in public interest\nmay not always be sustained.", 
              "align": "center" 
            },
            { 
              "x": "2019", 
              "y": 4.3, 
              "text": "High pledge growth does\nnot necessarily translate into\nimmediate donation increases.", 
              "align": "center" 
            }
          ]
        },
        "transform": [
          { "calculate": "datetime(datum.x, 0, 1)", "as": "parsed_x" }
        ],
        "mark": {
          "type": "text",
          "font": "sans-serif",
          "fontSize": 11,
          "fontStyle": "normal",
          "fill": "#4a4a4a",
          "lineBreak": "\n",
          "baseline": "middle"
        },
        "encoding": {
          "x": { "field": "parsed_x", "type": "temporal" },
          "y": { "field": "y", "type": "quantitative" },
          "text": { "field": "text" },
          "align": { "field": "align" }
        }
      },

      // 📍 ANNOTATIONS - CONNECTOR LINES LAYER
      {
        "data": {
          "values": [
            { "x": "2020", "y": 6.10, "x2": "2022", "y2": 6.10 }, 
            { "x": "2014", "y": -2.2, "x2": "2014", "y2": 0.2 },
            { "x": "2020", "y": -3.6, "x2": "2023", "y2": -0.2 },
            { "x": "2019", "y": 2.7, "x2": "2021", "y2": 0.0 }
          ]
        },
        "transform": [
          { "calculate": "datetime(datum.x, 0, 1)", "as": "parsed_x" },
          { "calculate": "datetime(datum.x2, 0, 1)", "as": "parsed_x2" }
        ],
        "mark": {
          "type": "rule",
          "stroke": "#7f8c8d",
          "strokeWidth": 1.2,
          "strokeDash": [4, 4]
        },
        "encoding": {
          "x": { "field": "parsed_x", "type": "temporal" },
          "y": { "field": "y", "type": "quantitative" },
          "x2": { "field": "parsed_x2", "type": "temporal" },
          "y2": { "field": "y2", "type": "quantitative" }
        }
      }
    ],
    "config": {
      "legend": {"orient": "top", "title": null}
    }
  };

  vegaEmbed("#dualLineChart", dualLineChartGrowth, { actions: false });
});