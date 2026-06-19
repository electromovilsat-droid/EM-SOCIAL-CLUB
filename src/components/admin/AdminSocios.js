// ─── Lista y búsqueda de socios ────────────────────────────
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { calcularEstadoProtectores } from '../shared/SellosProtectores';

export default function AdminSocios({ onSeleccionar, onActualizar, modosBusqueda }) {
  const [socios, setSocios] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [loading, setLoading] = useState(true);
  const [protectoresMap, setProtectoresMap] = useState({});

  const cargar = useCallback(async () => {
    setLoading(true);
    let q = supabase.from('socios').select('*').eq('activo', true).order('numero_socio', { ascending: true });
    if (busqueda.trim()) {
      const b = busqueda.trim();
      // Busca por nombre, teléfono, email, número, QR o código de barras
      q = q.or(`nombre.ilike.%${b}%,telefono.ilike.%${b}%,email.ilike.%${b}%,numero_socio.eq.${isNaN(b) ? -1 : b}`);
    }
    const { data } = await q.limit(50);
    setSocios(data || []);

    // Cargar protectores de cada socio para mostrar estado
    if (data && data.length > 0) {
      const ids = data.map(s => s.id);
      const { data: prots } = await supabase.from('protectores').select('*').in('socio_id', ids);
      const map = {};
      (prots || []).forEach(p => {
        if (!map[p.socio_id]) map[p.socio_id] = [];
        map[p.socio_id].push(p);
      });
      setProtectoresMap(map);
    }
    setLoading(false);
  }, [busqueda]);

  useEffect(() => {
    const timer = setTimeout(cargar, busqueda ? 400 : 0);
    return () => clearTimeout(timer);
  }, [cargar, busqueda]);

  return (
    <div className="page-content">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>
          {modosBusqueda ? '🔍 Buscar Socio' : '👥 Socios'}
        </h2>
      </div>

      <div className="search-bar" style={{ marginBottom: '1.25rem' }}>
        <span className="search-icon">🔍</span>
        <input placeholder="Buscar por nombre, teléfono, email o número de socio..."
          value={busqueda} onChange={e => setBusqueda(e.target.value)} autoFocus={modosBusqueda} />
        {busqueda && (
          <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '0 0.25rem' }}
            onClick={() => setBusqueda('')}>✕</button>
        )}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
          <div className="spinner spinner-dark" style={{ margin: '0 auto 0.75rem' }}></div>
          Cargando socios...
        </div>
      ) : socios.length === 0 ? (
        <div className="empty-state">
          <div className="icon">👥</div>
          <h3>{busqueda ? 'Sin resultados' : 'Sin socios aún'}</h3>
          <p>{busqueda ? `No se encontró ningún socio con "${busqueda}"` : 'Crea el primer socio desde el menú "Nuevo socio"'}</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nº Socio</th>
                <th>Nombre</th>
                <th>Teléfono</th>
                <th>Email</th>
                <th>Alta</th>
                <th>Protectores</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {socios.map(socio => {
                const prots = protectoresMap[socio.id] || [];
                const estado = calcularEstadoProtectores(prots);
                return (
                  <tr key={socio.id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, color: 'var(--accent)' }}>
                        #{String(socio.numero_socio).padStart(6, '0')}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{socio.nombre}</td>
                    <td>{socio.telefono}</td>
                    <td style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>{socio.email}</td>
                    <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {new Date(socio.fecha_alta).toLocaleDateString('es-ES')}
                    </td>
                    <td>
                      {estado.tienePremio ? (
                        <span className="badge badge-gold">🎁 Premio</span>
                      ) : (
                        <span style={{ fontSize: '0.82rem' }}>
                          {estado.pagados} pag. · faltan {estado.faltanParaPremio}
                        </span>
                      )}
                    </td>
                    <td>
                      <button className="btn btn-secondary btn-sm" onClick={() => onSeleccionar(socio)}>
                        Ver ficha
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
