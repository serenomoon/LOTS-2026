import { Modal, View, TouchableOpacity, Text } from "react-native";
import { useState, useRef, useCallback } from 'react';
import { CustomButton } from "../ui/CustomButton";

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
  children, // ✅ NUEVO: contenido personalizado
  size = 'default', // ✅ NUEVO: 'default' | 'large'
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

  const maxWidthClass = size === 'large' ? 'max-w-md' : 'max-w-sm';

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
          className={`bg-primary-700 border border-primary-400 w-full ${maxWidthClass} rounded-2xl p-6 items-center shadow-2xl`}
        >
          {defaultIcon && !children && (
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

          {/* ✅ Contenido personalizado (reemplaza icono + texto) */}
          {children && (
            <View className="w-full mb-4">
              {children}
            </View>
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

// ✅ Extender useModal para soportar contenido custom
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
    children: null, // ✅ NUEVO
    size: 'default', // ✅ NUEVO
  });

  const modalPropsRef = useRef(modalProps);
  modalPropsRef.current = modalProps;

  const openModal = (props) => {
    modalIdRef.current += 1;
    setModalProps({ visible: true, ...props });
  };

  // ✅ NUEVA función: modal con contenido personalizado
  const showCustom = ({
    title,
    children,
    icon,
    acceptText = 'Cerrar',
    cancelText,
    onAccept,
    onCancel,
    showCancelButton = false,
    acceptVariant = 'primary',
    cancelVariant = 'outline',
    dismissible = true,
    size = 'default',
  }) => {
    openModal({
      title,
      children,
      icon,
      type: 'custom',
      dismissible,
      showAcceptButton: true,
      showCancelButton,
      acceptText,
      cancelText: cancelText || 'Cancelar',
      acceptVariant,
      cancelVariant,
      onAccept: onAccept || null,
      onCancel: onCancel || null,
      size,
    });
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
    setModalProps(prev => ({ ...prev, visible: false, children: null }));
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
    showCustom,
    hideModal,
    modalProps,
    modalElement,
    ModalComponent: () => modalElement,
  };
};