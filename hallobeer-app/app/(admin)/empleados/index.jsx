import { View, ActivityIndicator, Pressable, ScrollView } from 'react-native';
import {
  ScreenWrapper,
  TextApp,
  HeaderBar,
  ModalApp,
} from '@/components';
import { AcordeonRol, FiltrosEmpleados } from '@/components/empleados';
import { useListaEmpleados } from '@/hooks';
import { FontAwesome6 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function EmpleadosScreen() {
  const router = useRouter();
  const {
    empleadosPorRol,
    conteoPorRol,
    rolesConfig,
    loading,
    busqueda,
    setBusqueda,
    filtroRol,
    setFiltroRol,
    modalProps,
    hideModal,
  } = useListaEmpleados();

  const totalEmpleados = Object.values(conteoPorRol).reduce((a, b) => a + b, 0);

  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      <HeaderBar subtitle="GESTIÓN DE PERSONAL" />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* Título, contador y Botón Alta de Empleado (Solo icono) */}
        <View className="flex-row items-center justify-between mb-5 mt-2">
          <View className="flex-1 mr-3">
            <View className="flex-row items-center">
              <TextApp className="text-3xl font-black text-bone-100 mr-2.5">
                Empleados
              </TextApp>
              <View className="bg-accent-400 px-2.5 py-0.5 rounded-full shadow-sm">
                <TextApp className="text-xs font-black text-primary-950">
                  {totalEmpleados}
                </TextApp>
              </View>
            </View>
            <TextApp className="text-base text-primary-200 mt-1 font-medium">
              Administrá el personal registrado
            </TextApp>
          </View>

          {/* Botón icono Alta de Empleado */}
          <Pressable
            onPress={() => router.push('/(admin)/empleados/alta')}
            style={({ pressed }) => [{ opacity: pressed ? 0.8 : 1 }]}
            className="w-12 h-12 rounded-2xl bg-accent-400 items-center justify-center shadow-md border border-accent-400"
          >
            <FontAwesome6 name="user-plus" size={20} color="#280C36" />
          </Pressable>
        </View>

        {/* Buscador y chips */}
        <FiltrosEmpleados
          busqueda={busqueda}
          setBusqueda={setBusqueda}
          filtroRol={filtroRol}
          setFiltroRol={setFiltroRol}
          conteoPorRol={conteoPorRol}
          totalEmpleados={totalEmpleados}
          rolesConfig={rolesConfig}
          empleadosPorRol={empleadosPorRol}
        />

        {/* Lista de acordeones */}
        {loading ? (
          <View className="flex-1 justify-center items-center py-14">
            <ActivityIndicator size="large" color="#8FD943" />
            <TextApp className="text-sm text-primary-200 mt-3 font-medium">
              Cargando empleados...
            </TextApp>
          </View>
        ) : Object.keys(empleadosPorRol).length === 0 ? (
          <View className="bg-primary-800/70 p-8 rounded-3xl border border-primary-500/40 items-center my-auto">
            <FontAwesome6 name="users-slash" size={40} color="#9ca3af" style={{ marginBottom: 16 }} />
            <TextApp className="text-lg font-black text-bone-100 text-center mb-1">
              {busqueda ? 'No se encontraron empleados' : 'No hay empleados registrados'}
            </TextApp>
            <TextApp className="text-sm text-primary-200 text-center">
              {busqueda ? 'Probá buscando con otro término' : 'Los empleados aparecerán aquí'}
            </TextApp>
          </View>
        ) : (
          <View>
            {Object.entries(empleadosPorRol).map(([rol, emps]) => (
              <AcordeonRol
                key={rol}
                rol={rol}
                empleados={emps}
                rolesConfig={rolesConfig}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Renderizado declarativo y estable del Modal */}
      <ModalApp
        {...modalProps}
        onClose={hideModal}
      />
    </ScreenWrapper>
  );
}