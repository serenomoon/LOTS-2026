import { TouchableOpacity, Text } from "react-native";
import { SpinnerLogoApp } from "./spinner";
import * as Haptics from "expo-haptics";


const VARIANTS = {
    primary: "bg-[#2b9e82]",                 // Verde principal
    secondary: "bg-[#ab57a8]",               // Violeta
    danger: "bg-red-600",                    // Rojo destructivo
    outline: "bg-transparent border border-zinc-500", // Transparente con borde
};

const SIZES = {
    sm: "py-2 px-3",
    md: "py-3.5 px-5",
    lg: "py-4 px-6",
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
                        <Text className={`font-bold text-base ${variant === 'outline' ? 'text-zinc-200' : 'text-white'} ${textClassName}`}>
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
