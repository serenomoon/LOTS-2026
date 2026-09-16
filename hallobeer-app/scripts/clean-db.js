const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://qvohlamcnerjtrmdlflc.supabase.co';
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.EXPO_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

if (!SERVICE_ROLE_KEY) {
  console.error('❌ Error: Falta SUPABASE_SERVICE_ROLE_KEY en .env.local');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false }
});

const DEFAULT_EMAILS = [
  'dueno@hallobeer.com',
  'supervisor@hallobeer.com',
  'metre@hallobeer.com',
  'mozo@hallobeer.com',
  'cocinero@hallobeer.com',
  'cantinero@hallobeer.com',
  'cliente@hallobeer.com'
];

async function main() {
  console.log('🧹 Iniciando limpieza completa de base de datos...');

  // 1. Liberar todas las mesas
  const { data: mesasActualizadas, error: mesasErr } = await supabase
    .from('mesas')
    .update({
      estado: 'libre',
      cliente_asignado_id: null,
      lista_espera_id: null,
      hora_asignacion: null
    })
    .neq('id', '00000000-0000-0000-0000-000000000000')
    .select('id, numero, estado');

  console.log('✅ 1. Mesas liberadas:', mesasErr ? mesasErr.message : `${mesasActualizadas?.length} mesas libres`);

  // 2. Eliminar pedido_items
  const { count: itemsCount } = await supabase
    .from('pedido_items')
    .delete({ count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✅ 2. pedido_items eliminados:', itemsCount);

  // 3. Eliminar pedidos
  const { count: pedidosCount } = await supabase
    .from('pedidos')
    .delete({ count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✅ 3. pedidos eliminados:', pedidosCount);

  // 4. Eliminar lista_espera
  const { count: esperaCount } = await supabase
    .from('lista_espera')
    .delete({ count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✅ 4. lista_espera eliminados:', esperaCount);

  // 5. Eliminar notificaciones
  const { count: notifCount } = await supabase
    .from('notificaciones')
    .delete({ count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✅ 5. notificaciones eliminadas:', notifCount);

  // 6. Eliminar clientes de prueba extra y conservar solo los 7 oficiales
  const { data: perfiles } = await supabase.from('perfiles').select('id, email');
  const toDelete = (perfiles || []).filter(p => !p.email || !DEFAULT_EMAILS.includes(p.email.toLowerCase().trim()));

  if (toDelete.length > 0) {
    const ids = toDelete.map(p => p.id);
    await supabase.from('perfiles').delete().in('id', ids);
    for (const u of toDelete) {
      try { await supabase.auth.admin.deleteUser(u.id); } catch (e) {}
    }
    console.log(`✅ 6. ${toDelete.length} perfiles no oficiales eliminados.`);
  }

  // Resumen final
  const { count: mesasCount } = await supabase.from('mesas').select('*', { count: 'exact', head: true });
  const { count: perfilesCount } = await supabase.from('perfiles').select('*', { count: 'exact', head: true });
  const { count: productosCount } = await supabase.from('productos').select('*', { count: 'exact', head: true });

  console.log('\n--- 📊 ESTADO DE LA BASE DE DATOS TRAS LIMPIEZA ---');
  console.log('🟢 Mesas libres:', mesasCount);
  console.log('🟢 Perfiles oficiales (Acceso Rápido):', perfilesCount);
  console.log('🟢 Productos (Platos y Bebidas):', productosCount);
}

main();
