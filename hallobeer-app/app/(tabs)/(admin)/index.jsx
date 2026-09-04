import { View, ScrollView, ActivityIndicator, Image } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { TextApp, CustomButton, useModal } from '@/components';
import { obtenerClientesPendientes, aprobarCliente, rechazarCliente } from '@/services';
import * as Haptics from 'expo-haptics';
import { useCallback, useState } from 'react';



export default function AdminHomeScreen() {
  const router = useRouter();

  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showAlert, showConfirm, ModalComponent } = useModal();

  //Traer la lista de clientes Pendientes
  const cargarClientes = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    const res = await obtenerClientesPendientes();
    if (res.ok) {
      setClientes(res.data);
    } else {
      showAlert('Error', 'No se pudieron cargar los clientes pendientes');
    }
    if (showLoading) setLoading(false);
  };

  //Vuelve a cargar la lista de Clientes cada vez que el Dueño vuelve a entrar en esta pantalla
  useFocusEffect(
    useCallback(() => {
      cargarClientes();
    }, [])
  );

  //Modal de doble confirmación para aprobar el cliente
  const handleAprobar = (cliente) => {
    showConfirm(
      'Aprobar Cliente',
      `¿Deseás aprobar el registro de ${cliente.nombre} ${cliente.apellido}?`,
      {
        onAccept: async () => {
          const res = await aprobarCliente(cliente.id);
          if (res.ok) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            showAlert('¡Éxito!', 'Cliente aprobado correctamente.');
            cargarClientes(false);
          } else {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            showAlert('Error', res.error || 'No se pudo aprobar al cliente.');
          }
        }
      }
    );
  };

  //Modal de doble confirmación para rechazar el cliente
  const handleRechazar = (cliente) => {
    showConfirm(
      'Rechazar Cliente',
      `¿Deseás rechazar la solicitud de ${cliente.nombre} ${cliente.apellido}?`,
      {
        onAccept: async () => {
          const res = await rechazarCliente(cliente.id);
          if (res.ok) {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            showAlert('Solicitud Rechazada', 'El cliente ha sido rechazado.');
            cargarClientes(false);
          } else {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            showAlert('Error', res.error || 'No se pudo rechazar la solicitud.');
          }
        }
      }
    );
  };


  return (
    <View className="flex-1 bg-primary-600 justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82] mb-6">
        Panel de Administración
      </TextApp>

      {/* SECCIÓN CLIENTES PENDIENTES */}
      <TextApp className="text-lg font-bold text-primary-200 mb-3 align-self-start">
        Clientes Pendientes de Aprobación ({clientes.length})
      </TextApp>

      {loading ? (
        <ActivityIndicator size="large" color="#f59e0b" className="my-4" />
      ) : clientes.length === 0 ? (
        <View className="bg-primary-700/60 p-4 rounded-xl mb-6 w-full items-center">
          <TextApp className="text-primary-300">No hay clientes pendientes de aprobación</TextApp>
        </View>
      ) : (
        <ScrollView className="w-full max-h-64 mb-6">
          {clientes.map((cliente) => (
            <View key={cliente.id} className="bg-primary-700 p-4 rounded-xl mb-3 flex-row items-center justify-between border border-primary-500/30">
              <View className="flex-row items-center flex-1 mr-2">
                <Image
                  source={{ uri: cliente.foto_url || 'https://via.placeholder.com/150' }}
                  className="w-12 h-12 rounded-full mr-3 border border-primary-400"
                />
                <View className="flex-1">
                  <TextApp className="font-bold text-primary-100">{cliente.nombre} {cliente.apellido}</TextApp>
                  <TextApp className="text-xs text-primary-300">DNI: {cliente.dni}</TextApp>
                </View>
              </View>

              <View className="flex-row gap-x-2">
                <CustomButton
                  textContent="✓"
                  variant="primary"
                  size="sm"
                  onPress={() => handleAprobar(cliente)}
                />
                <CustomButton
                  textContent="✕"
                  variant="secondary"
                  size="sm"
                  onPress={() => handleRechazar(cliente)}
                />
              </View>
            </View>
          ))}
        </ScrollView>

      )}

      <CustomButton
        textContent="Lista empleados"
        icon="👥"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(admin)/empleados')}
      />

      <CustomButton
        textContent="Alta empleados"
        icon="👥"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(admin)/empleados/alta')}
      />

      <CustomButton
        textContent="Gestión de Mesas"
        icon="🪑"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(metre)/mesas')}
      />

      <CustomButton
        textContent="Estadísticas"
        icon="📊"
        variant="primary"
        size="lg"
        containerClassName="w-full mb-4"
        onPress={() => router.push('/(admin)/estadisticas')}
      />
      <ModalComponent />

    </View>
  );
}