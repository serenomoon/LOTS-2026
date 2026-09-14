import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { CustomButton } from '../ui/CustomButton';

export function SeleccionarMesaModal({ 
  visible, 
  mesas, 
  cliente, 
  onClose, 
  onSeleccionar 
}) {
  if (!visible) return null;

  const getTipoInfo = (tipo) => {
    const tipos = {
      'vip': { icon: 'star', color: '#F59E0B', label: 'VIP' },
      'estandar': { icon: 'chair', color: '#3B82F6', label: 'Estándar' },
      'movilidad_reducida': { icon: 'wheelchair', color: '#10B981', label: 'Movilidad Reducida' },
    };
    return tipos[tipo] || { icon: 'chair', color: '#6B7280', label: tipo || 'Estándar' };
  };

  return (
    <View className="flex-1 bg-black/70 justify-center items-center p-4 absolute w-screen h-screen">
      <View className="bg-primary-800 rounded-2xl p-5 w-full max-h-[80%]">
        {/* Header */}
        <View className="flex-row justify-between items-center mb-4">
          <Text className="text-bone-100 text-xl font-bold">
            Seleccionar Mesa
          </Text>
          <TouchableOpacity onPress={onClose}>
            <FontAwesome6 name="xmark" size={24} color="#9ca3af" />
          </TouchableOpacity>
        </View>

        {/* Cliente */}
        <View className="bg-primary-700/50 p-3 rounded-xl mb-4">
          <Text className="text-bone-100 font-bold">
            Cliente: {cliente?.nombre} {cliente?.apellido}
          </Text>
          <Text className="text-primary-300 text-xs">
            DNI: {cliente?.dni} • {cliente?.comensales || 1} comensales
          </Text>
        </View>

        {/* Mesas disponibles */}
        <Text className="text-bone-100 font-bold mb-2">
          Mesas disponibles ({mesas.length})
        </Text>

        <FlatList
          data={mesas}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const tipoInfo = getTipoInfo(item.tipo);
            return (
              <TouchableOpacity
                onPress={() => onSeleccionar(item.id, cliente)}
                className="bg-primary-700/50 p-3 rounded-xl mb-2 flex-row justify-between items-center border border-primary-500/20"
              >
                <View className="flex-row items-center">
                  <View className="w-10 h-10 rounded-full bg-primary-600 items-center justify-center mr-3">
                    <FontAwesome6 name={tipoInfo.icon} size={16} color={tipoInfo.color} />
                  </View>
                  <View>
                    <Text className="text-bone-100 font-bold">
                      Mesa {item.numero}
                    </Text>
                    <Text className="text-primary-300 text-xs">
                      {tipoInfo.label} • {item.capacidad} personas
                    </Text>
                  </View>
                </View>
                <FontAwesome6 name="chevron-right" size={16} color="#2b9e82" />
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={() => (
            <View className="py-8 items-center">
              <Text className="text-primary-300 text-center">
                No hay mesas disponibles
              </Text>
            </View>
          )}
        />

        <CustomButton
          onPress={onClose}
          textContent="Cancelar"
          variant="ghost"
          size="md"
          containerClassName="mt-4"
        />
      </View>
    </View>
  );
}