import { useRouter } from 'expo-router';
import { useAuth } from '@/hooks';
import { agregarClienteAListaEspera, enviarNotificacion, mesaService } from '@/services';
import { useModal, QrScannerModal } from '@/components';

export default function ScanQRScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { showAlert, showSuccess, ModalComponent } = useModal();

    const handleBarCodeScanned = async (data) => {
        try {
            const qrData = typeof data === 'string' ? JSON.parse(data) : data;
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
                }
                return;
            }

            // 📌 QR de MESA (validar que el cliente tenga esa mesa asignada)
            if (qrData.tipo === 'mesa' && qrData.mesaId) {
                const resMesa = await mesaService.obtenerPorId(qrData.mesaId);

                const mesa = resMesa.ok ? resMesa.data : null;

                if (!mesa) {
                    showAlert(
                        '❌ Mesa no encontrada',
                        'La mesa asociada a este código QR no existe.',
                        { acceptText: 'Entendido' }
                    );
                    return;
                }

                if (mesa.cliente_asignado_id !== user?.id) {
                    showAlert(
                        '🚫 Mesa No Asignada',
                        `La Mesa ${mesa.numero} no te fue asignada. Esperá a que el metre te asigne una mesa.`,
                        { acceptText: 'Entendido' }
                    );
                    return;
                }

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

                const resMesas = await mesaService.getAllConEstado();
                const mesaAsignada = resMesas.ok 
                    ? resMesas.data.find(m => m.numero === mesaNumero && m.cliente_asignado_id === user?.id)
                    : null;

                if (!mesaAsignada) {
                    showAlert(
                        '🚫 Mesa No Asignada',
                        `La Mesa ${mesaNumero} no te fue asignada. Esperá a que el metre te asigne una mesa.`,
                        { acceptText: 'Entendido' }
                    );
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

        } catch (error) {
            console.error('Error escaneando QR:', error);
            showAlert('Error', 'QR inválido. Por favor escanea el QR de la mesa o de entrada.');
        }
    };

    return (
        <>
            <QrScannerModal
                visible={true}
                onClose={() => router.back()}
                onScan={handleBarCodeScanned}
            />
            <ModalComponent />
        </>
    );
}