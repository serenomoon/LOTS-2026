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
    FormScreen,
    SingleImagePickerField // ⚠️ Asegurate de que esté exportado desde "@/components"
} from "@/components";
import { useForm } from "@/hooks";
import { registrarClienteAnonimo, registrarNotificacionesPushAsync } from "@/services";
import { useAuth } from "@/hooks";
import { FontAwesome6 } from '@expo/vector-icons';

export default function IngresoAnonimoScreen() {
    const router = useRouter();
    const { refreshSession, finishRegistration } = useAuth();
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
            console.log('🟣🟣🟣 ANONIMO BUILD V3 - timestamp:', Date.now());
            try {
                console.log('1️⃣ Iniciando registro anónimo...');

                const res = await registrarClienteAnonimo({
                    nombre: values.nombre,
                    photoUri: values.fotoUri,
                    keepSession: true
                });

                console.log('2️⃣ Respuesta del registro:', res);

                if (!res?.ok) {
                    showAlert("Error", res?.error || "No se pudo registrar como anónimo");
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                    return;
                }

                console.log('3️⃣ Forzando carga del perfil (finishRegistration)...');
                const userData = await finishRegistration();
                console.log('4️⃣ Perfil cargado:', userData);

                if (!userData) {
                    showAlert("Error", "No se pudo cargar tu perfil. Intentá de nuevo.");
                    return;
                }

                // Push token (no bloqueante)
                if (userData?.id) {
                    registrarNotificacionesPushAsync(userData.id)
                        .then(() => console.log('✅ Push token OK'))
                        .catch((e) => console.warn('⚠️ Push token error:', e));
                }

                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                console.log('5️⃣ Mostrando modal y navegando...');

                let navegado = false;
                const navegar = () => {
                    if (navegado) return;
                    navegado = true;
                    try {
                        router.replace("/(cliente)/cliente_home");
                    } catch (e) {
                        console.error('❌ Error en router.replace:', e);
                    }
                };

                const fallbackTimer = setTimeout(() => {
                    console.warn('⏱️ Fallback de navegación activado');
                    navegar();
                }, 1200);

                showSuccess("¡Bienvenido!", "Has ingresado como cliente anónimo.", {
                    acceptText: "Ir a solicitar mesa",
                    onAccept: () => {
                        clearTimeout(fallbackTimer);
                        navegar();
                    }
                });

            } catch (error) {
                console.error('❌ Error inesperado en onSubmit:', error);
                showAlert("Error", error?.message || "Ocurrió un error inesperado.");
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            }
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

            {ModalComponent}
        </FormScreen>
    );
}