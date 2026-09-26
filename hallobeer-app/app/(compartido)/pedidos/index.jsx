import { View, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import { obtenerHistorialPedidosDB, obtenerItemsPedidoDB } from '@/services';
import { ScreenWrapper, TextApp, EmptyState } from '@/components';
import { useAuth } from '@/hooks';
import { useCart } from '@/hooks';
import { formatearTiempoRelativoArgentina } from '@/utils';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { CustomButton } from '@/components';

export default function CompartidoPedidosScreen() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { loadRejectedPedido } = useCart();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      fetchPedidos();
    }
  }, [user]);

  const fetchPedidos = async () => {
    setLoading(true);
    try {
      const clienteId = user?.rol === 'cliente' ? user.id : null;
      const res = await obtenerHistorialPedidosDB({ clienteId });
      if (!res.ok) throw new Error(res.error);
      setPedidos(res.data || []);
    } catch (error) {
      console.error('Error obteniendo pedidos:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditRejectedPedido = async (pedido) => {
    try {
      setLoading(true);
      const res = await obtenerItemsPedidoDB(pedido.id);
      if (!res.ok) throw new Error(res.error);
      
      const formattedItems = res.data.map(item => ({
        id: item.productos.id,
        nombre: item.productos.nombre,
        precio: item.productos.precio,
        cantidad: item.cantidad
      }));
      
      loadRejectedPedido(pedido.id, formattedItems);
      router.push('/(cliente)/cliente_home/pedidos');
    } catch (err) {
      console.error('Error cargando pedido rechazado:', err.message);
    } finally {
      setLoading(false);
    }
  };


  const renderItem = ({ item }) => {
    const isCompleted = item.estado === 'completado' || item.estado === 'entregado';
    const isRejected = item.estado === 'cancelado';
    
    return (
      <View className={`bg-primary-700 p-4 rounded-xl mb-4 border ${isRejected ? 'border-red-500' : 'border-secondary-400'}`}>
        <View className="flex-row justify-between mb-2">
          <TextApp className="font-bold text-secondary-400 text-lg">Pedido #{item.id.slice(0, 5)}</TextApp>
          <TextApp className={`font-bold ${isCompleted ? 'text-bone-300' : isRejected ? 'text-red-400' : 'text-accent-500'}`}>
            {item.estado.toUpperCase()}
          </TextApp>
        </View>
        <TextApp className="text-bone-100 mb-1">Total: ${item.total}</TextApp>
        <TextApp className="text-primary-100 text-sm mb-3">Fecha: {formatearTiempoRelativoArgentina(item.created_at)}</TextApp>
        
        {isRejected && user?.rol === 'cliente' && (
          <CustomButton 
            textContent="Corregir Pedido"
            variant="danger"
            size="sm"
            onPress={() => handleEditRejectedPedido(item)}
          />
        )}
      </View>
    );
  };

  return (
    <ScreenWrapper className="flex-1  px-4 pt-10">
      <View className="flex-row items-center mb-6 mt-4">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <FontAwesome6 name="arrow-left" size={24} color="#8FD943" />
        </TouchableOpacity>
        <TextApp className="text-3xl font-bold text-secondary-400">
          Historial de Pedidos
        </TextApp>
      </View>

      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#1FA372" />
        </View>
      ) : (
        <FlatList
          data={pedidos}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <EmptyState
              icon="📦"
              title="No hay pedidos registrados"
              subtitle="Los nuevos pedidos aparecerán acá"
            />
          }
        />
      )}
    </ScreenWrapper>
  );
}