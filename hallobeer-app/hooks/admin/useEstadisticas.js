import { useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import { obtenerEstadisticaEncuestas, suscribirCambiosEncuestasDB, removerSubscripcionEncuestasDB } from '@/services';
import {
  TIPOS_GRAFICO_ESTADISTICAS,
  DIAS_SEMANA_NOMBRES,
  ENCUESTAS_THEME_COLORS
} from '@/constants';

/**
 * 📊 useEstadisticas.js
 * Custom Hook para desacoplar la computación matemática y el estado de estadísticas de la vista Admin.
 * Todas las configuraciones cromáticas consumen la paleta centralizada de @/constants.
 */
export function useEstadisticas() {
  const [graficoActual, setGraficoActual] = useState(TIPOS_GRAFICO_ESTADISTICAS.BARRAS);
  const [encuestas, setEncuestas] = useState([]);
  const [loading, setLoading] = useState(true);

  const cargarDatos = useCallback(async () => {
    setLoading(true);
    const res = await obtenerEstadisticaEncuestas();
    if (res.ok && Array.isArray(res.data)) {
      setEncuestas(res.data);
    } else {
      setEncuestas([]);
    }
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      cargarDatos();
      const channel = suscribirCambiosEncuestasDB(() => {
        cargarDatos();
      });
      return () => {
        removerSubscripcionEncuestasDB(channel);
      };
    }, [cargarDatos])
  );

  const hasEncuestas = encuestas.length > 0;
  const totalEncuestas = hasEncuestas ? encuestas.length : 1;

  // 1. Promedios globales
  const promAtencion = hasEncuestas
    ? Math.round((encuestas.reduce((acc, curr) => acc + (curr.atencion || 0), 0) / (totalEncuestas * 5)) * 100)
    : 0;

  const promComida = hasEncuestas
    ? Math.round((encuestas.reduce((acc, curr) => acc + (curr.comida || 0), 0) / (totalEncuestas * 5)) * 100)
    : 0;

  // 2. Porcentajes de Experiencia General
  const contarExperiencia = (tipo) => encuestas.filter((e) => String(e.experiencia).toLowerCase() === tipo).length;

  const porcExcelente = hasEncuestas ? Math.round((contarExperiencia('excelente') / totalEncuestas) * 100) : 0;
  const porcBueno = hasEncuestas ? Math.round((contarExperiencia('bueno') / totalEncuestas) * 100) : 0;
  const porcRegular = hasEncuestas ? Math.round((contarExperiencia('regular') / totalEncuestas) * 100) : 0;
  const porcMalo = hasEncuestas ? Math.round((contarExperiencia('malo') / totalEncuestas) * 100) : 0;

  // 3. Evolución por Día de la semana (Dom a Sáb, 0 a 6)
  const promediosPorDia = [0, 1, 2, 3, 4, 5, 6].map((diaNum) => {
    const encuestasDia = encuestas.filter((e) => {
      if (!e.created_at) return false;
      return new Date(e.created_at).getDay() === diaNum;
    });
    if (encuestasDia.length === 0) return 0;
    const suma = encuestasDia.reduce((acc, curr) => acc + (curr.atencion + curr.comida) / 2, 0);
    return Number((suma / encuestasDia.length).toFixed(1));
  });

  const barData = {
    labels: ['Atención', 'Comida'],
    datasets: [{ data: [promAtencion, promComida] }]
  };

  const pieData = [
    {
      name: '% Excelente',
      population: porcExcelente,
      color: ENCUESTAS_THEME_COLORS.PIE_EXCELENTE,
      legendFontColor: ENCUESTAS_THEME_COLORS.CHART_TEXT,
      legendFontSize: 13
    },
    {
      name: '% Bueno',
      population: porcBueno,
      color: ENCUESTAS_THEME_COLORS.PIE_BUENO,
      legendFontColor: ENCUESTAS_THEME_COLORS.CHART_TEXT,
      legendFontSize: 13
    },
    {
      name: '% Regular',
      population: porcRegular,
      color: ENCUESTAS_THEME_COLORS.PIE_REGULAR,
      legendFontColor: ENCUESTAS_THEME_COLORS.CHART_TEXT,
      legendFontSize: 13
    },
    {
      name: '% Malo',
      population: porcMalo,
      color: ENCUESTAS_THEME_COLORS.PIE_MALO,
      legendFontColor: ENCUESTAS_THEME_COLORS.CHART_TEXT,
      legendFontSize: 13
    }
  ];

  const lineData = {
    labels: DIAS_SEMANA_NOMBRES,
    datasets: [{ data: promediosPorDia }]
  };

  return {
    graficoActual,
    setGraficoActual,
    loading,
    hasEncuestas,
    totalEncuestasReal: encuestas.length,
    barData,
    pieData,
    lineData,
    recargar: cargarDatos
  };
}
