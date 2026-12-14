import type { ReactNode } from 'react';
import {Card} from "antd";
import { EchartsBar, EchartsPie, EchartsLine, EchartsGauge, EchartsGaugeStep } from "@/components";
import EchartsDynamicDemo from "./cube/EchartsDynamicDemo";
import EchartsBasicDemo from "./cube/EchartsBasicDemo";
import EchartsSimpleDemo from "./cube/EchartsSimpleDemo";
import EchartsBarStackDemo from "./cube/EchartsBarStackDemo";
import EchartsWeatherHourDemo from "./cube/EchartsWeatherHourDemo";
import EchartsWeather7DayDemo from "./cube/EchartsWeather7DayDemo";
import EchartsRadarChatDemo from "./cube/EchartsRadarChatDemo";
import EchartsRoseChatDemo from './cube/EchartsRoseChatDemo';
import styles from './index.module.css';

const channels = [
  { value: 1048, name: '搜索' },
  { value: 735, name: '直接访问' },
  { value: 580, name: '邮件' },
  { value: 484, name: '联盟广告' },
  { value: 300, name: '视频广告' },
];

function ChartCard({ title, wide, children }: { title: string; wide?: boolean; children: ReactNode }) {
  return (
    <Card size="small" title={title} className={wide ? styles.wide : undefined}>
      <div style={{ height: 244 }}>{children}</div>
    </Card>
  );
}

export default function EchartsDemoPage() {
  return (
    <div className={`fa-full-content-p12 ${styles.page}`}>
      <div className={styles.grid}>
        <ChartCard title="逐小时预报" wide><EchartsWeatherHourDemo /></ChartCard>
        <ChartCard title="未来 7 天"><EchartsWeather7DayDemo /></ChartCard>
        <ChartCard title="商品销量"><EchartsBasicDemo /></ChartCard>
        <ChartCard title="渠道销量">
          <EchartsBar data={channels} dataTitle="销量" options={{ legend: { show: false } }} />
        </ChartCard>
        <ChartCard title="渠道占比">
          <EchartsPie
            data={channels}
            dataTitle="销量"
            pieSeriesOption={{ radius: ['42%', '68%'], center: ['50%', '45%'] }}
            options={{ legend: { type: 'scroll', bottom: 0 } }}
          />
        </ChartCard>
        <ChartCard title="每周趋势">
          <EchartsLine dataX={['一', '二', '三', '四', '五', '六', '日']} dataY={[{ name: '指标', data: [4, 5, 4, 5, 4, 5, 6] }]} />
        </ChartCard>
        <ChartCard title="仪表盘"><EchartsGauge min={0} max={100} value={80} unit="%" /></ChartCard>
        <ChartCard title="分段仪表盘"><EchartsGaugeStep min={0} max={100} value={70} unit="%" /></ChartCard>
        <ChartCard title="预算与支出"><EchartsRadarChatDemo /></ChartCard>
        <ChartCard title="南丁格尔玫瑰图"><EchartsRoseChatDemo /></ChartCard>
        <ChartCard title="产量对比"><EchartsBarStackDemo /></ChartCard>
        <ChartCard title="平滑折线"><EchartsSimpleDemo /></ChartCard>
        <ChartCard title="实时行情" wide><EchartsDynamicDemo /></ChartCard>
      </div>
    </div>
  );
}
