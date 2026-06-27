import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';  // ← 添加这个
import { useAuth } from '../auth/AuthContext';

const LoginPage = () => {
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();  // ← 添加这个

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    const success = await login(account, password);
    if (success) {
      navigate('/');  // ← 跳转到首页
    } else {
      setError('账号或密码错误，请重试');
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh',
      background: '#f0f2f5'
    }}>
      <div style={{
        padding: '40px',
        background: '#fff',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        width: '360px'
      }}>
        <h2 style={{ textAlign: 'center', marginBottom: '24px' }}>非遗商品管理后台</h2>
        {error && <p style={{ color: 'red', textAlign: 'center' }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label>账号：</label>
            <input 
              type="text" 
              value={account} 
              onChange={(e) => setAccount(e.target.value)} 
              placeholder="请输入账号"
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #d9d9d9',
                borderRadius: '4px',
                marginTop: '4px'
              }}
            />
          </div>
          <div style={{ marginBottom: '24px' }}>
            <label>密码：</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="请输入密码"
              style={{
                width: '100%',
                padding: '8px 12px',
                border: '1px solid #d9d9d9',
                borderRadius: '4px',
                marginTop: '4px'
              }}
            />
          </div>
          <button 
            type="submit" 
            style={{
              width: '100%',
              padding: '10px',
              background: '#1677ff',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              fontSize: '16px',
              cursor: 'pointer'
            }}
          >
            登录
          </button>
        </form>
        <p style={{ color: 'gray', fontSize: '14px', textAlign: 'center', marginTop: '16px' }}>
          提示：账号和密码均为 123456
        </p>
      </div>
    </div>
  );
};

export default LoginPage;