import React from 'react';
import { Button, Card, Form, Input, Modal } from 'antd';
import { BaseTiptap } from '@fa/ui';
import styles from './tinymce.module.css';

/**
 * 富文本编辑器示例
 * @author xu.pengfei
 * @date 2022/10/12
 */
export default function EditorDemo() {
  const [form] = Form.useForm();

  function handleFinish(fieldValues: any) {
    Modal.confirm({
      title: `标题：${fieldValues.title}`,
      content: (
        <div>
          <div>内容：</div>
          <div dangerouslySetInnerHTML={{ __html: fieldValues.content }} />
        </div>
      ),
    });
  }

  return (
    <div className="fa-full-content-p12">
      <Card size="small" title="完整模式（含斜杠命令与字数统计）" className="fa-mb12">
        <BaseTiptap className={styles.fullEditor} style={{ width: 800, height: 320, border: '1px solid var(--fa-border-color)', borderRadius: 6, overflow: 'hidden' }} />
      </Card>

      <Card size="small" title="精简模式（适用于表单与弹窗）" className="fa-mb12">
        <BaseTiptap mode="simple" style={{ width: 800, height: 260 }} />
      </Card>

      <Card size="small" title="在 Form 表单中使用" className="fa-mb12">
        <Form form={form} onFinish={handleFinish}>
          <Form.Item name="title" label="文章标题">
            <Input placeholder="请输入文章标题" />
          </Form.Item>
          <Form.Item name="content" label="文章内容">
            <BaseTiptap mode="simple" style={{ width: 800, height: 280 }} />
          </Form.Item>
          <Button onClick={() => form.submit()} type="primary">
            提交
          </Button>
        </Form>
      </Card>
    </div>
  );
}
