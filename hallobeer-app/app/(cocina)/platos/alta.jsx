// screens/AltaPlatoScreen.jsx
import { useState } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import * as Haptics from "expo-haptics";
import { InputApp } from "../../../components/input";
import { useModal } from "../../../components/modal";
import { CameraGalleryModal } from "../../../components/CameraGalleryModal";
import { registerPlato, checkPlatoExists } from "../../../services/dishService";
import { CustomButton } from "../../../components/CustomButton";
import { FormScreen } from "../../../components/FormScreen";
import { useForm } from "../../../hooks/useForm";

export default function AltaPlatoScreen() {
    const { showAlert } = useModal();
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
            descripcion: "",
            tiempo: "",
            precio: "",
            fotos: []
        },
        validate: (values) => {
            const errors = {};
            if (!values.nombre) errors.nombre = "El nombre es requerido";
            if (!values.descripcion) errors.descripcion = "La descripción es requerida";
            if (!values.tiempo) errors.tiempo = "El tiempo es requerido";
            if (!values.precio) errors.precio = "El precio es requerido";
            if (values.fotos.length < 3) errors.fotos = "Se requieren exactamente 3 fotos";
            
            return {
                valid: Object.keys(errors).length === 0,
                errors
            };
        },
        onSubmit: async (values) => {
            const existe = await checkPlatoExists(values.nombre);
            if (existe) {
                throw new Error("Este plato ya existe en el menú.");
            }

            const res = await registerPlato({
                nombre: values.nombre,
                descripcion: values.descripcion,
                tiempo: values.tiempo,
                precio: values.precio,
                fotos: values.fotos
            });

            if (!res.ok) {
                throw new Error(res.error || "Error al registrar plato");
            }
            
            showAlert("¡Éxito!", "Plato agregado al menú correctamente.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            
            // Resetear formulario
            setFieldValue("nombre", "");
            setFieldValue("descripcion", "");
            setFieldValue("tiempo", "");
            setFieldValue("precio", "");
            setFieldValue("fotos", []);
        }
    });

    const handleAddPhoto = (uri) => {
        if (values.fotos.length < 3) {
            setFieldValue("fotos", [...values.fotos, uri]);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
            showAlert("Límite alcanzado", "Ya cargaste las 3 fotos permitidas.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        }
        setShowCameraModal(false);
    };

    const handleRemovePhoto = (indexToRemove) => {
        const nuevasFotos = values.fotos.filter((_, index) => index !== indexToRemove);
        setFieldValue("fotos", nuevasFotos);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    };

    return (
        <FormScreen
            title="Agregar Nuevo Plato"
            submitButtonText="Guardar Plato"
            loading={loading}
            onSubmit={handleSubmit}
        >
            <InputApp
                placeholder="Nombre del plato"
                value={values.nombre}
                onChangeText={(text) => handleChange("nombre", text)}
                error={errors.nombre}
            />
            <InputApp
                placeholder="Descripción"
                value={values.descripcion}
                onChangeText={(text) => handleChange("descripcion", text)}
                multiline={true}
                error={errors.descripcion}
            />
            <InputApp
                placeholder="Tiempo de elaboración (minutos)"
                value={values.tiempo}
                onChangeText={(text) => handleChange("tiempo", text)}
                keyboardType="numeric"
                error={errors.tiempo}
            />
            <InputApp
                placeholder="Precio ($)"
                value={values.precio}
                onChangeText={(text) => handleChange("precio", text)}
                keyboardType="numeric"
                error={errors.precio}
            />

            <CustomButton
                onPress={() => setShowCameraModal(true)}
                textContent={`Agregar Foto (${values.fotos.length}/3)`}
                containerClassName="bg-[#ab57a8] py-3.5 rounded-xl mb-3 mt-2 items-center"
                textClassName="text-white font-bold text-base"
                disabled={values.fotos.length >= 3}
            />

            <View className="flex-row justify-center gap-3 mb-4">
                {values.fotos.map((foto, index) => (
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

            {errors.fotos && (
                <Text className="text-red-500 text-sm text-center">{errors.fotos}</Text>
            )}

            <CameraGalleryModal
                visible={showCameraModal}
                onClose={() => setShowCameraModal(false)}
                onPictureTaken={handleAddPhoto}
            />
        </FormScreen>
    );
}