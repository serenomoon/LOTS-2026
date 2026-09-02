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
    containerClassName = "flex-1 bg-background px-5 py-6",
    titleClassName = "text-3xl font-display text-accent-500 text-center mb-6 tracking-wide",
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

        if (onSubmit) {
            try {
                await onSubmit();
                if (onSuccess) {
                    onSuccess();
                }
            } catch (err) {
                showAlert("Error", err.message || "Ocurrió un error al procesar la solicitud.");
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            }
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
            className="flex-1 bg-background"
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            <ScrollView
                className={containerClassName}
                contentContainerStyle={{ paddingBottom: 50 }}
                keyboardShouldPersistTaps="handled"
            >
                <TouchableOpacity onPress={handleBack} className="mb-4 mt-2">
                    <Text className="text-accent-500 text-base font-bold">← Volver</Text>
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