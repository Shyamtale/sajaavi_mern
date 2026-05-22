'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUserLoggedIn = async () => {
      const token = localStorage.getItem('saajaviii_jwt');
      if (token) {
        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (res.ok) {
            const userData = await res.json();
            setUser({ ...userData, token });
          } else {
            localStorage.removeItem('saajaviii_jwt');
          }
        } catch (err) {
          localStorage.removeItem('saajaviii_jwt');
        }
      }
      setLoading(false);
    };
    checkUserLoggedIn();
  }, []);

  const login = async (email, password) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    
    // Store token securely
    localStorage.setItem('saajaviii_jwt', data.token);
    setUser(data);
    return data;
  };

  const register = async (name, email, password) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Registration failed');
    
    localStorage.setItem('saajaviii_jwt', data.token);
    setUser(data);
    return data;
  };

  const loginWithGoogle = async (googleToken) => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/google-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: googleToken })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Google Sign-In failed');
    
    localStorage.setItem('saajaviii_jwt', data.token);
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('saajaviii_jwt');
    setUser(null);
  };

  const updateProfile = async (name, address, phone) => {
    const token = localStorage.getItem('saajaviii_jwt');
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/profile`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}` 
      },
      body: JSON.stringify({ name, address, phone })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Profile update failed');
    setUser(data);
    return data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, loginWithGoogle }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
