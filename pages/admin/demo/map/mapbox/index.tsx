import type { EChartsOption } from '@features/fa-admin-pages/components/echarts/runtime';
import { Button, Flex, Typography, theme } from 'antd';
import { useState } from 'react';
import DistrictMap from '../../chart/datavChartsDemo/cube/map/DistrictMap';
import styles from './index.module.css';

const modes = ['行政区', '城市气泡', '分级着色', '城市连线'] as const;
type Mode = (typeof modes)[number];

// MOCK：第三个维度为示例站点数，以上海为连线起点。
const cities = [
  { name: '上海', value: [121.47, 31.23, 96] },
  { name: '北京', value: [116.4, 39.9, 82] },
  { name: '广州', value: [113.26, 23.13, 74] },
  { name: '成都', value: [104.07, 30.67, 58] },
  { name: '武汉', value: [114.31, 30.59, 46] },
  { name: '西安', value: [108.94, 34.34, 41] },
  { name: '昆明', value: [102.71, 25.04, 28] },
  { name: '哈尔滨', value: [126.53, 45.8, 24] },
  { name: '乌鲁木齐', value: [87.62, 43.82, 18] },
];

const levels = [
  ['新疆', '西藏', '青海', '甘肃', '宁夏', '内蒙古', '海南', '澳门'],
  ['云南', '贵州', '广西', '山西', '吉林', '黑龙江', '江西', '台湾'],
  ['辽宁', '陕西', '重庆', '湖南', '安徽', '河北', '福建', '天津', '香港'],
  ['北京', '上海', '江苏', '浙江', '广东', '四川', '湖北', '河南', '山东'],
];

export default function DistrictMapPage() {
  return (
    <div className={`fa-full-content-p12 ${styles.page}`}>
      {modes.map(mode => <MapCard key={mode} mode={mode} />)}
    </div>
  );
}

function MapCard({ mode }: { mode: Mode }) {
  const { token } = theme.useToken();
  const [revision, setRevision] = useState(0);
  const routes = mode === '城市连线';
  const bubbles = mode === '城市气泡';
  const colors = [token.colorPrimaryBg, token.colorPrimaryBorder, token.colorPrimaryHover, token.colorPrimary];
  const regions = mode === '分级着色'
    ? levels.flatMap((names, i) => names.map(name => ({ name, itemStyle: { areaColor: colors[i] } })))
    : undefined;
  const series: EChartsOption['series'] = routes || bubbles ? [{
    type: 'scatter',
    coordinateSystem: 'geo',
    data: cities,
    symbolSize: routes ? 9 : value => Math.sqrt(value[2]) * 4,
    itemStyle: { color: token.colorPrimary, borderColor: token.colorBgContainer, borderWidth: 1 },
    label: { show: true, position: 'right', formatter: '{b}', color: token.colorText },
    labelLayout: { hideOverlap: true },
    tooltip: { formatter: params => bubbles ? `${params.name} · ${cities[params.dataIndex].value[2]} 个站点` : params.name },
    markLine: routes ? {
      symbol: ['none', 'arrow'],
      symbolSize: 7,
      label: { show: false },
      lineStyle: { type: 'solid', width: 1.5, color: token.colorPrimary },
      data: cities.slice(1).map(city => [
        { name: cities[0].name, coord: cities[0].value.slice(0, 2) },
        { name: city.name, coord: city.value.slice(0, 2) },
      ]),
    } : undefined,
  }] : [];

  return (
    <section className={styles.panel} style={{ background: token.colorBgContainer, borderColor: token.colorBorderSecondary }}>
      <Flex align="center" justify="space-between" gap={8} wrap className={styles.toolbar} style={{ borderColor: token.colorBorderSecondary }}>
        <Typography.Text strong>{mode}</Typography.Text>
        <Flex align="center" gap={12}>
          {mode !== '行政区' && <Typography.Text type="secondary">模拟数据</Typography.Text>}
          <Button size="small" onClick={() => setRevision(value => value + 1)}>重置视图</Button>
        </Flex>
      </Flex>
      <div className={styles.canvas}>
        <DistrictMap key={revision} series={series} regions={regions} showLabels={mode === '行政区'} />
        {regions && (
          <Flex align="center" gap={4} className={styles.legend} style={{ background: token.colorBgContainer, color: token.colorTextSecondary }}>
            低{colors.map(color => <span key={color} style={{ background: color }} />)}高
          </Flex>
        )}
      </div>
    </section>
  );
}
