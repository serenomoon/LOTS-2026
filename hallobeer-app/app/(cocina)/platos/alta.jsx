import { useState } from "react";
import { View, Text, ScrollView, Image, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { InputApp } from "../../../components/input";
import { useModal } from "../../../components/modal";
import { CameraGalleryModal } from "../../../components/CameraGalleryModal";
import { registerPlato, checkPlatoExists } from "../../../services/dishService";
import { CustomButton } from "../../../components/CustomButton";
import { FormScreen } from "../../../components/FormScreen";
import { useForm } from "../../../hooks/useForm";

export default function AltaPlatoScreen() {
    const router = useRouter();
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
            descripcion: "",
            tiempo: "",
            precio: "",
            fotos: []
        },
        validate: (values) => {
            const errors = {};
            if (!values.nombre) errors.nombre = "El nombre del plato es requerido";
            if (!values.descripcion) errors.descripcion = "La descripción es requerida";
            if (!values.tiempo) errors.tiempo = "El tiempo de elaboración es requerido";
            if (!values.precio) errors.precio = "El precio es requerido";
            if (values.fotos.length === 0) errors.fotos = "Debe agregar al menos una foto del plato";
            
            return {
                valid: Object.keys(errors).length === 0,
                errors
            };
        },
        onSubmit: async (values) => {
            const exists = await checkPlatoExists(values.nombre);
            if (exists) {
                showAlert("Plato Ya Registrado", "Ya existe un plato con ese nombre en el menú.");
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                return;
            }

            const res = await registerPlato({
                nombre: values.nombre,
                descripcion: values.descripcion,
                tiempoElaboracion: values.tiempo,
                precio: values.precio,
                fotoUris: values.fotos
            });

            if (!res.ok) {
                throw new Error(res.error || "Error al registrar plato");
            }
            
            showAlert("¡Éxito!", "Plato registrado correctamente en el menú.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
    });

    const handlePictureTaken = (uri) => {
        if (values.fotos.length >= 3) {
            showAlert("Límite alcanzado", "Solo puedes subir hasta 3 fotos por plato.");
            return;
        }
        setFieldValue("fotos", [...values.fotos, uri]);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };

    const handleRemovePhoto = (index) => {
        const newFotos = values.fotos.filter((_, i) => i !== index);
        setFieldValue("fotos", newFotos);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Light);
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
        <FormScreen
            title="Agregar Nuevo Plato"
            submitButtonText="Guardar Plato"
            loading={loading}
            onSubmit={handleSubmit}
        >
            <CustomInput
                label="Nombre del Plato"
                icon="🍽️"
                placeholder="Ej: Hamburguesa HalloBeer"
                value={values.nombre}
                onChangeText={(text) => handleChange("nombre", text)}
                error={errors.nombre}
            />
            <CustomInput
                label="Descripción"
                icon="📝"
                placeholder="Ingredientes y preparación"
                value={values.descripcion}
                onChangeText={(text) => handleChange("descripcion", text)}
                multiline={true}
            />
            <CustomInput
                label="Tiempo de Elaboración"
                icon="⏱️"
                placeholder="Tiempo en minutos"
                value={values.tiempo}
                onChangeText={(text) => handleChange("tiempo", text)}
                keyboardType="numeric"
            />
            <CustomInput
                label="Precio"
                icon="💵"
                placeholder="Precio en $"
                value={values.precio}
                onChangeText={(text) => handleChange("precio", text)}
                keyboardType="numeric"
            />

            <CustomButton
                onPress={() => setShowCameraModal(true)}
                icon="📷"
                textContent={`Agregar Foto (${values.fotos.length}/3)`}
                variant="secondary"
                size="md"
                containerClassName="mb-3 mt-2"
                disabled={values.fotos.length >= 3}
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