import { EchartsBase } from '@features/fa-admin-pages/components';

export default function EchartsBasicDemo() {
  return (
    <EchartsBase
      option={{
        grid: { top: 24, bottom: 28, left: 32, right: 8 },
        tooltip: { valueFormatter: value => value + '%' },
        xAxis: { data: ['衬衫', '羊毛衫', '雪纺衫', '裤子', '高跟鞋', '袜子'] },
        yAxis: { axisLabel: { formatter: '{value}%' } },
        series: [{
          name: '销量',
          type: 'bar',
          barMaxWidth: 32,
          data: [5, 20, 36, 10, 10, 20],
          label: { show: true, position: 'top', formatter: '{c}%' },
        }],
      }}
    />
  );
}
