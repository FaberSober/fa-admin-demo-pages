import { CloseOutlined } from '@ant-design/icons';
import { UploadFileLocal } from '@fa/ui';
import { FilePreview } from '@features/fa-admin-pages/components';
import { Button, Empty, Flex } from 'antd';
import { useState } from 'react';

/**
 * @author xu.pengfei
 * @date 2024/11/24 10:48
 */
export default function FilePreviewDemo() {
  const [fileId, setFileId] = useState<string>();
  const [toolbar, setToolbar] = useState<HTMLDivElement | null>(null);

  return (
    <div className="fa-full-content fa-flex-column" style={{ overflow: 'hidden' }}>
      <Flex align="center" gap={12} className="fa-border-b" style={{ flex: 'none', padding: '6px 12px', background: 'var(--fa-bg-list-controls)' }}>
        <UploadFileLocal showUploadList={false} onChange={value => setFileId(Array.isArray(value) ? value[0] : value)} />
        <div ref={setToolbar} style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }} />
        {fileId && (
          <Button type="text" size="small" icon={<CloseOutlined />} aria-label="关闭预览" title="关闭预览" onClick={() => setFileId(undefined)} />
        )}
      </Flex>
      <Flex align="center" justify="center" style={{ flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {fileId ? (
          <FilePreview key={fileId} fileId={fileId} toolbarContainer={toolbar} />
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="请选择文件进行预览" />
        )}
      </Flex>
    </div>
  );
}
