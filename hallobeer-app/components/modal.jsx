// components/modal.jsx
import { Modal, View, TouchableOpacity, Text } from "react-native";
import { useState } from 'react';

export const ModalApp = ({
  visible = false,
  title,
  texto,
  bgcolor = "bg-white",
  showAcceptButton = false,
  showCancelButton = false,
  acceptText = "Aceptar",
  cancelText = "Cancelar",
  acceptButtonStyle = "bg-blue-500",
  cancelButtonStyle = "bg-gray-300",
  acceptTextStyle = "text-white",
  cancelTextStyle = "text-gray-700",
  onAccept,
  onCancel,
  onClose,
}) => {
  const handleResult = (result) => {
    switch(result) {
      case 'accept':
        if (onAccept) onAccept();
        break;
      case 'cancel':
        if (onCancel) onCancel();
        break;
      case 'close':
        if (onClose) onClose();
        break;
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
    >
      <TouchableOpacity 
        className="flex-1 justify-center items-center bg-black/60 px-5"
        activeOpacity={1} 
        onPress={() => handleResult('close')}
      >
        <TouchableOpacity 
          activeOpacity={1} 
          className={`${bgcolor} w-full rounded-2xl p-6 items-center shadow-lg`}
        >
          {title && (
            <Text className="text-xl font-bold text-gray-800 mb-4 text-center">
              {title}
            </Text>
          )}
          
          <Text className="text-center text-gray-700 mb-6">{texto}</Text>

          {(showAcceptButton || showCancelButton) && (
            <View className="flex-row gap-3 w-full">
              {showCancelButton && (
                <TouchableOpacity
                  className={`flex-1 ${cancelButtonStyle} py-3 rounded-lg`}
                  onPress={() => handleResult('cancel')}
                >
                  <Text className={`text-center font-medium ${cancelTextStyle}`}>
                    {cancelText}
                  </Text>
                </TouchableOpacity>
              )}
              
              {showAcceptButton && (
                <TouchableOpacity
                  className={`flex-1 ${acceptButtonStyle} py-3 rounded-lg`}
                  onPress={() => handleResult('accept')}
                >
                  <Text className={`text-center font-medium ${acceptTextStyle}`}>
                    {acceptText}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

// Hook personalizado
export const useModal = () => {
  const [modalProps, setModalProps] = useState({
    visible: false,
    title: '',
    texto: '',
    type: 'alert',
    showAcceptButton: false,
    showCancelButton: false,
    onAccept: null,
    onCancel: null,
  });

  const showAlert = (title, texto) => {
    setModalProps({
      visible: true,
      title,
      texto,
      type: 'alert',
      showAcceptButton: false,
      showCancelButton: false,
      onAccept: null,
      onCancel: null,
      bgcolor: 'bg-red-400', // Color rojo para alertas
    });
  };

  const showSuccess = (title, texto) => {
    setModalProps({
      visible: true,
      title,
      texto,
      type: 'success',
      showAcceptButton: false,
      showCancelButton: false,
      onAccept: null,
      onCancel: null,
      bgcolor: 'bg-green-400', // Color verde para éxito
    });
  };

  const showConfirm = (title, texto, onAccept, onCancel) => {
    setModalProps({
      visible: true,
      title,
      texto,
      type: 'confirm',
      showAcceptButton: true,
      showCancelButton: true,
      onAccept,
      onCancel: onCancel || null,
      bgcolor: 'bg-white', // Color blanco para confirmaciones
    });
  };

  const hideModal = () => {
    setModalProps(prev => ({ ...prev, visible: false }));
  };

  const handleResult = (result) => {
    if (result === 'accept' && modalProps.onAccept) {
      modalProps.onAccept();
    }
    if (result === 'cancel' && modalProps.onCancel) {
      modalProps.onCancel();
    }
    hideModal();
  };

  const ModalComponent = () => (
    <ModalApp
      {...modalProps}
      onAccept={modalProps.onAccept}
      onCancel={modalProps.onCancel}
      onClose={hideModal}
      onExternalResult={handleResult}
    />
  );

  return {
    showAlert,
    showSuccess,
    showConfirm,
    hideModal,
    ModalComponent,
  };
};