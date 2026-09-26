import { View, Image } from 'react-native';
import { TextApp } from '../ui/text';

export const EmpleadoCard = ({ empleado, colorRol }) => {
  return (
    <View
      key={empleado.id}
      className="bg-primary-900/60 border border-primary-500/25 rounded-2xl p-4 mb-3 flex-row items-center shadow-md"
    >
      {empleado.foto_url ? (
        <Image
          source={{ uri: empleado.foto_url }}
          className="w-14 h-14 rounded-full mr-4 border-2 shadow-sm"
          style={{ borderColor: colorRol }}
        />
      ) : (
        <View
          className="w-14 h-14 rounded-full mr-4 items-center justify-center border-2 shadow-sm"
          style={{ borderColor: colorRol, backgroundColor: '#3E1454' }}
        >
          <TextApp className="text-bone-100 font-black text-2xl">
            {empleado.nombre?.charAt(0)}{empleado.apellido?.charAt(0)}
          </TextApp>
        </View>
      )}

      <View className="flex-1 mr-2">
        <TextApp className="text-bone-100 font-black text-xl leading-snug">
          {empleado.nombre} {empleado.apellido}
        </TextApp>
        <TextApp className="text-primary-100 text-base mt-0.5 font-semibold">
          DNI: {empleado.dni || 'Sin DNI'}
        </TextApp>
        <TextApp className="text-primary-200 text-sm mt-0.5 font-medium" numberOfLines={1}>
          {empleado.email || 'Sin email'}
        </TextApp>
      </View>

      <View
        className={`px-3 py-1.5 rounded-full ${
          empleado.estado === 'aprobado'
            ? 'bg-secondary-500/20 border border-secondary-500/40'
            : empleado.estado === 'pendiente'
            ? 'bg-warning/20 border border-warning/40'
            : 'bg-error/20 border border-error/40'
        }`}
      >
        <TextApp
          className={`text-sm font-black ${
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
};
