import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

interface User {
  id: string;
  username: string;
  global_name: string | null;
  avatar: string | null;
  permissions: string;
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<'loading' | 'allowed' | 'denied'>('loading');

  useEffect(() => {
    fetch('http://localhost:3000/auth/me', { credentials: 'include' })
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((data) => {
          if (data.authenticated) {

            const perms = BigInt(data.user.permissions || 0);
            const canManage = (perms & 0x8n) === 0x8n || (perms & 0x20n) === 0x20n;
            setStatus(canManage ? 'allowed' : 'denied');
          } else {
            setStatus('denied');
          }
        })
        .catch(() => setStatus('denied'));
  }, []);

  if (status === 'loading') return <div>Checking Discord permissions...</div>;
  if (status === 'denied') return <Navigate to="/login" replace />;

  return <>{children}</>;
}
