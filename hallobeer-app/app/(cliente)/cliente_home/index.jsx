import { useState, useEffect } from 'react';
import { View, ScrollView, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { TextApp, CustomButton, HeaderBar, QrScannerModal, useModal } from '@/components';
import { FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useCart } from '@/hooks/useCart';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/lib/supabase';
import { agregarClienteAListaEspera, enviarNotificacion } from '@/services';

export default function ClienteHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [showQrModal, setShowQrModal] = useState(false);
  const [mesaActual, setMesaActual] = useState(null);
  const { mesaId, mesaNumero, updateMesaId, clearMesa } = useCart();

  const { showSuccess, showAlert, modalElement } = useModal();

  useEffect(() => {
    const validarMesaAsignada = async () => {
      if (!mesaId || !user?.id) {
        setMesaActual(null);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('mesas')
          .select('id, numero, estado, cliente_asignado_id')
          .eq('id', mesaId)
          .maybeSingle();

        if (error || !data) {
          await clearMesa();
          setMesaActual(null);
          return;
        }

        const sigueAsignada = data.estado === 'ocupada' && data.cliente_asignado_id === user.id;

        if (!sigueAsignada) {
          await clearMesa();
          setMesaActual(null);
          showAlert('Mesa liberada', 'La mesa fue liberada por el metre y ya no tenés acceso al menú.');
          return;
        }

        setMesaActual(data.numero || mesaNumero || null);
      } catch (error) {
        console.error('Error validando mesa del cliente:', error);
      }
    };

    validarMesaAsignada();
  }, [mesaId, mesaNumero, user?.id]);

  const handleScanQr = async (data) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const dataString = typeof data === 'string' ? data.toLowerCase() : JSON.stringify(data).toLowerCase();

    // Verificamos si es un QR de entrada antes de intentar parsear como JSON
    if (dataString.includes('entrada') || dataString.includes('ingreso') || dataString.includes('bar')) {
      setShowQrModal(false);
      const res = await agregarClienteAListaEspera(user.id, 1);
      if (res.ok) {
          await enviarNotificacion({
              destinatarios: ["metre"],
              titulo: "📋 Nuevo cliente en espera",
              mensaje: `${user.nombre || 'Un cliente'} se ha anotado en la lista de espera.`
          });
          showSuccess(
              '¡Lista de Espera!', 
              'Te has anotado en la lista de espera. El metre te asignará una mesa pronto.'
          );
      } else {
          showAlert('Aviso', res.error || 'No se pudo anotar en la lista de espera.');
      }
      return;
    }

    try {
      const qrData = typeof data === 'string' ? JSON.parse(data) : data;

      if (qrData?.mesaId || qrData?.mesaNumero || qrData?.id) {
        const mesaIdFromQr = qrData.mesaId || qrData.id || null;
        const mesaNumeroFromQr = qrData.mesaNumero || qrData.numero || qrData.mesa || null;
        updateMesaId(mesaIdFromQr, mesaNumeroFromQr);
        setMesaActual(mesaNumeroFromQr || mesaNumero || null);
        showSuccess(
          '¡Mesa Escaneada!',
          `Ingresaste correctamente a la Mesa #${mesaNumeroFromQr || mesaActual || 'asignada'}. Ahora podés hacer tus pedidos.`
        );
        return;
      }
    } catch (error) {
      // fallback para QR simple de número o texto
    }

    if (data.includes('mesa') || data.includes('Mesa') || !isNaN(data)) {
      const numero = data.replace(/\D/g, '') || '4';
      const idFallback = mesaId || data;
      updateMesaId(idFallback, numero);
      setMesaActual(numero);
      showSuccess(
        '¡Mesa Escaneada!',
        `Ingresaste correctamente a la Mesa #${numero}. Ahora podés hacer tus pedidos.`
      );
    } else {
      showAlert('Código QR Registrado', `Escaneaste: ${data}`);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background px-4" edges={['left', 'right']}>
      {/* CABECERA SUPERIOR RESTOBAR */}
      <HeaderBar subtitle="EXPERIENCIA RESTOBAR" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        {/* BANNER BIENVENIDA */}
        <View className="bg-primary-700 border border-primary-500/40 rounded-2xl p-5 mb-5 shadow-lg">
          <View className="flex-row items-center justify-between mb-2">
            <Text className="text-2xl font-bold text-bone-100 font-display flex-1">
              ¡Bienvenido a HalloBeer! 🍺
            </Text>
            {mesaActual ? (
              <View className="bg-accent-500/20 border border-accent-400 px-3 py-1 rounded-full">
                <Text className="text-xs font-bold text-accent-400">Mesa #{mesaActual}</Text>
              </View>
            ) : (
              <View className="bg-primary-800 px-2.5 py-1 rounded-full border border-primary-500/30">
                <Text className="text-xs text-primary-300 font-medium">Sin Mesa</Text>
              </View>
            )}
          </View>
          <TextApp className="text-xs text-primary-300 mb-4 leading-relaxed">
            {mesaActual
              ? `Estás sentado en la Mesa #${mesaActual}. Escaneá el menú digital para armar tu pedido o divertite con los juegos.`
              : 'Escaneá el código QR de tu mesa o el de ingreso al bar para comenzar tu experiencia.'}
          </TextApp>

          {/* BOTÓN PRINCIPAL SCANNER QR */}
          <CustomButton
            icon="📷"
            textContent={mesaActual ? `Escanear otro QR` : 'Escanear QR de Mesa / Bar'}
            variant="primary"
            size="lg"
            containerClassName="w-full shadow-xl"
            onPress={() => setShowQrModal(true)}
          />
        </View>

        {/* SECCIÓN DE ACCIONES RÁPIDAS */}
        <TextApp className="text-lg font-bold text-bone-100 mb-3">Acciones Rápidas</TextApp>

        <View className="flex-row gap-3 mb-3">
          {/* BOTÓN VER MENÚ */}
          <TouchableOpacity
            onPress={() => {
              if (mesaActual) {
                router.push('/(cliente)/cliente_home/menu');
              } else {
                showAlert('Menú Digital', 'Para ver el menú y pedir, primero escaneá el QR de tu mesa.');
              }
            }}
            activeOpacity={0.8}
            className="flex-1 bg-primary-800 border border-primary-500/30 p-4 rounded-2xl shadow-md items-center"
          >
            <View className="w-12 h-12 rounded-full bg-primary-700 justify-center items-center mb-2.5 border border-primary-400/40">
              <Text className="text-2xl">📖</Text>
            </View>
            <TextApp className="font-bold text-bone-100 text-sm mb-1 text-center">Menú Digital</TextApp>
            <TextApp className="text-[10px] text-primary-300 text-center">Comidas y Bebidas</TextApp>
          </TouchableOpacity>

          {/* BOTÓN VER JUEGOS */}
          <TouchableOpacity
            onPress={() => showAlert('Juegos del Bar', 'Próximamente podrás participar por descuentos y consumiciones gratis.')}
            activeOpacity={0.8}
            className="flex-1 bg-primary-800 border border-primary-500/30 p-4 rounded-2xl shadow-md items-center"
          >
            <View className="w-12 h-12 rounded-full bg-primary-700 justify-center items-center mb-2.5 border border-primary-400/40">
              <Text className="text-2xl">🎮</Text>
            </View>
            <TextApp className="font-bold text-bone-100 text-sm mb-1 text-center">Juegos del Bar</TextApp>
            <TextApp className="text-[10px] text-primary-300 text-center">Ganá Descuentos</TextApp>
          </TouchableOpacity>
        </View>

        <View className="flex-row gap-3 mb-5">
          {/* BOTÓN ENCUESTAS */}
          <TouchableOpacity
            onPress={() => showAlert('Encuesta de Satisfacción', 'La encuesta se habilitará una vez consumida tu comanda.')}
            activeOpacity={0.8}
            className="flex-1 bg-primary-800 border border-primary-500/30 p-4 rounded-2xl shadow-md items-center"
          >
            <View className="w-12 h-12 rounded-full bg-primary-700 justify-center items-center mb-2.5 border border-primary-400/40">
              <Text className="text-2xl">📝</Text>
            </View>
            <TextApp className="font-bold text-bone-100 text-sm mb-1 text-center">Encuesta</TextApp>
            <TextApp className="text-[10px] text-primary-300 text-center">Opiná y Calificá</TextApp>
          </TouchableOpacity>

          {/* BOTÓN HISTORIAL DE PEDIDOS */}
          <TouchableOpacity
            onPress={() => router.push('/(cliente)/cliente_home/historial')}
            activeOpacity={0.8}
            className="flex-1 bg-primary-800 border border-primary-500/30 p-4 rounded-2xl shadow-md items-center"
          >
            <View className="w-12 h-12 rounded-full bg-primary-700 justify-center items-center mb-2.5 border border-primary-400/40">
              <Text className="text-2xl">🧾</Text>
            </View>
            <TextApp className="font-bold text-bone-100 text-sm mb-1 text-center">Mis Pedidos</TextApp>
            <TextApp className="text-[10px] text-primary-300 text-center">Historial y estado</TextApp>
          </TouchableOpacity>
        </View>

        <View className="flex-row gap-3 mb-5">
          {/* BOTÓN CHAT DE CONSULTAS */}
          <TouchableOpacity
            onPress={() => showAlert('Consultas de Mesa', 'Próximamente podrás chatear en vivo con el mozo asignado a tu mesa.')}
            activeOpacity={0.8}
            className="flex-1 bg-primary-800 border border-primary-500/30 p-4 rounded-2xl shadow-md items-center"
          >
            <View className="w-12 h-12 rounded-full bg-primary-700 justify-center items-center mb-2.5 border border-primary-400/40">
              <Text className="text-2xl">💬</Text>
            </View>
            <TextApp className="font-bold text-bone-100 text-sm mb-1 text-center">Consultas</TextApp>
            <TextApp className="text-[10px] text-primary-300 text-center">Chat en tiempo real</TextApp>
          </TouchableOpacity>

          {/* ESPACIO VACÍO PARA COMPLETAR LA GRILLA */}
          <View className="flex-1" />
        </View>
      </ScrollView>

      {/* MODAL SCANNER QR */}
      <QrScannerModal
        visible={showQrModal}
        onClose={() => setShowQrModal(false)}
        onScan={handleScanQr}
      />

      {modalElement}
    </SafeAreaView>
  );
}