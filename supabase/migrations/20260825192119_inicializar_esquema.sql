-- ==========================================
-- 0. HABILITAR EXTENSIONES Y ENUMS
-- ==========================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE user_rol AS ENUM ('admin', 'metre', 'mozo', 'cocinero', 'bartender', 'cliente');
CREATE TYPE client_estado AS ENUM ('pendiente', 'aprobado', 'rechazado');
CREATE TYPE mesa_estado AS ENUM ('libre', 'ocupada', 'reservada');
CREATE TYPE pedido_estado AS ENUM ('pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado', 'pagado', 'cancelado');
CREATE TYPE item_estado AS ENUM ('pendiente', 'en_preparacion', 'listo', 'entregado');

-- ==========================================
-- 1. TABLA PERFILES (Usuarios Registrados)
-- ==========================================
CREATE TABLE perfiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    nombre TEXT NOT NULL,
    apellido TEXT NOT NULL,
    dni TEXT UNIQUE NOT NULL,
    cuil TEXT UNIQUE, -- Requerido solo para empleados
    foto_url TEXT NOT NULL,
    rol user_rol NOT NULL DEFAULT 'cliente',
    estado client_estado DEFAULT 'pendiente', -- Solo para clientes (empleados se activan de inmediato)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 2. TABLA CLIENTES ANÓNIMOS
-- ==========================================
CREATE TABLE clientes_anonimos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL,
    foto_url TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 3. TABLA MESAS
-- ==========================================
CREATE TABLE mesas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    numero INTEGER UNIQUE NOT NULL,
    capacidad INTEGER NOT NULL CHECK (capacidad > 0),
    tipo TEXT NOT NULL, -- VIP, Común, Discapacitados, Exterior
    estado mesa_estado NOT NULL DEFAULT 'libre',
    codigo_qr TEXT UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 4. TABLA LISTA DE ESPERA
-- ==========================================
CREATE TABLE lista_espera (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_registrado_id UUID REFERENCES perfiles(id) ON DELETE CASCADE,
    cliente_anonimo_id UUID REFERENCES clientes_anonimos(id) ON DELETE CASCADE,
    estado TEXT NOT NULL DEFAULT 'esperando' CHECK (estado IN ('esperando', 'asignado', 'cancelado')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    -- Restricción para asegurar que sea cliente registrado O anónimo, no ambos ni ninguno
    CONSTRAINT chk_tipo_cliente CHECK (
        (cliente_registrado_id IS NOT NULL AND cliente_anonimo_id IS NULL) OR
        (cliente_registrado_id IS NULL AND cliente_anonimo_id IS NOT NULL)
    )
);

-- ==========================================
-- 5. TABLA PRODUCTOS (Menú)
-- ==========================================
CREATE TABLE productos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre TEXT NOT NULL,
    descripcion TEXT NOT NULL,
    precio NUMERIC NOT NULL CHECK (precio >= 0),
    tiempo_estimado INTEGER NOT NULL CHECK (tiempo_estimado > 0), -- En minutos
    tipo TEXT NOT NULL CHECK (tipo IN ('plato', 'bebida')),
    imagenes TEXT[] NOT NULL, -- Guardará exactamente 3 URLs
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 6. TABLA PEDIDOS
-- ==========================================
CREATE TABLE pedidos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_registrado_id UUID REFERENCES perfiles(id) ON DELETE SET NULL,
    cliente_anonimo_id UUID REFERENCES clientes_anonimos(id) ON DELETE SET NULL,
    mesa_id UUID NOT NULL REFERENCES mesas(id) ON DELETE RESTRICT, -- Obligatorio para pedidos físicos
    estado pedido_estado NOT NULL DEFAULT 'pendiente',
    total NUMERIC NOT NULL DEFAULT 0 CHECK (total >= 0),
    tiempo_estimado_total INTEGER NOT NULL DEFAULT 0 CHECK (tiempo_estimado_total >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    -- Restricción de tipo de cliente en pedido
    CONSTRAINT chk_cliente_pedido CHECK (
        (cliente_registrado_id IS NOT NULL AND cliente_anonimo_id IS NULL) OR
        (cliente_registrado_id IS NULL AND cliente_anonimo_id IS NOT NULL)
    )
);

-- ==========================================
-- 7. TABLA ITEMS DE PEDIDO
-- ==========================================
CREATE TABLE pedido_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pedido_id UUID REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id UUID REFERENCES productos(id) ON DELETE RESTRICT,
    cantidad INTEGER NOT NULL CHECK (cantidad > 0),
    estado item_estado NOT NULL DEFAULT 'pendiente',
    observaciones TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- 8. TABLA MENSAJES DE CHAT (Mesa / Mozo)
-- ==========================================
CREATE TABLE mensajes_chat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pedido_id UUID REFERENCES pedidos(id) ON DELETE CASCADE,
    remitente_id UUID NOT NULL, -- UUID de perfiles o de clientes_anonimos
    mensaje TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
