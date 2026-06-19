-- ============================================================
-- EM SOCIAL CLUB - Electromovil Salamanca C.B.
-- Schema completo para Supabase
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── TABLA: socios ─────────────────────────────────────────
CREATE TABLE socios (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  numero_socio  SERIAL UNIQUE NOT NULL,
  nombre        TEXT NOT NULL,
  telefono      TEXT UNIQUE NOT NULL,
  email         TEXT UNIQUE NOT NULL,
  fecha_alta    TIMESTAMPTZ DEFAULT NOW(),
  activo        BOOLEAN DEFAULT TRUE,
  user_id       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  notas_admin   TEXT
);

-- ─── TABLA: reparaciones ───────────────────────────────────
CREATE TABLE reparaciones (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  socio_id      UUID NOT NULL REFERENCES socios(id) ON DELETE CASCADE,
  fecha_hora    TIMESTAMPTZ DEFAULT NOW(),
  modelo        TEXT NOT NULL,
  reparacion    TEXT NOT NULL,
  precio        NUMERIC(10,2) NOT NULL DEFAULT 0,
  observaciones TEXT,
  creado_por    UUID REFERENCES auth.users(id),
  actualizado_en TIMESTAMPTZ DEFAULT NOW()
);

-- ─── TABLA: protectores ────────────────────────────────────
CREATE TABLE protectores (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  socio_id            UUID NOT NULL REFERENCES socios(id) ON DELETE CASCADE,
  fecha_hora          TIMESTAMPTZ DEFAULT NOW(),
  tipo_protector      TEXT NOT NULL,
  modelo_dispositivo  TEXT NOT NULL,
  es_gratis           BOOLEAN DEFAULT FALSE,
  numero_en_historial INTEGER,
  creado_por          UUID REFERENCES auth.users(id),
  eliminado           BOOLEAN DEFAULT FALSE
);

-- ─── TABLA: historial_acciones ─────────────────────────────
CREATE TABLE historial_acciones (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id    UUID REFERENCES auth.users(id),
  socio_id    UUID REFERENCES socios(id) ON DELETE SET NULL,
  tipo_accion TEXT NOT NULL,
  descripcion TEXT,
  datos_extra JSONB,
  fecha_hora  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── TABLA: configuracion ──────────────────────────────────
CREATE TABLE configuracion (
  clave       TEXT PRIMARY KEY,
  valor       TEXT NOT NULL,
  descripcion TEXT
);

INSERT INTO configuracion (clave, valor, descripcion) VALUES
  ('whatsapp_empresa', 'https://wa.me/34658884201', 'WhatsApp de Electromovil'),
  ('google_reviews', 'https://g.page/r/CXRa9A8LvlhREAE/review', 'Link de reseñas Google'),
  ('protectores_para_premio', '5', 'Cada N protectores, el 5o es gratis'),
  ('nombre_empresa', 'Electromovil Salamanca C.B.', 'Nombre empresa');

-- ─── VISTA: resumen_protectores ────────────────────────────
CREATE OR REPLACE VIEW resumen_protectores AS
SELECT
  s.id AS socio_id,
  s.numero_socio,
  s.nombre,
  COUNT(p.id) FILTER (WHERE p.eliminado = FALSE) AS total_protectores,
  COUNT(p.id) FILTER (WHERE p.es_gratis = FALSE AND p.eliminado = FALSE) AS protectores_pagados,
  COUNT(p.id) FILTER (WHERE p.es_gratis = TRUE AND p.eliminado = FALSE) AS protectores_gratis,
  (4 - (COUNT(p.id) FILTER (WHERE p.es_gratis = FALSE AND p.eliminado = FALSE) % 5)) % 5 AS faltan_para_premio,
  CASE
    WHEN COUNT(p.id) FILTER (WHERE p.es_gratis = FALSE AND p.eliminado = FALSE) > 0
      AND (COUNT(p.id) FILTER (WHERE p.es_gratis = FALSE AND p.eliminado = FALSE) % 5) = 0
    THEN TRUE ELSE FALSE
  END AS tiene_premio_disponible
FROM socios s
LEFT JOIN protectores p ON p.socio_id = s.id
GROUP BY s.id, s.numero_socio, s.nombre;

-- ─── ROW LEVEL SECURITY ────────────────────────────────────
ALTER TABLE socios ENABLE ROW LEVEL SECURITY;
ALTER TABLE reparaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE protectores ENABLE ROW LEVEL SECURITY;
ALTER TABLE historial_acciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE configuracion ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION es_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM auth.users
    WHERE id = auth.uid()
    AND raw_user_meta_data->>'rol' = 'admin'
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Políticas socios
CREATE POLICY "admin_socios_all" ON socios FOR ALL TO authenticated USING (es_admin()) WITH CHECK (es_admin());
CREATE POLICY "socio_ver_propio" ON socios FOR SELECT TO authenticated USING (user_id = auth.uid());

-- Políticas reparaciones
CREATE POLICY "admin_reparaciones_all" ON reparaciones FOR ALL TO authenticated USING (es_admin()) WITH CHECK (es_admin());
CREATE POLICY "socio_ver_reparaciones" ON reparaciones FOR SELECT TO authenticated
  USING (socio_id IN (SELECT id FROM socios WHERE user_id = auth.uid()));

-- Políticas protectores
CREATE POLICY "admin_protectores_all" ON protectores FOR ALL TO authenticated USING (es_admin()) WITH CHECK (es_admin());
CREATE POLICY "socio_ver_protectores" ON protectores FOR SELECT TO authenticated
  USING (socio_id IN (SELECT id FROM socios WHERE user_id = auth.uid()));

-- Políticas historial
CREATE POLICY "admin_historial_all" ON historial_acciones FOR ALL TO authenticated USING (es_admin()) WITH CHECK (es_admin());

-- Políticas configuracion
CREATE POLICY "todos_leer_config" ON configuracion FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "admin_config_all" ON configuracion FOR ALL TO authenticated USING (es_admin()) WITH CHECK (es_admin());

-- ─── ÍNDICES ───────────────────────────────────────────────
CREATE INDEX idx_socios_telefono ON socios(telefono);
CREATE INDEX idx_socios_email ON socios(email);
CREATE INDEX idx_socios_numero ON socios(numero_socio);
CREATE INDEX idx_socios_user_id ON socios(user_id);
CREATE INDEX idx_reparaciones_socio ON reparaciones(socio_id);
CREATE INDEX idx_protectores_socio ON protectores(socio_id);

-- ─── TRIGGER: numerar protectores por socio ────────────────
CREATE OR REPLACE FUNCTION set_numero_protector()
RETURNS TRIGGER AS $$
DECLARE v_total INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_total FROM protectores
  WHERE socio_id = NEW.socio_id AND eliminado = FALSE;
  NEW.numero_en_historial := v_total + 1;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_numero_protector
  BEFORE INSERT ON protectores
  FOR EACH ROW EXECUTE FUNCTION set_numero_protector();

-- ─── INSTRUCCIÓN POST-INSTALACIÓN ──────────────────────────
-- Tras crear el usuario admin en Supabase Auth, ejecutar:
-- UPDATE auth.users 
-- SET raw_user_meta_data = jsonb_set(
--   COALESCE(raw_user_meta_data, '{}'::jsonb),
--   '{rol}', '"admin"'
-- )
-- WHERE email = 'admin@electromovil.com';
