import { View, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { ScreenWrapper, TextApp, HeaderBar } from '@/components';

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
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      <HeaderBar subtitle="RESULTADOS DE ENCUESTAS" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
      >
        <TextApp className="text-2xl font-black text-accent-500 text-center mt-3 mb-1">
          Opiniones de nuestros clientes
        </TextApp>

        <TextApp className="text-bone-200 text-center text-sm font-semibold mb-5">
          Elegí un gráfico para ver los resultados
        </TextApp>

        {OPCIONES_RESULTADOS.map((op) => (
          <TouchableOpacity
            key={op.ruta}
            activeOpacity={0.85}
            onPress={() => router.push(op.ruta)}
            className="bg-primary-800/90 border border-primary-500/40 p-5 rounded-2xl mb-3 flex-row items-center justify-between shadow-xl"
            style={{ borderLeftWidth: 5, borderLeftColor: op.color }}
          >
            <View className="flex-row items-center flex-1 mr-3">
              <View
                className="w-14 h-14 rounded-2xl items-center justify-center mr-4 border border-primary-400/40"
                style={{ backgroundColor: `${op.color}20` }}
              >
                <FontAwesome6 name={op.icono} size={22} color={op.color} />
              </View>

              <View className="flex-1">
                <TextApp className="text-bone-100 font-extrabold text-xl mb-0.5">
                  {op.titulo}
                </TextApp>
                <TextApp className="text-bone-200 text-base font-semibold">
                  {op.descripcion}
                </TextApp>
              </View>
            </View>

            <View className="w-9 h-9 rounded-full bg-primary-700/60 items-center justify-center border border-primary-500/30">
              <FontAwesome6 name="chevron-right" size={14} color={op.color} />
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ScreenWrapper>
  );
}