import { View, ScrollView, ActivityIndicator, Dimensions, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';
import { HeaderBar, TextApp } from '@/components';
import { useEstadisticas } from '@/hooks';
import { CHART_CONFIG_THEME } from '@/constants';

export default function ResultadosLineaScreen() {
  const router = useRouter();
  const { loading, hasEncuestas, lineData, totalEncuestasReal } = useEstadisticas();
  const chartWidth = Math.min(Dimensions.get('window').width - 72, 560);

  return (
    <SafeAreaView className="flex-1 bg-background px-4" edges={['left', 'right']}>
      <HeaderBar subtitle="SATISFACCIÓN SEMANAL" />

      <View className="mb-3">
        <TextApp className="text-3xl font-black text-accent-500">
          Evolución
        </TextApp>
        <TextApp className="text-bone-200 text-sm font-semibold">
          Tendencia de satisfacción semanal
        </TextApp>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#8FD943" />
          <TextApp className="text-white mt-4 font-bold">Cargando resultados...</TextApp>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 30, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          {!hasEncuestas && (
            <View className="bg-primary-800 border border-primary-500/30 rounded-2xl p-6 mt-4">
              <TextApp className="text-bone-100 text-center font-bold">
                Todavía no hay encuestas para mostrar.
              </TextApp>
            </View>
          )}

          {hasEncuestas && (
            <View className="bg-primary-800/90 p-4 rounded-2xl border border-primary-500/40 shadow-xl items-center mt-1 overflow-hidden">
              <TextApp className="text-lg font-extrabold text-bone-100 mb-3 text-center">
                Evolución de Satisfacción Semanal
              </TextApp>

              <LineChart
                data={lineData}
                width={chartWidth}
                height={260}
                chartConfig={CHART_CONFIG_THEME}
                bezier
                fromZero
                yAxisSuffix=""
                yLabelsOffset={10}
                style={{ borderRadius: 16 }}
              />
            </View>
          )}

          <View className="mt-auto pt-5">
            <View className="bg-primary-800/90 border border-primary-500/40 rounded-2xl p-4 mb-4 shadow-md">
              <View className="flex-row items-center mb-1.5">
                <FontAwesome6 name="circle-info" size={16} color="#8FD943" />
                <TextApp className="text-bone-100 font-extrabold text-lg ml-2">
                  Sobre este gráfico
                </TextApp>
              </View>
              <TextApp style={{ fontSize: 16, color: '#F5E7CE', lineHeight: 24 }} className="font-semibold">
                La línea muestra el promedio general de satisfacción para cada
                día de la semana, combinando las calificaciones de atención y
                comida.
              </TextApp>
            </View>

            <View className="flex-row justify-between gap-3">
              <TouchableOpacity
                onPress={() => router.replace('/(cliente)/encuestas/resultados/torta')}
                activeOpacity={0.85}
                className="flex-1 flex-row items-center justify-center bg-primary-800/90 border border-primary-500/40 px-4 py-3.5 rounded-2xl shadow-md"
              >
                <FontAwesome6 name="chevron-left" size={14} color="#8FD943" />
                <TextApp className="text-bone-100 font-extrabold text-base ml-2">
                  Experiencia
                </TextApp>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.replace('/(cliente)/encuestas/resultados/barras')}
                activeOpacity={0.85}
                className="flex-1 flex-row items-center justify-center bg-primary-800/90 border border-primary-500/40 px-4 py-3.5 rounded-2xl shadow-md"
              >
                <TextApp className="text-bone-100 font-extrabold text-base mr-2">
                  Satisfacción
                </TextApp>
                <FontAwesome6 name="chevron-right" size={14} color="#8FD943" />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}