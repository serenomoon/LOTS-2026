import { View, ScrollView, ActivityIndicator, Dimensions, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { PieChart } from 'react-native-chart-kit';
import { HeaderBar, TextApp } from '@/components';
import { useEstadisticas } from '@/hooks';
import { CHART_CONFIG_THEME } from '@/constants';

export default function ResultadosTortaScreen() {
  const router = useRouter();
  const { loading, hasEncuestas, pieData, totalEncuestasReal } = useEstadisticas();

  // 👇 Torta proporcional al ancho del dispositivo (nunca mayor a 260)
  const windowWidth = Dimensions.get('window').width;
  const diametroDeseado = Math.min(windowWidth * 0.4, 120);
  const chartSize = diametroDeseado * 1.4; 

  const pieDataSinLabels = pieData.map(({ population, color }) => ({
    name: '',
    population,
    color,
    legendFontColor: color,
    legendFontSize: 10,
  }));

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['left', 'right']}>
      <HeaderBar subtitle="Experiencia" />

      <View className="px-4 mb-2">
        <TextApp className="text-3xl font-black text-accent-500">
          Experiencia
        </TextApp>
        <TextApp className="text-primary-300 text-sm">
          Distribución de opiniones generales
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
                Distribución de Experiencia General
              </TextApp>

              {/* 🥧 Torta adaptativa, centrada */}
              <View className="items-center justify-center py-2">
                <PieChart
                  data={pieDataSinLabels}
                  width={chartSize}
                  height={chartSize}
                  chartConfig={CHART_CONFIG_THEME}
                  accessor="population"
                  backgroundColor="transparent"
                  paddingLeft="40"
                  absolute={true}
                  hasLegend={false}
                />
              </View>

              {/* 🏷️ Leyenda en 2 columnas */}
              <View className="w-full flex-row flex-wrap justify-between mt-5 gap-y-3">
                {pieData.map((item) => (
                  <View
                    key={item.name}
                    className="w-[48%] flex-row items-center bg-primary-900/60 rounded-xl px-3 py-2 border border-primary-500/20"
                  >
                    <View
                      className="w-3.5 h-3.5 rounded-full mr-2"
                      style={{ backgroundColor: item.color }}
                    />
                    <View className="flex-1">
                      <TextApp className="text-bone-100 text-xs font-bold" numberOfLines={1}>
                        {item.name}
                      </TextApp>
                      <TextApp className="text-primary-300 text-[10px]">
                        {item.population}%
                      </TextApp>
                    </View>
                  </View>
                ))}
              </View>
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
                Muestra cómo se reparten las opiniones generales de los clientes
                entre las categorías Excelente, Bueno, Regular y Malo.
              </TextApp>
            </View>

            <View className="flex-row justify-between gap-3">
              <TouchableOpacity
                onPress={() => router.replace('/(cliente)/encuestas/resultados/barras')}
                activeOpacity={0.8}
                className="flex-1 flex-row items-center justify-center bg-primary-800 border border-primary-500/30 px-4 py-3 rounded-2xl"
              >
                <FontAwesome6 name="chevron-left" size={14} color="#CD9AEA" />
                <TextApp className="text-bone-100 font-bold text-sm ml-2">
                  Satisfacción
                </TextApp>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.replace('/(cliente)/encuestas/resultados/linea')}
                activeOpacity={0.8}
                className="flex-1 flex-row items-center justify-center bg-primary-800 border border-primary-500/30 px-4 py-3 rounded-2xl"
              >
                <TextApp className="text-bone-100 font-bold text-sm mr-2">
                  Evolución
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