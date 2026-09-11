import { useState } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { 
  CustomButton, 
  useModal, 
  CameraGalleryModal, 
  FormScreen, 
  CustomInput,
  TextApp
} from '@/components';
import { useForm } from '@/hooks';
import { mesaService } from '@/services';
import * as Haptics from 'expo-haptics';
import { FontAwesome6 } from '@expo/vector-icons';

const TIPOS_MESA = [
  { id: 'vip', label: 'VIP', icon: <FontAwesome6 name="star" size={16} /> },
  { id: 'estandar', label: 'Estándar', icon: <FontAwesome6 name="chair" size={16} /> },
  { id: 'movilidad_reducida', label: 'Movilidad Reducida', icon: <FontAwesome6 name="wheelchair" size={16} /> },
];

export default function CrearMesaAdminScreen() {
  const router = useRouter();
  const { showSuccess, showAlert, ModalComponent } = useModal();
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
      if (!values.numero) {
        errors.numero = 'El número de mesa es obligatorio';
      } else if (isNaN(values.numero) || parseInt(values.numero) <= 0) {
        errors.numero = 'El número de mesa debe ser un número positivo mayor a 0';
      }

      if (!values.capacidad || isNaN(values.capacidad) || parseInt(values.capacidad) <= 0) {
        errors.capacidad = 'La capacidad debe ser un número entero mayor a 0';
      }

      return {
        valid: Object.keys(errors).length === 0,
        errors
      };
    },
    onSubmit: async (values) => {
      const result = await mesaService.create({
        numero: parseInt(values.numero),
        capacidad: parseInt(values.capacidad),
        tipo: values.tipo,
        fotoUri: values.fotoUri,
      });

      if (!result.ok) {
        let mensajeError = result.error || "Error al crear mesa";
        showAlert("Atención", mensajeError);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        return;
      }
      
      showSuccess('¡Éxito!', `Mesa ${values.numero} creada correctamente.`);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      
      router.push('/(admin)/mesas');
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
      <CustomInput
        placeholder="Número de mesa"
        value={values.numero}
        onChangeText={(text) => handleChange('numero', text)}
        keyboardType="numeric"
        error={errors.numero}
      />

      <CustomInput
        placeholder="Capacidad (comensales)"
        value={values.capacidad}
        onChangeText={(text) => handleChange('capacidad', text)}
        keyboardType="numeric"
        error={errors.capacidad}
      />

      <TextApp className="text-primary-100 text-sm font-medium ml-1 mb-2 mt-2">
        Tipo de mesa
      </TextApp>

      <View className="flex-row flex-wrap gap-2 mb-4">
        {TIPOS_MESA.map((t) => (
          <TouchableOpacity
            key={t.id}
            className={`px-4 py-2 rounded-lg border-2 flex-row items-center gap-2 ${
              values.tipo === t.id 
                ? 'border-primary-400 bg-primary-600' 
                : 'border-primary-500/30 bg-primary-700'
            }`}
            onPress={() => handleChange('tipo', t.id)}
          >
            <TextApp className="text-white text-lg">{t.icon}</TextApp>
            <TextApp className="text-white font-medium">{t.label}</TextApp>
          </TouchableOpacity>
        ))}
      </View>

      <CustomButton
        onPress={() => setShowCameraModal(true)}
        icon={values.fotoUri ? <FontAwesome6 name="check" size={16} color="white" /> : <FontAwesome6 name="camera" size={16} color="white" />}
        textContent={values.fotoUri ? "Foto agregada" : "Agregar Foto de la Mesa"}
        variant={values.fotoUri ? "primary" : "secondary"}
        containerClassName="mb-3 mt-2"
      />

      {values.fotoUri && (
        <Image
          source={{ uri: values.fotoUri }}
          className="w-32 h-32 rounded-xl my-3 self-center border-2 border-primary-400"
          resizeMode="cover"
        />
      )}
      {errors.fotoUri && (
        <TextApp className="text-error text-sm text-center mt-1">{errors.fotoUri}</TextApp>
      )}

      <CameraGalleryModal
        visible={showCameraModal}
        onClose={() => setShowCameraModal(false)}
        onPictureTaken={handlePictureTaken}
      />

      <ModalComponent />
    </FormScreen>
  );
}