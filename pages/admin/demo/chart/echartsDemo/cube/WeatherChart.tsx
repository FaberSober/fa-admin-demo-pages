import { theme } from 'antd';
import { EchartsBase } from '@features/fa-admin-pages/components';

interface Forecast {
  time: string;
  tempHigh: string;
  tempLow?: string;
  weatherName: string;
  windDirection: string;
  windSpeed: string;
}

export default function WeatherChart({ data }: { data: Forecast[] }) {
  const { token } = theme.useToken();
  const daily = data[0].tempLow !== undefined;
  const temperatures = daily ? ['最高温', '最低温'] : ['气温'];

  return (
    <EchartsBase
      option={{
        color: [token.colorWarning, token.colorInfo],
        grid: { left: 4, right: 4, top: 36, bottom: 64 },
        legend: { data: temperatures, top: 0, icon: 'circle', itemWidth: 8, itemHeight: 8 },
        tooltip: {
          trigger: 'axis',
          confine: true,
          valueFormatter: value => value + '°C',
          axisPointer: {
            label: {
              show: true,
              formatter: ({ value }) => {
                const item = data.find(row => row.time === value);
                return item ? `${item.time}  ${item.weatherName}  ${item.windDirection} ${item.windSpeed}` : String(value);
              },
            },
          },
        },
        xAxis: {
          type: 'category',
          data: data.map(item => item.time),
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: {
            margin: 12,
            lineHeight: 20,
            color: token.colorTextSecondary,
            formatter: (time, index) => `{time|${time}}\n${data[index].weatherName}`,
            rich: { time: { color: token.colorText, lineHeight: 20 } },
          },
        },
        yAxis: { type: 'value', show: false, scale: true, boundaryGap: ['25%', '25%'] },
        series: temperatures.map((name, index) => ({
          name,
          type: 'line' as const,
          smooth: 0.35,
          symbol: 'circle',
          symbolSize: 6,
          areaStyle: { opacity: 0.06 },
          label: { show: true, position: index ? 'bottom' as const : 'top' as const, formatter: '{c}°', color: token.colorText },
          labelLayout: { hideOverlap: true },
          data: data.map(item => Number(index ? item.tempLow : item.tempHigh)),
        })),
      }}
    />
  );
}
