// components/modal.jsx
import { Modal, View, TouchableOpacity, Text } from "react-native";
import { useState, useRef, useCallback } from 'react';
import { CustomButton } from "./CustomButton";

export const ModalApp = ({
  visible = false,
  title,
  texto,
  icon,
  type = 'info',
  dismissible = true,
  showAcceptButton = true,
  showCancelButton = false,
  acceptText = "Aceptar",
  cancelText = "Cancelar",
  acceptVariant = "primary",
  cancelVariant = "outline",
  onAccept,
  onCancel,
  onClose,
}) => {

  const handleResult = (result) => {
    switch (result) {
      case 'accept':
        if (onAccept) onAccept();
        break;
      case 'cancel':
        if (onCancel) onCancel();
        break;
      case 'close':
        if (dismissible && onClose) onClose();
        break;
    }
  };



  const defaultIcon = icon || (
    type === 'alert' ? '🚨' :
      type === 'success' ? '✅' :
        type === 'warning' ? '⚠️' :
          type === 'confirm' ? '❓' : 'ℹ️'
  );

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={() => {
        if (dismissible) handleResult('close');
      }}
    >
      <TouchableOpacity
        className="flex-1 justify-center items-center bg-black/75 px-5"
        activeOpacity={1}
        onPress={() => {
          if (dismissible) handleResult('close');
        }}
      >
        <TouchableOpacity
          activeOpacity={1}
          className="bg-primary-700 border border-primary-400 w-full max-w-sm rounded-2xl p-6 items-center shadow-2xl"
        >
          {defaultIcon && (
            <View className="w-14 h-14 rounded-full bg-primary-800 border border-primary-400/60 items-center justify-center mb-3">
              <Text className="text-2xl">{defaultIcon}</Text>
            </View>
          )}

          {title && (
            <Text className="text-xl font-bold font-body text-bone-100 mb-2 text-center">
              {title}
            </Text>
          )}

          {texto && (
            <Text className="text-center font-body text-bone-200 text-sm mb-6 leading-relaxed">
              {texto}
            </Text>
          )}

          <View className="flex-row gap-3 w-full justify-center">
            {showCancelButton && (
              <CustomButton
                textContent={cancelText}
                variant={cancelVariant}
                size="md"
                containerClassName="flex-1"
                onPress={() => handleResult('cancel')}
              />
            )}

            {(showAcceptButton || !showCancelButton) && (
              <CustomButton
                textContent={acceptText}
                variant={acceptVariant}
                size="md"
                containerClassName="flex-1"
                onPress={() => handleResult('accept')}
              />
            )}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

// Hook personalizado para alertas y diálogos
export const useModal = () => {
  const modalIdRef = useRef(0);
  const [modalProps, setModalProps] = useState({
    visible: false,
    title: '',
    texto: '',
    icon: '',
    type: 'alert',
    dismissible: true,
    showAcceptButton: true,
    showCancelButton: false,
    acceptText: 'Entendido',
    cancelText: 'Cancelar',
    acceptVariant: 'primary',
    cancelVariant: 'outline',
    onAccept: null,
    onCancel: null,
  });

  const modalPropsRef = useRef(modalProps);
  modalPropsRef.current = modalProps;

  const openModal = (props) => {
    modalIdRef.current += 1;
    setModalProps({ visible: true, ...props });
  };

  const showAlert = (title, texto, options = {}) => {
    const isFn = typeof options === 'function';
    const onAccept = isFn ? options : options.onAccept;
    const acceptText = (!isFn && options.acceptText) || 'Entendido';
    const icon = (!isFn && options.icon) || '🚨';
    const dismissible = (!isFn && options.dismissible !== undefined) ? options.dismissible : true;

    openModal({
      title,
      texto,
      icon,
      type: 'alert',
      dismissible,
      showAcceptButton: true,
      showCancelButton: false,
      acceptText,
      acceptVariant: 'danger',
      onAccept: onAccept || null,
      onCancel: null,
    });
  };

  const showSuccess = (title, texto, options = {}) => {
    const isFn = typeof options === 'function';
    const onAccept = isFn ? options : options.onAccept;
    const acceptText = (!isFn && options.acceptText) || 'Genial';
    const icon = (!isFn && options.icon) || '✅';
    const dismissible = (!isFn && options.dismissible !== undefined) ? options.dismissible : true;

    openModal({
      title,
      texto,
      icon,
      type: 'success',
      dismissible,
      showAcceptButton: true,
      showCancelButton: false,
      acceptText,
      acceptVariant: 'primary',
      onAccept: onAccept || null,
      onCancel: null,
    });
  };

  const showWarning = (title, texto, options = {}) => {
    const isFn = typeof options === 'function';
    const onAccept = isFn ? options : options.onAccept;
    const acceptText = (!isFn && options.acceptText) || 'Entendido';
    const icon = (!isFn && options.icon) || '⚠️';
    const dismissible = (!isFn && options.dismissible !== undefined) ? options.dismissible : true;

    openModal({
      title,
      texto,
      icon,
      type: 'warning',
      dismissible,
      showAcceptButton: true,
      showCancelButton: false,
      acceptText,
      acceptVariant: 'secondary',
      onAccept: onAccept || null,
      onCancel: null,
    });
  };

  const showConfirm = (title, texto, onAcceptOrOptions, onCancelParam) => {
    const isFn = typeof onAcceptOrOptions === 'function';
    const options = isFn ? {} : (onAcceptOrOptions || {});

    const onAccept = isFn ? onAcceptOrOptions : options.onAccept;
    const onCancel = isFn ? onCancelParam : options.onCancel;
    const acceptText = options.acceptText || 'Confirmar';
    const cancelText = options.cancelText || 'Cancelar';
    const icon = options.icon || '❓';
    const dismissible = options.dismissible !== undefined ? options.dismissible : false;

    openModal({
      title,
      texto,
      icon,
      type: 'confirm',
      dismissible,
      showAcceptButton: true,
      showCancelButton: true,
      acceptText,
      cancelText,
      acceptVariant: 'primary',
      cancelVariant: 'outline',
      onAccept: onAccept || null,
      onCancel: onCancel || null,
    });
  };

  const hideModal = () => {
    setModalProps(prev => ({ ...prev, visible: false }));
  };

  const handleResult = async (result) => {
    const currentId = modalIdRef.current;
    const acceptFn = modalPropsRef.current.onAccept;
    const cancelFn = modalPropsRef.current.onCancel;

    const targetFn = result === 'accept' ? acceptFn : cancelFn;

    if (targetFn) {
      await targetFn();
    }

    if (modalIdRef.current === currentId) {
      hideModal();
    }
  };

  const modalElement = (
    <ModalApp
      {...modalProps}
      onAccept={() => handleResult('accept')}
      onCancel={() => handleResult('cancel')}
      onClose={hideModal}
    />
  );

  return {
    showAlert,
    showSuccess,
    showWarning,
    showConfirm,
    hideModal,
    modalProps,
    modalElement,
    ModalComponent: () => modalElement,
  };
};