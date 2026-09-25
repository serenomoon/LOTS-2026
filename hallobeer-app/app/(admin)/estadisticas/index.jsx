import { useState, useCallback } from 'react';
import { View, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ScreenWrapper, TextApp, CustomButton, useModal } from '@/components';
import { obtenerEstadisticaEncuestas, suscribirCambiosEncuestasDB, removerSubscripcionEncuestasDB } from '@/services';
import { BarChart, PieChart, LineChart } from 'react-native-chart-kit';
import { FontAwesome } from '@expo/vector-icons';
export default function EstadisticasScreen() {
  const [graficoActual, setGraficoActual] = useState('barras');
  const [encuestas, setEncuestas] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showAlert, ModalComponent } = useModal();

  const ORDEN_GRAFICOS = ['barras', 'torta', 'linea'];
  const idxActual = ORDEN_GRAFICOS.indexOf(graficoActual);
  const irSiguiente = () => setGraficoActual(ORDEN_GRAFICOS[(idxActual + 1) % ORDEN_GRAFICOS.length]);
  const irAnterior = () => setGraficoActual(ORDEN_GRAFICOS[(idxActual - 1 + ORDEN_GRAFICOS.length) % ORDEN_GRAFICOS.length]);

  const totalEncuestas = encuestas.length > 0 ? encuestas.length : 1; // (evitamos dividir por 0)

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

  // -------------------------------------

  const cargarDatos = async () => {
    setLoading(true);
    const res = await obtenerEstadisticaEncuestas();
    if (res.ok && res.data && res.data.length > 0) {
      setEncuestas(res.data);
    } else {
      setEncuestas([
        { id: 1, atencion: 5, comida: 4, experiencia: 'excelente', fecha: '2026-09-01' },
        { id: 2, atencion: 4, comida: 5, experiencia: 'excelente', fecha: '2026-09-02' },
        { id: 3, atencion: 3, comida: 3, experiencia: 'bueno', fecha: '2026-09-03' },
        { id: 4, atencion: 2, comida: 4, experiencia: 'regular', fecha: '2026-09-04' },
        { id: 5, atencion: 5, comida: 5, experiencia: 'excelente', fecha: '2026-09-04' },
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

  const screenWidth = Dimensions.get("window").width - 40 > 600 ? 600 : Dimensions.get("window").width - 80;

  const chartConfig = {
    backgroundGradientFrom: "#1f1d2e",
    backgroundGradientTo: "#1f1d2e",
    color: (opacity = 1) => `rgba(164, 118, 219, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(235, 235, 245, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.8,
  };

  const barData = {
    labels: ["Atención", "Comida"],
    datasets: [{ data: [promAtencion, promComida] }]
  };

  const pieData = [
    { name: '% Excelente', population: porcExcelente, color: '#CD9AEA', legendFontColor: '#ebebf5', legendFontSize: 13 },
    { name: '% Bueno', population: porcBueno, color: '#f59e0b', legendFontColor: '#ebebf5', legendFontSize: 13 },
    { name: '% Regular', population: porcRegular, color: '#686868', legendFontColor: '#ebebf5', legendFontSize: 13 },
    { name: '% Malo', population: porcMalo, color: '#dc2626', legendFontColor: '#ebebf5', legendFontSize: 13 },
  ];

  const lineData = {
    labels: diasNombres,
    datasets: [{ data: promediosPorDia.map(v => Number(v) || 0) }]
  };

  return (
    <ScreenWrapper className="flex-1  p-5 pt-12">
      {/* TÍTULO */}
      <TextApp className="text-2xl font-bold text-primary-100 text-center mb-4">
        Estadísticas y Encuestas
      </TextApp>

      {/* SELECTOR DE GRÁFICOS (Un gráfico por pantalla) */}
      {/* <View className="flex-row justify-around bg-primary-800 p-1.5 rounded-xl mb-6 border border-primary-500/30">
        <TouchableOpacity
          onPress={() => setGraficoActual('barras')}
          className={`px-4 py-2 rounded-lg flex-1 items-center ${graficoActual === 'barras' ? 'bg-primary-500' : ''
            }`}
        >
          <TextApp className={`font-bold ${graficoActual === 'barras' ? 'text-white' : 'text-primary-300'}`}>
            📊 Barras
          </TextApp>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setGraficoActual('torta')}
          className={`px-4 py-2 rounded-lg flex-1 items-center ${graficoActual === 'torta' ? 'bg-primary-500' : ''
            }`}
        >
          <TextApp className={`font-bold ${graficoActual === 'torta' ? 'text-white' : 'text-primary-300'}`}>
            🥧 Torta
          </TextApp>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setGraficoActual('linea')}
          className={`px-4 py-2 rounded-lg flex-1 items-center ${graficoActual === 'linea' ? 'bg-primary-500' : ''
            }`}
        >
          <TextApp className={`font-bold ${graficoActual === 'linea' ? 'text-white' : 'text-primary-300'}`}>
            📈 Lineal
          </TextApp>
        </TouchableOpacity>
      </View> */}
      <View className="flex-row justify-between items-center mb-6 px-4">
        <TouchableOpacity onPress={irAnterior} className="p-3 bg-primary-700 rounded-full">
          <FontAwesome name="chevron-left" size={18} color="#CD9AEA" />
        </TouchableOpacity>

        <TextApp className="text-primary-100 font-bold text-lg">
          {graficoActual === 'barras' && '📊 Promedio por rubro'}
          {graficoActual === 'torta' && '🥧 Distribución de experiencias'}
          {graficoActual === 'linea' && '📈 Evolución semanal'}
        </TextApp>

        <TouchableOpacity onPress={irSiguiente} className="p-3 bg-primary-700 rounded-full">
          <FontAwesome name="chevron-right" size={18} color="#CD9AEA" />
        </TouchableOpacity>
      </View>

      {/* CONTENIDO DEL GRÁFICO SELECCIONADO */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#f59e0b" />
        </View>
      ) : (
        <ScrollView className="flex-1">
          {/* 1. GRÁFICO DE BARRAS */}
          {graficoActual === 'barras' && (
            <View className="bg-primary-800 p-5 rounded-2xl border border-primary-500/30 shadow-lg items-center">
              <TextApp className="text-lg font-bold text-primary-100 mb-4 text-center">
                Promedio de Calificación por Rubro
              </TextApp>
              <BarChart
                data={barData}
                width={screenWidth}
                height={220}
                yAxisLabel=""
                yAxisSuffix="%"
                chartConfig={chartConfig}
                verticalLabelRotation={0}
                showValuesOnTopOfBars={true}
                fromZero={true}
                style={{ borderRadius: 16 }}
              />
            </View>
          )}

          {/* 2. GRÁFICO DE TORTA / PROPORCIONES */}
          {graficoActual === 'torta' && (
            <View className="bg-primary-800 p-5 rounded-2xl border border-primary-500/30 shadow-lg items-center">
              <TextApp className="text-lg font-bold text-primary-100 mb-4 text-center">
                Distribución de Experiencia General
              </TextApp>
              <PieChart
                data={pieData}
                width={screenWidth}
                height={220}
                chartConfig={chartConfig}
                accessor={"population"}
                backgroundColor={"transparent"}
                paddingLeft={"15"}
                absolute
              />
            </View>
          )}

          {/* 3. GRÁFICO LINEAL / TENDENCIA */}
          {graficoActual === 'linea' && (
            <View className="bg-primary-800 p-5 rounded-2xl border border-primary-500/30 shadow-lg items-center">
              <TextApp className="text-lg font-bold text-primary-100 mb-4 text-center">
                Evolución de Satisfacción Semanal
              </TextApp>
              <LineChart
                data={lineData}
                width={screenWidth}
                height={220}
                chartConfig={chartConfig}
                bezier
                style={{ borderRadius: 16 }}
                yAxisSuffix=""
                fromZero={true}
                yLabelsOffset={10}
              />
            </View>
          )}
        </ScrollView>
      )}

      <ModalComponent />
    </ScreenWrapper>
  );
}
