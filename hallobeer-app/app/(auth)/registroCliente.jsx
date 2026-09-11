import { useState } from "react";
import { Image, Text } from "react-native";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import {
    QrScannerModal,
    CameraCaptureModal,
    CustomInput,
    CustomButton,
    useModal,
    FormScreen
} from "@/components";
import { useForm } from "@/hooks";
import {
    parsearDNI,
    validarCuil,
    validarDNI,
    validarEmail,
    validarPassword
} from "@/utils";
import { registerClient } from "@/services";
import { FontAwesome6 } from '@expo/vector-icons';

export default function AltaClienteScreen() {
    const router = useRouter();
    const { showAlert, showSuccess, ModalComponent } = useModal();
    const [showQrModal, setShowQrModal] = useState(false);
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
            apellido: "",
            dni: "",
            cuil: "",
            email: "",
            password: "",
            confirmPassword: "",
            rol: "cliente",
            fotoUri: ""
        },
        validate: (values) => {
            const errors = {};
            if (!values.nombre) errors.nombre = "El nombre es requerido";
            if (!values.apellido) errors.apellido = "El apellido es requerido";

            if (!values.dni) {
                errors.dni = "El DNI es requerido";
            } else if (!validarDNI(values.dni)) {
                errors.dni = "DNI inválido (debe contener 7 u 8 dígitos numéricos)";
            }

            if (!values.cuil) {
                errors.cuil = "El CUIL es requerido";
            } else if (!validarCuil(values.cuil, values.dni)) {
                errors.cuil = "CUIL inválido (debe coincidir con el DNI y tener un dígito verificador válido)";
            }

            if (!values.email) {
                errors.email = "El correo electrónico es requerido";
            } else if (!validarEmail(values.email)) {
                errors.email = "Correo electrónico inválido (ej: usuario@ejemplo.com)";
            }

            if (!values.password) {
                errors.password = "La contraseña es requerida";
            } else if (!validarPassword(values.password)) {
                errors.password = "Contraseña débil (mínimo 8 caracteres, 1 mayúscula, 1 minúscula y 1 número)";
            }

            if (!values.confirmPassword) {
                errors.confirmPassword = "Debe repetir la contraseña";
            } else if (values.password !== values.confirmPassword) {
                errors.confirmPassword = "Las contraseñas no coinciden";
            }

            if (!values.fotoUri) errors.fotoUri = "La foto del cliente es requerida";

            return {
                valid: Object.keys(errors).length === 0,
                errors
            };
        },
        onSubmit: async (values) => {
            const res = await registerClient({
                email: values.email,
                password: values.password,
                firstName: values.nombre,
                lastName: values.apellido,
                dni: values.dni,
                cuil: values.cuil,
                rol: values.rol,
                photoUri: values.fotoUri
            });

            if (!res.ok) {
                throw new Error(res.error || "Error al registrar cliente");
            }

            showSuccess("¡Éxito!", "Cliente registrado correctamente.", {
                acceptText: "Ir al login",
                onAccept: () => router.replace("/(auth)/login")
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
    });

    const handleScanDNI = (dniScanned) => {
        if (!dniScanned) return;
        const parsed = parsearDNI(dniScanned);

        if (parsed && parsed.nombres && parsed.apellido && parsed.dni) {
            setFieldValue("nombre", parsed.nombres);
            setFieldValue("apellido", parsed.apellido);
            setFieldValue("dni", parsed.dni);

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
            showAlert("Error!", "Intente escanear nuevamente");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    const handlePictureTaken = (uri) => {
        setFieldValue("fotoUri", uri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };

    return (
        <FormScreen
            title="Alta de Cliente"
            submitButtonText="Registrar cliente"
            loading={loading}
            onSubmit={handleSubmit}
            extraButtons={
                <CustomButton
                    onPress={() => setShowQrModal(true)}
                    icon={<FontAwesome6 name="id-card" size={18} color="#2b9e82" />}
                    textContent="Escanear DNI"
                    variant="outline"
                    size="md"
                    containerClassName="mb-4"
                />
            }
        >
            <CustomInput
                label="Nombre"
                icon={<FontAwesome6 name="user" size={18} color="#9A46CB" />}
                placeholder="Nombre del cliente"
                value={values.nombre}
                onChangeText={(text) => handleChange("nombre", text)}
                error={errors.nombre}
            />

            <CustomInput
                label="Apellido"
                icon={<FontAwesome6 name="user" size={18} color="#9A46CB" />}
                placeholder="Apellido del cliente"
                value={values.apellido}
                onChangeText={(text) => handleChange("apellido", text)}
                error={errors.apellido}
            />

            <CustomInput
                label="DNI"
                icon={<FontAwesome6 name="id-card" size={18} color="#9A46CB" />}
                placeholder="Número de DNI sin puntos"
                value={values.dni}
                onChangeText={(text) => handleChange("dni", text)}
                keyboardType="numeric"
                maxLength={8}
                error={errors.dni}
            />

            <CustomInput
                label="CUIL"
                icon={<FontAwesome6 name="id-badge" size={18} color="#9A46CB" />}
                placeholder="Número de CUIL"
                value={values.cuil}
                onChangeText={(text) => handleChange("cuil", text)}
                keyboardType="numeric"
                error={errors.cuil}
            />

            <CustomInput
                label="Correo Electrónico"
                icon={<FontAwesome6 name="envelope" size={18} color="#9A46CB" />}
                placeholder="email@ejemplo.com"
                value={values.email}
                onChangeText={(text) => handleChange("email", text)}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
            />

            <CustomInput
                label="Contraseña"
                icon={<FontAwesome6 name="lock" size={18} color="#9A46CB" />}
                placeholder="Mínimo 8 caracteres (mayús., minús., núm.)"
                value={values.password}
                onChangeText={(text) => handleChange("password", text)}
                secureTextEntry={true}
                error={errors.password}
            />

            <CustomInput
                label="Repetir Contraseña"
                icon={<FontAwesome6 name="lock" size={18} color="#9A46CB" />}
                placeholder="Confirme su contraseña"
                value={values.confirmPassword}
                onChangeText={(text) => handleChange("confirmPassword", text)}
                secureTextEntry={true}
                error={errors.confirmPassword}
            />

            <CustomButton
                onPress={() => setShowCameraModal(true)}
                icon={<FontAwesome6 name="camera" size={18} color="#1FA372" />}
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

            <QrScannerModal
                visible={showQrModal}
                onClose={() => setShowQrModal(false)}
                onScan={handleScanDNI}
            />

            <CameraCaptureModal
                visible={showCameraModal}
                onClose={() => setShowCameraModal(false)}
                onPictureTaken={handlePictureTaken}
            />

            <ModalComponent />
        </FormScreen>
    );
}