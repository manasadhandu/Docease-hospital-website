// client/src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

// THIS IS THE NUCLEAR FIX — adds token to EVERY request forever
axios.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

const login = async (email, password) => {
  try {
    const res = await axios.post('/api/auth/login', {
      email,
      password
    }, {
      headers: { 'Content-Type': 'application/json' }
    });
    
    const { token, user } = res.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);

    // Redirect based on role
    if (user.role === 'doctor') {
      window.location.href = '/';
    } else {
      window.location.href = '/patient';
    }
  } catch (err) {
    alert('Invalid email or password');
  }
};

const register = async (name, email, password) => {
  try {
    const res = await axios.post('/api/auth/register', {
      name,
      email,
      password
    }, {
      headers: { 'Content-Type': 'application/json' }
    });

    const { token, user } = res.data;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);

    // First user = doctor, others = patient/staff
    if (!user.role || user.role === 'doctor') {
      window.location.href = '/';
    } else {
      window.location.href = '/patient';
    }
  } catch (err) {
    alert(err.response?.data?.message || 'Registration failed');
  }
};

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};