import { FontAwesome6 } from '@expo/vector-icons';
import { CustomInput } from './CustomInput';
import { CuilInput } from './CuilInput';

export function ClienteDatosPersonalesFields({
  values,
  errors,
  handleChange,
  hideCuil = false,
  showEmail = false,
  emailOptional = false
}) {
  return (
    <>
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
        onChangeText={(text) => handleChange("dni", text.replace(/\D/g, ''))}
        keyboardType="number-pad"
        inputMode="numeric"
        maxLength={8}
        error={errors.dni}
      />

      {!hideCuil && (
        <CuilInput
          value={values.cuil}
          dni={values.dni}
          onChangeText={(text) => handleChange("cuil", text)}
          error={errors.cuil}
        />
      )}

      {showEmail && (
        <CustomInput
          label={emailOptional ? "Email (Opcional)" : "Email"}
          icon={<FontAwesome6 name="envelope" size={18} color="#9A46CB" />}
          placeholder="email@ejemplo.com"
          value={values.email}
          onChangeText={(text) => handleChange("email", text)}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />
      )}
    </>
  );
}
