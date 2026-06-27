import React, { useState, useEffect } from 'react';
import { Card, Statistic, Table, Spin, message } from 'antd';
import axios from 'axios';
import dayjs from 'dayjs';
import {
  ShoppingCartOutlined,
  DollarOutlined,
  BarChartOutlined,
  MessageOutlined,
} from '@ant-design/icons';

// 模拟统计数据结构
const mockStatisticsData = {
  salesTotal: 12580.00,
  ordersCount: 256,
  hotProducts: [],
  reviewsCount: 89,
};

// 模拟热销商品数据
const mockHotProducts = [
  { rank: 1, productName: '手工刺绣围巾', salesAmount: 38272, ordersCount: 128, reviewCount: 45 },
  { rank: 2, productName: '苗银手镯', salesAmount: 57504, ordersCount: 96, reviewCount: 32 },
  { rank: 3, productName: '蜡染方巾', salesAmount: 15120, ordersCount: 84, reviewCount: 28 },
  { rank: 4, productName: '苗绣挂画', salesAmount: 19840, ordersCount: 62, reviewCount: 20 },
  { rank: 5, productName: '银饰吊坠', salesAmount: 15300, ordersCount: 51, reviewCount: 17 },
  { rank: 6, productName: '刺绣香包', salesAmount: 4300, ordersCount: 43, reviewCount: 14 },
  { rank: 7, productName: '蜡染桌布', salesAmount: 10640, ordersCount: 38, reviewCount: 12 },
  { rank: 8, productName: '苗银发簪', salesAmount: 9600, ordersCount: 32, reviewCount: 10 },
  { rank: 9, productName: '织锦围巾', salesAmount: 8100, ordersCount: 27, reviewCount: 9 },
  { rank: 10, productName: '绣花鞋垫', salesAmount: 2100, ordersCount: 21, reviewCount: 7 },
];

const StatisticsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hotProducts, setHotProducts] = useState([]);

  // 获取统计数据
  const fetchStatistics = async () => {
    setLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 400));
      
      const mockData = {
        salesTotal: 12580.00,
        ordersCount: 256,
        reviewsCount: 89,
        hotProducts: mockHotProducts,
      };
      
      setData(mockData);
      setHotProducts(mockData.hotProducts);
    } catch (error) {
      console.error('获取统计数据失败:', error);
      message.error('获取统计数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatistics();
  }, []);

  // 前10热销商品列
  const hotProductsColumns = [
    {
      title: '排名',
      dataIndex: 'rank',
      key: 'rank',
      render: (text) => {
        const colors = ['#ff4d4f', '#ff7a45', '#ffa940'];
        return <span style={{ fontWeight: 'bold', color: text <= 3 ? colors[text-1] : '#333' }}>#{text}</span>;
      }
    },
    {
      title: '商品名称',
      dataIndex: 'productName',
      key: 'productName',
    },
    {
      title: '销售额',
      dataIndex: 'salesAmount',
      key: 'salesAmount',
      render: (amount) => `¥${amount.toFixed(2)}`,
    },
    {
      title: '订单数',
      dataIndex: 'ordersCount',
      key: 'ordersCount',
    },
    {
      title: '评价数',
      dataIndex: 'reviewCount',
      key: 'reviewCount',
    },
  ];

  if (loading || !data) {
    return (
      <div style={{ padding: '24px' }}>
        <Spin tip="加载统计数据..." style={{ marginTop: '40px' }} />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px' }}>
      {/* 数据概览卡片 */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
        gap: '16px', 
        marginBottom: '24px' 
      }}>
        <Card>
          <Statistic
            title="总销售额"
            value={data.salesTotal}
            precision={2}
            valueStyle={{ color: '#3f8600' }}
            prefix={<DollarOutlined />}
          />
        </Card>
        <Card>
          <Statistic
            title="总订单量"
            value={data.ordersCount}
            valueStyle={{ color: '#1890ff' }}
            prefix={<ShoppingCartOutlined />}
          />
        </Card>
        <Card>
          <Statistic
            title="总评价数"
            value={data.reviewsCount}
            valueStyle={{ color: '#cf1322' }}
            prefix={<MessageOutlined />}
          />
        </Card>
      </div>

      {/* 热销商品列表 */}
      <Card title="🏆 热销商品 TOP 10" extra={<BarChartOutlined />}>
        <Table
          rowKey="rank"
          bordered
          dataSource={hotProducts}
          columns={hotProductsColumns}
          pagination={false}
        />
      </Card>
    </div>
  );
};

export default StatisticsPage;