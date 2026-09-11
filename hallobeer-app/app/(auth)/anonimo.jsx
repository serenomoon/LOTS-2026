import { useState } from "react";
import { Image, Text } from "react-native";
import * as Haptics from "expo-haptics";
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
import { FontAwesome6 } from '@expo/vector-icons';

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
            const res = await registerAnonymousClient({
                nombre: values.nombre,
                photoUri: values.fotoUri,
                keepSession: true // Queremos que inicie sesión automáticamente
            });

            if (!res.ok) {
                throw new Error(res.error || "Error al ingresar como anónimo");
            }

            // Actualizar la sesión en el contexto de autenticación
            await refreshSession();

            showSuccess("¡Bienvenido!", "Has ingresado como cliente anónimo.", {
                acceptText: "Ir a solicitar mesa",
                onAccept: () => router.replace("/(cliente)/cliente_home/") 
                // Redirigir al home del cliente. Luego allí se podrá escanear el QR.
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
