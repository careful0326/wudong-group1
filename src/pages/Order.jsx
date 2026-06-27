import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm, Descriptions } from 'antd';
import dayjs from 'dayjs';
import { 
  ShoppingOutlined, 
  TruckOutlined, 
  DollarOutlined, 
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  SendOutlined,
  EditOutlined
} from '@ant-design/icons';
import { orderAPI, productAPI } from '../services/api';

const OrderPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [logisticsModalVisible, setLogisticsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  // 获取订单列表
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await orderAPI.getAll();
      let data = response.data;
      
      // 状态筛选
      if (statusFilter) {
        data = data.filter(item => item.status === statusFilter);
      }
      
      // 按创建时间排序（最新的在前）
      data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      
      setOrders(data);
      setPagination(prev => ({ ...prev, total: data.length }));
    } catch (error) {
      console.error('获取订单列表失败:', error);
      message.error('获取订单列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  // 打开订单详情弹窗
  const viewOrder = (order) => {
    setSelectedOrder(order);
    setModalVisible(true);
  };

  // 打开物流修改弹窗
  const openLogisticsModal = (order) => {
    setSelectedOrder(order);
    form.setFieldsValue({ logistics: order.logistics || '' });
    setLogisticsModalVisible(true);
  };

  // 修改物流信息
  const handleUpdateLogistics = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      
      await orderAPI.update(selectedOrder.id, {
        ...selectedOrder,
        logistics: values.logistics,
        updated_at: new Date().toISOString(),
      });
      
      message.success('物流信息已更新');
      setLogisticsModalVisible(false);
      fetchOrders();
    } catch (error) {
      console.error('更新物流失败:', error);
      message.error('更新物流失败');
    } finally {
      setSubmitting(false);
    }
  };

  // 更新订单状态
  const handleStatusChange = async (order, newStatus) => {
    try {
      await orderAPI.update(order.id, {
        ...order,
        status: newStatus,
        updated_at: new Date().toISOString(),
      });
      
      message.success(`状态已更新为：${getStatusText(newStatus)}`);
      fetchOrders();
    } catch (error) {
      console.error('更新状态失败:', error);
      message.error('更新状态失败');
    }
  };

  // 发货操作
  const handleShip = async (order) => {
    try {
      // 检查是否有物流信息
      if (!order.logistics || order.logistics === '暂无') {
        message.warning('请先填写物流信息');
        openLogisticsModal(order);
        return;
      }
      
      await orderAPI.update(order.id, {
        ...order,
        status: '已发货',
        shipTime: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      
      message.success('发货成功');
      fetchOrders();
    } catch (error) {
      console.error('发货失败:', error);
      message.error('发货失败');
    }
  };

  // 退款审核
  const handleRefund = async (order) => {
    try {
      await orderAPI.update(order.id, {
        ...order,
        status: '退款中',
        refundTime: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      
      message.success('退款审核通过');
      fetchOrders();
    } catch (error) {
      console.error('退款审核失败:', error);
      message.error('退款审核失败');
    }
  };

  // 获取状态文本
  const getStatusText = (status) => {
    const statusMap = {
      '待付款': '待付款',
      '待发货': '待发货',
      '已发货': '已发货',
      '已完成': '已完成',
      '退款中': '退款中',
      '已退款': '已退款',
      '已取消': '已取消',
    };
    return statusMap[status] || status;
  };

  // 获取状态颜色
  const getStatusColor = (status) => {
    const colorMap = {
      '待付款': 'gold',
      '待发货': 'blue',
      '已发货': 'cyan',
      '已完成': 'green',
      '退款中': 'orange',
      '已退款': 'purple',
      '已取消': 'red',
    };
    return colorMap[status] || 'default';
  };

  const columns = [
    {
      title: '订单ID',
      dataIndex: 'id',
      key: 'id',
      width: 180,
      render: (id) => <span style={{ fontWeight: 'bold' }}>{id}</span>,
    },
    {
      title: '用户',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '商品',
      dataIndex: 'productNames',
      key: 'productNames',
      render: (names) => {
        if (!names) return '-';
        const list = names.split(',').slice(0, 2);
        return list.join(', ') + (names.split(',').length > 2 ? '...' : '');
      },
    },
    {
      title: '金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      render: (amount) => <span style={{ fontWeight: 'bold', color: '#cf1322' }}>¥{amount?.toFixed(2) || '0.00'}</span>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag color={getStatusColor(status)}>
          {getStatusText(status)}
        </Tag>
      ),
    },
    {
      title: '物流',
      dataIndex: 'logistics',
      key: 'logistics',
      render: (text) => text || <span style={{ color: '#bfbfbf' }}>暂无</span>,
    },
    {
      title: '创建时间',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (time) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'action',
      width: 300,
      render: (_, record) => (
        <Space size="small" wrap>
          <Button 
            type="link" 
            size="small" 
            icon={<EyeOutlined />} 
            onClick={() => viewOrder(record)}
          >
            详情
          </Button>
          
          {record.status === '待付款' && (
            <Button 
              type="link" 
              size="small" 
              onClick={() => handleStatusChange(record, '已取消')}
            >
              取消
            </Button>
          )}
          
          {record.status === '待发货' && (
            <>
              <Button 
                type="link" 
                size="small" 
                icon={<SendOutlined />}
                onClick={() => handleShip(record)}
              >
                发货
              </Button>
              <Button 
                type="link" 
                size="small" 
                icon={<EditOutlined />}
                onClick={() => openLogisticsModal(record)}
              >
                物流
              </Button>
            </>
          )}
          
          {record.status === '已发货' && (
            <Button 
              type="link" 
              size="small" 
              icon={<CheckCircleOutlined />}
              onClick={() => handleStatusChange(record, '已完成')}
            >
              完成
            </Button>
          )}
          
          {(record.status === '待发货' || record.status === '已发货') && (
            <Button 
              type="link" 
              size="small" 
              danger
              icon={<DollarOutlined />}
              onClick={() => handleRefund(record)}
            >
              退款
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <Space>
          <Select
            placeholder="筛选状态"
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 150 }}
            allowClear
          >
            <Select.Option value="待付款">待付款</Select.Option>
            <Select.Option value="待发货">待发货</Select.Option>
            <Select.Option value="已发货">已发货</Select.Option>
            <Select.Option value="已完成">已完成</Select.Option>
            <Select.Option value="退款中">退款中</Select.Option>
            <Select.Option value="已退款">已退款</Select.Option>
            <Select.Option value="已取消">已取消</Select.Option>
          </Select>
        </Space>
        <Button type="primary" icon={<ShoppingOutlined />} onClick={fetchOrders}>
          刷新列表
        </Button>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        bordered
        dataSource={orders}
        columns={columns}
        pagination={{
          ...pagination,
          showTotal: (total) => `共 ${total} 条订单`,
        }}
        onChange={(pagination) => setPagination(pagination)}
      />

      {/* 订单详情弹窗 */}
      <Modal
        title="订单详情"
        open={modalVisible}
        onOk={() => setModalVisible(false)}
        onCancel={() => setModalVisible(false)}
        width={700}
        footer={[
          <Button key="close" onClick={() => setModalVisible(false)}>
            关闭
          </Button>
        ]}
      >
        {selectedOrder && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="订单ID" span={2}>
              {selectedOrder.id}
            </Descriptions.Item>
            <Descriptions.Item label="用户">
              {selectedOrder.userName}
            </Descriptions.Item>
            <Descriptions.Item label="金额">
              <span style={{ fontWeight: 'bold', color: '#cf1322' }}>
                ¥{selectedOrder.totalAmount?.toFixed(2) || '0.00'}
              </span>
            </Descriptions.Item>
            <Descriptions.Item label="状态" span={2}>
              <Tag color={getStatusColor(selectedOrder.status)}>
                {getStatusText(selectedOrder.status)}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="商品" span={2}>
              {selectedOrder.productNames || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="物流信息" span={2}>
              {selectedOrder.logistics || '暂无'}
            </Descriptions.Item>
            <Descriptions.Item label="创建时间" span={2}>
              {dayjs(selectedOrder.created_at).format('YYYY-MM-DD HH:mm:ss')}
            </Descriptions.Item>
            {selectedOrder.shipTime && (
              <Descriptions.Item label="发货时间" span={2}>
                {dayjs(selectedOrder.shipTime).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
            )}
          </Descriptions>
        )}
      </Modal>

      {/* 修改物流弹窗 */}
      <Modal
        title="修改物流信息"
        open={logisticsModalVisible}
        onOk={handleUpdateLogistics}
        onCancel={() => setLogisticsModalVisible(false)}
        confirmLoading={submitting}
        okText="提交"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="物流信息"
            name="logistics"
            rules={[{ required: true, message: '请输入物流信息' }]}
          >
            <Input.TextArea 
              placeholder="请输入物流公司及运单号，如：顺丰快递 SF1234567890" 
              rows={3}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default OrderPage;