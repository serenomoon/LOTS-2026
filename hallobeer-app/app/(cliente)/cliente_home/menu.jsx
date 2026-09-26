import { View, FlatList, ActivityIndicator, Alert, Animated, TouchableOpacity } from 'react-native';
import { useState, useEffect, useCallback, useRef } from 'react';  // 👈 Agregar useRef
import { router } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { obtenerProductos, mesaService } from '@/services';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { TextApp } from '@/components/ui/text';
import {
  ProductReelCard,
  MenuHeader,
  MenuFilters,
  MenuEmptyState,
  CartFloatingButton,
} from '@/components/menu';
import { useCart, useAuth } from '@/hooks';
import * as Haptics from 'expo-haptics';
import { SNAP_INTERVAL } from '@/constants/menuConstants';

export default function MenuScreen() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todos');
  const [showHint, setShowHint] = useState(true);
  const hintOpacity = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef(null);  // 👈 Ref del FlatList
  const { user } = useAuth();
  const {
    addToCart,
    cartItems,
    total,
    mesaId: savedMesaId,
    mesaNumero: savedMesaNumero,
    updateMesaId,
    clearMesa,
    mesaQrValidada,
  } = useCart();

  const productosFiltrados = products.filter((p) => {
    if (filtro === 'todos') return true;
    return p.tipo === filtro;
  });

  // Animación efímera de la leyenda flotante (aparece 3.5s y desaparece sola)
  useEffect(() => {
    if (!loading && products.length > 0 && showHint) {
      Animated.sequence([
        Animated.timing(hintOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.delay(3500),
        Animated.timing(hintOpacity, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start(() => setShowHint(false));
    }
  }, [loading, products.length]);

  useEffect(() => {
    if (flatListRef.current && productosFiltrados.length > 0) {
      flatListRef.current.scrollToOffset({ offset: 0, animated: false });
    }
  }, [filtro]);

  useEffect(() => {
    const validarMesa = async () => {
      if (!user?.id) return;

      try {
        if (!mesaQrValidada) {
          router.replace('/(cliente)/cliente_home');
          return;
        }

        const { ok, data: mesaAsignada } = await mesaService.obtenerMesaOcupada(user.id);

        if (!ok || !mesaAsignada) {
          await clearMesa();
          Alert.alert(
            'Mesa liberada',
            'La mesa fue liberada por el metre y se bloqueó tu acceso al menú.'
          );
          router.replace('/(cliente)/cliente_home');
          return;
        }

        if (savedMesaId !== mesaAsignada.id || savedMesaNumero !== mesaAsignada.numero) {
          await updateMesaId(mesaAsignada.id, mesaAsignada.numero);
        }
      } catch (error) {
        console.error('Error validando mesa en menú:', error);
      }
    };

    validarMesa();
    fetchProducts();
  }, [user?.id]);

  const fetchProducts = async () => {
    setLoading(true);
    const data = await obtenerProductos();
    setProducts(data || []);
    setLoading(false);
  };


  const getItemQuantityInCart = (itemId) => {
    const found = cartItems.find((ci) => ci.id === itemId);
    return found ? found.cantidad : 0;
  };

  const handleAddToCart = useCallback((product) => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch (e) { }
    addToCart(product);
  }, [addToCart]);

  const [containerHeight, setContainerHeight] = useState(0);

  const cardHeightCalculated = containerHeight > 0 ? containerHeight - 12 : undefined;
  const snapIntervalCalculated = containerHeight > 0 ? containerHeight : SNAP_INTERVAL;

  const renderItem = useCallback(({ item }) => (
    <ProductReelCard
      item={item}
      onAddToCart={handleAddToCart}
      cantidadEnCarrito={getItemQuantityInCart(item.id)}
      hasCart={cartItems.length > 0}
      cardHeight={cardHeightCalculated}
    />
  ), [handleAddToCart, cartItems, cardHeightCalculated]);

  const handleIrAlPedido = () => {
    router.push({
      pathname: '/(cliente)/cliente_home/pedidos',
      params: { savedMesaId, savedMesaNumero, clienteId: user?.id },
    });
  };

  return (
    <ScreenWrapper className="flex-1" edges={['left', 'right']}>
      <MenuHeader
        mesaNumero={savedMesaNumero}
        cartItems={cartItems}
        total={total}
      />

      <MenuFilters filtro={filtro} onChangeFiltro={setFiltro} />

      {/* LEYENDA EFÍMERA ONBOARDING CENTRADA CON FONDO OSCURIDAD */}
      {showHint && !loading && (
        <Animated.View
          style={{ opacity: hintOpacity }}
          className="absolute inset-0 z-50 bg-black/80 justify-center items-center px-6"
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setShowHint(false)}
            className="bg-primary-900 border-2 border-accent-500/80 rounded-3xl p-7 items-center shadow-2xl w-full max-w-sm"
          >
            <View className="w-20 h-20 rounded-full bg-accent-500/20 border-2 border-accent-500 items-center justify-center mb-5">
              <FontAwesome6 name="lightbulb" size={34} color="#8FD943" />
            </View>

            <TextApp className="text-2xl font-black text-bone-100 mb-3 text-center">
              ¡Explorá el Menú!
            </TextApp>

            <TextApp className="text-center text-bone-200 text-base leading-relaxed mb-6">
              Tocá cualquier producto para abrir su detalle completo y realizar tu pedido.
            </TextApp>

            <View className="bg-accent-500 px-8 py-3 rounded-full shadow-xl">
              <TextApp className="text-primary-900 font-black text-base">
                Entendido
              </TextApp>
            </View>
          </TouchableOpacity>
        </Animated.View>
      )}

      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#2b9e82" />
          <TextApp className="text-white mt-4 font-semibold">Cargando menú...</TextApp>
        </View>
      ) : productosFiltrados.length === 0 ? (
        <MenuEmptyState />
      ) : (
        <View className="flex-1" onLayout={(e) => setContainerHeight(e.nativeEvent.layout.height)}>
          <FlatList
            ref={flatListRef}
            data={productosFiltrados}
            keyExtractor={(item) => item.id?.toString()}
            renderItem={renderItem}
            extraData={[cartItems, cardHeightCalculated]}
            pagingEnabled
            snapToInterval={snapIntervalCalculated}
            decelerationRate="fast"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: 4,
              paddingBottom: cartItems.length > 0 ? 100 : 4,
            }}
            getItemLayout={(_, index) => ({
              length: snapIntervalCalculated,
              offset: snapIntervalCalculated * index,
              index,
            })}
            initialNumToRender={2}
            maxToRenderPerBatch={3}
            windowSize={5}
          />
        </View>
      )}

      <CartFloatingButton
        cartItems={cartItems}
        total={total}
        onPress={handleIrAlPedido}
      />
    </ScreenWrapper>
  );
}