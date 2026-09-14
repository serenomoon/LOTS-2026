import { useState } from "react";
import { View, Text, Image, TouchableOpacity, Alert } from "react-native";
import * as Haptics from "expo-haptics";
import { FontAwesome6 } from "@expo/vector-icons";
import { CustomButton } from "./CustomButton";
import { CameraGalleryModal } from "../modals/CameraGalleryModal";
import { useModal } from "../modals/modal";

export const MultiImagePickerField = ({
    images = [],
    onImagesChange,
    maxImages = 3,
    error,
    label = "Fotografías"
}) => {
    const [showCameraModal, setShowCameraModal] = useState(false);
    const { showWarning, modalElement } = useModal();

    const handlePictureTaken = async (uri) => {
        if (images.length >= maxImages) {
            showWarning("Límite alcanzado", `Solo podés subir hasta ${maxImages}`)
            return;
        }

        const newImages = [...images, uri];
        onImagesChange(newImages);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setShowCameraModal(false);
    }

    const handleRemovePhoto = async (index) => {
        const filteredImages = images.filter((_, i) => i !== index);

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Light);
        onImagesChange(filteredImages);
    }

    return (
        <View className="w-full mb-2">
            {label && (
                <Text className="text-gray-200 text-sm font-semibold mb-1">
                    {label}
                </Text>
            )}

            <CustomButton
                onPress={() => setShowCameraModal(true)}
                icon={<FontAwesome6 name="camera" size={18} color="#1FA372" />}
                textContent={`Agregar Foto (${images.length}/${maxImages})`}
                variant="secondary"
                size="md"
                containerClassName="mb-3 mt-2"
                disabled={images.length >= maxImages}
            />

            {images.length > 0 && (
                <View className="flex-row justify-center gap-3 mb-2 flex-wrap">
                    {images.map((foto, index) => (
                        <View key={index} className="relative mt-2">
                            <Image
                                source={{ uri: foto }}
                                className="w-24 h-24 rounded-lg border-2 border-secondary-500"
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
            )}

            {error && (
                <Text className="text-error text-sm text-center mt-1 font-medium">
                    {error}
                </Text>
            )}

            <CameraGalleryModal
                visible={showCameraModal}
                onClose={() => setShowCameraModal(false)}
                onPictureTaken={handlePictureTaken}
            />

            {modalElement}
        </View>
    );
};
