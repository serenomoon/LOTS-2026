import { useState, useEffect } from "react";
import { View, Image, Text, TouchableOpacity, BackHandler } from "react-native";
import * as Haptics from "expo-haptics";
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { useRouter } from "expo-router";
import {
    QrScannerModal,
    CameraCaptureModal,
    CustomInput,
    CuilInput,
    CustomButton,
    SingleImagePickerField,
    TextApp,
    useModal,
    FormScreen
} from "@/components";
import { useForm, useAuth } from "@/hooks";
import {
    parsearDNI,
    validarCuil,
    validarDNI,
    validarEmail,
    validarPassword
} from "@/utils";
import { registrarCliente, registrarClienteAnonimo, registrarNotificacionesPushAsync } from "@/services";
import { FontAwesome6 } from '@expo/vector-icons';

const translateSupabaseError = (errorMsg) => {
    if (!errorMsg) return "Error desconocido";
    const msg = errorMsg.toLowerCase();
    if (msg.includes("user already registered")) return "El correo electrónico ya está registrado.";
    if (msg.includes("duplicate key") && msg.includes("dni")) return "El DNI ingresado ya está registrado.";
    if (msg.includes("duplicate key") && msg.includes("cuil")) return "El CUIL ingresado ya está registrado.";
    if (msg.includes("duplicate key")) return "Uno de los datos ingresados (DNI, CUIL o Correo) ya existe.";
    if (msg.includes("password should be at least")) return "La contraseña debe tener al menos 6 caracteres.";
    return errorMsg;
};

export default function AltaClienteScreen() {
    const router = useRouter();
    const { refreshSession } = useAuth();
    const { showAlert, showSuccess, ModalComponent } = useModal();

    const [paso, setPaso] = useState(1);
    const [subPaso, setSubPaso] = useState(1);
    const [tipoCliente, setTipoCliente] = useState(null);
    const [stepLoading, setStepLoading] = useState(false);

    const [showQrModal, setShowQrModal] = useState(false);
    const [showCameraModal, setShowCameraModal] = useState(false);

    const {
        values,
        errors,
        loading,
        handleChange,
        handleSubmit,
        setFieldValue,
        setFieldError
    } = useForm({
        initialValues: {
            nombre: "",
            apellido: "",
            dni: "",
            cuil: "",
            email: "",
            password: "",
            confirmPassword: "",
            rol: "cliente",
            fotoUri: ""
        },
        validate: (values) => {
            const errors = {};

            if (tipoCliente === 'anonimo') {
                if (!values.nombre) errors.nombre = "El nombre es requerido";
                if (!values.fotoUri) errors.fotoUri = "La foto es requerida para ingresar";
            } else if (tipoCliente === 'registrado') {
                if (!values.nombre) errors.nombre = "El nombre es requerido";
                if (!values.apellido) errors.apellido = "El apellido es requerido";

                if (!values.dni) {
                    errors.dni = "El DNI es requerido";
                } else if (!validarDNI(values.dni)) {
                    errors.dni = "DNI inválido (debe contener 7 u 8 dígitos numéricos)";
                }

                if (!values.cuil) {
                    errors.cuil = "El CUIL es requerido";
                } else if (!validarCuil(values.cuil, values.dni)) {
                    errors.cuil = "CUIL inválido (debe coincidir con el DNI)";
                }

                if (!values.email) {
                    errors.email = "El correo electrónico es requerido";
                } else if (!validarEmail(values.email)) {
                    errors.email = "Correo electrónico inválido";
                }

                if (!values.password) {
                    errors.password = "La contraseña es requerida";
                } else if (!validarPassword(values.password)) {
                    errors.password = "Contraseña débil (mín. 8 caracteres, 1 mayús., 1 minús. y 1 núm.)";
                }

                if (!values.confirmPassword) {
                    errors.confirmPassword = "Debe repetir la contraseña";
                } else if (values.password !== values.confirmPassword) {
                    errors.confirmPassword = "Las contraseñas no coinciden";
                }

                if (!values.fotoUri) errors.fotoUri = "La foto de perfil es requerida";
            }

            return {
                valid: Object.keys(errors).length === 0,
                errors
            };
        },
        onSubmit: async (values) => {
            console.log('🚀 [AltaCliente] onSubmit INICIADO. tipoCliente =', tipoCliente);

            try {
                if (tipoCliente === 'anonimo') {
                    console.log('🟡 [AltaCliente] Flujo ANÓNIMO. Llamando a registrarClienteAnonimo...');

                    const res = await registrarClienteAnonimo({
                        nombre: values.nombre,
                        photoUri: values.fotoUri,
                        keepSession: true
                    });

                    console.log('🟡 [AltaCliente] Respuesta del servicio:', res);

                    if (!res.ok) {
                        showAlert("Error de Registro", translateSupabaseError(res.error) || "Error al ingresar como anónimo");
                        return;
                    }

                    console.log('🟡 [AltaCliente] Registro OK. ID:', res.data?.id);

                    if (res.data?.id) {
                        console.log('🟡 [AltaCliente] Registrando push token...');
                        try {
                            await registrarNotificacionesPushAsync(res.data.id);
                            console.log('🟡 [AltaCliente] Push token OK');
                        } catch (pushErr) {
                            console.warn('⚠️ [AltaCliente] Error registrando push token:', pushErr);
                        }
                    }

                    console.log('🟡 [AltaCliente] Refrescando sesión...');
                    try {
                        await refreshSession();
                        console.log('🟡 [AltaCliente] Sesión refrescada');
                    } catch (refreshErr) {
                        console.warn('⚠️ [AltaCliente] Error en refreshSession:', refreshErr);
                    }

                    console.log('🟡 [AltaCliente] Mostrando modal de bienvenida...');

                    showSuccess("¡Bienvenido!", "Has ingresado como cliente anónimo.", {
                        acceptText: "Ir a solicitar mesa",
                        onAccept: () => {
                            console.log('🟡 [AltaCliente] onAccept del modal: navegando...');
                            router.replace("/(cliente)/cliente_home");
                        }
                    });

                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    console.log('🟡 [AltaCliente] Flujo ANÓNIMO TERMINADO');

                } else {
                    console.log('🟡 [AltaCliente] Flujo REGISTRADO. Llamando a registrarCliente...');

                    const res = await registrarCliente({
                        email: values.email,
                        password: values.password,
                        firstName: values.nombre.trim(),
                        lastName: values.apellido.trim(),
                        dni: values.dni,
                        cuil: values.cuil,
                        rol: values.rol,
                        photoUri: values.fotoUri
                    });

                    console.log('🟡 [AltaCliente] Respuesta del servicio (registrado):', res);

                    if (!res.ok) {
                        showAlert("Error de Registro", translateSupabaseError(res.error) || "Error al registrar cliente");
                        return;
                    }

                    showSuccess(
                        "¡Registro Exitoso!",
                        "Tu cuenta ha sido creada correctamente y se encuentra pendiente de aprobación por el dueño. Podrás iniciar sesión una vez aprobada.",
                        {
                            acceptText: "Ir al Login",
                            dismissible: false,
                            onAccept: () => {
                                router.replace("/(auth)/login");
                            }
                        }
                    );
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

                    setTimeout(() => {
                        router.replace("/(auth)/login");
                    }, 3500);
                }
            } catch (err) {
                console.error('❌ [AltaCliente] ERROR INESPERADO en onSubmit:', err);
                showAlert("Error", err?.message || "Ocurrió un error inesperado.");
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            }
        }
    });

    useEffect(() => {
        const backAction = () => {
            if (paso === 2) {
                if (tipoCliente === 'registrado' && subPaso > 1) {
                    setSubPaso(subPaso - 1);
                } else {
                    setPaso(1);
                    setSubPaso(1);
                }
                return true;
            }
            return false;
        };

        const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
        return () => backHandler.remove();
    }, [paso, subPaso, tipoCliente]);

    const handleSelectTipo = (tipo) => {
        setTipoCliente(tipo);
        setPaso(2);
        setSubPaso(1);
        Haptics.selectionAsync();
    };

    const handleNextFromStep1 = () => {
        const stepErrors = {};
        if (!values.nombre) stepErrors.nombre = "El nombre es requerido";
        if (!values.apellido) stepErrors.apellido = "El apellido es requerido";

        if (!values.dni) {
            stepErrors.dni = "El DNI es requerido";
        } else if (!validarDNI(values.dni)) {
            stepErrors.dni = "DNI inválido (debe contener 7 u 8 dígitos numéricos)";
        }

        if (!values.cuil) {
            stepErrors.cuil = "El CUIL es requerido";
        } else if (!validarCuil(values.cuil, values.dni)) {
            stepErrors.cuil = "CUIL inválido (verifique el DNI y dígito verificador)";
        }

        if (Object.keys(stepErrors).length > 0) {
            Object.entries(stepErrors).forEach(([key, val]) => setFieldError(key, val));
            showAlert("Atención", "Por favor complete correctamente los datos personales.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }

        setStepLoading(true);
        setTimeout(() => {
            setSubPaso(2);
            setStepLoading(false);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }, 400);
    };

    const handleNextFromStep2 = () => {
        const stepErrors = {};
        if (!values.email) {
            stepErrors.email = "El correo electrónico es requerido";
        } else if (!validarEmail(values.email)) {
            stepErrors.email = "Correo electrónico inválido";
        }

        if (!values.password) {
            stepErrors.password = "La contraseña es requerida";
        } else if (!validarPassword(values.password)) {
            stepErrors.password = "Contraseña débil (mínimo 8 caracteres, 1 mayúscula, 1 minúscula y 1 número)";
        }

        if (!values.confirmPassword) {
            stepErrors.confirmPassword = "Debe repetir la contraseña";
        } else if (values.password !== values.confirmPassword) {
            stepErrors.confirmPassword = "Las contraseñas no coinciden";
        }

        if (Object.keys(stepErrors).length > 0) {
            Object.entries(stepErrors).forEach(([key, val]) => setFieldError(key, val));
            showAlert("Atención", "Por favor verifique las credenciales de acceso.");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            return;
        }

        setStepLoading(true);
        setTimeout(() => {
            setSubPaso(3);
            setStepLoading(false);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }, 400);
    };

    const handleScanDNI = (dniScanned) => {
        if (!dniScanned) return;
        const parsed = parsearDNI(dniScanned);

        if (parsed && parsed.nombres && parsed.apellido && parsed.dni) {
            setFieldValue("nombre", parsed.nombres);
            setFieldValue("apellido", parsed.apellido);
            setFieldValue("dni", parsed.dni);

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } else {
            showAlert("Error", "Intente escanear nuevamente el DNI");
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        }
    };

    const handlePictureTaken = (uri) => {
        setFieldValue("fotoUri", uri);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };

    const handleBackStep = () => {
        if (paso === 2) {
            if (tipoCliente === 'registrado' && subPaso > 1) {
                setSubPaso(subPaso - 1);
            } else {
                setPaso(1);
                setSubPaso(1);
            }
        }
    };

    // BARRA INDICADORA DE PASOS (ABAJO DEL FORMULARIO CON PASOS FALTANTES EN ROJO Y COMPLETADOS EN VERDE)
    const renderStepIndicatorBottom = () => (
        <View className="flex-row items-center justify-between mt-6 mb-2 px-4 py-3 bg-primary-700/80 rounded-xl border border-primary-500/40">
            <TouchableOpacity onPress={() => setSubPaso(1)} className="flex-row items-center gap-2">
                <View className={`w-6 h-6 rounded-full items-center justify-center ${subPaso >= 1 ? "bg-secondary-500" : "bg-error/80 border border-error/50"}`}>
                    <Text className={`font-bold text-xs ${subPaso >= 1 ? "text-bone-100" : "text-white"}`}>1</Text>
                </View>
                <Text className={`font-bold text-sm ${subPaso === 1 ? "text-bone-100" : subPaso > 1 ? "text-accent-400" : "text-red-300"}`}>Datos</Text>
            </TouchableOpacity>

            <View className={`flex-1 h-0.5 mx-3 ${subPaso >= 2 ? "bg-secondary-500" : "bg-error/50"}`} />

            <TouchableOpacity onPress={() => subPaso > 1 && setSubPaso(2)} className="flex-row items-center gap-2">
                <View className={`w-6 h-6 rounded-full items-center justify-center ${subPaso >= 2 ? "bg-secondary-500" : "bg-error/80 border border-error/50"}`}>
                    <Text className={`font-bold text-xs ${subPaso >= 2 ? "text-bone-100" : "text-white"}`}>2</Text>
                </View>
                <Text className={`font-bold text-sm ${subPaso === 2 ? "text-bone-100" : subPaso > 2 ? "text-accent-400" : "text-red-300"}`}>Acceso</Text>
            </TouchableOpacity>

            <View className={`flex-1 h-0.5 mx-3 ${subPaso >= 3 ? "bg-secondary-500" : "bg-error/50"}`} />

            <View className="flex-row items-center gap-2">
                <View className={`w-6 h-6 rounded-full items-center justify-center ${subPaso >= 3 ? "bg-secondary-500" : "bg-error/80 border border-error/50"}`}>
                    <Text className={`font-bold text-xs ${subPaso >= 3 ? "text-bone-100" : "text-white"}`}>3</Text>
                </View>
                <Text className={`font-bold text-sm ${subPaso === 3 ? "text-bone-100" : subPaso > 3 ? "text-accent-400" : "text-red-300"}`}>Foto</Text>
            </View>
        </View>
    );

    // PASO 1: SELECCIÓN DE TIPO DE REGISTRO
    if (paso === 1) {
        return (
            <FormScreen
                title={"Registro de Cliente".toUpperCase()}
                submitButtonText={null}
                useScreenWrapper={false}
            >
                <View className="mb-4">
                    <TextApp className="text-sm font-bold text-accent-500 uppercase tracking-wider text-center mb-1">
                        PASO 1 DE 2
                    </TextApp>
                    <TextApp className="text-xl text-bone-300 text-center font-body mb-4">
                        Elegí tu modalidad para ingresar a HalloBeer
                    </TextApp>

                    {/* OPCIÓN 1: CLIENTE REGISTRADO */}
                    <TouchableOpacity
                        onPress={() => handleSelectTipo('registrado')}
                        activeOpacity={0.85}
                        className="bg-primary-800/90 border border-primary-400/60 rounded-3xl p-5 mb-4 shadow-lg"
                    >
                        <View className="flex-row items-center mb-3">
                            <View className="w-12 h-12 rounded-2xl bg-secondary-600 border border-secondary-400 justify-center items-center mr-3.5 shadow-sm">
                                <FontAwesome6 name="user-check" size={22} color="#FBF4E6" />
                            </View>
                            <View className="flex-1">
                                <TextApp className="text-lg font-bold text-bone-100">
                                    Cliente Registrado
                                </TextApp>
                                <TextApp className="text-base text-accent-400 font-bold">
                                    Registro Completo
                                </TextApp>
                            </View>
                        </View>
                        <TextApp className="text-base text-bone-300 font-body mb-4 leading-relaxed">
                            Crea tu cuenta con DNI, correo y contraseña. Permite guardar tu historial, acumular beneficios y agilizar tus visitas.
                        </TextApp>
                        <View className="bg-secondary-500 py-3 rounded-2xl items-center shadow-md">
                            <TextApp className="text-sm font-extrabold text-white uppercase tracking-wider">
                                Registrarme Completo
                            </TextApp>
                        </View>
                    </TouchableOpacity>

                    {/* OPCIÓN 2: CLIENTE ANÓNIMO */}
                    <TouchableOpacity
                        onPress={() => handleSelectTipo('anonimo')}
                        activeOpacity={0.85}
                        className="bg-primary-800/90 border border-accent-500/50 rounded-3xl p-5 mb-4 shadow-lg"
                    >
                        <View className="flex-row items-center mb-3">
                            <View className="w-12 h-12 rounded-2xl bg-primary-700 border border-accent-500 justify-center items-center mr-3.5 shadow-sm">
                                <FontAwesome6 name="user-secret" size={22} color="#8FD943" />
                            </View>
                            <View className="flex-1">
                                <TextApp className="text-lg font-bold text-bone-100">
                                    Cliente Anónimo
                                </TextApp>
                                <TextApp className="text-base text-accent-400 font-bold">
                                    Ingreso Rápido
                                </TextApp>
                            </View>
                        </View>
                        <TextApp className="text-base text-bone-300 font-body mb-4 leading-relaxed">
                            Ingresá inmediatamente solo con tu nombre o apodo y una foto de perfil. Ideal para solicitar mesa al instante.
                        </TextApp>
                        <View className="bg-primary-700 border border-accent-500/60 py-3 rounded-2xl items-center shadow-md">
                            <TextApp className="text-sm font-extrabold text-accent-400 uppercase tracking-wider">
                                Ingreso Rápido Anónimo
                            </TextApp>
                        </View>
                    </TouchableOpacity>
                </View>

                <ModalComponent />
            </FormScreen>
        );
    }

    // PASO 2: FORMULARIO DE REGISTRO
    const isAnonimo = tipoCliente === 'anonimo';

    const STEP_SUBTITLES = {
        1: "Paso 1 de 3: Datos personales",
        2: "Paso 2 de 3: Credenciales de acceso",
        3: "Paso 3 de 3: Foto de perfil"
    };

    return (
        <FormScreen
            title={isAnonimo ? "Ingreso Anónimo" : "Alta de Cliente"}
            titleClassName="text-3xl font-fredoka text-accent-500 text-center mb-1.5 tracking-wide uppercase"
            subtitle={isAnonimo ? "Ingreso rápido solo con nombre y foto" : STEP_SUBTITLES[subPaso]}
            submitButtonText={null}
            loading={loading}
            onBack={handleBackStep}
            useScreenWrapper={false}
        >
            {/* --- CLIENTE ANÓNIMO (1 SOLO PASO) --- */}
            {isAnonimo && (
                <View>
                    <CustomInput
                        label="Tu Nombre o Apodo"
                        icon={<FontAwesome6 name="user" size={18} color="#9A46CB" />}
                        placeholder="Nombre..."
                        value={values.nombre}
                        onChangeText={(text) => handleChange("nombre", text)}
                        error={errors.nombre}
                    />

                    <SingleImagePickerField
                        value={values.fotoUri}
                        onChange={(uri) => setFieldValue("fotoUri", uri)}
                        error={errors.fotoUri}
                        buttonText="Tomar Foto de Perfil"
                    />

                    <CustomButton
                        textContent="ENTRAR COMO ANÓNIMO"
                        onPress={handleSubmit}
                        variant="primary"
                        size="lg"
                        loading={loading}
                        containerClassName="mt-6 rounded-full"
                        textClassName="font-bold text-primary-900 text-base uppercase tracking-wider"
                    />
                </View>
            )}

            {/* --- CLIENTE REGISTRADO (SUB-PASO 1: DATOS PERSONALES) --- */}
            {!isAnonimo && subPaso === 1 && (
                <View>
                    <CustomInput
                        label="Nombre"
                        icon={<FontAwesome6 name="user" size={18} color="#A9E85E" />}
                        placeholder="Nombre del cliente"
                        value={values.nombre}
                        onChangeText={(text) => handleChange("nombre", text)}
                        error={errors.nombre}
                    />

                    <CustomInput
                        label="Apellido"
                        icon={<FontAwesome6 name="user" size={18} color="#A9E85E" />}
                        placeholder="Apellido del cliente"
                        value={values.apellido}
                        onChangeText={(text) => handleChange("apellido", text)}
                        error={errors.apellido}
                    />

                    <CustomInput
                        label="DNI"
                        icon={<FontAwesome6 name="id-card" size={18} color="#A9E85E" />}
                        placeholder="Número de DNI sin puntos"
                        value={values.dni}
                        onChangeText={(text) => handleChange("dni", text)}
                        keyboardType="numeric"
                        maxLength={8}
                        error={errors.dni}
                    />

                    <CuilInput
                        dni={values.dni}
                        value={values.cuil}
                        onChangeText={(text) => handleChange("cuil", text)}
                        error={errors.cuil}
                    />

                    <CustomButton
                        onPress={() => setShowQrModal(true)}
                        icon={<FontAwesome6 name="id-card" size={16} color="#A9E85E" />}
                        textContent="Autocompletar escaneando DNI"
                        variant="outline"
                        size="md"
                        containerClassName="mt-2 bg-primary-700/80 border-accent-500/50"
                        textClassName="text-accent-400 font-extrabold"
                    />

                    <CustomButton
                        textContent="SIGUIENTE PASO"
                        onPress={handleNextFromStep1}
                        variant="primary"
                        size="lg"
                        loading={stepLoading}
                        disabled={stepLoading}
                        containerClassName="mt-4 rounded-full"
                        textClassName="font-bold text-primary-900 text-base uppercase tracking-wider"
                    />

                    {renderStepIndicatorBottom()}
                </View>
            )}

            {/* --- CLIENTE REGISTRADO (SUB-PASO 2: CREDENCIALES) --- */}
            {!isAnonimo && subPaso === 2 && (
                <View>
                    <CustomInput
                        label="Correo Electrónico"
                        icon={<FontAwesome6 name="envelope" size={18} color="#A9E85E" />}
                        placeholder="email@ejemplo.com"
                        value={values.email}
                        onChangeText={(text) => handleChange("email", text)}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        error={errors.email}
                    />

                    <CustomInput
                        label="Contraseña"
                        icon={<FontAwesome6 name="lock" size={18} color="#A9E85E" />}
                        placeholder="Mínimo 8 caracteres (mayús., minús., núm.)"
                        value={values.password}
                        autoComplete="off"
                        textContentType="none"
                        importantForAutofill="no"
                        onChangeText={(text) => handleChange("password", text)}
                        secureTextEntry={true}
                        error={errors.password}
                    />

                    <CustomInput
                        label="Repetir Contraseña"
                        icon={<FontAwesome6 name="lock" size={18} color="#A9E85E" />}
                        placeholder="Confirme su contraseña"
                        value={values.confirmPassword}
                        autoComplete="off"
                        textContentType="none"
                        importantForAutofill="no"
                        onChangeText={(text) => handleChange("confirmPassword", text)}
                        secureTextEntry={true}
                        error={errors.confirmPassword}
                    />

                    <View className="flex-row gap-3 mt-6">
                        <View className="flex-1">
                            <CustomButton
                                textContent="ANTERIOR"
                                onPress={() => setSubPaso(1)}
                                variant="outline"
                                size="lg"
                                disabled={stepLoading}
                                containerClassName="rounded-full"
                                textClassName="font-bold text-bone-100 text-sm uppercase tracking-wider"
                            />
                        </View>
                        <View className="flex-1">
                            <CustomButton
                                textContent="SIGUIENTE PASO"
                                onPress={handleNextFromStep2}
                                variant="primary"
                                size="lg"
                                loading={stepLoading}
                                disabled={stepLoading}
                                containerClassName="rounded-full"
                                textClassName="font-bold text-primary-900 text-sm uppercase tracking-wider"
                            />
                        </View>
                    </View>

                    {renderStepIndicatorBottom()}
                </View>
            )}

            {/* --- CLIENTE REGISTRADO (SUB-PASO 3: FOTO DE PERFIL) --- */}
            {!isAnonimo && subPaso === 3 && (
                <View>
                    <Text className="text-accent-400 font-bold uppercase tracking-wider text-base mt-2 mb-2">
                        📸 Foto de Perfil
                    </Text>

                    <SingleImagePickerField
                        value={values.fotoUri}
                        onChange={(uri) => setFieldValue("fotoUri", uri)}
                        error={errors.fotoUri}
                        buttonText="Tomar Foto de Perfil"
                        initialFacing="front"
                    />

                    <View className="flex-row gap-3 mt-6">
                        <View className="flex-1">
                            <CustomButton
                                textContent="ANTERIOR"
                                onPress={() => setSubPaso(2)}
                                variant="outline"
                                size="lg"
                                containerClassName="rounded-full"
                                textClassName="font-bold text-bone-100 text-sm uppercase tracking-wider"
                            />
                        </View>
                        <View className="flex-1">
                            <CustomButton
                                textContent="REGISTRARSE"
                                onPress={handleSubmit}
                                variant="primary"
                                size="lg"
                                loading={loading}
                                containerClassName="rounded-full"
                                textClassName="font-bold text-primary-900 text-sm uppercase tracking-wider"
                            />
                        </View>
                    </View>

                    {renderStepIndicatorBottom()}
                </View>
            )}

            {/* MODALES */}
            {!isAnonimo && (
                <QrScannerModal
                    visible={showQrModal}
                    onClose={() => setShowQrModal(false)}
                    onScan={handleScanDNI}
                />
            )}

            <CameraCaptureModal
                visible={showCameraModal}
                onClose={() => setShowCameraModal(false)}
                onPictureTaken={handlePictureTaken}
            />

            <ModalComponent />
        </FormScreen>
    );
}