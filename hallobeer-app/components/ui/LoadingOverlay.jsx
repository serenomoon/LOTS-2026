import { Modal, View, Text } from 'react-native';
import { SpinnerLogoApp } from './spinner';
import { TextApp } from './text';

export const LoadingOverlay = ({ visible, text = 'Cargando...' }) => {
    return (
        <Modal
            transparent={true}
            visible={visible}
            animationType="fade"
            statusBarTranslucent={true}
        >
            <View className="flex-1 justify-center items-center bg-black/80">
                <View className="bg-primary-900/95 border-2 border-primary-500/30 p-6 rounded-3xl items-center shadow-2xl">
                    <SpinnerLogoApp size={80} />
                    <TextApp className="mt-4 text-lg font-black text-accent-400">
                        {text}
                    </TextApp>
                </View>
            </View>
        </Modal>
    );
};
