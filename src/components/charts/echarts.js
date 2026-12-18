// Tree-shaken ECharts build: only the chart types and components this dashboard uses are bundled.
import * as echarts from 'echarts/core';
import { BarChart, CustomChart, LineChart, MapChart, PieChart } from 'echarts/charts';
import {
  GraphicComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  VisualMapPiecewiseComponent,
} from 'echarts/components';
import { SVGRenderer } from 'echarts/renderers';

echarts.use([
  BarChart,
  LineChart,
  PieChart,
  MapChart,
  CustomChart,
  GridComponent,
  TooltipComponent,
  GraphicComponent,
  LegendComponent,
  VisualMapPiecewiseComponent,
  SVGRenderer,
]);

export default echarts;

export const escapeHtml = echarts.format.encodeHTML;

const cssVarCache = new Map();

/**
 * Resolves a CSS custom property from :root. ECharts measures text itself, so it needs real font
 * names and colours rather than var(--…) references.
 */
export function cssVar(name, fallback = '') {
  if (!cssVarCache.has(name)) {
    const value = typeof document === 'undefined'
      ? ''
      : getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    cssVarCache.set(name, value || fallback);
  }
  return cssVarCache.get(name);
}

/** Shared tooltip shell: ECharts positions it, the HTML inside is styled by .chart-tooltip in EChart.css. */
export function tooltipBase(overrides = {}) {
  return {
    backgroundColor: 'transparent',
    borderWidth: 0,
    padding: 0,
    extraCssText: 'box-shadow: none;',
    confine: true,
    transitionDuration: 0,
    position: (point, params, dom, rect, size) => [
      point[0] - size.contentSize[0] / 2,
      point[1] - size.contentSize[1] - 14,
    ],
    ...overrides,
  };
}
