import { useState, useRef } from 'react';
import { View, ScrollView, TouchableOpacity, FlatList, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { TextApp, CustomButton, CustomInput, BackButton, useModal } from '@/components';
import { FontAwesome6 } from '@expo/vector-icons';
import { PERFILES_RAPIDOS } from '@/constants';
import * as Notifications from 'expo-notifications';

const TestScreen = () => {
    const router = useRouter();
    const { showAlert, showSuccess, showWarning, showConfirm, ModalComponent } = useModal();

    const handleBack = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace('/(auth)/login');
        }
    };

    const handleTestAlert = () => {
        showAlert(
            "Error de Conexión",
            "No se pudo establecer conexión con el servidor Supabase. Verifica tu red.",
            { acceptText: "Entendido" }
        );
    };

    const handleTestSuccess = () => {
        showSuccess(
            "¡Empleado Creado!",
            "El perfil de mozo se registró correctamente y se envió el correo de confirmación.",
            { acceptText: "Excelente" }
        );
    };

    const handleTestWarning = () => {
        showWarning(
            "Límite Alcanzado",
            "Solo podés subir hasta 3 fotografías por producto en el menú del restobar.",
            { acceptText: "Comprendido" }
        );
    };

    const handleTestConfirm = () => {
        showConfirm(
            "Aprobar Cliente",
            "¿Estás seguro de que deseas aprobar el ingreso de Juan Pérez al establecimiento?",
            {
                icon: "👤",
                acceptText: "Sí, Aprobar",
                cancelText: "Rechazar",
                onAccept: () => showSuccess("Cliente Aprobado", "El cliente ya puede ingresar."),
                onCancel: () => showAlert("Cliente Rechazado", "Se envió el mail de notificación.")
            }
        );
    };

    const handleCustomIconAlert = () => {
        showAlert(
            "Pago Recibido",
            "Se acreditó el pago de la Mesa #4 por un importe de $12.500 con 10% de propina.",
            { icon: "💵", acceptText: "Ver Detalle" }
        );
    };

    const handleTestNotification = async () => {
        try {
            await Notifications.scheduleNotificationAsync({
                content: {
                    title: '🍺 ¡HalloBeer Alerta!',
                    body: 'El pedido de la Mesa #4 está listo para servir 🍔',
                    sound: true,
                },
                trigger: null,
            });
        } catch (error) {
            showAlert('Error', 'No se pudo emitir la notificación local.');
        }
    };

    return (
        <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background">
            <ScrollView className="flex-1 px-5 py-2" contentContainerStyle={{ paddingBottom: 60 }}>
                <BackButton onBack={handleBack} />

                <TextApp className="text-3xl font-display text-accent-500 text-center mb-2 tracking-wide">
                    Showcase de Componentes
                </TextApp>
                <TextApp className="text-sm font-body text-bone-300 text-center mb-8">
                    Prueba interactiva de Modales, Inputs y Notificaciones según la guía de estilo
                </TextApp>

                {/* SECCIÓN NOTIFICACIONES */}
                <TextApp className="text-xs uppercase font-bold text-secondary-300 mb-3 tracking-wider border-l-2 border-accent-500 pl-2">
                    1. Notificaciones del Sistema (Nativas)
                </TextApp>

                <View className="mb-8">
                    <CustomButton
                        textContent="🔔 Probá Notificación Nativa (Sonido + Banner)"
                        variant="purple"
                        size="md"
                        onPress={handleTestNotification}
                    />
                </View>

                {/* SECCIÓN MODALES */}
                <TextApp className="text-xs uppercase font-bold text-secondary-300 mb-3 tracking-wider border-l-2 border-accent-500 pl-2">
                    2. Modales de Sistema & Feedback
                </TextApp>

                <View className="gap-3 mb-8">
                    <CustomButton
                        textContent="🚨 Probar Modal Alerta (Error)"
                        variant="danger"
                        size="md"
                        onPress={handleTestAlert}
                    />
                    <CustomButton
                        textContent="✅ Probar Modal Éxito (Success)"
                        variant="primary"
                        size="md"
                        onPress={handleTestSuccess}
                    />
                    <CustomButton
                        textContent="⚠️ Probar Modal Advertencia (Warning)"
                        variant="secondary"
                        size="md"
                        onPress={handleTestWarning}
                    />
                    <CustomButton
                        textContent="❓ Probar Modal Confirmación (Confirm)"
                        variant="purple"
                        size="md"
                        onPress={handleTestConfirm}
                    />
                    <CustomButton
                        textContent="💵 Probar Ícono Personalizado (Pago/QR)"
                        variant="outline"
                        size="md"
                        onPress={handleCustomIconAlert}
                    />
                </View>

                {/* SECCIÓN INPUTS */}
                <TextApp className="text-xs uppercase font-bold text-secondary-300 mb-3 tracking-wider border-l-2 border-accent-500 pl-2">
                    3. Muestra de CustomInput
                </TextApp>

                <CustomInput
                    label="Campo Normal"
                    icon="📧"
                    placeholder="ejemplo@hallobeer.com"
                />
                <CustomInput
                    label="Campo con Error"
                    icon="🪪"
                    placeholder="Número de DNI"
                    value="ABC-123"
                    error="El DNI debe contener solo números."
                />

                {/* SECCIÓN TIPOGRAFÍAS */}
                <TextApp className="text-xs uppercase font-bold text-secondary-300 mb-3 mt-6 tracking-wider border-l-2 border-accent-500 pl-2">
                    4. Muestra Comparativa de Tipografías
                </TextApp>

                <View className="bg-primary-700/80 border border-primary-500/40 rounded-2xl p-4 gap-4 mb-6">
                    <View>
                        <TextApp className="text-xs text-primary-300 font-bold uppercase mb-1">A. Creepster (Branding / Logo)</TextApp>
                        <TextApp className="text-2xl font-display text-accent-500">HALLOBEER CERVECERÍA</TextApp>
                    </View>

                    <View className="border-t border-primary-500/30 pt-3">
                        <TextApp className="text-xs text-primary-300 font-bold uppercase mb-2">B. Fredoka (Títulos de Maqueta)</TextApp>
                        <View className="gap-1.5">
                            <TextApp className="text-xl font-fredoka-bold text-bone-100">Alta de Empleado — Fredoka Bold (700)</TextApp>
                            <TextApp className="text-xl font-fredoka-semibold text-bone-100">Alta de Empleado — Fredoka SemiBold (600)</TextApp>
                            <TextApp className="text-xl font-fredoka-medium text-bone-100">Alta de Empleado — Fredoka Medium (500)</TextApp>
                            <TextApp className="text-xl font-fredoka-regular text-bone-100">Alta de Empleado — Fredoka Regular (400)</TextApp>
                            <TextApp className="text-xl font-fredoka-light text-bone-100">Alta de Empleado — Fredoka Light (300)</TextApp>
                        </View>
                    </View>

                    <View className="border-t border-primary-500/30 pt-3">
                        <TextApp className="text-xs text-primary-300 font-bold uppercase mb-2">C. Nunito (Cuerpo, Formularios y Botones)</TextApp>
                        <View className="gap-1.5">
                            <TextApp className="text-lg font-black text-bone-100">Alta de Empleado — Nunito Black (900)</TextApp>
                            <TextApp className="text-lg font-extrabold text-accent-400">SIGUIENTE PASO — Nunito ExtraBold (800)</TextApp>
                            <TextApp className="text-base font-bold text-bone-100">CORREO ELECTRÓNICO — Nunito Bold (700)</TextApp>
                            <TextApp className="text-sm font-medium text-bone-200">Paso 1 de 3: Datos personales — Nunito SemiBold (600)</TextApp>
                            <TextApp className="text-sm font-body text-bone-300">Texto base de párrafos e inputs — Nunito Regular (400)</TextApp>
                        </View>
                    </View>
                </View>

                {/* SECCIÓN 5: COMPARATIVA DE BOTONES DE ACCESO RÁPIDO */}
                <TextApp className="text-xs uppercase font-bold text-secondary-300 mb-3 mt-6 tracking-wider border-l-2 border-accent-500 pl-2">
                    5. Botones de Acceso Rápido (Prueba de Diseños)
                </TextApp>

                <AccesoRapidoTestSection
                    onSelectPerfil={(perfil) => {
                        showSuccess('Perfil Seleccionado', `Probarás el ingreso como: ${perfil.nombre} (${perfil.email})`);
                    }}
                />

                <ModalComponent />
            </ScrollView>
        </SafeAreaView>
    );
};

// Componente de prueba para los 4 diseños de acceso rápido
function AccesoRapidoTestSection({ onSelectPerfil }) {
    const [disenioSeleccionado, setDisenioSeleccionado] = useState('slider'); // 'slider' | 'netflix' | 'grid' | 'speeddial'
    const [speedDialOpen, setSpeedDialOpen] = useState(false);

    const getIcono = (nombre) => {
        const props = { size: 20, color: "#FBF4E6" };
        switch (nombre) {
            case 'Dueño': return <FontAwesome6 name="dollar-sign" {...props} />;
            case 'Supervisor': return <FontAwesome6 name="id-card" {...props} />;
            case 'Metre': return <FontAwesome6 name="stopwatch" {...props} />;
            case 'Mozo': return <FontAwesome6 name="qrcode" {...props} />;
            case 'Cocinero': return <FontAwesome6 name="utensils" {...props} />;
            case 'Cantinero': return <FontAwesome6 name="beer-mug-empty" {...props} />;
            case 'Cliente': return <FontAwesome6 name="user" {...props} />;
            default: return <FontAwesome6 name="user" {...props} />;
        }
    };

    return (
        <View className="bg-primary-700/80 border border-primary-500/40 rounded-2xl p-4 mb-6">
            <TextApp className="text-xs text-primary-300 font-bold uppercase mb-2">Seleccioná un diseño para previsualizar:</TextApp>

            {/* TABS DE SELECCIÓN DE DISEÑO */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2 mb-4">
                {[
                    { id: 'slider', label: '1. Slider Horizontal' },
                    { id: 'netflix', label: '2. Estilo Netflix' },
                    { id: 'grid', label: '3. Grilla Mini-Cards' },
                    { id: 'speeddial', label: '4. Speed Dial' },
                ].map((tab) => (
                    <TouchableOpacity
                        key={tab.id}
                        onPress={() => {
                            setDisenioSeleccionado(tab.id);
                            setSpeedDialOpen(false);
                        }}
                        className={`px-3 py-2 rounded-xl border ${disenioSeleccionado === tab.id ? 'bg-accent-500/20 border-accent-500' : 'bg-primary-800 border-primary-500/30'}`}
                    >
                        <TextApp className={`text-xs font-bold ${disenioSeleccionado === tab.id ? 'text-accent-400' : 'text-bone-300'}`}>
                            {tab.label}
                        </TextApp>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <View className="border-t border-primary-500/30 pt-4">
                {/* 1. SLIDER HORIZONTAL INFINITO Y CENTRADO (MEJORADO) */}
                {disenioSeleccionado === 'slider' && (
                    <View>
                        <TextApp className="text-xs font-bold text-accent-400 uppercase mb-2">👉 Opción 1: Slider Infinito y Centrado (Snap active)</TextApp>
                        <InfiniteCenteredSlider
                            perfiles={PERFILES_RAPIDOS}
                            getIcono={getIcono}
                            onSelectPerfil={onSelectPerfil}
                        />
                    </View>
                )}

                {/* 2. ESTILO NETFLIX (AVATARES DE PERFIL) */}
                {disenioSeleccionado === 'netflix' && (
                    <View>
                        <TextApp className="text-xs font-bold text-accent-400 uppercase mb-2">🍿 Opción 2: Selector Estilo Netflix</TextApp>
                        <View className="flex-row flex-wrap justify-around gap-y-4 py-2">
                            {PERFILES_RAPIDOS.map((perfil, index) => (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => onSelectPerfil(perfil)}
                                    className="items-center w-20"
                                >
                                    <View className="w-16 h-16 rounded-full bg-secondary-500 border-2 border-accent-400 items-center justify-center shadow-lg mb-1">
                                        {getIcono(perfil.nombre)}
                                    </View>
                                    <TextApp className="text-bone-100 font-bold text-xs text-center uppercase" numberOfLines={1}>{perfil.nombre}</TextApp>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}

                {/* 3. GRILLA DE MINI-CARDS (3x2) */}
                {disenioSeleccionado === 'grid' && (
                    <View>
                        <TextApp className="text-xs font-bold text-accent-400 uppercase mb-2">📊 Opción 3: Grilla de Mini-Cards (3 columnas)</TextApp>
                        <View className="flex-row flex-wrap justify-between gap-y-2 py-1">
                            {PERFILES_RAPIDOS.map((perfil, index) => (
                                <TouchableOpacity
                                    key={index}
                                    onPress={() => onSelectPerfil(perfil)}
                                    className="w-[31%] bg-secondary-700/80 border border-secondary-400/40 rounded-xl py-3 px-1 items-center justify-center gap-1 shadow-sm"
                                >
                                    {getIcono(perfil.nombre)}
                                    <TextApp className="text-bone-100 font-extrabold text-[11px] uppercase text-center">{perfil.nombre}</TextApp>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                )}

                {/* 4. SPEED DIAL / MENÚ FLOTANTE */}
                {disenioSeleccionado === 'speeddial' && (
                    <View className="items-center py-2">
                        <TextApp className="text-xs font-bold text-accent-400 uppercase mb-2">⚡ Opción 4: Speed Dial Flotante</TextApp>
                        <TouchableOpacity
                            onPress={() => setSpeedDialOpen(!speedDialOpen)}
                            className="bg-accent-500 px-6 py-3 rounded-full flex-row items-center gap-2 shadow-lg"
                        >
                            <FontAwesome6 name="bolt" size={16} color="#153805" />
                            <TextApp className="text-primary-900 font-black text-sm uppercase">
                                {speedDialOpen ? 'Cerrar Menú de Roles' : 'Abrir Roles de Prueba'}
                            </TextApp>
                        </TouchableOpacity>

                        {speedDialOpen && (
                            <View className="mt-3 w-full bg-primary-800 border border-primary-500/40 rounded-2xl p-3 gap-2">
                                {PERFILES_RAPIDOS.map((perfil, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        onPress={() => onSelectPerfil(perfil)}
                                        className="flex-row items-center justify-between p-2 rounded-xl bg-primary-700/60 border border-primary-500/20"
                                    >
                                        <View className="flex-row items-center gap-2">
                                            {getIcono(perfil.nombre)}
                                            <TextApp className="text-bone-100 font-bold text-sm uppercase">{perfil.nombre}</TextApp>
                                        </View>
                                        <TextApp className="text-xs text-primary-300 font-mono">{perfil.email}</TextApp>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>
                )}
            </View>
        </View>
    );
}

// Componente de Slider Infinito Centrado con Snapping y Resaltado Activo
function InfiniteCenteredSlider({ perfiles, getIcono, onSelectPerfil }) {
    const flatListRef = useRef(null);
    const CARD_WIDTH = 120;
    const CARD_GAP = 12;
    const ITEM_SIZE = CARD_WIDTH + CARD_GAP;
    const windowWidth = Dimensions.get('window').width - 40;
    const sidePadding = (windowWidth - CARD_WIDTH) / 2;

    const dataLoop = [...perfiles, ...perfiles, ...perfiles];
    const [activeIndex, setActiveIndex] = useState(0);

    const handleScroll = (event) => {
        const contentOffset = event.nativeEvent.contentOffset.x;
        const index = Math.round(contentOffset / ITEM_SIZE);
        const realIdx = Math.abs(index % perfiles.length);
        setActiveIndex(realIdx);

        const totalItems = dataLoop.length;
        if (index <= 1) {
            flatListRef.current?.scrollToOffset({
                offset: (index + perfiles.length) * ITEM_SIZE,
                animated: false,
            });
        } else if (index >= totalItems - 2) {
            flatListRef.current?.scrollToOffset({
                offset: (index - perfiles.length) * ITEM_SIZE,
                animated: false,
            });
        }
    };

    return (
        <View className="-mx-4 py-3 opacity-100 overflow-visible">
            <FlatList
                ref={flatListRef}
                data={dataLoop}
                horizontal
                showsHorizontalScrollIndicator={false}
                snapToInterval={ITEM_SIZE}
                decelerationRate="fast"
                onScroll={handleScroll}
                scrollEventThrottle={16}
                initialScrollIndex={perfiles.length}
                getItemLayout={(_, index) => ({
                    length: ITEM_SIZE,
                    offset: ITEM_SIZE * index,
                    index,
                })}
                style={{ overflow: 'visible' }}
                contentContainerStyle={{
                    paddingHorizontal: sidePadding,
                    paddingVertical: 12,
                    alignItems: 'center',
                }}
                keyExtractor={(_, idx) => idx.toString()}
                renderItem={({ item, index }) => {
                    const realIndex = index % perfiles.length;
                    const isActive = realIndex === activeIndex;

                    return (
                        <TouchableOpacity
                            onPress={() => onSelectPerfil(item)}
                            activeOpacity={0.8}
                            style={{ width: CARD_WIDTH, marginRight: CARD_GAP }}
                            className={`rounded-2xl py-3 px-2 items-center justify-center gap-1.5 ${isActive
                                ? 'bg-secondary-600 border-2 border-accent-400 shadow-xl scale-105 opacity-100'
                                : 'bg-primary-800/90 border border-primary-500/30 opacity-40 scale-90'
                                }`}
                        >
                            <View className={`w-9 h-9 rounded-full items-center justify-center ${isActive ? 'bg-accent-500/30' : 'bg-primary-700/50'}`}>
                                {getIcono(item.nombre)}
                            </View>
                            <TextApp className={`text-xs uppercase text-center ${isActive ? 'text-accent-400 font-black' : 'text-bone-200 font-bold'}`}>
                                {item.nombre}
                            </TextApp>
                        </TouchableOpacity>
                    );
                }}
            />
            <TextApp className="text-[11px] text-accent-400 text-center font-bold mt-2 uppercase tracking-wider">
                ⚡ Rol Centrado (Activo): {perfiles[activeIndex]?.nombre || ''}
            </TextApp>
        </View>
    );
}

export default TestScreen;
