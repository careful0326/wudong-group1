import React from 'react';
import { Card, Row, Col, Statistic } from 'antd';
import { ShoppingOutlined, DollarOutlined, StarOutlined, ShoppingCartOutlined } from '@ant-design/icons';

const Dashboard = () => {
  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>数据概览</h1>
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic
              title="总销售额"
              value={12580}
              prefix={<DollarOutlined />}
              valueStyle={{ color: '#3f8600' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总订单量"
              value={256}
              prefix={<ShoppingCartOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="总评价数"
              value={89}
              prefix={<StarOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="商品总数"
              value={45}
              prefix={<ShoppingOutlined />}
            />
          </Card>
        </Col>
      </Row>
      <Row gutter={16} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="欢迎使用乌东村·衣管理后台">
            <p>这里可以展示销售趋势、热销商品等数据图表。</p>
            <p>当前版本：v1.0.0</p>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;