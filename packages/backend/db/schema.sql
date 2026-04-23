-- ============================================
-- PRONTOWORK - Esquema inicial de base de datos
-- PostgreSQL 15+ con extensión PostGIS
-- ============================================

-- Habilitar extensión geoespacial
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENUMERACIONES (tipos controlados)
-- ============================================

CREATE TYPE tipo_usuario AS ENUM ('trabajador', 'empleador', 'admin');

CREATE TYPE estado_verificacion AS ENUM (
  'pendiente', 'verificado', 'rechazado'
);

CREATE TYPE estado_oferta AS ENUM (
  'borrador', 'publicada', 'en_curso', 'completada', 'cancelada'
);

CREATE TYPE estado_postulacion AS ENUM (
  'enviada', 'revisada', 'aceptada', 'rechazada'
);

CREATE TYPE estado_contratacion AS ENUM (
  'activa', 'completada', 'cancelada', 'en_disputa'
);

CREATE TYPE categoria_trabajo AS ENUM (
  'limpieza', 'construccion', 'domicilios', 'cuidado',
  'eventos', 'carga', 'tecnologia', 'educacion', 'otro'
);

-- ============================================
-- TABLA: usuarios
-- Entidad central del sistema
-- ============================================

CREATE TABLE usuarios (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre          VARCHAR(100) NOT NULL,
  email           VARCHAR(255) UNIQUE,
  telefono        VARCHAR(20) UNIQUE NOT NULL,
  password_hash   VARCHAR(255) NOT NULL,
  tipo            tipo_usuario NOT NULL DEFAULT 'trabajador',
  verificado      estado_verificacion NOT NULL DEFAULT 'pendiente',
  activo          BOOLEAN NOT NULL DEFAULT true,
  token_reset     VARCHAR(255),           -- Token recuperación contraseña
  token_expira    TIMESTAMPTZ,
  ultimo_acceso   TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para búsquedas frecuentes
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_telefono ON usuarios(telefono);
CREATE INDEX idx_usuarios_tipo ON usuarios(tipo);

-- ============================================
-- TABLA: perfiles_trabajador
-- Extiende usuarios con datos específicos del trabajador
-- ============================================

CREATE TABLE perfiles_trabajador (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id          UUID NOT NULL UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
  foto_url            VARCHAR(500),
  cedula_numero       VARCHAR(20),
  cedula_foto_url     VARCHAR(500),        -- Para verificación KYC
  selfie_url          VARCHAR(500),        -- Para verificación KYC
  habilidades         TEXT[],              -- Array: ['plomería', 'pintura']
  descripcion         TEXT,
  experiencia_años    SMALLINT DEFAULT 0,
  disponible          BOOLEAN NOT NULL DEFAULT true,
  -- Ubicación preferida de trabajo (PostGIS)
  ubicacion           GEOGRAPHY(POINT, 4326),
  ciudad              VARCHAR(100),
  calificacion_prom   DECIMAL(3,2) DEFAULT 0.00,
  total_trabajos      INTEGER DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_trabajador_usuario ON perfiles_trabajador(usuario_id);
-- Índice espacial para búsquedas geográficas (clave para rendimiento)
CREATE INDEX idx_trabajador_ubicacion ON perfiles_trabajador USING GIST(ubicacion);

-- ============================================
-- TABLA: perfiles_empleador
-- Extiende usuarios con datos específicos del empleador
-- ============================================

CREATE TABLE perfiles_empleador (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id          UUID NOT NULL UNIQUE REFERENCES usuarios(id) ON DELETE CASCADE,
  foto_url            VARCHAR(500),
  empresa_nombre      VARCHAR(200),
  nit                 VARCHAR(20),
  sector              VARCHAR(100),
  descripcion         TEXT,
  sitio_web           VARCHAR(300),
  calificacion_prom   DECIMAL(3,2) DEFAULT 0.00,
  total_contrataciones INTEGER DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_empleador_usuario ON perfiles_empleador(usuario_id);

-- ============================================
-- TABLA: ofertas_trabajo
-- Publicaciones de empleadores
-- ============================================

CREATE TABLE ofertas_trabajo (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  empleador_id      UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  titulo            VARCHAR(200) NOT NULL,
  descripcion       TEXT NOT NULL,
  categoria         categoria_trabajo NOT NULL,
  estado            estado_oferta NOT NULL DEFAULT 'borrador',
  -- Pago
  pago_monto        DECIMAL(12,2) NOT NULL,
  pago_tipo         VARCHAR(20) NOT NULL DEFAULT 'hora', -- 'hora' | 'dia' | 'tarea'
  pago_moneda       CHAR(3) NOT NULL DEFAULT 'COP',
  -- Ubicación (PostGIS)
  ubicacion         GEOGRAPHY(POINT, 4326) NOT NULL,
  direccion         VARCHAR(300),
  ciudad            VARCHAR(100) NOT NULL,
  -- Tiempo
  fecha_inicio      TIMESTAMPTZ,
  duracion_horas    SMALLINT,
  personas_requeridas SMALLINT NOT NULL DEFAULT 1,
  -- Metadatos
  vistas            INTEGER DEFAULT 0,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  publicada_at      TIMESTAMPTZ
);

CREATE INDEX idx_oferta_empleador ON ofertas_trabajo(empleador_id);
CREATE INDEX idx_oferta_estado ON ofertas_trabajo(estado);
CREATE INDEX idx_oferta_categoria ON ofertas_trabajo(categoria);
-- Índice espacial: crítico para búsqueda geolocalizada en < 2 segundos
CREATE INDEX idx_oferta_ubicacion ON ofertas_trabajo USING GIST(ubicacion);

-- ============================================
-- TABLA: postulaciones
-- Trabajador aplica a una oferta
-- ============================================

CREATE TABLE postulaciones (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  oferta_id       UUID NOT NULL REFERENCES ofertas_trabajo(id) ON DELETE CASCADE,
  trabajador_id   UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  estado          estado_postulacion NOT NULL DEFAULT 'enviada',
  mensaje         TEXT,                   -- Carta de presentación opcional
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Un trabajador solo puede postularse una vez por oferta
  UNIQUE(oferta_id, trabajador_id)
);

CREATE INDEX idx_postulacion_oferta ON postulaciones(oferta_id);
CREATE INDEX idx_postulacion_trabajador ON postulaciones(trabajador_id);
CREATE INDEX idx_postulacion_estado ON postulaciones(estado);

-- ============================================
-- TABLA: contrataciones
-- Registro activo cuando empleador acepta trabajador
-- ============================================

CREATE TABLE contrataciones (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  postulacion_id        UUID NOT NULL UNIQUE REFERENCES postulaciones(id),
  estado                estado_contratacion NOT NULL DEFAULT 'activa',
  fecha_inicio          TIMESTAMPTZ,
  fecha_fin_real        TIMESTAMPTZ,
  -- Confirmación bilateral de finalización
  trabajador_confirmo   BOOLEAN DEFAULT false,
  empleador_confirmo    BOOLEAN DEFAULT false,
  -- Pago
  pago_monto_final      DECIMAL(12,2),
  pago_estado           VARCHAR(20) DEFAULT 'pendiente', -- 'pendiente'|'procesando'|'completado'|'fallido'
  pago_referencia       VARCHAR(100),    -- ID transacción Nequi/Wompi
  pago_plataforma       VARCHAR(50),     -- 'nequi'|'daviplata'|'wompi'
  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_contratacion_postulacion ON contrataciones(postulacion_id);
CREATE INDEX idx_contratacion_estado ON contrataciones(estado);
CREATE INDEX idx_contratacion_pago_estado ON contrataciones(pago_estado);

-- ============================================
-- TABLA: calificaciones
-- Evaluación mutua al finalizar una contratación
-- ============================================

CREATE TABLE calificaciones (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contratacion_id   UUID NOT NULL REFERENCES contrataciones(id) ON DELETE CASCADE,
  evaluador_id      UUID NOT NULL REFERENCES usuarios(id),
  evaluado_id       UUID NOT NULL REFERENCES usuarios(id),
  puntuacion        SMALLINT NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
  comentario        TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  -- Solo una calificación por dirección en cada contratación
  UNIQUE(contratacion_id, evaluador_id)
);

CREATE INDEX idx_calificacion_contratacion ON calificaciones(contratacion_id);
CREATE INDEX idx_calificacion_evaluado ON calificaciones(evaluado_id);

-- ============================================
-- TABLA: mensajes
-- Chat entre trabajador y empleador en una contratación
-- ============================================

CREATE TABLE mensajes (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contratacion_id   UUID NOT NULL REFERENCES contrataciones(id) ON DELETE CASCADE,
  emisor_id         UUID NOT NULL REFERENCES usuarios(id),
  receptor_id       UUID NOT NULL REFERENCES usuarios(id),
  contenido         TEXT NOT NULL,
  tipo              VARCHAR(20) DEFAULT 'texto',  -- 'texto'|'ubicacion'|'sistema'
  leido             BOOLEAN DEFAULT false,
  leido_at          TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_mensaje_contratacion ON mensajes(contratacion_id);
CREATE INDEX idx_mensaje_emisor ON mensajes(emisor_id);
CREATE INDEX idx_mensaje_leido ON mensajes(leido) WHERE leido = false;

-- ============================================
-- TABLA: logs_auditoria
-- Cumplimiento Ley 1581 - registro de acciones críticas
-- ============================================

CREATE TABLE logs_auditoria (
  id            BIGSERIAL PRIMARY KEY,
  usuario_id    UUID REFERENCES usuarios(id),
  accion        VARCHAR(100) NOT NULL,   -- 'login'|'pago'|'verificacion'|'datos_accedidos'
  entidad       VARCHAR(50),             -- Tabla afectada
  entidad_id    UUID,
  ip_address    INET,
  user_agent    TEXT,
  metadata      JSONB,                   -- Datos adicionales flexibles
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_log_usuario ON logs_auditoria(usuario_id);
CREATE INDEX idx_log_accion ON logs_auditoria(accion);
CREATE INDEX idx_log_fecha ON logs_auditoria(created_at);

-- ============================================
-- FUNCIÓN: actualizar updated_at automáticamente
-- ============================================

CREATE OR REPLACE FUNCTION actualizar_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger a todas las tablas con updated_at
CREATE TRIGGER trg_usuarios_updated
  BEFORE UPDATE ON usuarios
  FOR EACH ROW EXECUTE FUNCTION actualizar_updated_at();

CREATE TRIGGER trg_perfiles_trabajador_updated
  BEFORE UPDATE ON perfiles_trabajador
  FOR EACH ROW EXECUTE FUNCTION actualizar_updated_at();

CREATE TRIGGER trg_perfiles_empleador_updated
  BEFORE UPDATE ON perfiles_empleador
  FOR EACH ROW EXECUTE FUNCTION actualizar_updated_at();

CREATE TRIGGER trg_ofertas_updated
  BEFORE UPDATE ON ofertas_trabajo
  FOR EACH ROW EXECUTE FUNCTION actualizar_updated_at();

CREATE TRIGGER trg_postulaciones_updated
  BEFORE UPDATE ON postulaciones
  FOR EACH ROW EXECUTE FUNCTION actualizar_updated_at();

CREATE TRIGGER trg_contrataciones_updated
  BEFORE UPDATE ON contrataciones
  FOR EACH ROW EXECUTE FUNCTION actualizar_updated_at();

-- ============================================
-- FUNCIÓN: actualizar calificación promedio
-- Se ejecuta automáticamente al insertar calificación
-- ============================================

CREATE OR REPLACE FUNCTION actualizar_calificacion_promedio()
RETURNS TRIGGER AS $$
DECLARE
  v_tipo tipo_usuario;
  v_promedio DECIMAL(3,2);
  v_total INTEGER;
BEGIN
  -- Calcular nuevo promedio del usuario evaluado
  SELECT AVG(puntuacion), COUNT(*)
  INTO v_promedio, v_total
  FROM calificaciones
  WHERE evaluado_id = NEW.evaluado_id;

  -- Determinar si es trabajador o empleador
  SELECT tipo INTO v_tipo FROM usuarios WHERE id = NEW.evaluado_id;

  -- Actualizar la tabla de perfil correspondiente
  IF v_tipo = 'trabajador' THEN
    UPDATE perfiles_trabajador
    SET calificacion_prom = v_promedio,
        total_trabajos = v_total
    WHERE usuario_id = NEW.evaluado_id;
  ELSIF v_tipo = 'empleador' THEN
    UPDATE perfiles_empleador
    SET calificacion_prom = v_promedio,
        total_contrataciones = v_total
    WHERE usuario_id = NEW.evaluado_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_actualizar_calificacion
  AFTER INSERT ON calificaciones
  FOR EACH ROW EXECUTE FUNCTION actualizar_calificacion_promedio();

-- ============================================
-- QUERY DE EJEMPLO: Búsqueda geolocalizada
-- Encuentra ofertas a menos de N km de una coordenada
-- ============================================

-- Ejemplo: ofertas a menos de 5km de Medellín centro (lat: 6.2442, lng: -75.5812)
/*
SELECT
  o.id,
  o.titulo,
  o.categoria,
  o.pago_monto,
  o.pago_tipo,
  o.direccion,
  ROUND(
    ST_Distance(
      o.ubicacion,
      ST_MakePoint(-75.5812, 6.2442)::GEOGRAPHY
    ) / 1000
  , 1) AS distancia_km
FROM ofertas_trabajo o
WHERE
  o.estado = 'publicada'
  AND ST_DWithin(
    o.ubicacion,
    ST_MakePoint(-75.5812, 6.2442)::GEOGRAPHY,
    5000  -- Radio en metros
  )
ORDER BY distancia_km ASC
LIMIT 20;
*/