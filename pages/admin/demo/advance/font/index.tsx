import { Card, Input, Space, Typography } from 'antd';
import { useState } from 'react';

const specimens = [
  {
    name: 'Inter',
    usage: '西文界面',
    fontFamily: 'Inter, sans-serif',
    text: 'Quick brown fox jumps over the lazy dog. 0123456789',
  },
  {
    name: 'Noto Sans SC',
    usage: '中文界面',
    fontFamily: '"Noto Sans SC", sans-serif',
    text: '用户管理 · 登录日志 · 系统设置',
  },
  {
    name: 'JetBrains Mono',
    usage: '代码与日志',
    fontFamily: 'var(--s-font-family-mono)',
    text: 'const count = 42; // 0 O 1 I l',
  },
];

const weights = [400, 600, 800];
const loginTimes = ['2026-12-10 14:41:30', '2026-12-10 11:27:30', '2026-12-09 08:08:58'];

export default function DemoFont() {
  const [previewText, setPreviewText] = useState('');

  return (
    <div className="fa-full-content-p12 fa-flex-column fa-gap12 fa-scroll">
      <Card size="small" title="字体示例">
        <Space orientation="vertical" style={{ width: '100%' }}>
          <label htmlFor="font-demo-preview">预览文本</label>
          <Input.TextArea
            id="font-demo-preview"
            rows={2}
            value={previewText}
            onChange={(event) => setPreviewText(event.target.value)}
            placeholder="输入文字同步预览，留空显示各字体的默认样例"
          />
        </Space>
      </Card>

      <div className="grid grid-cols-1 gap-[12px] min-[1200px]:grid-cols-3">
        {specimens.map(({ name, usage, fontFamily, text }) => (
          <Card size="small" key={name} title={name} extra={<Typography.Text type="secondary">{usage}</Typography.Text>}>
            <Space orientation="vertical" size={8} style={{ width: '100%' }}>
              {weights.map((fontWeight) => (
                <div key={fontWeight}>
                  <Typography.Text type="secondary">字重 {fontWeight}</Typography.Text>
                  <p style={{ fontFamily, fontWeight, fontSize: 22, margin: '4px 0 0', overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>
                    {previewText || text}
                  </p>
                </div>
              ))}
            </Space>
          </Card>
        ))}
      </div>

      <Card size="small" title="等宽数字 · 登录时间">
        <Space
          orientation="vertical"
          style={{
            fontFamily: 'var(--s-font-family-mono)',
            fontSize: 'var(--fa-font-size-sm)',
            fontVariantNumeric: 'tabular-nums',
            whiteSpace: 'nowrap',
          }}
        >
          {loginTimes.map((timestamp) => (
            <time key={timestamp} dateTime={timestamp.replace(' ', 'T')}>
              {timestamp}
            </time>
          ))}
        </Space>
      </Card>
    </div>
  );
}
