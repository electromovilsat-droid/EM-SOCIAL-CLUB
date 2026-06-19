// ─── Historial de acciones del administrador ───────────────
import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

const TIPOS = {
  crear_socio: { label: 'Socio creado', icon: '👤', color: 'badge-green' },
  añadir_reparacion: { label: 'Reparación', icon: '🔧', color: 'badge-blue' },
  editar_reparacion: { label: 'Rep. editada', icon: '✏️', color: 'badge-yellow' },
  eliminar_reparacion: { label: 'Rep. eliminada', icon: '🗑️', color: 'badge-red' },
  añadir_protector: { label: 'Protector', icon: '🛡️', color: 'badge-blue' },
  eliminar_protector: { label: 'Prot. eliminado', icon: '🗑️', color: 'badge-red' },
};

export default function AdminHistorial() {
  const [acciones, setAcciones] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('historial_acciones')
        .select('*, socios(nombre, numero_socio)')
        .order('fecha_hora', { ascending: false })
        .limit(100);
      setAcciones(data || []);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="page-content">
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>📋 Historial de acciones</h2>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <div className="spinner spinner-dark" style={{ margin: '0 auto' }}></div>
        </div>
      ) : acciones.length === 0 ? (
        <div className="empty-state"><div className="icon">📋</div><h3>Sin acciones registradas</h3></div>
      ) : (
        <div>
          {acciones.map(acc => {
            const tipo = TIPOS[acc.tipo_accion] || { label: acc.tipo_accion, icon: '📌', color: 'badge-blue' };
            return (
              <div key={acc.id} className="historial-item">
                <div className="historial-item-header">
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1.3rem' }}>{tipo.icon}</span>
                    <div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span className={`badge ${tipo.color}`}>{tipo.label}</span>
                        {acc.socios && (
                          <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                            {acc.socios.nombre} #{String(acc.socios.numero_socio).padStart(6, '0')}
                          </span>
                        )}
                      </div>
                      {acc.descripcion && (
                        <div className="historial-item-body">{acc.descripcion}</div>
                      )}
                    </div>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                    {new Date(acc.fecha_hora).toLocaleString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
