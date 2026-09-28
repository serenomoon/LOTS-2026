import { useRouter } from 'expo-router';
import { FontAwesome6 } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { CustomInput } from '../ui/CustomInput';
import { MultiImagePickerField } from '../ui/MultiImagePickerField';
import { useModal } from '../modals/modal';
import { FormScreen } from './FormScreen';
import { registrarProducto, existeProducto } from '@/services';
import { useForm } from '@/hooks/auth';


export function FormularioProducto({ tipo = 'plato' }) {
    const isBebida = tipo === 'bebida';
    const { showAlert, showSuccess, ModalComponent } = useModal();
    const router = useRouter();

    const {
        values,
        errors,
        loading,
        handleChange,
        handleSubmit,
        reset,
        setFieldValue
    } = useForm({
        initialValues: {
            nombre: '',
            descripcion: '',
            tiempo: '',
            precio: '',
            fotos: []
        },
        validate: (values) => {
            const errors = {};
            if (!values.nombre) {
                errors.nombre = isBebida
                    ? 'El nombre de la bebida es requerido'
                    : 'El nombre del plato es requerido';
            }
            if (!values.descripcion) {
                errors.descripcion = 'La descripción es requerida';
            }

            if (!values.tiempo) {
                errors.tiempo = 'El tiempo de elaboración es requerido';
            } else if (isNaN(values.tiempo) || parseInt(values.tiempo) <= 0) {
                errors.tiempo = 'El tiempo debe ser un número entero mayor a 0 minutos';
            }

            if (!values.precio) {
                errors.precio = 'El precio es requerido';
            } else if (isNaN(values.precio) || parseFloat(values.precio) <= 0) {
                errors.precio = 'El precio debe ser un número mayor a 0';
            }

            if (values.fotos.length < 3) {
                errors.fotos = isBebida
                    ? 'Debe agregar 3 fotos de la bebida'
                    : 'Debe agregar las 3 fotos del plato';
            }

            return {
                valid: Object.keys(errors).length === 0,
                errors
            };
        },
        onSubmit: async (values) => {
            const exists = await existeProducto(values.nombre);
            if (exists) {
                showAlert(
                    isBebida ? 'Bebida Ya Registrada' : 'Plato Ya Registrado',
                    isBebida
                        ? 'Ya existe una bebida con ese nombre.'
                        : 'Ya existe un plato con ese nombre en el menú.'
                );
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
                return;
            }

            const res = await registrarProducto({
                nombre: values.nombre,
                descripcion: values.descripcion,
                tiempoElaboracion: values.tiempo,
                precio: values.precio,
                fotoUris: values.fotos,
                tipo: tipo
            });

            if (!res.ok) {
                throw new Error(res.error || `Error al registrar ${tipo}`);
            }

            showSuccess(
                '¡Éxito!',
                isBebida
                    ? 'Bebida registrada correctamente.'
                    : 'Plato registrado correctamente en el menú.',
                {
                    acceptText: 'Ir al inicio',
                    onAccept: () => {
                        if (router.canGoBack()) {
                            router.back();
                        } else {
                            router.replace(
                                isBebida ? '/(bartender)/gestion_bebidas' : '/(cocina)/gestion_platos'
                            );
                        }
                    }
                }
            );

            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            reset();
        }
    });

    return (
        <FormScreen
            title={isBebida ? 'Agregar Nueva Bebida' : 'Agregar Nuevo Plato'}
            submitButtonText={isBebida ? 'Guardar Bebida' : 'Guardar Plato'}
            loading={loading}
            onSubmit={handleSubmit}
        >
            <CustomInput
                label={isBebida ? 'Nombre del Trago' : 'Nombre del Plato'}
                icon={
                    <FontAwesome6
                        name={isBebida ? 'martini-glass' : 'utensils'}
                        size={18}
                        color="#9A46CB"
                    />
                }
                placeholder={isBebida ? 'Ej: Mojito HalloBeer' : 'Ej: Hamburguesa HalloBeer'}
                value={values.nombre}
                onChangeText={(text) => handleChange('nombre', text)}
                error={errors.nombre}
            />

            <CustomInput
                label="Descripción"
                icon={<FontAwesome6 name="file-lines" size={18} color="#9A46CB" />}
                placeholder="Ingredientes y preparación"
                value={values.descripcion}
                onChangeText={(text) => handleChange('descripcion', text)}
                multiline={true}
                numberOfLines={6}
                textAlignVertical="top"
                inputClassName="min-h-[120px]"
                error={errors.descripcion}
            />

            <CustomInput
                label="Tiempo de Elaboración"
                icon={<FontAwesome6 name="stopwatch" size={18} color="#9A46CB" />}
                placeholder="Tiempo en minutos"
                value={values.tiempo}
                onChangeText={(text) => handleChange('tiempo', text)}
                keyboardType="numeric"
                error={errors.tiempo}
            />

            <CustomInput
                label="Precio"
                icon={<FontAwesome6 name="dollar-sign" size={18} color="#9A46CB" />}
                placeholder="Precio en $"
                value={values.precio}
                onChangeText={(text) => handleChange('precio', text)}
                keyboardType="numeric"
                error={errors.precio}
            />

            <MultiImagePickerField
                images={values.fotos}
                onImagesChange={(newFotos) => setFieldValue('fotos', newFotos)}
                maxImages={3}
                error={errors.fotos}
            />

            <ModalComponent />
        </FormScreen>
    );
}
