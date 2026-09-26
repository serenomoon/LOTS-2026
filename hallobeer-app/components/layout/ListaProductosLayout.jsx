import { useState, useEffect, useCallback, useRef } from 'react';
import { ScreenWrapper } from '../ui/ScreenWrapper';
import {
  View,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Image } from 'expo-image';
import { FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { CustomButton } from '../ui/CustomButton';
import { TextApp } from '../ui/text';
import { BackButton } from '../ui/BackButton';
import { HeaderBar } from '../layout/HeaderBar';
import { ModalDetalleProducto } from '../modals/ModalDetalleProducto';
import { useModal } from '../modals/modal';
import { obtenerProductosPorTipo, cambiarEstadoProducto } from '@/services';
import {
  CARD_HEIGHT,
  CARD_GAP,
  SNAP_INTERVAL,
  SCREEN_WIDTH_CONST,
} from '@/constants/menuConstants';

function ProductoCardItem({ item, isUpdating, onToggleEstado, singularNombre, isBebida, cardHeight }) {
  const imagenes = Array.isArray(item.imagenes) && item.imagenes.length > 0 ? item.imagenes : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const [showModalDetalle, setShowModalDetalle] = useState(false);
  const imagesScrollRef = useRef(null);

  const handleOpenDetalle = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch (e) { }
    setShowModalDetalle(true);
  };

  const getUri = (img) => {
    if (!img) return null;
    if (typeof img === 'string') return img;
    if (typeof img === 'object' && img.uri) return img.uri;
    return null;
  };

  const esActivo = item.estado !== false;

  const handleScrollImg = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    if (containerWidth > 0) {
      const index = Math.round(offsetX / containerWidth);
      if (index !== activeIndex && index >= 0 && index < imagenes.length) {
        setActiveIndex(index);
      }
    }
  };

  const irAFoto = (idx) => {
    setActiveIndex(idx);
    imagesScrollRef.current?.scrollTo({
      x: idx * containerWidth,
      animated: true,
    });
  };

  const precioFormatted = parseFloat(item.precio || 0).toLocaleString('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return (
    <View style={{ height: cardHeight || CARD_HEIGHT, marginBottom: CARD_GAP }} className="px-3">
      <View className="relative w-full h-full rounded-3xl overflow-hidden bg-primary-900 shadow-2xl">
        {/* Imagen / Carousel */}
        <View
          className="absolute inset-0"
          onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}
        >
          {imagenes.length > 0 ? (
            <ScrollView
              ref={imagesScrollRef}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={handleScrollImg}
              scrollEventThrottle={16}
              nestedScrollEnabled={true}
            >
              {imagenes.map((img, idx) => {
                const imgUri = getUri(img);
                if (!imgUri) return null;
                return (
                  <TouchableOpacity
                    key={`img-${item.id}-${idx}`}
                    activeOpacity={0.95}
                    onPress={handleOpenDetalle}
                    style={{ width: containerWidth || SCREEN_WIDTH_CONST, height: '100%' }}
                  >
                    <Image
                      source={{ uri: imgUri }}
                      style={{ width: '100%', height: '100%' }}
                      contentFit="cover"
                      cachePolicy="disk"
                      transition={0}
                      recyclingKey={`${item.id}-${idx}`}
                      className={!esActivo ? 'opacity-70' : ''}
                    />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          ) : (
            <TouchableOpacity
              activeOpacity={0.95}
              onPress={handleOpenDetalle}
              className="flex-1 items-center justify-center bg-primary-800"
            >
              <FontAwesome6
                name={isBebida ? 'wine-glass-empty' : 'utensils'}
                size={80}
                color="#ab57a8"
              />
              <TextApp className="text-bone-300 text-base mt-4 font-semibold">Sin imagen disponible</TextApp>
            </TouchableOpacity>
          )}

          {/* Sombra sutil general */}
          <View className="absolute inset-0 bg-black/10" pointerEvents="none" />
        </View>

        {/* HEADER SUPERIOR: Estado (Activo/Inactivo), Tiempo Estimado y Paginador */}
        <View className="absolute top-4 left-4 right-4 flex-row justify-between items-center z-20">
          <View className="flex-row items-center gap-2">
            {/* Badge Estado */}
            <View
              className={`px-3.5 py-1.5 rounded-full flex-row items-center shadow-md border ${
                esActivo
                  ? 'bg-accent-500 border-accent-400'
                  : 'bg-error border-red-400'
              }`}
            >
              <FontAwesome6
                name={esActivo ? 'circle-check' : 'circle-xmark'}
                size={13}
                color={esActivo ? '#280C36' : '#ffffff'}
                style={{ marginRight: 6 }}
              />
              <TextApp
                className={`text-sm font-bold ${
                  esActivo ? 'text-primary-900' : 'text-white'
                }`}
              >
                {esActivo ? 'Activo' : 'Inactivo'}
              </TextApp>
            </View>

            {item.tiempo_estimado && (
              <View className="bg-primary-900/90 px-3.5 py-1.5 rounded-full border border-white/20 flex-row items-center">
                <FontAwesome6 name="clock" size={13} color="#8FD943" />
                <TextApp className="text-white text-sm font-black ml-1.5">
                  {item.tiempo_estimado} min
                </TextApp>
              </View>
            )}
          </View>

          {imagenes.length > 1 && (
            <View className="bg-black/70 px-3.5 py-1.5 rounded-full border border-white/20 flex-row items-center">
              <FontAwesome6 name="camera" size={13} color="#ffffff" style={{ marginRight: 6 }} />
              <TextApp className="text-white text-sm font-bold">
                {activeIndex + 1} / {imagenes.length}
              </TextApp>
            </View>
          )}
        </View>

        {/* Puntos de paginación debajo del header */}
        {imagenes.length > 1 && (
          <View className="absolute top-14 left-0 right-0 flex-row justify-center items-center z-20 mt-1">
            {imagenes.map((_, idx) => (
              <TouchableOpacity
                key={`dot-${idx}`}
                onPress={() => irAFoto(idx)}
                className={`h-1.5 rounded-full mx-1 ${
                  idx === activeIndex ? 'w-5 bg-accent-500' : 'w-1.5 bg-white/60'
                }`}
              />
            ))}
          </View>
        )}

        {/* CONTENIDO INFERIOR TRANSPARENTE CON LECTURA NÍTIDA */}
        <View className="absolute bottom-0 left-0 right-0 p-5 pb-4 z-10 bg-black/35">
          <TouchableOpacity onPress={handleOpenDetalle} activeOpacity={0.85}>
            <TextApp
              className="text-3xl font-black text-white mb-1 leading-9"
              style={{
                textShadowColor: 'rgba(0, 0, 0, 0.9)',
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 4,
              }}
            >
              {item.nombre}
            </TextApp>

            {item.descripcion ? (
              <TextApp
                className="text-bone-200 text-sm font-normal mb-2"
                numberOfLines={1}
                style={{
                  textShadowColor: 'rgba(0, 0, 0, 0.9)',
                  textShadowOffset: { width: 0, height: 1 },
                  textShadowRadius: 3,
                }}
              >
                {item.descripcion}
              </TextApp>
            ) : null}
          </TouchableOpacity>

          {/* Fila de Precio y Acción Staff */}
          <View className="flex-row items-center justify-between pt-1 gap-3">
            <View className="flex-1 shrink">
              <TextApp className="text-[24px] font-black text-accent-500" numberOfLines={1} adjustsFontSizeToFit>
                ${precioFormatted}
              </TextApp>
            </View>

            <View className="shrink-0">
              {esActivo ? (
                <CustomButton
                  textContent={`Desactivar`}
                  variant="danger"
                  size="md"
                  loading={isUpdating}
                  disabled={isUpdating}
                  icon={<FontAwesome6 name="ban" size={15} color="#ffffff" />}
                  onPress={() => onToggleEstado(item, false)}
                  containerClassName="px-4 py-2.5 rounded-2xl"
                  textClassName="font-bold text-sm"
                />
              ) : (
                <CustomButton
                  textContent={`Activar`}
                  variant="primary"
                  size="md"
                  loading={isUpdating}
                  disabled={isUpdating}
                  icon={<FontAwesome6 name="check" size={15} color="#280C36" />}
                  onPress={() => onToggleEstado(item, true)}
                  containerClassName="px-4 py-2.5 rounded-2xl"
                  textClassName="font-extrabold text-sm"
                />
              )}
            </View>
          </View>
        </View>

        {/* MODAL DETALLE PRODUCTO */}
        <ModalDetalleProducto
          visible={showModalDetalle}
          onClose={() => setShowModalDetalle(false)}
          item={item}
        />
      </View>
    </View>
  );
}

export function ListaProductosLayout({ tipo = 'plato', showBackButton = true, onAddPress }) {
  const isBebida = tipo === 'bebida';
  const titulo = isBebida ? 'Lista de Bebidas' : 'Lista de Platos';
  const subtitleHeader = isBebida ? 'GESTIÓN DE BEBIDAS' : 'GESTIÓN DE PLATOS';
  const singularNombre = isBebida ? 'bebida' : 'plato';

  const { showAlert, showSuccess, showConfirm, ModalComponent } = useModal();
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [containerHeight, setContainerHeight] = useState(0);

  const cardHeightCalculated = containerHeight > 0 ? containerHeight - 12 : undefined;
  const snapIntervalCalculated = containerHeight > 0 ? containerHeight : SNAP_INTERVAL;

  const cargarProductos = useCallback(async () => {
    try {
      const res = await obtenerProductosPorTipo(tipo, false);
      if (res.ok) {
        setProductos(res.data || []);
      } else {
        showAlert('Error', `No se pudieron cargar las ${isBebida ? 'bebidas' : 'platos'}.`);
      }
    } catch (error) {
      console.error('Error cargando lista de productos:', error);
      showAlert('Error', 'Ocurrió un error al consultar el menú.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tipo, isBebida, showAlert]);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  const onRefresh = () => {
    setRefreshing(true);
    cargarProductos();
  };

  const handleToggleEstado = (item, nuevoEstado) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const accionTexto = nuevoEstado ? 'Activar' : 'Desactivar';
    const explicacion = nuevoEstado
      ? `¿Deseas volver a activar "${item.nombre}"? Volverá a estar disponible en el menú del cliente.`
      : `¿Deseas desactivar "${item.nombre}"? Dejará de verse en el menú del cliente pero permanecerá en esta lista.`;

    showConfirm(
      `${accionTexto} ${singularNombre}`,
      explicacion,
      {
        acceptText: accionTexto,
        cancelText: 'Cancelar',
        icon: nuevoEstado ? '✅' : '⚠️',
        onAccept: async () => {
          setUpdatingId(item.id);
          try {
            const res = await cambiarEstadoProducto(item.id, nuevoEstado);
            if (res.ok) {
              setProductos((prev) =>
                prev.map((p) => (p.id === item.id ? { ...p, estado: nuevoEstado } : p))
              );
              showSuccess(
                `¡${accionTexto}!`,
                `El ${singularNombre} "${item.nombre}" fue ${nuevoEstado ? 'activado' : 'desactivado'} correctamente.`
              );
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            } else {
              showAlert('Error', res.error || `No se pudo cambiar el estado del ${singularNombre}.`);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
            }
          } catch (error) {
            console.error('Error al cambiar estado del producto:', error);
            showAlert('Error', 'Ocurrió un problema al intentar actualizar el estado del producto.');
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          } finally {
            setUpdatingId(null);
          }
        },
      }
    );
  };

  return (
    <ScreenWrapper className="flex-1" edges={['left', 'right']}>
      {/* Header Bar superior alineado con el del Menú */}
      <HeaderBar subtitle={subtitleHeader} />

      {/* Título, Botón Atrás (opcional) y Botón Alta (opcional) */}
      <View className="flex-row justify-between items-center px-4 pt-2 pb-3">
        <View className="flex-row items-center gap-3">
          {showBackButton && <BackButton />}
          <TextApp className="text-3xl font-black text-accent-500">{titulo}</TextApp>
        </View>

        {onAddPress && (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onAddPress}
            className="w-12 h-12 rounded-2xl bg-accent-400 items-center justify-center shadow-md border border-accent-400"
          >
            <FontAwesome6 name="plus" size={20} color="#280C36" />
          </TouchableOpacity>
        )}
      </View>

      {/* Lista / Spinner */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#8FD943" />
          <TextApp className="text-white mt-4 font-semibold">Cargando {isBebida ? 'bebidas' : 'platos'}...</TextApp>
        </View>
      ) : (
        <View className="flex-1" onLayout={(e) => setContainerHeight(e.nativeEvent.layout.height)}>
          <FlatList
            data={productos}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <ProductoCardItem
                item={item}
                isUpdating={updatingId === item.id}
                onToggleEstado={handleToggleEstado}
                singularNombre={singularNombre}
                isBebida={isBebida}
                cardHeight={cardHeightCalculated}
              />
            )}
            pagingEnabled
            snapToInterval={snapIntervalCalculated}
            decelerationRate="fast"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: 4,
              paddingBottom: 20,
            }}
            getItemLayout={(_, index) => ({
              length: snapIntervalCalculated,
              offset: snapIntervalCalculated * index,
              index,
            })}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#8FD943"
              colors={['#8FD943']}
            />
          }
          ListEmptyComponent={
            <View className="flex-1 justify-center items-center py-16 px-6 bg-primary-700/50 rounded-2xl border border-dashed border-primary-400 mt-4 mx-3">
              <FontAwesome6
                name={isBebida ? 'wine-bottle' : 'utensils'}
                size={50}
                color="#ab57a8"
                style={{ marginBottom: 16 }}
              />
              <TextApp className="text-white text-lg font-bold text-center mb-2">
                No hay {isBebida ? 'bebidas registradas' : 'platos registrados'}
              </TextApp>
              <TextApp className="text-bone-300 text-sm text-center">
                Desliza hacia abajo para actualizar o registra uno nuevo desde la pantalla de alta.
              </TextApp>
            </View>
          }
        />
      </View>
    )}

      {/* Modal global */}
      <ModalComponent />
    </ScreenWrapper>
  );
}
