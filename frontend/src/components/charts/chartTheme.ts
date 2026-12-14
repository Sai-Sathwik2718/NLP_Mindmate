import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import type { ChartColors } from "./palette";

export { useChartTheme } from "./palette";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Filler);
ChartJS.defaults.font.family = '"Plus Jakarta Sans", Inter, system-ui, sans-serif';

/** Shared tooltip styling so every chart's hover layer looks the same. */
export const tooltipStyle = (c: ChartColors) => ({
  backgroundColor: c.tooltipBg,
  borderColor: c.tooltipBorder,
  borderWidth: 1,
  titleColor: c.tooltipTitle,
  bodyColor: c.tooltipBody,
  padding: 10,
  cornerRadius: 10,
  boxPadding: 4,
  titleFont: { weight: 600 as const, size: 12 },
  bodyFont: { size: 12 },
  displayColors: false,
});
