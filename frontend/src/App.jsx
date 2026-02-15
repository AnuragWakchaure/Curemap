// src/App.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/Dashboard';
import DataUpload from './pages/DataUpload';
import Prediction from './pages/Prediction';
import Explainable from './pages/Explainable';
import Profile from './pages/Profile';
import AuthSuccess from './pages/AuthSuccess';

function RequireAuth({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

export default function App(){
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/auth/success" element={<AuthSuccess />} />


      <Route path="/app" element={
        <RequireAuth>
          <AppLayout />
        </RequireAuth>
      }>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="upload" element={<DataUpload />} />
        <Route path="prediction" element={<Prediction />} />
        <Route path="explain" element={<Explainable />} />
        <Route path="profile" element={<Profile />} />
        <Route index element={<Navigate to="dashboard" replace />} />
      </Route>

      <Route path="*" element={<div style={{padding:20}}>404 — Not found</div>} />
    </Routes>
  );
}
