import { View, Text, ActivityIndicator, TextInput, TouchableOpacity, FlatList } from 'react-native';
import { TextApp } from '@/components/text';
import { useAuth } from '@/hooks/useAuth';
import { useState, useEffect } from 'react';
import { obtenerPedidoActualCliente, obtenerMensajes, suscribirMensajesMesa, enviarMensaje } from '@/services';
import { supabase } from '@/lib/supabase';
import { FontAwesome6 } from '@expo/vector-icons';

export default function ClienteChatScreen() {
  const { user } = useAuth();
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [cargando, setCargando] = useState(true);
  const [mesaID, setMesaID] = useState(null);

  useEffect(() => {
    let subChannel;

    const cargarChat = async () => {
      const res = await obtenerPedidoActualCliente({ userId: user?.id });

      if (res.success && res.pedido) {
        setMesaID(res.pedido.id);

        const historial = await obtenerMensajes(res.pedido.id);
        setMensajes(historial);

        subChannel = suscribirMensajesMesa(res.pedido.id, (nuevoMsg) => {
          setMensajes((prev) => [...prev, nuevoMsg]);
        });
      }
      setCargando(false);
    };

    cargarChat();

    return () => {
      if (subChannel) supabase.removeChannel(subChannel);
    };
  }, []);

  const handleEnviarMensaje = async () => {
    if (!nuevoMensaje.trim() || !mesaID) return;

    const textoAEnviar = nuevoMensaje;
    setNuevoMensaje('');

    const res = await enviarMensaje({
      mesaId: mesaID,
      remitenteId: user?.id,
      mensaje: textoAEnviar,
      esMozo: false,
      clienteId: user?.id
    });

    if (res?.ok === false) {
      console.error("Error al enviar:", res.error);
      // Acá si queremos podemos mostrar una alerta si falla
    }
  };

  const renderMensajeItem = ({ item }) => {
    const esMiMensaje = item.remitente_id === user?.id;
    const hora = item.created_at
      ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : '';

    return (
      <View className={`my-1 p-3 rounded-2xl max-w-[80%] ${esMiMensaje ? 'bg-[#2b9e82] self-end rounded-br-none' : 'bg-primary-500 self-start rounded-bl-none'}`}>
        {!esMiMensaje && (
          <TextApp className="text-xs font-bold text-amber-400 mb-1">
            {item.perfiles?.nombre ? `${item.perfiles.nombre} (Mozo)` : 'Mozo'}
          </TextApp>
        )}
        <TextApp className="text-white text-base">{item.mensaje}</TextApp>
        <TextApp className="text-[10px] text-gray-300 self-end mt-1">{hora}</TextApp>
      </View>
    );
  };

  if (cargando) {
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
    <View className="flex-1 bg-primary-600 p-4">
      <FlatList
        data={mensajes}
        keyExtractor={(item, index) => item.id || index.toString()}
        renderItem={renderMensajeItem}
        contentContainerStyle={{ paddingBottom: 16 }}
        ListEmptyComponent={() => (
          <View className="flex-1 justify-center items-center py-10">
            <TextApp className="text-gray-400 text-center">
              No hay consultas enviadas aún. ¡Escribile a los mozos!
            </TextApp>
          </View>
        )}
      />

      <View className="flex-row items-center bg-primary-500 rounded-full p-2 border border-primary-400 mb-2">
        <TextInput
          className="flex-1 text-white px-4 py-2 text-base"
          placeholder="Escribe tu consulta..."
          placeholderTextColor="#9ca3af"
          value={nuevoMensaje}
          onChangeText={setNuevoMensaje}
        />
        <TouchableOpacity
          onPress={handleEnviarMensaje}
          className="bg-[#2b9e82] w-10 h-10 rounded-full justify-center items-center ml-2"
        >
          <FontAwesome6 name="paper-plane" size={18} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );

}