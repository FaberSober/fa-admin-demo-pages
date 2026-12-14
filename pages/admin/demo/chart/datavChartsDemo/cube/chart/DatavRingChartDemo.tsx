import { EchartsBase } from '@features/fa-admin-pages/components/echarts';
import type { EChartsOption } from '@features/fa-admin-pages/components/echarts/runtime';

type Props = { data?: { name: string; value: number }[] };

export default function DatavRingChartDemo({ data = [] }: Props) {
  const option: EChartsOption = {
    legend: { type: 'scroll', bottom: 0, icon: 'circle', itemWidth: 9, itemHeight: 9, itemGap: 16 },
    tooltip: { trigger: 'item', formatter: '{b}：{c} 个（{d}%）' },
    series: [
      {
        type: 'pie',
        radius: ['52%', '74%'],
        center: ['50%', '45%'],
        padAngle: 2,
        itemStyle: { borderRadius: 5 },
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
