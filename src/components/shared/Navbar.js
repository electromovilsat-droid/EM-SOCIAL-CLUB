// ─── Navbar compartido ─────────────────────────────────────
import React from 'react';
import { useAuth } from '../../App';

export default function Navbar() {
  const { user, esAdmin, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <div className="logo-icon">📱</div>
        <span>EM Social Club</span>
      </div>
      <div className="navbar-actions">
        {esAdmin ? (
          <span className="badge-admin">Administrador</span>
        ) : (
          <span className="badge-socio">Socio</span>
        )}
        <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', display: 'none' }}
          id="user-email">{user?.email}</span>
        <button className="btn btn-ghost btn-sm" onClick={logout}
          style={{ color: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.2)' }}>
          Salir
        </button>
      </div>
    </nav>
  );
}
