// ─── Ficha completa del socio (admin) ─────────────────────
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { TarjetaSocio } from '../shared/QRCode';
import SellosProtectores from '../shared/SellosProtectores';
import { calcularEstadoProtectores } from '../shared/SellosProtectores';

export default function AdminSocioDetalle({ socio, onVolver, onActualizar }) {
  const [tab, setTab] = useState('resumen');
  const [reparaciones, setReparaciones] = useState([]);
  const [protectores, setProtectores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // 'reparacion' | 'protector' | 'editRep' | 'editProt'
  const [editItem, setEditItem] = useState(null);
  const [msg, setMsg] = useState({ tipo: '', texto: '' });

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    const [{ data: rep }, { data: prot }] = await Promise.all([
      supabase.from('reparaciones').select('*').eq('socio_id', socio.id).order('fecha_hora', { ascending: false }),
      supabase.from('protectores').select('*').eq('socio_id', socio.id).order('fecha_hora', { ascending: false }),
    ]);
    setReparaciones(rep || []);
    setProtectores(prot || []);
    setLoading(false);
  }, [socio.id]);

  useEffect(() => { cargarDatos(); }, [cargarDatos]);

  const mostrarMsg = (tipo, texto) => {
    setMsg({ tipo, texto });
    setTimeout(() => setMsg({ tipo: '', texto: '' }), 3500);
  };

  const estado = calcularEstadoProtectores(protectores);

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <button className="btn btn-ghost btn-sm" onClick={onVolver}>← Volver</button>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>{socio.nombre}</h2>
          <span style={{ fontFamily: 'monospace', color: 'var(--accent)', fontWeight: 700 }}>
            #{String(socio.numero_socio).padStart(6, '0')}
          </span>
          <span style={{ marginLeft: '0.75rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            {socio.telefono} · {socio.email}
          </span>
        </div>
        {estado.tienePremio && (
          <span className="badge badge-gold" style={{ padding: '0.4rem 0.85rem', fontSize: '0.85rem' }}>🎁 ¡Premio disponible!</span>
        )}
      </div>

      {msg.texto && (
        <div className={`alert alert-${msg.tipo}`} style={{ marginBottom: '1rem' }}>{msg.texto}</div>
      )}

      {/* Tabs */}
      <div className="tabs">
        {[
          { id: 'resumen', label: '📋 Resumen' },
          { id: 'reparaciones', label: `🔧 Reparaciones (${reparaciones.length})` },
          { id: 'protectores', label: `🛡️ Protectores (${protectores.filter(p => !p.eliminado).length})` },
          { id: 'tarjeta', label: '💳 Tarjeta QR' },
        ].map(t => (
          <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <div className="spinner spinner-dark" style={{ margin: '0 auto' }}></div>
        </div>
      ) : (
        <>
          {/* RESUMEN */}
          {tab === 'resumen' && (
            <div className="grid-2">
              <div className="card">
                <div className="card-header">
                  <div className="card-title">📊 Estado protectores</div>
                </div>
                <SellosProtectores protectores={protectores} />
              </div>
              <div className="card">
                <div className="card-header">
                  <div className="card-title">📝 Info del socio</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.9rem' }}>
                  <div><span style={{ color: 'var(--text-muted)', width: 120, display: 'inline-block' }}>Nombre:</span> <strong>{socio.nombre}</strong></div>
                  <div><span style={{ color: 'var(--text-muted)', width: 120, display: 'inline-block' }}>Teléfono:</span> {socio.telefono}</div>
                  <div><span style={{ color: 'var(--text-muted)', width: 120, display: 'inline-block' }}>Email:</span> {socio.email}</div>
                  <div><span style={{ color: 'var(--text-muted)', width: 120, display: 'inline-block' }}>Alta:</span> {new Date(socio.fecha_alta).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}</div>
                  {socio.notas_admin && (
                    <div style={{ background: '#fef3c7', borderRadius: 8, padding: '0.65rem', fontSize: '0.85rem' }}>
                      📌 <strong>Nota:</strong> {socio.notas_admin}
                    </div>
                  )}
                </div>
                <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                  <a href={`https://wa.me/34${socio.telefono.replace(/\D/g,'')}`} target="_blank" rel="noreferrer"
                    className="btn btn-whatsapp btn-sm">WhatsApp</a>
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div className="card-title">🔧 Última reparación</div>
                </div>
                {reparaciones[0] ? (
                  <div>
                    <div style={{ fontWeight: 600 }}>{reparaciones[0].modelo}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.25rem 0' }}>{reparaciones[0].reparacion}</div>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <span style={{ fontWeight: 700, color: 'var(--accent)', fontSize: '1.1rem' }}>{reparaciones[0].precio}€</span>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {new Date(reparaciones[0].fecha_hora).toLocaleDateString('es-ES')}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="empty-state" style={{ padding: '1rem' }}>
                    <p>Sin reparaciones aún</p>
                  </div>
                )}
              </div>

              <div className="card">
                <div className="card-header">
                  <div className="card-title">🛡️ Último protector</div>
                </div>
                {protectores.filter(p => !p.eliminado)[0] ? (
                  <div>
                    <div style={{ fontWeight: 600 }}>{protectores.filter(p => !p.eliminado)[0].modelo_dispositivo}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.25rem 0' }}>
                      {protectores.filter(p => !p.eliminado)[0].tipo_protector}
                    </div>
                    {protectores.filter(p => !p.eliminado)[0].es_gratis && (
                      <span className="badge badge-gold">🎁 Gratis</span>
                    )}
                  </div>
                ) : (
                  <div className="empty-state" style={{ padding: '1rem' }}>
                    <p>Sin protectores aún</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* REPARACIONES */}
          {tab === 'reparaciones' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontWeight: 700 }}>Reparaciones</h3>
                <button className="btn btn-primary" onClick={() => setModal('reparacion')}>
                  + Añadir reparación
                </button>
              </div>

              {reparaciones.length === 0 ? (
                <div className="empty-state"><div className="icon">🔧</div><h3>Sin reparaciones</h3></div>
              ) : reparaciones.map(rep => (
                <div key={rep.id} className="historial-item">
                  <div className="historial-item-header">
                    <div>
                      <div style={{ fontWeight: 700 }}>{rep.modelo}</div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{rep.reparacion}</div>
                      <div className="historial-item-meta">
                        📅 {new Date(rep.fecha_hora).toLocaleString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                      {rep.observaciones && (
                        <div style={{ marginTop: '0.35rem', fontSize: '0.82rem', background: '#f3f4f6', padding: '0.35rem 0.6rem', borderRadius: 6 }}>
                          📌 {rep.observaciones}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                      <span style={{ fontWeight: 800, color: 'var(--accent)', fontSize: '1.1rem' }}>{rep.precio}€</span>
                      <div style={{ display: 'flex', gap: '0.35rem' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => { setEditItem(rep); setModal('editRep'); }}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => eliminarReparacion(rep.id)}>🗑️</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PROTECTORES */}
          {tab === 'protectores' && (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ fontWeight: 700 }}>Protectores de pantalla</h3>
                <button className="btn btn-primary" onClick={() => setModal('protector')}>
                  + Añadir protector
                </button>
              </div>

              <div className="card" style={{ marginBottom: '1rem' }}>
                <SellosProtectores protectores={protectores} />
              </div>

              {protectores.filter(p => !p.eliminado).length === 0 ? (
                <div className="empty-state"><div className="icon">🛡️</div><h3>Sin protectores</h3></div>
              ) : protectores.filter(p => !p.eliminado).map((prot, idx) => (
                <div key={prot.id} className="historial-item">
                  <div className="historial-item-header">
                    <div>
                      <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        #{prot.numero_en_historial || idx + 1} · {prot.modelo_dispositivo}
                        {prot.es_gratis && <span className="badge badge-gold">🎁 GRATIS</span>}
                      </div>
                      <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{prot.tipo_protector}</div>
                      <div className="historial-item-meta">
                        📅 {new Date(prot.fecha_hora).toLocaleString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.35rem' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => { setEditItem(prot); setModal('editProt'); }}>✏️</button>
                      <button className="btn btn-danger btn-sm" onClick={() => eliminarProtector(prot.id)}>🗑️</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TARJETA QR */}
          {tab === 'tarjeta' && (
            <div style={{ maxWidth: 420, margin: '0 auto' }}>
              <TarjetaSocio socio={socio} />
              <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                💡 El socio puede ver y descargar su tarjeta desde su panel
              </p>
            </div>
          )}
        </>
      )}

      {/* Modales */}
      {modal === 'reparacion' && (
        <ModalReparacion socioId={socio.id} onClose={() => setModal(null)}
          onGuardado={() => { setModal(null); cargarDatos(); mostrarMsg('success', '✅ Reparación añadida'); }} />
      )}
      {modal === 'editRep' && editItem && (
        <ModalReparacion socioId={socio.id} editData={editItem} onClose={() => { setModal(null); setEditItem(null); }}
          onGuardado={() => { setModal(null); setEditItem(null); cargarDatos(); mostrarMsg('success', '✅ Reparación actualizada'); }} />
      )}
      {modal === 'protector' && (
        <ModalProtector socioId={socio.id} protectoresPagados={estado.pagados} onClose={() => setModal(null)}
          onGuardado={() => { setModal(null); cargarDatos(); onActualizar(); mostrarMsg('success', '✅ Protector añadido'); }} />
      )}
      {modal === 'editProt' && editItem && (
        <ModalProtector socioId={socio.id} editData={editItem} protectoresPagados={estado.pagados} onClose={() => { setModal(null); setEditItem(null); }}
          onGuardado={() => { setModal(null); setEditItem(null); cargarDatos(); mostrarMsg('success', '✅ Protector actualizado'); }} />
      )}
    </div>
  );

  async function eliminarReparacion(id) {
    if (!window.confirm('¿Eliminar esta reparación?')) return;
    await supabase.from('reparaciones').delete().eq('id', id);
    cargarDatos();
    mostrarMsg('success', '✅ Reparación eliminada');
  }

  async function eliminarProtector(id) {
    if (!window.confirm('¿Eliminar este protector del historial?')) return;
    await supabase.from('protectores').update({ eliminado: true }).eq('id', id);
    cargarDatos();
    onActualizar();
    mostrarMsg('success', '✅ Protector eliminado');
  }
}

// ─── Modal añadir/editar reparación ───────────────────────
function ModalReparacion({ socioId, editData, onClose, onGuardado }) {
  const [form, setForm] = useState({
    modelo: editData?.modelo || '',
    reparacion: editData?.reparacion || '',
    precio: editData?.precio || '',
    observaciones: editData?.observaciones || '',
  });
  const [loading, setLoading] = useState(false);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    const payload = { ...form, precio: parseFloat(form.precio) || 0 };
    if (editData) {
      await supabase.from('reparaciones').update({ ...payload, actualizado_en: new Date().toISOString() }).eq('id', editData.id);
    } else {
      await supabase.from('reparaciones').insert({ ...payload, socio_id: socioId });
    }
    onGuardado();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">🔧 {editData ? 'Editar' : 'Añadir'} Reparación</div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Modelo *</label>
              <input className="form-control" placeholder="iPhone 14 Pro, Samsung S23..." value={form.modelo} onChange={e => set('modelo', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Precio (€) *</label>
              <input className="form-control" type="number" step="0.01" min="0" placeholder="0.00" value={form.precio} onChange={e => set('precio', e.target.value)} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Reparación realizada *</label>
            <input className="form-control" placeholder="Cambio de pantalla, batería, conector..." value={form.reparacion} onChange={e => set('reparacion', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Observaciones internas</label>
            <textarea className="form-control" rows={2} placeholder="Notas internas (no visibles al socio)" value={form.observaciones} onChange={e => set('observaciones', e.target.value)} />
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner"></span> : editData ? 'Guardar cambios' : 'Añadir reparación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Modal añadir/editar protector ────────────────────────
function ModalProtector({ socioId, editData, protectoresPagados, onClose, onGuardado }) {
  const [form, setForm] = useState({
    tipo_protector: editData?.tipo_protector || '',
    modelo_dispositivo: editData?.modelo_dispositivo || '',
    es_gratis: editData?.es_gratis || false,
  });
  const [loading, setLoading] = useState(false);

  // Sugerir automáticamente si el siguiente debe ser gratis
  const siguienteEsGratis = (protectoresPagados + 1) % 5 === 0;

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    if (editData) {
      await supabase.from('protectores').update(form).eq('id', editData.id);
    } else {
      await supabase.from('protectores').insert({ ...form, socio_id: socioId });
    }
    onGuardado();
  };

  const TIPOS = ['Cristal templado 2.5D', 'Cristal templado 3D', 'Hidrogel', 'Privacidad', 'Cámara', 'Otro'];

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">🛡️ {editData ? 'Editar' : 'Añadir'} Protector</div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        {!editData && siguienteEsGratis && (
          <div className="alert alert-warning">
            🎁 ¡Este es el protector premio! Se marcará automáticamente como gratis.
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Modelo del dispositivo *</label>
            <input className="form-control" placeholder="iPhone 14, Samsung A54..." value={form.modelo_dispositivo} onChange={e => set('modelo_dispositivo', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Tipo de protector *</label>
            <select className="form-control" value={form.tipo_protector} onChange={e => set('tipo_protector', e.target.value)} required>
              <option value="">Seleccionar tipo...</option>
              {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.es_gratis || (!editData && siguienteEsGratis)}
                onChange={e => set('es_gratis', e.target.checked)} />
              <span className="form-label" style={{ margin: 0 }}>🎁 Protector GRATIS (premio, no cuenta para el siguiente ciclo)</span>
            </label>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <span className="spinner"></span> : editData ? 'Guardar' : 'Añadir protector'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
