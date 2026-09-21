import { View, Image, ScrollView } from 'react-native';
import { ScreenWrapper } from '../ui/ScreenWrapper';
import { TextApp } from '../ui/text';
import { CustomButton } from '../ui/CustomButton';
import { HeaderBar, SectionHeader } from '@/components';
import { useAuth } from '@/hooks/auth';
import { FontAwesome6 } from '@expo/vector-icons';

// Colores por rol
const ROLES_STYLES = {
  admin: { color: '#8FD943', bg: 'bg-accent-500/20', border: 'border-accent-500', icon: 'crown', label: 'Dueño' },
  supervisor: { color: '#8FD943', bg: 'bg-accent-500/20', border: 'border-accent-500', icon: 'user-tie', label: 'Supervisor' },
  metre: { color: '#2b9e82', bg: 'bg-secondary-500/20', border: 'border-secondary-500', icon: 'stopwatch', label: 'Metre' },
  mozo: { color: '#2b9e82', bg: 'bg-secondary-500/20', border: 'border-secondary-500', icon: 'qrcode', label: 'Mozo' },
  cocinero: { color: '#F59E0B', bg: 'bg-yellow-500/20', border: 'border-yellow-500', icon: 'utensils', label: 'Cocinero' },
  bartender: { color: '#9A46CB', bg: 'bg-primary-500/20', border: 'border-primary-500', icon: 'beer-mug-empty', label: 'Cantinero' },
  cliente: { color: '#3B82F6', bg: 'bg-blue-500/20', border: 'border-blue-500', icon: 'user', label: 'Cliente' },
  cliente_anonimo: { color: '#9CA3AF', bg: 'bg-gray-500/20', border: 'border-gray-500', icon: 'user-secret', label: 'Cliente Anónimo' },
};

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
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {/* SECCIÓN TÍTULO */}
        <SectionHeader
          title="Mi Perfil"
          subtitle="Tu información personal"
        />

        {/* TARJETA DE PERFIL */}
        <View className="bg-primary-700/90 border border-primary-500/40 rounded-3xl p-6 mb-4 items-center shadow-2xl">
          {/* Foto de perfil */}
          <View className="relative mb-4">
            {tieneFoto ? (
              <Image
                source={{ uri: user.foto_url }}
                className="w-32 h-32 rounded-full border-4 border-secondary-500"
                resizeMode="cover"
              />
            ) : (
              <View
                className="w-32 h-32 rounded-full justify-center items-center border-4"
                style={{ backgroundColor: `${rolStyle.color}30`, borderColor: rolStyle.color }}
              >
                <TextApp
                  className="text-6xl font-black"
                  style={{ color: rolStyle.color }}
                >
                  {inicial}
                </TextApp>
              </View>
            )}

            {/* Badge del rol sobre la foto */}
            <View
              className="absolute -bottom-2 self-center px-3 py-1 rounded-full flex-row items-center border-2"
              style={{
                backgroundColor: rolStyle.color,
                borderColor: '#1a1a2e',
              }}
            >
              <FontAwesome6 name={rolStyle.icon} size={10} color="#fff" />
              <TextApp className="text-white text-[11px] font-bold ml-1.5">
                {rolStyle.label}
              </TextApp>
            </View>
          </View>

          {/* Nombre completo */}
          <TextApp className="text-2xl font-black text-bone-100 text-center mt-2">
            {user?.nombre || 'Usuario'} {user?.apellido || ''}
          </TextApp>

          {/* Email */}
          <TextApp className="text-sm text-primary-300 mt-1">
            {user?.email || 'Sin email'}
          </TextApp>
        </View>

        {/* SECCIÓN INFORMACIÓN */}
        <View className="bg-primary-700/80 border border-primary-500/30 rounded-2xl p-4 mb-4">
          <TextApp className="text-xs font-bold text-accent-500 uppercase tracking-wider mb-3">
            Información Personal
          </TextApp>

          {/* DNI */}
          <View className="flex-row items-center py-3 border-b border-primary-500/20">
            <View className="w-10 h-10 rounded-xl bg-primary-800 justify-center items-center mr-3">
              <FontAwesome6 name="id-card" size={16} color="#2b9e82" />
            </View>
            <View className="flex-1">
              <TextApp className="text-xs text-primary-300">DNI</TextApp>
              <TextApp className="text-base font-bold text-bone-100">
                {user?.dni || 'No registrado'}
              </TextApp>
            </View>
          </View>

          {/* CUIL */}
          {user?.cuil && (
            <View className="flex-row items-center py-3 border-b border-primary-500/20">
              <View className="w-10 h-10 rounded-xl bg-primary-800 justify-center items-center mr-3">
                <FontAwesome6 name="id-badge" size={16} color="#2b9e82" />
              </View>
              <View className="flex-1">
                <TextApp className="text-xs text-primary-300">CUIL</TextApp>
                <TextApp className="text-base font-bold text-bone-100">
                  {user.cuil}
                </TextApp>
              </View>
            </View>
          )}

          {/* Rol */}
          <View className="flex-row items-center py-3">
            <View
              className="w-10 h-10 rounded-xl justify-center items-center mr-3"
              style={{ backgroundColor: `${rolStyle.color}20` }}
            >
              <FontAwesome6 name={rolStyle.icon} size={16} color={rolStyle.color} />
            </View>
            <View className="flex-1">
              <TextApp className="text-xs text-primary-300">Rol</TextApp>
              <TextApp className="text-base font-bold" style={{ color: rolStyle.color }}>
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
          containerClassName="w-full"
          onPress={logout}
        />

        {/* VERSIÓN */}
        <TextApp className="text-xs text-primary-300/50 text-center mt-6">
          HalloBeer Mobile App • v3.0.0
        </TextApp>
      </ScrollView>
    </ScreenWrapper>
  );
}