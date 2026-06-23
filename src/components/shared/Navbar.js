// ─── Navbar compartido ─────────────────────────────────────
import React from 'react';
import { useAuth } from '../../App';
import logo from '../../assets/logo.png';

export default function Navbar() {
  const { esAdmin, logout } = useAuth();

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <img src={logo} alt="Electromovil Salamanca" className="navbar-logo" />
        <span>EM Social Club</span>
      </div>
      <div className="navbar-actions">
        {esAdmin ? (
          <span className="badge-admin">Administrador</span>
        ) : (
          <span className="badge-socio">Socio</span>
        )}
        <button className="btn btn-ghost btn-sm" onClick={logout}
          style={{ color: 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.2)' }}>
          Salir
        </button>
      </div>
    </nav>
  );
}
