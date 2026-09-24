import { View, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenWrapper, TextApp, HeaderBar } from '@/components';
import { useAuth } from '@/hooks';
import { FontAwesome6 } from '@expo/vector-icons';

export default function AltaClienteScreen() {
  const { user } = useAuth();
  const router = useRouter();

  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      <HeaderBar subtitle="GESTIÓN DE RECEPCIÓN" />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        {/* Encabezado de la pantalla */}
        <View className="mb-3 mt-3">
          <TextApp className="text-3xl font-black text-bone-100">
            Alta de Clientes
          </TextApp>
          <TextApp className="text-sm text-primary-200 mt-1 font-medium">
            {user?.nombre || 'Metre'} · Seleccioná el método de registro
          </TextApp>
        </View>

        {/* Tarjetas de Selección de Método */}
        <View className="gap-y-4">
          {/* Opción 1: Registro Express */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(metre)/alta_cliente/alta_cliente_express')}
            className="bg-primary-900/90 border-2 border-primary-500/30 rounded-3xl p-6 shadow-xl flex-row items-center justify-between"
          >
            <View className="flex-1 mr-3">
              {/* Fila 1: Ícono - Pill */}
              <View className="flex-row items-center justify-between mb-3">
                <View className="w-16 h-16 rounded-2xl bg-accent-400/20 items-center justify-center border border-accent-400/40">
                  <FontAwesome6 name="bolt-lightning" size={28} color="#8FD943" />
                </View>
                <View className="bg-accent-400 px-3.5 py-1.5 rounded-full shadow-sm">
                  <TextApp className="text-sm font-black text-primary-950">
                    RÁPIDO
                  </TextApp>
                </View>
              </View>

              {/* Fila 2: Título */}
              <TextApp className="text-2xl font-black text-bone-100 mb-1.5">
                Registro Express
              </TextApp>

              {/* Fila 3: Descripción */}
              <TextApp className="text-base text-primary-100 font-medium leading-relaxed">
                Registro rápido solo con DNI. El cliente queda activo automáticamente para ingresar al salón.
              </TextApp>
            </View>

            <FontAwesome6 name="chevron-right" size={22} color="#9ca3af" />
          </TouchableOpacity>

          {/* Opción 2: Registro Completo */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push('/(metre)/alta_cliente/alta_cliente_completo')}
            className="bg-primary-900/90 border-2 border-primary-500/30 rounded-3xl p-6 shadow-xl flex-row items-center justify-between"
          >
            <View className="flex-1 mr-3">
              {/* Fila 1: Ícono - Pill */}
              <View className="flex-row items-center justify-between mb-3">
                <View className="w-16 h-16 rounded-2xl bg-secondary-400/20 items-center justify-center border border-secondary-400/40">
                  <FontAwesome6 name="id-card" size={28} color="#ab57a8" />
                </View>
                <View className="bg-secondary-500/30 border border-secondary-400/50 px-3.5 py-1.5 rounded-full shadow-sm">
                  <TextApp className="text-sm font-black text-secondary-300">
                    CON PERFIL
                  </TextApp>
                </View>
              </View>

              {/* Fila 2: Título */}
              <TextApp className="text-2xl font-black text-bone-100 mb-1.5">
                Registro Completo
              </TextApp>

              {/* Fila 3: Descripción */}
              <TextApp className="text-base text-primary-100 font-medium leading-relaxed">
                Registro detallado con foto, email y contraseña. Queda pendiente de aprobación.
              </TextApp>
            </View>

            <FontAwesome6 name="chevron-right" size={22} color="#9ca3af" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Pie descriptivo */}
      <View className="py-2 px-2 flex-row items-center justify-center gap-x-2">
        <FontAwesome6 name="lightbulb" size={15} color="#8FD943" />
        <TextApp className="text-sm text-primary-100 text-center font-semibold leading-relaxed">
          Los clientes registrados aparecerán automáticamente en la lista de espera.
        </TextApp>
      </View>
    </ScreenWrapper>
  );
}