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
import { registrarClienteAnonimo, registrarNotificacionesPushAsync } from "@/services";
import { useAuth } from "@/hooks";
import { FontAwesome6 } from '@expo/vector-icons';

export default function IngresoAnonimoScreen() {
    const router = useRouter();
    const { refreshSession } = useAuth();
    const { showAlert, showSuccess, ModalComponent } = useModal();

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
            
            const res = await registrarClienteAnonimo({
                nombre: values.nombre,
                photoUri: values.fotoUri,
                keepSession: true
            });


            if (!res.ok) {
                showAlert("Error", res.error || "No se pudo registrar como anónimo");
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                return;
            }

            console.log('✅ Cliente anónimo creado:', res.data);

            // ✅ Registrar el push token para el cliente anónimo
            if (res.data?.id) {
                await registrarNotificacionesPushAsync(res.data.id);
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

    return (
        <FormScreen
            title="Ingreso Anónimo"
            submitButtonText="Entrar"
            loading={loading}
            onSubmit={handleSubmit}
            useScreenWrapper={false}
        >
            <CustomInput
                label="Nombre"
                icon={<FontAwesome6 name="user" size={18} color="#9A46CB" />}
                placeholder="Tu nombre (o apodo)"
                value={values.nombre}
                onChangeText={(text) => handleChange("nombre", text)}
                error={errors.nombre}
            />

            <SingleImagePickerField
                value={values.fotoUri}
                onChange={(uri) => setFieldValue("fotoUri", uri)}
                error={errors.fotoUri}
                buttonText="Tomar Foto de Perfil"
                initialFacing="front"
            />

        </FormScreen>
    );
}