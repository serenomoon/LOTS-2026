import { View, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { TextApp } from '../../components/text';
import { CustomButton } from '../../components/CustomButton';
import { CustomInput } from '../../components/CustomInput';
import { useModal } from '../../components/modal';
import * as Notifications from 'expo-notifications';

const TestScreen = () => {
    const router = useRouter();
    const { showAlert, showSuccess, showWarning, showConfirm, ModalComponent } = useModal();

    const handleTestAlert = () => {
        showAlert(
            "Error de Conexión",
            "No se pudo establecer conexión con el servidor Supabase. Verifica tu red.",
            { acceptText: "Entendido" }
        );
    };

    const handleTestSuccess = () => {
        showSuccess(
            "¡Empleado Creado!",
            "El perfil de mozo se registró correctamente y se envió el correo de confirmación.",
            { acceptText: "Excelente" }
        );
    };

    const handleTestWarning = () => {
        showWarning(
            "Límite Alcanzado",
            "Solo podés subir hasta 3 fotografías por producto en el menú del restobar.",
            { acceptText: "Comprendido" }
        );
    };

    const handleTestConfirm = () => {
        showConfirm(
            "Aprobar Cliente",
            "¿Estás seguro de que deseas aprobar el ingreso de Juan Pérez al establecimiento?",
            {
                icon: "👤",
                acceptText: "Sí, Aprobar",
                cancelText: "Rechazar",
                onAccept: () => showSuccess("Cliente Aprobado", "El cliente ya puede ingresar."),
                onCancel: () => showAlert("Cliente Rechazado", "Se envió el mail de notificación.")
            }
        );
    };

    const handleCustomIconAlert = () => {
        showAlert(
            "Pago Recibido",
            "Se acreditó el pago de la Mesa #4 por un importe de $12.500 con 10% de propina.",
            { icon: "💵", acceptText: "Ver Detalle" }
        );
    };

    const handleTestNotification = async () => {
        try {
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: '🍺 ¡HalloBeer Alerta!',
                    body: 'El pedido de la Mesa #4 está listo para servir 🍔',
                    sound: true,
                },
                trigger: null,
            });
        } catch (error) {
            showAlert('Error', 'No se pudo emitir la notificación local.');
        }
    };

    return (
        <ScrollView className="flex-1 bg-background px-5 py-8" contentContainerStyle={{ paddingBottom: 60 }}>
            <TouchableOpacity onPress={() => router.replace('/(auth)/login')} className="mb-4 mt-2">
                <TextApp className="text-accent-500 text-base font-bold">← Volver al Login</TextApp>
            </TouchableOpacity>

            <TextApp className="text-3xl font-display text-accent-500 text-center mb-2 tracking-wide">
                Showcase de Componentes
            </TextApp>
            <TextApp className="text-sm font-body text-bone-300 text-center mb-8">
                Prueba interactiva de Modales, Inputs y Notificaciones según la guía de estilo
            </TextApp>

            {/* SECCIÓN NOTIFICACIONES */}
            <TextApp className="text-xs uppercase font-bold text-secondary-300 mb-3 tracking-wider border-l-2 border-accent-500 pl-2">
                1. Notificaciones del Sistema (Nativas)
            </TextApp>

            <View className="mb-8">
                <CustomButton
                    textContent="🔔 Probá Notificación Nativa (Sonido + Banner)"
                    variant="purple"
                    size="md"
                    onPress={handleTestNotification}
                />
            </View>

            {/* SECCIÓN MODALES */}
            <TextApp className="text-xs uppercase font-bold text-secondary-300 mb-3 tracking-wider border-l-2 border-accent-500 pl-2">
                2. Modales de Sistema & Feedback
            </TextApp>

            <View className="gap-3 mb-8">
                <CustomButton
                    textContent="🚨 Probar Modal Alerta (Error)"
                    variant="danger"
                    size="md"
                    onPress={handleTestAlert}
                />
                <CustomButton
                    textContent="✅ Probar Modal Éxito (Success)"
                    variant="primary"
                    size="md"
                    onPress={handleTestSuccess}
                />
                <CustomButton
                    textContent="⚠️ Probar Modal Advertencia (Warning)"
                    variant="secondary"
                    size="md"
                    onPress={handleTestWarning}
                />
                <CustomButton
                    textContent="❓ Probar Modal Confirmación (Confirm)"
                    variant="purple"
                    size="md"
                    onPress={handleTestConfirm}
                />
                <CustomButton
                    textContent="💵 Probar Ícono Personalizado (Pago/QR)"
                    variant="outline"
                    size="md"
                    onPress={handleCustomIconAlert}
                />
            </View>

            {/* SECCIÓN INPUTS */}
            <TextApp className="text-xs uppercase font-bold text-secondary-300 mb-3 tracking-wider border-l-2 border-accent-500 pl-2">
                3. Muestra de CustomInput
            </TextApp>

            <CustomInput
                label="Campo Normal"
                icon="📧"
                placeholder="ejemplo@hallobeer.com"
            />
            <CustomInput
                label="Campo con Error"
                icon="🪪"
                placeholder="Número de DNI"
                value="ABC-123"
                error="El DNI debe contener solo números."
            />

            <ModalComponent />
        </ScrollView>
    );
};

export default TestScreen;
