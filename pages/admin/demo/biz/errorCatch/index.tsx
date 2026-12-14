import { Alert, Button, Card, Flex } from 'antd';
import { useState } from 'react';

/**
 * @author xu.pengfei
 * @date 2025/2/28 19:35
 */
export default function ErrorCatchDemo() {
  const [error, setError] = useState<Error>();

  function triggerError() {
    const exception = new Error('This is your first error!');
    // 保留全局异常监听链路，同时在示例页展示本次触发的错误。
    setError(exception);
    throw exception;
  }

  return (
    <div className="fa-full-content-p12">
      <Card size="small" title="主动触发异常" className="fa-mb12">
        <Flex vertical gap={8}>
          <Flex gap={8}>
            <Button onClick={triggerError} disabled={!!error}>Break the world</Button>
            {error && <Button onClick={() => setError(undefined)}>重置</Button>}
          </Flex>
          {error && <Alert type="error" showIcon title="已触发测试异常" description={error.toString()} />}
        </Flex>
      </Card>
    </div>
  );
}
