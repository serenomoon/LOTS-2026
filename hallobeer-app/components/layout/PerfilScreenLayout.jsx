import { View, Image, ScrollView } from 'react-native';
import { ScreenWrapper } from '../ui/ScreenWrapper';
import { TextApp } from '../ui/text';
import { CustomButton } from '../ui/CustomButton';
import { HeaderBar } from './HeaderBar';
import { SectionHeader } from '../ui/SectionHeader';
import { useAuth } from '@/hooks/auth';
import { FontAwesome6 } from '@expo/vector-icons';
import { ROLES_STYLES } from '@/constants';

export function PerfilScreenLayout() {
  const { user, logout } = useAuth();

  const rolStyle = ROLES_STYLES[user?.rol] || ROLES_STYLES.cliente;
  const inicial = user?.nombre?.charAt(0)?.toUpperCase() || 'U';
  const tieneFoto = user?.foto_url && user.foto_url.trim() !== '';

  return (
    <ScreenWrapper className="flex-1 px-4">
      {/* HEADER */}
      <HeaderBar subtitle="MI CUENTA" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 16 }}
      >
        {/* SECCIÓN TÍTULO */}
        <SectionHeader
          title="Mi Perfil"
          subtitle="Tu información personal"
        />

        {/* TARJETA DE PERFIL */}
        <View className="bg-primary-700/90 border border-primary-500/40 rounded-3xl p-6 mb-4 items-center justify-center shadow-2xl">
          {/* Foto de perfil */}
          <View className="relative mb-3 items-center justify-center">
            {tieneFoto ? (
              <Image
                source={{ uri: user.foto_url }}
                className="w-22 h-22 rounded-full border-4 border-secondary-500"
                style={{ width: 88, height: 88 }}
                resizeMode="cover"
              />
            ) : (
              <View
                className="rounded-full justify-center items-center border-4"
                style={{
                  width: 88,
                  height: 88,
                  backgroundColor: `${rolStyle.color}30`,
                  borderColor: rolStyle.color,
                }}
              >
                <TextApp
                  className="text-4xl font-black"
                  style={{ color: rolStyle.color }}
                >
                  {inicial}
                </TextApp>
              </View>
            )}

            {/* Badge del rol sobre la foto */}
            <View
              className="absolute -bottom-2.5 px-3 py-1 rounded-full flex-row items-center justify-center border-2 shadow-sm"
              style={{
                backgroundColor: rolStyle.color,
                borderColor: '#1a1a2e',
              }}
            >
              <FontAwesome6 name={rolStyle.icon} size={10} color="#000" />
              <TextApp className="text-black text-xs font-black ml-1.5">
                {rolStyle.label}
              </TextApp>
            </View>
          </View>

          {/* Nombre completo */}
          <TextApp className="text-2xl font-black text-bone-100 text-center mt-2">
            {user?.nombre || 'Usuario'} {user?.apellido || ''}
          </TextApp>

          {/* Email */}
          <TextApp className="text-[16px] text-primary-200 text-center mt-0.5">
            {user?.email || 'Sin email'}
          </TextApp>
        </View>

        {/* SECCIÓN INFORMACIÓN */}
        <View className="bg-primary-700/80 border border-primary-500/30 rounded-2xl p-6 mb-4 shadow-lg">
          <TextApp className="text-sm font-black text-accent-500 uppercase tracking-wider mb-2.5">
            Información Personal
          </TextApp>

          {/* DNI */}
          <View className="flex-row items-center py-2.5 border-b border-primary-500/20">
            <View className="w-11 h-11 rounded-xl bg-primary-800 justify-center items-center mr-3 shrink-0">
              <FontAwesome6 name="id-card" size={18} color="#2b9e82" />
            </View>
            <View className="flex-1">
              <TextApp className="text-xs text-primary-200 font-semibold">DNI</TextApp>
              <TextApp className="text-lg font-extrabold text-bone-100 mt-0.5">
                {user?.dni || 'No registrado'}
              </TextApp>
            </View>
          </View>

          {/* CUIL */}
          {user?.cuil && (
            <View className="flex-row items-center py-2.5 border-b border-primary-500/20">
              <View className="w-11 h-11 rounded-xl bg-primary-800 justify-center items-center mr-3 shrink-0">
                <FontAwesome6 name="id-badge" size={18} color="#2b9e82" />
              </View>
              <View className="flex-1">
                <TextApp className="text-xs text-primary-200 font-semibold">CUIL</TextApp>
                <TextApp className="text-lg font-extrabold text-bone-100 mt-0.5">
                  {user.cuil}
                </TextApp>
              </View>
            </View>
          )}

          {/* Rol */}
          <View className="flex-row items-center py-2.5">
            <View
              className="w-11 h-11 rounded-xl justify-center items-center mr-3 shrink-0"
              style={{ backgroundColor: `${rolStyle.color}20` }}
            >
              <FontAwesome6 name={rolStyle.icon} size={18} color={rolStyle.color} />
            </View>
            <View className="flex-1">
              <TextApp className="text-xs text-primary-200 font-semibold">Rol</TextApp>
              <TextApp className="text-lg font-black mt-0.5" style={{ color: rolStyle.color }}>
                {rolStyle.label}
              </TextApp>
            </View>
          </View>
        </View>

        {/* BOTÓN DE CERRAR SESIÓN */}
        <CustomButton
          textContent="Cerrar Sesión"
          icon={<FontAwesome6 name="right-from-bracket" size={18} color="#fff" />}
          variant="danger"
          size="lg"
          containerClassName="w-full rounded-2xl py-3.5"
          textClassName="text-base font-black"
          onPress={logout}
        />

        {/* VERSIÓN */}
        <TextApp className="text-xs text-primary-300/50 text-center mt-4">
          HalloBeer Mobile App • v4.0.0
        </TextApp>
      </ScrollView>
    </ScreenWrapper>
  );
}