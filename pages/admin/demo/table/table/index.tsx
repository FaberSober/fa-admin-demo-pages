import { useMemo } from 'react';
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Button, Form, Input, Space, Tag } from 'antd';
import { AuthDelBtn, BaseBizTable, BaseTableUtils, clearForm, type FaberTable, useDelete, useExport, useTableQueryParams } from '@fa/ui';
import { CompactSystemList, compactSystemColumns } from '@features/fa-admin-pages/components';
import { studentApi as api } from '@/services';
import type { Demo } from '@/types';
import StudentModal from './modal/StudentModal';

const serviceName = '学生表-表格查询示例';
const biz = 'demo_student';

/**
 * Demo-学生表表格查询
 */
export default function DemoTableSimpleTable() {
  const [form] = Form.useForm();

  const {queryParams, setFormValues, handleTableChange, setSceneId, setConditionList, fetchPageList, loading, list, dicts, paginationProps} =
    useTableQueryParams<Demo.Student>(api.page, {}, serviceName);

  const [handleDelete] = useDelete<number>(api.remove, fetchPageList, serviceName);
  const [exporting, fetchExportExcel] = useExport(api.exportExcel, queryParams);

  /** 生成表格字段List */
  const columns = useMemo(() => {
    const { sorter } = queryParams;
    return compactSystemColumns<Demo.Student>([
      BaseTableUtils.genIdColumn('ID', 'id', 70, sorter),
      BaseTableUtils.genSimpleSorterColumn('学生名', 'name', 110, sorter),
      BaseTableUtils.genSimpleSorterColumn('年龄', 'age', 60, sorter),
      BaseTableUtils.genEnumSorterColumn('性别', 'sex', 60, sorter, dicts),
      BaseTableUtils.genSimpleSorterColumn('邮箱', 'email', 150, sorter),
      BaseTableUtils.genDateSorterColumn('生日', 'birthday', 100, sorter),
      BaseTableUtils.genBoolSorterColumn('账户有效', 'valid', 100, sorter),
      {
        ...BaseTableUtils.genSimpleSorterColumn('标签', 'tags', undefined, sorter),
        render: (_, r) => {
          return (r.tags || []).map((t) => <Tag key={t.name}>{t.name}</Tag>);
        },
      },
      BaseTableUtils.genDictSorterColumn('字典值1', 'dict1', 100, sorter, dicts, 'base_dict_test_options'),
      BaseTableUtils.genDictSorterColumn('字典值2', 'dict2', 100, sorter, dicts, 'base_dict_test_link_options'),
      BaseTableUtils.genDictSorterColumn('字典值3', 'dict3', 100, sorter, dicts, 'base_dict_test_link_tree'),
      ...BaseTableUtils.genCtrColumns(sorter),
      ...BaseTableUtils.genUpdateColumns(sorter),
      {
        title: '操作',
        dataIndex: 'opr',
        render: (_, r) => (
          <Space size={4}>
            <StudentModal editBtn title={`编辑${serviceName}信息`} record={r} fetchFinish={fetchPageList} />
            <AuthDelBtn showIcon={false} handleDelete={() => handleDelete(r.id)} />
          </Space>
        ),
        width: 120,
        fixed: 'right',
        tcRequired: true,
        tcType: 'menu',
      },
    ] as FaberTable.ColumnsProp<Demo.Student>[], ['age', 'birthday']);
  }, [queryParams.sorter, dicts, fetchPageList, handleDelete]);

  return (
    <CompactSystemList
      title={serviceName}
      query={
        <Form form={form} layout="inline" colon={false} className="fa-system-list-query" onFinish={setFormValues}>
          <Form.Item name="name" label="姓名">
            <Input placeholder="请输入姓名" allowClear />
          </Form.Item>
          <Space>
            <Button type="primary" htmlType="submit" loading={loading} icon={<SearchOutlined />}>查询</Button>
            <Button onClick={() => clearForm(form)}>重置</Button>
          </Space>
        </Form>
      }
    >
      <BaseBizTable
        className="fa-system-list-table"
        columnConfigInToolbar
        topBtns={
          <Space className="fa-system-list-top-actions" wrap>
            <StudentModal addBtn title={`新增${serviceName}信息`} fetchFinish={fetchPageList} />
            <Button loading={exporting} icon={<DownloadOutlined />} onClick={fetchExportExcel}>导出</Button>
          </Space>
        }
        rowKey="id"
        biz={biz}
        columns={columns}
        pagination={{ ...paginationProps, size: 'small' }}
        loading={loading}
        dataSource={list}
        onChange={handleTableChange}
        refreshList={() => fetchPageList()}
        batchDelete={(ids) => api.removeBatchByIds(ids)}
        onSceneChange={(v) => setSceneId(v)}
        onConditionChange={(cL) => setConditionList(cL)}
        // expandable={{
        //   expandedRowRender: (record: Demo.Student) => (
        //     <p style={{ margin: 0 }}>
        //       info1: {record.info.info1}, info2: {record.info.info2}
        //     </p>
        //   ),
        //   rowExpandable: (record: Demo.Student) => !isNil(record.info),
        // }}
        // rowClickSelected
        // rowClickSingleSelected={false}
      />
    </CompactSystemList>
  );
}
