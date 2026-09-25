import { useState, useCallback } from 'react';
import { View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ScreenWrapper, TextApp, CustomButton, CustomInput, useModal, HeaderBar } from '@/components';
import { useAuth } from '@/hooks';
import { FontAwesome } from '@expo/vector-icons';
import { enviarEncuesta, obtenerPedidosActivosCliente } from '@/services';
import { supabase } from '@/lib/supabase';
import { useFocusEffect } from 'expo-router';
import { useRouter } from 'expo-router';

export default function EncuestasScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { showAlert, showSuccess, ModalComponent } = useModal();

  // Estados para guardar las respuestas
  const [atencion, setAtencion] = useState(0);
  const [comida, setComida] = useState(0);
  const [experiencia, setExperiencia] = useState('');
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [yaRespondio, setYaRespondio] = useState(false);

  const [loadingValidacion, setLoadingValidacion] = useState(true);
  const [permitido, setPermitido] = useState(false);
  const [mensajeRechazo, setMensajeRechazo] = useState('');

  useFocusEffect(
    useCallback(() => {
      if (user?.isAnonimo) {
        setYaRespondio(false);            // 👈
        setPermitido(false);
        setMensajeRechazo(
          'Los clientes anónimos pueden ver los resultados de las encuestas, pero no responderlas. Registrate para poder participar.'
        );
        setLoadingValidacion(false);
        return;
      }
      if (user?.id) {
        validarEstadoEstadia();
      }
    }, [user])
  );

  const validarEstadoEstadia = async () => {
    setLoadingValidacion(true);

    const { success, pedidos } = await obtenerPedidosActivosCliente({ userId: user.id });
    const pedidoValido = pedidos?.find(p => ['recibido', 'pagado'].includes(p.estado));

    if (!success || !pedidoValido) {
      setYaRespondio(false);
      setPermitido(false);
      setMensajeRechazo(
        'Para habilitar la encuesta, primero debés recibir tu pedido y confirmarlo desde la pantalla de Inicio.'
      );
      setLoadingValidacion(false);
      return;
    }

    // 👇 Usamos el created_at del pedido como inicio de la estadía
    const { data: encuestas } = await supabase
      .from('encuestas')
      .select('created_at')
      .eq('perfil_id', user.id)
      .gte('created_at', pedidoValido.created_at)   // 👈 clave
      .limit(1);

    if (encuestas && encuestas.length > 0) {
      setYaRespondio(true);
      setPermitido(false);
      setMensajeRechazo('Ya enviaste una encuesta durante esta estadía. ¡Gracias por tu feedback!');
      setLoadingValidacion(false);
      return;
    }

    setYaRespondio(false);
    setPermitido(true);
    setLoadingValidacion(false);
  };

  const manejarEnvio = async () => {
    // 1. Validaciones
    if (atencion === 0 || comida === 0) {
      return showAlert('¡Falta algo!', 'Por favor calificanos con estrellas en atención y comida antes de enviar.');
    }
    if (!experiencia) {
      return showAlert('¡Casi listo!', 'Por favor decinos qué tal fue tu experiencia general.');
    }

    // 2. Enviar a Supabase
    setEnviando(true);
    const res = await enviarEncuesta({
      atencion,
      comida,
      experiencia,
      comentario: comentario.trim(),
      userId: user?.id,
      isAnon: user?.isAnonimo // Para saber en qué columna guardar
    });
    setEnviando(false);

    if (res.ok) {
      showSuccess('¡Muchas gracias!', 'Tu opinión nos ayuda a mejorar. Esperamos verte de nuevo pronto.');
      // Opcional: Reiniciar el formulario
      setAtencion(0);
      setComida(0);
      setExperiencia('');
      setComentario('');

      // Volvemos a validar para bloquear el formulario
      await validarEstadoEstadia();
    } else {
      showAlert('Error', 'Hubo un problema al enviar la encuesta. Intentá de nuevo.');
    }
  };


  // Componente interno para dibujar las 5 estrellitas
  const Estrellas = ({ valorActual, onSelect }) => (
    <View className="flex-row justify-between w-full max-w-[250px] mx-auto mt-2">
      {[1, 2, 3, 4, 5].map((num) => (
        <TouchableOpacity key={num} onPress={() => onSelect(num)} className="p-2">
          <FontAwesome
            name={num <= valorActual ? "star" : "star-o"}
            size={32}
            color={num <= valorActual ? "#f59e0b" : "#686868"} // Naranja si está activa, gris si no
          />
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <ScreenWrapper className="flex-1">
      <HeaderBar subtitle="EXPERIENCIA RESTOBAR" />
      <TouchableOpacity
        onPress={() => router.push('/(cliente)/encuestas/resultados')}
        activeOpacity={0.85}
        className="mx-4 mt-2 mb-4 bg-primary-800 border border-primary-500/30 p-4 rounded-2xl flex-row items-center shadow-md"
      >
        <View className="w-12 h-12 rounded-full bg-primary-700 items-center justify-center mr-3 border border-primary-400/40">
          <FontAwesome name="bar-chart" size={20} color="#8FD943" />
        </View>

        <View className="flex-1">
          <TextApp className="text-bone-100 font-bold text-base mb-0.5">
            Ver resultados de encuestas
          </TextApp>
          <TextApp className="text-primary-300 text-xs">
            Conocé la opinión de otros clientes
          </TextApp>
        </View>

        <FontAwesome name="chevron-right" size={16} color="#8FD943" />
      </TouchableOpacity>
      {loadingValidacion ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#f59e0b" />
          <TextApp className="text-white mt-4 font-bold">Validando estadía...</TextApp>
        </View>
      ) : !permitido ? (
        <View className="flex-1 items-center justify-center p-6">
          <FontAwesome
            name={yaRespondio ? "circle-check" : "exclamation-circle"}
            size={60}
            color={yaRespondio ? "#8FD943" : "#f59e0b"}
            className="mb-4"
          />
          <TextApp className="text-2xl font-bold text-white text-center mt-2">
            {yaRespondio ? '¡Gracias por tu opinión!' : '¡Aviso!'}
          </TextApp>
          <TextApp className="text-primary-300 text-center mt-4 text-lg mb-8">
            {mensajeRechazo}
          </TextApp>

          <CustomButton
            textContent="Ver resultados de encuestas"
            variant="primary"
            size="md"
            icon={<FontAwesome name="bar-chart" size={16} color="#280C36" />}
            onPress={() => router.push('/(cliente)/encuestas/resultados')}
            containerClassName="w-full max-w-[300px] rounded-2xl"
            textClassName="font-bold text-sm"
          />
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ flexGrow: 1, padding: 20, paddingBottom: 120 }}
          showsVerticalScrollIndicator={true}
        >
          <TextApp className="text-2xl font-bold text-primary-100 text-center mb-6">
            ¿Qué te pareció tu visita?
          </TextApp>

          {/* 1. Rating de Atención */}
          <View className="bg-primary-800 p-5 rounded-2xl border border-primary-500/30 mb-6 shadow-lg">
            <TextApp className="text-lg font-bold text-white text-center">
              Atención al Cliente
            </TextApp>
            <Estrellas valorActual={atencion} onSelect={setAtencion} />
          </View>

          {/* 2. Rating de Comida */}
          <View className="bg-primary-800 p-5 rounded-2xl border border-primary-500/30 mb-6 shadow-lg">
            <TextApp className="text-lg font-bold text-white text-center">
              Calidad de la Comida
            </TextApp>
            <Estrellas valorActual={comida} onSelect={setComida} />
          </View>

          {/* 3. Selector de Experiencia General */}
          <View className="bg-primary-800 p-5 rounded-2xl border border-primary-500/30 mb-6 shadow-lg">
            <TextApp className="text-lg font-bold text-white text-center mb-4">
              Experiencia General
            </TextApp>
            <View className="flex-row flex-wrap justify-between gap-y-3">
              {['Excelente', 'Bueno', 'Regular', 'Malo'].map((opcion) => (
                <TouchableOpacity
                  key={opcion}
                  onPress={() => setExperiencia(opcion.toLowerCase())}
                  className={`w-[48%] py-3 rounded-xl border ${experiencia === opcion.toLowerCase()
                    ? 'bg-secondary-500 border-secondary-400'
                    : 'bg-primary-900 border-primary-500/30'
                    }`}
                >
                  <TextApp className={`text-center font-bold ${experiencia === opcion.toLowerCase() ? 'text-white' : 'text-primary-300'
                    }`}>
                    {opcion}
                  </TextApp>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          {/* 4. Comentarios */}
          <View className="mb-6">
            <CustomInput
              label="Comentarios y sugerencias (Opcional)"
              placeholder="¿Qué podemos mejorar?"
              value={comentario}
              onChangeText={setComentario}
              multiline={true}
              numberOfLines={4}
              textAlignVertical="top"
              inputClassName="min-h-[100px]"
            />
          </View>
          {/* 5. Botón de Enviar */}
          <CustomButton
            textContent="Enviar Encuesta"
            onPress={manejarEnvio}
            loading={enviando}
            disabled={enviando}
            containerClassName="mt-2"
          />

          <ModalComponent />
        </ScrollView>
      )}
    </ScreenWrapper>
  );
}
