import { View, Text } from "react-native";
import { CustomButton } from "./CustomButton";

export function CameraPermissionRequestView({ onRequestPermission, onClose }) {
    return (
        <View className="p-6 items-center">
            <Text className="text-white text-lg text-center mb-6 font-semibold">
                Necesitamos permiso para acceder a la cámara
            </Text>

            <CustomButton
                textContent="Permitir Cámara"
                variant="primary"
                size="md"
                containerClassName="mb-3 px-6 rounded-full"
                onPress={onRequestPermission}
            />
            <CustomButton
                textContent="Cancelar"
                variant="secondary"
                size="md"
                containerClassName="px-6 rounded-full"
                onPress={onClose}
            />
        </View>
    );
}
