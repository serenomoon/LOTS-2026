import { useState, useEffect, useRef } from "react";
import { View, Text, TextInput } from "react-native";
import { FontAwesome6 } from "@expo/vector-icons";

export function CuilInput({
    dni,
    value = "",
    onChangeText,
    error,
    label = "CUIL"
}) {
    const verificadorRef = useRef(null);

    // Separar los valores si value ya trae un CUIL de 11 dígitos
    const cleanValue = String(value || "").replace(/\D/g, "");
    const [prefijo, setPrefijo] = useState(cleanValue.slice(0, 2) || "20");
    const [verificador, setVerificador] = useState(cleanValue.slice(10, 11) || "");

    const dniPadded = dni ? String(dni).replace(/\D/g, "").padStart(8, "0") : "00000000";

    // Actualizar el CUIL completo hacia el formulario padre
    useEffect(() => {
        if (prefijo && dniPadded && verificador !== undefined) {
            const cuilCompleto = `${prefijo}${dniPadded}${verificador}`;
            if (onChangeText && cuilCompleto !== value) {
                onChangeText(cuilCompleto);
            }
        }
    }, [prefijo, dniPadded, verificador]);

    const handlePrefijoChange = (text) => {
        const clean = text.replace(/\D/g, "");
        setPrefijo(clean);
        if (clean.length === 2 && verificadorRef.current) {
            verificadorRef.current.focus();
        }
    };

    const handleVerificadorChange = (text) => {
        const clean = text.replace(/\D/g, "");
        setVerificador(clean);
    };

    return (
        <View className="mb-4 w-full">
            {label && (
                <View className="flex-row justify-between items-center mb-1.5 px-0.5">
                    <Text className="text-bone-100 font-body font-bold text-sm uppercase tracking-wider">
                        {label}
                    </Text>
                    <Text className="text-purple-300/80 font-body text-xs font-semibold">
                        Prefijo - DNI - Dígito
                    </Text>
                </View>
            )}

            <View
                className={`flex-row items-center bg-primary-700/90 border rounded-xl px-3 py-2 ${
                    error ? "border-red-500 border-2 bg-red-500/10" : "border-primary-500/50"
                }`}
            >
                <FontAwesome6 name="file-invoice" size={18} color="#A9E85E" className="mr-2" />

                {/* 1. PREFIJO (2 DÍGITOS) */}
                <View className="w-12 bg-primary-800 border border-primary-500/40 rounded-lg px-2 py-1 items-center justify-center">
                    <TextInput
                        className="text-bone-100 font-bold text-base text-center p-0 w-full"
                        value={prefijo}
                        onChangeText={handlePrefijoChange}
                        keyboardType="numeric"
                        maxLength={2}
                        placeholder="20"
                        placeholderTextColor="#CD9AEA"
                        selectTextOnFocus
                    />
                </View>

                <Text className="text-bone-200 font-bold text-lg mx-2">-</Text>

                {/* 2. DNI (CENTRAL AUTOCOMPLETADO - READONLY) */}
                <View className="flex-1 bg-primary-800/80 border border-primary-500/40 rounded-lg px-3 py-2 items-center justify-center">
                    <Text className="text-accent-300 font-body font-bold text-base tracking-wider">
                        {dni ? dni.padStart(8, '0') : "DNI"}
                    </Text>
                </View>

                <Text className="text-bone-200 font-bold text-lg mx-2">-</Text>

                {/* 3. VERIFICADOR (1 DÍGITO) */}
                <View className="w-10 bg-primary-800 border border-primary-500/40 rounded-lg px-2 py-1 items-center justify-center">
                    <TextInput
                        ref={verificadorRef}
                        className="text-bone-100 font-bold text-base text-center p-0 w-full"
                        value={verificador}
                        onChangeText={handleVerificadorChange}
                        keyboardType="numeric"
                        maxLength={1}
                        placeholder="9"
                        placeholderTextColor="#CD9AEA"
                        selectTextOnFocus
                    />
                </View>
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
}
