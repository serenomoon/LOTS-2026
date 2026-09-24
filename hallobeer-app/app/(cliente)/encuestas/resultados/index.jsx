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
    <ScreenWrapper className="flex-1">
      <HeaderBar subtitle="RESULTADOS DE ENCUESTAS" />

      <ScrollView
        className="flex-1 px-4"
        contentContainerStyle={{ paddingBottom: 30 }}
        showsVerticalScrollIndicator={false}
      >
        <TextApp className="text-2xl font-black text-accent-500 text-center mt-4 mb-2">
          Opiniones de nuestros clientes
        </TextApp>

        <TextApp className="text-primary-300 text-center text-sm mb-6">
          Elegí un gráfico para ver los resultados
        </TextApp>

        {OPCIONES_RESULTADOS.map((op) => (
          <TouchableOpacity
            key={op.ruta}
            activeOpacity={0.85}
            onPress={() => router.push(op.ruta)}
            className="bg-primary-800 border border-primary-500/30 p-4 rounded-2xl mb-3 flex-row items-center shadow-md"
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
      </ScrollView>
    </ScreenWrapper>
  );
}