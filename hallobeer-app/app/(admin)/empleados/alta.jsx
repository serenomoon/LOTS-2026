// screens/AltaEmpleadoScreen.jsx
import { useState } from "react";
import { Image, Text } from "react-native";
import * as Haptics from "expo-haptics";
import { RoleSelector } from "../../../components/RoleSelector";
import { QrScannerModal } from "../../../components/QrScannerModal";
import { CameraCaptureModal } from "../../../components/CameraCaptureModal";
import { CustomInput } from "../../../components/CustomInput";
import { CustomButton } from "../../../components/CustomButton";
import { useModal } from "../../../components/modal";
import { FormScreen } from "../../../components/FormScreen";
import { useForm } from "../../../hooks/useForm";
import { parsearDNI } from "../../../utils/dniParser";
import { registerEmployee } from "../../../services/employeeService";

export default function AltaEmpleadoScreen() {
    const { showAlert } = useModal();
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
            fotoUri: null
        },
        validate: (values) => {
            const errors = {};
            if (!values.nombre) errors.nombre = "El nombre es requerido";
            if (!values.apellido) errors.apellido = "El apellido es requerido";
            if (!values.dni) errors.dni = "El DNI es requerido";
            if (!values.cuil) errors.cuil = "El CUIL es requerido";
            if (!values.email) errors.email = "El email es requerido";
            if (!values.password) errors.password = "La contraseña es requerida";
            if (values.password && values.password.length < 6) {
                errors.password = "La contraseña debe tener al menos 6 caracteres";
            }
            if (!values.fotoUri) errors.fotoUri = "La foto es requerida";
            
            return {
                valid: Object.keys(errors).length === 0,
                errors
            };
        },
        onSubmit: async (values) => {
            const res = await registerEmployee({
                email: values.email,
                password: values.password,
                firstName: values.nombre,
                lastName: values.apellido,
                dni: values.dni,
                cuil: values.cuil,
                role: values.rol,
                photoUri: values.fotoUri,
            });

            if (!res.ok) {
                throw new Error(res.error || "Error al registrar empleado");
            }
            
            showAlert("¡Éxito!", "Empleado registrado correctamente.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
    });

    const handleScanDNI = (scannedData) => {
        const datos = parsearDNI(scannedData);
        if (!datos) {
            showAlert("Error!", "Intente escanear nuevamente");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }
        setFieldValue("nombre", datos.nombres);
        setFieldValue("apellido", datos.apellido);
        setFieldValue("dni", datos.dni);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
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
        >
            <CustomButton
                onPress={() => setShowQrModal(true)}
                icon="📷"
                textContent="Escanear DNI"
                variant="primary"
                size="md"
                containerClassName="mb-4"
            />

            <CustomInput
                label="Nombre"
                icon="👤"
                placeholder="Nombre del empleado"
                value={values.nombre}
                onChangeText={(text) => handleChange("nombre", text)}
                error={errors.nombre}
            />
            <CustomInput
                label="Apellido"
                icon="👤"
                placeholder="Apellido del empleado"
                value={values.apellido}
                onChangeText={(text) => handleChange("apellido", text)}
                error={errors.apellido}
            />
            <CustomInput
                label="DNI"
                icon="🪪"
                placeholder="Número de DNI"
                value={values.dni}
                onChangeText={(text) => handleChange("dni", text)}
                keyboardType="numeric"
                error={errors.dni}
            />
            <CustomInput
                label="CUIL"
                icon="📄"
                placeholder="Número de CUIL"
                value={values.cuil}
                onChangeText={(text) => handleChange("cuil", text)}
                keyboardType="numeric"
                error={errors.cuil}
            />
            <CustomInput
                label="Correo Electrónico"
                icon="📧"
                placeholder="email@ejemplo.com"
                value={values.email}
                onChangeText={(text) => handleChange("email", text)}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errors.email}
            />
            <CustomInput
                label="Contraseña"
                icon="🔒"
                placeholder="Mínimo 6 caracteres"
                value={values.password}
                onChangeText={(text) => handleChange("password", text)}
                secureTextEntry={true}
                error={errors.password}
            />

            <CustomButton
                onPress={() => setShowCameraModal(true)}
                icon="📸"
                textContent="Tomar Foto"
                variant="secondary"
                size="md"
                containerClassName="mb-3"
            />
            
            {values.fotoUri && (
                <Image
                    source={{ uri: values.fotoUri }}
                    className="w-32 h-32 rounded-xl my-3 self-center border-2 border-[#2b9e82]"
                    resizeMode="cover"
                />
            )}
            {errors.fotoUri && (
                <Text className="text-red-500 text-sm text-center mt-1">{errors.fotoUri}</Text>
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
        </FormScreen>
    );
}