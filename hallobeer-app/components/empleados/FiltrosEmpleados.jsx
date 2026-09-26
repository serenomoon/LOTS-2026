import { View, TouchableOpacity, ScrollView } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { TextApp } from '../ui/text';
import { SearchBar } from '../ui/SearchBar';

export const FiltrosEmpleados = ({
  busqueda,
  setBusqueda,
  filtroRol,
  setFiltroRol,
  conteoPorRol,
  totalEmpleados,
  rolesConfig,
  empleadosPorRol,
}) => {
  return (
    <View className="mb-4 w-full">
      {/* Buscador idéntico al del Metre */}
      <SearchBar
        value={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar por nombre, DNI o email..."
        onClear={() => setBusqueda('')}
      />

      {/* Filtros por rol (chips horizontales) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="grow-0 mb-1"
        contentContainerStyle={{ paddingRight: 16, alignItems: 'center' }}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => setFiltroRol('todos')}
          className={`flex-row items-center px-4 h-11 rounded-full mr-2.5 border shadow-sm ${
            filtroRol === 'todos'
              ? 'bg-accent-400 border-accent-400'
              : 'bg-primary-900/80 border-primary-500/30'
          }`}
        >
          <TextApp
            className={`text-sm font-black capitalize ${
              filtroRol === 'todos' ? 'text-primary-950' : 'text-bone-100'
            }`}
          >
            Todos ({totalEmpleados})
          </TextApp>
        </TouchableOpacity>

        {Object.entries(conteoPorRol).map(([rol, count]) => {
          const config = rolesConfig[rol] || { label: rol, icon: 'user', color: '#6B7280' };
          const activo = filtroRol === rol;

          return (
            <TouchableOpacity
              key={rol}
              activeOpacity={0.8}
              onPress={() => setFiltroRol(rol)}
              className={`flex-row items-center px-4 h-11 rounded-full mr-2.5 border shadow-sm ${
                activo
                  ? 'bg-accent-400 border-accent-400'
                  : 'bg-primary-900/80 border-primary-500/30'
              }`}
            >
              <FontAwesome6 
                name={config.icon} 
                size={14} 
                color={activo ? '#280C36' : config.color} 
                style={{ marginRight: 8 }}
              />
              <TextApp
                className={`text-sm font-black capitalize ${
                  activo ? 'text-primary-950' : 'text-bone-100'
                }`}
              >
                {config.label} ({count})
              </TextApp>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

