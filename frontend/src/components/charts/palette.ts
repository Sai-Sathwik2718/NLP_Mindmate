import { useApp } from "../../context/AppContext";

/**
 * Chart colours, stepped separately for each theme (validated with the dataviz palette checks).
 * Series is a single lavender/violet hue; sentiment uses a blue ↔ red diverging pair with a gray midpoint.
 * This module has no Chart.js dependency so HTML-only charts stay lightweight.
 */
export const CHART_COLORS = {
  light: {
    series: "#6a4ce2",
    seriesFill: "rgba(106, 76, 226, 0.10)",
    grid: "#ecebf3",
    tick: "#8c89a3",
    surface: "#ffffff",
    tooltipBg: "#ffffff",
    tooltipBorder: "#e3e1ee",
    tooltipTitle: "#1a182e",
    tooltipBody: "#5c5975",
  },
  dark: {
    series: "#9887ef",
    seriesFill: "rgba(152, 135, 239, 0.14)",
    grid: "#262536",
    tick: "#787690",
    surface: "#14141e",
    tooltipBg: "#1b1b28",
    tooltipBorder: "#343348",
    tooltipTitle: "#edecf6",
    tooltipBody: "#aaa8c0",
  },
} as const;

export type ChartColors = (typeof CHART_COLORS)["light" | "dark"];

export const SENTIMENT_COLORS = {
  light: { positive: "#257de0", neutral: "#9a9aae", negative: "#ec4647" },
  dark: { positive: "#338ced", neutral: "#6b6b80", negative: "#eb6263" },
} as const;

export const useChartTheme = (): ChartColors => {
  const { darkMode } = useApp();
  return darkMode ? CHART_COLORS.dark : CHART_COLORS.light;
};

export const useSentimentColors = () => {
  const { darkMode } = useApp();
  return darkMode ? SENTIMENT_COLORS.dark : SENTIMENT_COLORS.light;
};
