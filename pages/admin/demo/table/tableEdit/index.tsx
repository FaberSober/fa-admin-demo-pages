import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Button, Input, InputNumber, message, Select, Table, type TableColumnsType } from 'antd';
import type { Demo } from '@features/fa-admin-demo-pages/types';
import { studentApi } from '@features/fa-admin-demo-pages/services';

type Field = 'name' | 'age' | 'sex' | 'email';
const sexOptions = [
  { value: '0', label: '女' },
  { value: '1', label: '男' },
  { value: '2', label: '保密' },
];

interface CellProps {
  record: Demo.Student;
  field: Field;
  onSaved: (id: number, field: Field, value: string) => void;
}

function EditableCell({ record, field, onSaved }: CellProps) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const active = useRef(false);
  const value = String(record[field] ?? '');
  const draft = useRef(value);

  async function save(next = draft.current.trim()) {
    if (!active.current) return;
    active.current = false;
    setEditing(false);
    if (next === value) return;
    if (!next && field !== 'email') {
      message.warning('姓名、年龄和性别不能为空');
      return;
    }
    setSaving(true);
    try {
      const result = await studentApi.update(record.id, { [field]: next });
      if (result.status !== 200) {
        message.error(result.message || '保存失败');
        return;
      }
      onSaved(record.id, field, next);
    } catch {
      message.error('保存失败，已保留原值');
    } finally {
      setSaving(false);
    }
  }

  function cancel() {
    active.current = false;
    setEditing(false);
  }

  if (!editing) {
    const label = field === 'sex' ? sexOptions.find(option => option.value === value)?.label : value;
    return (
      <Button
        type="text"
        block
        loading={saving}
        style={{ justifyContent: 'flex-start' }}
        onClick={() => {
          draft.current = value;
          active.current = true;
          setEditing(true);
        }}
      >
        {label || value || '—'}
      </Button>
    );
  }

  if (field === 'sex') {
    return (
      <Select
        autoFocus
        defaultOpen
        style={{ width: '100%' }}
        options={sexOptions}
        value={value}
        onChange={next => void save(next)}
        onBlur={cancel}
      />
    );
  }

  const props = {
    autoFocus: true,
    onBlur: () => void save(),
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Escape') cancel();
      if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.currentTarget.blur();
    },
  };
  return field === 'age' ? (
    <InputNumber
      {...props}
      min={0}
      precision={0}
      style={{ width: '100%' }}
      defaultValue={value ? Number(value) : undefined}
      onChange={next => { draft.current = String(next ?? ''); }}
    />
  ) : (
    <Input {...props} defaultValue={value} onChange={event => { draft.current = event.target.value; }} />
  );
}

export default function DemoTableTableEdit() {
  const [students, setStudents] = useState<Demo.Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    studentApi.list({ sorter: 'id ASC' })
      .then(result => setStudents(result.data))
      .catch(() => message.error('学生列表加载失败'))
      .finally(() => setLoading(false));
  }, []);

  function onSaved(id: number, field: Field, value: string) {
    setStudents(rows => rows.map(row => row.id === id ? { ...row, [field]: value } : row));
  }

  function column(title: string, field: Field): TableColumnsType<Demo.Student>[number] {
    return {
      title,
      dataIndex: field,
      sorter: (a, b) => field === 'age'
        ? Number(a.age) - Number(b.age)
        : String(a[field] ?? '').localeCompare(String(b[field] ?? ''), 'zh-CN'),
      render: (_, record) => <EditableCell record={record} field={field} onSaved={onSaved} />,
    };
  }

  return (
    <div className="fa-content fa-p12 fa-scroll-auto-y">
      <Table<Demo.Student>
        rowKey="id"
        size="small"
        loading={loading}
        dataSource={students}
        pagination={false}
        scroll={{ x: 760 }}
        columns={[
          { title: '序号', dataIndex: 'id', width: 90, sorter: (a, b) => a.id - b.id },
          column('姓名', 'name'),
          column('年龄', 'age'),
          column('性别', 'sex'),
          column('邮箱', 'email'),
        ]}
      />
    </div>
  );
}
