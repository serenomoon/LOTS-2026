import { View, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { TextApp } from '@/components/text';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import { CustomButton } from '@/components/CustomButton';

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
      let query = supabase
        .from('pedidos')
        .select('*')
        .order('created_at', { ascending: false });

      // Si es cliente, solo ve los suyos
      if (user?.rol === 'cliente') {
        query = query.eq('cliente_registrado_id', user.id);
      }

      const { data, error } = await query;
      if (error) throw error;
      setPedidos(data || []);
    } catch (error) {
      console.error('Error obteniendo pedidos:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditRejectedPedido = async (pedido) => {
    try {
      setLoading(true);
      const { data: items, error } = await supabase
        .from('pedido_items')
        .select('cantidad, productos:producto_id(id, nombre, precio)')
        .eq('pedido_id', pedido.id);
      
      if (error) throw error;
      
      const formattedItems = items.map(item => ({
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
        <TextApp className="text-primary-100 text-sm mb-3">Fecha: {new Date(item.created_at).toLocaleString()}</TextApp>
        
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
    <View className="flex-1 bg-background px-4 pt-10">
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
            <View className="items-center mt-10">
              <TextApp className="text-bone-100 text-lg">No hay pedidos registrados.</TextApp>
            </View>
          }
        />
      )}
    </View>
  );
}