// screens/AltaEmpleadoScreen.jsx
import { useState } from "react";
import { Image, Text, View, TouchableOpacity } from "react-native";
import * as Haptics from "expo-haptics";
import {
    RoleSelector,
    QrScannerModal,
    CameraCaptureModal,
    CustomInput,
    CuilInput,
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
import { registerEmployee } from "@/services";
import { FontAwesome6 } from '@expo/vector-icons';

export default function AltaEmpleadoScreen() {
    const { showAlert, showSuccess, ModalComponent } = useModal();
    const [step, setStep] = useState(1);
    const [showQrModal, setShowQrModal] = useState(false);
    const [showCameraModal, setShowCameraModal] = useState(false);

    const {
        values,
        errors,
        loading,
        handleChange,
        handleSubmit,
        setFieldValue,
        setFieldError
    } = useForm({
        initialValues: {
            nombre: "",
            apellido: "",
            dni: "",
            cuil: "",
            email: "",
            password: "",
            confirmPassword: "",
            rol: "mozo",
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

            if (!values.fotoUri) errors.fotoUri = "La foto del empleado es requerida";

            return {
                valid: Object.keys(errors).length === 0,
                errors
            };
        },
        onSubmit: async (values) => {
            try {
                const res = await registerEmployee({
                    email: values.email,
                    password: values.password,
                    nombre: values.nombre,
                    apellido: values.apellido,
                    dni: values.dni,
                    cuil: values.cuil,
                    rol: values.rol,
                    fotoUri: values.fotoUri
                });

                if (!res.ok) {
                    let mensajeError = res.error || "Error al registrar empleado";
                    if (mensajeError.includes("already been registered")) {
                        mensajeError = "El correo electrónico ya se encuentra registrado.";
                    } else if (mensajeError.includes("duplicate key value")) {
                        mensajeError = "El DNI o CUIL ya se encuentran registrados.";
                    }

                    showAlert("Atención", mensajeError);
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                    throw new Error(mensajeError);
                }

                showSuccess("¡Éxito!", "Empleado registrado correctamente.");
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } catch (error) {
                if (!error.message.includes("registrado") && !error.message.includes("Error al registrar")) {
                    showAlert("Error", "Ocurrió un error al intentar registrar el empleado. Intente nuevamente.");
                }
                throw error;
            }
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

    const handleNextFromStep1 = () => {
        const stepErrors = {};
        if (!values.nombre) stepErrors.nombre = "El nombre es requerido";
        if (!values.apellido) stepErrors.apellido = "El apellido es requerido";

        if (!values.dni) {
            stepErrors.dni = "El DNI es requerido";
        } else if (!validarDNI(values.dni)) {
            stepErrors.dni = "DNI inválido (debe contener 7 u 8 dígitos numéricos)";
        }

        if (!values.cuil) {
            stepErrors.cuil = "El CUIL es requerido";
        } else if (!validarCuil(values.cuil, values.dni)) {
            stepErrors.cuil = "CUIL inválido (verifique los números y el dígito verificador)";
        }

        if (Object.keys(stepErrors).length > 0) {
            Object.entries(stepErrors).forEach(([key, val]) => setFieldError(key, val));
            showAlert("Atención", "Por favor complete correctamente los datos personales.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }

        setStep(2);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };

    const handleNextFromStep2 = () => {
        const stepErrors = {};
        if (!values.email) {
            stepErrors.email = "El correo electrónico es requerido";
        } else if (!validarEmail(values.email)) {
            stepErrors.email = "Correo electrónico inválido";
        }

        if (!values.password) {
            stepErrors.password = "La contraseña es requerida";
        } else if (!validarPassword(values.password)) {
            stepErrors.password = "Contraseña débil (mínimo 8 caracteres, 1 mayúscula, 1 minúscula y 1 número)";
        }

        if (!values.confirmPassword) {
            stepErrors.confirmPassword = "Debe repetir la contraseña";
        } else if (values.password !== values.confirmPassword) {
            stepErrors.confirmPassword = "Las contraseñas no coinciden";
        }

        if (Object.keys(stepErrors).length > 0) {
            Object.entries(stepErrors).forEach(([key, val]) => setFieldError(key, val));
            showAlert("Atención", "Por favor verifique las credenciales de acceso.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }

        setStep(3);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };

    return (
        <FormScreen
            title="Alta de Empleado"
            subtitle="Registro de nuevo personal en el sistema"
            submitButtonText={step === 3 ? "Registrar Empleado" : null}
            loading={loading}
            onSubmit={handleSubmit}
        >
            {/* --- PASOS HEADER (STEP INDICATOR) --- */}
            <View className="flex-row items-center justify-between mb-6 px-4 py-3.5 bg-primary-800 rounded-xl border border-primary-500/30">
                <TouchableOpacity onPress={() => setStep(1)} className="flex-row items-center gap-2">
                    <View className={`w-6 h-6 rounded-full items-center justify-center ${step >= 1 ? "bg-secondary-500" : "bg-primary-900 border border-primary-500/20"}`}>
                        <Text className={`font-bold text-xs ${step >= 1 ? "text-bone-100" : "text-bone-400"}`}>1</Text>
                    </View>
                    <Text className={`font-bold text-sm ${step === 1 ? "text-bone-100" : "text-bone-400"}`}>Datos</Text>
                </TouchableOpacity>

                <View className={`flex-1 h-0.5 mx-3 ${step >= 2 ? "bg-secondary-500" : "bg-primary-700"}`} />

                <TouchableOpacity onPress={() => step > 2 && setStep(2)} className="flex-row items-center gap-2">
                    <View className={`w-6 h-6 rounded-full items-center justify-center ${step >= 2 ? "bg-secondary-500" : "bg-primary-900 border border-primary-500/20"}`}>
                        <Text className={`font-bold text-xs ${step >= 2 ? "text-bone-100" : "text-bone-400"}`}>2</Text>
                    </View>
                    <Text className={`font-bold text-sm ${step === 2 ? "text-bone-100" : "text-bone-400"}`}>Acceso</Text>
                </TouchableOpacity>

                <View className={`flex-1 h-0.5 mx-3 ${step >= 3 ? "bg-secondary-500" : "bg-primary-700"}`} />

                <View className="flex-row items-center gap-2">
                    <View className={`w-6 h-6 rounded-full items-center justify-center ${step >= 3 ? "bg-secondary-500" : "bg-primary-900 border border-primary-500/20"}`}>
                        <Text className={`font-bold text-xs ${step >= 3 ? "text-bone-100" : "text-bone-400"}`}>3</Text>
                    </View>
                    <Text className={`font-bold text-sm ${step === 3 ? "text-bone-100" : "text-bone-400"}`}>Perfil</Text>
                </View>
            </View>

            {/* --- PASO 1: DATOS PERSONALES --- */}
            {step === 1 && (
                <View>

                    <CustomButton
                        onPress={() => setShowQrModal(true)}
                        icon={<FontAwesome6 name="id-card" size={16} color="#2b9e82" />}
                        textContent="Autocompletar escaneando DNI"
                        variant="outline"
                        size="md"
                        containerClassName="mb-4"
                    />

                    <CustomInput
                        label="Nombre"
                        icon={<FontAwesome6 name="user" size={18} color="#9A46CB" />}
                        placeholder="Nombre del empleado"
                        value={values.nombre}
                        onChangeText={(text) => handleChange("nombre", text)}
                        error={errors.nombre}
                    />

                    <CustomInput
                        label="Apellido"
                        icon={<FontAwesome6 name="user" size={18} color="#9A46CB" />}
                        placeholder="Apellido del empleado"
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

                    <CuilInput
                        dni={values.dni}
                        value={values.cuil}
                        onChangeText={(text) => handleChange("cuil", text)}
                        error={errors.cuil}
                    />

                    <CustomButton
                        textContent="Siguiente paso ➡️"
                        onPress={handleNextFromStep1}
                        variant="primary"
                        size="lg"
                        containerClassName="mt-4"
                    />
                </View>
            )}

            {/* --- PASO 2: CREDENCIALES DE ACCESO --- */}
            {step === 2 && (
                <View>
                    <CustomInput
                        label="Correo Electrónico"
                        icon={<FontAwesome6 name="envelope" size={18} color="#9A46CB" />}
                        placeholder="email@ejemplo.com"
                        value={values.email}
                        onChangeText={(text) => handleChange("email", text)}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoComplete="off"
                        importantForAutofill="no"
                        error={errors.email}
                    />

                    <CustomInput
                        label="Contraseña"
                        icon={<FontAwesome6 name="lock" size={18} color="#9A46CB" />}
                        placeholder="Mínimo 8 caracteres (mayús., minús., núm.)"
                        value={values.password}
                        onChangeText={(text) => handleChange("password", text)}
                        secureTextEntry={true}
                        autoComplete="off"
                        textContentType="none"
                        importantForAutofill="no"
                        error={errors.password}
                    />

                    <CustomInput
                        label="Repetir Contraseña"
                        icon={<FontAwesome6 name="lock" size={18} color="#9A46CB" />}
                        placeholder="Confirme su contraseña"
                        value={values.confirmPassword}
                        onChangeText={(text) => handleChange("confirmPassword", text)}
                        secureTextEntry={true}
                        autoComplete="off"
                        textContentType="none"
                        importantForAutofill="no"
                        error={errors.confirmPassword}
                    />

                    <View className="flex-row gap-3 mt-4">
                        <View className="flex-1">
                            <CustomButton
                                textContent="⬅️ Anterior"
                                onPress={() => setStep(1)}
                                variant="outline"
                                size="md"
                            />
                        </View>
                        <View className="flex-1">
                            <CustomButton
                                textContent="Siguiente paso ➡️"
                                onPress={handleNextFromStep2}
                                variant="primary"
                                size="md"
                            />
                        </View>
                    </View>
                </View>
            )}

            {/* --- PASO 3: PUESTO Y FOTO --- */}
            {step === 3 && (
                <View>
                    <RoleSelector
                        selectedRole={values.rol}
                        onSelectedRole={(role) => handleChange("rol", role)}
                    />

                    <Text className="text-accent-400 font-display font-bold uppercase tracking-wider text-xs mt-2 mb-2">
                        📸 Foto de Perfil
                    </Text>

                    <CustomButton
                        onPress={() => setShowCameraModal(true)}
                        icon={<FontAwesome6 name="camera" size={18} color="#1FA372" />}
                        textContent={values.fotoUri ? "Cambiar Foto" : "Tomar Foto del Empleado"}
                        variant="secondary"
                        size="md"
                        containerClassName="mb-3 mt-1"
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

                    <CustomButton
                        textContent="⬅️ Volver al paso 2"
                        onPress={() => setStep(2)}
                        variant="outline"
                        size="md"
                        containerClassName="mt-4 mb-2"
                    />
                </View>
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