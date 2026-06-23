// ============================================================
// EM Social Club - App Principal
// Electromovil Salamanca C.B.
// ============================================================
import React, { useState, useEffect, createContext, useContext, useCallback } from 'react';
import { supabase, esAdminUser, obtenerSocioDelUsuario } from './lib/supabase';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/AdminDashboard';
import ClienteDashboard from './pages/ClienteDashboard';
import logo from './assets/logo.png';

// ─── Contexto global de autenticación ─────────────────────
export const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export default function App() {
  const [user, setUser] = useState(null);
  const [socio, setSocio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [esAdmin, setEsAdmin] = useState(false);

  const cargarSocio = useCallback(async (u) => {
    if (u && !esAdminUser(u)) {
      const s = await obtenerSocioDelUsuario(u.id);
      setSocio(s);
    } else {
      setSocio(null);
    }
  }, []);

  useEffect(() => {
    // Obtener sesión inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user || null;
      setUser(u);
      setEsAdmin(esAdminUser(u));
      cargarSocio(u);
      setLoading(false);
    });

    // Escuchar cambios de autenticación
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user || null;
      setUser(u);
      setEsAdmin(esAdminUser(u));
      cargarSocio(u);
    });

    return () => subscription.unsubscribe();
  }, [cargarSocio]);

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSocio(null);
    setEsAdmin(false);
  };

  if (loading) {
    return (
      <div className="loading-page">
        <div style={{ textAlign: 'center' }}>
          <img src={logo} alt="Electromovil Salamanca" style={{ width: 64, height: 64, objectFit: 'contain', marginBottom: '1rem' }} />
          <div className="spinner spinner-dark" style={{ width: 32, height: 32, margin: '0 auto' }}></div>
          <p style={{ marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Cargando EM Social Club...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, socio, setSocio, esAdmin, logout, cargarSocio }}>
      <div className="app-container">
        {!user ? (
          <LoginPage />
        ) : esAdmin ? (
          <AdminDashboard />
        ) : (
          <ClienteDashboard />
        )}
      </div>
    </AuthContext.Provider>
  );
}
