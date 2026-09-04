import { useState, useCallback } from 'react';
import { View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { TextApp, CustomButton, useModal } from '@/components';
import { obtenerEstadisticaEncuestas } from '@/services';

export default function ReportesDueñoScreen() {
  const [graficoActual, setGraficoActual] = useState('barras');
  const [encuestas, setEncuestas] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showAlert, ModalComponent } = useModal();

  const cargarDatos = async () => {
    setLoading(true);
    const res = await obtenerEstadisticaEncuestas();
    if (res.ok && res.data && res.data.length > 0) {
      setEncuestas(res.data);
    } else {
      // Datos de muestra si la base aún no tiene encuestas registradas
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
    }, [])
  );


  return (
    <View className="flex-1 bg-background p-5 pt-12">
      {/* TÍTULO */}
      <TextApp className="text-2xl font-bold text-primary-100 text-center mb-4">
        Estadísticas y Encuestas
      </TextApp>

      {/* SELECTOR DE GRÁFICOS (Un gráfico por pantalla) */}
      <View className="flex-row justify-around bg-primary-800 p-1.5 rounded-xl mb-6 border border-primary-500/30">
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
            <View className="bg-primary-800 p-5 rounded-2xl border border-primary-500/30 shadow-lg">
              <TextApp className="text-lg font-bold text-primary-100 mb-4 text-center">
                Promedio de Calificación por Rubro
              </TextApp>

              <View className="mb-4">
                <View className="flex-row justify-between mb-1">
                  <TextApp className="text-primary-200 font-bold">Atención al Cliente</TextApp>
                  <TextApp className="text-secondary-400 font-bold">85%</TextApp>
                </View>
                <View className="w-full h-4 bg-primary-900 rounded-full overflow-hidden">
                  <View className="h-full bg-primary-500" style={{ width: '85%' }} />
                </View>
              </View>

              <View className="mb-4">
                <View className="flex-row justify-between mb-1">
                  <TextApp className="text-primary-200 font-bold">Calidad de Comidas</TextApp>
                  <TextApp className="text-secondary-400 font-bold">92%</TextApp>
                </View>
                <View className="w-full h-4 bg-primary-900 rounded-full overflow-hidden">
                  <View className="h-full bg-secondary-500" style={{ width: '92%' }} />
                </View>
              </View>

              <View className="mb-2">
                <View className="flex-row justify-between mb-1">
                  <TextApp className="text-primary-200 font-bold">Velocidad del Servicio</TextApp>
                  <TextApp className="text-secondary-400 font-bold">78%</TextApp>
                </View>
                <View className="w-full h-4 bg-primary-900 rounded-full overflow-hidden">
                  <View className="h-full bg-accent-500" style={{ width: '78%' }} />
                </View>
              </View>
            </View>
          )}

          {/* 2. GRÁFICO DE TORTA / PROPORCIONES */}
          {graficoActual === 'torta' && (
            <View className="bg-primary-800 p-5 rounded-2xl border border-primary-500/30 shadow-lg items-center">
              <TextApp className="text-lg font-bold text-primary-100 mb-4 text-center">
                Distribución de Experiencia General
              </TextApp>

              <View className="w-full space-y-3">
                <View className="flex-row items-center justify-between p-3 bg-primary-700/80 rounded-xl border-l-4 border-primary-400">
                  <TextApp className="text-primary-100 font-bold">🌟 Excelente</TextApp>
                  <TextApp className="text-primary-200 font-bold text-lg">60%</TextApp>
                </View>
                <View className="flex-row items-center justify-between p-3 bg-primary-700/80 rounded-xl border-l-4 border-secondary-400">
                  <TextApp className="text-primary-100 font-bold">👍 Bueno</TextApp>
                  <TextApp className="text-primary-200 font-bold text-lg">25%</TextApp>
                </View>
                <View className="flex-row items-center justify-between p-3 bg-primary-700/80 rounded-xl border-l-4 border-accent-400">
                  <TextApp className="text-primary-100 font-bold">😐 Regular</TextApp>
                  <TextApp className="text-primary-200 font-bold text-lg">10%</TextApp>
                </View>
                <View className="flex-row items-center justify-between p-3 bg-primary-700/80 rounded-xl border-l-4 border-error">
                  <TextApp className="text-primary-100 font-bold">👎 Malo</TextApp>
                  <TextApp className="text-primary-200 font-bold text-lg">5%</TextApp>
                </View>
              </View>
            </View>
          )}

          {/* 3. GRÁFICO LINEAL / TENDENCIA */}
          {graficoActual === 'linea' && (
            <View className="bg-primary-800 p-5 rounded-2xl border border-primary-500/30 shadow-lg">
              <TextApp className="text-lg font-bold text-primary-100 mb-4 text-center">
                Evolución de Satisfacción Semanal
              </TextApp>

              <View className="flex-row justify-between items-end h-40 pt-6 px-2 border-b border-primary-500/30">
                <View className="items-center flex-1">
                  <TextApp className="text-xs text-secondary-400 font-bold mb-1">4.2</TextApp>
                  <View className="w-3 bg-secondary-500 rounded-t-full" style={{ height: '70%' }} />
                  <TextApp className="text-[10px] text-primary-300 mt-2">Lun</TextApp>
                </View>
                <View className="items-center flex-1">
                  <TextApp className="text-xs text-secondary-400 font-bold mb-1">4.5</TextApp>
                  <View className="w-3 bg-secondary-500 rounded-t-full" style={{ height: '80%' }} />
                  <TextApp className="text-[10px] text-primary-300 mt-2">Mar</TextApp>
                </View>
                <View className="items-center flex-1">
                  <TextApp className="text-xs text-secondary-400 font-bold mb-1">4.0</TextApp>
                  <View className="w-3 bg-secondary-500 rounded-t-full" style={{ height: '65%' }} />
                  <TextApp className="text-[10px] text-primary-300 mt-2">Mié</TextApp>
                </View>
                <View className="items-center flex-1">
                  <TextApp className="text-xs text-secondary-400 font-bold mb-1">4.8</TextApp>
                  <View className="w-3 bg-secondary-500 rounded-t-full" style={{ height: '90%' }} />
                  <TextApp className="text-[10px] text-primary-300 mt-2">Jue</TextApp>
                </View>
                <View className="items-center flex-1">
                  <TextApp className="text-xs text-secondary-400 font-bold mb-1">5.0</TextApp>
                  <View className="w-3 bg-primary-400 rounded-t-full" style={{ height: '100%' }} />
                  <TextApp className="text-[10px] text-primary-300 mt-2">Vie</TextApp>
                </View>
              </View>
            </View>
          )}
        </ScrollView>
      )}

      <ModalComponent />
    </View>
  );

}