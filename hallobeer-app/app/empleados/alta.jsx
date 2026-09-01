import { useState } from "react";
import { View, Text, ScrollView, Image, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

import { RoleSelector } from "../../components/RoleSelector";
import { QrScannerModal } from "../../components/QrScannerModal";
import { CameraCaptureModal } from "../../components/CameraCaptureModal";
import { InputApp } from "../../components/input";
import { ButtonApp } from "../../components/button";
import { useModal } from "../../components/modal";

import { parsearDNI } from "../../utils/dniParser";
import { registerEmployee } from "../../services/employeeService";

export default function AltaEmpleadoScreen() {
    const router = useRouter();
    const { showAlert, ModalComponent } = useModal();

    // Estados del Formulario:
    const [nombre, setNombre] = useState("");
    const [apellido, setApellido] = useState("");
    const [dni, setDni] = useState("");
    const [cuil, setCuil] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rol, setRol] = useState("mozo");
    const [fotoUri, setFotoUri] = useState(null);

    // Estados de Modales y Carga:
    const [showQrModal, setShowQrModal] = useState(false);
    const [showCameraModal, setShowCameraModal] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleScanDNI = (scannedData) => {
        const datos = parsearDNI(scannedData);
        if (!datos) {
            showAlert("Error!", "Intente escanear nuevamente");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
            return
        }
        setNombre(datos.nombres);
        setApellido(datos.apellido);
        setDni(datos.dni);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }

    const handlePictureTaken = (uri) => {
        setFotoUri(uri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    }

    const handleSubmit = async () => {
        if (!nombre || !apellido || !dni || !cuil || !email || !password || !rol || !fotoUri) {
            showAlert("Campos Incompletos", "Por favos completá todos los datos y la foto");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
            return
        }

        if (password.length < 6) {
            showAlert("Contraseña corta", "Debe tener al menos 6 caracteres.")
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
            return
        }

        setLoading(true);

        const res = await registerEmployee({
            email,
            password,
            firstName: nombre,
            lastName: apellido,
            dni,
            cuil,
            role: rol,
            photoUri: fotoUri,
        });

        setLoading(false);

        if (!res.ok) {
            showAlert("Error al registrar", res.error)
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)
            return
        } else {
            showAlert("¡Éxito!", "Empleado registrado correctamente.")
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        }
    }

    return (
        <ScrollView
            className="flex-1 bg-[#38055b] px-5 py-6"
            contentContainerStyle={{ paddingBottom: 50 }}
        >
            <TouchableOpacity
                onPress={() => router.back()}
                className="mb-4 mt-2"
            >
                <Text className="text-[#2b9e82] text-base font-semibold">
                    ← Volver
                </Text>
            </TouchableOpacity>

            <Text className="text-2xl font-bold text-[#2b9e82] text-center mb-6">
                Alta de Empleado
            </Text>

            <ButtonApp
                onPress={() => setShowQrModal(true)}
                textContent="📷 Escanear DNI"
                containerClassName="bg-[#2b9e82] py-3.5 rounded-xl mb-4 items-center"
                textClassName="text-white font-bold text-base"
            />

            <InputApp
                placeholder="Nombre"
                placeholderTextColor="#9ca3af"
                value={nombre}
                onChangeText={setNombre}
            />
            <InputApp
                placeholder="Apellido"
                placeholderTextColor="#9ca3af"
                value={apellido}
                onChangeText={setApellido}
            />
            <InputApp
                placeholder="DNI"
                placeholderTextColor="#9ca3af"
                value={dni}
                onChangeText={setDni}
                keyboardType="numeric"
            />
            <InputApp
                placeholder="CUIL"
                placeholderTextColor="#9ca3af"
                value={cuil}
                onChangeText={setCuil}
                keyboardType="numeric"
            />
            <InputApp
                placeholder="Email"
                placeholderTextColor="#9ca3af"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
            />
            <InputApp
                placeholder="Password"
                placeholderTextColor="#9ca3af"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={true}
            />

            <ButtonApp
                onPress={() => setShowCameraModal(true)}
                textContent="📸 Tomar Foto"
                containerClassName="bg-[#ab57a8] py-3.5 rounded-xl mb-3 items-center"
                textClassName="text-white font-bold text-base"
            />
            
            {fotoUri && (
                <Image
                    source={{ uri: fotoUri }}
                    className="w-32 h-32 rounded-xl my-3 self-center border-2 border-[#2b9e82]"
                    resizeMode="cover"
                />
            )}

            <RoleSelector
                selectedRole={rol}
                onSelectedRole={setRol}
            />

            <ButtonApp
                textContent="Registrar Empleado"
                onPress={handleSubmit}
                loading={loading}
                containerClassName="bg-[#2b9e82] py-4 rounded-xl mt-4 mb-8 items-center"
                textClassName="text-white font-bold text-lg"
            />

            {/* Modales de Hardware y Alertas */}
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
        </ScrollView>
    );
}
