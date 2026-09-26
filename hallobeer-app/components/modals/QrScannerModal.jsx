import { useState, useEffect } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { CameraView, useCameraPermissions } from 'expo-camera';
import { CustomButton } from '../ui/CustomButton';
import { CameraPermissionRequestView } from '../ui/CameraPermissionRequestView';

export const QrScannerModal = ({ visible, onClose, onScan }) => {
    const [permission, requestPermission] = useCameraPermissions();
    const [scanned, setScanned] = useState(false);

    useEffect(() => {
        if (visible) {
            setScanned(false);
        }
    }, [visible]);

    const handleBarcodeScanner = ({data}) => {
        if (scanned || !data) {return}

        setScanned(true);
        onScan(data);
        onClose();
    }

    return (
        <Modal
            visible={visible}
            animationType="slide"
            onRequestClose={onClose}
        >
            <View className="flex-1 bg-black justify-center items-center">
                {!permission?.granted ? (
                    <CameraPermissionRequestView
                        onRequestPermission={requestPermission}
                        onClose={onClose}
                    />
                ) : (
                    <>
                        <CameraView
                            style={StyleSheet.absoluteFillObject}
                            facing="back"
                            barcodeScannerSettings={{
                                barcodeTypes: ['qr', 'pdf417'],
                            }}
                            onBarcodeScanned={scanned ? undefined : handleBarcodeScanner}
                        />

                        {/* Mira de enfoque visual */}
                        <View className="w-64 h-64 border-2 border-accent-500 rounded-2xl bg-black/20 mb-8" />

                        <Text className="text-bone-100 text-base font-semibold text-center mb-8 px-4 bg-black/60 py-2 rounded-lg">
                            Apuntá la cámara al código QR o DNI
                        </Text>

                        <View className="absolute bottom-10 flex-row justify-center items-center w-full px-6">
                            <CustomButton
                                textContent="Cancelar"
                                variant="danger"
                                size="md"
                                containerClassName="px-8 rounded-full"
                                onPress={onClose}
                            />
                        </View>
                    </>
                )}
            </View>
        </Modal>
    );
};


