import {
  CloseOutlined,
  SplitCellsOutlined,
  DownloadOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  ReloadOutlined,
  SettingOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { type FilePreviewResource, PageLoading, ThemeLayoutContext, UploadFileLocal } from '@fa/ui';
import { FaFileView, SampleFilePreview } from '@features/fa-admin-pages/components';
import { Button, Badge, Empty, InputNumber, Segmented, Select, Switch } from 'antd';
import { fileSaveApi } from '@features/fa-admin-pages/services';
import { previewProvider } from '@features/fa-admin-pages/components/file/previewProvider';
import { previewError } from '@features/fa-admin-pages/components/file/previewError';
import { modeHeader, type PreviewStatus } from '@features/fa-admin-pages/components/file/previewMode';
import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import styles from './filePreview.module.css';

const samples = [
  ['mountains.pdf', '山湖之间 · 环湖徒步观察手记', 'PDF¹'],
  ['sample.pdf', '文件预览测试', 'PDF²'],
  ['minutes.doc', '步道导览项目会议纪要', 'DOC'],
  ['survey.docx', '湖岸生态观察报告', 'DOCX'],
  ['route.ppt', '环湖步道导览', 'PPT'],
  ['review.pptx', '湖区观察回顾', 'PPTX'],
  ['field.zip', '山湖之间 · 环湖资料包', 'ZIP'],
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

type Options = {
  theme: string;
  watermark: boolean;
  download: boolean;
  mode: string;
  zoom: 'page' | 'width' | number;
  page: number;
};
const defaultEngine: Engine = previewProvider ? 'embedded' : 'standalone';
const engines = { embedded: '本地预览', standalone: '独立服务' };
type Engine = keyof typeof engines;
const stages = { loading: '加载中', ready: '资源就绪', frame: '框架已加载', error: '加载失败' };
const needsConversion = (file: string) => /\.(docx?|pptx?|zip)$/.test(file);

function PreviewPane({
  engine,
  sample,
  fileId,
  options,
  uploadWatermark,
  onDownloadUrl,
}: {
  engine: Engine;
  sample: (typeof samples)[number];
  fileId?: string;
  options: Options;
  uploadWatermark: boolean;
  onDownloadUrl?: (url?: string) => void;
}) {
  const { themeDark } = useContext(ThemeLayoutContext);
  const [attempt, retry] = useState(0);
  const start = useRef(performance.now());
  const [status, setStatus] = useState<{ state: keyof typeof stages; size?: number; elapsed?: number }>({ state: 'loading' });
  const pending = useRef(true);
  const onStatus = useCallback<PreviewStatus>((state, size) => {
    if (state === 'loading' && !pending.current) start.current = performance.now();
    pending.current = state === 'loading';
    const elapsed = state === 'loading' ? undefined : Math.round(performance.now() - start.current);
    setStatus((prev) => ({ state, elapsed, size: size ?? prev.size }));
  }, []);
  const loadSample = useCallback(
    async (key: string, signal: AbortSignal) => {
      onDownloadUrl?.(undefined);
      const resource = await fileSaveApi.previewSample(key, modeHeader[engine], signal);
      if (!signal.aborted && resource.downloadAllowed) onDownloadUrl?.(resource.downloadUrl);
      return resource;
    },
    [engine, onDownloadUrl],
  );
  const localSample = !fileId && engine === 'embedded' && !needsConversion(sample.file);
  const [resource, setResource] = useState<FilePreviewResource>();
  const [error, setError] = useState<string>();
  useEffect(() => {
    if (!localSample) return;
    const controller = new AbortController();
    loadSample(sample.file, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setResource(data);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(previewError(cause, '获取文件预览资源失败，请稍后重试'));
        onStatus('error');
      });
    return () => controller.abort();
  }, [localSample, sample.file, attempt, loadSample, onStatus]);
  const label = engines[engine];
  return (
    <section aria-label={label} className={styles.pane}>
      <div className={styles.paneBar}>
        <strong>{label}</strong>
        <output className={styles.hint}>
          <Badge status={status.state === 'error' ? 'error' : status.state === 'loading' ? 'processing' : 'success'} /> {stages[status.state]}
          {status.elapsed !== undefined && ' · ' + status.elapsed + ' ms'}
          {status.size !== undefined && ' · ' + Math.ceil(status.size / 1024) + ' KiB'}
        </output>
        <Button
          size="small"
          type="text"
          title={'刷新' + label}
          aria-label={'刷新' + label}
          icon={<ReloadOutlined />}
          onClick={() => {
            pending.current = true;
            start.current = performance.now();
            setStatus({ state: 'loading' });
            setResource(undefined);
            setError(undefined);
            retry((n) => n + 1);
          }}
        />
      </div>
      <div className={styles.surface} key={attempt}>
        {!localSample ? (
          <FaFileView
            fileId={fileId || sample.file}
            loadResource={fileId ? undefined : loadSample}
            previewMode={engine}
            reloadContainer={null}
            waterMark={fileId ? uploadWatermark : options.watermark}
            download={options.download}
            onStatus={onStatus}
          />
        ) : error ? (
          <Empty description={error} />
        ) : resource ? (
          <SampleFilePreview
            file={resource.previewUrl}
            name={sample.name}
            dark={options.theme === '跟随' ? themeDark : options.theme === '深色'}
            watermark={options.watermark}
            download={options.download && resource.downloadAllowed}
            mode={options.mode === '完整' ? 'full' : 'compact'}
            page={options.page}
            zoom={options.zoom}
            onStatus={onStatus}
          />
        ) : (
          <PageLoading />
        )}
      </div>
    </section>
  );
}

export default function FilePreviewDemo() {
  const [fileId, setFileId] = useState<string>();
  const [uploadName, setUploadName] = useState('');
  const [engine, setEngine] = useState<Engine>(defaultEngine);
  const [compare, setCompare] = useState(false);
  const localVisible = compare || engine === 'embedded';
  const [sample, setSample] = useState(samples[0]);
  const [downloadUrl, setDownloadUrl] = useState<string>();
  const [uploadWatermark, setUploadWatermark] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [width, setWidth] = useState('自适应');
  const [revision, setRevision] = useState(0);
  const [options, setOptions] = useState<Options>(defaults);

  function choose(item: typeof sample) {
    if (item !== sample || fileId) setDownloadUrl(undefined);
    setFileId(undefined);
    setSample(item);
    setOptions((prev) => ({ ...prev, page: 1 }));
  }

  function reset() {
    setEngine(defaultEngine);
    setCompare(false);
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
          {previewProvider && (
            <Segmented
              block
              options={(['embedded', 'standalone'] as const).map((value) => ({ value, label: engines[value] }))}
              value={compare ? 'both' : engine}
              onChange={(value) => {
                setEngine(value as Engine);
                setCompare(false);
              }}
            />
          )}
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
            onFileChange={({ file }) => {
              setUploading(file.status === 'uploading');
              if (file.status === 'done') setUploadName(file.name);
            }}
            onChange={(value) => {
              const id = Array.isArray(value) ? value[0] : value;
              if (id) {
                setDownloadUrl(undefined);
                setFileId(id);
              }
            }}
          >
            <Button type="dashed" loading={uploading} block icon={<UploadOutlined />}>
              上传文件预览
            </Button>
          </UploadFileLocal>
          {localVisible && !fileId && !needsConversion(sample.file) && (
            <>
              <strong>本地阅读器主题</strong>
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
            {localVisible && (
              <label htmlFor="preview-watermark">
                本地用户水印
                <Switch
                  id="preview-watermark"
                  size="small"
                  checked={fileId ? uploadWatermark : options.watermark}
                  onChange={(watermark) => (fileId ? setUploadWatermark(watermark) : setOptions({ ...options, watermark }))}
                />
              </label>
            )}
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
          {previewProvider && (
            <Button
              type={compare ? 'primary' : 'default'}
              size="small"
              aria-pressed={compare}
              icon={<SplitCellsOutlined />}
              onClick={() => setCompare(!compare)}
            >
              {compare ? '退出对比' : '双窗对比'}
            </Button>
          )}
          {!compare && <Segmented size="small" options={['自适应', '平板', '手机']} value={width} onChange={setWidth} />}
          <strong className={styles.filename} title={fileId ? uploadName : sample.name}>
            {fileId ? uploadName : sample.name}
          </strong>
          {options.download &&
            (fileId ? (
              <Button type="link" size="small" onClick={() => fileSaveApi.openFile(fileId)} icon={<DownloadOutlined />}>
                下载
              </Button>
            ) : (
              <Button type="link" size="small" href={downloadUrl} disabled={!downloadUrl} download={sample.name} icon={<DownloadOutlined />}>
                下载
              </Button>
            ))}
          {fileId && <Button type="text" size="small" title="返回示例" aria-label="返回示例" icon={<CloseOutlined />} onClick={() => setFileId(undefined)} />}
        </div>
        <div className={styles.stage}>
          <div
            className={compare ? styles.compare : styles.reader}
            style={{ maxWidth: compare ? '100%' : width === '手机' ? 390 : width === '平板' ? 768 : '100%' }}
          >
            {(compare ? (['embedded', 'standalone'] as const) : [engine]).map((side) => (
              <PreviewPane
                key={[side, fileId || sample.file, revision].join(':')}
                engine={side}
                onDownloadUrl={side === engine ? setDownloadUrl : undefined}
                fileId={fileId}
                sample={sample}
                options={options}
                uploadWatermark={uploadWatermark}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
