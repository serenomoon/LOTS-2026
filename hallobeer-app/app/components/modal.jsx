import { Modal, View, TouchableOpacity, Text } from "react-native";

export const ModalApp = ({
  visible = false, 
  onClose,         
  title,           
  children,        
  animationType = "fade" // "fade", "slide" o "none"
}) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType={animationType}
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        className="flex-1 justify-center items-center bg-black/60 px-5"
        activeOpacity={1} 
        onPress={onClose}
      >
        <TouchableOpacity 
          activeOpacity={1} 
          className="bg-white w-full rounded-2xl p-6 items-center shadow-lg"
        >
          {/* Si le pasaste un título, lo muestra */}
          {title ? (
            <Text className="text-xl font-bold text-gray-800 mb-4 text-center">
              {title}
            </Text>
          ) : null}
        
          {children}
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};