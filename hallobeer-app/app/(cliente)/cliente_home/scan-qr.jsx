import { View, Text, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { TextApp } from '@/components';
import { FontAwesome6 } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { agregarClienteAListaEspera, enviarNotificacion } from '@/services';
import { useModal } from '@/components';
import { supabase } from '@/lib/supabase';


export default function ScanQRScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { showAlert, showSuccess, ModalComponent } = useModal();
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);

    if (!permission) {
        return (
            <View className="flex-1 bg-primary-600 justify-center items-center">
                <TextApp className="text-white">Solicitando permisos de cámara...</TextApp>
            </View>
        );
    }

    if (!permission.granted) {
        return (
            <View className="flex-1 bg-primary-600 justify-center items-center p-5">
                <TextApp className="text-white text-center mb-4">
                    Necesitamos acceso a la cámara para escanear el QR
                </TextApp>
                <TouchableOpacity
                    className="bg-secondary-500 px-6 py-3 rounded-full"
                    onPress={requestPermission}
                >
                    <TextApp className="text-white font-bold">Dar permiso</TextApp>
                </TouchableOpacity>
            </View>
        );
    }

    const handleBarCodeScanned = async ({ data }) => {
        if (scanned) return;
        setScanned(true);
        console.log("hola");
        try {
            const qrData = JSON.parse(data);
            console.log('📱 QR escaneado:', qrData);

            // 📌 QR de ENTRADA AL LOCAL
            if (qrData.tipo === 'entrada') {
                const res = await agregarClienteAListaEspera(user.id, 1);
                if (res.ok) {
                    await enviarNotificacion({
                        destinatarios: ["metre"],
                        titulo: "📋 Nuevo cliente en espera",
                        mensaje: `${user.nombre || 'Un cliente'} se ha anotado en la lista de espera.`
                    });
                    showSuccess(
                        '¡Lista de Espera!',
                        'Te has anotado en la lista de espera. El metre te asignará una mesa pronto.',
                        { acceptText: 'OK', onAccept: () => router.back() }
                    );
                } else {
                    showAlert('Aviso', res.error || 'No se pudo anotar en la lista de espera.');
                    setScanned(false);
                }
                return;
            }

            // 📌 QR de MESA (validar que el cliente tenga esa mesa asignada)
            if (qrData.tipo === 'mesa' && qrData.mesaId) {
                console.log('📱 QR mesa:', qrData);
                console.log('👤 Usuario:', user?.id);

                // 1. Buscar la mesa únicamente por su ID
                const { data: mesa, error } = await supabase
                    .from('mesas')
                    .select('id, numero, estado, cliente_asignado_id')
                    .eq('id', qrData.mesaId)
                    .maybeSingle();

                if (error) {
                    console.error('❌ Error buscando mesa:', error);
                    throw error;
                }

                // 2. El QR apunta a una mesa que realmente no existe
                if (!mesa) {
                    console.error('❌ No existe mesa con ID:', qrData.mesaId);

                    showAlert(
                        '❌ Mesa no encontrada',
                        'La mesa asociada a este código QR no existe.',
                        { acceptText: 'Entendido' }
                    );

                    setScanned(false);
                    return;
                }

                console.log('🪑 Mesa encontrada:', mesa);
                console.log('👤 cliente_asignado_id:', mesa.cliente_asignado_id);
                console.log('👤 user.id:', user?.id);

                // 3. La mesa existe, pero pertenece a otro usuario
                if (mesa.cliente_asignado_id !== user?.id) {
                    showAlert(
                        '🚫 Mesa No Asignada',
                        `La Mesa ${mesa.numero} no te fue asignada. Esperá a que el metre te asigne una mesa.`,
                        { acceptText: 'Entendido' }
                    );

                    setScanned(false);
                    return;
                }

                // 4. Todo correcto
                console.log('✅ Mesa asignada al usuario. Entrando al menú...');

                router.push({
                    pathname: '/(cliente)/cliente_home/menu',
                    params: {
                        mesaId: mesa.id,
                        mesaNumero: mesa.numero,
                        clienteId: user.id,
                    }
                });

                return;
            }

            // 📌 Compatibilidad con QR viejos (formato MESA-X-timestamp)
            if (typeof data === 'string' && data.startsWith('MESA-')) {
                const partes = data.split('-');
                const mesaNumero = parseInt(partes[1]);

                const { data: mesaAsignada, error } = await supabase
                    .from('mesas')
                    .select('id, numero, estado, cliente_asignado_id')
                    .eq('numero', mesaNumero)
                    .eq('cliente_asignado_id', user.id)
                    .maybeSingle();

                if (error) throw error;

                if (!mesaAsignada) {
                    showAlert(
                        '🚫 Mesa No Asignada',
                        `La Mesa ${mesaNumero} no te fue asignada. Esperá a que el metre te asigne una mesa.`,
                        { acceptText: 'Entendido' }
                    );
                    setScanned(false);
                    return;
                }

                router.push({
                    pathname: '/(cliente)/cliente_home/menu',
                    params: {
                        mesaId: mesaAsignada.id,
                        mesaNumero: mesaAsignada.numero,
                        clienteId: user.id,
                    }
                });
                return;
            }

            showAlert('Error', 'QR inválido. Escaneá el QR de la mesa o de entrada.');
            setScanned(false);

        } catch (error) {
            console.error('Error escaneando QR:', error);
            showAlert('Error', 'QR inválido. Por favor escanea el QR de la mesa o de entrada.');
            setScanned(false);
        }
    };

    return (
        <View className="flex-1 bg-black">
            <View className="flex-1">
                <CameraView
                    style={{ flex: 1 }}
                    facing="back"
                    onBarcodeScanned={handleBarCodeScanned}
                    barcodeScannerSettings={{
                        barcodeTypes: ['qr'],
                    }}
                />
            </View>

            {/* Overlay con instrucciones */}
            <View className="absolute top-0 left-0 right-0 bottom-0 justify-center items-center pointer-events-none">
                <View className="w-64 h-64 border-2 border-secondary-500 rounded-lg bg-transparent" />
                <Text className="text-white text-center mt-4 font-bold bg-black/50 px-4 py-2 rounded-full">
                    Coloca el QR en el centro
                </Text>
            </View>

            {/* Botón para cancelar */}
            <TouchableOpacity
                className="absolute bottom-10 left-0 right-0 items-center"
                onPress={() => router.back()}
            >
                <View className="bg-white/20 px-6 py-3 rounded-full backdrop-blur-sm">
                    <Text className="text-white font-bold">Cancelar</Text>
                </View>
            </TouchableOpacity>

            {scanned && (
                <TouchableOpacity
                    className="absolute top-10 right-5 bg-secondary-500 px-4 py-2 rounded-full"
                    onPress={() => setScanned(false)}
                >
                    <Text className="text-white font-bold">Escanear de nuevo</Text>
                </TouchableOpacity>
            )}

            <ModalComponent />
        </View>
    );
}