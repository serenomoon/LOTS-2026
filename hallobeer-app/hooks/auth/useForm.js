import { useState, useCallback } from "react";
import * as Haptics from "expo-haptics";

export function useForm({ initialValues, onSubmit, validate}) {
    const [values, setValues] = useState(initialValues);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const handleChange = useCallback((key, value) => {
        setValues(prev => ({ ...prev, [key]: value }));
        if (errors[key]) {
            setErrors(prev => ({ ...prev, [key]: undefined }));
        }
    }, [errors]);

    const handleSubmit = useCallback(async () => {
        if (validate) {
            const result = validate(values);
            if (!result.valid && result.errors) {
                setErrors(result.errors);
                try {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                } catch (e) {}
                return false;
            }
        }

        setLoading(true);
        try {
            if (onSubmit) {
                await onSubmit(values);
            }
            return true;
        } catch (error) {
            console.error("Error en submit:", error);
            return false;
        } finally {
            setLoading(false);
        }
    }, [values, validate, onSubmit]);

    const reset = useCallback(() => {
        setValues(initialValues);
        setErrors({});
    }, [initialValues]);

    const setFieldValue = useCallback((key, value) => {
        setValues(prev => ({ ...prev, [key]: value }));
    }, []);

    const setFieldError = useCallback((key, error) => {
        setErrors(prev => ({ ...prev, [key]: error }));
    }, []);

    return {
        values,
        errors,
        loading,
        handleChange,
        handleSubmit,
        reset,
        setFieldValue,
        setFieldError,
        setLoading,
        setValues
    };
}