import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // 不从 localStorage 读取，初始状态永远为 null
  const [token, setToken] = useState(null);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // 登录 - 只有账号和密码都为 123456 才能登录
  const login = async (account, password) => {
    try {
      // 模拟网络请求延迟
      await new Promise(resolve => setTimeout(resolve, 600));

      // 验证账号密码
      if (account === '123456' && password === '123456') {
        // 生成模拟 token
        const mockToken = 'mock-token-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8);
        
        setToken(mockToken);
        // 如果你希望刷新页面后仍然保持登录，用 localStorage
        // 如果希望关闭浏览器标签页后失效，用 sessionStorage
        // 如果希望每次刷新页面都重新登录，就不保存到任何存储
        // 这里按你的要求"每次打开都需要登录"，所以不保存到任何存储
        // localStorage.setItem('token', mockToken);
        return true;
      } else {
        // 账号或密码错误
        return false;
      }
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const logout = () => {
    setToken(null);
    // 清除存储（如果有的话）
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
  };

  const value = { token, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};