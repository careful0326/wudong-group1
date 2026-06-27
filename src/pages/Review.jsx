import React, { useState, useEffect } from 'react';
import { Table, Modal, Form, Input, Switch, Button, message, Space, Popconfirm } from 'antd';
import dayjs from 'dayjs';
import {
  MessageOutlined,
  DeleteOutlined,
  EditOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
} from '@ant-design/icons';
import { reviewAPI } from '../services/api';

const ReviewPage = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  // 获取评价列表
  const fetchReviews = async () => {
    setLoading(true);
    try {
      const response = await reviewAPI.getAll();
      // 过滤掉已删除的
      const data = response.data.filter(item => item.isDeleted !== 1);
      setReviews(data);
    } catch (error) {
      console.error('获取评价列表失败:', error);
      message.error('获取评价列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  // 打开评价审核弹窗
  const handleOpenReviewModal = (review) => {
    setSelectedReview(review);
    form.resetFields();
    form.setFieldsValue({ 
      reply: review.reply || '',
      isHidden: review.isHidden 
    });
    setModalVisible(true);
  };

  // 审核操作（回复、隐藏）
  const handleConfirmReview = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      
      const updateData = {
        ...selectedReview,
        reply: values.reply,
        isHidden: values.isHidden,
        updatedAt: new Date().toISOString(),
      };
      
      await reviewAPI.update(selectedReview.id, updateData);
      message.success('评价操作成功');
      setModalVisible(false);
      fetchReviews();
    } catch (error) {
      console.error('审核评价失败:', error);
      message.error('审核失败');
    } finally {
      setSubmitting(false);
    }
  };

  // 删除评价（软删除）
  const handleDeleteReview = async (id) => {
    try {
      // 软删除：将 isDeleted 设为 1
      const review = reviews.find(item => item.id === id);
      await reviewAPI.update(id, { ...review, isDeleted: 1 });
      message.success('删除成功');
      fetchReviews();
    } catch (error) {
      console.error('删除评价失败:', error);
      message.error('删除失败');
    }
  };

  // 隐藏/显示切换
  const handleToggleHide = async (review) => {
    try {
      const newHidden = !review.isHidden;
      await reviewAPI.update(review.id, { ...review, isHidden: newHidden });
      message.success(newHidden ? '已隐藏' : '已取消隐藏');
      fetchReviews();
    } catch (error) {
      console.error('操作失败:', error);
      message.error('操作失败');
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
      title: '评价用户',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: '订单号',
      dataIndex: 'orderId',
      key: 'orderId',
    },
    {
      title: '评价内容',
      dataIndex: 'comment',
      key: 'comment',
      render: (text) => <span>{text}</span>,
    },
    {
      title: '回复内容',
      dataIndex: 'reply',
      key: 'reply',
      render: (text) => text || <span style={{ color: '#bfbfbf' }}>暂无回复</span>,
    },
    {
      title: '评分',
      dataIndex: 'rating',
      key: 'rating',
      render: (rating) => (
        <span>
          {'⭐'.repeat(rating || 0)}
          {!rating && <span style={{ color: '#bfbfbf' }}>未评分</span>}
        </span>
      ),
    },
    {
      title: '时间',
      dataIndex: 'createAt',
      key: 'createAt',
      render: (time) => dayjs(time).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '状态',
      key: 'status',
      render: (_, record) => (
        <span style={{ color: record.isHidden ? '#1890ff' : '#52c41a' }}>
          {record.isDeleted ? '已删除' : record.isHidden ? '已隐藏' : '正常'}
        </span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 280,
      render: (_, record) => (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleOpenReviewModal(record)}
          >
            回复
          </Button>
          <Button
            size="small"
            icon={record.isHidden ? <EyeOutlined /> : <EyeInvisibleOutlined />}
            onClick={() => handleToggleHide(record)}
          >
            {record.isHidden ? '取消隐藏' : '隐藏'}
          </Button>
          <Popconfirm
            title="确定要删除此评价吗？"
            onConfirm={() => handleDeleteReview(record.id)}
            okText="确定"
            cancelText="取消"
          >
            <Button
              type="danger"
              size="small"
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </div>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ marginBottom: '16px', display: 'flex', gap: '8px' }}>
        <Button type="primary" icon={<MessageOutlined />} onClick={fetchReviews}>
          刷新评价列表
        </Button>
        <span style={{ marginLeft: 'auto', color: '#8c8c8c' }}>
          共 {reviews.length} 条评价
        </span>
      </div>

      <Table
        rowKey="id"
        loading={loading}
        bordered
        dataSource={reviews}
        columns={columns}
        pagination={{
          showTotal: (total) => `共 ${total} 条`,
          pageSize: 10,
        }}
      />

      {/* 评价审核弹窗 */}
      <Modal
        title={`回复评价 - ${selectedReview?.userName || ''}`}
        open={modalVisible}
        onOk={handleConfirmReview}
        onCancel={() => setModalVisible(false)}
        confirmLoading={submitting}
        width={600}
        okText="提交"
        cancelText="取消"
      >
        <Form form={form} layout="vertical">
          <Form.Item label="评价内容">
            <Input.TextArea 
              value={selectedReview?.comment} 
              disabled 
              rows={3}
              style={{ background: '#f5f5f5' }}
            />
          </Form.Item>
          <Form.Item
            label="回复内容"
            name="reply"
            rules={[{ required: true, message: '请输入回复内容' }]}
          >
            <Input.TextArea placeholder="请输入回复内容" rows={4} />
          </Form.Item>
          <Form.Item label="隐藏该评价" name="isHidden" valuePropName="checked">
            <Switch checkedChildren="已隐藏" unCheckedChildren="正常" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ReviewPage;