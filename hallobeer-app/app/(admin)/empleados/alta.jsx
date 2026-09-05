// screens/AltaEmpleadoScreen.jsx
import { useState } from "react";
import { Image, Text } from "react-native";
import * as Haptics from "expo-haptics";
import { 
    RoleSelector, 
    QrScannerModal, 
    CameraCaptureModal, 
    CustomInput, 
    CustomButton, 
    useModal, 
    FormScreen 
} from "@/components";
import { useForm } from "@/hooks";
import { parsearDNI } from "@/utils";
import { registerEmployee } from "@/services";
import { FontAwesome6 } from '@expo/vector-icons';

export default function AltaEmpleadoScreen() {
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
            rol: "mozo",
            fotoUri: ""
        },
        validate: (values) => {
            const errors = {};
            if (!values.nombre) errors.nombre = "El nombre es requerido";
            if (!values.apellido) errors.apellido = "El apellido es requerido";
            if (!values.dni) errors.dni = "El DNI es requerido";
            if (!values.cuil) errors.cuil = "El CUIL es requerido";
            if (!values.email) errors.email = "El correo electrónico es requerido";
            if (!values.password) errors.password = "La contraseña es requerida";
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
                    // Traducción de errores comunes de Supabase al español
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
                // Si el error no vino de res.ok (por ejemplo, error de red), mostramos una alerta generica
                if (!error.message.includes("registrado") && !error.message.includes("Error al registrar")) {
                    showAlert("Error", "Ocurrió un error al intentar registrar el empleado. Intente nuevamente.");
                }
                throw error; // Propagar para que useForm detenga el loading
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

            const cuilGenerado = `20${parsed.dni}9`;
            setFieldValue("cuil", cuilGenerado);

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
            title="Alta de Empleado"
            submitButtonText="Registrar Empleado"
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
                placeholder="Número de DNI"
                value={values.dni}
                onChangeText={(text) => handleChange("dni", text)}
                keyboardType="numeric"
                error={errors.dni}
            />

            <CustomInput
                label="CUIL"
                icon={<FontAwesome6 name="file-invoice" size={18} color="#9A46CB" />}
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
                placeholder="Mínimo 6 caracteres"
                value={values.password}
                onChangeText={(text) => handleChange("password", text)}
                secureTextEntry={true}
                error={errors.password}
            />

            <CustomButton
                onPress={() => setShowCameraModal(true)}
                icon={<FontAwesome6 name="camera" size={18} color="#1FA372" />}
                textContent={values.fotoUri ? "Cambiar Foto" : "Tomar Foto"}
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

            <RoleSelector
                selectedRole={values.rol}
                onSelectedRole={(role) => handleChange("rol", role)}
            />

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