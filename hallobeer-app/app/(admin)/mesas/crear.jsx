import { useState } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { TextApp } from '../../../components/text';
import { InputApp } from '../../../components/input';
import { CustomButton } from '../../../components/CustomButton';
import { useModal } from '../../../components/modal';
import { CameraGalleryModal } from '../../../components/CameraGalleryModal';
import { FormScreen } from '../../../components/FormScreen';
import { useForm } from '../../../hooks/useForm';
import { mesaService } from '../../../services/mesaService';
import * as Haptics from 'expo-haptics';

const TIPOS_MESA = [
  { id: 'vip', label: 'VIP', icon: '⭐' },
  { id: 'estandar', label: 'Estándar', icon: '🪑' },
  { id: 'movilidad_reducida', label: 'Movilidad Reducida', icon: '♿' },
];

export default function CrearMesaAdminScreen() {
  const router = useRouter();
  const { showAlert } = useModal();
  const [showCameraModal, setShowCameraModal] = useState(false);

  const {
    values,
    errors,
    loading,
    handleChange,
    handleSubmit,
    setFieldValue
  } = useForm({
    initialValues: {
      numero: '',
      capacidad: '', 
      tipo: 'estandar',
      fotoUri: null
    },
    validate: (values) => {
      const errors = {};
      if (!values.numero) errors.numero = 'El número de mesa es obligatorio';
      if (!values.capacidad || parseInt(values.capacidad) <= 0) {
        errors.capacidad = 'La capacidad debe ser mayor a 0';
      }
      
      return {
        valid: Object.keys(errors).length === 0,
        errors
      };
    },
    onSubmit: async (values) => {
      const result = await mesaService.create({
        numero: parseInt(values.numero),
        capacidad: parseInt(values.capacidad),  // 👈 Cambiado
        tipo: values.tipo,
        fotoUri: values.fotoUri,
      });

      if (!result.ok) {
        throw new Error(result.error || 'Error al crear la mesa');
      }
      
      showAlert('¡Éxito!', `Mesa ${values.numero} creada correctamente.`);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      router.push('/(admin)/mesas');
      // Resetear formulario
    //   setFieldValue('numero', '');
    //   setFieldValue('capacidad', '');
    //   setFieldValue('tipo', 'estandar');
    //   setFieldValue('fotoUri', null);
    }
  });

  const handlePictureTaken = (uri) => {
    setFieldValue('fotoUri', uri);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowCameraModal(false);
  };

  return (
    <FormScreen
      title="Crear Nueva Mesa"
      submitButtonText="Crear Mesa"
      loading={loading}
      onSubmit={handleSubmit}
    >
      <InputApp
        placeholder="Número de mesa"
        value={values.numero}
        onChangeText={(text) => handleChange('numero', text)}
        keyboardType="numeric"
        error={errors.numero}
      />

      <InputApp
        placeholder="Capacidad (comensales)"
        value={values.capacidad}
        onChangeText={(text) => handleChange('capacidad', text)}
        keyboardType="numeric"
        error={errors.capacidad}
      />

      <Text className="text-white text-sm font-medium ml-1 mb-2 mt-2">
        Tipo de mesa
      </Text>

      <View className="flex-row flex-wrap gap-2 mb-4">
        {TIPOS_MESA.map((t) => (
          <TouchableOpacity
            key={t.id}
            className={`px-4 py-2 rounded-lg border-2 flex-row items-center gap-2 ${
              values.tipo === t.id 
                ? 'border-[#2b9e82] bg-[#2b9e82]' 
                : 'border-[#4a1a6e] bg-[#4a1a6e]'
            }`}
            onPress={() => handleChange('tipo', t.id)}
          >
            <Text className="text-white text-lg">{t.icon}</Text>
            <Text className="text-white font-medium">{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <CustomButton
        onPress={() => setShowCameraModal(true)}
        textContent={values.fotoUri ? "✅ Foto agregada" : "📸 Agregar Foto de la Mesa"}
        containerClassName={`py-3.5 rounded-xl mb-3 mt-2 items-center ${
          values.fotoUri ? 'bg-[#2b9e82]' : 'bg-[#ab57a8]'
        }`}
        textClassName="text-white font-bold text-base"
      />

      {values.fotoUri && (
        <Image
          source={{ uri: values.fotoUri }}
          className="w-32 h-32 rounded-xl my-3 self-center border-2 border-[#2b9e82]"
          resizeMode="cover"
        />
      )}
      {errors.fotoUri && (
        <Text className="text-red-500 text-sm text-center mt-1">{errors.fotoUri}</Text>
      )}

      <CameraGalleryModal
        visible={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        onPictureTaken={handlePictureTaken}
      />
    </FormScreen>
  );
}