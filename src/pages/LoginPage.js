// ============================================================
// Página de Login - EM Social Club
// ============================================================
import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import logo from '../assets/logo.png';

export default function LoginPage() {
  const [tab, setTab] = useState('login');       // 'login' | 'reset'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) setError(err.message === 'Invalid login credentials'
      ? 'Email o contraseña incorrectos' : err.message);
    setLoading(false);
  };

  const handleReset = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password',
    });
    if (err) setError(err.message);
    else setSuccess('Te hemos enviado un email para restablecer tu contraseña.');
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <img src={logo} alt="Electromovil Salamanca" className="auth-logo-img" />
          <h1>EM Social Club</h1>
          <p>Electromovil Salamanca C.B.</p>
        </div>

        <div className="tabs">
          <button className={`tab ${tab === 'login' ? 'active' : ''}`} onClick={() => { setTab('login'); setError(''); setSuccess(''); }}>
            Acceder
          </button>
          <button className={`tab ${tab === 'reset' ? 'active' : ''}`} onClick={() => { setTab('reset'); setError(''); setSuccess(''); }}>
            Recuperar contraseña
          </button>
        </div>

        {error && <div className="alert alert-error">⚠️ {error}</div>}
        {success && <div className="alert alert-success">✅ {success}</div>}

        {tab === 'login' ? (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input className="form-control" type="email" placeholder="tu@email.com"
                value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input className="form-control" type="password" placeholder="••••••••"
                value={password} onChange={e => setPassword(e.target.value)} required />
            </div>
            <button className="btn btn-primary btn-full btn-lg" type="submit" disabled={loading}>
              {loading ? <><span className="spinner"></span> Entrando...</> : 'Entrar'}
            </button>
            <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              ¿No tienes cuenta? Pide a la tienda que te registre como socio.
            </p>
          </form>
        ) : (
          <form onSubmit={handleReset}>
            <div className="form-group">
              <label className="form-label">Email de tu cuenta</label>
              <input className="form-control" type="email" placeholder="tu@email.com"
                value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={loading}>
              {loading ? <><span className="spinner"></span> Enviando...</> : 'Enviar email de recuperación'}
            </button>
          </form>
        )}

        <div style={{ marginTop: '2rem', textAlign: 'center', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            🔒 Tus datos están protegidos y son privados
          </p>
        </div>
      </div>
    </div>
  );
}
