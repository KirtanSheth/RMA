import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
  const [email, setEmail] = useState('admin@test.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email) return setError('Email is required');
    if (!password) return setError('Password is required');
    
    setLoading(true);
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailChange = (val) => {
    setEmail(val);
    if (error) setError('');
  };

  const handlePasswordChange = (val) => {
    setPassword(val);
    if (error) setError('');
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', width: '100vw' }}>
      <form onSubmit={handleLogin} style={{ background: '#161b22', padding: '2rem', borderRadius: '10px', display: 'flex', flexDirection: 'column', gap: '1rem', width: '300px' }}>
        <h2 style={{ textAlign: 'center', margin: 0 }}>RMA Login</h2>
        {error && <p style={{ color: 'red', margin: 0 }}>{error}</p>}
        <input 
          type="email" 
          value={email} 
          onChange={(e) => handleEmailChange(e.target.value)} 
          placeholder="Email" 
          style={{ padding: '0.8rem', borderRadius: '5px', border: '1px solid #30363d', background: '#0d1117', color: '#fff' }}
        />
        <input 
          type="password" 
          value={password} 
          onChange={(e) => handlePasswordChange(e.target.value)} 
          placeholder="Password" 
          style={{ padding: '0.8rem', borderRadius: '5px', border: '1px solid #30363d', background: '#0d1117', color: '#fff' }}
        />
        <button 
          type="submit" 
          disabled={loading}
          style={{ 
            padding: '0.8rem', 
            background: '#58a6ff', 
            color: '#fff', 
            border: 'none', 
            borderRadius: '5px', 
            cursor: loading ? 'not-allowed' : 'pointer', 
            fontWeight: 'bold',
            opacity: loading ? 0.7 : 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          {loading && <div style={{ width: '1rem', height: '1rem', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }}></div>}
          {loading ? 'Logging in...' : 'Login'}
        </button>
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes spin { to { transform: rotate(360deg); } }
        `}} />
      </form>
    </div>
  );
};

export default Login;
