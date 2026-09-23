import { useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { TextApp } from '../ui/text';
import { EmpleadoCard } from './EmpleadoCard';

export const AcordeonRol = ({ rol, empleados, rolesConfig, expandidoProp = false }) => {
  const [expandido, setExpandido] = useState(expandidoProp);

  const config = rolesConfig[rol] || {
    label: rol,
    color: '#6B7280',
    icon: 'user',
  };

  return (
    <View className="mb-3.5 w-full">
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setExpandido(prev => !prev)}
        className={`flex-row items-center justify-between p-4 rounded-2xl border shadow-md w-full ${
          expandido
            ? 'bg-primary-800/90 border-accent-400'
            : 'bg-primary-900/80 border-primary-500/30'
        }`}
      >
        <View
          className="w-12 h-12 rounded-full items-center justify-center mr-3"
          style={{ backgroundColor: `${config.color}25` }}
        >
          <FontAwesome6 
            name={config.icon} 
            size={22} 
            color={config.color} 
          />
        </View>

        <View className="flex-1 justify-center">
          <TextApp className="text-bone-100 text-xl font-black capitalize">
            {config.label}
          </TextApp>
          <TextApp className="text-primary-200 text-sm mt-0.5 font-semibold">
            {empleados.length} {empleados.length === 1 ? 'empleado' : 'empleados'}
          </TextApp>
        </View>

        <View
          className="px-3.5 py-1 rounded-full mr-2.5"
          style={{ backgroundColor: `${config.color}25` }}
        >
          <TextApp className="text-base font-black" style={{ color: config.color }}>
            {empleados.length}
          </TextApp>
        </View>

        <FontAwesome6
          name={expandido ? 'chevron-up' : 'chevron-down'}
          size={18}
          color="#9ca3af"
        />
      </TouchableOpacity>

      {expandido && (
        <View className="mt-3">
          {empleados.map((emp) => (
            <EmpleadoCard key={emp.id} empleado={emp} colorRol={config.color} />
          ))}
        </View>
      )}
    </View>
  );
};

