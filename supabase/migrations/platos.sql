-- ==========================================
-- 1. CREAR BUCKET 'productos' PARA FOTOS DE PLATOS Y BEBIDAS
-- ==========================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('productos', 'productos', true)
ON CONFLICT (id) DO NOTHING;

-- ==========================================
-- 2. POLÍTICAS DE SEGURIDAD (RLS) PARA 'productos'
-- ==========================================

-- Permitir lectura pública a cualquier usuario/cliente de la app
CREATE POLICY "Acceso público de lectura para fotos de productos"
ON storage.objects FOR SELECT
USING (bucket_id = 'productos');

-- Permitir subida/inserción únicamente a usuarios autenticados
CREATE POLICY "Permitir subida de fotos de productos a usuarios autenticados"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'productos');

-- Permitir actualización/reemplazo a usuarios autenticados
CREATE POLICY "Permitir actualización de fotos de productos a usuarios autenticados"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'productos');