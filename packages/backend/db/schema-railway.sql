-- Habilitar extensión UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── TIPOS ENUM ──
CREATE TYPE tipo_usuario AS ENUM ('trabajador', 'empleador', 'admin');
CREATE TYPE estado_verificacion AS ENUM ('pendiente', 'verificado', 'rechazado');
CREATE TYPE estado_postulacion AS ENUM ('enviada', 'revisada', 'aceptada', 'rechazada');
CREATE TYPE estado_contratacion AS ENUM ('activa', 'completada', 'cancelada', 'en_disputa');
CREATE TYPE estado_pago AS ENUM ('pendiente', 'completado', 'fallido');
CREATE TYPE categoria_trabajo AS ENUM ('limpieza','construccion','domicilios','cuidado','eventos','carga','tecnologia','educacion','otro');

-- ── USUARIOS ──
CREATE TABLE usuarios (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre          VARCHAR(200) NOT NULL,
  email           VARCHAR(200) UNIQUE,
  telefono        VARCHAR(20) UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  tipo            tipo_usuario NOT NULL,
  verificado      estado_verificacion NOT NULL DEFAULT 'pendiente',
  activo          BOOLEAN NOT NULL DEFAULT true,
  ultimo_acceso   TIMESTAMPTZ,
  reset_token     VARCHAR(10),
  reset_token_exp TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_usuario_email    ON usuarios(email);
CREATE INDEX idx_usuario_telefono ON usuarios(telefono);
CREATE INDEX idx_usuario_tipo     ON usuarios(tipo);

-- ── PERFILES TRABAJADOR ──
CREATE TABLE perfiles_trabajador (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id        UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  foto_url          VARCHAR(500),
  descripcion       TEXT,
  habilidades       TEXT[],
  ciudad            VARCHAR(100),
  latitud           DECIMAL(10, 8),
  longitud          DECIMAL(11, 8),
  experiencia_anios SMALLINT DEFAULT 0,
  disponible        BOOLEAN DEFAULT true,
  calificacion_prom DECIMAL(3,2) DEFAULT 0,
  total_trabajos    INTEGER DEFAULT 0,
  cedula_numero     VARCHAR(20),
  cedula_foto_url   VARCHAR(500),
  selfie_url        VARCHAR(500),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_perfil_trabajador_usuario ON perfiles_trabajador(usuario_id);

-- ── PERFILES EMPLEADOR ──
CREATE TABLE perfiles_empleador (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id           UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  foto_url             VARCHAR(500),
  empresa_nombre       VARCHAR(200),
  descripcion          TEXT,
  sector               VARCHAR(100),
  sitio_web            VARCHAR(300),
  ciudad               VARCHAR(100),
  calificacion_prom    DECIMAL(3,2) DEFAULT 0,
  total_contrataciones INTEGER DEFAULT 0,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_perfil_empleador_usuario ON perfiles_empleador(usuario_id);

-- ── OFERTAS DE TRABAJO ──
CREATE TABLE ofertas_trabajo (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  empleador_id        UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  titulo              VARCHAR(300) NOT NULL,
  descripcion         TEXT NOT NULL,
  categoria           categoria_trabajo NOT NULL,
  pago_monto          DECIMAL(12,2) NOT NULL,
  pago_tipo           VARCHAR(20) NOT NULL DEFAULT 'dia',
  latitud             DECIMAL(10, 8),
  longitud            DECIMAL(11, 8),
  direccion           VARCHAR(300),
  ciudad              VARCHAR(100),
  duracion_horas      SMALLINT,
  personas_requeridas SMALLINT DEFAULT 1,
  estado              VARCHAR(20) NOT NULL DEFAULT 'publicada',
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_oferta_empleador  ON ofertas_trabajo(empleador_id);
CREATE INDEX idx_oferta_estado     ON ofertas_trabajo(estado);
CREATE INDEX idx_oferta_categoria  ON ofertas_trabajo(categoria);
CREATE INDEX idx_oferta_ubicacion  ON ofertas_trabajo(latitud, longitud);

-- ── POSTULACIONES ──
CREATE TABLE postulaciones (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  oferta_id     UUID NOT NULL REFERENCES ofertas_trabajo(id) ON DELETE CASCADE,
  trabajador_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  mensaje       TEXT,
  estado        estado_postulacion NOT NULL DEFAULT 'enviada',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(oferta_id, trabajador_id)
);

CREATE INDEX idx_postulacion_oferta     ON postulaciones(oferta_id);
CREATE INDEX idx_postulacion_trabajador ON postulaciones(trabajador_id);
CREATE INDEX idx_postulacion_estado     ON postulaciones(estado);

-- ── CONTRATACIONES ──
CREATE TABLE contrataciones (
  id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  postulacion_id      UUID NOT NULL REFERENCES postulaciones(id) ON DELETE CASCADE,
  trabajador_confirmo BOOLEAN DEFAULT false,
  empleador_confirmo  BOOLEAN DEFAULT false,
  estado              estado_contratacion NOT NULL DEFAULT 'activa',
  pago_monto          DECIMAL(12,2),
  pago_tipo           VARCHAR(20),
  pago_estado         estado_pago DEFAULT 'pendiente',
  pago_plataforma     VARCHAR(50),
  pago_referencia     VARCHAR(200),
  pago_fecha          TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_contratacion_postulacion ON contrataciones(postulacion_id);
CREATE INDEX idx_contratacion_estado      ON contrataciones(estado);

-- ── CALIFICACIONES ──
CREATE TABLE calificaciones (
  id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contratacion_id UUID NOT NULL REFERENCES contrataciones(id) ON DELETE CASCADE,
  evaluador_id    UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  evaluado_id     UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  puntuacion      SMALLINT NOT NULL CHECK (puntuacion BETWEEN 1 AND 5),
  comentario      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(contratacion_id, evaluador_id)
);

CREATE INDEX idx_calificacion_evaluado ON calificaciones(evaluado_id);

-- ── MENSAJES ──
CREATE TABLE mensajes (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contratacion_id  UUID NOT NULL REFERENCES contrataciones(id) ON DELETE CASCADE,
  emisor_id        UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  receptor_id      UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  contenido        TEXT NOT NULL,
  tipo             VARCHAR(20) DEFAULT 'texto',
  leido            BOOLEAN DEFAULT false,
  leido_at         TIMESTAMPTZ,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_mensaje_contratacion ON mensajes(contratacion_id);
CREATE INDEX idx_mensaje_emisor       ON mensajes(emisor_id);
CREATE INDEX idx_mensaje_receptor     ON mensajes(receptor_id);

-- ── NOTIFICACIONES ──
CREATE TABLE notificaciones (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id  UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo        VARCHAR(50) NOT NULL,
  titulo      VARCHAR(200) NOT NULL,
  mensaje     TEXT NOT NULL,
  leida       BOOLEAN DEFAULT false,
  url         VARCHAR(300),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notificacion_usuario ON notificaciones(usuario_id);
CREATE INDEX idx_notificacion_leida   ON notificaciones(leida) WHERE leida = false;

-- ── LOGS DE AUDITORÍA ──
CREATE TABLE logs_auditoria (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  usuario_id  UUID REFERENCES usuarios(id) ON DELETE SET NULL,
  accion      VARCHAR(100) NOT NULL,
  entidad     VARCHAR(100),
  entidad_id  UUID,
  ip_address  VARCHAR(45),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_log_usuario ON logs_auditoria(usuario_id);

-- ── FUNCIÓN: actualizar calificación promedio ──
CREATE OR REPLACE FUNCTION actualizar_calificacion_prom()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE perfiles_trabajador
  SET calificacion_prom = (
    SELECT ROUND(AVG(puntuacion)::NUMERIC, 2)
    FROM calificaciones
    WHERE evaluado_id = NEW.evaluado_id
  ),
  total_trabajos = (
    SELECT COUNT(*)
    FROM calificaciones
    WHERE evaluado_id = NEW.evaluado_id
  )
  WHERE usuario_id = NEW.evaluado_id;

  UPDATE perfiles_empleador
  SET calificacion_prom = (
    SELECT ROUND(AVG(puntuacion)::NUMERIC, 2)
    FROM calificaciones
    WHERE evaluado_id = NEW.evaluado_id
  ),
  total_contrataciones = (
    SELECT COUNT(*)
    FROM calificaciones
    WHERE evaluado_id = NEW.evaluado_id
  )
  WHERE usuario_id = NEW.evaluado_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_calificacion
AFTER INSERT ON calificaciones
FOR EACH ROW EXECUTE FUNCTION actualizar_calificacion_prom();