// app/(auth)/anonimo.jsx
import { useState } from "react";
import { Image, Text } from "react-native";
import * as Haptics from "expo-haptics";
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { useRouter } from "expo-router";
import {
    CameraCaptureModal,
    CustomInput,
    CustomButton,
    useModal,
    FormScreen
} from "@/components";
import { useForm } from "@/hooks";
import { registerAnonymousClient } from "@/services";
import { useAuth } from "@/hooks";
import { supabase } from "@/lib/supabase";
import { FontAwesome6 } from '@expo/vector-icons';

// ✅ Función para registrar el token de notificaciones
const registerPushToken = async (userId) => {
    try {
        console.log('📱 Solicitando permisos de notificación...');
        const { status } = await Notifications.requestPermissionsAsync();
        
        if (status !== 'granted') {
            console.log('❌ Permiso de notificaciones denegado');
            return { ok: false, error: 'Permiso denegado' };
        }

        const projectId = Constants.expoConfig?.extra?.eas?.projectId;
        
        if (!projectId) {
            console.warn('⚠️ No hay projectId configurado');
            return { ok: false, error: 'No projectId' };
        }

        console.log('📱 Obteniendo token con projectId:', projectId);
        const tokenData = await Notifications.getExpoPushTokenAsync({
            projectId,
        });

        const token = tokenData.data;
        console.log('📱 Token obtenido:', token);

        const { error } = await supabase
            .from('perfiles')
            .update({ push_token: token })
            .eq('id', userId);

        if (error) {
            console.error('❌ Error guardando token en BD:', error);
            throw error;
        }

        console.log('✅ Push token guardado correctamente para:', userId);
        return { ok: true, token };
    } catch (error) {
        console.error('❌ Error en registerPushToken:', error);
        return { ok: false, error: error.message };
    }
};

export default function IngresoAnonimoScreen() {
    const router = useRouter();
    const { refreshSession } = useAuth();
    const { showSuccess, ModalComponent } = useModal();
    const [showCameraModal, setShowCameraModal] = useState(false);

    const {
        values,
        errors,
        loading,
        handleChange,
        handleSubmit,
        setFieldValue
    } = useForm({
        initialValues: {
            nombre: "",
            fotoUri: ""
        },
        validate: (values) => {
            const errors = {};
            if (!values.nombre) errors.nombre = "El nombre es requerido";
            if (!values.fotoUri) errors.fotoUri = "La foto es requerida para ingresar";

            return {
                valid: Object.keys(errors).length === 0,
                errors
            };
        },
        onSubmit: async (values) => {
            console.log('🚀 Iniciando registro anónimo...');
            
            const res = await registerAnonymousClient({
                nombre: values.nombre,
                photoUri: values.fotoUri,
                keepSession: true
            });

            if (!res.ok) {
                throw new Error(res.error || "Error al ingresar como anónimo");
            }

            console.log('✅ Cliente anónimo creado:', res.data);

            // ✅ Registrar el push token para el cliente anónimo
            if (res.data?.id) {
                console.log('📝 Registrando token para:', res.data.id);
                const tokenResult = await registerPushToken(res.data.id);
                if (tokenResult.ok) {
                    console.log('✅ Token registrado para cliente anónimo');
                } else {
                    console.warn('⚠️ No se pudo registrar el token:', tokenResult.error);
                }
            } else {
                console.warn('⚠️ No se obtuvo ID del cliente anónimo');
            }

            // Actualizar la sesión en el contexto de autenticación
            await refreshSession();

            showSuccess("¡Bienvenido!", "Has ingresado como cliente anónimo.", {
                acceptText: "Ir a solicitar mesa",
                onAccept: () => router.replace("/(cliente)/cliente_home/")
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
    });

    const handlePictureTaken = (uri) => {
        setFieldValue("fotoUri", uri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };

    return (
        <FormScreen
            title="Ingreso Anónimo"
            submitButtonText="Entrar"
            loading={loading}
            onSubmit={handleSubmit}
        >
            <CustomInput
                label="Nombre"
                icon={<FontAwesome6 name="user" size={18} color="#9A46CB" />}
                placeholder="Tu nombre (o apodo)"
                value={values.nombre}
                onChangeText={(text) => handleChange("nombre", text)}
                error={errors.nombre}
            />

            <CustomButton
                onPress={() => setShowCameraModal(true)}
                icon={<FontAwesome6 name="camera" size={18} color="#ffffff" />}
                textContent={values.fotoUri ? "Cambiar Foto" : "Tomar Foto de Perfil"}
                variant="secondary"
                size="md"
                containerClassName="mb-3 mt-2"
            />

            {values.fotoUri ? (
                <Image
                    source={{ uri: values.fotoUri }}
                    className="w-24 h-24 rounded-full self-center my-2 border-2 border-secondary-500"
                />
            ) : null}
            {errors.fotoUri && (
                <Text className="text-error text-xs text-center mt-1 font-body">{errors.fotoUri}</Text>
            )}

            <CameraCaptureModal
                visible={showCameraModal}
                onClose={() => setShowCameraModal(false)}
                onPictureTaken={handlePictureTaken}
            />

            <ModalComponent />
        </FormScreen>
    );
}