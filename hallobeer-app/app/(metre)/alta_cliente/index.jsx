import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenWrapper, TextApp } from '@/components';
import { useAuth } from '@/hooks';
import { CustomButton } from '@/components';
import { FontAwesome6 } from '@expo/vector-icons';

export default function AltaClienteScreen() {
  const { user } = useAuth();
  const router = useRouter();

  return (
    <ScreenWrapper className="flex-1  p-5">
      {/* Header */}
      <View className="mt-10 mb-6">
        <TextApp className="text-3xl font-bold text-white">
          Alta de Clientes
        </TextApp>
        <TextApp className="text-white/70 mt-1 text-base" >
          {user?.nombre || 'Metre'} · Selecciona una opción
        </TextApp>
      </View>

      {/* Opciones */}
      <View className="flex-1 gap-4">
        {/* Opción 1: Registro Express */}
        <CustomButton
          onPress={() => router.push('/(metre)/alta_cliente/alta_cliente_express')}
          icon={<FontAwesome6 name="user-plus" size={24} color="#fff" />}
          textContent="Registro Express"
          variant="primary"
          size="lg"
          containerClassName="mb-2"
        />
        <TextApp className="text-white/60 text-base text-center -mt-2 mb-4">
          Registro rápido solo con DNI. Cliente queda activo automáticamente.
        </TextApp>

        {/* Opción 2: Registro Completo */}
        <CustomButton
          onPress={() => router.push('/(metre)/alta_cliente/alta_cliente_completo')}
          icon={<FontAwesome6 name="id-card" size={24} color="#fff" />}
          textContent="Registro Completo"
          variant="secondary"
          size="lg"
          containerClassName="mb-2"
        />
        <TextApp className="text-white/60 text-base text-center -mt-2">
          Registro con todos los datos (foto, email, contraseña). Cliente queda pendiente de aprobación.
        </TextApp>
      </View>

      {/* Footer */}
      <View className="pb-5">
        <TextApp className="text-white/40 text-sm text-center">
          Los clientes registrados aparecerán en la lista de espera
        </TextApp>
      </View>
    </ScreenWrapper>
  );
}