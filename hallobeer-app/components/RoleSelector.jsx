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
                        className={`p-4 rounded-xl items-center min-w-[45%] flex-1 ${isSelected ? "bg-[#2b9e82]" : "bg-zinc-800"}`}
                        key={rol.id}
                        onPress={() => onSelectedRole(rol.id)}
                    >
                        <Text
                            className={`font-semibold ${isSelected ? "text-white" : "text-zinc-300"}`}
                        >
                            {rol.icon} {rol.label}
                        </Text>
                    </TouchableOpacity>
                )
            })}
        </View>


    )
}