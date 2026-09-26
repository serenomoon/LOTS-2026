import { useRef, useEffect } from 'react';
import { FlatList, View, TextInput, Pressable, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TextApp } from './text';
import { formatearFechaHoraArgentina } from '@/utils';

export function ChatConversationView({
  mensajes,
  cargando,
  nuevoMensaje = '',
  setNuevoMensaje,
  onEnviarMensaje,
  userId,
  esMozo,
}) {
  const flatListRef = useRef(null);

  useEffect(() => {
    if (mensajes?.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [mensajes?.length]);

  const renderMensaje = ({ item }) => {
    const esMio = item.remitente_id === userId;
    const nombreRemitente = item.perfiles?.nombre
      ? `${item.perfiles.nombre} ${item.perfiles.apellido || ''}`.trim()
      : 'Usuario';

    const fechaHora = formatearFechaHoraArgentina(item.created_at);

    return (
      <View className={`mb-3.5 ${esMio ? 'items-end' : 'items-start'}`}>
        {!esMio && (
          <TextApp className="text-base font-bold text-accent-300 mb-1 ml-1.5 tracking-wide">
            {nombreRemitente}
          </TextApp>
        )}
        <View
          className={`max-w-[82%] px-4 py-3 rounded-2xl ${
            esMio
              ? 'bg-accent-500 rounded-br-xs shadow-sm'
              : 'bg-primary-700/90 border border-primary-500/40 rounded-bl-xs shadow-sm'
          }`}
        >
          <TextApp
            className={`${esMio ? 'text-primary-950 font-bold' : 'text-white font-bold'} text-[18px] leading-6`}
          >
            {item.mensaje}
          </TextApp>
          <TextApp
            className={`text-base mt-1.5 font-medium ${
              esMio ? 'text-primary-950/70' : 'text-bone-300/70'
            } text-right`}
          >
            {fechaHora}
          </TextApp>
        </View>
      </View>
    );
  };

  if (cargando) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#2b9e82" />
        <TextApp className="text-white mt-3 text-base font-medium">Cargando mensajes...</TextApp>
      </View>
    );
  }

  const textoValido = typeof nuevoMensaje === 'string' ? nuevoMensaje : '';

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <FlatList
        ref={flatListRef}
        data={mensajes}
        keyExtractor={(item) => item.id}
        renderItem={renderMensaje}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: 12,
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
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 14,
          paddingVertical: 12,
          backgroundColor: '#3b1852',
          borderTopWidth: 1,
          borderTopColor: 'rgba(88, 37, 120, 0.4)',
        }}
      >
        <TextInput
          value={textoValido}
          onChangeText={setNuevoMensaje}
          placeholder="Escribí un mensaje..."
          placeholderTextColor="#9ca3af"
          multiline
          style={{
            flex: 1,
            backgroundColor: 'rgba(56, 20, 80, 0.9)',
            color: '#ffffff',
            fontSize: 16,
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderRadius: 16,
            marginRight: 10,
            maxHeight: 112,
            minHeight: 48,
            fontFamily: 'Nunito_600SemiBold',
          }}
        />

        <Pressable
          onPress={onEnviarMensaje}
          disabled={!textoValido.trim()}
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: textoValido.trim() ? '#8FD943' : 'rgba(56, 20, 80, 0.8)',
          }}
        >
          <Ionicons
            name="send"
            size={20}
            color={textoValido.trim() ? '#280C36' : '#9ca3af'}
          />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}