import { View, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { TextApp, HeaderBar } from '@/components';

const OPCIONES_RESULTADOS = [
  {
    ruta: '/(cliente)/encuestas/resultados/barras',
    titulo: 'Satisfacción por Rubro',
    descripcion: 'Promedio de atención y comida',
    icono: 'chart-column',
    color: '#8FD943',
  },
  {
    ruta: '/(cliente)/encuestas/resultados/torta',
    titulo: 'Experiencia General',
    descripcion: 'Distribución de opiniones',
    icono: 'chart-pie',
    color: '#CD9AEA',
  },
  {
    ruta: '/(cliente)/encuestas/resultados/linea',
    titulo: 'Evolución Semanal',
    descripcion: 'Tendencia de satisfacción',
    icono: 'chart-line',
    color: '#f59e0b',
  },
];

export default function ResultadosMenuScreen() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['left', 'right']}>
      <HeaderBar subtitle="RESULTADOS DE ENCUESTAS" />

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Título grande estilo cliente_home */}
        <TextApp className="text-3xl font-black text-accent-500 mt-4 mb-2">
          Opiniones
        </TextApp>

        <TextApp className="text-primary-300 text-sm mb-6">
          Elegí un gráfico para ver los resultados de nuestras encuestas
        </TextApp>

        {/* Tarjetas de opciones */}
        <View className="gap-3 mb-6">
          {OPCIONES_RESULTADOS.map((op) => (
            <TouchableOpacity
              key={op.ruta}
              activeOpacity={0.85}
              onPress={() => router.push(op.ruta)}
              className="bg-primary-800 border border-primary-500/30 p-4 rounded-2xl flex-row items-center shadow-md"
            >
              <View
                className="w-14 h-14 rounded-full items-center justify-center mr-4 border border-primary-400/40"
                style={{ backgroundColor: `${op.color}20` }}
              >
                <FontAwesome6 name={op.icono} size={22} color={op.color} />
              </View>

              <View className="flex-1">
                <TextApp className="text-bone-100 font-bold text-base mb-1">
                  {op.titulo}
                </TextApp>
                <TextApp className="text-primary-300 text-xs">
                  {op.descripcion}
                </TextApp>
              </View>

              <FontAwesome6 name="chevron-right" size={18} color={op.color} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Bloque inferior para llenar la pantalla (evita espacios neutros) */}
        <View className="bg-primary-800/60 border border-dashed border-primary-400/40 rounded-2xl p-5 mt-auto">
          <View className="flex-row items-center mb-2">
            <View className="w-10 h-10 rounded-full bg-primary-700 items-center justify-center mr-3 border border-primary-400/40">
              <FontAwesome6 name="circle-info" size={16} color="#CD9AEA" />
            </View>
            <TextApp className="text-bone-100 font-bold text-base">
              ¿Cómo se calculan?
            </TextApp>
          </View>
          <TextApp className="text-primary-300 text-xs leading-5">
            Los resultados se generan en tiempo real a partir de las encuestas
            que responden nuestros clientes al finalizar su visita. Cada gráfico
            muestra un aspecto distinto de su experiencia.
          </TextApp>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}