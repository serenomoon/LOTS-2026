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

// --- Comentarios categorizados por experiencia ---

const COMENTARIOS_EXCELENTE = [
  'Excelente atención, volveremos pronto.',
  'Todo perfecto, ambiente increíble.',
  'La hamburguesa estaba espectacular.',
  'Los tragos son de primera calidad.',
  'Nos trataron como reyes.',
  'El postre fue lo mejor de la noche.',
  'La cerveza artesanal es un must.',
  'Excelente para ir en pareja.',
  'El lugar está muy bien decorado.',
  'Atención rápida y cordial.',
  'El mejor lugar de la zona sin dudas.',
  'Superó todas nuestras expectativas.',
  'Muy buena onda de todo el personal.',
  'Volveremos sin dudarlo.',
];

const COMENTARIOS_BUENO = [
  'Muy buena experiencia en general.',
  'El mozo fue muy atento. Recomendado.',
  'Buena relación precio-calidad.',
  'El menú tiene mucha variedad.',
  'Muy lindo lugar, con amigos ideal.',
  'La comida tardó un poco pero estaba rica.',
  'Buen ambiente, comida rica.',
  'Buena atención aunque un poco lento.',
  'Nos gustó bastante, volveremos.',
  'Cumplió con lo esperado.',
];

const COMENTARIOS_REGULAR = [
  'Podrían mejorar los tiempos de espera.',
  'Faltó un poco de música ambiente.',
  'La comida estaba bien, sin más.',
  'Atención correcta pero lenta.',
  'El lugar estaba muy frío.',
  'Esperaba un poco más por el precio.',
  'La porción era chica para el precio.',
  'Falta variedad en el menú.',
  'Nada para destacar, correcto.',
];

const COMENTARIOS_MALO = [
  'No me gustó el tiempo de espera.',
  'Muy lento todo el servicio.',
  'La comida llegó fría.',
  'El mozo se olvidó de nuestro pedido.',
  'No volvería, esperaba más.',
  'Mala experiencia en general.',
  'El ambiente estaba muy ruidoso.',
  'Pésima atención del personal.',
];

// --- Helpers ---

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

/**
 * Genera atención y comida correlacionadas (si una es baja, la otra también tiende a serlo).
 * Esto simula mejor la realidad: los clientes no puntúan 5 en atención y 1 en comida.
 */
function generarCalificaciones(experienciaObjetivo) {
  const rangos = {
    excelente: [4, 5],
    bueno: [3, 4],
    regular: [2, 3],
    malo: [1, 2],
  };
  const [min, max] = rangos[experienciaObjetivo];
  const atencion = randomInt(min, max);
  // La comida puede variar 1 punto respecto a la atención
  const variacion = randomInt(-1, 1);
  const comida = Math.min(5, Math.max(1, atencion + variacion));
  return { atencion, comida };
}

/**
 * Distribución realista de experiencias:
 *   - 45% excelente
 *   - 35% bueno
 *   - 15% regular
 *   - 5%  malo
 */
function sortearExperiencia() {
  const r = Math.random();
  if (r < 0.45) return 'excelente';
  if (r < 0.80) return 'bueno';
  if (r < 0.95) return 'regular';
  return 'malo';
}

function comentarioSegunExperiencia(exp) {
  const mapa = {
    excelente: COMENTARIOS_EXCELENTE,
    bueno: COMENTARIOS_BUENO,
    regular: COMENTARIOS_REGULAR,
    malo: COMENTARIOS_MALO,
  };
  // 25% de las encuestas no tienen comentario
  if (Math.random() < 0.25) return '';
  return randomFrom(mapa[exp]);
}

/**
 * Genera una fecha realista en las últimas 4 semanas.
 * Los horarios se concentran en:
 *   - Mediodía: 12:00 - 15:00
 *   - Noche:    20:00 - 00:00
 * Con mayor probabilidad de noche (70%).
 */
function generarFechaRealista() {
  const ahora = new Date();
  const diasAtras = randomInt(0, 27);
  const fecha = new Date(ahora);
  fecha.setDate(fecha.getDate() - diasAtras);

  const esNoche = Math.random() < 0.7;
  let hora, minuto;

  if (esNoche) {
    // 20:00 a 23:59
    hora = randomInt(20, 23);
    minuto = randomInt(0, 59);
  } else {
    // 12:00 a 14:59
    hora = randomInt(12, 14);
    minuto = randomInt(0, 59);
  }

  fecha.setHours(hora, minuto, randomInt(0, 59), 0);
  return fecha.toISOString();
}

// --- Main ---

async function main() {
  console.log('🌱 Insertando encuestas realistas de prueba...\n');

  // 1. Traer perfiles oficiales
  const { data: perfiles, error: perfilesErr } = await supabase
    .from('perfiles')
    .select('id, nombre, apellido, email');

  if (perfilesErr) {
    console.error('❌ Error trayendo perfiles:', perfilesErr.message);
    process.exit(1);
  }

  const perfilesClientes = (perfiles || []).filter(
    (p) => p.email && p.email.toLowerCase().includes('@hallobeer')
  );

  if (perfilesClientes.length === 0) {
    console.error('❌ No hay perfiles @hallobeer en la base.');
    process.exit(1);
  }

  console.log(`📋 Perfiles disponibles: ${perfilesClientes.length}`);

  // 2. Traer clientes anónimos
  const { data: anonimos } = await supabase
    .from('clientes_anonimos')
    .select('id, nombre');

  console.log(`👤 Clientes anónimos disponibles: ${anonimos?.length || 0}\n`);

  // 3. Generar 30 encuestas realistas
  const TOTAL = 30;
  const encuestas = [];

  for (let i = 0; i < TOTAL; i++) {
    const experiencia = sortearExperiencia();
    const { atencion, comida } = generarCalificaciones(experiencia);
    const comentario = comentarioSegunExperiencia(experiencia);
    const created_at = generarFechaRealista();

    // 75% registrados, 25% anónimos (si hay anónimos cargados)
    const usarAnonimo = anonimos && anonimos.length > 0 && Math.random() < 0.25;

    if (usarAnonimo) {
      const anon = randomFrom(anonimos);
      encuestas.push({
        atencion,
        comida,
        experiencia,
        comentario,
        cliente_anonimo_id: anon.id,
        perfil_id: null,
        created_at,
      });
    } else {
      const perfil = randomFrom(perfilesClientes);
      encuestas.push({
        atencion,
        comida,
        experiencia,
        comentario,
        perfil_id: perfil.id,
        cliente_anonimo_id: null,
        created_at,
      });
    }
  }

  // 4. Insertar en batch
  const { data: insertadas, error: insertErr } = await supabase
    .from('encuestas')
    .insert(encuestas)
    .select('id, atencion, comida, experiencia, created_at');

  if (insertErr) {
    console.error('❌ Error insertando encuestas:', insertErr.message);
    process.exit(1);
  }

  console.log(`✅ ${insertadas?.length || 0} encuestas insertadas.\n`);

  // 5. Resumen
  const { count: totalEncuestas } = await supabase
    .from('encuestas')
    .select('*', { count: 'exact', head: true });

  const { count: anonimas } = await supabase
    .from('encuestas')
    .select('*', { count: 'exact', head: true })
    .not('cliente_anonimo_id', 'is', null);

  const { count: registradas } = await supabase
    .from('encuestas')
    .select('*', { count: 'exact', head: true })
    .not('perfil_id', 'is', null);

  console.log('--- 📊 ESTADO DE ENCUESTAS ---');
  console.log('🟢 Total encuestas:', totalEncuestas);
  console.log('🟢 De clientes registrados:', registradas);
  console.log('🟢 De clientes anónimos:', anonimas);

  // Distribución
  const { data: todas } = await supabase
    .from('encuestas')
    .select('experiencia, atencion, comida, created_at');

  const distribucion = todas.reduce((acc, e) => {
    acc[e.experiencia] = (acc[e.experiencia] || 0) + 1;
    return acc;
  }, {});

  console.log('\n📈 Distribución por experiencia:');
  Object.entries(distribucion).forEach(([k, v]) => {
    const pct = ((v / todas.length) * 100).toFixed(1);
    console.log(`   ${k.padEnd(12)}: ${v} (${pct}%)`);
  });

  const promAtencion = (todas.reduce((a, e) => a + e.atencion, 0) / todas.length).toFixed(2);
  const promComida = (todas.reduce((a, e) => a + e.comida, 0) / todas.length).toFixed(2);
  console.log(`\n⭐ Promedio atención: ${promAtencion} / 5`);
  console.log(`⭐ Promedio comida:  ${promComida} / 5`);

  // Distribución por día de la semana (para el gráfico lineal)
  const porDia = [0, 0, 0, 0, 0, 0, 0];
  todas.forEach((e) => {
    const dia = new Date(e.created_at).getDay();
    porDia[dia]++;
  });
  const nombresDias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  console.log('\n📅 Encuestas por día de la semana:');
  porDia.forEach((cant, i) => {
    console.log(`   ${nombresDias[i]}: ${cant}`);
  });

  // Rango de fechas
  const fechas = todas.map((e) => new Date(e.created_at).getTime());
  const minFecha = new Date(Math.min(...fechas));
  const maxFecha = new Date(Math.max(...fechas));
  console.log(`\n🗓️  Rango: ${minFecha.toLocaleDateString('es-AR')} → ${maxFecha.toLocaleDateString('es-AR')}`);
}

main();