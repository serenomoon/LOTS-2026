import { View, FlatList, ActivityIndicator, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenWrapper } from '../ui/ScreenWrapper';
import { TextApp } from '../ui/text';
import { useModal } from '../modals/modal';
import { HeaderBar } from './HeaderBar';
import { useNotificaciones } from '@/context/NotificationContext';
import { FontAwesome6 } from '@expo/vector-icons';

export function NotificacionesScreen({ subtitle = 'NOTIFICACIONES' }) {
  const {
    notificaciones,
    noLeidas,
    loading,
    handleMarcarLeida,
    handleMarcarTodas,
    handleEliminar,
  } = useNotificaciones();

  const { showCustom, showConfirm, modalElement } = useModal();

  // ✅ Formatear fecha corta
  const formatearFecha = (fecha) => {
    const date = new Date(fecha);
    const hoy = new Date();
    const ayer = new Date(hoy);
    ayer.setDate(ayer.getDate() - 1);

    const esHoy = date.toDateString() === hoy.toDateString();
    const esAyer = date.toDateString() === ayer.toDateString();

    const hora = date.toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (esHoy) return `Hoy ${hora}`;
    if (esAyer) return `Ayer ${hora}`;
    return date.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
    }) + ` ${hora}`;
  };

  // ✅ Formatear fecha completa (para el modal)
  const formatearFechaCompleta = (fecha) => {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-AR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // ✅ Icono según tipo
  const getIconoTipo = (tipo) => {
    const iconos = {
      mesa_asignada: { icon: 'chair', color: '#8FD943' },
      pedido_listo: { icon: 'bell-concierge', color: '#F59E0B' },
      nuevo_cliente: { icon: 'user-plus', color: '#3B82F6' },
      cuenta_aprobada: { icon: 'check-circle', color: '#10B981' },
      nuevo_pedido: { icon: 'receipt', color: '#8FD943' },
      general: { icon: 'bell', color: '#9ca3af' },
    };
    return iconos[tipo] || iconos.general;
  };

  // ✅ Abrir modal con el detalle
  const handleAbrirNotificacion = async (notif) => {
    // Marcar como leída
    if (!notif.leida) {
      await handleMarcarLeida(notif.id);
    }

    const iconoInfo = getIconoTipo(notif.tipo);

    // ✅ Contenido del modal
    const contenidoModal = (
      <View className="w-full">
        {/* Icono grande */}
        <View className="items-center mb-4">
          <View
            className="w-16 h-16 rounded-full items-center justify-center mb-2"
            style={{ backgroundColor: `${iconoInfo.color}30` }}
          >
            <FontAwesome6 name={iconoInfo.icon} size={28} color={iconoInfo.color} />
          </View>

          {/* Fecha completa */}
          <TextApp className="text-primary-300 text-xs text-center capitalize">
            {formatearFechaCompleta(notif.created_at)}
          </TextApp>
        </View>

        {/* Separador */}
        <View className="h-[1px] bg-primary-500/30 mb-4" />

        {/* Mensaje */}
        <View className="bg-primary-900/40 rounded-xl p-4 mb-3 border border-primary-500/20">
          <TextApp className="text-bone-200 text-sm leading-relaxed">
            {notif.mensaje}
          </TextApp>
        </View>

        {/* Info contextual según tipo */}
        {notif.tipo === 'mesa_asignada' && notif.data?.mesaNumero && (
          <View className="bg-accent-500/10 border border-accent-500/30 rounded-xl p-3 flex-row items-center">
            <FontAwesome6 name="chair" size={16} color="#8FD943" />
            <TextApp className="text-accent-400 text-sm font-bold ml-2">
              Mesa #{notif.data.mesaNumero}
            </TextApp>
          </View>
        )}

        {notif.tipo === 'pedido_listo' && notif.data?.mesaNumero && (
          <View className="bg-warning/10 border border-warning/30 rounded-xl p-3 flex-row items-center">
            <FontAwesome6 name="bell-concierge" size={16} color="#F59E0B" />
            <TextApp className="text-warning text-sm font-bold ml-2">
              Pedido listo - Mesa #{notif.data.mesaNumero}
            </TextApp>
          </View>
        )}

        {notif.tipo === 'nuevo_cliente' && notif.data?.dni && (
          <View className="bg-info/10 border border-info/30 rounded-xl p-3 flex-row items-center">
            <FontAwesome6 name="id-card" size={16} color="#3B82F6" />
            <TextApp className="text-info text-sm font-bold ml-2">
              DNI: {notif.data.dni}
            </TextApp>
          </View>
        )}
      </View>
    );

    // ✅ Mostrar modal
    showCustom({
      title: notif.titulo,
      children: contenidoModal,
      acceptText: 'Entendido',
      dismissible: true,
      size: 'large',
    });
  };

  // ✅ Eliminar con confirmación
  const handleEliminarConConfirmacion = (notif) => {
    showConfirm(
      'Eliminar Notificación',
      '¿Estás seguro que querés eliminar esta notificación?',
      {
        acceptText: 'Eliminar',
        cancelText: 'Cancelar',
        icon: '🗑️',
        onAccept: async () => {
          await handleEliminar(notif.id);
        },
      }
    );
  };

  const renderNotificacion = ({ item }) => {
    const iconoInfo = getIconoTipo(item.tipo);

    return (
      <TouchableOpacity
        onPress={() => handleAbrirNotificacion(item)}
        activeOpacity={0.7}
        className={`rounded-xl p-4 mb-2 flex-row items-start border ${
          item.leida
            ? 'bg-primary-800/50 border-primary-500/20'
            : 'bg-primary-700/60 border-accent-500/30'
        }`}
      >
        <View
          className="w-10 h-10 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: `${iconoInfo.color}30` }}
        >
          <FontAwesome6 name={iconoInfo.icon} size={16} color={iconoInfo.color} />
        </View>

        <View className="flex-1">
          <View className="flex-row items-center justify-between mb-1">
            <TextApp className={`font-bold text-sm ${item.leida ? 'text-bone-200' : 'text-bone-100'}`}>
              {item.titulo}
            </TextApp>
            {!item.leida && <View className="w-2 h-2 rounded-full bg-accent-500 ml-2" />}
          </View>
          <TextApp className="text-primary-300 text-xs mb-2" numberOfLines={2}>
            {item.mensaje}
          </TextApp>
          <TextApp className="text-primary-400 text-[10px]">
            {formatearFecha(item.created_at)}
          </TextApp>
        </View>

        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation?.();
            handleEliminarConConfirmacion(item);
          }}
          className="ml-2 p-1"
        >
          <FontAwesome6 name="xmark" size={14} color="#6B7280" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenWrapper className="px-4" edges={['left', 'right']}>
      <HeaderBar subtitle={subtitle} />

      <View className="flex-row items-center justify-between mb-4 mt-2">
        <View className="flex-row items-center gap-x-2">
          <TextApp className="text-xl font-bold text-bone-100">Notificaciones</TextApp>
          {noLeidas > 0 && (
            <View className="bg-accent-500 px-2 py-0.5 rounded-full">
              <TextApp className="text-xs font-bold text-primary-900">{noLeidas}</TextApp>
            </View>
          )}
        </View>

        {noLeidas > 0 && (
          <TouchableOpacity
            onPress={handleMarcarTodas}
            className="bg-primary-800 border border-primary-500/40 rounded-full px-3 py-1.5 flex-row items-center"
          >
            <FontAwesome6 name="check-double" size={12} color="#8FD943" />
            <TextApp className="text-accent-400 text-xs font-bold ml-1.5">
              Marcar todas
            </TextApp>
          </TouchableOpacity>
        )}
      </View>

      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#f59e0b" />
          <TextApp className="text-xs text-primary-300 mt-2">Cargando notificaciones...</TextApp>
        </View>
      ) : notificaciones.length === 0 ? (
        <View className="bg-primary-800/60 p-6 rounded-2xl border border-primary-500/30 items-center my-auto">
          <Text className="text-4xl mb-2">🔔</Text>
          <TextApp className="text-base font-bold text-bone-100 text-center mb-1">
            No hay notificaciones
          </TextApp>
          <TextApp className="text-xs text-primary-300 text-center">
            Cuando recibas una notificación aparecerá acá
          </TextApp>
        </View>
      ) : (
        <FlatList
          data={notificaciones}
          keyExtractor={(item) => item.id}
          renderItem={renderNotificacion}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}

      {/* ✅ Modal reutilizable */}
      {modalElement}
    </ScreenWrapper>
  );
}