import { useState, useRef, useEffect } from "react";
import { Modal, View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { CustomButton } from "../ui/CustomButton";

export const CameraCaptureModal = ({ visible, onClose, onPictureTaken }) => {

    const [permission, requestPermission] = useCameraPermissions();

    const cameraRef = useRef(null);

    const [facing, setFacing] = useState('back');

    const [photoUri, setPhotoUri] = useState(null);

    useEffect(() => {
        if (visible) {
            setPhotoUri(null);
        }
    }, [visible]);

    const toggleCameraFacing = () => {
        setFacing(facing === 'back' ? 'front' : 'back');
    }

    const handleTakePicture = async () => {
        if (cameraRef.current) {
            const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
            if (photo?.uri) {
                setPhotoUri(photo.uri);
            };
        };
    };

    const handleRetake = () => {
        setPhotoUri(null);
    };

    const handleConfirmPicture = () => {
        if (photoUri) {
            onPictureTaken(photoUri);
            onClose();
        }
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            onRequestClose={onClose}>

            <View className="flex-1 bg-black justify-center items-center">
                {!permission?.granted ? (
                    <View className="p-6 items-center">
                        <Text className="text-white text-lg text-center mb-6">
                            Necesitamos permiso para acceder a la cámara
                        </Text>

                        <CustomButton
                            textContent="Permitir Cámara"
                            variant="primary"
                            size="md"
                            containerClassName="mb-3 px-6 rounded-full"
                            onPress={requestPermission}
                        />
                        <CustomButton
                            textContent="Cancelar"
                            variant="secondary"
                            size="md"
                            containerClassName="px-6 rounded-full"
                            onPress={onClose}
                        />
                    </View>
                ) : (
                    photoUri ? (
                        <>
                            <Image
                                source={{ uri: photoUri }}
                                style={StyleSheet.absoluteFillObject}
                                resizeMode="cover"
                            />

                            <View className="absolute bottom-10 flex-row justify-around w-full px-6">
                                <CustomButton
                                    textContent="Reintentar"
                                    variant="outline"
                                    size="md"
                                    containerClassName="px-6 rounded-full bg-zinc-800/80"
                                    onPress={handleRetake}
                                />
                                <CustomButton
                                    textContent="Aceptar"
                                    variant="primary"
                                    size="md"
                                    containerClassName="px-6 rounded-full"
                                    onPress={handleConfirmPicture}
                                />
                            </View>
                        </>
                    ) : (
                        <>
                            <CameraView
                                ref={cameraRef}
                                style={StyleSheet.absoluteFillObject}
                                facing={facing}
                            />

                            {/* Botón superior para girar cámara */}
                            <TouchableOpacity
                                onPress={toggleCameraFacing}
                                className="absolute top-12 right-6 bg-black/60 px-4 py-2 rounded-full"
                            >
                                <Text className="text-white font-semibold">Girar</Text>
                            </TouchableOpacity>

                            {/* Botones inferiores: Cancelar y Disparador */}
                            <View className="absolute bottom-10 flex-row justify-around items-center w-full px-6">
                                <CustomButton
                                    textContent="Cancelar"
                                    variant="secondary"
                                    size="md"
                                    containerClassName="px-6 rounded-full"
                                    onPress={onClose}
                                />
                                <TouchableOpacity
                                    onPress={handleTakePicture}
                                    className="w-20 h-20 bg-white rounded-full border-4 border-[#2b9e82] justify-center items-center shadow-lg"
                                />
                            </View>
                        </>
                    )
                )}
            </View>
        </Modal>
    );
};

