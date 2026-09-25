import { View, FlatList, ActivityIndicator, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenWrapper } from '../ui/ScreenWrapper';
import { TextApp } from '../ui/text';
import { EmptyState } from '../ui/EmptyState';
import { useModal } from '../modals/modal';
import { HeaderBar } from './HeaderBar';
import { useNotificaciones } from '@/context/NotificationContext';
import { FontAwesome6 } from '@expo/vector-icons';
import { getIconoTipoNotificacion } from '@/constants';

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

  // ✅ Abrir modal con el detalle
  const handleAbrirNotificacion = async (notif) => {
    // Marcar como leída
    if (!notif.leida) {
      await handleMarcarLeida(notif.id);
    }

    const iconoInfo = getIconoTipoNotificacion(notif.tipo);
    const tituloSinEmoji = notif.titulo?.replace(/[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]/gu, '').trim();

    // ✅ Contenido del modal
    const contenidoModal = (
      <View className="w-full">
        {/* Header: Icono circular verde a la izquierda + Título */}
        <View className="flex-row items-center mb-4">
          <View
            className="w-14 h-14 rounded-full items-center justify-center mr-3 shrink-0"
            style={{ backgroundColor: `${iconoInfo.color}30` }}
          >
            <FontAwesome6 name={iconoInfo.icon} size={26} color={iconoInfo.color} />
          </View>
          <TextApp className="text-2xl font-black text-bone-100 flex-1 leading-tight">
            {tituloSinEmoji}
          </TextApp>
        </View>

        {/* Fecha completa */}
        <TextApp className="text-primary-100 text-[17px] mb-4 capitalize font-semibold">
          {formatearFechaCompleta(notif.created_at)}
        </TextApp>

        {/* Separador */}
        <View className="h-[1px] bg-primary-500/30 mb-4" />

        {/* Mensaje */}
        <View className="bg-primary-900/40 rounded-xl p-4 mb-4 border border-primary-500/20">
          <TextApp className="text-bone-100 text-lg font-medium leading-relaxed">
            {notif.mensaje}
          </TextApp>
        </View>

        {notif.tipo === 'pago_acreditado_admin' && notif.data?.mesaNumero && (
          <View className="bg-accent-500/10 border border-accent-500/30 rounded-xl p-3 flex-row items-center">
            <FontAwesome6 name="sack-dollar" size={18} color="#8FD943" />
            <TextApp className="text-accent-400 text-[18px] font-bold ml-2">
              Pago Cobrado - Mesa #{notif.data.mesaNumero}
            </TextApp>
          </View>
        )}

        {notif.tipo === 'mesa_asignada' && notif.data?.mesaNumero && (
          <View className="bg-accent-500/10 border border-accent-500/30 rounded-xl p-3 flex-row items-center">
            <FontAwesome6 name="chair" size={18} color="#8FD943" />
            <TextApp className="text-accent-400 text-[18px] font-bold ml-2">
              Mesa #{notif.data.mesaNumero}
            </TextApp>
          </View>
        )}

        {notif.tipo === 'pedido_listo' && notif.data?.mesaNumero && (
          <View className="bg-warning/10 border border-warning/30 rounded-xl p-3 flex-row items-center">
            <FontAwesome6 name="bell-concierge" size={18} color="#F59E0B" />
            <TextApp className="text-warning text-base font-bold ml-2">
              Pedido listo - Mesa #{notif.data.mesaNumero}
            </TextApp>
          </View>
        )}

        {notif.tipo === 'nuevo_cliente' && notif.data?.dni && (
          <View className="bg-info/10 border border-info/30 rounded-xl p-3 flex-row items-center">
            <FontAwesome6 name="id-card" size={18} color="#3B82F6" />
            <TextApp className="text-info text-base font-bold ml-2">
              DNI: {notif.data.dni}
            </TextApp>
          </View>
        )}
      </View>
    );

    // ✅ Mostrar modal
    showCustom({
      title: null,
      children: contenidoModal,
      acceptText: 'Entendido',
      acceptTextClassName: 'text-lg font-extrabold',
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
    const iconoInfo = getIconoTipoNotificacion(item.tipo);

    return (
      <TouchableOpacity
        onPress={() => handleAbrirNotificacion(item)}
        activeOpacity={0.7}
        className={`rounded-xl p-4 mb-3 flex-row items-center border ${
          item.leida
            ? 'bg-primary-800/50 border-primary-500/20'
            : 'bg-primary-700/60 border-accent-500/30'
        }`}
      >
        <View
          className="w-12 h-12 rounded-full items-center justify-center mr-3 shrink-0"
          style={{ backgroundColor: `${iconoInfo.color}30` }}
        >
          <FontAwesome6 name={iconoInfo.icon} size={20} color={iconoInfo.color} />
        </View>

        <View className="flex-1">
          <View className="flex-row items-center justify-between mb-1">
            <TextApp className={`font-black text-xl ${item.leida ? 'text-bone-200' : 'text-bone-100'}`}>
              {item.titulo}
            </TextApp>
            {!item.leida && <View className="w-2.5 h-2.5 rounded-full bg-accent-500 ml-2" />}
          </View>
          <TextApp className="text-bone-200 text-base mb-2" numberOfLines={2}>
            {item.mensaje}
          </TextApp>
          <TextApp className="text-primary-300 text-base font-semibold">
            {formatearFecha(item.created_at)}
          </TextApp>
        </View>

        <TouchableOpacity
          onPress={(e) => {
            e.stopPropagation?.();
            handleEliminarConConfirmacion(item);
          }}
          className="ml-2 p-1.5 self-start"
        >
          <FontAwesome6 name="xmark" size={20} color="#6B7280" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenWrapper className="px-4" edges={['left', 'right']}>
      <HeaderBar subtitle={subtitle} />

      <View className="flex-row items-center justify-between mb-4 mt-2">
        <View className="flex-row items-center gap-x-2">
          <TextApp className="text-2xl font-bold text-bone-100">Notificaciones</TextApp>
          {noLeidas > 0 && (
            <View className="bg-accent-500 px-2 py-0.5 rounded-full">
              <TextApp className="text-base font-bold text-primary-900">{noLeidas}</TextApp>
            </View>
          )}
        </View>

        {noLeidas > 0 && (
          <TouchableOpacity
            onPress={handleMarcarTodas}
            className="bg-primary-800 border border-primary-500/40 rounded-full px-3 py-1.5 flex-row items-center"
          >
            <FontAwesome6 name="check-double" size={12} color="#8FD943" />
            <TextApp className="text-accent-400 text-base font-bold ml-1.5">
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
        <EmptyState
          icon="🔔"
          title="No hay notificaciones"
          subtitle="Cuando recibas una notificación aparecerá acá"
        />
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