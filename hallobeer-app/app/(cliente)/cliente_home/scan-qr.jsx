import { View, Text, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { TextApp } from '@/components/text';
import { FontAwesome6 } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { agregarClienteAListaEspera, enviarNotificacion } from '@/services';
import { useModal } from '@/components';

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

        try {
            // Intentar parsear el JSON del QR
            const qrData = JSON.parse(data);
            console.log('📱 QR escaneado:', qrData);

            if (qrData.tipo === 'entrada') {
                const res = await agregarClienteAListaEspera(user.id, 1); // Asumimos 1 comensal por defecto para anónimos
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

            // Verificar que tenga los datos necesarios
            if (qrData.mesaId && qrData.clienteId) {
                // Navegar al menú con los datos de la mesa
                router.push({
                    pathname: '/(cliente)/cliente_home/menu',
                    params: {
                        mesaId: qrData.mesaId,
                        mesaNumero: qrData.mesaNumero,
                        clienteId: qrData.clienteId,
                    }
                });
            } else {
                showAlert('Error', 'QR inválido. Por favor escanea el QR de la mesa o de entrada.');
                setScanned(false);
            }
        } catch (error) {
            // Si no es JSON, intentar como URL
            if (data.includes('mesa=')) {
                // Extraer parámetros de la URL
                const params = new URLSearchParams(data.split('?')[1]);
                const mesaNumero = params.get('mesa');
                const clienteId = params.get('cliente');
                
                router.push({
                    pathname: '/(cliente)/cliente_home/menu',
                    params: {
                        mesaNumero: mesaNumero,
                        clienteId: clienteId,
                    }
                });
            } else {
                showAlert('Error', 'QR inválido. Por favor escanea el QR de la mesa.');
                setScanned(false);
            }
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