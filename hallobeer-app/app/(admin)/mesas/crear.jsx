import { useState } from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import {
  CustomButton,
  useModal,
  SingleImagePickerField,
  FormScreen,
  CustomInput,
  TextApp
} from '@/components';
import { useForm } from '@/hooks';
import { mesaService } from '@/services';
import { FontAwesome6 } from '@expo/vector-icons';
import { TIPOS_MESA_LISTA } from '@/constants';
import * as Haptics from 'expo-haptics';

const TIPOS_MESA = TIPOS_MESA_LISTA.map(item => ({
  ...item,
  icon: <FontAwesome6 name={item.icon} size={16} />
}));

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
    setFieldValue,
    reset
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

      if (!values.fotoUri) {                                    // 👈 ESTA ES LA QUE FALTA
        errors.fotoUri = 'La fotografía de la mesa es obligatoria';
      }

      return {
        valid: Object.keys(errors).length === 0,
        errors
      };
    },
    onSubmit: async (values) => {
      const result = await mesaService.crear({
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

      const numMesa = values.numero;
      reset();
      showSuccess('¡Éxito!', `Mesa #${numMesa} creada con éxito.`, {
        acceptText: 'Entendido',
        onAccept: () => router.replace('/(admin)/mesas')
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  });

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
            className={`px-4 py-2 rounded-lg border-2 flex-row items-center gap-2 ${values.tipo === t.id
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

      <SingleImagePickerField
        label="Fotografía de la Mesa"
        buttonText="Tomar Foto de la Mesa"
        value={values.fotoUri}
        onChange={(uri) => setFieldValue('fotoUri', uri)}
        error={errors.fotoUri}
        initialFacing="back"
        shape="rounded-xl"
        imageSize="w-48 h-48"
      />

      <ModalComponent />
    </FormScreen>
  );
}