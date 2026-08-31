import { useState } from "react";
import { Modal, View, TouchableOpacity, Text } from "react-native";

export const ModalApp = ({
  title,           
  texto,
  bgcolor= "bg-white",        
  buttons = <></>
}) => {

  const [modalVisible, setModalVisible] = useState(true);

  const handleCloseModal = () => {
    setModalVisible(false);
  }

  return (
    <Modal
      visible={modalVisible}
      transparent={true}
      animationType="fade"
    >
      <TouchableOpacity 
        className="flex-1 justify-center items-center bg-black/60 px-5"
        activeOpacity={1} 
        onPress={handleCloseModal}
      >
        <TouchableOpacity 
          activeOpacity={1} 
          className={`${bgcolor} w-full rounded-2xl p-6 items-center shadow-lg`}
        >
          {/* Si le pasaste un título, lo muestra */}
          {title ? (
            <Text className="text-xl font-bold text-gray-800 mb-4 text-center">
              {title}
            </Text>
          ) : null}
        
          <Text>{texto}</Text>
          {buttons}
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};