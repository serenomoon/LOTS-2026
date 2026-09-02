import { useState } from "react";
import { View, Text, ScrollView, Image, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
<<<<<<< HEAD:hallobeer-app/app/platos/alta.jsx
import { InputApp } from "../../components/input";
import { CustomButton } from "../../components/CustomButton";
import { useModal } from "../../components/modal";
import { CameraGalleryModal } from "../../components/CameraGalleryModal";
import { registerProduct, checkProductExists } from "../../services/productService";
=======
import { InputApp } from "../../../components/input";
import { useModal } from "../../../components/modal";
import { CameraGalleryModal } from "../../../components/CameraGalleryModal";
import { registerPlato, checkPlatoExists } from "../../../services/dishService";
import { CustomButton } from "../../../components/CustomButton";
import { FormScreen } from "../../../components/FormScreen";
import { useForm } from "../../../hooks/useForm";
>>>>>>> 0498fa87c1ae008c7c9a2bc5a52b6092dd78555f:hallobeer-app/app/(cocina)/platos/alta.jsx

export default function AltaPlatoScreen() {
    const router = useRouter();
    const { showAlert, showSuccess, ModalComponent } = useModal();

    const [nombre, setNombre] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [tiempo, setTiempo] = useState("");
    const [precio, setPrecio] = useState("");

    const [fotos, setFotos] = useState([]);

    const [showCameraModal, setShowCameraModal] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleAddPhoto = (uri) => {
        if (fotos.length < 3) {
            setFotos([...fotos, uri]);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
            showAlert("Límite alcanzado", "Ya cargaste las 3 fotos permitidas.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        }
        setShowCameraModal(false);
    };

    const handleRemovePhoto = (indexToRemove) => {
        const nuevasFotos = fotos.filter((_, index) => index !== indexToRemove);
        setFotos(nuevasFotos);

        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    const handleSubmit = async () => {
        if (!nombre || !descripcion || !tiempo || !precio) {
            showAlert("Campos Incompletos", "Por favor completá todos los datos de texto.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }

        if (fotos.length < 3) {
            showAlert("Fotos Incompletas", "El menú requiere exactamente 3 fotos.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }

        setLoading(true);

        const existe = await checkProductExists(nombre);
        if (existe) {
            setLoading(false);
            showAlert("Plato duplicado", "Este plato ya existe en el menú.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }

        const res = await registerProduct({
            nombre,
            descripcion,
            tiempo,
            precio,
            fotos
        });

        setLoading(false);

        if (!res.ok) {
            showAlert("Error al registrar", res.error);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        } else {
            showSuccess("¡Éxito!", "Plato agregada al menú correctamente.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setNombre(""); setDescripcion(""); setTiempo(""); setPrecio(""); setFotos([]);
        }
    };

    return (
        <ScrollView className="flex-1 bg-[#38055b] px-5 py-6" contentContainerStyle={{ paddingBottom: 50 }}>
            <TouchableOpacity onPress={() => router.back()} className="mb-4 mt-2">
                <Text className="text-[#2b9e82] text-base font-semibold">← Volver</Text>
            </TouchableOpacity>

            <Text className="text-2xl font-bold text-[#2b9e82] text-center mb-6">
                Agregar Nueva Bebida
            </Text>

            <InputApp
                placeholder="Nombre del plato"
                value={nombre}
                onChangeText={setNombre}
            />
            <InputApp
                placeholder="Descripción"
                value={descripcion}
                onChangeText={setDescripcion}
                multiline={true}
            />
            <InputApp
                placeholder="Tiempo de elaboración (minutos)"
                value={tiempo}
                onChangeText={setTiempo}
                keyboardType="numeric"
            />
            <InputApp
                placeholder="Precio ($)"
                value={precio}
                onChangeText={setPrecio}
                keyboardType="numeric"
            />

            <CustomButton
                onPress={() => setShowCameraModal(true)}
                textContent={`Agregar Foto (${fotos.length}/3)`}
                containerClassName="bg-[#ab57a8] py-3.5 rounded-xl mb-3 mt-2 items-center"
                textClassName="text-white font-bold text-base"
                disabled={fotos.length >= 3}
            />

            <View className="flex-row justify-center gap-3 mb-4">
                {fotos.map((foto, index) => (
                    <View key={index} className="relative mt-2">
                        <Image
                            source={{ uri: foto }}
                            className="w-24 h-24 rounded-lg border-2 border-[#2b9e82]"
                            resizeMode="cover"
                        />
                        <TouchableOpacity
                            className="absolute -top-2 -right-2 bg-red-500 w-7 h-7 rounded-full items-center justify-center shadow-sm border-2 border-[#38055b]"
                            onPress={() => handleRemovePhoto(index)}
                        >
                            <Text className="text-white font-bold text-xs">X</Text>
                        </TouchableOpacity>
                    </View>
                ))}
            </View>

            <CustomButton
                textContent="Guardar Bebida"
                onPress={handleSubmit}
                loading={loading}
                containerClassName="bg-[#2b9e82] py-4 rounded-xl mt-4 mb-8 items-center"
                textClassName="text-white font-bold text-lg"
            />


            <CameraGalleryModal
                visible={showCameraModal}
                onClose={() => setShowCameraModal(false)}
                onPictureTaken={handleAddPhoto}
            />

            <ModalComponent />
        </ScrollView>
    );
}