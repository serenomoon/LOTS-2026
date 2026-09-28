import { useState } from "react";
import { View, Text, Image, TouchableOpacity } from "react-native";
import * as Haptics from "expo-haptics";
import { FontAwesome6 } from "@expo/vector-icons";
import { CustomButton } from "./CustomButton";
import { CameraCaptureModal } from "../modals/CameraCaptureModal";
import { CameraGalleryModal } from "../modals/CameraGalleryModal";
import { useModal } from "../modals/modal";

/**
 * 📸 AppImagePickerField.jsx — Componente Unificado de Captura y Selección de Imágenes
 * Cumple estrictamente con las reglas del TFI (UTN):
 * - allowGallery = false ➔ Solo Cámara en vivo (Empleados, Mesas, Clientes - Puntos 1, 4, 5, 9)
 * - allowGallery = true  ➔ Opción Cámara o Galería (Platos y Bebidas - Puntos 2, 3)
 */
export const AppImagePickerField = ({
  value,
  onChange,
  label,
  buttonText,
  error,
  allowGallery = false,
  maxImages = 1,
  initialFacing = 'back',
  imageSize = "w-48 h-48",
  shape = "rounded-2xl",
  containerClassName = "mb-3 mt-2",
}) => {
  const [showModal, setShowModal] = useState(false);
  const { showWarning, modalElement } = useModal();

  const isMultiple = maxImages > 1;
  const imageList = Array.isArray(value) ? value : value ? [value] : [];

  const handlePictureTaken = (uri) => {
    if (!uri) return;

    if (isMultiple) {
      if (imageList.length >= maxImages) {
        showWarning("Límite alcanzado", `Solo podés subir hasta ${maxImages} imágenes.`);
        return;
      }
      const newImages = [...imageList, uri];
      onChange(newImages);
    } else {
      onChange(uri);
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
  };

  const handleRemovePhoto = (index) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Light);
    if (isMultiple) {
      const filtered = imageList.filter((_, i) => i !== index);
      onChange(filtered);
    } else {
      onChange("");
    }
  };

  const defaultBtnText = isMultiple
    ? (buttonText || `Agregar Foto (${imageList.length}/${maxImages})`)
    : value
      ? "Cambiar Foto"
      : (buttonText || "Tomar Foto");

  const isBtnDisabled = isMultiple && imageList.length >= maxImages;

  return (
    <View className="w-full items-center my-2">
      {label && (
        <Text className="text-accent-400 font-bold uppercase tracking-wider text-sm mt-2 mb-2 self-start">
          {label}
        </Text>
      )}

      <CustomButton
        onPress={() => setShowModal(true)}
        icon={<FontAwesome6 name="camera" size={18} color="#F9F6EE" />}
        textContent={defaultBtnText}
        variant="secondary"
        size="md"
        containerClassName={containerClassName}
        disabled={isBtnDisabled}
      />

      {/* Renderizado de foto única */}
      {!isMultiple && value ? (
        <View className="relative self-center my-3">
          <Image
            source={{ uri: value }}
            className={`${imageSize} ${shape} self-center border-4 border-secondary-500 shadow-lg`}
            resizeMode="cover"
          />
          <TouchableOpacity
            className="absolute -top-2 -right-2 bg-error w-8 h-8 rounded-full items-center justify-center shadow-md border-2 border-primary-900"
            onPress={() => handleRemovePhoto(0)}
          >
            <Text className="text-white font-bold text-xs">X</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Renderizado de múltiples fotos (Grilla) */}
      {isMultiple && imageList.length > 0 ? (
        <View className="flex-row justify-center gap-3 mb-2 flex-wrap">
          {imageList.map((foto, index) => (
            <View key={index} className="relative mt-2">
              <Image
                source={{ uri: foto }}
                className="w-24 h-24 rounded-xl border-2 border-secondary-500 shadow-sm"
                resizeMode="cover"
              />
              <TouchableOpacity
                className="absolute -top-2 -right-2 bg-error w-7 h-7 rounded-full items-center justify-center shadow-sm border-2 border-primary-900"
                onPress={() => handleRemovePhoto(index)}
              >
                <Text className="text-white font-bold text-xs">X</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      ) : null}

      {error && (
        <View className="flex-row items-center mt-2.5 bg-red-500/25 border-2 border-red-500/60 rounded-xl px-3.5 py-2.5 gap-x-3 w-full shadow-lg">
          <FontAwesome6 name="circle-exclamation" size={22} color="#ff4d4d" />
          <Text className="text-red-300 text-lg font-black font-body flex-1 text-center leading-snug">
            {error}
          </Text>
        </View>
      )}

      {/* Selector de Modal según Regla PDF: allowGallery */}
      {allowGallery ? (
        <CameraGalleryModal
          visible={showModal}
          onClose={() => setShowModal(false)}
          onPictureTaken={handlePictureTaken}
        />
      ) : (
        <CameraCaptureModal
          visible={showModal}
          onClose={() => setShowModal(false)}
          onPictureTaken={handlePictureTaken}
          initialFacing={initialFacing}
        />
      )}

      {modalElement}
    </View>
  );
};
