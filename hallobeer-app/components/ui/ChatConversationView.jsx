import { View, ActivityIndicator, TextInput, TouchableOpacity, FlatList } from 'react-native';
import { TextApp } from '@/components';
import { FontAwesome6 } from '@expo/vector-icons';

export function ChatConversationView({
    mensajes = [],
    cargando = false,
    nuevoMensaje = '',
    setNuevoMensaje,
    onEnviarMensaje,
    userId,
    esMozo = false,
}) {
    const renderMensajeItem = ({ item }) => {
        const esMiMensaje = item.remitente_id === userId;
        const hora = item.created_at
            ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';

        const nombreRemitente = esMozo
            ? (esMiMensaje ? 'Tú (Mozo)' : (item.perfiles?.nombre ? `${item.perfiles.nombre} (Cliente)` : 'Cliente'))
            : (esMiMensaje ? 'Tú' : (item.perfiles?.nombre ? `${item.perfiles.nombre} (Mozo)` : 'Mozo'));

        return (
            <View
                className={`my-1 p-3 rounded-2xl max-w-[80%] ${esMiMensaje
                        ? 'bg-[#2b9e82] self-end rounded-br-none'
                        : 'bg-primary-500 self-start rounded-bl-none'
                    }`}
            >
                {!esMiMensaje && (
                    <TextApp
                        className={`text-xs font-bold mb-1 ${esMozo ? 'text-amber-400' : 'text-amber-400'
                            }`}
                    >
                        {nombreRemitente}
                    </TextApp>
                )}
                {esMozo && esMiMensaje && (
                    <TextApp className="text-xs font-bold mb-1 text-amber-200">
                        {nombreRemitente}
                    </TextApp>
                )}
                <TextApp className="text-white text-base">{item.mensaje}</TextApp>
                <TextApp className="text-[10px] text-gray-300 self-end mt-1">{hora}</TextApp>
            </View>
        );
    };

    if (cargando) {
        return (
            <View className="flex-1 justify-center items-center py-10">
                <ActivityIndicator size="large" color="#2b9e82" />
            </View>
        );
    }

    return (
        <View className="flex-1">
            <FlatList
                data={mensajes}
                keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
                renderItem={renderMensajeItem}
                contentContainerStyle={{ padding: 16 }}
            />

            <View className="flex-row items-center p-3 bg-primary-800 border-t border-primary-500/20">
                <TextInput
                    className="flex-1 bg-primary-700 text-white rounded-full px-4 py-2 mr-2 border border-primary-500/30"
                    placeholder="Escribe tu consulta..."
                    placeholderTextColor="#9ca3af"
                    value={nuevoMensaje}
                    onChangeText={setNuevoMensaje}
                />
                <TouchableOpacity
                    className="bg-[#2b9e82] w-10 h-10 rounded-full justify-center items-center"
                    onPress={onEnviarMensaje}
                >
                    <FontAwesome6 name="paper-plane" size={16} color="white" />
                </TouchableOpacity>
            </View>
        </View>
    );
}
