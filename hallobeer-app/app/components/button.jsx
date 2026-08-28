import { TouchableOpacity, Text, ActivityIndicator } from "react-native";

export const ButtonApp = ({
    containerClassName = "bg-[#ab57a8] px-3.5 py-2 rounded-full m-0.5",
    textClassName = "text-[#ffffff] text-xs font-semibold",
    textContent = "Prompt Text",
    onPress,
    disabled = false,
    loading = false,
    spinnerColor = "#ffffff"
}) => {
    return (
        <TouchableOpacity
            className={containerClassName}
            onPress={onPress}
            disabled={disabled || loading}
        >
            {loading ? (
                <ActivityIndicator color={spinnerColor} />
            ) : (
                <Text className={textClassName}>
                    {textContent}
                </Text>
            )}
        </TouchableOpacity>
    );
};

