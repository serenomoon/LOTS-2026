import { useState } from "react";
import { View, Text, Image } from "react-native";
import * as Haptics from "expo-haptics";
import { FontAwesome6 } from "@expo/vector-icons";
import { CustomButton } from "./CustomButton";
import { CameraCaptureModal } from "../modals/CameraCaptureModal";

export const SingleImagePickerField = ({
    value,
    onChange,
    label,
    buttonText,
    error,
    imageSize = "w-36 h-36",
    shape = "rounded-full",
    containerClassName = "mb-3 mt-2",
}) => {
    const [showCameraModal, setShowCameraModal] = useState(false);

    const handlePictureTaken = (uri) => {
        onChange(uri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setShowCameraModal(false);
    };

    const defaultButtonText = value
        ? "Cambiar Foto"
        : (buttonText || "Tomar Foto de Perfil");

    return (
        <View className="w-full items-center my-2">
            {label && (
                <Text className="text-accent-400 font-bold uppercase tracking-wider text-base mt-2 mb-2 self-start">
                    {label}
                </Text>
            )}

            <CustomButton
                onPress={() => setShowCameraModal(true)}
                icon={<FontAwesome6 name="camera" size={18} color="#F9F6EE" />}
                textContent={defaultButtonText}
                variant="secondary"
                size="md"
                containerClassName={containerClassName}
            />

            {value ? (
                <View className="relative self-center my-3">
                    <Image
                        source={{ uri: value }}
                        className={`${imageSize} ${shape} self-center border-4 border-secondary-500 shadow-lg`}
                        resizeMode="cover"
                    />
                </View>
            ) : null}

            {error && (
                <Text className="text-error text-xs text-center mt-1 font-body">
                    {error}
                </Text>
            )}

            <CameraCaptureModal
                visible={showCameraModal}
                onClose={() => setShowCameraModal(false)}
                onPictureTaken={handlePictureTaken}
            />
        </View>
    );
};
