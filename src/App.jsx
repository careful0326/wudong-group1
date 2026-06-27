import React from 'react';
import { ConfigProvider } from 'antd';
import AppRouter from './router.jsx';
import './style.css';

const App = () => {
  return (
    <ConfigProvider theme={{ token: { colorPrimary: '#1890ff' } }}>
      <AppRouter />
    </ConfigProvider>
  );
};

export default App;