-- ==========================================
-- 1. CREAR BUCKET 'empleados' PARA FOTOS
-- ==========================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('empleados', 'empleados', true)
ON CONFLICT (id) DO NOTHING;

-- ==========================================
-- 2. POLÍTICAS DE SEGURIDAD (RLS)
-- ==========================================

-- Permitir lectura pública a cualquier usuario/cliente de la app
CREATE POLICY "Acceso público de lectura para fotos de empleados"
ON storage.objects FOR SELECT
USING (bucket_id = 'empleados');

-- Permitir subida/inserción únicamente a usuarios autenticados
CREATE POLICY "Permitir subida de fotos a usuarios autenticados"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'empleados');

-- Permitir actualización/reemplazo a usuarios autenticados
CREATE POLICY "Permitir actualización de fotos a usuarios autenticados"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'empleados');
