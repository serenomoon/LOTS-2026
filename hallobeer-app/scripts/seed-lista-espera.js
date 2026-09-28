const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://qvohlamcnerjtrmdlflc.supabase.co';
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.EXPO_PUBLIC_SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false } });

async function seedListaEspera() {
  const dummyClients = [
    { nombre: 'Carlos', apellido: 'Gómez', dni: '38123456', rol: 'cliente', comensales: 2 },
    { nombre: 'María', apellido: 'López', dni: '40987654', rol: 'cliente', comensales: 4 },
    { nombre: 'Juan', apellido: 'Pérez', dni: '41555666', rol: 'cliente_anonimo', comensales: 3 },
    { nombre: 'Ana', apellido: 'Martínez', dni: '39444333', rol: 'cliente', comensales: 2 },
    { nombre: 'Lucía', apellido: 'Fernández', dni: '42777888', rol: 'cliente_anonimo', comensales: 5 }
  ];

  console.log('🚀 Creando/obteniendo perfiles para la lista de espera...');

  const idsParaLista = [];

  for (const client of dummyClients) {
    let { data: perfil } = await supabase
      .from('perfiles')
      .select('id, nombre, apellido')
      .eq('dni', client.dni)
      .maybeSingle();

    if (!perfil) {
      const email = `${client.nombre.toLowerCase().replace(/[^a-z]/g, '')}.${client.apellido.toLowerCase().replace(/[^a-z]/g, '')}@hallobeer.test`;
      
      // Create user in auth.users first
      const { data: authUser, error: authErr } = await supabase.auth.admin.createUser({
        email: email,
        password: 'Password123!',
        email_confirm: true,
        user_metadata: { nombre: client.nombre, apellido: client.apellido }
      });

      if (authErr) {
        console.error('Error al crear auth user:', authErr.message);
        continue;
      }

      const userId = authUser.user.id;

      // Check if profile trigger created it or insert if needed
      let { data: existingP } = await supabase.from('perfiles').select('id').eq('id', userId).maybeSingle();

      if (!existingP) {
        const { data: newPerfil, error: errPerfil } = await supabase
          .from('perfiles')
          .insert({
            id: userId,
            nombre: client.nombre,
            apellido: client.apellido,
            dni: client.dni,
            rol: client.rol,
            email: email,
            foto_url: 'https://ui-avatars.com/api/?name=' + encodeURIComponent(client.nombre + ' ' + client.apellido),
            estado: 'aprobado'
          })
          .select()
          .single();

        if (errPerfil) {
          console.error('Error al insertar perfil:', errPerfil);
          continue;
        }
        perfil = newPerfil;
      } else {
        const { data: updatedP } = await supabase
          .from('perfiles')
          .update({
            nombre: client.nombre,
            apellido: client.apellido,
            dni: client.dni,
            rol: client.rol,
            foto_url: 'https://ui-avatars.com/api/?name=' + encodeURIComponent(client.nombre + ' ' + client.apellido),
            estado: 'aprobado'
          })
          .eq('id', userId)
          .select()
          .single();
        perfil = updatedP || existingP;
      }
    }

    idsParaLista.push({
      cliente_registrado_id: perfil.id,
      nombre: perfil.nombre,
      apellido: perfil.apellido,
      comensales: client.comensales
    });
  }

  console.log('📌 Insertando en lista_espera...');
  const now = Date.now();
  
  for (let i = 0; i < idsParaLista.length; i++) {
    const item = idsParaLista[i];
    const createdAt = new Date(now - (i + 1) * 12 * 60000).toISOString();
    
    const { data, error } = await supabase
      .from('lista_espera')
      .insert({
        cliente_registrado_id: item.cliente_registrado_id,
        comensales: item.comensales,
        estado: 'esperando',
        created_at: createdAt
      })
      .select();

    if (error) {
      console.error(`❌ Error al agregar a ${item.nombre} ${item.apellido}:`, error.message);
    } else {
      console.log(`✅ Agregado: ${item.nombre} ${item.apellido} (${item.comensales} comensales)`);
    }
  }

  const { data: listaActual } = await supabase
    .from('lista_espera')
    .select('id, comensales, estado, created_at, cliente_registrado_id')
    .eq('estado', 'esperando');

  console.log(`\n📊 Total en lista de espera (esperando): ${listaActual?.length || 0} clientes.`);
}

seedListaEspera();
