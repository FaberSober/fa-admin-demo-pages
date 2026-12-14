import styles from './index.module.css';
import { useEffect, useRef, useState } from 'react';
import { Alert, Button, Card, Descriptions, Empty, Flex, Form, Input, InputNumber, Select, Space, Table, Tabs, Tag, Typography } from 'antd';
import { Link } from 'react-router-dom';
import { telemetry, TelemetryErrorBoundary, type TelemetryEventType } from '@features/fa-admin-pages/telemetry';

interface EventValues {
  eventType: TelemetryEventType;
  eventCode: string;
  bizId?: string;
  result: string;
  duration?: number;
  properties: string;
}

interface Operation {
  id: number;
  time: string;
  scenario: string;
  detail: string;
  code: string;
}

function parseProperties(value: string): Record<string, unknown> {
  const parsed: unknown = JSON.parse(value);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('扩展属性必须是 JSON 对象');
  return parsed as Record<string, unknown>;
}

function CrashDemo({ crash, runId }: { crash: boolean; runId: string }) {
  if (crash) throw new Error(`TelemetryDemo React render failure [${runId}]`);
  return <Alert type="success" title="组件运行正常" />;
}

export default function TelemetryDemoPage() {
  const [form] = Form.useForm<EventValues>();
  const [runId] = useState(() => `demo-${Date.now().toString(36)}`);
  const [snapshot, setSnapshot] = useState(() => telemetry.isInitialized() ? telemetry.getBasePayload() : undefined);
  const [operations, setOperations] = useState<Operation[]>([]);
  const [count, setCount] = useState<number | null>(3);
  const [crash, setCrash] = useState(false);
  const [boundaryKey, setBoundaryKey] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const sequence = useRef(0);
  const ready = Boolean(snapshot);
  const context = { module: 'telemetry-demo', demoRunId: runId };

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function record(scenario: string, detail: unknown, code: string) {
    const operation = { id: ++sequence.current, time: new Date().toLocaleTimeString(), scenario, detail: JSON.stringify(detail, null, 2), code };
    setOperations((previous) => [operation, ...previous].slice(0, 50));
  }

  function sendEvent(values: EventValues) {
    if (!telemetry.isInitialized()) return;
    const options = {
      eventType: values.eventType, module: 'telemetry-demo', bizType: 'DEMO', bizId: values.bizId,
      result: values.result, duration: values.duration,
      properties: { ...parseProperties(values.properties), ...context },
    };
    telemetry.track(values.eventCode, options);
    record('事件：已触发调用', options, `telemetry.track(${JSON.stringify(values.eventCode)}, ${JSON.stringify(options, null, 2)});`);
  }

  function captureBatch(different: boolean) {
    if (!telemetry.isInitialized() || count === null || !Number.isInteger(count) || count < 1 || count > 10) return;
    const sharedError = new Error('TelemetryDemo repeated failure');
    for (let i = 0; i < count; i++) {
      const error = different ? new Error(`TelemetryDemo ${String.fromCharCode(65 + i)} failure`) : sharedError;
      telemetry.captureException(error, context);
    }
    record(different ? '不同异常：已触发调用' : '同类异常：已触发调用', { ...context, count },
      different ? 'telemetry.captureException(new Error("TelemetryDemo A failure"), context); // 每次使用不同字母的消息'
        : 'const error = new Error("TelemetryDemo repeated failure");\nfor (let i = 0; i < count; i++) telemetry.captureException(error, context);');
  }

  const events = <Form className={styles.form} form={form} layout="vertical" onFinish={sendEvent} disabled={!ready}
    initialValues={{ eventType: 'BUSINESS', eventCode: 'demo.telemetry.order', result: 'SUCCESS', duration: 100, properties: '{"source":"demo"}' }}>
    <div className={styles.fields}>
      <Form.Item name="eventType" label="事件类型" rules={[{ required: true }]}><Select options={['LOGIN', 'PAGE_VIEW', 'ACTION', 'BUSINESS'].map(value => ({ value, label: value }))} /></Form.Item>
      <Form.Item name="eventCode" label="事件编码" rules={[{ required: true, pattern: /^demo\.telemetry\.[\w.-]+$/, message: '请使用 demo.telemetry. 前缀及字母、数字、点或横线' }, { max: 128 }]}><Input maxLength={128} /></Form.Item>
      <Form.Item name="bizId" label="业务标识" rules={[{ max: 128 }]}><Input maxLength={128} /></Form.Item>
      <Form.Item name="result" label="业务结果" rules={[{ required: true }]}><Select options={['SUCCESS', 'FAIL'].map(value => ({ value, label: value }))} /></Form.Item>
      <Form.Item name="duration" label="耗时（毫秒）" rules={[{ type: 'number', min: 0 }]}><InputNumber min={0} /></Form.Item>
    </div>
    <Form.Item name="properties" label="扩展属性 JSON" rules={[{ required: true }, { validator: async (_, value: string) => { try { parseProperties(value); } catch { throw new Error('请输入有效的 JSON 对象，例如 {"source":"demo"}'); } } }]}>
      <Input.TextArea autoSize={{ minRows: 3, maxRows: 8 }} className={styles.json} maxLength={8000} />
    </Form.Item>
    <Space wrap>
      <Button type="primary" htmlType="submit">上报事件</Button>
      <Button onClick={() => { telemetry.page(context); record('浏览：已触发调用', context, `telemetry.page(${JSON.stringify(context)});`); }}>上报页面浏览</Button>
      <Button title="仅上报事件，保留当前登录状态" onClick={() => { const options = { eventType: 'LOGIN' as const, module: 'telemetry-demo', result: 'SUCCESS', properties: context }; telemetry.track('demo.telemetry.login', options); record('模拟登录事件：已触发调用', options, `telemetry.track('demo.telemetry.login', ${JSON.stringify(options)});`); }}>模拟登录事件</Button>
    </Space>
  </Form>;

  const errors = <Space orientation="vertical" size={8} style={{ width: '100%' }}>
    <Alert type="warning" showIcon title="以下操作会触发真实异常，开发环境可能弹出错误提示。" />
    <Space wrap>
      <Button danger disabled={!ready} onClick={() => {
        const message = `TelemetryDemo主动触发异常 [${runId}]`;
        record('主动异常：已触发', { demoRunId: runId, message }, `throw new Error(${JSON.stringify(message)});`);
        throw new Error(message);
      }}>主动触发异常</Button>
      <Button disabled={!ready} onClick={() => { telemetry.captureException(new Error('TelemetryDemo manual failure'), context); record('手动异常：已触发调用', context, `telemetry.captureException(new Error('TelemetryDemo manual failure'), ${JSON.stringify(context)});`); }}>手动捕获异常</Button>
      <Button disabled={!ready} onClick={() => { record('运行时异常：已安排触发', { demoRunId: runId }, 'setTimeout(() => { throw new Error(message); }, 0);'); timers.current.push(setTimeout(() => { throw new Error(`TelemetryDemo runtime failure [${runId}]`); }, 0)); }}>触发异步运行时异常</Button>
      <Button disabled={!ready} onClick={() => { record('Promise 异常：已触发', { demoRunId: runId }, 'void Promise.reject(new Error(message));'); void Promise.reject(new Error(`TelemetryDemo promise rejection [${runId}]`)); }}>触发未处理 Promise</Button>
    </Space>
    <Space wrap>
      <span>聚合测试数量（1～10）</span><InputNumber aria-label="聚合测试数量" min={1} max={10} precision={0} value={count} onChange={setCount} />
      <Button disabled={!ready || count === null} onClick={() => captureBatch(false)}>重复同类异常</Button>
      <Button disabled={!ready || count === null} onClick={() => captureBatch(true)}>触发不同异常</Button>
    </Space>
    <Card size="small" title="React 异常边界">
      <Space style={{ marginBottom: 8 }}>
        <Button disabled={!ready || crash} onClick={() => { record('React 异常：已请求触发', { demoRunId: runId }, '<TelemetryErrorBoundary fallback={fallback}><CrashDemo /></TelemetryErrorBoundary>'); setCrash(true); }}>触发局部渲染异常</Button>
        <Button onClick={() => { setCrash(false); setBoundaryKey(key => key + 1); }}>恢复组件</Button>
      </Space>
      <TelemetryErrorBoundary key={boundaryKey} fallback={<Alert type="error" title="已捕获渲染异常，请恢复组件后重试" />}>
        <CrashDemo crash={crash} runId={runId} />
      </TelemetryErrorBoundary>
    </Card>
  </Space>;

  return (
    <div className={`fa-full-content-p12 ${styles.page}`}>
      <Card
        size="small"
        title="Telemetry 测试台"
        extra={
          <Space>
            <Tag color={ready ? 'success' : 'warning'}>{ready ? 'SDK 已初始化' : 'SDK 未初始化'}</Tag>
            <Button size="small" onClick={() => setSnapshot(telemetry.isInitialized() ? telemetry.getBasePayload() : undefined)}>
              刷新状态
            </Button>
          </Space>
        }
      >
        <Typography.Text type="secondary" className={styles.notice}>
          {ready ? '测试将以当前登录身份上报真实数据。本地记录仅表示已调用 SDK。' : 'SDK 尚未初始化，请检查应用配置后刷新状态。'}
        </Typography.Text>
        <Descriptions size="small" column={{ xs: 1, md: 2, xl: 3 }} items={[
          { key: 'run', label: '测试 ID', children: <Typography.Text copyable>{runId}</Typography.Text> },
          { key: 'app', label: '应用标识', children: snapshot?.appKey || '未配置' },
          { key: 'environment', label: '环境 / 客户端', children: snapshot ? `${snapshot.environment} / ${snapshot.clientType}` : '—' },
          { key: 'release', label: '版本', children: snapshot?.release || '—' },
          { key: 'session', label: '会话', children: snapshot?.sessionId || '—' },
          { key: 'user', label: '用户 / 租户', children: `${snapshot?.userId || '匿名'} / ${snapshot?.tenantId || '无'}` },
        ]} />
      </Card>

      <div className={styles.workspace}>
        <Card size="small" className={styles.tests}>
          <Tabs size="small" items={[
            { key: 'events', label: '事件上报', children: events },
            { key: 'errors', label: '异常与聚合', children: errors },
            {
              key: 'context',
              label: '上下文与请求头',
              children: <pre>{JSON.stringify({ payload: snapshot, headers: ready ? telemetry.getRequestHeaders() : {} }, null, 2)}</pre>,
            },
          ]} />
        </Card>

        <Card
          size="small"
          title={<Space>本地操作记录<Tag>{operations.length} / 50</Tag></Space>}
          extra={<Button size="small" disabled={!operations.length} onClick={() => setOperations([])}>清空记录</Button>}
        >
          <Table<Operation>
            size="small"
            rowKey="id"
            dataSource={operations}
            pagination={{ pageSize: 5, size: 'small', hideOnSinglePage: true }}
            locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无操作记录" /> }}
            columns={[
              { title: '时间', dataIndex: 'time', width: 112 },
              { title: '场景', dataIndex: 'scenario' },
            ]}
            expandable={{
              expandedRowRender: row => (
                <>
                  <Typography.Text strong>输入参数</Typography.Text>
                  <pre>{row.detail}</pre>
                  <Typography.Text strong>调用示例</Typography.Text>
                  <pre>{row.code}</pre>
                </>
              ),
            }}
          />
        </Card>
      </div>

      <Flex className={styles.results} align="center" gap={12} wrap>
        <Typography.Text strong>核对结果</Typography.Text>
        <Flex gap={16} wrap>
          {[['dashboard', '统计看板'], ['issue', '异常 Issue'], ['event', '异常事件'], ['stat-event', '业务事件']].map(([path, name]) => (
            <Link key={path} to={`/admin/system/telemetry/${path}`}>{name}</Link>
          ))}
        </Flex>
        <Typography.Text type="secondary">按测试 ID（demoRunId）查找，数据可能延迟显示。</Typography.Text>
      </Flex>
    </div>
  );
}
