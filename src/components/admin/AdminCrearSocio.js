// ─── Formulario de creación de socio ──────────────────────
import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function AdminCrearSocio({ onCreado }) {
  const [form, setForm] = useState({ nombre: '', telefono: '', email: '', password: '', notas_admin: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess(''); setLoading(true);

    try {
      // 1. Crear usuario en Supabase Auth
      const { data: authData, error: authErr } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          data: { rol: 'socio', nombre: form.nombre },
          emailRedirectTo: undefined,
        }
      });
      if (authErr) throw new Error(authErr.message);

      // 2. Crear registro en tabla socios
      const { data: socioData, error: socioErr } = await supabase
        .from('socios')
        .insert({
          nombre: form.nombre,
          telefono: form.telefono,
          email: form.email,
          user_id: authData.user?.id || null,
          notas_admin: form.notas_admin || null,
        })
        .select()
        .single();

      if (socioErr) throw new Error(socioErr.message);

      // 3. Registrar acción en historial
      await supabase.from('historial_acciones').insert({
        socio_id: socioData.id,
        tipo_accion: 'crear_socio',
        descripcion: `Nuevo socio creado: ${form.nombre}`,
        datos_extra: { telefono: form.telefono, email: form.email },
      });

      setSuccess(`✅ Socio #${String(socioData.numero_socio).padStart(6, '0')} creado correctamente.`);
      setForm({ nombre: '', telefono: '', email: '', password: '', notas_admin: '' });
      setTimeout(() => onCreado(socioData), 1500);
    } catch (err) {
      if (err.message.includes('already registered')) setError('Este email ya está registrado.');
      else if (err.message.includes('duplicate key') && err.message.includes('telefono')) setError('Este teléfono ya existe.');
      else setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="page-content" style={{ maxWidth: 600 }}>
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>➕ Crear nuevo socio</h2>

      {error && <div className="alert alert-error">⚠️ {error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nombre completo *</label>
            <input className="form-control" placeholder="Nombre y apellidos"
              value={form.nombre} onChange={e => set('nombre', e.target.value)} required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Teléfono móvil * (único)</label>
              <input className="form-control" type="tel" placeholder="600123456"
                value={form.telefono} onChange={e => set('telefono', e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Email * (para acceso)</label>
              <input className="form-control" type="email" placeholder="socio@email.com"
                value={form.email} onChange={e => set('email', e.target.value)} required />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña inicial *</label>
            <input className="form-control" type="password" placeholder="Mínimo 6 caracteres"
              value={form.password} onChange={e => set('password', e.target.value)} required minLength={6} />
            <div className="form-error" style={{ color: 'var(--text-muted)' }}>
              💡 El socio podrá cambiarla después desde su perfil o recuperándola por email
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Notas internas (opcional)</label>
            <textarea className="form-control" rows={2} placeholder="Observaciones para el administrador (no visibles al socio)"
              value={form.notas_admin} onChange={e => set('notas_admin', e.target.value)} />
          </div>

          <div className="modal-footer" style={{ padding: 0, border: 0, marginTop: '1rem' }}>
            <button className="btn btn-primary btn-lg" type="submit" disabled={loading}>
              {loading ? <><span className="spinner"></span> Creando...</> : '✓ Crear socio'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
