import styles from './index.module.css';
import { DragModal, TableActionButton } from '@fa/ui';
import { ReloadOutlined, SearchOutlined, SendOutlined } from '@ant-design/icons';
import type { Fa } from '@fa/ui';
import type { PushTest } from '@/types';
import { pushTestApi } from '@/services';
import dayjs from 'dayjs';
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Form,
  Input,
  Row,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import type { TableColumnsType, TableProps } from 'antd';
import { useCallback, useEffect, useMemo, useState } from 'react';

const DEFAULT_PAGE_SIZE = 10;
const MAX_DEVICES = 5;
const RESERVED_EXTRA_KEYS = ['type', 'testId', 'link', 'route'];

type DevicePagination = Pick<Fa.Pagination, 'current' | 'pageSize' | 'total'>;

interface TestPreview extends PushTest.MessageForm {
  extra?: Record<string, unknown>;
}

function formatDate(value?: string | number) {
  if (value === undefined || value === null || value === '') return '—';
  const normalizedValue = typeof value === 'string' && /^-?\d+$/.test(value.trim())
    ? Number(value)
    : value;
  const date = dayjs(normalizedValue);
  return date.isValid() ? date.format('YYYY-MM-DD HH:mm:ss') : '—';
}

function parseExtraJson(value?: string): Record<string, unknown> | undefined {
  if (!value?.trim()) return undefined;
  const parsed: unknown = JSON.parse(value);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('扩展 JSON 必须是对象');
  }
  const extra = parsed as Record<string, unknown>;
  const reservedKey = RESERVED_EXTRA_KEYS.find((key) => Object.hasOwn(extra, key));
  if (reservedKey) throw new Error(`扩展 JSON 不能包含保留字段 ${reservedKey}`);
  return extra;
}

function statusLabel(status: string) {
  switch (status) {
    case 'pending':
      return { text: '处理中', color: 'processing' };
    case 'accepted':
      return { text: 'Provider 已受理', color: 'blue' };
    case 'ignored':
      return { text: 'Provider 已忽略', color: 'default' };
    case 'failed':
      return { text: '发送失败', color: 'error' };
    case 'received':
      return { text: '客户端已接收', color: 'success' };
    case 'clicked':
      return { text: '用户已点击', color: 'success' };
    default:
      return { text: status || '未知', color: 'default' };
  }
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function UniPushTestConsole() {
  const [filterForm] = Form.useForm<PushTest.DeviceQuery>();
  const [messageForm] = Form.useForm<PushTest.MessageForm>();
  const [devices, setDevices] = useState<PushTest.Device[]>([]);
  const [selectedDevices, setSelectedDevices] = useState<PushTest.Device[]>([]);
  const [multiDevice, setMultiDevice] = useState(false);
  const [deviceLoading, setDeviceLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [pagination, setPagination] = useState<DevicePagination>({
    current: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    total: 0,
  });
  const [preview, setPreview] = useState<TestPreview>();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [testRun, setTestRun] = useState<PushTest.Run>();
  const [runDevices, setRunDevices] = useState<PushTest.Device[]>([]);
  const [recentRuns, setRecentRuns] = useState<PushTest.Run[]>([]);
  const [recentLoading, setRecentLoading] = useState(false);

  const loadDevices = useCallback(
    async (current = 1, pageSize = DEFAULT_PAGE_SIZE, query = filterForm.getFieldsValue()) => {
      const requestQuery: PushTest.DeviceQuery = {
        userId: query.userId?.trim() || undefined,
        platform: query.platform?.trim() || undefined,
        appId: query.appId?.trim() || undefined,
        environment: query.environment?.trim() || undefined,
        enabled: query.enabled,
      };
      setDeviceLoading(true);
      try {
        const res = await pushTestApi.page({ current, pageSize, query: requestQuery });
        setDevices(res.data.rows ?? []);
        setPagination({
          current: res.data.pagination.current,
          pageSize: res.data.pagination.pageSize,
          total: res.data.pagination.total,
        });
      } catch (error) {
        message.error(getErrorMessage(error, '设备列表加载失败'));
      } finally {
        setDeviceLoading(false);
      }
    },
    [filterForm],
  );

  const loadRecentRuns = useCallback(async () => {
    setRecentLoading(true);
    try {
      const runs = await pushTestApi.recentTests();
      if (!Array.isArray(runs)) throw new Error('近期测试记录响应格式不正确');
      setRecentRuns(runs.filter((run) => run && typeof run.testId === 'string' && Array.isArray(run.devices)));
    } catch (error) {
      message.error(getErrorMessage(error, '近期测试记录加载失败'));
    } finally {
      setRecentLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDevices(1, DEFAULT_PAGE_SIZE, { enabled: true });
    void loadRecentRuns();
  }, [loadDevices, loadRecentRuns]);

  useEffect(() => {
    if (!testRun || testRun.devices.every((device) => ['clicked', 'failed', 'ignored'].includes(device.status))) return;
    let active = true;
    let loading = false;
    const timer = window.setInterval(async () => {
      if (loading) return;
      loading = true;
      try {
        const run = await pushTestApi.testStatus(testRun.testId);
        if (active && run && Array.isArray(run.devices)) {
          setTestRun(run);
          setRecentRuns((current) => current.filter(Boolean).map((item) => item.testId === run.testId ? run : item));
        }
      } catch {
        // Manual refresh remains available when a background poll fails.
      } finally {
        loading = false;
      }
    }, 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [testRun]);

  const selectedIds = useMemo(() => selectedDevices.map((device) => device.id), [selectedDevices]);

  const rowSelection: TableProps<PushTest.Device>['rowSelection'] = {
    type: multiDevice ? 'checkbox' : 'radio',
    selectedRowKeys: selectedIds,
    preserveSelectedRowKeys: true,
    getCheckboxProps: (record) => ({
      disabled:
        !record.selectable ||
        (multiDevice && selectedDevices.length >= MAX_DEVICES && !selectedIds.includes(record.id)),
    }),
    onChange: (_keys, rows) => {
      setSelectedDevices(multiDevice ? rows.slice(0, MAX_DEVICES) : rows.slice(-1));
    },
  };

  const deviceColumns: TableColumnsType<PushTest.Device> = [
    {
      title: '用户',
      key: 'user',
      width: 170,
      render: (_value, record) => (
        <Space direction="vertical" size={0}>
          <Typography.Text>{record.name || record.username || record.userId}</Typography.Text>
          <Typography.Text type="secondary">{record.username || record.userId}</Typography.Text>
        </Space>
      ),
    },
    { title: '平台', dataIndex: 'platform', width: 88, render: (value: string) => <Tag>{value || '—'}</Tag> },
    { title: '环境', dataIndex: 'environment', width: 100 },
    {
      title: 'App ID',
      dataIndex: 'appId',
      width: 180,
      ellipsis: true,
      render: (value: string) => <Typography.Text code>{value || '—'}</Typography.Text>,
    },
    {
      title: 'Client ID',
      dataIndex: 'clientIdMasked',
      width: 130,
      render: (value?: string) => <Typography.Text code>{value || '—'}</Typography.Text>,
    },
    {
      title: '状态',
      dataIndex: 'selectable',
      width: 90,
      render: (selectable: boolean) =>
        selectable ? <Tag color="success">可发送</Tag> : <Tag>不可选</Tag>,
    },
    {
      title: '最近上报',
      dataIndex: 'lastSeenTime',
      width: 155,
      render: (value?: string) => formatDate(value),
    },
  ];

  const resultColumns: TableColumnsType<PushTest.DeviceResult> = [
    { title: '设备 ID', dataIndex: 'deviceId', width: 100 },
    {
      title: '用户 / 设备',
      key: 'device',
      render: (_value, result) => {
        const device = runDevices.find((item) => item.id === result.deviceId);
        return device ? `${device.name || device.username || device.userId} · ${device.platform}` : `设备 #${result.deviceId}`;
      },
    },
    {
      title: '发送状态',
      dataIndex: 'status',
      width: 160,
      render: (status: string) => {
        const info = statusLabel(status);
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    {
      title: 'Provider 状态',
      dataIndex: 'providerStatus',
      width: 180,
      render: (value?: string) => value ? <Typography.Text code>{value}</Typography.Text> : '—',
    },
    { title: '说明', dataIndex: 'message', ellipsis: true, render: (value?: string) => value || '—' },
    { title: '更新时间', dataIndex: 'updatedAt', width: 160, render: (value?: number) => formatDate(value) },
  ];

  function handlePreview(values: PushTest.MessageForm) {
    let extra: Record<string, unknown> | undefined;
    try {
      extra = parseExtraJson(values.extraJson);
    } catch (error) {
      message.error(getErrorMessage(error, '扩展 JSON 格式无效'));
      return;
    }
    setPreview({ ...values, link: values.link?.trim() || '', extra });
    setPreviewOpen(true);
  }

  async function handleSend() {
    if (!preview || selectedDevices.length === 0) return;
    setSending(true);
    try {
      const run = await pushTestApi.sendTest({
        deviceIds: selectedDevices.map((device) => device.id),
        title: preview.title.trim(),
        content: preview.content.trim(),
        forceNotification: preview.forceNotification ?? false,
        link: preview.link,
        extra: preview.extra,
      });
      if (!run || typeof run.testId !== 'string' || !Array.isArray(run.devices)) {
        throw new Error('测试推送响应格式不正确');
      }
      setTestRun(run);
      setRunDevices([...selectedDevices]);
      setRecentRuns((current) => [run, ...current.filter((item) => item && item.testId !== run.testId)].slice(0, 50));
      setPreviewOpen(false);
      message.success('测试推送已提交，发送结果已更新');
    } catch (error) {
      message.error(getErrorMessage(error, '测试推送发送失败'));
    } finally {
      setSending(false);
    }
  }

  async function refreshTestStatus() {
    if (!testRun) return;
    setStatusLoading(true);
    try {
      const run = await pushTestApi.testStatus(testRun.testId);
      if (!run || typeof run.testId !== 'string' || !Array.isArray(run.devices)) {
        throw new Error('测试状态响应格式不正确');
      }
      setTestRun(run);
      setRecentRuns((current) => current.filter(Boolean).map((item) => item.testId === run.testId ? run : item));
      message.success('测试状态已刷新');
    } catch (error) {
      message.error(getErrorMessage(error, '测试状态查询失败'));
    } finally {
      setStatusLoading(false);
    }
  }

  function handleViewRun(run: PushTest.Run) {
    setTestRun(run);
    setRunDevices(devices.filter((device) => run.devices.some((result) => result.deviceId === device.id)));
  }

  const recentRunColumns: TableColumnsType<PushTest.Run> = [
    {
      title: '测试编号',
      dataIndex: 'testId',
      ellipsis: true,
      render: (value: string) => <Typography.Text copyable code>{value}</Typography.Text>,
    },
    { title: '发送时间', dataIndex: 'createdAt', width: 170, render: (value: number) => formatDate(value) },
    { title: '目标数', dataIndex: 'devices', width: 90, render: (value?: PushTest.DeviceResult[]) => `${value?.length ?? 0} 台` },
    {
      title: '结果概况',
      dataIndex: 'devices',
      render: (value?: PushTest.DeviceResult[]) => {
        const counts = (value ?? []).reduce<Record<string, number>>((result, device) => {
          result[device.status] = (result[device.status] ?? 0) + 1;
          return result;
        }, {});
        const summaries = [
          ['accepted', '已受理', 'blue'],
          ['ignored', '已忽略', 'default'],
          ['failed', '失败', 'error'],
          ['received', '已接收', 'success'],
          ['clicked', '已点击', 'success'],
          ['pending', '处理中', 'processing'],
        ] as const;
        const tags = summaries
          .filter(([status]) => counts[status])
          .map(([status, label, color]) => <Tag key={status} color={color}>{label} {counts[status]}</Tag>);
        return tags.length ? <Space wrap size={[0, 4]}>{tags}</Space> : '—';
      },
    },
    {
      title: '操作',
      dataIndex: 'testId',
      width: 40,
      render: (testId: string) => (
        <TableActionButton
          title="查看结果"
          onClick={() => {
            const run = recentRuns.find((item) => item?.testId === testId);
            if (run) handleViewRun(run);
          }}
        >
          结果
        </TableActionButton>
      ),
    },
  ];

  return (
    <div className={`fa-full-content-p12 ${styles.page}`}>
      <Alert
        type="info"
        showIcon
        className="fa-mb12"
        title={`仅向已登记的 UniPush 设备发送测试通知，每次最多 ${MAX_DEVICES} 台。推送服务受理后，请查看设备回执确认是否送达。`}
      />

      <Row gutter={[12, 12]} align="stretch">
        <Col xs={24} xl={15}>
          <Card size="small" className={styles.devices}
            title="目标设备"
            extra={
              <Space>
                <Switch
                  aria-label="切换多设备测试模式"
                  checked={multiDevice}
                  checkedChildren="多选"
                  unCheckedChildren="单选"
                  onChange={(checked) => {
                    setMultiDevice(checked);
                    if (!checked) setSelectedDevices((current) => current.slice(0, 1));
                  }}
                />
                <Tag color={selectedDevices.length ? 'blue' : 'default'}>
                  已选 {selectedDevices.length}/{multiDevice ? MAX_DEVICES : 1}
                </Tag>
              </Space>
            }
          >
            <Form<PushTest.DeviceQuery>
              className={styles.filters}
              form={filterForm}
              layout="vertical"
              initialValues={{ enabled: true }}
              onFinish={(values) => void loadDevices(1, pagination.pageSize, values)}
            >
              <Row gutter={8}>
                <Col xs={24} sm={12} xl={8}>
                  <Form.Item name="userId" label="用户 ID">
                    <Input allowClear placeholder="精确筛选用户 ID" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} xl={8}>
                  <Form.Item name="platform" label="平台">
                    <Input allowClear placeholder="如 android、ios" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} xl={8}>
                  <Form.Item name="appId" label="App ID">
                    <Input allowClear placeholder="UniPush App ID" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} xl={8}>
                  <Form.Item name="environment" label="环境">
                    <Input allowClear placeholder="如 test、production" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} xl={8}>
                  <Form.Item name="enabled" label="设备状态">
                    <Select
                      placeholder="全部状态"
                      allowClear
                      options={[
                        { label: '仅启用设备', value: true },
                        { label: '仅停用设备', value: false },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} xl={8}>
                  <Form.Item label=" ">
                    <Space>
                      <Button htmlType="submit" icon={<SearchOutlined />} loading={deviceLoading}>
                        查询
                      </Button>
                      <Button
                        onClick={() => {
                          filterForm.resetFields();
                          void loadDevices(1, pagination.pageSize, { enabled: true });
                        }}
                      >
                        重置
                      </Button>
                    </Space>
                  </Form.Item>
                </Col>
              </Row>
            </Form>

            <Table<PushTest.Device>
              rowKey="id"
              size="small"
              columns={deviceColumns}
              dataSource={devices}
              loading={deviceLoading}
              rowSelection={rowSelection}
              scroll={{ x: 900, y: 260 }}
              pagination={{
                size: 'small',
                current: pagination.current,
                pageSize: pagination.pageSize,
                total: pagination.total,
                showSizeChanger: true,
                pageSizeOptions: [10, 20, 50],
                showTotal: (total) => `共 ${total} 台`,
              }}
              onChange={(nextPagination) =>
                void loadDevices(nextPagination.current ?? 1, nextPagination.pageSize ?? DEFAULT_PAGE_SIZE)
              }
              locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无符合条件的推送设备" /> }}
            />

            <div className={styles.selection}>
              <span>已选设备</span>
              {selectedDevices.length ? (
                <Space wrap>
                  {selectedDevices.map((device) => (
                    <Tag
                      key={device.id}
                      closable
                      onClose={(event) => {
                        event.preventDefault();
                        setSelectedDevices((current) => current.filter((item) => item.id !== device.id));
                      }}
                    >
                      {device.name || device.username || device.userId} · {device.platform} · {device.environment}
                    </Tag>
                  ))}
                </Space>
              ) : (
                <Typography.Text type="secondary">请在上方列表中选择设备</Typography.Text>
              )}
            </div>
          </Card>
        </Col>

        <Col xs={24} xl={9}>
          <Card size="small" title="测试消息">
            <Form<PushTest.MessageForm>
              className={styles.message}
              form={messageForm}
              layout="vertical"
              initialValues={{ forceNotification: false }}
              onFinish={(values) => void handlePreview(values)}
            >
              <Form.Item
                name="title"
                label="标题"
                rules={[{ required: true, whitespace: true, message: '请输入推送标题' }, { max: 50, message: '标题不能超过 50 个字符' }]}
              >
                <Input maxLength={50} showCount placeholder="测试推送标题" />
              </Form.Item>
              <Form.Item
                name="content"
                label="内容"
                rules={[{ required: true, whitespace: true, message: '请输入推送内容' }, { max: 256, message: '内容不能超过 256 个字符' }]}
              >
                <Input.TextArea rows={3} maxLength={256} showCount placeholder="填写设备端要显示的通知内容" />
              </Form.Item>
              <Form.Item
                name="link"
                label="应用内链接"
                rules={[
                  { max: 1024, message: '应用内链接不能超过 1024 个字符' },
                  {
                    validator: async (_rule, value: string | undefined) => {
                      const link = value?.trim().toLowerCase() ?? '';
                      if (link.startsWith('//') || link.includes('://') || link.startsWith('javascript:') || link.startsWith('data:')) {
                        throw new Error('请填写应用内路由，不能填写外部 URL');
                      }
                    },
                  },
                ]}
                tooltip="支持 /features/fa-base-mobile/pages/main/index、/features/fa-base-mobile/pages/messages/index、/features/fa-demo-mobile/pages/diagnostics/push/index；留空时不跳转。"
              >
                <Input maxLength={1024} showCount placeholder="/features/fa-base-mobile/pages/messages/index" />
              </Form.Item>
              <Form.Item
                name="forceNotification"
                label="强制显示通知栏消息"
                layout="horizontal"
                colon={false}
                valuePropName="checked"
                tooltip="开启后，应用在线时也会自动创建通知栏消息；关闭时沿用 UniPush 默认行为。"
              >
                <Switch checkedChildren="开启" unCheckedChildren="关闭" />
              </Form.Item>
              <Form.Item
                name="extraJson"
                label="扩展 JSON（可选）"
                rules={[
                  {
                    validator: async (_rule, value: string | undefined) => {
                      try {
                        parseExtraJson(value);
                      } catch (error) {
                        throw new Error(getErrorMessage(error, '扩展 JSON 格式无效'));
                      }
                    },
                  },
                ]}
                tooltip="必须是 JSON 对象；type、testId、link、route 为系统保留字段。"
              >
                <Input.TextArea rows={3} className={styles.json} placeholder={'{\n  "source": "admin-test"\n}'} />
              </Form.Item>
              <div className={styles.actions}>
                <Typography.Text type="secondary">
                  {selectedDevices.length ? `将向 ${selectedDevices.length} 台设备发送，需再次确认` : '选择设备后可预览消息'}
                </Typography.Text>
                <Button
                  type="primary"
                  icon={<SendOutlined />}
                  disabled={selectedDevices.length === 0}
                  onClick={() => messageForm.submit()}
                >
                  预览并发送
                </Button>
              </div>
            </Form>
          </Card>
        </Col>

        {testRun && (
          <Col span={24}>
            <Card size="small"
              title="本次测试结果"
              extra={
                <Button icon={<ReloadOutlined />} loading={statusLoading} onClick={() => void refreshTestStatus()}>
                  刷新状态
                </Button>
              }
            >
              <Descriptions size="small" column={{ xs: 1, sm: 2, lg: 3 }} className="fa-mb12">
                <Descriptions.Item label="测试编号">
                  <Typography.Text copyable code>{testRun.testId}</Typography.Text>
                </Descriptions.Item>
                <Descriptions.Item label="创建时间">{formatDate(testRun.createdAt)}</Descriptions.Item>
                <Descriptions.Item label="记录保留">24 小时</Descriptions.Item>
              </Descriptions>
              <Alert
                className="fa-mb12"
                type="warning"
                showIcon
                title="服务受理不代表设备已收到通知。接收与点击回执每 5 秒自动刷新，也可手动刷新。"
              />
              <Table<PushTest.DeviceResult>
                rowKey="deviceId"
                size="small"
                columns={resultColumns}
                dataSource={testRun.devices}
                pagination={false}
                scroll={{ x: 800 }}
              />
            </Card>
          </Col>
        )}

        <Col span={24}>
          <Card size="small"
            title="近 24 小时测试记录"
            extra={
              <Button icon={<ReloadOutlined />} loading={recentLoading} onClick={() => void loadRecentRuns()}>
                刷新记录
              </Button>
            }
          >
            <Table<PushTest.Run>
              rowKey="testId"
              size="small"
              columns={recentRunColumns}
              dataSource={recentRuns.filter(Boolean)}
              loading={recentLoading}
              pagination={false}
              scroll={{ x: 850 }}
              locale={{ emptyText: '近 24 小时暂无测试记录' }}
            />
          </Card>
        </Col>
      </Row>

      <DragModal
        title="发送前确认"
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        onOk={() => void handleSend()}
        okText="确认发送"
        cancelText="返回修改"
        confirmLoading={sending}
        destroyOnHidden
      >
        {preview && (
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Alert
              type="warning"
              showIcon
              title={`即将向 ${selectedDevices.length} 台设备发送即时测试通知`}
              description="请确认目标设备和消息内容。发送后通知可能立即出现在用户设备上。"
            />
            <Descriptions bordered size="small" column={1}>
              <Descriptions.Item label="目标设备">
                <Space wrap>
                  {selectedDevices.map((device) => (
                    <Tag key={device.id}>
                      {device.name || device.username || device.userId} · {device.platform}
                    </Tag>
                  ))}
                </Space>
              </Descriptions.Item>
              <Descriptions.Item label="标题">{preview.title}</Descriptions.Item>
              <Descriptions.Item label="内容">{preview.content}</Descriptions.Item>
              <Descriptions.Item label="应用内链接">{preview.link || '—'}</Descriptions.Item>
              <Descriptions.Item label="强制显示通知栏消息">{preview.forceNotification ? '开启' : '关闭'}</Descriptions.Item>
              {preview.extra && (
                <Descriptions.Item label="扩展数据">
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                    {JSON.stringify(preview.extra, null, 2)}
                  </pre>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Space>
        )}
      </DragModal>
    </div>
  );
}
