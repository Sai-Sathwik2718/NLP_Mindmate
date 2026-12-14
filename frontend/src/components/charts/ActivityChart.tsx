import React, { useMemo } from "react";
import { Bar } from "react-chartjs-2";
import type { ChartOptions } from "chart.js";
import { tooltipStyle, useChartTheme } from "./chartTheme";

interface ActivityChartProps {
  labels: string[];
  values: number[];
  /** Singular unit for tooltips, e.g. "message" */
  unit: string;
  height?: number;
  tooltipTitles?: string[];
}

/** Single-series vertical bar chart for counts over time. */
export const ActivityChart: React.FC<ActivityChartProps> = ({ labels, values, unit, height = 220, tooltipTitles }) => {
  const c = useChartTheme();

  const data = useMemo(
    () => ({
      labels,
      datasets: [
        {
          label: unit,
          data: values,
          backgroundColor: c.series,
          hoverBackgroundColor: c.series,
          borderRadius: { topLeft: 4, topRight: 4 },
          borderSkipped: "bottom" as const,
          maxBarThickness: 28,
          categoryPercentage: 0.7,
        },
      ],
    }),
    [labels, values, unit, c]
  );

  const options = useMemo<ChartOptions<"bar">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          ...tooltipStyle(c),
          callbacks: {
            title: (items) => tooltipTitles?.[items[0].dataIndex] ?? String(items[0].label),
            label: (item) => `${item.raw} ${unit}${item.raw === 1 ? "" : "s"}`,
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          border: { display: false },
          ticks: { color: c.tick, font: { size: 11 }, precision: 0, padding: 8, maxTicksLimit: 5 },
          grid: { color: c.grid },
        },
        x: {
          border: { color: c.grid },
          ticks: { color: c.tick, font: { size: 11 }, maxRotation: 0, autoSkip: true },
          grid: { display: false },
        },
      },
    }),
    [c, unit, tooltipTitles]
  );

  return (
    <div style={{ height }} role="img" aria-label={`Bar chart of ${unit}s over time`}>
      <Bar data={data} options={options} />
    </div>
  );
};

export default ActivityChart;
