import { FontAwesome6 } from '@expo/vector-icons';
import { CustomInput } from './CustomInput';

export function ClienteCredencialesFields({
  values,
  errors,
  handleChange,
  hideEmail = false
}) {
  return (
    <>
      {!hideEmail && (
        <CustomInput
          label="Email"
          icon={<FontAwesome6 name="envelope" size={18} color="#9A46CB" />}
          placeholder="email@ejemplo.com"
          value={values.email}
          onChangeText={(text) => handleChange("email", text)}
          keyboardType="email-address"
          autoCapitalize="none"
          error={errors.email}
        />
      )}

      <CustomInput
        label="Contraseña"
        icon={<FontAwesome6 name="lock" size={18} color="#9A46CB" />}
        placeholder="Mínimo 8 caracteres, 1 mayúscula y 1 número"
        value={values.password}
        onChangeText={(text) => handleChange("password", text)}
        secureTextEntry={true}
        error={errors.password}
      />

      <CustomInput
        label="Repetir Contraseña"
        icon={<FontAwesome6 name="lock" size={18} color="#9A46CB" />}
        placeholder="Repita su contraseña"
        value={values.confirmPassword}
        onChangeText={(text) => handleChange("confirmPassword", text)}
        secureTextEntry={true}
        error={errors.confirmPassword}
      />
    </>
  );
}
