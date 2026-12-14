import { EchartsBase } from "@features/fa-admin-pages/components";

/**
 * @author xu.pengfei
 * @date 2025/6/16 10:36
 */
export default function EchartsRadarChatDemo() {
  return (
    <EchartsBase
      option={{
        legend: {
          data: ['预算', '支出']
        },
        radar: {
          radius: '62%', center: ['50%', '55%'],
          indicator: [
            { name: '销售', max: 6500 },
            { name: '行政', max: 16000 },
            { name: '技术', max: 30000 },
            { name: '客服', max: 38000 },
            { name: '研发', max: 52000 },
            { name: '营销', max: 25000 }
          ]
        },
        series: [
          {
            name: '预算与支出',
            type: 'radar',
            data: [
              {
                value: [4200, 3000, 20000, 35000, 50000, 18000],
                name: '预算'
              },
              {
                value: [5000, 14000, 28000, 26000, 42000, 21000],
                name: '支出'
              }
            ]
          }
        ]
      }}
    />
  )
}
