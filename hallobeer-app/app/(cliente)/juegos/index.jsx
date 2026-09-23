import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { useRouter, useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenWrapper, HeaderBar, useModal } from '@/components';
import TresEnRaya from '@/components/juegos/TresEnRaya';
import MemoryGame from '@/components/juegos/Memory';
import CazadorFantasmas from '@/components/juegos/CazadorFantasmas';
import { useAuth } from '@/hooks';
import { obtenerPedidoActualCliente, registrarResultadoJuego } from '@/services';

const COLORS = {
  primary: {
    500: '#9A46CB',
    600: '#6B2390',
    700: '#551B73',
    800: '#3E1454',
    900: '#280C36',
  },
  bone: {
    100: '#FBF4E6',
    200: '#F5E7CE',
    300: '#EAD6AE',
  },
  accent: {
    400: '#A9E85E',
    500: '#8FD943',
  },
  secondary: {
    500: '#1FA372',
  },
  halloween: '#FF6B35',
  violet: '#805ad5',
  surface: '#2d3748',
};

const JUEGO_A_RPC = {
  cazador: 'cazador',
  tresenraya: 'tresenraya',
  memory: 'memory',
};

const NOMBRE_JUEGO_LINDO = {
  cazador: 'Cazador de Fantasmas',
  tresenraya: 'Tres en Raya',
  memory: 'Juego de Memoria',
};

export default function JuegosScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { showSuccess, showAlert, ModalComponent } = useModal();

  const [juegoSeleccionado, setJuegoSeleccionado] = useState(null);
  const [pedidoActual, setPedidoActual] = useState(null);
  const [cargandoPedido, setCargandoPedido] = useState(true);
  const [registrandoResultado, setRegistrandoResultado] = useState(false);

  const esAnonimo = user?.rol === 'cliente_anonimo';

  const cargarPedido = useCallback(async () => {
    if (!user?.id) {
      setPedidoActual(null);
      setCargandoPedido(false);
      return;
    }

    setCargandoPedido(true);
    const { pedido } = await obtenerPedidoActualCliente({ userId: user.id });
    setPedidoActual(pedido || null);
    setCargandoPedido(false);
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      cargarPedido();
    }, [cargarPedido])
  );

  const ESTADOS_PERMITEN_JUEGO = ['pendiente', 'confirmado', 'en_preparacion', 'listo', 'entregado'];
  const esCuentaPedida = pedidoActual && ['recibido', 'pago_solicitado', 'pagado'].includes(pedidoActual.estado);
  const pedidoEnPreparacion = pedidoActual && ESTADOS_PERMITEN_JUEGO.includes(pedidoActual.estado);
  const yaJugo = !!pedidoActual?.descuento_jugado_at;
  const ganoDescuento = !!pedidoActual?.descuento_ganado && (pedidoActual?.descuento_porcentaje ?? 0) > 0;
  const descuentoOtorgado = pedidoActual?.descuento_porcentaje ?? 0;
  const juegoOtorgado = pedidoActual?.descuento_juego ?? null;

  const handleAbrirJuego = (juegoId) => {
    if (esCuentaPedida) {
      if (!yaJugo) {
        showAlert(
          '😴 ¡Se te durmió el descuento!',
          'Pediste la cuenta de tu pedido sin haber jugado. Ya no podés acceder a los juegos para este pedido.'
        );
      } else {
        showAlert(
          'Cuenta pedida 💳',
          'Pediste la cuenta de tu pedido. Los juegos ya no están disponibles.'
        );
      }
      return;
    }

    if (!pedidoEnPreparacion && !esAnonimo) {
      showAlert(
        'Sin pedido activo',
        'Necesitás tener un pedido en preparación o entregado para poder jugar por descuento.'
      );
      return;
    }

    setJuegoSeleccionado(juegoId);
  };

  // =========================================================
  // Handler central: cuando un juego reporta resultado
  // =========================================================
  const handleResultadoJuego = async (juegoId, data) => {
    const gano = data?.ganador === 'cliente' || data?.ganador === 'empate';
    const porcentaje = gano ? (data?.descuento ?? 0) : 0;

    // Modo Anónimo: juega por diversión sin opción a descuento
    if (esAnonimo) {
      if (gano) {
        showSuccess(
          '🎉 ¡Excelente partida!',
          '¡Ganaste! Recordá que estás en modo anónimo, por lo que jugás por diversión. Registrate para acceder a descuentos en tus pedidos.'
        );
      } else {
        showAlert(
          '😅 ¡Casi!',
          'Seguí intentando. Recordá que en modo anónimo jugás por diversión sin opción a descuentos.'
        );
      }
      return;
    }

    if (!pedidoActual?.id) {
      showAlert('Sin pedido activo', 'No encontramos un pedido en curso.');
      return;
    }

    if (esCuentaPedida) {
      showAlert(
        '😴 ¡Se te durmió el descuento!',
        'Pediste la cuenta de tu pedido, así que esta partida no se registrará para descuento.'
      );
      return;
    }

    // Si no hay chance disponible
    if (!pedidoEnPreparacion) {
      showAlert(
        'Pedido fuera de tiempo',
        'Tu pedido ya no permite registrar esta partida para descuento.'
      );
      return;
    }

    // Modo diversión: ya jugó antes
    if (yaJugo) {
      if (gano) {
        showSuccess(
          '🎉 ¡Ganaste!',
          'Pero ya usaste tu oportunidad de descuento en este pedido. ¡Seguí jugando por diversión!'
        );
      } else {
        showAlert(
          '😅 ¡Casi!',
          'Seguí intentando. Recordá que ya usaste tu oportunidad de descuento en este pedido.'
        );
      }
      return;
    }

    // Chance disponible: registrar en Supabase
    setRegistrandoResultado(true);
    const res = await registrarResultadoJuego({
      pedidoId: pedidoActual.id,
      juego: JUEGO_A_RPC[juegoId],
      gano,
      porcentaje,
      isAnon: esAnonimo,
    });
    setRegistrandoResultado(false);

    if (!res?.ok) {
      showAlert('No se pudo registrar', res?.error || 'Intentá de nuevo en unos segundos.');
      cargarPedido();
      return;
    }

    // Actualizar estado local
    setPedidoActual((prev) => prev ? {
      ...prev,
      descuento_porcentaje: res.descuento_porcentaje ?? 0,
      descuento_juego: res.descuento_juego ?? null,
      descuento_ganado: !!res.gano,
      descuento_jugado_at: new Date().toISOString(),
    } : prev);

    // Modal según resultado
    if (res.gano && res.descuento_porcentaje > 0) {
      showSuccess(
        `🎉 ¡Ganaste ${res.descuento_porcentaje}% de descuento!`,
        `Se aplicó al pedido. Podés seguir jugando por diversión.`
      );
    } else {
      showAlert(
        '😅 ¡Casi!',
        'No sumaste descuento esta vez, pero ya usaste tu oportunidad en este pedido. Podés seguir jugando por diversión.'
      );
    }

    cargarPedido();
  };

  // =========================================================
  // Banner de estado
  // =========================================================
  const renderBannerChance = () => {
    if (esAnonimo) {
      return (
        <View className="bg-primary-800 border border-primary-500/40 rounded-2xl p-4 mb-4">
          <Text className="text-halloween font-bold text-center text-sm mb-1">
            👻 Modo Anónimo
          </Text>
          <Text className="text-bone-100 text-center text-xs">
            Podés jugar a todos los juegos por diversión, pero los descuentos en los pedidos son exclusivos para clientes registrados.
          </Text>
        </View>
      );
    }

    if (cargandoPedido) return null;

    if (!pedidoActual) {
      return (
        <View className="bg-primary-800 border border-primary-500/40 rounded-2xl p-4 mb-4">
          <Text className="text-bone-100 font-bold text-center text-sm">
            No hay un pedido activo. Hacé un pedido para poder jugar por descuento.
          </Text>
        </View>
      );
    }

    if (esCuentaPedida) {
      if (!yaJugo) {
        return (
          <View className="bg-primary-800 border-2 border-halloween rounded-2xl p-4 mb-4">
            <Text className="text-halloween font-black text-center text-base mb-1">
              😴 ¡Se te durmió el descuento!
            </Text>
            <Text className="text-bone-100 text-center text-xs">
              Pediste la cuenta de tu pedido sin haber jugado. Ya no podés acceder a los juegos para este pedido.
            </Text>
          </View>
        );
      }
      return (
        <View className="bg-primary-800 border border-primary-500/40 rounded-2xl p-4 mb-4">
          <Text className="text-bone-100 font-bold text-center text-sm">
            Pediste la cuenta de tu pedido. Los juegos ya no están disponibles.
          </Text>
        </View>
      );
    }

    if (!pedidoEnPreparacion) {
      return (
        <View className="bg-primary-800 border border-primary-500/40 rounded-2xl p-4 mb-4">
          <Text className="text-bone-100 font-bold text-center text-sm">
            Los juegos con descuento están disponibles cuando tenés un pedido activo.
          </Text>
        </View>
      );
    }

    if (yaJugo) {
      if (ganoDescuento) {
        return (
          <View className="bg-primary-700 border-2 border-accent-500 rounded-2xl p-4 mb-4">
            <Text className="text-accent-400 font-black text-center text-base mb-1">
              🎉 Ganaste {descuentoOtorgado}% de descuento
            </Text>
            <Text className="text-bone-200 text-xs text-center">
              {juegoOtorgado ? `Juego: ${NOMBRE_JUEGO_LINDO[juegoOtorgado]}` : ''} · Podés seguir jugando por diversión.
            </Text>
          </View>
        );
      }
      return (
        <View className="bg-primary-800 border border-primary-500/40 rounded-2xl p-4 mb-4">
          <Text className="text-bone-100 font-bold text-center text-sm">
            Ya usaste tu oportunidad de descuento. Podés seguir jugando por diversión.
          </Text>
        </View>
      );
    }

    return (
      <View className="bg-primary-700 border-2 border-halloween rounded-2xl p-4 mb-4">
        <Text className="text-halloween font-black text-center text-base mb-1">
          🎯 Tenés 1 oportunidad de descuento
        </Text>
        <Text className="text-bone-200 text-xs text-center">
          Elegí un juego. Si ganás, se aplica el descuento al pedido. Solo hay una chance.
        </Text>
      </View>
    );
  };

  const handleResultado = (juegoId) => (data) => {
    console.log(`🎮 Resultado de ${juegoId}:`, data);
    handleResultadoJuego(juegoId, data);
  };

  const handleVolverAlMenu = () => {
    setJuegoSeleccionado(null);
    cargarPedido();
  };

  // Modo diversión si ya jugó o si es cliente anónimo (pasado a los juegos)
  const modoDiversion = yaJugo || esAnonimo;

  // =========================================================
  // Render juego activo
  // =========================================================
  if (juegoSeleccionado === 'cazador') {
    return (
      <ScreenWrapper style={{ flex: 1, backgroundColor: COLORS.primary[600] }}>
        <TouchableOpacity
          onPress={handleVolverAlMenu}
          style={{ padding: 20, paddingTop: 40 }}
        >
          <Text style={{ color: COLORS.bone[100], fontSize: 18, fontWeight: '700' }}>
            ← Volver
          </Text>
        </TouchableOpacity>

        <CazadorFantasmas
          onResultado={handleResultado('cazador')}
          onVolverAlMenu={handleVolverAlMenu}
          modoDiversion={modoDiversion}
        />
        <ModalComponent />
      </ScreenWrapper>
    );
  }

  if (juegoSeleccionado === 'tresenraya') {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.primary[600] }}>
        <TouchableOpacity
          onPress={handleVolverAlMenu}
          style={{ padding: 20, paddingTop: 40 }}
        >
          <Text style={{ color: COLORS.bone[100], fontSize: 18, fontWeight: '700' }}>
            ← Volver
          </Text>
        </TouchableOpacity>

        <TresEnRaya
          onResultado={handleResultado('tresenraya')}
          onVolverAlMenu={handleVolverAlMenu}
          modoDiversion={modoDiversion}
        />
        <ModalComponent />
      </View>
    );
  }

  if (juegoSeleccionado === 'memory') {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.primary[600] }}>
        <TouchableOpacity
          onPress={handleVolverAlMenu}
          style={{ padding: 20, paddingTop: 40 }}
        >
          <Text style={{ color: COLORS.bone[100], fontSize: 18, fontWeight: '700' }}>
            ← Volver
          </Text>
        </TouchableOpacity>

        <MemoryGame
          onResultado={handleResultado('memory')}
          onVolverAlMenu={handleVolverAlMenu}
          modoDiversion={modoDiversion}
        />
        <ModalComponent />
      </View>
    );
  }

  // =========================================================
  // Menú principal
  // =========================================================
  return (
    <SafeAreaView className="flex-1 bg-background px-4" edges={['left', 'right']}>
      <HeaderBar subtitle="JUEGOS Y DESCUENTOS" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 30 }}
        style={{ flex: 1 }}
      >
        <View
          style={{ marginBottom: 16, marginTop: 4 }}
          className="bg-primary-700 border border-primary-500/40 rounded-2xl p-5 mb-3 shadow-lg"
        >
          <Text
            style={{
              fontSize: 21,
              fontWeight: '900',
              color: COLORS.bone[100],
              fontFamily: 'Nunito',
              textShadowColor: 'rgba(0,0,0,0.3)',
              textShadowOffset: { width: 0, height: 2 },
              textShadowRadius: 4,
            }}
            className="text-center"
          >
            ¡Jugá y descontá!
          </Text>
          <Text
            style={{
              color: COLORS.bone[300],
              fontSize: 14,
              fontFamily: 'Nunito',
              fontWeight: '600',
              marginTop: 2,
            }}
            className="text-center"
          >
            Tenés 1 oportunidad por pedido 🎃
          </Text>
        </View>

        {cargandoPedido ? (
          <View className="items-center py-4 mb-4">
            <ActivityIndicator color={COLORS.accent[500]} />
          </View>
        ) : (
          renderBannerChance()
        )}

        <View style={{ flex: 1, gap: 14 }}>
          <TouchableOpacity
            onPress={() => handleAbrirJuego('cazador')}
            style={{
              backgroundColor: COLORS.surface,
              padding: 20,
              borderRadius: 16,
              flex: 1,
              minHeight: 100,
              borderLeftWidth: 5,
              borderLeftColor: COLORS.halloween,
              shadowColor: '#000',
              shadowOpacity: 0.15,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              justifyContent: 'center',
            }}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: COLORS.primary[700],
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 16,
                  borderWidth: 2,
                  borderColor: COLORS.primary[400],
                }}
              >
                <Text style={{ fontSize: 30 }}>👻</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 20,
                    color: COLORS.bone[100],
                    fontWeight: '800',
                    fontFamily: 'Nunito',
                  }}
                >
                  Cazador de Fantasmas
                </Text>
                <Text
                  style={{
                    color: COLORS.bone[300],
                    fontSize: 14,
                    fontFamily: 'Nunito',
                    fontWeight: '600',
                  }}
                >
                  Atrapa fantasmas y gana hasta 25% 👻
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: COLORS.halloween,
                  paddingHorizontal: 12,
                  paddingVertical: 4,
                  borderRadius: 20,
                }}
              >
                <Text
                  style={{
                    color: COLORS.bone[100],
                    fontSize: 10,
                    fontWeight: '800',
                    fontFamily: 'Nunito',
                  }}
                >
                  NUEVO
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleAbrirJuego('tresenraya')}
            style={{
              backgroundColor: COLORS.surface,
              padding: 20,
              borderRadius: 16,
              flex: 1,
              minHeight: 100,
              borderLeftWidth: 5,
              borderLeftColor: COLORS.secondary[500],
              shadowColor: '#000',
              shadowOpacity: 0.15,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              justifyContent: 'center',
            }}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: COLORS.primary[700],
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 16,
                  borderWidth: 2,
                  borderColor: COLORS.primary[400],
                }}
              >
                <Text style={{ fontSize: 30 }}>❌</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 20,
                    color: COLORS.bone[100],
                    fontWeight: '800',
                    fontFamily: 'Nunito',
                  }}
                >
                  Tres en Raya
                </Text>
                <Text
                  style={{
                    color: COLORS.bone[300],
                    fontSize: 14,
                    fontFamily: 'Nunito',
                    fontWeight: '600',
                  }}
                >
                  Ganá o empatá y obtené hasta 15% 🎯
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => handleAbrirJuego('memory')}
            style={{
              backgroundColor: COLORS.surface,
              padding: 20,
              borderRadius: 16,
              flex: 1,
              minHeight: 100,
              borderLeftWidth: 5,
              borderLeftColor: COLORS.violet,
              shadowColor: '#000',
              shadowOpacity: 0.15,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 4 },
              justifyContent: 'center',
            }}
            activeOpacity={0.8}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  backgroundColor: COLORS.primary[700],
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginRight: 16,
                  borderWidth: 2,
                  borderColor: COLORS.primary[400],
                }}
              >
                <Text style={{ fontSize: 30 }}>🧠</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontSize: 20,
                    color: COLORS.bone[100],
                    fontWeight: '800',
                    fontFamily: 'Nunito',
                  }}
                >
                  Juego de Memoria
                </Text>
                <Text
                  style={{
                    color: COLORS.bone[300],
                    fontSize: 14,
                    fontFamily: 'Nunito',
                    fontWeight: '600',
                  }}
                >
                  Encontrá los pares y ganá hasta 25% 🧩
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View
          style={{
            marginTop: 20,
            paddingVertical: 16,
            borderTopWidth: 1,
            borderTopColor: COLORS.primary[700],
            alignItems: 'center',
          }}
        >
          <Text
            style={{
              color: COLORS.primary[300],
              fontSize: 12,
              fontFamily: 'Nunito',
              fontWeight: '600',
            }}
          >
            🎃 HalloBeer · Juegos temáticos
          </Text>
        </View>
      </ScrollView>

      <ModalComponent />
    </SafeAreaView>
  );
}