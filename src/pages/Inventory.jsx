import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, InputNumber, message, Select, Space, Popconfirm, Input } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { skuAPI, productAPI } from '../services/api';

const Inventory = () => {
  const [data, setData] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [form] = Form.useForm();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [submitting, setSubmitting] = useState(false);

  // 获取 SKU 列表
  const fetchSKUs = async () => {
    setLoading(true);
    try {
      const response = await skuAPI.getAll();
      setData(response.data);
      setPagination(prev => ({ ...prev, total: response.data.length }));
    } catch (error) {
      console.error('获取库存列表失败:', error);
      message.error('获取库存列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取商品列表（用于下拉选择）
  const fetchProducts = async () => {
    try {
      const response = await productAPI.getAll();
      setProducts(response.data);
    } catch (error) {
      console.error('获取商品列表失败:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchSKUs();
  }, []);

  // 刷新列表
  const reload = () => {
    fetchSKUs();
  };

  // 打开编辑弹框
  const openModal = (row) => {
    setEditingRow(row);
    form.setFieldsValue({
      productId: row.productId,
      skuName: row.skuName,
      inventory: row.inventory,
      unit: row.unit,
      status: row.status,
    });
    setModalVisible(true);
  };

  // 打开新增弹框
  const openAddModal = () => {
    setEditingRow(null);
    form.resetFields();
    form.setFieldsValue({ unit: '件', status: '在售' });
    setModalVisible(true);
  };

  // 提交表单
  const handleSave = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      
      const product = products.find(p => p.id === values.productId);
      const formData = {
        productId: values.productId,
        productName: product?.name || '',
        skuName: values.skuName,
        inventory: values.inventory,
        unit: values.unit || '件',
        status: values.inventory === 0 ? '售罄' : '在售',
      };

      if (editingRow) {
        await skuAPI.update(editingRow.id, formData);
        message.success('库存更新成功');
      } else {
        await skuAPI.create(formData);
        message.success('添加 SKU 成功');
      }
      
      setModalVisible(false);
      reload();
    } catch (error) {
      console.error('操作失败:', error);
      message.error('操作失败');
    } finally {
      setSubmitting(false);
    }
  };

  // 删除 SKU
  const handleDelete = async (id) => {
    try {
      await skuAPI.delete(id);
      message.success('删除成功');
      reload();
    } catch (error) {
      console.error('删除失败:', error);
      message.error('删除失败');
    }
  };

  // 获取库存状态
  const getStatusInfo = (inventory) => {
    if (inventory === 0) return { color: '#d9d9d9', text: '售罄' };
    if (inventory < 10) return { color: '#ff4d4f', text: '⚠️ 低库存' };
    return { color: '#52c41a', text: '正常' };
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
    },
    {
      title: '商品名称',
      dataIndex: 'productName',
      key: 'productName',
    },
    {
      title: '规格',
      dataIndex: 'skuName',
      key: 'skuName',
    },
    {
      title: '库存',
      dataIndex: 'inventory',
      key: 'inventory',
      render: (inventory) => {
        const info = getStatusInfo(inventory);
        return (
          <span style={{ color: info.color, fontWeight: 'bold' }}>
            {inventory} 件
          </span>
        );
      },
    },
    {
      title: '状态',
      key: 'status',
      render: (_, record) => {
        const info = getStatusInfo(record.inventory);
        return <span style={{ color: info.color }}>{info.text}</span>;
      },
    },
    {
      title: '单位',
      dataIndex: 'unit',
      key: 'unit',
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openModal(record)}>
            编辑
          </Button>
          <Popconfirm
            title="确定要删除此 SKU 吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // 低库存预警
  const lowStockItems = data.filter(item => item.inventory < 10 && item.inventory > 0);

  return (
    <div style={{ padding: '24px' }}>
      {/* 库存预警 */}
      {lowStockItems.length > 0 && (
        <div style={{ 
          marginBottom: 16, 
          padding: 16, 
          background: '#fff1f0', 
          border: '1px solid #ffa39e', 
          borderRadius: 8 
        }}>
          <h4 style={{ color: '#cf1322' }}>⚠️ 库存预警（库存 &lt; 10）</h4>
          {lowStockItems.map(item => (
            <span key={item.id} style={{ marginRight: 16 }}>
              <span style={{ color: '#ff4d4f' }}>{item.productName}({item.skuName}): {item.inventory}件</span>
            </span>
          ))}
        </div>
      )}

      <div style={{ marginBottom: '16px' }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openAddModal}>
          添加 SKU
        </Button>
        <Button style={{ marginLeft: 8 }} onClick={reload}>
          刷新
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={{
          ...pagination,
          showTotal: (total) => `共 ${total} 条`,
        }}
        onChange={(pagination) => setPagination(pagination)}
        bordered
      />

      {/* 编辑/添加 SKU 的 Modal */}
      <Modal
        title={editingRow ? '编辑 SKU 库存' : '添加 SKU'}
        open={modalVisible}
        onOk={handleSave}
        onCancel={() => setModalVisible(false)}
        confirmLoading={submitting}
        okText="提交"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="所属商品"
            name="productId"
            rules={[{ required: true, message: '请选择商品' }]}
          >
            <Select placeholder="请选择商品">
              {products.map(product => (
                <Select.Option key={product.id} value={product.id}>
                  {product.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="规格名称"
            name="skuName"
            rules={[{ required: true, message: '请输入规格名称' }]}
          >
            <Input placeholder="请输入规格名称，如：红色、大号" />
          </Form.Item>

          <Form.Item
            label="库存数量"
            name="inventory"
            rules={[{ required: true, message: '请输入库存数量' }]}
          >
            <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入库存数量" />
          </Form.Item>

          <Form.Item
            label="单位"
            name="unit"
            rules={[{ required: true, message: '请输入单位' }]}
          >
            <Input placeholder="请输入单位，如：件、套" />
          </Form.Item>

          <Form.Item label="状态" name="status">
            <Select>
              <Select.Option value="在售">在售</Select.Option>
              <Select.Option value="售罄">售罄</Select.Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Inventory;