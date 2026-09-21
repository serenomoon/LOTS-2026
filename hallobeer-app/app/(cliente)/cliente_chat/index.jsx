import { View, ActivityIndicator } from 'react-native';
import { ScreenWrapper, TextApp, ChatConversationView, HeaderBar } from '@/components';
import { useAuth, useChatRealtime } from '@/hooks';
import { useState, useEffect, useRef } from 'react';
import { mesaService } from '@/services';
import { FontAwesome6 } from '@expo/vector-icons';

export default function ClienteChatScreen() {
  const { user } = useAuth();
  const [mesaID, setMesaID] = useState(null);
  const [mesaNumero, setMesaNumero] = useState(null);
  const [cargandoMesa, setCargandoMesa] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0); // 👈 Forzar recarga
  const channelRef = useRef(null);

  // ✅ Función para cargar la mesa
  const cargarMesaCliente = async () => {
    setCargandoMesa(true);
    const res = await mesaService.obtenerMesaOcupada(user?.id);

    if (res.ok && res.data) {
      setMesaID(res.data.id);
      setMesaNumero(res.data.numero);
    } else {
      // ✅ Si no tiene mesa, limpiar
      setMesaID(null);
      setMesaNumero(null);
    }
    setCargandoMesa(false);
  };

  // ✅ Cargar mesa al inicio
  useEffect(() => {
    if (!user?.id) return;
    cargarMesaCliente();
  }, [user?.id]);

  // ✅ Suscribirse a cambios de la mesa del cliente
  useEffect(() => {
    if (!user?.id) return;

    const channel = mesaService.suscribirCambiosMesasCliente(user.id, async (payload) => {
      console.log('📡 Cambio en mesa:', payload);

      // Verificar si la mesa es la del cliente
      const mesaActualizada = payload.new;

      if (mesaActualizada?.cliente_asignado_id === user.id) {
        // ✅ El cliente tiene una mesa (nueva o la misma)
        if (mesaActualizada.id !== mesaID) {
          // Es una mesa NUEVA
          setMesaID(mesaActualizada.id);
          setMesaNumero(mesaActualizada.numero);
          setRefreshKey((prev) => prev + 1); // 👈 Forzar recarga
        }
      } else if (payload.old?.cliente_asignado_id === user.id) {
        // ✅ El cliente PERDIÓ la mesa
        setMesaID(null);
        setMesaNumero(null);
        setRefreshKey((prev) => prev + 1); // 👈 Forzar recarga
      }
    });

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        mesaService.removerSubscripcionDB(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [user?.id, mesaID]);

  // ✅ Hook del chat — usamos `refreshKey` como dependencia
  const {
    mensajes,
    cargando: cargandoChat,
    nuevoMensaje,
    setNuevoMensaje,
    enviarMensaje,
  } = useChatRealtime({
    mesaId: mesaID,
    mesaNumero: mesaNumero,
    userId: user?.id,
    esMozo: false,
    key: refreshKey, // 👈 Forzar recarga
  });

  if (cargandoMesa) {
    return (
      <ScreenWrapper className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#2b9e82" />
      </ScreenWrapper>
    );
  }

  if (!mesaID) {
    return (
      <View className="flex-1 bg-primary-600 justify-center items-center p-6">
        <FontAwesome6 name="comments" size={50} color="#2b9e82" />
        <TextApp className="text-xl font-bold text-white text-center mt-4">
          Consulta al Mozo deshabilitada
        </TextApp>
        <TextApp className="text-gray-300 text-center mt-2">
          Debes tener una mesa asignada por el Mêtre para poder realizar consultas al mozo.
        </TextApp>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-primary-600">
      <View className="px-4">
        <HeaderBar subtitle="EXPERIENCIA RESTOBAR" />
      </View>
      <ChatConversationView
        mensajes={mensajes}
        cargando={cargandoChat}
        nuevoMensaje={nuevoMensaje}
        setNuevoMensaje={setNuevoMensaje}
        onEnviarMensaje={enviarMensaje}
        userId={user?.id}
        esMozo={false}
      />
    </View>
  );
}