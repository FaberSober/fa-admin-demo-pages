import { CloseOutlined, DownloadOutlined, MenuFoldOutlined, MenuUnfoldOutlined, ReloadOutlined, SettingOutlined, UploadOutlined } from '@ant-design/icons';
import { ThemeLayoutContext, UploadFileLocal } from '@fa/ui';
import { FilePreview, SampleFilePreview } from '@features/fa-admin-pages/components';
import { Button, Flex, InputNumber, Segmented, Select, Switch } from 'antd';
import { useContext, useState } from 'react';
import styles from './filePreview.module.css';

const samples = [
  ['mountains.pdf', '山湖之间 · 环湖徒步观察手记', 'PDF¹'],
  ['sample.pdf', '文件预览测试', 'PDF²'],
  ['records.xlsx', '湖区月度统计', 'XLSX'],
  ['birds.csv', '湖区鸟类观察记录', 'CSV'],
  ['trail.tsv', '环湖步道测点', 'TSV'],
  ['sunset.jpg', '落日群山', 'JPG'],
  ['compass.png', '徒步指南针', 'PNG'],
  ['orbit.gif', '星轨动画', 'GIF'],
  ['moon.webp', '月夜山谷', 'WEBP'],
  ['stream.mp3', '溪流声', 'MP3'],
  ['spectrum.mp4', '音频频谱', 'MP4'],
  ['journal.txt', '湖畔来信', 'TXT'],
  ['station.log.txt', '湖区观测站日志', 'LOG'],
  ['guide.md', '环湖步道手册', 'MD'],
  ['lake.json', '湖区观测数据', 'JSON'],
].map(([file, title, format]) => ({ file, format, name: title + '.' + file.split('.')[1] }));

const defaults = { theme: '跟随', watermark: false, download: true, mode: '完整', zoom: 'page', page: 1 } as const;

export default function FilePreviewDemo() {
  const { themeDark } = useContext(ThemeLayoutContext);
  const [fileId, setFileId] = useState<string>();
  const [toolbar, setToolbar] = useState<HTMLElement | null>(null);
  const [sample, setSample] = useState(samples[0]);
  const [uploadWatermark, setUploadWatermark] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [width, setWidth] = useState('自适应');
  const [revision, setRevision] = useState(0);
  const [options, setOptions] = useState<{
    theme: string;
    watermark: boolean;
    download: boolean;
    mode: string;
    zoom: 'page' | 'width' | number;
    page: number;
  }>(defaults);

  function choose(item: typeof sample) {
    setFileId(undefined);
    setSample(item);
    setOptions((prev) => ({ ...prev, page: 1 }));
  }

  function reset() {
    choose(samples[0]);
    setWidth('自适应');
    setOptions(defaults);
    setUploadWatermark(true);
    setRevision((n) => n + 1);
  }

  const toggle = collapsed ? '展开预览配置' : '收起预览配置';
  return (
    <div className={`fa-full-content ${styles.workspace}`}>
      <aside style={{ display: collapsed ? 'none' : undefined }} className={styles.config} aria-label="预览配置">
        <div className={styles.bar}>
          <SettingOutlined />
          <strong style={{ flex: 1 }}>预览配置</strong>
          <Button size="small" type="text" icon={<ReloadOutlined />} onClick={reset}>
            重置
          </Button>
        </div>
        <div className={styles.fields}>
          <label htmlFor="preview-sample">示例文件</label>
          <Select
            id="preview-sample"
            value={fileId ? undefined : sample.file}
            placeholder="正在预览上传文件"
            options={samples.map((item) => ({ value: item.file, label: item.name }))}
            onChange={(value) => choose(samples.find((item) => item.file === value) ?? samples[0])}
          />
          <div className={styles.formats}>
            {samples.map((item) => (
              <Button
                key={item.file}
                title={item.name}
                size="small"
                type={!fileId && sample === item ? 'primary' : 'default'}
                aria-pressed={!fileId && sample === item}
                onClick={() => choose(item)}
              >
                {item.format}
              </Button>
            ))}
          </div>
          <UploadFileLocal
            showUploadList={false}
            disabled={uploading}
            onFileChange={({ file }) => setUploading(file.status === 'uploading')}
            onChange={(value) => {
              const id = Array.isArray(value) ? value[0] : value;
              if (id) setFileId(id);
            }}
          >
            <Button type="dashed" loading={uploading} block icon={<UploadOutlined />}>
              上传文件预览
            </Button>
          </UploadFileLocal>
          <span className={styles.hint}>上传 Office、ZIP 等文件可测试后台转换和按需取件。</span>
          {!fileId && (
            <>
              <strong>阅读器主题</strong>
              <Segmented block options={['跟随', '浅色', '深色']} value={options.theme} onChange={(theme) => setOptions({ ...options, theme })} />
              {sample.file.endsWith('.pdf') && (
                <>
                  <strong>阅读模式</strong>
                  <Segmented block options={['完整', '精简']} value={options.mode} onChange={(mode) => setOptions({ ...options, mode })} />
                  <div className={styles.pdf}>
                    <label htmlFor="preview-page">初始页码</label>
                    <label htmlFor="preview-zoom">缩放方式</label>
                    <InputNumber
                      id="preview-page"
                      min={1}
                      max={sample.file === 'mountains.pdf' ? 8 : 1}
                      precision={0}
                      value={options.page}
                      onChange={(page) => setOptions({ ...options, page: page ?? 1 })}
                    />
                    <Select
                      id="preview-zoom"
                      value={options.zoom}
                      options={[
                        { label: '适应页面', value: 'page' },
                        { label: '适应宽度', value: 'width' },
                        { label: '100%', value: 100 },
                      ]}
                      onChange={(zoom) => setOptions({ ...options, zoom })}
                    />
                  </div>
                </>
              )}
            </>
          )}
          <div className={styles.switches}>
            <label htmlFor="preview-watermark">
              用户水印
              <Switch
                id="preview-watermark"
                size="small"
                checked={fileId ? uploadWatermark : options.watermark}
                onChange={(watermark) => (fileId ? setUploadWatermark(watermark) : setOptions({ ...options, watermark }))}
              />
            </label>
            <label htmlFor="preview-download">
              显示下载按钮
              <Switch id="preview-download" size="small" checked={options.download} onChange={(download) => setOptions({ ...options, download })} />
            </label>
          </div>
        </div>
      </aside>
      <div className={styles.preview}>
        <div className={styles.bar}>
          <Button
            type="text"
            size="small"
            title={toggle}
            aria-label={toggle}
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
          />
          <Segmented size="small" options={['自适应', '平板', '手机']} value={width} onChange={setWidth} />
          <Flex flex={1} align="center" gap={8} ref={setToolbar} style={{ minWidth: 0, overflow: 'hidden' }} />
          {fileId ? (
            <Button type="text" size="small" title="返回示例" aria-label="返回示例" icon={<CloseOutlined />} onClick={() => setFileId(undefined)} />
          ) : (
            <>
              {options.download && (
                <Button type="link" size="small" href={'/file/preview/' + sample.file} download={sample.name} icon={<DownloadOutlined />}>
                  下载
                </Button>
              )}
              <Button
                type="text"
                size="small"
                title="重新加载预览"
                aria-label="重新加载预览"
                icon={<ReloadOutlined />}
                onClick={() => setRevision((n) => n + 1)}
              />
            </>
          )}
        </div>
        <div className={styles.stage}>
          <div className={styles.reader} style={{ maxWidth: width === '手机' ? 390 : width === '平板' ? 768 : '100%' }}>
            {fileId ? (
              <FilePreview key={fileId} fileId={fileId} toolbarContainer={toolbar} watermark={uploadWatermark} download={options.download} />
            ) : (
              <SampleFilePreview
                key={revision}
                file={sample.file}
                name={sample.name}
                dark={options.theme === '跟随' ? themeDark : options.theme === '深色'}
                watermark={options.watermark}
                download={options.download}
                mode={options.mode === '完整' ? 'full' : 'compact'}
                page={options.page}
                zoom={options.zoom}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
