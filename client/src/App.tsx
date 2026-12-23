import {BrowserRouter, Routes, Route, Navigate} from 'react-router-dom';
import { ProtectedRoute } from './auth/protectedRoute.js';
import {Dashboard} from "./pages/dashboard.js";
import {Login} from './pages/login.js'

export default function App() {
  return (
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to={'/login'} />} />
          <Route path="/login" element={<Login />} />
          <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
          />
        </Routes>
      </BrowserRouter>
  );
}
