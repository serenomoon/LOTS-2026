import { View, ActivityIndicator } from 'react-native';
import { TextApp, ChatConversationView } from '@/components';
import { useAuth, useChatRealtime } from '@/hooks';
import { useState, useEffect } from 'react';
import { obtenerPedidoActualCliente } from '@/services';
import { FontAwesome6 } from '@expo/vector-icons';

export default function ClienteChatScreen() {
  const { user } = useAuth();
  const [mesaID, setMesaID] = useState(null);
  const [cargandoMesa, setCargandoMesa] = useState(true);

  useEffect(() => {
    const cargarMesaCliente = async () => {
      const res = await obtenerPedidoActualCliente({ userId: user?.id });
      if (res.success && res.pedido) {
        setMesaID(res.pedido.id);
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
    userId: user?.id,
    esMozo: false,
  });

  if (cargandoMesa) {
    return (
      <View className="flex-1 bg-primary-600 justify-center items-center">
        <ActivityIndicator size="large" color="#2b9e82" />
      </View>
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