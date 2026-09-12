import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { TextApp } from '@/components/text';
import { CustomInput, CustomButton, useModal, FormScreen } from '@/components';
import { useForm } from '@/hooks';
import { registerClientExpress } from '@/services';
import { validarDNI, validarEmail } from '@/utils';
import { FontAwesome6 } from '@expo/vector-icons';

export default function AltaClienteExpressScreen() {
  const router = useRouter();
  const { showSuccess, ModalComponent } = useModal();

  const {
    values,
    errors,
    loading,
    handleChange,
    handleSubmit,
  } = useForm({
    initialValues: {
      nombre: "",
      apellido: "",
      dni: "",
      email: "",
    },
    validate: (values) => {
      const errors = {};
      if (!values.nombre) errors.nombre = "El nombre es requerido";
      if (!values.apellido) errors.apellido = "El apellido es requerido";
      if (!values.dni) {
        errors.dni = "El DNI es requerido";
      } else if (!validarDNI(values.dni)) {
        errors.dni = "DNI inválido (debe contener 7 u 8 dígitos numéricos)";
      }
      if (values.email && !validarEmail(values.email)) {
        errors.email = "Correo electrónico inválido (ej: usuario@ejemplo.com)";
      }

      return {
        valid: Object.keys(errors).length === 0,
        errors
      };
    },
    onSubmit: async (values) => {
      const res = await registerClientExpress({
        firstName: values.nombre,
        lastName: values.apellido,
        dni: values.dni,
        email: values.email || null,
        keepSession: true
      });

      if (!res.ok) {
        throw new Error(res.error || "Error al registrar cliente");
      }

      let mensaje = `✅ ${res.data.nombre} ${res.data.apellido} registrado correctamente.`;
      if (res.data.password) {
        mensaje += `\n\n🔑 Contraseña temporal: ${res.data.password}`;
        mensaje += `\n📱 Recomienda al cliente cambiar la contraseña al ingresar.`;
      }

      showSuccess("¡Registro Exitoso!", mensaje, {
        acceptText: "Volver",
        onAccept: () => router.back()
      });
      
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
  });

  return (
    <FormScreen
      title="Registro Express"
      subtitle="Registrar cliente sin cuenta"
      submitButtonText="Registrar Cliente"
      loading={loading}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    >
      <CustomInput
        label="Nombre"
        icon={<FontAwesome6 name="user" size={18} color="#9A46CB" />}
        placeholder="Nombre del cliente"
        value={values.nombre}
        onChangeText={(text) => handleChange("nombre", text)}
        error={errors.nombre}
      />

      <CustomInput
        label="Apellido"
        icon={<FontAwesome6 name="user" size={18} color="#9A46CB" />}
        placeholder="Apellido del cliente"
        value={values.apellido}
        onChangeText={(text) => handleChange("apellido", text)}
        error={errors.apellido}
      />

      <CustomInput
        label="DNI"
        icon={<FontAwesome6 name="id-card" size={18} color="#9A46CB" />}
        placeholder="Número de DNI sin puntos"
        value={values.dni}
        onChangeText={(text) => handleChange("dni", text)}
        keyboardType="numeric"
        maxLength={8}
        error={errors.dni}
      />

      <CustomInput
        label="Email (Opcional)"
        icon={<FontAwesome6 name="envelope" size={18} color="#9A46CB" />}
        placeholder="email@ejemplo.com"
        value={values.email}
        onChangeText={(text) => handleChange("email", text)}
        keyboardType="email-address"
        autoCapitalize="none"
        error={errors.email}
      />

      <View className="mt-4 p-3 bg-secondary-50 rounded-lg">
        <Text className="text-sm text-secondary-600 text-center font-body">
          ℹ️ Cliente registrado sin cuenta. Estado: Activo automáticamente.
          {values.dni && ` CUIL generado: 20${values.dni}9`}
        </Text>
      </View>

      <ModalComponent />
    </FormScreen>
  );
}