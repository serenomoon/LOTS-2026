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
  const screenWidth = Math.min(Dimensions.get('window').width - 40, 600);

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['left', 'right']}>
      <HeaderBar subtitle="SATISFACCIÓN SEMANAL" />

      <View className="px-4 mb-2">
        <TextApp className="text-3xl font-black text-accent-500">
          Evolución
        </TextApp>
        <TextApp className="text-primary-300 text-sm">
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
          className="flex-1 px-4"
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
            <View className="bg-primary-800 p-5 rounded-2xl border border-primary-500/30 shadow-lg items-center mt-2">
              <TextApp className="text-lg font-bold text-primary-100 mb-4 text-center">
                Evolución de Satisfacción Semanal
              </TextApp>

              <LineChart
                data={lineData}
                width={screenWidth}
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

          <View className="mt-auto pt-6">
            <View className="bg-primary-800/60 border border-dashed border-primary-400/40 rounded-2xl p-4 mb-4">
              <View className="flex-row items-center mb-1">
                <FontAwesome6 name="circle-info" size={14} color="#CD9AEA" />
                <TextApp className="text-bone-100 font-bold text-sm ml-2">
                  Sobre este gráfico
                </TextApp>
              </View>
              <TextApp className="text-primary-300 text-xs leading-5">
                La línea muestra el promedio general de satisfacción para cada
                día de la semana, combinando las calificaciones de atención y
                comida.
              </TextApp>
            </View>

            <View className="flex-row justify-between gap-3">
              <TouchableOpacity
                onPress={() => router.replace('/(cliente)/encuestas/resultados/torta')}
                activeOpacity={0.8}
                className="flex-1 flex-row items-center justify-center bg-primary-800 border border-primary-500/30 px-4 py-3 rounded-2xl"
              >
                <FontAwesome6 name="chevron-left" size={14} color="#CD9AEA" />
                <TextApp className="text-bone-100 font-bold text-sm ml-2">
                  Experiencia
                </TextApp>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.replace('/(cliente)/encuestas/resultados/barras')}
                activeOpacity={0.8}
                className="flex-1 flex-row items-center justify-center bg-primary-800 border border-primary-500/30 px-4 py-3 rounded-2xl"
              >
                <TextApp className="text-bone-100 font-bold text-sm mr-2">
                  Satisfacción
                </TextApp>
                <FontAwesome6 name="chevron-right" size={14} color="#CD9AEA" />
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}