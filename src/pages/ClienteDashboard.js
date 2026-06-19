// ============================================================
// Panel del Socio/Cliente - EM Social Club
// ============================================================
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../App';
import Navbar from '../components/shared/Navbar';
import { TarjetaSocio } from '../components/shared/QRCode';
import SellosProtectores from '../components/shared/SellosProtectores';

const WA_EMPRESA = 'https://wa.me/34658884201';
const GOOGLE_REVIEWS = 'https://g.page/r/CXRa9A8LvlhREAE/review';

export default function ClienteDashboard() {
  const { socio } = useAuth();
  const [tab, setTab] = useState('inicio');
  const [reparaciones, setReparaciones] = useState([]);
  const [protectores, setProtectores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalPresupuesto, setModalPresupuesto] = useState(false);

  const cargar = useCallback(async () => {
    if (!socio) return;
    setLoading(true);
    const [{ data: rep }, { data: prot }] = await Promise.all([
      supabase.from('reparaciones').select('*').eq('socio_id', socio.id).order('fecha_hora', { ascending: false }),
      supabase.from('protectores').select('*').eq('socio_id', socio.id).eq('eliminado', false).order('fecha_hora', { ascending: false }),
    ]);
    setReparaciones(rep || []);
    setProtectores(prot || []);
    setLoading(false);
  }, [socio]);

  useEffect(() => { cargar(); }, [cargar]);

  if (!socio) {
    return (
      <div>
        <Navbar />
        <div className="loading-page">
          <div className="alert alert-warning" style={{ maxWidth: 400 }}>
            ⚠️ Tu cuenta no está vinculada a un número de socio.<br />
            Contacta con la tienda para completar tu registro.
          </div>
          <a href={WA_EMPRESA} className="btn btn-whatsapp" target="_blank" rel="noreferrer">
            💬 Contactar por WhatsApp
          </a>
        </div>
      </div>
    );
  }

  const numeroFormateado = `#${String(socio.numero_socio).padStart(6, '0')}`;

  return (
    <div>
      <Navbar />

      {/* Header bienvenida */}
      <div style={{ background: 'linear-gradient(135deg, var(--primary), var(--primary-light))', color: 'white', padding: '1.5rem' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <div style={{ fontSize: '0.8rem', opacity: 0.7, marginBottom: '0.25rem' }}>Bienvenido/a</div>
          <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{socio.nombre}</div>
          <div style={{ fontFamily: 'monospace', fontSize: '1rem', opacity: 0.8, letterSpacing: '1px' }}>{numeroFormateado}</div>
        </div>
      </div>

      {/* Botones de acción rápida */}
      <div style={{ background: 'white', borderBottom: '1px solid var(--border)', padding: '0.75rem 1.5rem' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <div className="acciones-cliente">
            <a href={WA_EMPRESA} target="_blank" rel="noreferrer" className="accion-btn">
              <span className="accion-icon">💬</span>
              <span className="accion-label">WhatsApp</span>
            </a>
            <button className="accion-btn" onClick={() => setModalPresupuesto(true)}>
              <span className="accion-icon">📋</span>
              <span className="accion-label">Presupuesto</span>
            </button>
            <a href={GOOGLE_REVIEWS} target="_blank" rel="noreferrer" className="accion-btn">
              <span className="accion-icon">⭐</span>
              <span className="accion-label">Reseña Google</span>
            </a>
          </div>
        </div>
      </div>

      {/* Tabs de navegación */}
      <div style={{ padding: '1rem 1.5rem 0', maxWidth: 700, margin: '0 auto' }}>
        <div className="tabs">
          {[
            { id: 'inicio', label: '🏠 Inicio' },
            { id: 'reparaciones', label: `🔧 Reparaciones (${reparaciones.length})` },
            { id: 'protectores', label: `🛡️ Protectores (${protectores.length})` },
            { id: 'tarjeta', label: '💳 Mi tarjeta' },
          ].map(t => (
            <button key={t.id} className={`tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="page-content" style={{ maxWidth: 700 }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <div className="spinner spinner-dark" style={{ margin: '0 auto' }}></div>
          </div>
        ) : (
          <>
            {/* INICIO */}
            {tab === 'inicio' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Estado protectores */}
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">🛡️ Mis protectores</div>
                  </div>
                  <SellosProtectores protectores={protectores} />
                </div>

                {/* Última reparación */}
                {reparaciones[0] && (
                  <div className="card">
                    <div className="card-header">
                      <div className="card-title">🔧 Última reparación</div>
                    </div>
                    <div>
                      <div style={{ fontWeight: 700 }}>{reparaciones[0].modelo}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '0.25rem 0' }}>{reparaciones[0].reparacion}</div>
                      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginTop: '0.5rem' }}>
                        <span style={{ fontWeight: 800, color: 'var(--accent)', fontSize: '1.1rem' }}>{reparaciones[0].precio}€</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {new Date(reparaciones[0].fecha_hora).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Info socio */}
                <div className="card">
                  <div className="card-header">
                    <div className="card-title">👤 Mis datos</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <div><span style={{ color: 'var(--text-muted)' }}>Nº socio: </span><strong style={{ fontFamily: 'monospace', color: 'var(--accent)', fontSize: '1rem' }}>{numeroFormateado}</strong></div>
                    <div><span style={{ color: 'var(--text-muted)' }}>Teléfono: </span>{socio.telefono}</div>
                    <div><span style={{ color: 'var(--text-muted)' }}>Email: </span>{socio.email}</div>
                    <div><span style={{ color: 'var(--text-muted)' }}>Socio desde: </span>{new Date(socio.fecha_alta).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}</div>
                  </div>
                </div>
              </div>
            )}

            {/* REPARACIONES */}
            {tab === 'reparaciones' && (
              <div>
                {reparaciones.length === 0 ? (
                  <div className="empty-state">
                    <div className="icon">🔧</div>
                    <h3>Sin reparaciones</h3>
                    <p>Tus reparaciones aparecerán aquí cuando la tienda las registre.</p>
                    <a href={WA_EMPRESA} target="_blank" rel="noreferrer" className="btn btn-whatsapp" style={{ marginTop: '1rem' }}>
                      💬 Contactar con la tienda
                    </a>
                  </div>
                ) : reparaciones.map(rep => (
                  <div key={rep.id} className="card" style={{ marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: 700 }}>{rep.modelo}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '0.25rem 0' }}>{rep.reparacion}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          📅 {new Date(rep.fecha_hora).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
                        </div>
                      </div>
                      <span style={{ fontWeight: 800, color: 'var(--accent)', fontSize: '1.15rem' }}>{rep.precio}€</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* PROTECTORES */}
            {tab === 'protectores' && (
              <div>
                <div className="card" style={{ marginBottom: '1rem' }}>
                  <div className="card-header">
                    <div className="card-title">📊 Estado de mis protectores</div>
                  </div>
                  <SellosProtectores protectores={protectores} />
                </div>

                {protectores.length === 0 ? (
                  <div className="empty-state">
                    <div className="icon">🛡️</div>
                    <h3>Sin protectores</h3>
                    <p>Cada protector que pongas en la tienda aparecerá aquí. ¡El 5º es GRATIS!</p>
                  </div>
                ) : protectores.map((prot, idx) => (
                  <div key={prot.id} className="card" style={{ marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          #{idx + 1} · {prot.modelo_dispositivo}
                          {prot.es_gratis && <span className="badge badge-gold">🎁 Gratis</span>}
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '0.25rem 0' }}>
                          {prot.tipo_protector}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          📅 {new Date(prot.fecha_hora).toLocaleDateString('es-ES', { day: '2-digit', month: 'long', year: 'numeric' })}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TARJETA QR */}
            {tab === 'tarjeta' && (
              <div>
                <TarjetaSocio socio={socio} />
                <div className="card" style={{ marginTop: '1rem', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                    Muestra este QR o número en la tienda para identificarte
                  </p>
                  <div className="numero-socio-badge">{numeroFormateado}</div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal presupuesto */}
      {modalPresupuesto && (
        <ModalPresupuesto onClose={() => setModalPresupuesto(false)} socio={socio} />
      )}
    </div>
  );
}

// ─── Modal formulario de presupuesto ──────────────────────
function ModalPresupuesto({ onClose, socio }) {
  const [form, setForm] = useState({ modelo: '', color: '', fallo: '', consulta: '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const enviarWhatsApp = (e) => {
    e.preventDefault();
    const msg = `Hola, soy ${socio.nombre} (socio ${String(socio.numero_socio).padStart(6, '0')}).

📱 *Solicitud de presupuesto*
• Modelo: ${form.modelo}
• Color: ${form.color}
• Fallo: ${form.fallo}
• Consulta: ${form.consulta}`;

    const url = `${WA_EMPRESA}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">📋 Pedir presupuesto</div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={enviarWhatsApp}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Modelo del dispositivo *</label>
              <input className="form-control" placeholder="iPhone 14, Samsung A54..." value={form.modelo} onChange={e => set('modelo', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Color *</label>
              <input className="form-control" placeholder="Negro, blanco, azul..." value={form.color} onChange={e => set('color', e.target.value)} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Fallo o avería *</label>
            <input className="form-control" placeholder="Pantalla rota, no carga, cámara..." value={form.fallo} onChange={e => set('fallo', e.target.value)} required />
          </div>
          <div className="form-group">
            <label className="form-label">Consulta adicional (máx. 200 caracteres)</label>
            <textarea className="form-control" rows={3} placeholder="Describe el problema con más detalle..."
              maxLength={200} value={form.consulta} onChange={e => set('consulta', e.target.value)} />
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'right' }}>
              {form.consulta.length}/200
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-whatsapp">
              💬 Enviar por WhatsApp
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
