import { View, Text, FlatList, ActivityIndicator } from 'react-native';
import { useState, useEffect } from 'react';
import { supabase } from '../../../../lib/supabase';
import { TextApp } from '../../../../components/text';
import { useAuth } from '../../../../hooks/useAuth';

export default function CompartidoPedidosScreen() {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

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

  const renderItem = ({ item }) => {
    const isCompleted = item.estado === 'completado' || item.estado === 'entregado';
    return (
      <View className="bg-[#38055b] p-4 rounded-xl mb-4 border border-[#2b9e82]">
        <View className="flex-row justify-between mb-2">
          <TextApp className="font-bold text-[#2b9e82] text-lg">Pedido #{item.id.slice(0, 5)}</TextApp>
          <TextApp className={`font-bold ${isCompleted ? 'text-gray-400' : 'text-accent-500'}`}>
            {item.estado.toUpperCase()}
          </TextApp>
        </View>
        <TextApp className="text-white mb-1">Total: ${item.total}</TextApp>
        <TextApp className="text-gray-300 text-sm">Fecha: {new Date(item.created_at).toLocaleString()}</TextApp>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-primary-600 px-4 pt-6">
      <TextApp className="text-3xl font-bold text-[#2b9e82] mb-6 mt-4">
        Historial de Pedidos
      </TextApp>

      {loading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#2b9e82" />
        </View>
      ) : (
        <FlatList
          data={pedidos}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <View className="items-center mt-10">
              <TextApp className="text-white text-lg">No hay pedidos registrados.</TextApp>
            </View>
          }
        />
      )}
    </View>
  );
}