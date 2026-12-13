import { EchartsBase } from '@features/fa-admin-pages/components/echarts';
import type { EChartsOption } from '@features/fa-admin-pages/components/echarts/runtime';

type Props = { data?: { name: string; value: number }[] };

export default function DatavRingChartDemo({ data = [] }: Props) {
  const option: EChartsOption = {
    title: { text: '当日运单数情况', left: 16, top: 12 },
    legend: { orient: 'vertical', right: 30, top: 'middle' },
    tooltip: { trigger: 'item', formatter: '{b}：{c} 个（{d}%）' },
    series: [
      {
        type: 'pie',
        radius: ['56%', '78%'],
        center: ['50%', '52%'],
        padAngle: 2,
        percentPrecision: 1,
        stillShowZeroSum: false,
        labelLine: { show: false },
        label: { show: false, position: 'center' },
        emphasis: {
          label: {
            show: true,
            formatter: '{percent|{d}%}\n{b}  {c} 个',
            rich: { percent: { fontSize: 28, fontWeight: 'bold', lineHeight: 40 } },
          },
        },
        data: [...data].sort((a, b) => b.value - a.value),
      },
    ],
  };

  return <EchartsBase option={option} />;
}
