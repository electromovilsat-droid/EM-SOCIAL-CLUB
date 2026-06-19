// ─── Componente de sellos y progreso de protectores ────────
import React from 'react';

// Calcula cuántos pagados tiene y cuántos le faltan para el próximo gratis
export function calcularEstadoProtectores(protectores) {
  const activos = (protectores || []).filter(p => !p.eliminado);
  const pagados = activos.filter(p => !p.es_gratis).length;
  const gratis = activos.filter(p => p.es_gratis).length;
  
  // Cada 4 pagados → el 5º es gratis (múltiplos de 5 en el total pagados)
  const posicionEnCiclo = pagados % 5; // 0,1,2,3,4
  const faltanParaPremio = posicionEnCiclo === 0 && pagados > 0 ? 0 : (5 - posicionEnCiclo) % 5;
  const tienePremio = pagados > 0 && posicionEnCiclo === 0;

  return { pagados, gratis, total: activos.length, faltanParaPremio: faltanParaPremio === 0 && !tienePremio ? 5 : faltanParaPremio, tienePremio };
}

export default function SellosProtectores({ protectores = [], compact = false }) {
  const { pagados, faltanParaPremio, tienePremio } = calcularEstadoProtectores(protectores);

  // Mostramos el ciclo actual (4 celdas + 1 premio)
  const cicloActual = pagados % 5; // cuántos del ciclo actual
  const CICLO = 5;

  if (compact) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <div className="sellos-container" style={{ margin: 0 }}>
          {Array.from({ length: CICLO }).map((_, i) => {
            let cls = 'sello vacio';
            if (tienePremio && i < 4) cls = 'sello activo';
            else if (!tienePremio && i < cicloActual) cls = 'sello activo';
            if (i === 4) cls = tienePremio ? 'sello premio' : 'sello vacio';
            return (
              <div key={i} className={cls}>
                {i === 4 ? '🎁' : (cls.includes('activo') ? '✓' : '')}
              </div>
            );
          })}
        </div>
        {tienePremio ? (
          <span className="badge badge-gold">¡PREMIO!</span>
        ) : (
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Faltan {faltanParaPremio}
          </span>
        )}
      </div>
    );
  }

  return (
    <div>
      {tienePremio && (
        <div className="premio-banner">
          <div className="icon">🎁</div>
          <div className="texto">
            <div className="titulo">¡Tienes un protector GRATIS disponible!</div>
            <div className="subtitulo">Muestra esta pantalla en la tienda</div>
          </div>
        </div>
      )}

      {!tienePremio && (
        <div className="alert alert-info" style={{ marginBottom: '0.75rem' }}>
          📊 Te {faltanParaPremio === 1 ? 'falta' : 'faltan'} <strong>{faltanParaPremio} protector{faltanParaPremio !== 1 ? 'es' : ''}</strong> para el próximo gratis
        </div>
      )}

      <div className="progress-container">
        <div className="progress-label">
          <span>Ciclo actual</span>
          <span>{cicloActual}/{CICLO - 1} pagados</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${(cicloActual / (CICLO - 1)) * 100}%` }}></div>
        </div>
      </div>

      <div className="sellos-container">
        {Array.from({ length: CICLO }).map((_, i) => {
          let cls = 'sello vacio';
          if (tienePremio && i < 4) cls = 'sello activo';
          else if (!tienePremio && i < cicloActual) cls = 'sello activo';
          if (i === 4) cls = tienePremio ? 'sello premio' : 'sello vacio';
          return (
            <div key={i} className={cls} title={i === 4 ? 'Premio gratis' : `Protector ${i + 1}`}>
              {i === 4 ? '🎁' : (cls.includes('activo') ? '✓' : i + 1)}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
        <div className="stat-card" style={{ flex: 1, minWidth: 100 }}>
          <div className="stat-number" style={{ fontSize: '1.5rem' }}>{pagados}</div>
          <div className="stat-label">Pagados totales</div>
        </div>
        <div className="stat-card" style={{ flex: 1, minWidth: 100 }}>
          <div className="stat-number" style={{ fontSize: '1.5rem', color: 'var(--gold)' }}>{Math.floor(pagados / 4)}</div>
          <div className="stat-label">Gratis recibidos</div>
        </div>
      </div>
    </div>
  );
}
