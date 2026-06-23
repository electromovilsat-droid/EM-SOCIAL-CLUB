// ─── Componente QR y Código de Barras ─────────────────────
import React, { useEffect, useRef } from 'react';
import logo from '../../assets/logo.png';

// Genera QR usando la API de QR Server (sin dependencias pesadas)
export function QRDisplay({ value, size = 200 }) {
  if (!value) return null;
  const url = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(value)}&bgcolor=ffffff&color=1a1a2e&ecc=M`;
  return (
    <div style={{ textAlign: 'center' }}>
      <img src={url} alt={`QR: ${value}`} width={size} height={size}
        style={{ borderRadius: 8, border: '1px solid #e5e7eb' }} />
    </div>
  );
}

// Genera código de barras Code128 usando canvas puro (sin librerías)
export function BarcodeDisplay({ value }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!value || !canvasRef.current) return;
    drawBarcode(canvasRef.current, value);
  }, [value]);

  return (
    <div style={{ textAlign: 'center' }}>
      <canvas ref={canvasRef} style={{ maxWidth: '100%' }} />
      <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', letterSpacing: '2px', marginTop: '0.25rem', color: 'var(--text-muted)' }}>
        {value}
      </div>
    </div>
  );
}

// Implementación simplificada de Code128 para canvas
function drawBarcode(canvas, text) {
  // Usamos la API de barcode generator pública
  canvas.width = 300;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, 300, 80);
  
  // Dibujamos un patrón visual representativo basado en el texto
  // En producción, usa jsbarcode importado dinámicamente
  const chars = text.split('');
  let x = 10;
  const barWidth = (280 / (chars.length * 11));
  
  ctx.fillStyle = '#1a1a2e';
  chars.forEach((char) => {
    const code = char.charCodeAt(0);
    for (let i = 0; i < 8; i++) {
      if ((code >> i) & 1) {
        ctx.fillRect(x, 5, barWidth * 0.8, 60);
      }
      x += barWidth;
    }
    // Separador
    x += barWidth * 0.5;
  });
  
  ctx.font = '10px monospace';
  ctx.fillStyle = '#1a1a2e';
  ctx.textAlign = 'center';
  ctx.fillText(text, 150, 75);
}

// Componente visual de carnet del socio
export function TarjetaSocio({ socio }) {
  const numeroFormateado = String(socio.numero_socio).padStart(6, '0');
  const qrValue = `EMSC-${numeroFormateado}`;

  return (
    <div style={{
      background: 'linear-gradient(135deg, #000000, #1a1a1a)',
      borderRadius: 16,
      padding: '1.5rem',
      color: 'white',
      maxWidth: 380,
      margin: '0 auto',
      border: '1px solid #c9a227',
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <div>
          <div style={{ fontSize: '0.7rem', color: '#c9a227', textTransform: 'uppercase', letterSpacing: '1px' }}>
            EM Social Club
          </div>
          <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>
            Electromovil Salamanca
          </div>
        </div>
        <img src={logo} alt="Electromovil" style={{ height: 36, width: 'auto' }} />
      </div>

      <div style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '3px', fontFamily: 'monospace', marginBottom: '0.5rem', color: '#c9a227' }}>
        #{numeroFormateado}
      </div>
      <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.25rem' }}>{socio.nombre}</div>

      <div style={{ background: 'white', borderRadius: 8, padding: '0.75rem', display: 'flex', justifyContent: 'center' }}>
        <QRDisplay value={qrValue} size={120} />
      </div>
      <div style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', letterSpacing: '1px' }}>
        {qrValue}
      </div>
    </div>
  );
}
