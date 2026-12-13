import AMapLayout from '@features/fa-admin-pages/layout/amap/AMapLayout';
import { Outlet } from 'react-router-dom';

export default function Routing() {
  return <AMapLayout route><Outlet /></AMapLayout>;
}
