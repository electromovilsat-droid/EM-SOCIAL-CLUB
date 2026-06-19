// ============================================================
// Panel de Administrador - EM Social Club
// ============================================================
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../App';
import Navbar from '../components/shared/Navbar';
import AdminSocios from '../components/admin/AdminSocios';
import AdminSocioDetalle from '../components/admin/AdminSocioDetalle';
import AdminHistorial from '../components/admin/AdminHistorial';
import AdminCrearSocio from '../components/admin/AdminCrearSocio';

const SECCIONES = [
  { id: 'socios', label: 'Socios', icon: '👥' },
  { id: 'buscar', label: 'Buscar', icon: '🔍' },
  { id: 'crear', label: 'Nuevo socio', icon: '➕' },
  { id: 'historial', label: 'Historial', icon: '📋' },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [seccion, setSeccion] = useState('socios');
  const [socioSeleccionado, setSocioSeleccionado] = useState(null);
  const [stats, setStats] = useState({ socios: 0, reparaciones: 0, protectores: 0 });

  const cargarStats = useCallback(async () => {
    const [s, r, p] = await Promise.all([
      supabase.from('socios').select('id', { count: 'exact', head: true }),
      supabase.from('reparaciones').select('id', { count: 'exact', head: true }),
      supabase.from('protectores').select('id', { count: 'exact', head: true }).eq('eliminado', false),
    ]);
    setStats({ socios: s.count || 0, reparaciones: r.count || 0, protectores: p.count || 0 });
  }, []);

  useEffect(() => { cargarStats(); }, [cargarStats]);

  const irASocio = (socio) => {
    setSocioSeleccionado(socio);
    setSeccion('detalle');
  };

  const volverALista = () => {
    setSocioSeleccionado(null);
    setSeccion('socios');
    cargarStats();
  };

  const NavItems = () => SECCIONES.map(s => (
    <button key={s.id} className={`sidebar-item ${seccion === s.id ? 'active' : ''}`}
      onClick={() => { setSeccion(s.id); setSocioSeleccionado(null); }}>
      <span className="icon">{s.icon}</span>
      <span>{s.label}</span>
    </button>
  ));

  return (
    <div>
      <Navbar />

      {/* Stats rápidas */}
      <div style={{ background: 'var(--primary)', borderBottom: '1px solid rgba(255,255,255,0.1)', padding: '0.75rem 1.5rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', gap: '1.5rem', overflowX: 'auto' }}>
          {[
            { label: 'Socios', value: stats.socios, icon: '👥' },
            { label: 'Reparaciones', value: stats.reparaciones, icon: '🔧' },
            { label: 'Protectores', value: stats.protectores, icon: '🛡️' },
          ].map(st => (
            <div key={st.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white', minWidth: 'max-content' }}>
              <span>{st.icon}</span>
              <span style={{ fontSize: '1.2rem', fontWeight: 800 }}>{st.value}</span>
              <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>{st.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-layout">
        {/* Sidebar escritorio */}
        <aside className="sidebar">
          <div className="sidebar-section">Menú</div>
          <NavItems />
        </aside>

        {/* Nav móvil */}
        <div className="mobile-nav"><NavItems /></div>

        {/* Contenido principal */}
        <main className="admin-content">
          {seccion === 'socios' && <AdminSocios onSeleccionar={irASocio} onActualizar={cargarStats} />}
          {seccion === 'buscar' && <AdminSocios onSeleccionar={irASocio} onActualizar={cargarStats} modosBusqueda />}
          {seccion === 'crear' && <AdminCrearSocio onCreado={(s) => { irASocio(s); cargarStats(); }} />}
          {seccion === 'detalle' && socioSeleccionado && (
            <AdminSocioDetalle socio={socioSeleccionado} onVolver={volverALista} onActualizar={cargarStats} />
          )}
          {seccion === 'historial' && <AdminHistorial />}
        </main>
      </div>
    </div>
  );
}
