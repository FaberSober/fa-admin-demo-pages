import { CheckCircleOutlined, ExperimentOutlined } from '@ant-design/icons';
import {
  PageException, type PageExceptionGroup, PageNotFound, pageExceptionPresets, type PageExceptionStatus,
} from '@features/fa-admin-pages/components/exception';
import { Button, Tabs, Tag, theme } from 'antd';
import { type CSSProperties, useState } from 'react';
import styles from './exception.module.css';

const groups: { key: PageExceptionGroup; label: string }[] = [
  { key: 'http', label: 'HTTP 异常 · 8' },
  { key: 'client', label: '前端异常 · 3' },
];

function ExceptionPreview({ status, onAction }: { status: PageExceptionStatus; onAction: (text: string) => void }) {
  const { token } = theme.useToken();
  const preset = pageExceptionPresets.find((item) => item.status === status)!;
  const onPrimary = () => onAction(preset.primaryText);
  const onSecondary = () => onAction(preset.secondaryText);

  return (
    <section className={styles.preview} style={{ background: token.colorBgLayout, color: token.colorText }} aria-label="异常页面预览">
      {status === '404'
        ? <PageNotFound onHome={onPrimary} onBack={onSecondary} />
        : <PageException status={status} onPrimary={onPrimary} onSecondary={onSecondary} />}
    </section>
  );
}

export default function ExceptionDemo() {
  const { token } = theme.useToken();
  const [group, setGroup] = useState<PageExceptionGroup>('http');
  const [selected, setSelected] = useState<Record<PageExceptionGroup, PageExceptionStatus>>({ http: '404', client: 'network' });
  const [feedback, setFeedback] = useState('');
  const status = selected[group];
  const preset = pageExceptionPresets.find((item) => item.status === status)!;

  function selectStatus(nextStatus: PageExceptionStatus) {
    setSelected((current) => ({ ...current, [group]: nextStatus }));
    setFeedback('');
  }

  return (
    <div className={`fa-full-content-p12 ${styles.page}`} style={{
      '--exception-demo-surface': token.colorBgContainer,
      '--exception-demo-border': token.colorBorderSecondary,
      '--exception-demo-muted': token.colorTextSecondary,
      '--exception-demo-soft': token.colorFillAlter,
      '--exception-demo-primary': token.colorPrimary,
    } as CSSProperties}>
      <header className={styles.header}>
        <div>
          <div className={styles.heading}><h1>异常页面展示</h1><Tag color="blue" icon={<ExperimentOutlined />}>演示模式</Tag></div>
          <p>集中预览常见异常状态，查看页面提示与操作反馈。</p>
        </div>
      </header>
      <Tabs
        className={styles.tabs}
        activeKey={group}
        onChange={(key) => { setGroup(key as PageExceptionGroup); setFeedback(''); }}
        items={groups.map((item) => ({
          key: item.key,
          label: item.label,
          children: <fieldset className={styles.states} aria-label={`${item.label}状态选择`}>
            {pageExceptionPresets.filter((entry) => entry.group === item.key).map((entry) => (
              <Button
                key={entry.status}
                className={styles.state}
                type={selected[item.key] === entry.status ? 'primary' : 'default'}
                aria-pressed={selected[item.key] === entry.status}
                onClick={() => selectStatus(entry.status)}
              >
                <span className={styles.code}>{entry.code}</span><span>{entry.label}</span>
              </Button>
            ))}
          </fieldset>,
        }))}
      />
      <div className={styles.previewBar}>
        <span><strong>{preset.code}</strong><span className={styles.separator}>/</span>{preset.label}</span>
        <span>按钮仅展示交互反馈，保持当前页面与登录状态</span>
      </div>
      <ExceptionPreview status={status} onAction={(text) => setFeedback(`演示反馈：${preset.code} · 已点击“${text}”`)} />
      <output className={styles.feedback} aria-live="polite">
        {feedback ? <><CheckCircleOutlined />{feedback}</> : '点击预览中的操作按钮，查看演示反馈。'}
      </output>
    </div>
  );
}
