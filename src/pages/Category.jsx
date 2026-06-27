import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, Form, Input, Switch, message, Popconfirm, Select } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, UpOutlined, DownOutlined } from '@ant-design/icons';
import { categoryAPI } from '../services/api';
import dayjs from 'dayjs';

const CategoryPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [editingCategory, setEditingCategory] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // 查询分类列表
  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await categoryAPI.getAll();
      let data = response.data;
      
      // 本地过滤
      if (searchText) {
        data = data.filter(item => item.name.includes(searchText));
      }
      if (statusFilter !== '') {
        data = data.filter(item => item.status === parseInt(statusFilter));
      }
      
      // 按sort排序
      data.sort((a, b) => a.sort - b.sort);
      
      setCategories(data);
      setPagination(prev => ({ ...prev, total: data.length }));
    } catch (error) {
      console.error('获取分类数据失败:', error);
      message.error('获取分类数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [searchText, statusFilter]);

  const handleTableChange = (pagination) => {
    setPagination(pagination);
  };

  const showModal = () => {
    setEditingCategory(null);
    form.resetFields();
    form.setFieldsValue({ status: true });
    setIsModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingCategory(record);
    form.setFieldsValue({
      ...record,
      status: record.status === 1,
    });
    setIsModalVisible(true);
  };

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      
      const formData = {
        name: values.name,
        status: values.status ? 1 : 0,
        sort: editingCategory ? editingCategory.sort : categories.length + 1,
        created_at: editingCategory ? editingCategory.created_at : new Date().toISOString(),
      };

      if (editingCategory) {
        await categoryAPI.update(editingCategory.id, formData);
        message.success('更新分类成功');
      } else {
        await categoryAPI.create(formData);
        message.success('添加分类成功');
      }
      
      setIsModalVisible(false);
      fetchCategories();
    } catch (error) {
      console.error('操作失败:', error);
      message.error(error.response?.data?.message || '操作失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await categoryAPI.delete(id);
      message.success('删除分类成功');
      fetchCategories();
    } catch (error) {
      console.error('删除分类失败:', error);
      message.error('删除分类失败');
    }
  };

  const handleSortUp = async (record) => {
    try {
      const index = categories.findIndex(item => item.id === record.id);
      if (index <= 0) return;
      
      const prevItem = categories[index - 1];
      await categoryAPI.update(record.id, { ...record, sort: prevItem.sort });
      await categoryAPI.update(prevItem.id, { ...prevItem, sort: record.sort });
      
      message.success('上移成功');
      fetchCategories();
    } catch (error) {
      console.error('上移失败:', error);
      message.error('上移失败');
    }
  };

  const handleSortDown = async (record) => {
    try {
      const index = categories.findIndex(item => item.id === record.id);
      if (index >= categories.length - 1) return;
      
      const nextItem = categories[index + 1];
      await categoryAPI.update(record.id, { ...record, sort: nextItem.sort });
      await categoryAPI.update(nextItem.id, { ...nextItem, sort: record.sort });
      
      message.success('下移成功');
      fetchCategories();
    } catch (error) {
      console.error('下移失败:', error);
      message.error('下移失败');
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '分类名称',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '状态',
      key: 'status',
      dataIndex: 'status',
      render: (status) => (
        <span style={{ color: status === 1 ? '#52c41a' : '#ff4d4f' }}>
          {status === 1 ? '在售' : '下架'}
        </span>
      ),
    },
    {
      title: '排序',
      key: 'sort',
      dataIndex: 'sort',
      render: (sort, record) => (
        <Space>
          <Button
            size="small"
            onClick={() => handleSortUp(record)}
            disabled={sort === 1}
            icon={<UpOutlined />}
          />
          <Button
            size="small"
            onClick={() => handleSortDown(record)}
            disabled={sort === categories.length}
            icon={<DownOutlined />}
          />
        </Space>
      ),
    },
    {
      title: '创建时间',
      key: 'created_at',
      render: (text, record) => dayjs(record.created_at).format('YYYY-MM-DD HH:mm:ss'),
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button type="link" size="small" onClick={() => handleEdit(record)} icon={<EditOutlined />}>
            编辑
          </Button>
          <Popconfirm
            title="确定要删除吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <Space>
          <Input
            placeholder="搜索分类名称"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: '200px' }}
            allowClear
          />
          <Select 
            value={statusFilter} 
            onChange={setStatusFilter} 
            placeholder="状态" 
            style={{ width: '120px' }} 
            allowClear
          >
            <Select.Option value="1">在售</Select.Option>
            <Select.Option value="0">下架</Select.Option>
          </Select>
          <Button onClick={fetchCategories}>刷新</Button>
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={showModal}>
          添加分类
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={categories}
        loading={loading}
        pagination={{
          ...pagination,
          showTotal: (total) => `共 ${total} 条`,
        }}
        onChange={handleTableChange}
        bordered
      />

      <Modal 
        title={editingCategory ? '编辑分类' : '添加分类'} 
        open={isModalVisible} 
        onOk={handleOk}
        onCancel={() => setIsModalVisible(false)}
        confirmLoading={submitting}
        okText="提交"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item 
            label="分类名称" 
            name="name" 
            rules={[
              { required: true, message: '请输入分类名称' },
              { max: 20, message: '分类名称不能超过20个字符' }
            ]}
          >
            <Input placeholder="请输入分类名称" />
          </Form.Item>
          <Form.Item label="状态" name="status" valuePropName="checked">
            <Switch checkedChildren="在售" unCheckedChildren="下架" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CategoryPage;