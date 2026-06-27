import React, { useContext } from 'react';
import { Routes, Route, Navigate, useLocation, Outlet, useNavigate } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import {
  AppstoreOutlined,
  ShoppingOutlined,
  ContainerOutlined,
  OrderedListOutlined,
  StarOutlined,
  BarChartOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { AuthContext } from './auth/AuthContext';
import LoginPage from './pages/Login';
import Dashboard from './pages/Dashboard';
import CategoryPage from './pages/Category';
import ProductPage from './pages/Product';
import InventoryPage from './pages/Inventory';
import OrderPage from './pages/Order';
import ReviewPage from './pages/Review';
import StatisticsPage from './pages/Statistics';

const { Sider: AntSider, Header, Content } = Layout;

// 受保护的路由组件
const ProtectedRoute = ({ children }) => {
  const { token } = useContext(AuthContext);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// 主布局组件
const MainLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { key: '/', icon: <BarChartOutlined />, label: '数据概览' },
    { key: '/categories', icon: <AppstoreOutlined />, label: '商品分类' },
    { key: '/products', icon: <ShoppingOutlined />, label: '商品管理' },
    { key: '/inventory', icon: <ContainerOutlined />, label: '库存管理' },
    { key: '/orders', icon: <OrderedListOutlined />, label: '订单管理' },
    { key: '/reviews', icon: <StarOutlined />, label: '评价管理' },
    { key: '/statistics', icon: <BarChartOutlined />, label: '数据统计' },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <AntSider theme="dark" width={200}>
        <div style={{ padding: '16px', color: '#fff', fontSize: '16px', fontWeight: 'bold', textAlign: 'center' }}>
          乌东村·衣
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems.map((item) => ({
            key: item.key,
            icon: item.icon,
            label: item.label,
            onClick: () => navigate(item.key),
          }))}
        />
      </AntSider>
      <Layout>
        <Header style={{ 
          background: '#fff', 
          padding: '0 24px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          borderBottom: '1px solid #f0f0f0'
        }}>
          <span style={{ fontSize: '16px', fontWeight: 'bold' }}>非遗商品管理后台</span>
          <span style={{ cursor: 'pointer' }} onClick={handleLogout}>
            <LogoutOutlined style={{ fontSize: '18px' }} />
          </span>
        </Header>
        <Content style={{ margin: '24px', padding: '24px', background: '#fff', minHeight: 280 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={
        <ProtectedRoute>
          <MainLayout />
        </ProtectedRoute>
      }>
        {/* 子路由使用 Outlet 渲染 */}
        <Route index element={<Dashboard />} />
        <Route path="categories" element={<CategoryPage />} />
        <Route path="products" element={<ProductPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="orders" element={<OrderPage />} />
        <Route path="reviews" element={<ReviewPage />} />
        <Route path="statistics" element={<StatisticsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}