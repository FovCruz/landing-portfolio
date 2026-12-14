import React, { Suspense, lazy, useEffect, useState } from 'react';
import App from './App';
import { hasSession, isAdminPath } from './admin/session';

/**
 * Enrutamiento mínimo (sin react-router):
 *   /login_admin            → pantalla de acceso (chunk separado, no pesa en el sitio público)
 *   cualquier ruta + sesión → sitio con modo edición (chunk separado)
 *   resto                   → sitio público
 * vercel.json reescribe todas las rutas a index.html para que /login_admin no dé 404.
 */
const LoginPage = lazy(() => import('./admin/LoginPage'));
const AdminApp = lazy(() => import('./admin/AdminApp'));

const Root = () => {
  const [path, setPath] = useState(() => window.location.pathname);
  const [session, setSession] = useState(hasSession);

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (to) => {
    window.history.pushState(null, '', to);
    setPath(to);
    window.scrollTo(0, 0);
  };

  if (isAdminPath(path)) {
    return (
      <Suspense fallback={null}>
        <LoginPage
          onSuccess={() => {
            setSession(true);
            navigate('/');
          }}
          onBack={() => navigate('/')}
        />
      </Suspense>
    );
  }

  if (session) {
    return (
      <Suspense fallback={null}>
        <AdminApp onLogout={() => setSession(false)} />
      </Suspense>
    );
  }

  return <App />;
};

export default Root;
