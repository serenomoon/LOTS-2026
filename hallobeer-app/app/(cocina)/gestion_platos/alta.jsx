// screens/AltaPlatoScreen.jsx
import { useState } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import * as Haptics from "expo-haptics";
import { FontAwesome6 } from '@expo/vector-icons';
import {
    CustomInput,
    useModal,
    CustomButton,
    FormScreen,
    MultiImagePickerField
} from "@/components";
import { registerPlato, checkPlatoExists } from "@/services";
import { useForm } from "@/hooks/useForm";

export default function AltaPlatoScreen() {
    const { showAlert, showSuccess, showWarning, ModalComponent } = useModal();

    const {
        values,
        errors,
        loading,
        handleChange,
        handleSubmit,
        reset,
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

            if (!values.tiempo) {
                errors.tiempo = "El tiempo de elaboración es requerido";
            } else if (isNaN(values.tiempo) || parseInt(values.tiempo) <= 0) {
                errors.tiempo = "El tiempo debe ser un número entero mayor a 0 minutos";
            }

            if (!values.precio) {
                errors.precio = "El precio es requerido";
            } else if (isNaN(values.precio) || parseFloat(values.precio) <= 0) {
                errors.precio = "El precio debe ser un número mayor a 0";
            }

            if (values.fotos.length < 3) errors.fotos = "Debe agregar las 3 fotos del plato";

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
                fotoUris: values.fotos,
                tipo: "plato"
            });

            if (!res.ok) {
                throw new Error(res.error || "Error al registrar plato");
            }

            showSuccess("¡Éxito!", "Plato registrado correctamente en el menú.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            reset();
        }
    });

    return (
        <FormScreen
            title="Agregar Nuevo Plato"
            submitButtonText="Guardar Plato"
            loading={loading}
            onSubmit={handleSubmit}
        >
            <CustomInput
                label="Nombre del Plato"
                icon={<FontAwesome6 name="utensils" size={18} color="#9A46CB" />}
                placeholder="Ej: Hamburguesa HalloBeer"
                value={values.nombre}
                onChangeText={(text) => handleChange("nombre", text)}
                error={errors.nombre}
            />
            <CustomInput
                label="Descripción"
                icon={<FontAwesome6 name="file-lines" size={18} color="#9A46CB" />}
                placeholder="Ingredientes y preparación"
                value={values.descripcion}
                onChangeText={(text) => handleChange("descripcion", text)}
                multiline={true}
                numberOfLines={6}
                textAlignVertical="top"
                inputClassName="min-h-[120px]"
                error={errors.descripcion}
            />
            <CustomInput
                label="Tiempo de Elaboración"
                icon={<FontAwesome6 name="stopwatch" size={18} color="#9A46CB" />}
                placeholder="Tiempo en minutos"
                value={values.tiempo}
                onChangeText={(text) => handleChange("tiempo", text)}
                keyboardType="numeric"
                error={errors.tiempo}
            />
            <CustomInput
                label="Precio"
                icon={<FontAwesome6 name="dollar-sign" size={18} color="#9A46CB" />}
                placeholder="Precio en $"
                value={values.precio}
                onChangeText={(text) => handleChange("precio", text)}
                keyboardType="numeric"
                error={errors.precio}
            />

            <MultiImagePickerField
                images={values.fotos}
                onImagesChange={(newFotos) => setFieldValue("fotos", newFotos)}
                maxImages={3}
                error={errors.fotos}
            />

            <ModalComponent />
        </FormScreen>
    );
}