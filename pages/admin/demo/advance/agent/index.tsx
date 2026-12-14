import { FaUtils } from '@fa/ui';
import {Card} from "antd";


/**
 * @author xu.pengfei
 * @date 2023/7/15 16:32
 */
export default function DemoAdvanceAgent() {
  return (
    <div className="fa-content fa-p12 fa-flex-column">
      <Card size="small" title="判断浏览器类型" className="fa-mb12">
        {FaUtils.isMobile() ? '移动端' : '桌面端'}
      </Card>
    </div>
  )
}
