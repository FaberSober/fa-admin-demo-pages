import { Card } from 'antd';
import styles from './index.module.css';
import DatavBarChartDemo from './cube/chart/DatavBarChartDemo';
import DatavLineChartDemo from './cube/chart/DatavLineChartDemo';
import DatavRingChartDemo from './cube/chart/DatavRingChartDemo';
import DistrictMap from './cube/map/DistrictMap';

const devices = [
  { name: '设备1', value: 10 },
  { name: '设备2', value: 20 },
  { name: '设备3', value: 30 },
  { name: '设备4', value: 40 },
  { name: '设备5', value: 50 },
];

export default function DatavChartsDemo() {
  return (
    <div className={`fa-full-content-p12 ${styles.page}`}>
      <div className={styles.grid}>
        <Card size="small" title="各省场站数量">
          <div className={styles.chart}><DatavBarChartDemo /></div>
        </Card>
        <Card size="small" title="场站年均发电小时数">
          <div className={styles.chart}><DatavLineChartDemo /></div>
        </Card>
        <Card size="small" title="当日运单分布">
          <div className={styles.detail}><DatavRingChartDemo data={devices} /></div>
        </Card>
        <Card size="small" title="全国地图">
          <div className={styles.detail}><DistrictMap /></div>
        </Card>
      </div>
    </div>
  );
}
