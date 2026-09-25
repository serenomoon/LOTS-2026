import { useRef, useEffect } from 'react';
import { FlatList, View, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenWrapper } from './ScreenWrapper';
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
      <ScreenWrapper className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#2b9e82" />
        <TextApp className="text-white mt-3 text-base font-medium">Cargando mensajes...</TextApp>
      </ScreenWrapper>
    );
  }

  const textoValido = typeof nuevoMensaje === 'string' ? nuevoMensaje : '';

  return (
    <ScreenWrapper className="flex-1">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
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
        <View className="flex-row items-center px-3.5 py-3 bg-primary-800 border-t border-primary-500/40">
          <TextInput
            value={textoValido}
            onChangeText={setNuevoMensaje}
            placeholder="Escribí un mensaje..."
            placeholderTextColor="#9ca3af"
            multiline
            className="flex-1 bg-primary-700/90 text-white text-base px-4 py-3 rounded-2xl mr-2.5 max-h-28"
            style={{ minHeight: 48, fontFamily: 'Nunito_600SemiBold', fontSize: 16 }}
          />

          <TouchableOpacity
            onPress={onEnviarMensaje}
            disabled={!textoValido.trim()}
            className={`w-12 h-12 rounded-full justify-center items-center ${
              textoValido.trim() ? 'bg-accent-500 shadow-md' : 'bg-primary-700/80'
            }`}
          >
            <Ionicons
              name="send"
              size={20}
              color={textoValido.trim() ? '#280C36' : '#9ca3af'}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
}