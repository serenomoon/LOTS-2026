import { useState, useEffect } from 'react';
import { View, ActivityIndicator, TextInput, TouchableOpacity, FlatList, ScrollView } from 'react-native';
import { TextApp } from '@/components/text';
import { useAuth } from '@/hooks/useAuth';
import { mesaService, obtenerMensajes, suscribirMensajesMesa, enviarMensaje } from '@/services';
import { supabase } from '@/lib/supabase';
import { FontAwesome6 } from '@expo/vector-icons';

export default function ConsultasChatScreen() {
  const { user } = useAuth();
  
  // 1. Estados principales de la pantalla del mozo
  const [mesasOcupadas, setMesasOcupadas] = useState([]);
  const [mesaSeleccionada, setMesaSeleccionada] = useState(null);
  const [mensajes, setMensajes] = useState([]);
  const [nuevoMensaje, setNuevoMensaje] = useState('');
  const [cargandoMesas, setCargandoMesas] = useState(true);
  const [cargandoChat, setCargandoChat] = useState(false);

  // 2. Cargar las mesas ocupadas del restaurante al montar la pantalla
  useEffect(() => {
    let isMounted = true;
    
    const cargarMesasOcupadas = async () => {
      const res = await mesaService.getOcupadas();
      if (res.ok && isMounted) {
        const mesas = res.data || [];
        setMesasOcupadas(mesas);
        
        // Seleccionar la primera mesa por defecto si existe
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

  // 3. Cargar mensajes y suscribirse a Realtime cada vez que cambia la mesa seleccionada
  useEffect(() => {
    if (!mesaSeleccionada?.id) return;

    let subChannel;
    setCargandoChat(true);

    const cargarMensajesMesa = async () => {
      const historial = await obtenerMensajes(mesaSeleccionada.id);
      setMensajes(historial);
      setCargandoChat(false);

      // Suscribirse a los mensajes en tiempo real de esta mesa
      subChannel = suscribirMensajesMesa(mesaSeleccionada.id, (nuevoMsg) => {
        setMensajes((prev) => [...prev, nuevoMsg]);
      });
    };

    cargarMensajesMesa();

    // Función de limpieza al cambiar de mesa o salir de la pantalla
    return () => {
      if (subChannel) supabase.removeChannel(subChannel);
    };
  }, [mesaSeleccionada?.id]);

  // 4. Función para enviar respuesta como mozo
  const handleEnviarMensaje = async () => {
    if (!nuevoMensaje.trim() || !mesaSeleccionada?.id) return;

    const textoAEnviar = nuevoMensaje;
    setNuevoMensaje('');

    // ID del cliente asignado a esta mesa para enviar la notificación push
    const clienteIdNotif = mesaSeleccionada.cliente?.id || mesaSeleccionada.cliente_asignado_id;

    const res = await enviarMensaje({
      mesaId: mesaSeleccionada.id,
      remitenteId: user?.id,
      clienteId: clienteIdNotif,
      mensaje: textoAEnviar,
      esMozo: true
    });

    if (res?.ok === false) {
      console.error("Error al enviar mensaje como mozo:", res.error);
    }
  };

  // 5. Renderizado de cada burbuja de mensaje desde la perspectiva del mozo
  const renderMensajeItem = ({ item }) => {
    const esMiMensaje = item.remitente_id === user?.id; // ¿Es un mensaje escrito por este mozo u otro mozo?
    const hora = item.created_at
      ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : '';

    const nombreRemitente = esMiMensaje
      ? 'Tú (Mozo)'
      : (item.perfiles?.nombre ? `${item.perfiles.nombre} (Cliente)` : 'Cliente');

    return (
      <View
        className={`my-1 p-3 rounded-2xl max-w-[80%] ${
          esMiMensaje
            ? 'bg-[#2b9e82] self-end rounded-br-none'
            : 'bg-primary-500 self-start rounded-bl-none'
        }`}
      >
        <TextApp
          className={`text-xs font-bold mb-1 ${
            esMiMensaje ? 'text-amber-200' : 'text-amber-400'
          }`}
        >
          {nombreRemitente}
        </TextApp>
        <TextApp className="text-white text-base">{item.mensaje}</TextApp>
        <TextApp className="text-[10px] text-gray-300 self-end mt-1">{hora}</TextApp>
      </View>
    );
  };

  // CASO 1: Cargando mesas
  if (cargandoMesas) {
    return (
      <View className="flex-1 bg-primary-600 justify-center items-center">
        <ActivityIndicator size="large" color="#2b9e82" />
        <TextApp className="text-white mt-4">Cargando consultas de mesas...</TextApp>
      </View>
    );
  }

  // CASO 2: No hay mesas ocupadas
  if (mesasOcupadas.length === 0) {
    return (
      <View className="flex-1 bg-primary-600 justify-center items-center p-6">
        <FontAwesome6 name="store-slash" size={50} color="#2b9e82" />
        <TextApp className="text-xl font-bold text-white text-center mt-4">
          Sin mesas ocupadas
        </TextApp>
        <TextApp className="text-gray-300 text-center mt-2">
          Actualmente no hay clientes en mesas ocupadas con consultas activas.
        </TextApp>
      </View>
    );
  }

  // CASO 3: Interfaz principal del Mozo
  return (
    <View className="flex-1 bg-primary-600 p-4">
      {/* Selector superior de mesas ocupadas */}
      <View className="mb-3">
        <TextApp className="text-xs text-gray-300 mb-2 font-bold uppercase tracking-wider">
          Mesas Ocupadas:
        </TextApp>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
          {mesasOcupadas.map((mesa) => {
            const esSeleccionada = mesa.id === mesaSeleccionada?.id;
            const nombreCliente = mesa.cliente?.nombre || 'Cliente';

            return (
              <TouchableOpacity
                key={mesa.id}
                onPress={() => setMesaSeleccionada(mesa)}
                className={`px-4 py-2 rounded-xl mr-2 flex-row items-center border ${
                  esSeleccionada
                    ? 'bg-[#2b9e82] border-[#2b9e82]'
                    : 'bg-primary-500 border-primary-400'
                }`}
              >
                <FontAwesome6
                  name="chair"
                  size={14}
                  color={esSeleccionada ? 'white' : '#9ca3af'}
                  className="mr-2"
                />
                <TextApp className={`font-bold ml-1 ${esSeleccionada ? 'text-white' : 'text-gray-300'}`}>
                  Mesa #{mesa.numero} ({nombreCliente})
                </TextApp>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Título de la mesa actualmente activa */}
      {mesaSeleccionada && (
        <View className="bg-primary-500 p-3 rounded-xl mb-3 flex-row justify-between items-center border border-primary-400">
          <View>
            <TextApp className="text-white font-bold text-base">
              💬 Chat Mesa #{mesaSeleccionada.numero}
            </TextApp>
            <TextApp className="text-xs text-gray-300">
              Cliente: {mesaSeleccionada.cliente?.nombre || 'Asignado'} {mesaSeleccionada.cliente?.apellido || ''}
            </TextApp>
          </View>
        </View>
      )}

      {/* Lista de mensajes o cargando chat */}
      {cargandoChat ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="small" color="#2b9e82" />
        </View>
      ) : (
        <FlatList
          data={mensajes}
          keyExtractor={(item, index) => item.id || index.toString()}
          renderItem={renderMensajeItem}
          contentContainerStyle={{ paddingBottom: 16 }}
          ListEmptyComponent={() => (
            <View className="flex-1 justify-center items-center py-10">
              <TextApp className="text-gray-400 text-center">
                No hay consultas en esta mesa aún.
              </TextApp>
            </View>
          )}
        />
      )}

      {/* Barra inferior para responder como mozo */}
      <View className="flex-row items-center bg-primary-500 rounded-full p-2 border border-primary-400 mb-2">
        <TextInput
          className="flex-1 text-white px-4 py-2 text-base"
          placeholder={`Responder a Mesa #${mesaSeleccionada?.numero || '?'}`}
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