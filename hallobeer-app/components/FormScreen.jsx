import { Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useModal } from "./modal";
import { CustomButton } from "./CustomButton";

export function FormScreen({
    title,
    submitButtonText,
    onSubmit,
    loading = false,
    extraButtons,
    onBack,
    onSuccess,
    validateForm,
    getFieldValues, 
    containerClassName = "flex-1 bg-[#38055b] px-5 py-6",
    titleClassName = "text-2xl font-bold text-[#2b9e82] text-center mb-6",
    children
}) {
    const router = useRouter();
    const { showAlert, ModalComponent } = useModal();

    const validateFields = () => {
        if (validateForm && getFieldValues) {
            const values = getFieldValues();
            const result = validateForm(values);
            if (!result.valid) {
                showAlert("Validación fallida", result.message || "Por favor revisa los datos ingresados.");
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                return false;
            }
        }
        return true;
    };

    const handleSubmit = async () => {
        if (!validateFields()) {
            return;
        }

        try {
            await onSubmit();
            if (onSuccess) {
                onSuccess();
            }
        } catch (error) {
            console.error("Error en submit:", error);
            showAlert("Error", error.message || "Ocurrió un error al procesar el formulario.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    const handleBack = () => {
        if (onBack) {
            onBack();
        } else {
            router.back();
        }
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1"
        >
            <ScrollView
                className={containerClassName}
                contentContainerStyle={{ paddingBottom: 50 }}
                keyboardShouldPersistTaps="handled"
            >
                <TouchableOpacity onPress={handleBack} className="mb-4 mt-2">
                    <Text className="text-[#2b9e82] text-base font-semibold">← Volver</Text>
                </TouchableOpacity>

                <Text className={titleClassName}>{title}</Text>

                {children}

                {extraButtons}

                <CustomButton
                    textContent={submitButtonText}
                    onPress={handleSubmit}
                    loading={loading}
                    variant="primary"
                    size="lg"
                    containerClassName="mt-4 mb-8"
                />

                <ModalComponent />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}