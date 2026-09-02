import { View, Text, TouchableOpacity, } from "react-native";

const ROLES = [
    { id: 'cocinero', label: 'Cocinero', icon: '👨‍🍳' },
    { id: 'bartender', label: 'Bartender', icon: '🍸' },
    { id: 'mozo', label: 'Mozo', icon: '🤵' },
    { id: 'metre', label: 'Metre', icon: '📋' },
];

export const RoleSelector = ({ selectedRole, onSelectedRole }) => {

    return (
        <View className="flex-row flex-wrap gap-2 my-2 w-full">
            {ROLES.map((rol) => {
                const isSelected = rol.id === selectedRole

                return (
                    <TouchableOpacity
                        className={`p-3.5 rounded-xl items-center flex-row justify-center gap-2 min-w-[45%] flex-1 border ${
                            isSelected
                                ? "bg-secondary-500 border-secondary-400"
                                : "bg-primary-800 border-primary-400/40"
                        }`}
                        key={rol.id}
                        onPress={() => onSelectedRole(rol.id)}
                    >
                        <Text
                            className={`font-bold text-base ${
                                isSelected ? "text-bone-100" : "text-bone-300"
                            }`}
                        >
                            {rol.icon} {rol.label}
                        </Text>
                    </TouchableOpacity>
                )
            })}
        </View>


    )
}