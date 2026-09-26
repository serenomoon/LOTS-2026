import { Modal, View, Text, TouchableOpacity, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";

export const CameraGalleryModal = ({ visible, onClose, onPictureTaken }) => {
    
    const openCamera = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        
        if (status !== 'granted') {
            Alert.alert("Permiso denegado", "Necesitamos acceso a la cámara para tomar fotos.");
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            onPictureTaken(result.assets[0].uri);
        }
    };

    const openGallery = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        
        if (status !== 'granted') {
            Alert.alert("Permiso denegado", "Necesitamos acceso a la galería para seleccionar fotos.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            onPictureTaken(result.assets[0].uri);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="slide"
            onRequestClose={onClose}
        >

            <TouchableOpacity 
                className="flex-1 justify-end bg-black/60"
                activeOpacity={1}
                onPress={onClose}
            >
                
                <View className="bg-white rounded-t-3xl p-6 pb-10">
                    <Text className="text-xl font-bold text-center mb-6 text-gray-800">
                        Seleccionar Foto
                    </Text>
                    
                    <TouchableOpacity 
                        className="bg-[#2b9e82] p-4 rounded-xl mb-3"
                        onPress={openCamera}
                    >
                        <Text className="text-white text-center font-bold text-lg">Usar Cámara</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        className="bg-[#ab57a8] p-4 rounded-xl mb-4"
                        onPress={openGallery}
                    >
                        <Text className="text-white text-center font-bold text-lg">Elegir de la Galería</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        className="bg-gray-200 p-4 rounded-xl"
                        onPress={onClose}
                    >
                        <Text className="text-gray-700 text-center font-bold text-lg">Cancelar</Text>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </Modal>
    );
};
