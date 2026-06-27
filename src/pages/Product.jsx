import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Space,
  Input,
  Select,
  Modal,
  Form,
  message,
  Popconfirm,
  Tag,
  Switch,
  Upload,
  Image,
  InputNumber
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { productAPI, categoryAPI, skuAPI } from '../services/api';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

const ProductPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  // 获取商品列表
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await productAPI.getAll();
      let data = response.data;
      
      if (searchText) {
        data = data.filter(item => item.name.includes(searchText));
      }
      if (statusFilter !== '') {
        data = data.filter(item => item.status === parseInt(statusFilter));
      }
      
      setProducts(data);
      setPagination(prev => ({ ...prev, total: data.length }));
    } catch (error) {
      console.error('获取商品列表失败:', error);
      message.error('获取商品列表失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取分类列表
  const fetchCategories = async () => {
    try {
      const response = await categoryAPI.getAll();
      setCategories(response.data.filter(item => item.status === 1));
    } catch (error) {
      console.error('获取分类列表失败:', error);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [searchText, statusFilter]);

  const handleAdd = () => {
    setEditingProduct(null);
    form.resetFields();
    form.setFieldsValue({ status: 1 });
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingProduct(record);
    form.setFieldsValue({
      name: record.name,
      categoryId: record.categoryId,
      inheritor: record.inheritor,
      price: record.price,
      inventory: record.inventory,
      status: record.status,
      description: record.description,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    try {
      await productAPI.delete(id);
      // 删除关联的SKU
      const skuResponse = await skuAPI.getByProductId(id);
      for (const sku of skuResponse.data) {
        await skuAPI.delete(sku.id);
      }
      message.success('删除成功');
      fetchProducts();
    } catch (error) {
      console.error('删除失败:', error);
      message.error('删除失败');
    }
  };

  const handleStatusToggle = async (record) => {
    try {
      const newStatus = record.status === 1 ? 0 : 1;
      await productAPI.update(record.id, { ...record, status: newStatus });
      message.success(`${newStatus === 1 ? '上架' : '下架'}成功`);
      fetchProducts();
    } catch (error) {
      console.error('操作失败:', error);
      message.error('操作失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      
      const category = categories.find(c => c.id === values.categoryId);
      const formData = {
        name: values.name,
        category: category?.name || '',
        categoryId: values.categoryId,
        inheritor: values.inheritor,
        price: values.price,
        inventory: values.inventory || 0,
        status: values.status,
        description: values.description || '',
        images: values.images || [],
        created_at: editingProduct ? editingProduct.created_at : new Date().toISOString(),
      };

      if (editingProduct) {
        await productAPI.update(editingProduct.id, formData);
        message.success('更新成功');
      } else {
        const response = await productAPI.create(formData);
        // 自动创建默认SKU
        await skuAPI.create({
          productId: response.data.id,
          productName: response.data.name,
          skuName: '默认规格',
          inventory: response.data.inventory || 0,
          unit: '件',
          status: response.data.status === 1 ? '在售' : '售罄',
        });
        message.success('创建成功');
      }
      
      setModalVisible(false);
      fetchProducts();
    } catch (error) {
      console.error('提交失败:', error);
      message.error('提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80,
    },
    {
      title: '商品名称',
      dataIndex: 'name',
      render: (text, record) => (
        <Space>
          {record.images && record.images.length > 0 && (
            <Image src={record.images[0]} width={40} height={40} style={{ objectFit: 'cover' }} />
          )}
          {text}
        </Space>
      )
    },
    {
      title: '分类',
      dataIndex: 'category',
    },
    {
      title: '传承人',
      dataIndex: 'inheritor',
    },
    {
      title: '价格',
      dataIndex: 'price',
      render: (text) => `¥${text}`,
    },
    {
      title: '库存',
      dataIndex: 'inventory',
      render: (text) => (
        <Tag color={text === 0 ? 'red' : text < 10 ? 'orange' : 'green'}>
          {text === 0 ? '售罄' : `${text}件`}
        </Tag>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      render: (text) => (
        <Tag color={text === 1 ? 'green' : 'red'}>
          {text === 1 ? '在售' : '下架'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            编辑
          </Button>
          <Button
            type="link"
            size="small"
            onClick={() => handleStatusToggle(record)}
          >
            {record.status === 1 ? '下架' : '上架'}
          </Button>
          <Popconfirm
            title="确定要删除此商品吗？"
            onConfirm={() => handleDelete(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" size="small" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <Space>
          <Input
            placeholder="搜索商品名称"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 200 }}
            allowClear
          />
          <Select
            placeholder="筛选状态"
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 120 }}
            allowClear
          >
            <Option value="1">在售</Option>
            <Option value="0">下架</Option>
          </Select>
        </Space>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          新增商品
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={products}
        rowKey="id"
        loading={loading}
        pagination={{
          ...pagination,
          showTotal: (total) => `共 ${total} 条`,
        }}
        onChange={(pagination) => setPagination(pagination)}
        bordered
      />

      <Modal
        title={editingProduct ? '编辑商品' : '新增商品'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={700}
        confirmLoading={submitting}
        okText="提交"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="商品名称"
            rules={[{ required: true, message: '请输入商品名称' }]}
          >
            <Input placeholder="请输入商品名称" />
          </Form.Item>

          <Form.Item
            name="categoryId"
            label="非遗类别"
            rules={[{ required: true, message: '请选择非遗类别' }]}
          >
            <Select placeholder="请选择非遗类别">
              {categories.map(cat => (
                <Option key={cat.id} value={cat.id}>{cat.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            name="inheritor"
            label="传承人"
            rules={[{ required: true, message: '请输入传承人姓名' }]}
          >
            <Input placeholder="请输入传承人姓名" />
          </Form.Item>

          <Form.Item
            name="price"
            label="价格"
            rules={[{ required: true, message: '请输入价格' }]}
          >
            <InputNumber min={0} step={0.01} style={{ width: '100%' }} placeholder="请输入价格" prefix="¥" />
          </Form.Item>

          <Form.Item
            name="inventory"
            label="库存"
          >
            <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入库存数量" />
          </Form.Item>

          <Form.Item name="status" label="状态" rules={[{ required: true }]}>
            <Select>
              <Option value={1}>在售</Option>
              <Option value={0}>下架</Option>
            </Select>
          </Form.Item>

          <Form.Item name="description" label="商品描述">
            <TextArea rows={3} placeholder="请输入商品描述（含工艺介绍、传承人信息）" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProductPage;