import { View, Text, ScrollView, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenWrapper } from "../ui/ScreenWrapper";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useModal } from "../modals/modal";
import { CustomButton } from "../ui/CustomButton";
import { BackButton } from "../ui/BackButton";

export function FormScreen({
    title,
    subtitle,
    submitButtonText,
    onSubmit,
    loading = false,
    extraButtons,
    onBack,
    showBackButton = true,
    onSuccess,
    validateForm,
    getFieldValues, 
    containerClassName = "flex-1 px-5 py-2",
    titleClassName = "text-3xl font-fredoka text-accent-500 text-center mb-1.5 tracking-wide",
    subtitleClassName = "text-base font-bold text-bone-200 text-center mb-6 tracking-wide",
    useScreenWrapper = true,
    scrollable = true,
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

    const innerContent = (
        <>
            {showBackButton && <BackButton onBack={handleBack} />}

            {Boolean(title) && <Text className={titleClassName}>{title}</Text>}
            {Boolean(subtitle) && <Text className={subtitleClassName}>{subtitle}</Text>}

            {children}

            {extraButtons}

            {Boolean(submitButtonText) && (
                <CustomButton
                    textContent={submitButtonText}
                    onPress={handleSubmit}
                    loading={loading}
                    variant="primary"
                    size="lg"
                    containerClassName="mt-4 mb-8"
                />
            )}

            <ModalComponent />
        </>
    );

    const formContent = (
        <KeyboardAvoidingView
            className="flex-1"
            behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
            {scrollable ? (
                <ScrollView
                    className={containerClassName}
                    contentContainerStyle={{ paddingBottom: 50, flexGrow: 1 }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    {innerContent}
                </ScrollView>
            ) : (
                <View className={containerClassName}>
                    {innerContent}
                </View>
            )}
        </KeyboardAvoidingView>
    );

    if (!useScreenWrapper) {
        return (
            <SafeAreaView className="flex-1 bg-background" edges={['top', 'left', 'right']}>
                {formContent}
            </SafeAreaView>
        );
    }

    return (
        <ScreenWrapper edges={['top', 'left', 'right']}>
            {formContent}
        </ScreenWrapper>
    );
}