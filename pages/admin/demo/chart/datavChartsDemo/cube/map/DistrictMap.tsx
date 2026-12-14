import { useEffect, useRef, useState } from 'react';
import { Alert, theme } from 'antd';
import * as echarts from '@features/fa-admin-pages/components/echarts/runtime';

const mapName = 'fa-china-provinces';

interface DistrictMapProps {
  series?: echarts.EChartsOption['series'];
  regions?: { name: string; itemStyle: { areaColor: string } }[];
  showLabels?: boolean;
}

export default function DistrictMap({ series, regions, showLabels = true }: DistrictMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const { token } = theme.useToken();

  useEffect(() => {
    const node = container.current!;
    const controller = new AbortController();
    const chart = echarts.init(node);
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(node);

    async function render() {
      if (!echarts.getMap(mapName)) {
        const response = await fetch(`${import.meta.env.BASE_URL}geojson/china.json`, { signal: controller.signal });
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.json();
        if (controller.signal.aborted) return;
        echarts.registerMap(mapName, data);
      }
      chart.setOption({
        tooltip: { trigger: 'item', formatter: '{b}', confine: true },
        geo: {
          map: mapName,
          roam: true,
          regions,
          label: { show: showLabels, color: token.colorText, fontSize: 11 },
          scaleLimit: { min: 0.7, max: 12 },
          itemStyle: { areaColor: token.colorPrimaryBg, borderColor: token.colorPrimary },
          emphasis: { itemStyle: { areaColor: token.colorPrimaryBgHover }, label: { show: true, color: token.colorText } },
        },
        series: series ?? [{
          type: 'scatter',
          coordinateSystem: 'geo',
          itemStyle: { color: token.colorError },
          data: [{ name: '标记1', value: [104, 35] }, { name: '标记2', value: [110, 35] }],
        }],
      });
    }
    setError(false);
    render().catch(() => {
      if (!controller.signal.aborted) setError(true);
    });
    return () => {
      controller.abort();
      observer.disconnect();
      chart.dispose();
    };
  }, [token, series, regions, showLabels]);

  return (
    <div style={{ width: '100%', height: '100%', minHeight: 320 }}>
      {error && <Alert type="error" message="行政区划数据加载失败" />}
      <div ref={container} style={{ width: '100%', height: '100%', minHeight: 320, display: error ? 'none' : undefined }} />
    </div>
  );
}
