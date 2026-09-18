import { View, ActivityIndicator } from 'react-native';
import { ScreenWrapper, TextApp, ChatConversationView, HeaderBar } from '@/components';
import { useAuth, useChatRealtime } from '@/hooks';
import { useState, useEffect } from 'react';
import { mesaService } from '@/services';
import { FontAwesome6 } from '@expo/vector-icons';

export default function ClienteChatScreen() {
  const { user } = useAuth();
  const [mesaID, setMesaID] = useState(null);
  const [pedidoID, setPedidoID] = useState(null);
  const [mesaNumero, setMesaNumero] = useState(null);
  const [cargandoMesa, setCargandoMesa] = useState(true);

  useEffect(() => {
    const cargarMesaCliente = async () => {
      const res = await mesaService.obtenerMesaOcupada(user?.id);

      if (res.ok && res.data) {
        setMesaID(res.data.id);
        setMesaNumero(res.data.numero);
      }
      setCargandoMesa(false);
    };
    cargarMesaCliente();
  }, [user?.id]);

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
  });

  if (cargandoMesa) {
    return (
      <ScreenWrapper className="flex-1  justify-center items-center">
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