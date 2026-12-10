import { FilePdfOutlined, ReloadOutlined } from '@ant-design/icons';
import { type Fa, PageLoading, UploadFileLocal } from '@fa/ui';
import { TabErrorBoundary } from '@features/fa-admin-pages/components/exception';
import { FileViewerDocument } from '@features/fa-admin-pages/components/file';
import { ConfigLayoutContext } from '@features/fa-admin-pages/layout';
import { fileSaveApi } from '@features/fa-admin-pages/services';
import type { Admin } from '@features/fa-admin-pages/types';
import { App, Button, Empty, Tabs, Tag, Upload, type UploadProps, theme } from 'antd';
import { type CSSProperties, lazy, Suspense, useContext, useState } from 'react';
import styles from './pdfView.module.css';

const ReactPdfView = lazy(() => import('@features/fa-admin-pages/components/pdf').then((module) => ({ default: module.ReactPdfView })));
const FaFileView = lazy(() => import('@features/fa-admin-pages/components/file').then((module) => ({ default: module.FaFileView })));
const OnlyofficeEditor = lazy(() => import('@features/fa-admin-pages/components/helper').then((module) => ({ default: module.OnlyofficeEditor })));

const exampleUrl = '/plugins/pdfjs/test.pdf';
const previewMethods = [
  { key: 'file-viewer', label: 'FileViewer', description: '与后台统一文件预览使用相同的文档渲染组件。' },
  { key: 'react-pdf', label: 'ReactPdfView', description: '基于 PDF.js，支持缩放、搜索、缩略图与文字选择。' },
  { key: 'kk-file-view', label: 'kkFileView', description: '通过 kkFileView 服务预览，需先上传 PDF 并配置可用的预览服务。' },
  { key: 'onlyoffice', label: 'ONLYOFFICE', description: '通过 ONLYOFFICE 文档服务以只读模式打开，需先上传 PDF。' },
] as const;

export default function PdfPreviewDemo() {
  const { token } = theme.useToken();
  const { message } = App.useApp();
  const { systemConfig } = useContext(ConfigLayoutContext);
  const [uploadedPdf, setUploadedPdf] = useState<Admin.FileSave>();
  const [previewVersion, setPreviewVersion] = useState(0);
  const fileUrl = uploadedPdf ? fileSaveApi.genLocalGetFile(uploadedPdf.id) : exampleUrl;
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

  function renderPreview(method: typeof previewMethods[number]['key']) {
    if (method === 'react-pdf') return <ReactPdfView fileUrl={fileUrl} />;
    if (method === 'file-viewer') {
      return <FileViewerDocument url={new URL(fileUrl, window.location.origin).toString()} filename={filename} type="pdf" watermark={false} />;
    }
    if (method === 'kk-file-view' && !systemConfig.kkFileViewUrl?.trim()) {
      return <div className={styles.empty}><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="请先在系统设置中配置 kkFileView 服务地址" /></div>;
    }
    if (!uploadedPdf) {
      return <div className={styles.empty}><Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="请先通过上方“选择文件”上传一份 PDF，再体验此预览方式" /></div>;
    }
    if (method === 'kk-file-view') return <FaFileView fileId={uploadedPdf.id} waterMark={false} />;
    return <OnlyofficeEditor fileId={uploadedPdf.id} mode="view" />;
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
          <h1>PDF 预览对比</h1>
          <p>切换下方标签，比较同一份文件在不同预览方式中的效果。</p>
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
      <Tabs className={styles.tabs} style={{ height: 0 }} defaultActiveKey={previewMethods[0].key} destroyOnHidden items={previewMethods.map((method) => ({
        key: method.key,
        label: method.label,
        children: <div className={styles.panel}>
          <div className={styles.hint}>{method.description}</div>
          <div className={styles.viewer}>
            <TabErrorBoundary key={`${method.key}-${uploadedPdf?.id || 'example'}-${previewVersion}`} onReload={reloadPreview}>
              <Suspense fallback={<PageLoading tip="正在加载 PDF 预览..." />}>{renderPreview(method.key)}</Suspense>
            </TabErrorBoundary>
          </div>
        </div>,
      }))} />
    </div>
  );
}
