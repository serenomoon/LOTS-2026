import { useState, useEffect } from 'react';
import { View, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { ScreenWrapper, TextApp, ChatConversationView, HeaderBar } from '@/components';
import { useAuth, useChatRealtime } from '@/hooks';
import { mesaService } from '@/services';
import { FontAwesome6 } from '@expo/vector-icons';


export default function ConsultasChatScreen() {
  const { user } = useAuth();

  const [mesasOcupadas, setMesasOcupadas] = useState([]);
  const [mesaSeleccionada, setMesaSeleccionada] = useState(null);
  const [cargandoMesas, setCargandoMesas] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const cargarMesasOcupadas = async () => {
      const res = await mesaService.obtenerOcupadas();

      if (res.ok && isMounted) {
        const mesas = res.data || [];
        setMesasOcupadas(mesas);

        if (mesas.length > 0 && !mesaSeleccionada) {
          setMesaSeleccionada(mesas[0]);
        }
      }
      if (isMounted) setCargandoMesas(false);
    };

    cargarMesasOcupadas();

    return () => {
      isMounted = false;
    };
  }, []);

  const clienteIdNotif = mesaSeleccionada?.cliente_asignado_id;

  const {
    mensajes,
    cargando: cargandoChat,
    nuevoMensaje,
    setNuevoMensaje,
    enviarMensaje,
  } = useChatRealtime({
    mesaId: mesaSeleccionada?.id,
    mesaNumero: mesaSeleccionada?.numero,
    userId: user?.id,
    esMozo: true,
    clienteId: clienteIdNotif,
  });

  console.log('🔍 mesaSeleccionada:', {
    id: mesaSeleccionada?.id,
    numero: mesaSeleccionada?.numero,
    cliente_asignado_id: mesaSeleccionada?.cliente_asignado_id,
    cliente: mesaSeleccionada?.cliente,
    clienteIdNotif,
  });

  if (cargandoMesas) {
    return (
      <ScreenWrapper className="flex-1  justify-center items-center">
        <ActivityIndicator size="large" color="#2b9e82" />
      </ScreenWrapper>
    );
  }

  if (mesasOcupadas.length === 0) {
    return (
      <View className="flex-1 bg-primary-600 justify-center items-center p-6">
        <FontAwesome6 name="comments" size={50} color="#2b9e82" />
        <TextApp className="text-xl font-bold text-white text-center mt-4">
          No hay consultas activas
        </TextApp>
        <TextApp className="text-gray-300 text-center mt-2">
          En este momento no hay mesas ocupadas con consultas de clientes.
        </TextApp>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-primary-600">
      {/* Selector Horizontal de Mesas Ocupadas */}
      <View className="px-4">
        <HeaderBar subtitle="EXPERIENCIA RESTOBAR" />
      </View>
      <View className="bg-primary-800 p-3 border-b border-primary-500/20">
        <TextApp className="text-xs font-bold text-gray-300 mb-2">
          MESAS OCUPADAS:
        </TextApp>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
          {mesasOcupadas.map((mesa) => {
            const esSeleccionada = mesaSeleccionada?.id === mesa.id;
            return (
              <TouchableOpacity
                key={mesa.id}
                onPress={() => setMesaSeleccionada(mesa)}
                className={`px-4 py-2 rounded-xl mr-2 flex-row items-center ${esSeleccionada ? 'bg-[#2b9e82]' : 'bg-primary-700'
                  }`}
              >
                <FontAwesome6
                  name="utensils"
                  size={14}
                  color={esSeleccionada ? 'white' : '#9ca3af'}
                  style={{ marginRight: 6 }}
                />
                <TextApp className={`font-bold ${esSeleccionada ? 'text-white' : 'text-gray-300'}`}>
                  Mesa {mesa.numero}
                </TextApp>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Vista de Conversación Pura */}
      <ChatConversationView
        mensajes={mensajes}
        cargando={cargandoChat}
        nuevoMensaje={nuevoMensaje}
        setNuevoMensaje={setNuevoMensaje}
        onEnviarMensaje={enviarMensaje}
        userId={user?.id}
        esMozo={true}
      />
    </View>
  );
}