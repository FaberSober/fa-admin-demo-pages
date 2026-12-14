import WeatherChart from './WeatherChart';

/**
 * 天气预报-未来7天
 * @author xu.pengfei
 * @date 2024/11/21 10:35
 */
export default function EchartsWeather7DayDemo() {
  const dataArr = [
    { time: '01日', tempHigh: '16.3', tempLow: '13.4', weatherName: '晴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '02日', tempHigh: '16.2', tempLow: '13.5', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '03日', tempHigh: '17.6', tempLow: '13.5', weatherName: '多云', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '04日', tempHigh: '14.2', tempLow: '12.5', weatherName: '小雨', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '05日', tempHigh: '17.6', tempLow: '12.5', weatherName: '中雨', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '06日', tempHigh: '17.6', tempLow: '12.4', weatherName: '大雨', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '07日', tempHigh: '13.6', tempLow: '9.4', weatherName: '强对流', windSpeed: '3-4级', windDirection: '西北风' },
  ]

  return <WeatherChart data={dataArr} />;
}
