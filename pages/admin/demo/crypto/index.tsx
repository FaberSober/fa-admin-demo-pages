import styles from './index.module.css';
import { useRef, useState } from 'react';
import type { PreparedCryptoRequest, FieldCryptoPreparation } from '@fa/core/crypto';
import { FaJsonView, useApiLoading } from '@fa/ui';
import { Alert, Button, Card, Flex, Input, Space, Tag, Tooltip, Typography } from 'antd';
import { isAxiosError } from 'axios';
import { cryptoDemoApi } from '@features/fa-admin-demo-pages/services';

export default function CryptoDemoPage() {
  const [text, setText] = useState('你好，FA Admin 🔐\n跨端加密测试');
  const [preparation, setPreparation] = useState<FieldCryptoPreparation>();
  const [envelope, setEnvelope] = useState<PreparedCryptoRequest>();
  const [result, setResult] = useState<{ ok: boolean; title: string; detail: string }>();
  const [encrypting, setEncrypting] = useState(false);
  const running = useRef(false);
  const requesting = useApiLoading([
    '/api/base/security/crypto/public-key', '/api/base/security/crypto/prepare', cryptoDemoApi.getUrl('roundtrip'),
  ]);
  const busy = requesting || encrypting;
  const bytes = new TextEncoder().encode(text).length;

  async function run(title: string, action: () => Promise<void>) {
    if (running.current) return;
    running.current = true;
    setResult(undefined);
    try {
      await action();
    } catch (error) {
      const detail = isAxiosError<{ message?: string }>(error) ? error.response?.data?.message ?? error.message
        : error instanceof Error ? error.message : '请求失败，请检查服务配置及权限';
      setResult({ ok: false, title: `${title}失败`, detail });
    } finally {
      running.current = false;
    }
  }

  function generate() {
    void run('生成密文', async () => {
      setEnvelope(undefined);
      setPreparation(undefined);
      setEncrypting(true);
      try {
        const encrypted = await cryptoDemoApi.prepare(text);
        setPreparation(encrypted.preparation);
        setEnvelope(encrypted);
        setResult({ ok: true, title: '密文已生成', detail: '' });
      } finally {
        setEncrypting(false);
      }
    });
  }

  function submit(tamper: boolean, replay = false) {
    if (!envelope) return;
    const title = tamper ? '篡改提交' : replay ? '原样重放' : '后台解密';
    void run(title, async () => {
      let payload = envelope;
      if (tamper) {
        const parts = String(envelope.body.text).split('.');
        parts[2] = (parts[2].startsWith('A') ? 'B' : 'A') + parts[2].slice(1);
        payload = { ...envelope, body: { ...envelope.body, text: parts.join('.') } };
      }
      const response = await cryptoDemoApi.roundtrip(payload);
      setResult({ ok: true, title: `${title}成功`, detail: response.data.text + `\nage=${response.data.age}（明文原样返回）` });
    });
  }

  const replayHint = preparation?.replayEnabled
    ? '重复提交或挑战过期时，后台应拒绝请求。'
    : '允许重放，后台仍会校验密文完整性。';

  return (
    <div className={`fa-full-content-p12 ${styles.page}`}>
      <Card
        size="small"
        title="加密解密测试"
        extra={
          <Tooltip title={preparation ? replayHint : '生成密文后读取后台配置'}>
            <Tag color={preparation ? (preparation.replayEnabled ? 'success' : 'warning') : 'default'}>
              防重放 · {preparation ? (preparation.replayEnabled ? '已开启' : '已关闭') : '未读取'}
            </Tag>
          </Tooltip>
        }
      >
        <Flex vertical gap={10}>
          <Flex align="center" justify="space-between" gap={8} wrap>
            <Space wrap>
              <label htmlFor="crypto-demo-text">测试文本</label>
              <Typography.Text type="secondary">请勿输入真实密码或敏感信息</Typography.Text>
            </Space>
            <Typography.Text type={bytes > 4096 ? 'danger' : 'secondary'}>UTF-8 · {bytes} / 4096 字节</Typography.Text>
          </Flex>
          <Input.TextArea
            id="crypto-demo-text"
            value={text}
            autoSize={{ minRows: 3, maxRows: 8 }}
            status={bytes > 4096 ? 'error' : undefined}
            disabled={busy}
            onChange={event => {
              setText(event.target.value);
              setEnvelope(undefined);
              setPreparation(undefined);
              setResult(undefined);
            }}
          />
          <Flex align="center" justify="space-between" gap={8} wrap>
            <Space wrap>
              <Button type="primary" loading={busy} disabled={bytes > 4096} onClick={generate}>生成新密文</Button>
              <Button disabled={busy || !envelope} onClick={() => submit(false)}>提交后台解密</Button>
            </Space>
            <Space wrap>
              <Button disabled={busy || !envelope} onClick={() => submit(false, true)}>原样重放</Button>
              <Button danger disabled={busy || !envelope} onClick={() => submit(true)}>篡改后提交</Button>
            </Space>
          </Flex>
          {preparation && (
            <Flex className={styles.meta} gap={16} wrap>
              <span>密钥标识 <Typography.Text code>{preparation.kid ?? '—'}</Typography.Text></span>
              {preparation.expiresAt && (
                <span>挑战到期时间 {new Date(Number(preparation.expiresAt)).toLocaleString()}</span>
              )}
            </Flex>
          )}
          {result && (
            <Alert
              showIcon
              type={result.ok ? 'success' : 'error'}
              title={result.title}
              description={result.detail ? <div className={styles.detail}>{result.detail}</div> : undefined}
            />
          )}
        </Flex>
      </Card>
      {envelope && (
        <div className={styles.payload}>
          <Card size="small" title="业务 JSON" extra={<Tag>age 保持明文</Tag>}>
            <FaJsonView data={envelope.body} defaultExpandDepth={1} />
          </Card>
          <Card size="small" title="请求头">
            <FaJsonView data={envelope.headers} defaultExpandDepth={1} />
          </Card>
        </div>
      )}
    </div>
  );
}
