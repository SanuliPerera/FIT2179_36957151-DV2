// js/heatmapWithMargins.js
const dataPath = 'data/combined.csv';

fetch(dataPath)
  .then(r => r.text())
  .then(csvText => {
    const rows = d3.csvParse(csvText);

    rows.forEach(d => {
      d.date = +d.date;
      d.donations = +d.donations;
      d.pledges = +d.pledges;
      d.total = d.donations + d.pledges;
    });

    const container = document.getElementById('heatmapWithMargins');

    // ✅ FIXED HEADER: Aligned to flex-end and padded to perfectly match the Vega-rendered legend
    container.innerHTML = `
      <div style="
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        width: 900px;
        font-family: Inter, sans-serif;
        margin-bottom: 0px;
        padding: 24px 20px 0 20px;
        position: relative;
        z-index: 10;
      ">
        <div id="legendPlaceholder"></div>

        <label style="
          font-size: 12px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          user-select: none;
          pointer-events: auto;
          margin-bottom: 4px;
        ">
          Exclude W.P. Kuala Lumpur
          <input type="checkbox" id="excludeKLCheckbox" style="margin:0;">
        </label>
      </div>

      <div id="heatmapChart" style="position: relative; z-index: 1; margin-top: -35px;"></div>
    `;

    const checkbox = document.getElementById("excludeKLCheckbox");

    function renderHeatmap(excludeKL) {
      const filteredRows = excludeKL
        ? rows.filter(d => d.state !== "W.P. Kuala Lumpur")
        : rows;

      const minTotal = d3.min(filteredRows, d => d.total) || 0;
      const maxTotal = d3.max(filteredRows, d => d.total) || 0;

      const textContrastThreshold =
        minTotal + (maxTotal - minTotal) / 2;

      const spec = {
        $schema: "https://vega.github.io/schema/vega-lite/v5.json",
        data: { values: filteredRows },

        autosize: { type: "fit", contains: "padding" },

        // ✅ Balanced padding (prevents clipping without pushing too far right)
        padding: { top: 10, left: 45, right: 15, bottom: 10 },

        config: {
          view: { stroke: null },
          axis: {
            grid: false,
            domain: false,
            ticks: false,
            labelFontSize: 11,
            labelColor: "#374151"
          }
        },

        spacing: 12,
        resolve: { scale: { y: "shared" } },

        hconcat: [
          {
            vconcat: [
              {
                name: "main_heatmap",
                width: 760,
                height: 220,

                encoding: {
                  x: {
                    field: "date",
                    type: "ordinal",
                    title: null,
                    axis: {
                      orient: "top",
                      labelAngle: 0,
                      labelPadding: 10
                    }
                  },
                  y: {
                    field: "state",
                    type: "ordinal",
                    title: null,
                    sort: { op: "sum", field: "total", order: "descending" },
                    axis: {
                      labelLimit: 140,
                      labelPadding: 6,
                      labelFontSize: 11,
                      labelColor: "#374151"
                    }
                  }
                },

                layer: [
                  {
                    mark: {
                      type: "rect",
                      stroke: "white",
                      strokeWidth: 0.5
                    },
                    encoding: {
                      color: {
                        field: "total",
                        type: "quantitative",
                        scale: { scheme: "purples" },
                        legend: {
                          title: "Total Amount",
                          orient: "top",
                          direction: "horizontal",
                          gradientLength: 160,
                          legendX: 0,
                          legendY: -12,
                          titleFontSize: 12,
                          labelFontSize: 11,
                          titlePadding: 4
                        }
                      },
                      tooltip: [
                        { field: "state", title: "State" },
                        { field: "date", title: "Year" },
                        { field: "total", title: "Total", format: "," }
                      ]
                    }
                  },
                  {
                    mark: {
                      type: "text",
                      baseline: "middle",
                      fontSize: 11,
                      fontWeight: "normal"
                    },
                    encoding: {
                      text: {
                        field: "total",
                        type: "quantitative",
                        format: ".2s"
                      },
                      color: {
                        condition: {
                          test: `datum.total !== null && datum.total > ${textContrastThreshold}`,
                          value: "white"
                        },
                        value: "#111827"
                      }
                    }
                  }
                ]
              },

              {
                width: 760,
                height: 90,

                encoding: {
                  x: { field: "date", type: "ordinal", axis: null },
                  y: {
                    aggregate: "sum",
                    field: "total",
                    axis: null,
                    scale: { reverse: true }
                  }
                },

                layer: [
                  {
                    mark: { type: "bar", color: "#9ca3af" },
                    encoding: {
                      tooltip: [
                        { field: "date", title: "Year" },
                        {
                          aggregate: "sum",
                          field: "total",
                          title: "Grand Total",
                          format: ","
                        }
                      ]
                    }
                  },
                  {
                    mark: {
                      type: "text",
                      dy: 5,
                      fontSize: 10,
                      baseline: "top",
                      color: "#374151"
                    },
                    encoding: {
                      text: {
                        aggregate: "sum",
                        field: "total",
                        format: ".2s"
                      }
                    }
                  }
                ]
              }
            ],
            spacing: 10,
            bounds: "flush"
          },

          {
            width: 160,
            height: 220,

            encoding: {
              y: {
                field: "state",
                type: "ordinal",
                axis: null,
                sort: { op: "sum", field: "total", order: "descending" }
              },
              x: {
                aggregate: "sum",
                field: "total",
                axis: null
              }
            },

            layer: [
              {
                mark: { type: "bar", color: "#a6a9ae" },
                encoding: {
                  tooltip: [
                    { field: "state", title: "State" },
                    {
                      aggregate: "sum",
                      field: "total",
                      title: "Grand Total",
                      format: ","
                    }
                  ]
                }
              },
              {
                mark: {
                  type: "text",
                  dx: 5,
                  align: "left",
                  fontSize: 10,
                  color: "#374151"
                },
                encoding: {
                  text: {
                    aggregate: "sum",
                    field: "total",
                    format: ".2s"
                  }
                }
              }
            ]
          }
        ]
      };

      vegaEmbed('#heatmapChart', spec, { actions: false })
        .catch(err => console.error(err));
    }

    renderHeatmap(false);

    checkbox.addEventListener('change', () => {
      renderHeatmap(checkbox.checked);
    });

  })
  .catch(err => console.error(err));