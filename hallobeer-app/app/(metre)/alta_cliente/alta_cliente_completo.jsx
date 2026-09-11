import { View, ScrollView, Text, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import * as Haptics from 'expo-haptics';
import { TextApp } from '@/components/text';
import {
    CustomInput,
    CustomButton,
    useModal,
    FormScreen,
    CuilInput
} from '@/components';
import { useForm } from '@/hooks';
import { registerClient } from '@/services';
import { FontAwesome6 } from '@expo/vector-icons';
import {
    parsearDNI,
    validarCuil,
    validarDNI,
    validarEmail,
    validarPassword
} from '@/utils';
import { CameraCaptureModal } from '@/components';

export default function AltaClienteCompletoScreen() {
    const router = useRouter();
    const { showAlert, showSuccess, ModalComponent } = useModal();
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
                photoUri: values.fotoUri,
                keepSession: true
            });

            if (!res.ok) {
                throw new Error(res.error || "Error al registrar cliente");
            }

            showSuccess("¡Éxito!", "Cliente registrado correctamente. Quedará pendiente de aprobación.", {
                acceptText: "Volver",
                onAccept: () => router.back()
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
    });

    const handlePictureTaken = (uri) => {
        setFieldValue("fotoUri", uri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };

    return (
        <View className="flex-1 bg-primary-600">

            <ScrollView className="flex-1 px-4" showsVerticalScrollIndicator={false}>
                <FormScreen
                    title="Alta de Cliente"
                    titleClassName="uppercase"
                    subtitle="Registro completo con todos los datos"
                    submitButtonText="Registrar cliente"
                    loading={loading}
                    onSubmit={handleSubmit}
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

                    <CuilInput
                        label="CUIL"
                        dniValue={values.dni}
                        value={values.cuil}
                        onChangeCuil={(fullCuil) => handleChange("cuil", fullCuil)}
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
                        autoComplete="off"
                        textContentType="none"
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

                    <CustomButton
                        onPress={() => setShowCameraModal(true)}
                        icon={<FontAwesome6 name="camera" size={18} color="#F9F6EE" />}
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
                        <Text className="text-error text-xs text-center mt-1 font-body">
                            {errors.fotoUri}
                        </Text>
                    )}

                    <View className="mt-2 p-3 bg-secondary-50 rounded-lg">
                        <Text className="text-xs text-secondary-600 text-center font-body">
                            ℹ️ El cliente quedará en estado "pendiente" hasta que un administrador lo apruebe.
                        </Text>
                    </View>

                    <CameraCaptureModal
                        visible={showCameraModal}
                        onClose={() => setShowCameraModal(false)}
                        onPictureTaken={handlePictureTaken}
                    />

                    <ModalComponent />
                </FormScreen>
            </ScrollView>
        </View>
    );
}