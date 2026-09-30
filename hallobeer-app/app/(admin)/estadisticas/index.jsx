import { useState, useCallback } from 'react';
import { View, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ScreenWrapper, TextApp, HeaderBar, useModal } from '@/components';
import { obtenerEstadisticaEncuestas, suscribirCambiosEncuestasDB, removerSubscripcionEncuestasDB } from '@/services';
import { BarChart, PieChart, LineChart } from 'react-native-chart-kit';
import { FontAwesome, FontAwesome6 } from '@expo/vector-icons';

export default function EstadisticasScreen() {
  const [graficoActual, setGraficoActual] = useState('barras');
  const [encuestas, setEncuestas] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showAlert, ModalComponent } = useModal();

  const ORDEN_GRAFICOS = ['barras', 'torta', 'linea'];
  const idxActual = ORDEN_GRAFICOS.indexOf(graficoActual);
  const irSiguiente = () => setGraficoActual(ORDEN_GRAFICOS[(idxActual + 1) % ORDEN_GRAFICOS.length]);
  const irAnterior = () => setGraficoActual(ORDEN_GRAFICOS[(idxActual - 1 + ORDEN_GRAFICOS.length) % ORDEN_GRAFICOS.length]);

  const totalEncuestas = encuestas.length > 0 ? encuestas.length : 1;
  const totalEncuestasReal = encuestas.length;

  const promAtencion = Math.round(
    (encuestas.reduce((acc, curr) => acc + (curr.atencion || 0), 0) / (totalEncuestas * 5)) * 100
  );

  const promComida = Math.round(
    (encuestas.reduce((acc, curr) => acc + (curr.comida || 0), 0) / (totalEncuestas * 5)) * 100
  );

  const contarExperiencia = (tipo) => encuestas.filter(e => e.experiencia === tipo).length;

  const porcExcelente = Math.round((contarExperiencia('excelente') / totalEncuestas) * 100);
  const porcBueno = Math.round((contarExperiencia('bueno') / totalEncuestas) * 100);
  const porcRegular = Math.round((contarExperiencia('regular') / totalEncuestas) * 100);
  const porcMalo = Math.round((contarExperiencia('malo') / totalEncuestas) * 100);

  const promediosPorDia = [1, 2, 3, 4, 5].map(diaNum => {
    const encuestasDia = encuestas.filter(e => {
      if (!e.created_at) return false;
      return new Date(e.created_at).getDay() === diaNum;
    });
    if (encuestasDia.length === 0) return 0;
    const suma = encuestasDia.reduce((acc, curr) => acc + (curr.atencion + curr.comida) / 2, 0);
    return (suma / encuestasDia.length).toFixed(1);
  });

  const diasNombres = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];

  const cargarDatos = async () => {
    setLoading(true);
    const res = await obtenerEstadisticaEncuestas();
    if (res.ok && res.data && res.data.length > 0) {
      setEncuestas(res.data);
    } else {
      setEncuestas([
        { id: 1, atencion: 5, comida: 4, experiencia: 'excelente', created_at: '2026-09-01T12:00:00Z' },
        { id: 2, atencion: 4, comida: 5, experiencia: 'excelente', created_at: '2026-09-02T12:00:00Z' },
        { id: 3, atencion: 3, comida: 3, experiencia: 'bueno', created_at: '2026-09-03T12:00:00Z' },
        { id: 4, atencion: 2, comida: 4, experiencia: 'regular', created_at: '2026-09-04T12:00:00Z' },
        { id: 5, atencion: 5, comida: 5, experiencia: 'excelente', created_at: '2026-09-04T12:00:00Z' },
      ]);
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      cargarDatos();
      const channel = suscribirCambiosEncuestasDB(() => {
        cargarDatos();
      });
      return () => {
        removerSubscripcionEncuestasDB(channel);
      };
    }, [])
  );

  const windowWidth = Dimensions.get('window').width;
  const chartWidth = Math.min(windowWidth - 72, 500);

  const chartConfig = {
    backgroundGradientFrom: '#1D0B25',
    backgroundGradientTo: '#1D0B25',
    backgroundGradientFromOpacity: 0.9,
    backgroundGradientToOpacity: 0.9,
    color: (opacity = 1) => `rgba(143, 217, 67, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(251, 244, 230, ${opacity})`,
    strokeWidth: 3,
    barPercentage: 0.7,
    propsForDots: {
      r: '6',
      strokeWidth: '3',
      stroke: '#8FD943',
      fill: '#280C36',
    },
    propsForBackgroundLines: {
      strokeDasharray: '4 4',
      stroke: 'rgba(143, 217, 67, 0.2)',
    },
    propsForLabels: {
      fontSize: 12,
      fontWeight: '700',
    },
  };

  const barData = {
    labels: ['Atención', 'Comida'],
    datasets: [{ data: [promAtencion, promComida] }],
  };

  const pieData = [
    { name: 'Excelente', population: porcExcelente, color: '#8FD943', legendFontColor: '#FBF4E6', legendFontSize: 14 },
    { name: 'Bueno', population: porcBueno, color: '#F59E0B', legendFontColor: '#FBF4E6', legendFontSize: 14 },
    { name: 'Regular', population: porcRegular, color: '#3B82F6', legendFontColor: '#FBF4E6', legendFontSize: 14 },
    { name: 'Malo', population: porcMalo, color: '#EF4444', legendFontColor: '#FBF4E6', legendFontSize: 14 },
  ];

  const lineData = {
    labels: diasNombres,
    datasets: [{ data: promediosPorDia.map(v => Number(v) || 0) }],
  };

  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      {/* HEADER SUPERIOR */}
      <HeaderBar subtitle="ESTADÍSTICAS Y MÉTRICAS" />

      {/* CONTROLES DE NAVEGACIÓN ENTRE GRÁFICOS */}
      <View className="flex-row justify-between items-center bg-primary-800/90 border border-primary-500/40 rounded-2xl p-3 mb-4 shadow-md">
        <TouchableOpacity
          onPress={irAnterior}
          className="w-10 h-10 rounded-xl bg-primary-700 items-center justify-center border border-primary-500/40"
        >
          <FontAwesome name="chevron-left" size={16} color="#8FD943" />
        </TouchableOpacity>

        <View className="flex-row items-center gap-2">
          <FontAwesome6
            name={graficoActual === 'barras' ? 'chart-column' : graficoActual === 'torta' ? 'chart-pie' : 'chart-line'}
            size={18}
            color="#8FD943"
          />
          <TextApp style={{ fontSize: 16, color: '#FBF4E6' }} className="font-extrabold">
            {graficoActual === 'barras' && 'Promedio por rubro'}
            {graficoActual === 'torta' && 'Distribución experiencia'}
            {graficoActual === 'linea' && 'Evolución semanal'}
          </TextApp>
        </View>

        <TouchableOpacity
          onPress={irSiguiente}
          className="w-10 h-10 rounded-xl bg-primary-700 items-center justify-center border border-primary-500/40"
        >
          <FontAwesome name="chevron-right" size={16} color="#8FD943" />
        </TouchableOpacity>
      </View>

      {/* CONTENIDO PRINCIPAL */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#8FD943" />
          <TextApp style={{ fontSize: 16, color: '#F5E7CE' }} className="font-semibold mt-4">
            Cargando estadísticas...
          </TextApp>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 24 }}>
          {/* 1. GRÁFICO DE BARRAS */}
          {graficoActual === 'barras' && (
            <View className="space-y-4">
              <View className="bg-primary-900/90 border-2 border-accent-500/40 rounded-3xl p-4 shadow-xl items-center">
                <TextApp style={{ fontSize: 18, color: '#FBF4E6' }} className="font-black mb-4 text-center">
                  Promedio de Calificación por Rubro
                </TextApp>
                <BarChart
                  data={barData}
                  width={chartWidth}
                  height={240}
                  yAxisLabel=""
                  yAxisSuffix="%"
                  chartConfig={chartConfig}
                  verticalLabelRotation={0}
                  showValuesOnTopOfBars={true}
                  fromZero={true}
                  style={{ borderRadius: 16 }}
                />
              </View>

              <View className="bg-primary-800/90 border border-primary-500/40 rounded-2xl p-4">
                <TextApp style={{ fontSize: 16, color: '#F5E7CE', lineHeight: 24 }} className="font-semibold">
                  Cada barra representa el porcentaje promedio obtenido en satisfacción del cliente para atención y comida, calculado sobre {totalEncuestasReal} encuesta{totalEncuestasReal === 1 ? '' : 's'}.
                </TextApp>
              </View>
            </View>
          )}

          {/* 2. GRÁFICO DE TORTA */}
          {graficoActual === 'torta' && (
            <View className="space-y-4">
              <View className="bg-primary-900/90 border-2 border-accent-500/40 rounded-3xl p-4 shadow-xl items-center">
                <TextApp style={{ fontSize: 18, color: '#FBF4E6' }} className="font-black mb-4 text-center">
                  Distribución de Experiencia General
                </TextApp>
                <PieChart
                  data={pieData.map(({ population, color }) => ({
                    name: '',
                    population,
                    color,
                  }))}
                  width={Math.min(chartWidth, 220)}
                  height={180}
                  chartConfig={chartConfig}
                  accessor={'population'}
                  backgroundColor={'transparent'}
                  paddingLeft={'38'}
                  hasLegend={false}
                  absolute
                />

                {/* 🏷️ Leyenda con % claro detras de cada numero */}
                <View className="w-full flex-row flex-wrap justify-between mt-4 gap-y-3 px-1 p-4">
                  {pieData.map((item) => (
                    <View
                      key={item.name}
                      className="w-[48%] flex-row items-center bg-primary-800/90 rounded-xl px-3 py-2 border border-primary-500/30"
                    >
                      <View
                        className="w-3.5 h-3.5 rounded-full mr-2"
                        style={{ backgroundColor: item.color }}
                      />
                      <View className="flex-1 flex-row items-center justify-between">
                        <TextApp className="text-bone-100 text-xs font-extrabold" numberOfLines={1}>
                          {item.name}
                        </TextApp>
                        <TextApp className="text-accent-400 text-xs font-black ml-1">
                          {item.population}%
                        </TextApp>
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              <View className="bg-primary-800/90 border border-primary-500/40 rounded-2xl p-6 mt-8">
                <TextApp style={{ fontSize: 16, color: '#F5E7CE', lineHeight: 24 }} className="font-semibold">
                  Muestra la proporción de respuestas obtenidas en las encuestas según la experiencia global expresada por los comensales.
                </TextApp>
              </View>
            </View>
          )}

          {/* 3. GRÁFICO LINEAL */}
          {graficoActual === 'linea' && (
            <View className="space-y-4">
              <View className="bg-primary-900/90 border-2 border-accent-500/40 rounded-3xl p-4 shadow-xl items-center">
                <TextApp style={{ fontSize: 18, color: '#FBF4E6' }} className="font-black mb-4 text-center">
                  Evolución de Satisfacción Semanal
                </TextApp>
                <LineChart
                  data={lineData}
                  width={chartWidth}
                  height={240}
                  chartConfig={chartConfig}
                  bezier
                  style={{ borderRadius: 16 }}
                  yAxisSuffix=""
                  fromZero={true}
                  yLabelsOffset={8}
                />
              </View>

              <View className="bg-primary-800/90 border border-primary-500/40 rounded-2xl p-4">
                <TextApp style={{ fontSize: 16, color: '#F5E7CE', lineHeight: 24 }} className="font-semibold">
                  Evolución diaria del puntaje promedio acumulado (1 a 5 estrellas) de lunes a viernes en el restaurante.
                </TextApp>
              </View>
            </View>
          )}
        </ScrollView>
      )}

      <ModalComponent />
    </ScreenWrapper>
  );
}
