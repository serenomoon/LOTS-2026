import { TouchableOpacity } from "react-native";

export const ButtonApp = ({width, color = 'color-white', font}) => {
    return (
        <TouchableOpacity 
            className="bg-[#ab57a8] px-3.5 py-2 rounded-full m-0.5"
            onPress={() => handleIngresoRapido(perfil)}
        >
            <Text className="text-[#ffffff] text-xs font-semibold">
            {perfil.nombre}
            </Text>
        </TouchableOpacity>
    );
}


