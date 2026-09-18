import { View, Text } from 'react-native';
import { ScreenWrapper, TextApp } from '@/components';

export default function ConfiguracionSupervisorScreen() {
  return (
    <ScreenWrapper className="flex-1 ] justify-center items-center p-5">
      <TextApp className="text-2xl font-bold text-[#2b9e82]">
        Configuración
      </TextApp>
      <TextApp className="text-white mt-4">
        Aquí irá la configuración para supervisores
      </TextApp>
    </ScreenWrapper>
  );
}