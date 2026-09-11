import { useState } from "react";
import { View, Text, TouchableOpacity, Modal, FlatList, TouchableWithoutFeedback } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";

const ROLES = [
    { id: 'cocinero', label: 'Cocinero', icon: '👨‍🍳' },
    { id: 'bartender', label: 'Bartender', icon: '🍸' },
    { id: 'mozo', label: 'Mozo', icon: '🤵' },
    { id: 'metre', label: 'Metre', icon: '📋' },
];

export const RoleSelector = ({ selectedRole, onSelectedRole }) => {
    const [modalVisible, setModalVisible] = useState(false);
    const activeRole = ROLES.find(r => r.id === selectedRole) || ROLES[2]; // Default: Mozo

    return (
        <View className="mb-4 w-full">
            <Text className="text-bone-100 font-body font-bold text-sm uppercase tracking-wider mb-1.5 ml-1">
                Puesto o Rol
            </Text>

            <TouchableOpacity
                onPress={() => setModalVisible(true)}
                className="w-full bg-primary-700/90 border border-primary-500/50 rounded-xl px-4 py-3.5 flex-row items-center justify-between"
                activeOpacity={0.7}
            >
                <View className="flex-row items-center gap-3">
                    <Text className="text-xl">{activeRole.icon}</Text>
                    <Text className="text-bone-100 font-bold text-base">
                        {activeRole.label}
                    </Text>
                </View>
                <FontAwesome6 name="chevron-down" size={16} color="#A9E85E" />
            </TouchableOpacity>

            <Modal
                visible={modalVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View className="flex-1 bg-black/70 justify-center items-center px-6">
                        <TouchableWithoutFeedback>
                            <View className="w-full bg-primary-900 border-2 border-primary-500/50 rounded-2xl p-5 shadow-xl">
                                <Text className="text-accent-400 font-black text-lg mb-4 text-center">
                                    Seleccionar Puesto / Rol
                                </Text>

                                {ROLES.map((rol) => {
                                    const isSelected = rol.id === selectedRole;
                                    return (
                                        <TouchableOpacity
                                            key={rol.id}
                                            onPress={() => {
                                                onSelectedRole(rol.id);
                                                setModalVisible(false);
                                            }}
                                            className={`flex-row items-center justify-between p-4 rounded-xl mb-2.5 border ${
                                                isSelected
                                                    ? "bg-secondary-500/20 border-secondary-400"
                                                    : "bg-primary-800 border-primary-500/20"
                                            }`}
                                        >
                                            <View className="flex-row items-center gap-3">
                                                <Text className="text-2xl">{rol.icon}</Text>
                                                <Text className={`font-bold text-base ${isSelected ? "text-secondary-400" : "text-bone-100"}`}>
                                                    {rol.label}
                                                </Text>
                                            </View>
                                            {isSelected && (
                                                <FontAwesome6 name="check" size={18} color="#1FA372" />
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}

                                <TouchableOpacity
                                    onPress={() => setModalVisible(false)}
                                    className="mt-2 py-3 bg-primary-800 rounded-xl items-center border border-primary-500/30"
                                >
                                    <Text className="text-bone-300 font-medium">Cancelar</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </View>
    );
};