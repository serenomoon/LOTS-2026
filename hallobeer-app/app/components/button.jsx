import { TouchableOpacity, Text, ActivityIndicator } from "react-native";
import { SpinnerLogoApp } from "./spinner";

export const ButtonApp = ({
    containerClassName = "bg-[#ab57a8] px-3.5 py-2 rounded-full m-0.5",
    textClassName = "text-[#ffffff] text-xs font-semibold",
    textContent = "Prompt Text",
    onPress,
    disabled = false,
    loading = false,
    logoApp = require('../../assets/images/logo.png')
}) => {
    return (
        <TouchableOpacity
            className={containerClassName}
            onPress={onPress}
            disabled={disabled || loading}
        >
            {loading ? (
                <SpinnerLogoApp logoSource={logoApp} size={24}/>
            ) : (
                <Text className={textClassName}>
                    {textContent}
                </Text>
            )}
        </TouchableOpacity>
    );
};

