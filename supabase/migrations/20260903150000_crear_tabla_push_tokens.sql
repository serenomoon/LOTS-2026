-- ==========================================
-- CREACIÓN DE TABLA USER_PUSH_TOKENS (NOTIFICACIONES PUSH)
-- ==========================================

CREATE TABLE IF NOT EXISTS user_push_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    perfil_id UUID REFERENCES perfiles(id) ON DELETE CASCADE,
    cliente_anonimo_id UUID REFERENCES clientes_anonimos(id) ON DELETE CASCADE,
    push_token TEXT NOT NULL,
    dispositivo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,

    -- Restricciones de unicidad para no duplicar tokens
    CONSTRAINT unq_perfil_push_token UNIQUE (perfil_id, push_token),
    CONSTRAINT unq_anonimo_push_token UNIQUE (cliente_anonimo_id, push_token),

    -- Debe pertenecer a un usuario registrado O a un cliente anónimo
    CONSTRAINT chk_push_token_owner CHECK (
        (perfil_id IS NOT NULL AND cliente_anonimo_id IS NULL) OR
        (perfil_id IS NULL AND cliente_anonimo_id IS NOT NULL)
    )
);

-- Índices de consulta rápida
CREATE INDEX IF NOT EXISTS idx_user_push_tokens_perfil_id ON user_push_tokens(perfil_id);
CREATE INDEX IF NOT EXISTS idx_user_push_tokens_anonimo_id ON user_push_tokens(cliente_anonimo_id);

-- ==========================================
-- SEGURIDAD: ROW LEVEL SECURITY (RLS)
-- ==========================================

ALTER TABLE user_push_tokens ENABLE ROW LEVEL SECURITY;

-- 1. Los usuarios registrados pueden administrar sus propios tokens
CREATE POLICY "Los usuarios pueden administrar sus propios tokens"
ON user_push_tokens
FOR ALL
TO authenticated
USING (auth.uid() = perfil_id)
WITH CHECK (auth.uid() = perfil_id);

-- 2. Permiso para clientes anónimos (insertar tokens sin cuenta)
CREATE POLICY "Clientes anónimos pueden registrar tokens"
ON user_push_tokens
FOR INSERT
TO anon, authenticated
WITH CHECK (cliente_anonimo_id IS NOT NULL AND perfil_id IS NULL);

-- 3. Permitir lectura de tokens para despacho de notificaciones entre roles
CREATE POLICY "Usuarios autenticados pueden consultar tokens para notificar"
ON user_push_tokens
FOR SELECT
TO authenticated
USING (true);
