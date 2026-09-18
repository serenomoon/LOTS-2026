// app/(admin)/empleados/index.jsx
import { View, ActivityIndicator, Text, TouchableOpacity, ScrollView, TextInput, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenWrapper, TextApp, HeaderBar } from '@/components';
import { useListaEmpleados } from '@/hooks';
import { FontAwesome6 } from '@expo/vector-icons';

export default function ListaEmpleadosScreen() {
  const {
    empleadosPorRol,
    conteoPorRol,
    rolesConfig,
    toggleRol,
    toggleTodos,
    isRolExpandido,
    loading,
    busqueda,
    setBusqueda,
    filtroRol,
    setFiltroRol,
    modalElement,
  } = useListaEmpleados();

  const totalEmpleados = Object.values(conteoPorRol).reduce((a, b) => a + b, 0);
  const todosExpandidos = Object.keys(empleadosPorRol).every(rol => isRolExpandido(rol));

  // ✅ Renderizar un empleado
  const renderEmpleado = (empleado, colorRol) => (
    <View
      key={empleado.id}
      className="bg-primary-900/50 border border-primary-500/20 rounded-xl p-3 mb-2 flex-row items-center"
    >
      {empleado.foto_url ? (
        <Image
          source={{ uri: empleado.foto_url }}
          className="w-12 h-12 rounded-full mr-3 border-2"
          style={{ borderColor: colorRol }}
        />
      ) : (
        <View
          className="w-12 h-12 rounded-full mr-3 items-center justify-center border-2"
          style={{ borderColor: colorRol, backgroundColor: '#3E1454' }}
        >
          <TextApp className="text-bone-100 font-bold text-lg">
            {empleado.nombre?.charAt(0)}{empleado.apellido?.charAt(0)}
          </TextApp>
        </View>
      )}

      <View className="flex-1">
        <TextApp className="text-bone-100 font-bold text-base">
          {empleado.nombre} {empleado.apellido}
        </TextApp>
        <TextApp className="text-primary-300 text-xs">
          DNI: {empleado.dni || 'Sin DNI'}
        </TextApp>
        <TextApp className="text-primary-300 text-xs" numberOfLines={1}>
          {empleado.email || 'Sin email'}
        </TextApp>
      </View>

      <View
        className={`px-2 py-1 rounded-full ${
          empleado.estado === 'aprobado'
            ? 'bg-secondary-500/20'
            : empleado.estado === 'pendiente'
            ? 'bg-warning/20'
            : 'bg-error/20'
        }`}
      >
        <TextApp
          className={`text-[10px] font-bold ${
            empleado.estado === 'aprobado'
              ? 'text-secondary-400'
              : empleado.estado === 'pendiente'
              ? 'text-warning'
              : 'text-error'
          }`}
        >
          {empleado.estado?.toUpperCase() || 'SIN ESTADO'}
        </TextApp>
      </View>
    </View>
  );

  // ✅ Renderizar un acordeón por rol
  const renderAcordeonRol = (rol, empleados) => {
    const config = rolesConfig[rol] || {
      label: rol,
      color: '#6B7280',
      icon: 'user',
    };

    const expandido = isRolExpandido(rol);

    return (
      <View key={rol} className="mb-3">
        <TouchableOpacity
          onPress={() => toggleRol(rol)}
          activeOpacity={0.7}
          className={`flex-row items-center p-4 rounded-2xl border ${
            expandido
              ? 'bg-primary-700/60 border-primary-400/50'
              : 'bg-primary-800/80 border-primary-500/30'
          }`}
        >
          {/* ✅ Icono del rol con FontAwesome6 */}
          <View
            className="w-10 h-10 rounded-full items-center justify-center mr-3"
            style={{ backgroundColor: `${config.color}30` }}
          >
            <FontAwesome6 
              name={config.icon} 
              size={18} 
              color={config.color} 
            />
          </View>

          <View className="flex-1">
            <TextApp className="text-bone-100 font-bold text-base">
              {config.label}
            </TextApp>
            <TextApp className="text-primary-300 text-xs">
              {empleados.length} {empleados.length === 1 ? 'empleado' : 'empleados'}
            </TextApp>
          </View>

          <View
            className="px-3 py-1 rounded-full mr-2"
            style={{ backgroundColor: `${config.color}30` }}
          >
            <TextApp className="text-xs font-bold" style={{ color: config.color }}>
              {empleados.length}
            </TextApp>
          </View>

          <FontAwesome6
            name={expandido ? 'chevron-up' : 'chevron-down'}
            size={16}
            color="#9ca3af"
          />
        </TouchableOpacity>

        {expandido && (
          <View className="mt-2 pl-2">
            {empleados.map((emp) => renderEmpleado(emp, config.color))}
          </View>
        )}
      </View>
    );
  };

  return (
    <ScreenWrapper className="flex-1  px-4" edges={['left', 'right']}>
      <HeaderBar subtitle="GESTIÓN DE PERSONAL" />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* Título y contador */}
        <View className="flex-row items-center justify-between mb-4 mt-2">
          <View>
            <View className="flex-row items-center gap-x-2">
              <TextApp className="text-xl font-bold text-bone-100">
                Empleados
              </TextApp>
              <View className="bg-accent-500 px-2 py-0.5 rounded-full">
                <TextApp className="text-xs font-bold text-primary-900">
                  {totalEmpleados}
                </TextApp>
              </View>
            </View>
            <TextApp className="text-xs text-primary-300">
              Lista del personal del restobar
            </TextApp>
          </View>

          {Object.keys(empleadosPorRol).length > 0 && (
            <TouchableOpacity
              onPress={() => toggleTodos(!todosExpandidos)}
              className="bg-primary-800 border border-primary-500/40 rounded-full px-3 py-1.5 flex-row items-center"
            >
              <FontAwesome6
                name={todosExpandidos ? 'compress' : 'expand'}
                size={12}
                color="#8FD943"
              />
              <TextApp className="text-accent-400 text-xs font-bold ml-1.5">
                {todosExpandidos ? 'Cerrar' : 'Abrir'}
              </TextApp>
            </TouchableOpacity>
          )}
        </View>

        {/* Buscador */}
        <View className="bg-primary-800/80 border border-primary-500/40 rounded-xl px-3 py-2 flex-row items-center mb-3">
          <FontAwesome6 name="magnifying-glass" size={16} color="#9ca3af" style={{ marginRight: 8 }} />
          <TextInput
            value={busqueda}
            onChangeText={setBusqueda}
            placeholder="Buscar por nombre, DNI o email..."
            placeholderTextColor="#9ca3af"
            className="flex-1 text-sm text-bone-100 p-0"
          />
          {busqueda.length > 0 && (
            <TouchableOpacity onPress={() => setBusqueda('')}>
              <FontAwesome6 name="xmark" size={16} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filtros por rol (chips horizontales) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="mb-4"
          contentContainerStyle={{ gap: 8 }}
        >
          <TouchableOpacity
            onPress={() => setFiltroRol('todos')}
            className={`px-4 py-2 rounded-full border ${
              filtroRol === 'todos'
                ? 'bg-accent-500 border-accent-500'
                : 'bg-primary-800 border-primary-500/40'
            }`}
          >
            <TextApp
              className={`text-xs font-bold ${
                filtroRol === 'todos' ? 'text-primary-900' : 'text-bone-200'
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
                onPress={() => setFiltroRol(rol)}
                className={`px-4 py-2 rounded-full border flex-row items-center ${
                  activo
                    ? 'bg-accent-500 border-accent-500'
                    : 'bg-primary-800 border-primary-500/40'
                }`}
              >
                {/* ✅ Icono con FontAwesome6 */}
                <FontAwesome6 
                  name={config.icon} 
                  size={12} 
                  color={activo ? '#280C36' : config.color} 
                  style={{ marginRight: 6 }}
                />
                <TextApp
                  className={`text-xs font-bold ${
                    activo ? 'text-primary-900' : 'text-bone-200'
                  }`}
                >
                  {config.label} ({count})
                </TextApp>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Lista de acordeones */}
        {loading ? (
          <View className="flex-1 justify-center items-center py-10">
            <ActivityIndicator size="large" color="#f59e0b" />
            <TextApp className="text-xs text-primary-300 mt-2">
              Cargando empleados...
            </TextApp>
          </View>
        ) : Object.keys(empleadosPorRol).length === 0 ? (
          <View className="bg-primary-800/60 p-6 rounded-2xl border border-primary-500/30 items-center my-auto">
            <Text className="text-4xl mb-2">👥</Text>
            <TextApp className="text-base font-bold text-bone-100 text-center mb-1">
              {busqueda ? 'No se encontraron empleados' : 'No hay empleados registrados'}
            </TextApp>
            <TextApp className="text-xs text-primary-300 text-center">
              {busqueda ? 'Probá buscando con otro término' : 'Los empleados aparecerán aquí'}
            </TextApp>
          </View>
        ) : (
          <View>
            {Object.entries(empleadosPorRol).map(([rol, emps]) =>
              renderAcordeonRol(rol, emps)
            )}
          </View>
        )}
      </ScrollView>

      {modalElement}
    </ScreenWrapper>
  );
}