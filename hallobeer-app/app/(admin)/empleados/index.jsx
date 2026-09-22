import { View, ScrollView, TouchableOpacity } from 'react-native';
import { TextApp, HeaderBar, SectionHeader, ScreenWrapper } from '@/components';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function EmpleadosScreen() {
  const router = useRouter();
  const [stats, setStats] = useState({
    total: 0,
    mozos: 0,
    cocineros: 0,
    cantineros: 0,
  });

  useEffect(() => {
    const cargarStats = async () => {
      const { data } = await supabase
        .from('perfiles')
        .select('rol')
        .in('rol', ['mozo', 'cocinero', 'bartender', 'metre']);

      if (data) {
        setStats({
          total: data.length,
          mozos: data.filter(e => e.rol === 'mozo').length,
          metres: data.filter(e => e.rol === 'metre').length,
          cocineros: data.filter(e => e.rol === 'cocinero').length,
          cantineros: data.filter(e => e.rol === 'bartender').length,
        });
      }
    };
    cargarStats();
  }, []);

  const ACCIONES = [
    {
      id: 'lista',
      titulo: 'Lista de Empleados',
      descripcion: 'Ver, editar y gestionar el personal del restobar',
      icono: 'users',
      color: '#2b9e82',
      bgColor: 'bg-primary-700',
      borderColor: 'border-secondary-500',
      ruta: '/(admin)/empleados/lista_empleados',
    },
    {
      id: 'alta',
      titulo: 'Alta de Empleado',
      descripcion: 'Registrar un nuevo integrante del equipo',
      icono: 'user-plus',
      color: '#8FD943',
      bgColor: 'bg-primary-700',
      borderColor: 'border-accent-500',
      ruta: '/(admin)/empleados/alta',
    },
  ];

  return (
    <ScreenWrapper>
      <HeaderBar />

      <SectionHeader
        title="Gestión de Empleados"
        subtitle="Administrá el personal del restobar"
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'start', paddingBottom: 20 }}
      >
        {/* ESTADÍSTICAS RÁPIDAS */}
        <View className="flex-row gap-2 mb-4">
          <View className="flex-1 bg-primary-700 border border-secondary-500 rounded-xl p-3 items-center">
            <TextApp className="text-2xl font-bold text-secondary-500">{stats.total}</TextApp>
            <TextApp className="text-xs text-primary-300">Total</TextApp>
          </View>
          <View className="flex-1 bg-primary-700 border border-secondary-500 rounded-xl p-3 items-center">
            <TextApp className="text-2xl font-bold text-secondary-500">{stats.mozos}</TextApp>
            <TextApp className="text-xs text-primary-300">Mozos</TextApp>
          </View>
          <View className="flex-1 bg-primary-700 border border-secondary-500 rounded-xl p-3 items-center">
            <TextApp className="text-2xl font-bold text-secondary-500">{stats.metres}</TextApp>
            <TextApp className="text-xs text-primary-300">Metres</TextApp>
          </View>
          <View className="flex-1 bg-primary-700 border border-secondary-500 rounded-xl p-3 items-center">
            <TextApp className="text-2xl font-bold text-secondary-500">{stats.cocineros}</TextApp>
            <TextApp className="text-xs text-primary-300">Cocineros</TextApp>
          </View>
          <View className="flex-1 bg-primary-700 border border-secondary-500 rounded-xl p-3 items-center">
            <TextApp className="text-2xl font-bold text-secondary-500">{stats.cantineros}</TextApp>
            <TextApp className="text-xs text-primary-300">Baristas</TextApp>
          </View>
        </View>

        {/* TARJETAS DE ACCIONES */}

        {ACCIONES.map((accion, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => router.push(accion.ruta)}
            className={`${accion.bgColor} ${accion.borderColor} border-2 rounded-2xl p-8 mb-4 flex-row items-center`}>
            <View
              className="w-20 h-20 rounded-2xl justify-center items-center mr-5"
              style={{ backgroundColor: `${accion.color}20` }}
            >
              <FontAwesome6 name={accion.icono} size={32} color={accion.color} />
            </View>

            <View className="flex-1">
              <TextApp className="text-xl font-bold text-bone-100 mb-2">
                {accion.titulo}
              </TextApp>
              <TextApp className="text-base text-primary-300">
                {accion.descripcion}
              </TextApp>
            </View>

            <FontAwesome6 name="chevron-right" size={24} color={accion.color} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </ScreenWrapper>
  );
}