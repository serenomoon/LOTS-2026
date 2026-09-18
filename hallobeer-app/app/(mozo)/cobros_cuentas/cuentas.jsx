import { View, Text } from 'react-native';
import { ScreenWrapper, TextApp } from '@/components';
import { useAuth } from '@/hooks';

export default function CuentasScreen() {
  const { user } = useAuth();
  
  return (
    <ScreenWrapper className="flex-1  justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82]">
        Bienvenido {user?.nombre || 'Mozo'}
      </TextApp>
      <TextApp className="text-white mt-4">
        Cuentas
      </TextApp>
    </ScreenWrapper>
  );
}