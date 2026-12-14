import { Card, Dropdown, message } from 'antd';

export default function ContextMenuDemo() {
  return (
    <div className="fa-full-content-p12">
      <Card size="small" title="右键菜单" className="fa-mb12">
        <Dropdown
          trigger={['contextMenu']}
          menu={{
            items: [1, 2, 3].map(key => ({ key: String(key), label: '菜单' + key })),
            onClick: ({ key }) => message.info('已选择菜单' + key),
          }}
        >
          <div className="fa-p8 fa-bg-grey">在此处点击鼠标右键打开菜单</div>
        </Dropdown>
      </Card>
    </div>
  );
}
