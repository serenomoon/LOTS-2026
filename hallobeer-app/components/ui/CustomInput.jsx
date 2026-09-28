import { useState } from "react";
import { TextInput, View, Text, TouchableOpacity } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";


export const CustomInput = ({
  label,
  labelRight,
  error,
  icon,
  placeholder,
  value,
  onChangeText,
  secureTextEntry,
  keyboardType,
  multiline,
  containerClassName,
  inputClassName,
  ...rest
}) => {

  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const borderStyle = error
    ? "border-red-500 border-2 bg-red-500/10"
    : isFocused
      ? "border-accent-500"
      : "border-primary-400";


  return (

    <View className={`mb-4 ${containerClassName}`}>
      {(label || labelRight) && (
        <View className="flex-row justify-between items-center mb-1.5">
          {label && (
            <Text className="text-bone-100 font-body font-bold text-sm uppercase tracking-wider flex-shrink mr-2" numberOfLines={1}>
              {label}
            </Text>
          )}
          {labelRight}
        </View>
      )}
      <View className={`flex-row bg-primary-700/90 rounded-xl px-4 border ${borderStyle} ${multiline ? "items-start py-3 min-h-[120px]" : "items-center h-14"}`}>
        {icon &&
          <Text className={`mr-3 text-lg ${multiline ? "mt-1" : ""}`}>{icon}</Text>
        }

        <TextInput className={`flex-1 text-bone-100 font-body text-base ${multiline ? "pt-0.5" : ""} ${inputClassName}`}
          placeholderTextColor="#CD9AEA"
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={secureTextEntry && !showPassword}
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={multiline ? 6 : 1}
          textAlignVertical={multiline ? "top" : "center"}
          {...rest}
        />

        {secureTextEntry && (
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <FontAwesome6 name={showPassword ? "eye" : "eye-slash"} size={20} color="#CD9AEA" />
          </TouchableOpacity>
        )}

      </View>

      {error && (
        <View className="flex-row items-center mt-2.5 bg-red-500/25 border-2 border-red-500/60 rounded-xl px-3.5 py-2.5 gap-x-3 w-full shadow-lg">
          <FontAwesome6 name="circle-exclamation" size={22} color="#ff4d4d" />
          <Text className="text-red-300 text-lg font-black font-body flex-1 leading-snug">
            {error}
          </Text>
        </View>
      )}
    </View>

  );
};