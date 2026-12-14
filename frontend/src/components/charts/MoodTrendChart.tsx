import React, { useMemo } from "react";
import { Line } from "react-chartjs-2";
import type { ChartOptions, TooltipItem } from "chart.js";
import { MOODS, type DailyMood } from "../../lib/mood";
import { tooltipStyle, useChartTheme } from "./chartTheme";

interface MoodTrendChartProps {
  series: DailyMood[];
  height?: number;
}

/** Daily average mood (1–5) over time. Days without a check-in are left as gaps in the data. */
export const MoodTrendChart: React.FC<MoodTrendChartProps> = ({ series, height = 260 }) => {
  const c = useChartTheme();
  const dense = series.length > 14;

  const data = useMemo(
    () => ({
      labels: series.map((d) => d.date.toLocaleDateString(undefined, dense ? { month: "short", day: "numeric" } : { weekday: "short", day: "numeric" })),
      datasets: [
        {
          label: "Average mood",
          data: series.map((d) => (d.average === null ? null : Number(d.average.toFixed(2)))),
          borderColor: c.series,
          backgroundColor: c.seriesFill,
          borderWidth: 2,
          tension: 0.35,
          fill: true,
          spanGaps: true,
          pointRadius: dense ? 3 : 4,
          pointHoverRadius: 6,
          pointBackgroundColor: c.series,
          pointBorderColor: c.surface,
          pointBorderWidth: 2,
        },
      ],
    }),
    [series, c, dense]
  );

  const options = useMemo<ChartOptions<"line">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      layout: { padding: { top: 6, right: 6 } },
      plugins: {
        legend: { display: false },
        tooltip: {
          ...tooltipStyle(c),
          callbacks: {
            title: (items: TooltipItem<"line">[]) => series[items[0].dataIndex]?.date.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" }) ?? "",
            label: (item: TooltipItem<"line">) => {
              const day = series[item.dataIndex];
              const avg = item.raw as number;
              const label = MOODS.find((m) => m.score === Math.round(avg))?.label ?? "";
              return [`Average ${avg.toFixed(1)} / 5 · ${label}`, `${day.count} check-in${day.count === 1 ? "" : "s"}`];
            },
          },
        },
      },
      scales: {
        y: {
          min: 1,
          max: 5,
          border: { display: false },
          ticks: {
            stepSize: 1,
            color: c.tick,
            font: { size: 11 },
            padding: 8,
            callback: (value) => MOODS.find((m) => m.score === Number(value))?.label ?? "",
          },
          grid: { color: c.grid },
        },
        x: {
          border: { color: c.grid },
          ticks: { color: c.tick, font: { size: 11 }, maxRotation: 0, autoSkip: true, maxTicksLimit: dense ? 8 : 7 },
          grid: { display: false },
        },
      },
    }),
    [c, series, dense]
  );

  return (
    <div style={{ height }} role="img" aria-label="Line chart of daily average mood">
      <Line data={data} options={options} />
    </div>
  );
};

export default MoodTrendChart;
