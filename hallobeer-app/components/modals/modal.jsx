import { Modal, View, TouchableOpacity, Text } from "react-native";
import { useState, useRef, useCallback, useMemo } from 'react';
import { FontAwesome6 } from '@expo/vector-icons';
import { CustomButton } from "../ui/CustomButton";

export const ModalApp = ({
  visible = false,
  title,
  titleClassName,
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
  acceptTextClassName,
  cancelTextClassName,
  buttonTextClassName,
  onAccept,
  onCancel,
  onClose,
  children,
  size = 'default',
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

  const renderIconHeader = () => {
    if (icon && typeof icon !== 'string') {
      return (
        <View className="w-16 h-16 rounded-2xl bg-accent-400/20 border border-accent-400/40 justify-center items-center mb-3 shadow-md">
          {icon}
        </View>
      );
    }

    let iconName = 'circle-info';
    let iconColor = '#8FD943';
    let badgeStyle = 'bg-accent-400/20 border-accent-400/40';

    const key = typeof icon === 'string' ? icon : type;

    if (['alert', '🚨', 'error', 'danger'].includes(key)) {
      iconName = 'triangle-exclamation';
      iconColor = '#FF4D4D';
      badgeStyle = 'bg-red-500/20 border-red-500/40';
    } else if (['success', '✅'].includes(key)) {
      iconName = 'circle-check';
      iconColor = '#8FD943';
      badgeStyle = 'bg-accent-400/20 border-accent-400/40';
    } else if (['warning', '⚠️'].includes(key)) {
      iconName = 'triangle-exclamation';
      iconColor = '#F59E0B';
      badgeStyle = 'bg-amber-500/20 border-amber-500/40';
    } else if (['confirm', '❓', 'custom'].includes(key)) {
      iconName = 'circle-question';
      iconColor = '#8FD943';
      badgeStyle = 'bg-accent-400/20 border-accent-400/40';
    }

    return (
      <View className={`w-16 h-16 rounded-2xl ${badgeStyle} border justify-center items-center mb-3 shadow-md`}>
        <FontAwesome6 name={iconName} size={30} color={iconColor} />
      </View>
    );
  };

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
        className="flex-1 justify-center items-center bg-black/80 px-5"
        activeOpacity={1}
        onPress={() => {
          if (dismissible) handleResult('close');
        }}
      >
        <TouchableOpacity
          activeOpacity={1}
          className={`bg-primary-900/95 border-2 border-primary-500/30 w-full ${maxWidthClass} rounded-3xl p-6 items-center shadow-2xl`}
        >
          {!children && renderIconHeader()}

          {title && (
            <Text className={titleClassName || "text-2xl font-black font-body text-bone-100 mb-2 text-center"}>
              {title}
            </Text>
          )}

          {texto && (
            <Text className={`text-center font-body mb-6 leading-relaxed ${
              ['alert', 'error', 'danger', '🚨'].includes(type) || ['alert', 'error', 'danger', '🚨'].includes(icon)
                ? "text-red-300 text-lg font-extrabold"
                : "text-bone-200 text-base font-semibold"
            }`}>
              {texto}
            </Text>
          )}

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
                size="lg"
                containerClassName="flex-1"
                textClassName={cancelTextClassName || buttonTextClassName || "font-bold text-base"}
                onPress={() => handleResult('cancel')}
              />
            )}

            {showAcceptButton && (
              <CustomButton
                textContent={acceptText}
                variant={acceptVariant}
                size="lg"
                containerClassName="flex-1"
                textClassName={acceptTextClassName || buttonTextClassName || "font-black text-lg text-primary-950"}
                onPress={() => handleResult('accept')}
              />
            )}
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

export const useModal = () => {
  const modalIdRef = useRef(0);
  const queueRef = useRef([]);
  const [modalProps, setModalProps] = useState({
    visible: false,
    title: '',
    titleClassName: '',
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
    acceptTextClassName: '',
    cancelTextClassName: '',
    buttonTextClassName: '',
    onAccept: null,
    onCancel: null,
    children: null,
    size: 'default',
  });

  const modalPropsRef = useRef(modalProps);
  modalPropsRef.current = modalProps;

  const openModal = useCallback((props) => {
    if (modalPropsRef.current.visible) {
      queueRef.current.push(props);
    } else {
      modalIdRef.current += 1;
      setModalProps({ visible: true, ...props });
    }
  }, []);

  const hideModal = useCallback(() => {
    setModalProps(prev => ({ ...prev, visible: false, children: null }));
    setTimeout(() => {
      if (queueRef.current.length > 0) {
        const nextProps = queueRef.current.shift();
        modalIdRef.current += 1;
        setModalProps({ visible: true, ...nextProps });
      }
    }, 300); // Dar tiempo a que termine la animación fade
  }, []);

  const showCustom = useCallback(({
    title,
    titleClassName,
    children,
    icon,
    acceptText = 'Cerrar',
    cancelText,
    onAccept,
    onCancel,
    showCancelButton = false,
    acceptVariant = 'primary',
    cancelVariant = 'outline',
    acceptTextClassName,
    cancelTextClassName,
    buttonTextClassName,
    dismissible = true,
    size = 'default',
  }) => {
    openModal({
      title, titleClassName, children, icon, type: 'custom', dismissible,
      showAcceptButton: true, showCancelButton,
      acceptText, cancelText: cancelText || 'Cancelar',
      acceptVariant, cancelVariant,
      acceptTextClassName, cancelTextClassName, buttonTextClassName,
      onAccept: onAccept || null, onCancel: onCancel || null, size,
    });
  }, [openModal]);

  const showAlert = useCallback((title, texto, options = {}) => {
    const isFn = typeof options === 'function';
    const onAccept = isFn ? options : options.onAccept;
    const acceptText = (!isFn && options.acceptText) || 'Entendido';
    const icon = (!isFn && options.icon) || '🚨';
    const dismissible = (!isFn && options.dismissible !== undefined) ? options.dismissible : true;

    openModal({
      title, texto, icon, type: 'alert', dismissible,
      showAcceptButton: true, showCancelButton: false,
      acceptText, acceptVariant: 'danger',
      onAccept: onAccept || null, onCancel: null,
    });
  }, [openModal]);

  const showSuccess = useCallback((title, texto, options = {}) => {
    const isFn = typeof options === 'function';
    const onAccept = isFn ? options : options.onAccept;
    const acceptText = (!isFn && options.acceptText) || 'Genial';
    const icon = (!isFn && options.icon) || '✅';
    const dismissible = (!isFn && options.dismissible !== undefined) ? options.dismissible : true;

    openModal({
      title, texto, icon, type: 'success', dismissible,
      showAcceptButton: true, showCancelButton: false,
      acceptText, acceptVariant: 'primary',
      onAccept: onAccept || null, onCancel: null,
    });
  }, [openModal]);

  const showWarning = useCallback((title, texto, options = {}) => {
    const isFn = typeof options === 'function';
    const onAccept = isFn ? options : options.onAccept;
    const acceptText = (!isFn && options.acceptText) || 'Entendido';
    const icon = (!isFn && options.icon) || '⚠️';
    const dismissible = (!isFn && options.dismissible !== undefined) ? options.dismissible : true;

    openModal({
      title, texto, icon, type: 'warning', dismissible,
      showAcceptButton: true, showCancelButton: false,
      acceptText, acceptVariant: 'secondary',
      onAccept: onAccept || null, onCancel: null,
    });
  }, [openModal]);

  const showConfirm = useCallback((title, texto, onAcceptOrOptions, onCancelParam) => {
    const isFn = typeof onAcceptOrOptions === 'function';
    const options = isFn ? {} : (onAcceptOrOptions || {});

    const onAccept = isFn ? onAcceptOrOptions : options.onAccept;
    const onCancel = isFn ? onCancelParam : options.onCancel;
    const acceptText = options.acceptText || 'Confirmar';
    const cancelText = options.cancelText || 'Cancelar';
    const icon = options.icon || '❓';
    const dismissible = options.dismissible !== undefined ? options.dismissible : false;

    openModal({
      title, texto, icon, type: 'confirm', dismissible,
      showAcceptButton: true, showCancelButton: true,
      acceptText, cancelText,
      acceptVariant: 'primary', cancelVariant: 'outline',
      onAccept: onAccept || null, onCancel: onCancel || null,
    });
  }, [openModal]);

  const handleResult = useCallback(async (result) => {
    const currentId = modalIdRef.current;
    const acceptFn = modalPropsRef.current.onAccept;
    const cancelFn = modalPropsRef.current.onCancel;
    const targetFn = result === 'accept' ? acceptFn : cancelFn;

    if (targetFn) await targetFn();
    if (modalIdRef.current === currentId) hideModal();
  }, [hideModal]);

  // ✅ Renderiza el ModalApp solo cuando hay algo que mostrar.
  //    Como componente estable, no se remonta en cada render.
  const ModalComponent = useMemo(() => {
    const Component = () => {
      if (!modalProps.visible) return null;
      return (
        <ModalApp
          {...modalProps}
          onAccept={() => handleResult('accept')}
          onCancel={() => handleResult('cancel')}
          onClose={hideModal}
        />
      );
    };
    return Component;
  }, [modalProps, handleResult, hideModal]);

  return {
    showAlert,
    showSuccess,
    showWarning,
    showConfirm,
    showCustom,
    hideModal,
    modalProps,
    ModalComponent,
    modalElement: <ModalComponent />,
  };
};