import WeatherChart from './WeatherChart';

/**
 * 24小时逐小时预报
 * @author xu.pengfei
 * @date 2024/11/21 10:35
 */
export default function EchartsWeatherHourDemo() {
  const dataArr = [
    { time: '08时', tempHigh: '16.3', weatherName: '晴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '09时', tempHigh: '16.2', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '10时', tempHigh: '17.6', weatherName: '多云', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '11时', tempHigh: '14.2', weatherName: '小雨', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '12时', tempHigh: '17.6', weatherName: '中雨', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '13时', tempHigh: '17.6', weatherName: '大雨', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '14时', tempHigh: '15.7', weatherName: '雪天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '15时', tempHigh: '16.3', weatherName: '强对流', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '16时', tempHigh: '16.2', weatherName: '晴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '17时', tempHigh: '17.6', weatherName: '晴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '18时', tempHigh: '15.7', weatherName: '晴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '19时', tempHigh: '16.2', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '20时', tempHigh: '17.6', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '21时', tempHigh: '15.7', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '22时', tempHigh: '16.2', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '23时', tempHigh: '16.3', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '00时', tempHigh: '16.2', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '01时', tempHigh: '16.3', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '02时', tempHigh: '16.2', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '03时', tempHigh: '16.3', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '04时', tempHigh: '16.2', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '05时', tempHigh: '16.2', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '06时', tempHigh: '16.3', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
    { time: '07时', tempHigh: '16.2', weatherName: '阴天', windSpeed: '3-4级', windDirection: '西北风' },
  ]

  return <WeatherChart data={dataArr} />;
}
