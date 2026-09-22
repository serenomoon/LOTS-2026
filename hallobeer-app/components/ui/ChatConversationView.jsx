import { useRef, useEffect } from 'react';
import { FlatList, View, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenWrapper } from './ScreenWrapper';
import { TextApp } from './text';

export function ChatConversationView({
  mensajes,
  cargando,
  nuevoMensaje,
  setNuevoMensaje,
  onEnviarMensaje,
  userId,
  esMozo,
}) {
  const flatListRef = useRef(null);

  useEffect(() => {
    if (mensajes.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [mensajes.length]);

  const renderMensaje = ({ item }) => {
    const esMio = item.remitente_id === userId;
    const nombreRemitente = item.perfiles?.nombre
      ? `${item.perfiles.nombre} ${item.perfiles.apellido || ''}`.trim()
      : 'Usuario';

    const hora = item.created_at
      ? new Date(item.created_at).toLocaleTimeString('es-AR', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'America/Argentina/Buenos_Aires',
        })
      : '';

    return (
      <ScreenWrapper className={`mb-3 ${esMio ? 'items-end' : 'items-start'}`}>
        {!esMio && (
          <TextApp className="text-xs text-bone-300 mb-1 ml-1">
            {nombreRemitente}
          </TextApp>
        )}
        <View
          className={`max-w-[80%] px-4 py-2.5 rounded-2xl ${
            esMio
              ? 'bg-accent-500 rounded-br-sm'
              : 'bg-primary-700 border border-primary-500/40 rounded-bl-sm'
          }`}
        >
          <TextApp
            className={`${esMio ? 'text-primary-900' : 'text-white'} text-sm leading-5`}
          >
            {item.mensaje}
          </TextApp>
          <TextApp
            className={`text-[10px] mt-1 ${
              esMio ? 'text-primary-900/60' : 'text-bone-300/60'
            } text-right`}
          >
            {hora}
          </TextApp>
        </View>
      </ScreenWrapper>
    );
  };

  if (cargando) {
    return (
      <ScreenWrapper className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#2b9e82" />
        <TextApp className="text-white mt-2 text-sm">Cargando mensajes...</TextApp>
      </ScreenWrapper>
    );
  }

  return (
    <ScreenWrapper className="flex-1">
      <FlatList
        ref={flatListRef}                             
        data={mensajes}
        keyExtractor={(item) => item.id}
        renderItem={renderMensaje}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 8,
          flexGrow: 1,
          justifyContent: 'flex-end',                 
        }}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }}
        onLayout={() => {
          flatListRef.current?.scrollToEnd({ animated: false });
        }}
      />

      {/* INPUT DE MENSAJE */}
      <View className="flex-row items-center px-3 py-2 bg-primary-800 border-t border-primary-500/30">
        <TextInput
          value={nuevoMensaje}
          onChangeText={setNuevoMensaje}
          placeholder="Escribí un mensaje..."
          placeholderTextColor="#9ca3af"
          multiline
          className="flex-1 bg-primary-700 text-white px-4 py-2.5 rounded-2xl mr-2 max-h-24"
          style={{ minHeight: 44 }}
        />

        <TouchableOpacity
          onPress={onEnviarMensaje}
          disabled={!nuevoMensaje.trim()}
          className={`w-12 h-12 rounded-full justify-center items-center ${
            nuevoMensaje.trim() ? 'bg-accent-500' : 'bg-primary-700'
          }`}
        >
          <Ionicons
            name="send"
            size={20}
            color={nuevoMensaje.trim() ? '#280C36' : '#9ca3af'}
          />
        </TouchableOpacity>
      </View>
    </ScreenWrapper>
  );
}