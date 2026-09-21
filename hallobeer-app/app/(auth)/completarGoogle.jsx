import { useState, useEffect } from "react";
import { BackHandler } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { FontAwesome6 } from '@expo/vector-icons';
import {
    FormScreen,
    CustomInput,
    CuilInput,
    SingleImagePickerField,
    useModal,
    QrScannerModal,
    CustomButton
} from "@/components";
import { validarDNI, validarCuil, parsearDNI } from "@/utils";
import { completarPerfilGoogleDB } from "@/services/usuarios/authService";
import { useAuth } from "@/hooks";
import { supabase } from "@/lib/supabase";

export default function CompletarGoogleScreen() {
    const router = useRouter();
    const { userId } = useLocalSearchParams();
    const { refreshSession } = useAuth();
    const { showAlert, showSuccess, ModalComponent } = useModal();

    const [loading, setLoading] = useState(false);
    const [needsApellido, setNeedsApellido] = useState(false);
    const [apellido, setApellido] = useState("");
    const [dni, setDni] = useState("");
    const [cuil, setCuil] = useState("");
    const [fotoUri, setFotoUri] = useState(null);
    const [errors, setErrors] = useState({});
    const [showQrModal, setShowQrModal] = useState(false);

    useEffect(() => {
        if (!userId) return;
        const fetchPerfil = async () => {
            const { data } = await supabase.from('perfiles').select('apellido').eq('id', userId).single();
            if (data && !data.apellido) {
                setNeedsApellido(true);
            }
        };
        fetchPerfil();
    }, [userId]);

    useEffect(() => {
        const backAction = () => {
            handleBack();
            return true;
        };
        const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
        return () => backHandler.remove();
    }, []);

    const handleBack = async () => {
        await supabase.auth.signOut();
        router.replace("/(auth)/login");
    };

    const handleScanDNI = (dniScanned) => {
        if (!dniScanned) return;
        const parsed = parsearDNI(dniScanned);

        if (parsed && parsed.dni) {
            setDni(parsed.dni);
            if (parsed.apellido && needsApellido) {
                setApellido(parsed.apellido);
            }
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
            showAlert("Error", "Intente escanear nuevamente el DNI");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    const handleSubmit = async () => {
        // Validaciones
        const stepErrors = {};

        if (needsApellido && !apellido) {
            stepErrors.apellido = "El apellido es requerido";
        }

        if (!dni) {
            stepErrors.dni = "El DNI es requerido";
        } else if (!validarDNI(dni)) {
            stepErrors.dni = "DNI inválido (debe contener 7 u 8 dígitos numéricos)";
        }

        if (!cuil) {
            stepErrors.cuil = "El CUIL es requerido";
        } else if (!validarCuil(cuil, dni)) {
            stepErrors.cuil = "CUIL inválido (debe coincidir con el DNI)";
        }

        if (!fotoUri) stepErrors.fotoUri = "La foto es requerida";

        if (Object.keys(stepErrors).length > 0) {
            setErrors(stepErrors);
            showAlert("Atención", "Por favor revisá los datos ingresados.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }

        setErrors({});
        setLoading(true);

        const datos = { dni, cuil, fotoUri };
        if (needsApellido) datos.apellido = apellido;

        const res = await completarPerfilGoogleDB(userId, datos);
        setLoading(false);

        if (res.ok) {
            await supabase.auth.signOut();
            showSuccess("¡Registro exitoso!", "Tu solicitud de cuenta ha sido enviada y está pendiente de aprobación por la administración.", {
                acceptText: "Entendido",
                onAccept: () => router.replace("/(auth)/login")
            });
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
            showAlert("Error", res.error || "Ocurrió un error al guardar el perfil");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    return (
        <FormScreen
            title="Completar Perfil"
            subtitle="Faltan algunos datos obligatorios"
            submitButtonText="Guardar y Solicitar Ingreso"
            loading={loading}
            onSubmit={handleSubmit}
            useScreenWrapper={false}
            showBackButton={true}
            onBack={handleBack}
        >
            {needsApellido && (
                <CustomInput
                    label="Apellido"
                    icon={<FontAwesome6 name="user" size={18} color="#9A46CB" />}
                    placeholder="Su apellido"
                    value={apellido}
                    onChangeText={setApellido}
                    error={errors.apellido}
                />
            )}

            <CustomInput
                label="DNI"
                icon={<FontAwesome6 name="id-card" size={18} color="#9A46CB" />}
                placeholder="Sin puntos ni espacios"
                value={dni}
                onChangeText={setDni}
                keyboardType="numeric"
                maxLength={8}
                error={errors.dni}
            />

            <CuilInput
                dni={dni}
                label="CUIL"
                value={cuil}
                onChangeText={setCuil}
                error={errors.cuil}
            />

            <CustomButton
                onPress={() => setShowQrModal(true)}
                icon={<FontAwesome6 name="id-card" size={16} color="#A9E85E" />}
                textContent="Autocompletar escaneando DNI"
                variant="outline"
                size="md"
                containerClassName="mt-2 bg-primary-700/80 border-accent-500/50"
                textClassName="text-accent-400 font-extrabold"
            />

            <SingleImagePickerField
                value={fotoUri}
                onChange={setFotoUri}
                error={errors.fotoUri}
                buttonText="Tomar Foto de Perfil"
            />

            <QrScannerModal
                visible={showQrModal}
                onClose={() => setShowQrModal(false)}
                onScan={handleScanDNI}
            />

            <ModalComponent />
        </FormScreen>
    );
}
