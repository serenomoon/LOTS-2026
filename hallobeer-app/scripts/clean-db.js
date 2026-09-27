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

async function main() {
  console.log('🧹 Iniciando limpieza completa de base de datos...');

  // 1. Resetear/Liberar todas las mesas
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

  console.log('✅ 1. Mesas liberadas:', mesasErr ? mesasErr.message : `${mesasActualizadas?.length || 0} mesas libres`);

  // 2. Eliminar pedido_items
  const { count: itemsCount, error: itemsErr } = await supabase
    .from('pedido_items')
    .delete({ count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✅ 2. pedido_items eliminados:', itemsErr ? itemsErr.message : itemsCount);

  // 3. Eliminar encuestas
  const { count: encuestasCount, error: encuestasErr } = await supabase
    .from('encuestas')
    .delete({ count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✅ 3. encuestas eliminadas:', encuestasErr ? encuestasErr.message : encuestasCount);

  // 4. Eliminar mensajes_chat
  const { count: chatCount, error: chatErr } = await supabase
    .from('mensajes_chat')
    .delete({ count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✅ 4. mensajes_chat eliminados:', chatErr ? chatErr.message : chatCount);

  // 5. Eliminar notificaciones
  const { count: notifCount, error: notifErr } = await supabase
    .from('notificaciones')
    .delete({ count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✅ 5. notificaciones eliminadas:', notifErr ? notifErr.message : notifCount);

  // 6. Eliminar lista_espera
  const { count: esperaCount, error: esperaErr } = await supabase
    .from('lista_espera')
    .delete({ count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✅ 6. lista_espera eliminados:', esperaErr ? esperaErr.message : esperaCount);

  // 7. Limpiar push_token de todos los perfiles
  const { count: tokensCount, error: tokensErr } = await supabase
    .from('perfiles')
    .update({ push_token: null }, { count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✅ 7. perfiles.push_token reseteados:', tokensErr ? tokensErr.message : tokensCount);

  // 8. Eliminar pedidos
  const { count: pedidosCount, error: pedidosErr } = await supabase
    .from('pedidos')
    .delete({ count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✅ 8. pedidos eliminados:', pedidosErr ? pedidosErr.message : pedidosCount);

  // 9. Eliminar clientes_anonimos
  const { count: anonimosCount, error: anonimosErr } = await supabase
    .from('clientes_anonimos')
    .delete({ count: 'exact' })
    .neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('✅ 9. clientes_anonimos eliminados:', anonimosErr ? anonimosErr.message : anonimosCount);

  // 10. Eliminar usuarios/perfiles de prueba en auth.users y perfiles
  console.log('⏳ 10. Limpiando auth.users y perfiles no oficiales...');
  const { data: authData } = await supabase.auth.admin.listUsers();
  
  if (authData && authData.users) {
    const nonDefaultAuthUsers = authData.users.filter(u => {
      const email = (u.email || '').toLowerCase().trim();
      return !email.includes('@hallobeer');
    });

    for (const user of nonDefaultAuthUsers) {
      try {
        await supabase.from('perfiles').delete().eq('id', user.id);
        await supabase.auth.admin.deleteUser(user.id);
      } catch (e) {}
    }
    console.log(`✅ 10. ${nonDefaultAuthUsers.length} usuarios eliminados de Supabase auth.users y perfiles.`);
  }

  // Eliminar perfiles huérfanos sin email o sin @hallobeer
  const { data: perfilesRestantes } = await supabase.from('perfiles').select('id, email');
  const perfilesToDelete = (perfilesRestantes || []).filter(p => !p.email || !p.email.toLowerCase().includes('@hallobeer'));
  if (perfilesToDelete.length > 0) {
    const ids = perfilesToDelete.map(p => p.id);
    await supabase.from('perfiles').delete().in('id', ids);
    console.log(`✅ 10b. ${perfilesToDelete.length} perfiles huérfanos eliminados.`);
  }

  // Resumen final
  const { count: mesasCount } = await supabase.from('mesas').select('*', { count: 'exact', head: true });
  const { count: perfilesCount } = await supabase.from('perfiles').select('*', { count: 'exact', head: true });
  const { count: productosCount } = await supabase.from('productos').select('*', { count: 'exact', head: true });

  console.log('\n--- 📊 ESTADO DE LA BASE DE DATOS TRAS LIMPIEZA ---');
  console.log('🟢 Mesas disponibles:', mesasCount);
  console.log('🟢 Usuarios oficiales (@hallobeer):', perfilesCount);
  console.log('🟢 Productos intactos (Platos y Bebidas):', productosCount);
}

main();
