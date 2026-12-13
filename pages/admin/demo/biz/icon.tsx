import { useState } from 'react';
import { Card, Flex, Space, Typography } from 'antd';
import { FaIconDisplay, FaIconPicker, type FaIconValue } from '@features/fa-admin-pages/components/icons';
import { IconSelect } from "@/components";
import { Icon as MdiIcon } from '@iconify/react/offline';
import mdi from '@features/fa-admin-pages/components/icons/mdi-common.json';

/**
 * @author xu.pengfei
 * @date 2022/9/24 20:56
 */
export default function IconIndex() {
  const [value, setValue] = useState<string>();
  const [icon, setIcon] = useState<FaIconValue | null>({ type: 'builtin', value: 'mdi:rocket-launch', color: '#4096FF' });

  return (
    <div className="fa-full-content-p12" style={{ fontSize: '30px' }}>
      <Card title="本地 MDI 图标" className="fa-mb12">
        <p>可以自定义大小：</p>
        <Space>
          <MdiIcon icon={mdi["rocket-launch"]} fontSize="10px" />
          <MdiIcon icon={mdi["rocket-launch"]} fontSize="20px" />
          <MdiIcon icon={mdi["rocket-launch"]} fontSize="30px" />
        </Space>
        <p>可以自定义修改颜色：</p>
        <Space>
          <MdiIcon icon={mdi["rocket-launch"]} fontSize="30px" style={{ color: '#f50' }} />
          <MdiIcon icon={mdi["rocket-launch"]} fontSize="30px" style={{ color: 'rgb(45, 183, 245)' }} />
          <MdiIcon icon={mdi["rocket-launch"]} fontSize="30px" style={{ color: 'hsl(102, 53%, 61%)' }} />
          <MdiIcon icon={mdi["rocket-launch"]} fontSize="30px" style={{ color: 'hwb(205 6% 9%)' }} />
        </Space>
      </Card>

      <Card title="选择图标" className="fa-mb12">
        <div style={{ width: 300}}>
          <IconSelect value={value} onChange={setValue} />
        </div>

        <p>
          图标代码：<code>&lt;FaIconPro icon="{value}" /&gt;</code>
        </p>
      </Card>

      <Card title="通用图标选择器 · FaIconPicker" className="fa-mb12">
        <Flex vertical gap={12}>
          <Flex wrap align="center" gap={16}>
            <div style={{ width: 300, maxWidth: '100%' }}>
              <FaIconPicker value={icon} onChange={setIcon} />
            </div>
            {icon && [16, 24, 32].map(size => <FaIconDisplay key={size} value={icon} size={size} />)}
          </Flex>
          <Typography.Text type="secondary">支持内置图标、自定义 SVG 和图片。确认选择图片后会上传文件。</Typography.Text>
          <div style={{ maxHeight: 100, overflow: 'auto', overflowWrap: 'anywhere' }}>
            字段值 <code>{JSON.stringify(icon)}</code>
          </div>
          <div>
            <code>{'<FaIconPicker value={icon} onChange={setIcon} />'}</code>
            <br />
            <code>{'<FaIconDisplay value={icon} size={24} />'}</code>
          </div>
        </Flex>
      </Card>

      <Card title="UnoCSS图标" className="fa-mb12">
        <ol>
          <li>logo图标参考网站：<a href="https://icon-sets.iconify.design/logos/" target="_blank" rel="noopener">@iconify-json/logos</a></li>
          <li>icon使用插件：<a href="https://unocss.dev/presets/icons" target="_blank" rel="noopener"><code>@unocss/preset-icons</code></a></li>
        </ol>
        <Space>
          <div className="logo"/>
          <div className="i-logos-twitter w-6em h-6em transform transition-300 hover:rotate-x-50 hover:rotate-y-50 hover:rotate-z-30"/>
          <div className="i-logos-vitejs w-6em h-6em"/>
          <h1 className="mt-2em animate-bounce-alt animate-duration-2s">Hello Vite + React!</h1>
          <button
            className="bg-blue-400 hover:bg-blue-500 text-sm text-white font-mono font-light py-2 px-4 rounded border-2 border-blue-200 dark:bg-blue-500 dark:hover:bg-blue-600"
            type="button"
          >
            hello UnoCSS
          </button>
        </Space>
      </Card>
    </div>
  );
}
