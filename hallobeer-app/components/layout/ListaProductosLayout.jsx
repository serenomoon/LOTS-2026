import { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  Image,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { CustomButton, TextApp, useModal, BackButton } from '@/components';
import { obtenerProductosPorTipo, cambiarEstadoProducto } from '@/services';

function ProductoCardItem({ item, isUpdating, onToggleEstado, singularNombre, isBebida }) {
  const imagenes = Array.isArray(item.imagenes) && item.imagenes.length > 0 ? item.imagenes : [];
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const activeImageUri = imagenes[selectedImageIndex] || imagenes[0];
  const esActivo = item.estado !== false; // por defecto true si no es estrictamente false

  const handleSelectImage = (index) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedImageIndex(index);
  };

  return (
    <View
      className={`rounded-2xl p-4 mb-5 border shadow-xl overflow-hidden ${esActivo
        ? 'bg-primary-700/90 border-primary-500/40'
        : 'bg-primary-900/90 border-red-500/40 opacity-90'
        }`}
    >
      {/* Contenedor de la Imagen Principal y Badges */}
      <View className="relative w-full h-56 rounded-xl overflow-hidden mb-3 bg-primary-800 justify-center items-center">
        {activeImageUri ? (
          <Image
            source={{ uri: activeImageUri }}
            className={`w-full h-full ${!esActivo ? 'grayscale opacity-75' : ''}`}
            resizeMode="cover"
          />
        ) : (
          <View className="items-center justify-center p-4">
            <FontAwesome6
              name={isBebida ? 'wine-glass-empty' : 'utensils'}
              size={44}
              color="#ab57a8"
            />
            <TextApp className="text-bone-300 text-xs mt-2 font-medium">Sin imagen disponible</TextApp>
          </View>
        )}

        {/* Badge de Estado: Activo vs Inactivo */}
        <View
          className={`absolute top-3 left-3 px-3 py-1 rounded-full flex-row items-center border ${esActivo
            ? 'bg-accent-500/90 border-accent-400'
            : 'bg-error/90 border-red-400'
            }`}
        >
          <FontAwesome6
            name={esActivo ? 'check-circle' : 'circle-xmark'}
            size={12}
            color={esActivo ? '#280C36' : '#ffffff'}
            style={{ marginRight: 5 }}
          />
          <TextApp
            className={`text-xs font-bold ${esActivo ? 'text-primary-900' : 'text-white'
              }`}
          >
            {esActivo ? 'Activo' : 'Inactivo'}
          </TextApp>
        </View>

        {/* Badge de tiempo de preparación */}
        <View className="absolute top-3 right-3 bg-primary-900/85 px-3 py-1.5 rounded-full flex-row items-center border border-accent-500/50 shadow-md">
          <FontAwesome6 name="clock" size={13} color="#2b9e82" style={{ marginRight: 6 }} />
          <TextApp className="text-accent-500 text-xs font-bold">
            {item.tiempo_estimado} min
          </TextApp>
        </View>

        {/* Contador de fotos */}
        {imagenes.length > 1 && (
          <View className="absolute bottom-3 left-3 bg-primary-900/80 px-2.5 py-1 rounded-full border border-primary-400/40">
            <TextApp className="text-white text-[11px] font-semibold">
              📷 {selectedImageIndex + 1} / {imagenes.length}
            </TextApp>
          </View>
        )}
      </View>

      {/* Carrusel / Fila de Miniaturas Seleccionables */}
      {imagenes.length > 1 && (
        <View className="mb-3">
          <TextApp className="text-bone-300 text-[11px] font-medium mb-1.5">
            Toca una foto para ampliarla:
          </TextApp>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            {imagenes.map((imgUri, idx) => {
              const isSelected = selectedImageIndex === idx;
              return (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={0.8}
                  onPress={() => handleSelectImage(idx)}
                  className={`mr-2.5 rounded-lg overflow-hidden border-2 ${isSelected
                    ? 'border-accent-500 scale-105 shadow-md'
                    : 'border-primary-500/40 opacity-60'
                    }`}
                >
                  <Image
                    source={{ uri: imgUri }}
                    className="w-14 h-14"
                    resizeMode="cover"
                  />
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {/* Información del Producto: Nombre y Precio */}
      <View className="flex-row justify-between items-start mb-2">
        <TextApp className="text-xl font-bold text-white flex-1 mr-3 leading-6" numberOfLines={2}>
          {item.nombre}
        </TextApp>
        <TextApp className="text-xl font-extrabold text-accent-500">
          ${parseFloat(item.precio || 0).toLocaleString('es-AR', { minimumFractionDigits: 2 })}
        </TextApp>
      </View>

      {/* Descripción */}
      <TextApp className="text-bone-200 text-sm mb-4 leading-5">
        {item.descripcion}
      </TextApp>

      {/* Botón de Acción: Activar vs Desactivar */}
      {esActivo ? (
        <CustomButton
          textContent={`Desactivar ${singularNombre}`}
          variant="danger"
          size="md"
          loading={isUpdating}
          disabled={isUpdating}
          icon={<FontAwesome6 name="ban" size={16} color="#ffffff" />}
          onPress={() => onToggleEstado(item, false)}
        />
      ) : (
        <CustomButton
          textContent={`Activar ${singularNombre}`}
          variant="primary"
          size="md"
          loading={isUpdating}
          disabled={isUpdating}
          icon={<FontAwesome6 name="check" size={16} color="#280C36" />}
          onPress={() => onToggleEstado(item, true)}
        />
      )}
    </View>
  );
}

export function ListaProductosLayout({ tipo = 'plato' }) {
  const isBebida = tipo === 'bebida';
  const titulo = isBebida ? 'Lista de Bebidas' : 'Lista de Platos';
  const singularNombre = isBebida ? 'bebida' : 'plato';

  const { showAlert, showSuccess, showConfirm, ModalComponent } = useModal();
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const cargarProductos = useCallback(async () => {
    try {
      // soloActivos = false para que Staff (Cocinero / Cantinero) vea todos los productos (activos e inactivos)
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
    <View className="flex-1 bg-primary-600 px-4 pt-2">
      {/* Header con Botón de Regreso */}
      <View className="relative flex-row items-center justify-center mb-5 mt-2 min-h-[44px]">
        <View className="absolute left-0 z-10">
          <BackButton containerClassName="mt-12" />
        </View>
        <TextApp className="text-3xl font-extrabold text-accent-500 text-center px-14 pt-8 ml-4">
          {titulo}
        </TextApp>
      </View>

      {/* Lista / Spinner */}
      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#2b9e82" />
          <TextApp className="text-white mt-4 font-semibold">Cargando {isBebida ? 'bebidas' : 'platos'}...</TextApp>
        </View>
      ) : (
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
            />
          )}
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
      )}

      {/* Modal global */}
      <ModalComponent />
    </View>
  );
}
