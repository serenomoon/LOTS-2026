import {
  View,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { useState, useEffect } from 'react';
import { router } from 'expo-router';
import { obtenerProductos, mesaService } from '@/services';
import { ScreenWrapper, TextApp, CustomButton } from '@/components';
import { useCart } from '@/hooks';
import { useAuth } from '@/hooks';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

function ClienteProductoCardItem({ item, onAddToCart, cantidadEnCarrito = 0 }) {
  const imagenes = Array.isArray(item.imagenes) && item.imagenes.length > 0 ? item.imagenes : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);

  const getUri = (img) => {
    if (!img) return null;
    if (typeof img === 'string') return img;
    if (typeof img === 'object' && img.uri) return img.uri;
    return null;
  };

  const handleScroll = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    if (containerWidth > 0) {
      const index = Math.round(offsetX / containerWidth);
      if (index !== activeIndex && index >= 0 && index < imagenes.length) {
        setActiveIndex(index);
      }
    }
  };

  const precioFormatted = parseFloat(item.precio || 0).toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const isBebida = item.tipo === 'bebida';

  return (
    <View className="bg-primary-700/90 rounded-2xl p-4 mb-5 border border-primary-500/40 shadow-xl overflow-hidden">
      {/* Contenedor del Carrusel de Imágenes */}
      <View
        className="relative w-full h-52 rounded-xl overflow-hidden mb-3 bg-primary-800 justify-center items-center"
        onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
      >
        {imagenes.length > 0 ? (
          <ScrollView
            horizontal
            pagingEnabled
            nestedScrollEnabled={true}
            showsHorizontalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            style={{ width: '100%', height: '100%' }}
          >
            {imagenes.map((img, idx) => {
              const imgUri = getUri(img);
              if (!imgUri) return null;
              return (
                <Image
                  key={`client-card-img-${idx}`}
                  source={{ uri: imgUri }}
                  style={{ width: containerWidth || 320, height: '100%' }}
                  className="h-full"
                  resizeMode="cover"
                />
              );
            })}
          </ScrollView>
        ) : (
          <View className="items-center justify-center p-4">
            <FontAwesome6
              name={isBebida ? 'wine-glass-empty' : 'utensils'}
              size={40}
              color="#ab57a8"
            />
            <TextApp className="text-bone-300 text-xs mt-2 font-medium">Sin imagen disponible</TextApp>
          </View>
        )}

        {/* Badge de Categoría / Tipo si existe */}
        {item.tipo && (
          <View
            pointerEvents="none"
            className="absolute top-3 left-3 bg-primary-900/85 px-3 py-1 rounded-full flex-row items-center border border-primary-400/30 z-10"
          >
            <FontAwesome6
              name={isBebida ? 'wine-bottle' : 'utensils'}
              size={11}
              color="#ab57a8"
              style={{ marginRight: 5 }}
            />
            <TextApp className="text-white text-xs font-semibold capitalize">
              {item.tipo}
            </TextApp>
          </View>
        )}

        {/* Badge de Tiempo de Preparación si existe */}
        {item.tiempo_estimado && (
          <View
            pointerEvents="none"
            className="absolute top-3 right-3 bg-primary-900/85 px-3 py-1.5 rounded-full flex-row items-center border border-accent-500/50 shadow-md z-10"
          >
            <FontAwesome6 name="clock" size={12} color="#2b9e82" style={{ marginRight: 5 }} />
            <TextApp className="text-accent-500 text-xs font-bold">
              {item.tiempo_estimado} min
            </TextApp>
          </View>
        )}

        {/* Contador de Fotos */}
        {imagenes.length > 1 && (
          <View
            pointerEvents="none"
            className="absolute bottom-3 left-3 bg-primary-900/80 px-2.5 py-1 rounded-full border border-primary-400/40 z-10"
          >
            <TextApp className="text-white text-[11px] font-semibold">
              📷 {activeIndex + 1} / {imagenes.length}
            </TextApp>
          </View>
        )}

        {/* Indicadores Puntos Carrusel */}
        {imagenes.length > 1 && (
          <View
            pointerEvents="none"
            className="absolute bottom-3 right-3 flex-row items-center bg-primary-900/60 px-2 py-1 rounded-full z-10"
          >
            {imagenes.map((_, idx) => (
              <View
                key={`dot-${idx}`}
                className={`h-2 rounded-full mx-0.5 ${idx === activeIndex ? 'w-4 bg-accent-500' : 'w-2 bg-white/50'
                  }`}
              />
            ))}
          </View>
        )}
      </View>

      {/* Título y Precio */}
      <View className="flex-row justify-between items-start mb-2">
        <TextApp className="text-xl font-bold text-white flex-1 mr-3 leading-6" numberOfLines={2}>
          {item.nombre}
        </TextApp>
        <TextApp className="text-xl font-extrabold text-accent-500">
          ${precioFormatted}
        </TextApp>
      </View>

      {/* Descripción */}
      {item.descripcion ? (
        <TextApp className="text-bone-200 text-sm mb-4 leading-5" numberOfLines={3}>
          {item.descripcion}
        </TextApp>
      ) : null}

      {/* Botón de Acción y Badge del Carrito */}
      <View className="flex-row items-center justify-between mt-1">
        {cantidadEnCarrito > 0 ? (
          <View className="bg-accent-500/20 px-3 py-1.5 rounded-xl border border-accent-500/40 flex-row items-center mr-2">
            <Ionicons name="checkmark-circle" size={16} color="#2b9e82" style={{ marginRight: 4 }} />
            <TextApp className="text-accent-500 text-xs font-bold">
              En pedido: {cantidadEnCarrito}
            </TextApp>
          </View>
        ) : (
          <View />
        )}

        <CustomButton
          textContent={cantidadEnCarrito > 0 ? 'Agregar otro' : 'Agregar al pedido'}
          variant="primary"
          size="md"
          containerClassName="flex-1 ml-auto"
          icon={<Ionicons name="cart-outline" size={18} color="#280C36" />}
          onPress={() => onAddToCart(item)}
        />
      </View>
    </View>
  );
}

export default function MenuScreen() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();
  const {
    addToCart,
    cartItems,
    total,
    clearCart,
    mesaId: savedMesaId,
    mesaNumero: savedMesaNumero,
    updateMesaId,
    clearMesa,
    mesaQrValidada,
  } = useCart();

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

  const onRefresh = async () => {
    setRefreshing(true);
    const data = await obtenerProductos();
    setProducts(data || []);
    setRefreshing(false);
  };

  const getItemQuantityInCart = (itemId) => {
    const found = cartItems.find((ci) => ci.id === itemId);
    return found ? found.cantidad : 0;
  };

  const renderItem = ({ item }) => (
    <ClienteProductoCardItem
      item={item}
      onAddToCart={(product) => {
        try {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        } catch (e) { }
        addToCart(product);
      }}
      cantidadEnCarrito={getItemQuantityInCart(item.id)}
    />
  );

  return (
    <ScreenWrapper className="flex-1  px-4 pt-10">
      {/* Header con información de la mesa */}
      <View className="flex-row justify-between items-center mb-2 mt-4">
        <TextApp className="text-3xl font-extrabold text-accent-500">Menú</TextApp>
        {savedMesaNumero && (
          <View className="bg-secondary-500/20 px-4 py-2 rounded-full border border-secondary-500/40">
            <TextApp className="text-secondary-500 font-bold">
              Mesa {savedMesaNumero}
            </TextApp>
          </View>
        )}
      </View>

      {savedMesaNumero && (
        <TextApp className="text-bone-300 text-xs mb-4">
          📱 Revisa la lista de platos y bebidas disponibles para pedir
        </TextApp>
      )}

      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#2b9e82" />
          <TextApp className="text-white mt-4 font-semibold">Cargando menú...</TextApp>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 110 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#2b9e82"
              colors={['#2b9e82']}
            />
          }
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-16 px-6 bg-primary-700/50 rounded-2xl border border-dashed border-primary-400 mt-4">
              <FontAwesome6 name="utensils" size={50} color="#ab57a8" style={{ marginBottom: 16 }} />
              <TextApp className="text-white text-lg font-bold text-center mb-2">
                No hay productos disponibles
              </TextApp>
              <TextApp className="text-bone-300 text-sm text-center">
                Desliza hacia abajo para actualizar la lista.
              </TextApp>
            </View>
          }
        />
      )}

      {cartItems.length > 0 && (
        <View className="absolute bottom-5 left-4 right-4">
          <TouchableOpacity
            activeOpacity={0.9}
            className="bg-accent-500 p-4 rounded-2xl flex-row justify-between items-center shadow-xl border border-accent-400"
            onPress={() => {
              try {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              } catch (e) { }
              router.push({
                pathname: '/(cliente)/cliente_home/pedidos',
                params: { savedMesaId, savedMesaNumero, clienteId: user?.id },
              });
            }}
          >
            <View className="flex-row items-center">
              <View className="bg-primary-900/20 p-2 rounded-xl mr-2">
                <Ionicons name="cart" size={22} color="#280C36" />
              </View>
              <TextApp className="text-primary-900 font-extrabold text-lg">
                Ver Pedido ({cartItems.reduce((acc, i) => acc + i.cantidad, 0)})
              </TextApp>
            </View>
            <TextApp className="text-primary-900 font-black text-xl">
              ${total.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </TextApp>
          </TouchableOpacity>
        </View>
      )}
    </ScreenWrapper>
  );
}