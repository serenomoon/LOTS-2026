import { useState, useCallback, useEffect, useRef } from 'react';
import { View, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ScreenWrapper, TextApp, CustomButton, CustomInput, useModal, HeaderBar } from '@/components';
import { useAuth } from '@/hooks';
import { FontAwesome } from '@expo/vector-icons';
import { enviarEncuesta, obtenerPedidosActivosCliente } from '@/services';
import { supabase } from '@/lib/supabase';
import { useFocusEffect } from 'expo-router';
import { useRouter } from 'expo-router';

const PASOS = [
  { id: 1, titulo: 'Atención', icono: 'bell' },
  { id: 2, titulo: 'Comida', icono: 'cutlery' },
  { id: 3, titulo: 'Experiencia', icono: 'smile-o' },
  { id: 4, titulo: 'Comentarios', icono: 'comment' },
];

export default function EncuestasScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { showAlert, showSuccess, ModalComponent } = useModal();

  // Estados del formulario
  const [atencion, setAtencion] = useState(0);
  const [comida, setComida] = useState(0);
  const [experiencia, setExperiencia] = useState('');
  const [comentario, setComentario] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [yaRespondio, setYaRespondio] = useState(false);
  const validacionIdRef = useRef(0);
  const timeoutValidacionRef = useRef(null);

  // Estados de validación
  const [loadingValidacion, setLoadingValidacion] = useState(true);
  const [permitido, setPermitido] = useState(false);
  const [mensajeRechazo, setMensajeRechazo] = useState('');
  const [yaRedirigio, setYaRedirigio] = useState(false);

  // Estados del wizard
  const [pasoActual, setPasoActual] = useState(1);

  useFocusEffect(
    useCallback(() => {
      const validacionId = ++validacionIdRef.current;

      console.log(
        '🟠 useFocusEffect disparado. user.id:',
        user?.id,
        'isAnonimo:',
        user?.isAnonimo
      );

      setYaRedirigio(false);
      setPasoActual(1);

      if (timeoutValidacionRef.current) {
        clearTimeout(timeoutValidacionRef.current);
        timeoutValidacionRef.current = null;
      }

      if (user?.isAnonimo) {
        setPermitido(false);
        setYaRespondio(false);
        setMensajeRechazo(
          'Las encuestas no están disponibles para usuarios anónimos.'
        );
        setLoadingValidacion(false);
        return;
      }

      if (user?.id) {
        validarEstadoEstadia(validacionId);
      }

      return () => {
        if (timeoutValidacionRef.current) {
          clearTimeout(timeoutValidacionRef.current);
          timeoutValidacionRef.current = null;
        }
      };
    }, [user?.id, user?.isAnonimo])
  );

  const validarEstadoEstadia = async (validacionId, intento = 1) => {
    // Si esta validación ya quedó vieja, no hacemos nada
    if (validacionId !== validacionIdRef.current) return;

    setLoadingValidacion(true);
    setPermitido(false);
    setYaRespondio(false);
    setMensajeRechazo('');

    console.log(
      '🟡 Validando encuesta. Intento:',
      intento,
      'validacionId:',
      validacionId
    );

    // Buscamos directamente un pedido válido para encuesta.
    // No dependemos de obtenerPedidosActivosCliente()
    const { data: pedidoValido, error: pedidoError } = await supabase
      .from('pedidos')
      .select('id, estado, created_at')
      .eq('cliente_registrado_id', user.id)
      .in('estado', ['recibido', 'pagado'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    // Esta validación quedó vieja mientras esperábamos la respuesta
    if (validacionId !== validacionIdRef.current) return;

    console.log('🟡 Pedido válido encontrado:', pedidoValido);
    console.log('🟡 Error pedido:', pedidoError);

    if (pedidoError || !pedidoValido) {
      if (intento === 1) {
        console.log('🟠 No encontrado todavía. Reintentando en 1500ms...');

        timeoutValidacionRef.current = setTimeout(() => {
          timeoutValidacionRef.current = null;

          validarEstadoEstadia(validacionId, 2);
        }, 1500);

        return;
      }

      if (validacionId !== validacionIdRef.current) return;

      setYaRespondio(false);
      setPermitido(false);
      setMensajeRechazo(
        'Para habilitar la encuesta, primero debés recibir tu pedido y confirmarlo desde la pantalla de Inicio.'
      );
      setLoadingValidacion(false);

      return;
    }

    // Verificamos si ya respondió una encuesta para este pedido/estadía
    const { data: encuestas, error: encuestaError } = await supabase
      .from('encuestas')
      .select('created_at')
      .eq('perfil_id', user.id)
      .gte('created_at', pedidoValido.created_at)
      .limit(1);

    if (validacionId !== validacionIdRef.current) return;

    console.log('🟡 Encuestas encontradas:', encuestas);
    console.log('🟡 Error encuesta:', encuestaError);

    if (encuestas && encuestas.length > 0) {
      setYaRespondio(true);
      setPermitido(false);
      setMensajeRechazo(
        'Ya enviaste una encuesta durante esta estadía. ¡Gracias por tu feedback!'
      );
      setLoadingValidacion(false);

      return;
    }

    console.log('🟢 ENCUESTA HABILITADA');

    setYaRespondio(false);
    setPermitido(true);
    setLoadingValidacion(false);
  };

  useEffect(() => {
    console.log(
      '🔵 useRedirigir - loading:',
      loadingValidacion,
      'permitido:',
      permitido,
      'yaRespondio:',
      yaRespondio,
      'yaRedirigio:',
      yaRedirigio
    );

    if (loadingValidacion) return;
    if (permitido || yaRespondio) return;
    if (yaRedirigio) return;

    console.log('🔵 REDIRIGIENDO a resultados');

    setYaRedirigio(true);
    router.replace('/(cliente)/encuestas/resultados');
  }, [
    loadingValidacion,
    permitido,
    yaRespondio,
    yaRedirigio,
    router
  ]);

  // --- Navegación del wizard ---
  const puedeAvanzar = () => {
    if (pasoActual === 1) return atencion > 0;
    if (pasoActual === 2) return comida > 0;
    if (pasoActual === 3) return experiencia !== '';
    return true; // paso 4 siempre
  };

  const irSiguiente = () => {
    if (!puedeAvanzar()) {
      const mensajes = {
        1: 'Por favor calificá la atención con estrellas.',
        2: 'Por favor calificá la calidad de la comida.',
        3: 'Por favor elegí tu experiencia general.',
      };
      return showAlert('¡Falta algo!', mensajes[pasoActual]);
    }
    if (pasoActual < 4) setPasoActual(pasoActual + 1);
  };

  const irAtras = () => {
    if (pasoActual > 1) setPasoActual(pasoActual - 1);
  };

  const manejarEnvio = async () => {
    if (atencion === 0 || comida === 0) {
      return showAlert('¡Falta algo!', 'Por favor completá las calificaciones.');
    }
    if (!experiencia) {
      return showAlert('¡Casi listo!', 'Por favor decinos qué tal fue tu experiencia general.');
    }

    setEnviando(true);
    const res = await enviarEncuesta({
      atencion,
      comida,
      experiencia,
      comentario: comentario.trim(),
      userId: user?.id,
      isAnon: user?.isAnonimo,
    });
    setEnviando(false);

    if (res.ok) {
      showSuccess('¡Muchas gracias!', 'Tu opinión nos ayuda a mejorar. Esperamos verte de nuevo pronto.');
      setAtencion(0);
      setComida(0);
      setExperiencia('');
      setComentario('');
      setPasoActual(1);
      await validarEstadoEstadia();
    } else {
      showAlert('Error', 'Hubo un problema al enviar la encuesta. Intentá de nuevo.');
    }
  };

  // --- Componente Estrellas ---
  const Estrellas = ({ valorActual, onSelect }) => (
    <View className="flex-row justify-between w-full max-w-[280px] mx-auto mt-4">
      {[1, 2, 3, 4, 5].map((num) => (
        <TouchableOpacity key={num} onPress={() => onSelect(num)} className="p-2">
          <FontAwesome
            name={num <= valorActual ? 'star' : 'star-o'}
            size={36}
            color={num <= valorActual ? '#f59e0b' : '#686868'}
          />
        </TouchableOpacity>
      ))}
    </View>
  );

  // --- Componente Stepper ---
  const Stepper = () => (
    <View className="flex-row items-center justify-between px-2 mb-6">
      {PASOS.map((p, index) => {
        const completado = pasoActual > p.id;
        const activo = pasoActual === p.id;
        const esUltimo = index === PASOS.length - 1;

        return (
          <View
            key={p.id}
            className="flex-row items-center"
            style={{ flex: esUltimo ? 0 : 1 }}
          >
            {/* Círculo + Label (ancho fijo) */}
            <View className="items-center" style={{ width: 70 }}>
              <View
                className={`w-11 h-11 rounded-full items-center justify-center border-2 ${completado
                  ? 'bg-accent-500 border-accent-500'
                  : activo
                    ? 'bg-primary-700 border-accent-500'
                    : 'bg-primary-800 border-primary-500/40'
                  }`}
              >
                {completado ? (
                  <FontAwesome name="check" size={16} color="#280C36" />
                ) : (
                  <FontAwesome
                    name={p.icono}
                    size={16}
                    color={activo ? '#8FD943' : '#686868'}
                  />
                )}
              </View>
              <TextApp
                className={`text-[10px] mt-1.5 font-bold ${activo ? 'text-accent-500' : completado ? 'text-bone-200' : 'text-primary-400'
                  }`}
                numberOfLines={1}
              >
                {p.titulo}
              </TextApp>
            </View>

            {/* Línea conectora (solo si NO es el último) */}
            {!esUltimo && (
              <View
                className={`flex-1 h-0.5 mb-4 ${pasoActual > p.id ? 'bg-accent-500' : 'bg-primary-500/30'
                  }`}
              />
            )}
          </View>
        );
      })}
    </View>
  );

  // --- Render de cada paso ---
  const renderPaso = () => {
    switch (pasoActual) {
      case 1:
        return (
          <View className="flex-1 items-center justify-center px-2">
            <View className="w-24 h-24 rounded-full bg-primary-800 border-2 border-accent-500/40 items-center justify-center mb-6">
              <FontAwesome name="bell" size={44} color="#8FD943" />
            </View>
            <TextApp className="text-3xl font-black text-bone-100 text-center mb-2">
              Atención al Cliente
            </TextApp>
            <TextApp className="text-primary-300 text-center text-sm mb-4">
              ¿Cómo calificás la atención recibida?
            </TextApp>
            <Estrellas valorActual={atencion} onSelect={setAtencion} />
            {/* {atencion > 0 && (
              <TextApp className="text-accent-400 font-bold text-base mt-4">
                {atencion} {atencion === 1 ? 'estrella' : 'estrellas'}
              </TextApp>
            )} */}
          </View>
        );

      case 2:
        return (
          <View className="flex-1 items-center justify-center px-2">
            <View className="w-24 h-24 rounded-full bg-primary-800 border-2 border-accent-500/40 items-center justify-center mb-6">
              <FontAwesome name="cutlery" size={44} color="#8FD943" />
            </View>
            <TextApp className="text-3xl font-black text-bone-100 text-center mb-2">
              Calidad de la Comida
            </TextApp>
            <TextApp className="text-primary-300 text-center text-sm mb-4">
              ¿Qué te parecieron los platos y bebidas?
            </TextApp>
            <Estrellas valorActual={comida} onSelect={setComida} />
            {/* {comida > 0 && (
              <TextApp className="text-accent-400 font-bold text-base mt-4">
                {comida} {comida === 1 ? 'estrella' : 'estrellas'}
              </TextApp>
            )} */}
          </View>
        );

      case 3:
        return (
          <View className="flex-1 justify-center">
            <TextApp className="text-3xl font-black text-bone-100 text-center mb-2">
              Experiencia General
            </TextApp>
            <TextApp className="text-primary-300 text-center text-sm mb-8">
              En general, ¿cómo fue tu visita?
            </TextApp>

            <View className="gap-3">
              {[
                { id: 'excelente', label: 'Excelente', icono: 'star', color: '#8FD943' },
                { id: 'bueno', label: 'Bueno', icono: 'thumbs-up', color: '#CD9AEA' },
                { id: 'regular', label: 'Regular', icono: 'meh-o', color: '#f59e0b' },
                { id: 'malo', label: 'Malo', icono: 'thumbs-down', color: '#ef4444' },
              ].map((op) => {
                const activo = experiencia === op.id;
                return (
                  <TouchableOpacity
                    key={op.id}
                    onPress={() => setExperiencia(op.id)}
                    activeOpacity={0.85}
                    className={`flex-row items-center p-4 rounded-2xl border-2 ${activo
                      ? 'bg-primary-700 border-accent-500'
                      : 'bg-primary-800 border-primary-500/30'
                      }`}
                  >
                    <View
                      className="w-12 h-12 rounded-full items-center justify-center mr-4"
                      style={{ backgroundColor: `${op.color}20` }}
                    >
                      <FontAwesome name={op.icono} size={22} color={op.color} />
                    </View>
                    <TextApp className="text-lg font-bold text-bone-100 flex-1">
                      {op.label}
                    </TextApp>
                    {activo && (
                      <FontAwesome name="check-circle" size={22} color="#8FD943" />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        );

      case 4:
        return (
          <View className="flex-1 justify-center">
            <TextApp className="text-3xl font-black text-bone-100 text-center mb-2">
              Comentarios
            </TextApp>
            <TextApp className="text-primary-300 text-center text-sm mb-6">
              ¿Querés agregar algo más? (opcional)
            </TextApp>

            <CustomInput
              placeholder="Contanos tu experiencia..."
              value={comentario}
              onChangeText={setComentario}
              multiline={true}
              numberOfLines={6}
              textAlignVertical="top"
              inputClassName="min-h-[140px]"
            />

            <View className="bg-primary-800/60 border border-dashed border-primary-400/40 rounded-2xl p-4 mt-6">
              <View className="flex-row items-center mb-2">
                <FontAwesome name="info-circle" size={14} color="#CD9AEA" />
                <TextApp className="text-bone-100 font-bold text-sm ml-2">
                  Resumen
                </TextApp>
              </View>
              <View className="gap-1">
                <TextApp className="text-primary-200 text-xs">
                  Atención: <TextApp className="text-accent-400 font-bold">{atencion} ⭐</TextApp>
                </TextApp>
                <TextApp className="text-primary-200 text-xs">
                  Comida: <TextApp className="text-accent-400 font-bold">{comida} ⭐</TextApp>
                </TextApp>
                <TextApp className="text-primary-200 text-xs">
                  Experiencia: <TextApp className="text-accent-400 font-bold capitalize">{experiencia}</TextApp>
                </TextApp>
              </View>
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  // --- Loading / Redirección / Ya votó ---
  if (loadingValidacion) {
    return (
      <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
        <HeaderBar subtitle="EXPERIENCIA RESTOBAR" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#8FD943" />
        </View>
      </ScreenWrapper>
    );
  }

  if (!permitido && !yaRespondio) {
    return (
      <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
        <HeaderBar subtitle="EXPERIENCIA RESTOBAR" />
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#8FD943" />
        </View>
      </ScreenWrapper>
    );
  }

  if (!permitido) {
    return (
      <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
        <HeaderBar subtitle="EXPERIENCIA RESTOBAR" />

        <View className="flex-1 items-center justify-center p-6">
          <FontAwesome name="check-circle" size={60} color="#8FD943" className="mb-4" />
          <TextApp className="text-2xl font-bold text-white text-center mt-2">
            ¡Gracias por tu opinión!
          </TextApp>
          <TextApp className="text-primary-300 text-center mt-4 text-lg mb-8">
            {mensajeRechazo}
          </TextApp>

          {/* 👇 BOTÓN NUEVO */}
          <TouchableOpacity
            onPress={() => router.replace('/(cliente)/encuestas/resultados')}
            activeOpacity={0.85}
            className="w-full max-w-[320px] bg-primary-800/90 border border-primary-500/40 p-5 rounded-2xl shadow-xl flex-row items-center justify-between"
            style={{
              borderLeftWidth: 5,
              borderLeftColor: '#8FD943',
            }}
          >
            <View className="flex-row items-center flex-1 mr-3">
              <View className="w-12 h-12 rounded-2xl bg-primary-900 border-2 border-primary-500/50 items-center justify-center mr-3">
                <FontAwesome name="bar-chart" size={20} color="#8FD943" />
              </View>
              <View className="flex-1">
                <TextApp className="font-extrabold text-bone-100 text-base mb-0.5">
                  Ver resultados de encuestas
                </TextApp>
                <TextApp className="text-xs text-bone-200 font-semibold">
                  Conocé la opinión de otros clientes
                </TextApp>
              </View>
            </View>
            <View className="w-8 h-8 rounded-full bg-primary-700/60 items-center justify-center border border-primary-500/30">
              <FontAwesome name="chevron-right" size={12} color="#8FD943" />
            </View>
          </TouchableOpacity>
        </View>
      </ScreenWrapper>
    );
  }

  // --- Wizard ---
  return (
    <ScreenWrapper className="flex-1 px-4" edges={['left', 'right']}>
      <HeaderBar subtitle="EXPERIENCIA RESTOBAR" />

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Indicador de progreso */}
        <TextApp className="text-center text-primary-300 text-xs font-bold mt-3 mb-3">
          Paso {pasoActual} de 4
        </TextApp>
        <Stepper />

        {/* Contenido del paso actual */}
        <View className="flex-1 px-1">{renderPaso()}</View>

        {/* Botones de navegación */}
        <View className="flex-row gap-3 mt-6 px-1">
          {pasoActual > 1 && (
            <CustomButton
              textContent="Atrás"
              variant="ghost"
              size="md"
              icon={<FontAwesome name="arrow-left" size={14} color="#ebebf5" />}
              onPress={irAtras}
              containerClassName="flex-1 py-3.5 rounded-2xl"
              textClassName="font-bold text-sm"
            />
          )}

          {pasoActual < 4 ? (
            <CustomButton
              textContent="Siguiente"
              variant="primary"
              size="md"
              icon={<FontAwesome name="arrow-right" size={14} color="#280C36" />}
              onPress={irSiguiente}
              containerClassName="flex-1 py-3.5 rounded-2xl"
              textClassName="font-black text-sm"
            />
          ) : (
            <CustomButton
              textContent="Enviar Encuesta"
              variant="primary"
              size="md"
              loading={enviando}
              disabled={enviando}
              icon={<FontAwesome name="paper-plane" size={14} color="#280C36" />}
              onPress={manejarEnvio}
              containerClassName="flex-1 py-3.5 rounded-2xl"
              textClassName="font-black text-sm"
            />
          )}
        </View>

        <ModalComponent />
      </ScrollView>
    </ScreenWrapper>
  );
}