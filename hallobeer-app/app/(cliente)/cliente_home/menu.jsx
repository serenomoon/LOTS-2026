import { View, FlatList, ActivityIndicator, Alert } from 'react-native';
import { useState, useEffect, useCallback, useRef } from 'react';  // 👈 Agregar useRef
import { router } from 'expo-router';
import { obtenerProductos, mesaService } from '@/services';
import {
  ScreenWrapper,
  TextApp,
  ProductReelCard,
  MenuHeader,
  MenuFilters,
  MenuEmptyState,
  CartFloatingButton,
} from '@/components';
import { useCart, useAuth } from '@/hooks';
import * as Haptics from 'expo-haptics';
import { SNAP_INTERVAL } from '@/constants/menuConstants';

export default function MenuScreen() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todos');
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

  const renderItem = useCallback(({ item }) => (
    <ProductReelCard
      item={item}
      onAddToCart={handleAddToCart}
      cantidadEnCarrito={getItemQuantityInCart(item.id)}
    />
  ), [handleAddToCart, cartItems]);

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

      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#2b9e82" />
          <TextApp className="text-white mt-4 font-semibold">Cargando menú...</TextApp>
        </View>
      ) : productosFiltrados.length === 0 ? (
        <MenuEmptyState />
      ) : (
        <FlatList
          ref={flatListRef}                              // 👈 Asignar la ref
          data={productosFiltrados}
          keyExtractor={(item) => item.id?.toString()}
          renderItem={renderItem}
          extraData={cartItems}
          pagingEnabled
          snapToInterval={SNAP_INTERVAL}
          decelerationRate="fast"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingTop: 4,
            paddingBottom: cartItems.length > 0 ? 100 : 4,
          }}
          getItemLayout={(_, index) => ({
            length: SNAP_INTERVAL,
            offset: SNAP_INTERVAL * index,
            index,
          })}
          initialNumToRender={2}
          maxToRenderPerBatch={3}
          windowSize={5}
        />
      )}

      <CartFloatingButton
        cartItems={cartItems}
        total={total}
        onPress={handleIrAlPedido}
      />
    </ScreenWrapper>
  );
}