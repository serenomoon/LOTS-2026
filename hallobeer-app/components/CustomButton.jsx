import { TouchableOpacity, Text } from "react-native";
import { SpinnerLogoApp } from "./spinner";
import * as Haptics from "expo-haptics";


const VARIANTS = {
    primary: "bg-accent-500",                         // Verde lima neón (Acción principal / CTA)
    secondary: "bg-secondary-500",                   // Verde de marca (Acciones secundarias)
    purple: "bg-primary-500",                         // Violeta temático
    danger: "bg-error",                              // Rojo destructivo
    outline: "bg-transparent border border-primary-400", // Transparente con borde violeta
};

const SIZES = {
    none: "py-0 px-0",
    sm: "py-2 px-3",
    md: "py-3.5 px-5",
    lg: "py-4 px-6",
};


const TEXT_VARIANTS = {
    primary: "text-primary-900 font-extrabold",       // Texto oscuro para máximo contraste sobre neón
    secondary: "text-bone-100 font-bold",
    purple: "text-bone-100 font-bold",
    danger: "text-white font-bold",
    outline: "text-bone-200 font-bold",
};

export const CustomButton = ({
    textContent,
    children,
    onPress,
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    haptic = true,
    icon,
    containerClassName = '',
    textClassName = '',
    ...rest
}) => {

    const handlePress = () => {
        if (disabled || loading) return;

        if (haptic) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }

        if (onPress) {
            onPress();
        }
    };

    const variantClass = VARIANTS[variant] || VARIANTS.primary;
    const textVariantClass = TEXT_VARIANTS[variant] || TEXT_VARIANTS.primary;
    const sizeClass = SIZES[size] || SIZES.md;
    const disabledClass = (disabled || loading) ? "opacity-60" : "active:opacity-80";

    const finalContainerClass = `rounded-xl items-center justify-center flex-row ${variantClass} ${sizeClass} ${disabledClass} ${containerClassName}`;


    return (
        <TouchableOpacity
            className={finalContainerClass}
            onPress={handlePress}
            disabled={disabled || loading}
            activeOpacity={0.8}
            {...rest}
        >
            {loading ? (
                <SpinnerLogoApp size={24} />
            ) : (
                <>
                    {icon && <Text className="mr-2 text-lg">{icon}</Text>}
                    {children ? (
                        children
                    ) : (
                        <Text className={`font-bold text-base ${textVariantClass} ${textClassName}`}>
                            {textContent}
                        </Text>
                    )}
                </>
            )}
        </TouchableOpacity>
    );
};

/*
 * ============================================================================
 * 📖 INSTRUCTIVO DE USO - CustomButton
 * ============================================================================
 *
 * 1. Importación:
 *    import { CustomButton } from '../../components/CustomButton';
 *
 * 2. Variantes visuales (`variant`):
 *    - 'primary'   : Verde esmeralda (Guardar, Aceptar, Registrar) [DEFAULT]
 *    - 'secondary' : Violeta temático (Navegación, Login)
 *    - 'danger'    : Rojo (Rechazar, Cancelar pedido, Eliminar)
 *    - 'outline'   : Transparente con borde (Acciones secundarias, volver)
 *
 * 3. Tamaños (`size`):
 *    - 'sm' : Compacto (para filas, cards y tablas)
 *    - 'md' : Estándar para formularios [DEFAULT]
 *    - 'lg' : Botones grandes de pantalla completa (Login, Enviar Pedido)
 *
 * 4. Ejemplos rápidos:
 *
 *    // A. Botón Principal con Ícono:
 *    <CustomButton
 *      icon="📸"
 *      textContent="Tomar Foto"
 *      onPress={handleTomarFoto}
 *    />
 *
 *    // B. Botón de Acción con Loading y Spinner automático:
 *    <CustomButton
 *      textContent="Ingresar"
 *      variant="secondary"
 *      size="lg"
 *      loading={isLoading}
 *      onPress={handleLogin}
 *    />
 *
 *    // C. Botón de Cancelación / Rechazo:
 *    <CustomButton
 *      textContent="Rechazar Cliente"
 *      variant="danger"
 *      size="sm"
 *      onPress={handleRechazar}
 *    />
 * ============================================================================
 */
