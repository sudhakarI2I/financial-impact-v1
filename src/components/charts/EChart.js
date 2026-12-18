import { useEffect, useLayoutEffect, useRef } from 'react';
import echarts from './echarts.js';
import './EChart.css';

/**
 * Thin React wrapper around an ECharts instance (SVG renderer).
 * option: ECharts option, merged on every change (series/graphic counts must stay stable).
 * onEvents: { eventName: handler }; handlers may change between renders.
 * onReady: receives the instance once, for dispatchAction calls from the parent.
 */
export default function EChart({ option, onEvents, onReady, className = '', style, ariaLabel }) {
  const nodeRef = useRef(null);
  const chartRef = useRef(null);
  const eventsRef = useRef(onEvents);
  eventsRef.current = onEvents;

  useLayoutEffect(() => {
    const chart = echarts.init(nodeRef.current, null, { renderer: 'svg' });
    chartRef.current = chart;

    Object.keys(eventsRef.current || {}).forEach((name) => {
      chart.on(name, (event) => eventsRef.current?.[name]?.(event, chart));
    });

    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(nodeRef.current);
    onReady?.(chart);

    return () => {
      observer.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
    // The instance lives for the component's lifetime; handlers are read through eventsRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    chartRef.current?.setOption(option, { lazyUpdate: true });
  }, [option]);

  return (
    <div
      ref={nodeRef}
      className={`echart ${className}`}
      style={style}
      role="img"
      aria-label={ariaLabel}
    />
  );
}
