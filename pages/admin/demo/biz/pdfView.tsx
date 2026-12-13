import { FilePdfOutlined, ReloadOutlined } from '@ant-design/icons';
import { type Fa, UploadFileLocal } from '@fa/ui';
import { FaFileView, FaFileUrlView } from '@features/fa-admin-pages/components/file';
import type { Admin } from '@features/fa-admin-pages/types';
import { App, Button, Tag, Upload, type UploadProps, theme } from 'antd';
import { type CSSProperties, useState } from 'react';
import styles from './pdfView.module.css';

export default function PdfPreviewDemo() {
  const { token } = theme.useToken();
  const { message } = App.useApp();
  const [uploadedPdf, setUploadedPdf] = useState<Admin.FileSave>();
  const [previewVersion, setPreviewVersion] = useState(0);
  const filename = uploadedPdf?.originalFilename || 'test.pdf';

  const handleUploadChange: NonNullable<UploadProps['onChange']> = (info) => {
    if (info.file.status !== 'done') return;
    const response = info.file.response as Fa.Ret<Admin.FileSave> | undefined;
    if (response?.status === 200) setUploadedPdf(response.data);
  };

  const beforeUpload: NonNullable<UploadProps['beforeUpload']> = (file) => {
    if (file.name.toLowerCase().endsWith('.pdf')) return true;
    message.warning('请选择 PDF 文件');
    return Upload.LIST_IGNORE;
  };

  function reloadPreview() {
    setPreviewVersion((version) => version + 1);
  }

  return (
    <div className={`fa-full-content-p12 fa-flex-column fa-tabs ${styles.page}`} style={{
      '--pdf-preview-surface': token.colorBgContainer,
      '--pdf-preview-border': token.colorBorderSecondary,
      '--pdf-preview-muted': token.colorTextSecondary,
      '--pdf-preview-primary': token.colorPrimary,
      '--pdf-preview-soft': token.colorFillAlter,
    } as CSSProperties}>
      <header className={styles.header}>
        <div className={styles.titleGroup}>
          <h1>PDF 预览</h1>
          <p>使用 kkFileView 预览 PDF 文件。</p>
        </div>
        <div className={styles.actions}>
          <UploadFileLocal accept=".pdf,application/pdf" showUploadList={false} beforeUpload={beforeUpload} onFileChange={handleUploadChange} />
          <Button disabled={!uploadedPdf} onClick={() => setUploadedPdf(undefined)}>使用示例 PDF</Button>
          <Button icon={<ReloadOutlined />} onClick={reloadPreview}>重新加载</Button>
        </div>
      </header>
      <div className={styles.fileBar}>
        <FilePdfOutlined className={styles.fileIcon} />
        <span className={styles.filename} title={filename}>{filename}</span>
        <Tag bordered={false}>{uploadedPdf ? '已上传文件' : '内置示例'}</Tag>
      </div>
      <div className={styles.viewer} key={previewVersion}>
        {uploadedPdf ? <FaFileView fileId={uploadedPdf.id} waterMark={false} /> : (
          <FaFileUrlView url="/plugins/pdfjs/test.pdf" filename={filename} waterMark={false} />
        )}
      </div>
    </div>
  );
}
