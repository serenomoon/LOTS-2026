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
                    <View className="items-center px-6">
                        <CameraPermissionRequestView
                            onRequestPermission={requestPermission}
                            onClose={onClose}
                        />
                        {__DEV__ && (
                            <TouchableOpacity
                                onPress={() => handleBarcodeScanner({ data: JSON.stringify({ tipo: 'mesa', mesaId: 'c5db1323-9df1-4793-ae6e-561fa5c0957b', mesaNumero: 1 }) })}
                                className="mt-6 px-6 py-3 bg-amber-600 rounded-full shadow-lg border border-amber-400"
                            >
                                <Text className="text-white font-bold text-sm text-center">
                                    ⚡ [DEV] Simular QR Mesa #1
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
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

                        <CustomButton
                            textContent="Cancelar"
                            variant="outline"
                            size="md"
                            containerClassName="px-8 rounded-full"
                            onPress={onClose}
                        />

                        {__DEV__ && (
                            <TouchableOpacity
                                onPress={() => handleBarcodeScanner({ data: JSON.stringify({ tipo: 'mesa', mesaId: 'c5db1323-9df1-4793-ae6e-561fa5c0957b', mesaNumero: 1 }) })}
                                className="mt-4 px-6 py-3 bg-amber-600 rounded-full shadow-lg border border-amber-400"
                            >
                                <Text className="text-white font-bold text-sm text-center">
                                    ⚡ [DEV] Simular QR Mesa #1
                                </Text>
                            </TouchableOpacity>
                        )}
                    </>
                )}
            </View>
        </Modal>
    );
};


