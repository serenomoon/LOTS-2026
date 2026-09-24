import { useEffect, useState, useCallback, useRef } from 'react';
import { useFocusEffect } from 'expo-router';
import { mesaService } from '@/services';
import { useModal } from '@/components/modals/modal';
import { useListaEspera } from './useListaEspera';
import * as Haptics from 'expo-haptics';

export function useGestionMesas() {
    const { showAlert, showSuccess, showConfirm, ModalComponent } = useModal();
    const { refetch: refetchListaEspera } = useListaEspera();

    const showAlertRef = useRef(showAlert);
    const showSuccessRef = useRef(showSuccess);
    const showConfirmRef = useRef(showConfirm);

    useEffect(() => { showAlertRef.current = showAlert; }, [showAlert]);
    useEffect(() => { showSuccessRef.current = showSuccess; }, [showSuccess]);
    useEffect(() => { showConfirmRef.current = showConfirm; }, [showConfirm]);

    const [mesas, setMesas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [mesaSeleccionada, setMesaSeleccionada] = useState(null);
    const [clienteAsignado, setClienteAsignado] = useState(null);

    const cargarMesas = useCallback(async () => {
        try {
            setLoading(true);
            const result = await mesaService.obtenerTodasConEstado();

            if (!result.ok) {
                showAlertRef.current('Error', result.error || 'No se pudieron cargar las mesas');
                return;
            }

            setMesas(result.data || []);
        } catch (error) {
            console.error('Error cargando mesas:', error);
            showAlertRef.current('Error', 'No se pudieron cargar las mesas');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useFocusEffect(
        useCallback(() => {
            cargarMesas();
        }, [cargarMesas])
    );

    useEffect(() => {
        const channel = mesaService.suscribirCambiosMesas(() => {
            cargarMesas();
        });

        return () => {
            if (channel) {
                mesaService.removerSubscripcionDB(channel);
            }
        };
    }, [cargarMesas]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        cargarMesas();
        refetchListaEspera();
    }, [cargarMesas, refetchListaEspera]);

    const handleAbrirModalMesa = useCallback(async (mesa) => {
        setMesaSeleccionada(mesa);

        if (mesa.estado === 'ocupada' && mesa.cliente_asignado_id) {
            const result = await mesaService.obtenerConDetalles(mesa.id);
            if (result.ok && result.data) {
                setClienteAsignado(result.data.perfiles || null);
            }
        } else {
            setClienteAsignado(null);
        }

        setModalVisible(true);
    }, []);

    const handleLiberarMesa = useCallback(async () => {
        if (!mesaSeleccionada) return false;

        const confirmado = await new Promise((resolve) => {
            showConfirm(
                'Liberar Mesa',
                `¿Estás seguro que quieres liberar la mesa ${mesaSeleccionada.numero}?`,
                {
                    acceptText: 'Liberar',
                    onAccept: () => resolve(true),
                    onCancel: () => resolve(false),
                }
            );
        });

        if (!confirmado) return false;

        try {
            const result = await mesaService.liberarMesa(mesaSeleccionada.id);

            if (!result.ok) {
                showAlert('Error', result.error);
                return false;
            }

            showSuccess('Mesa Liberada', `Mesa ${mesaSeleccionada.numero} liberada correctamente`);
            setModalVisible(false);
            await cargarMesas();
            refetchListaEspera();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            return true;
        } catch (error) {
            showAlert('Error', 'No se pudo liberar la mesa');
            return false;
        }
    }, [mesaSeleccionada, showConfirm, showAlert, showSuccess, cargarMesas, refetchListaEspera]);

    const handleEliminarMesa = useCallback(async (mesa, esAdminOSupervisor = false) => {
        if (!esAdminOSupervisor) return false;

        if (mesa.estado !== 'libre') {
            showAlert(
                'Mesa ocupada',
                `No podés eliminar la Mesa ${mesa.numero} mientras está ocupada.`
            );
            return false;
        }

        const confirmado = await new Promise((resolve) => {
            showConfirm(
                'Eliminar Mesa',
                `¿Estás seguro que querés eliminar la Mesa ${mesa.numero}? Esta acción no se puede deshacer.`,
                {
                    acceptText: 'Eliminar',
                    cancelText: 'Cancelar',
                    acceptVariant: 'danger',
                    onAccept: () => resolve(true),
                    onCancel: () => resolve(false),
                }
            );
        });

        if (!confirmado) return false;

        try {
            const result = await mesaService.desactivar(mesa.id);


            if (!result.ok) {
                showAlert('Error', result.error || 'No se pudo eliminar la mesa');
                return false;
            }

            showSuccess(
                'Mesa eliminada',
                `La Mesa ${mesa.numero} fue eliminada correctamente.`
            );

            await cargarMesas();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            return true;
        } catch (error) {
            console.error('Error eliminando mesa:', error);
            showAlert('Error', 'No se pudo eliminar la mesa');
            return false;
        }
    }, [showAlert, showConfirm, showSuccess, cargarMesas]);

    const handleOcuparMesaManual = useCallback(async () => {
        if (!mesaSeleccionada) return false;

        const confirmado = await new Promise((resolve) => {
            showConfirm(
                'Marcar Mesa como Ocupada',
                `¿Estás seguro que querés marcar como ocupada la Mesa ${mesaSeleccionada.numero}?`,
                {
                    acceptText: 'Ocupar Mesa',
                    onAccept: () => resolve(true),
                    onCancel: () => resolve(false),
                }
            );
        });

        if (!confirmado) return false;

        try {
            const result = await mesaService.ocuparMesaManual(mesaSeleccionada.id);

            if (!result.ok) {
                showAlert('Error', result.error || 'No se pudo ocupar la mesa');
                return false;
            }

            showSuccess('Mesa Ocupada', `Mesa ${mesaSeleccionada.numero} marcada como ocupada correctamente`);
            setModalVisible(false);
            await cargarMesas();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            return true;
        } catch (error) {
            console.error('Error al ocupar mesa manualmente:', error);
            showAlert('Error', 'No se pudo ocupar la mesa');
            return false;
        }
    }, [mesaSeleccionada, showConfirm, showAlert, showSuccess, cargarMesas]);

    const handleLiberarMesaManual = useCallback(async () => {
        if (!mesaSeleccionada) return false;

        const confirmado = await new Promise((resolve) => {
            showConfirm(
                'Desocupar Mesa',
                `¿Estás seguro que querés desocupar la Mesa ${mesaSeleccionada.numero}?`,
                {
                    acceptText: 'Desocupar',
                    onAccept: () => resolve(true),
                    onCancel: () => resolve(false),
                }
            );
        });

        if (!confirmado) return false;

        try {
            const result = await mesaService.desocuparMesaManual(mesaSeleccionada.id);

            if (!result.ok) {
                showAlert('Error', result.error || 'No se pudo desocupar la mesa');
                return false;
            }

            showSuccess('Mesa Liberada', `Mesa ${mesaSeleccionada.numero} volvió a estar disponible`);
            setModalVisible(false);
            await cargarMesas();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            return true;
        } catch (error) {
            console.error('Error al desocupar mesa manualmente:', error);
            showAlert('Error', 'No se pudo desocupar la mesa');
            return false;
        }
    }, [mesaSeleccionada, showConfirm, showAlert, showSuccess, cargarMesas]);

    return {
        mesas,
        loading,
        refreshing,
        modalVisible,
        mesaSeleccionada,
        clienteAsignado,
        cargarMesas,
        onRefresh,
        handleAbrirModalMesa,
        handleLiberarMesa,
        handleEliminarMesa,
        handleOcuparMesaManual,
        handleLiberarMesaManual,
        setModalVisible,
        ModalComponent,
    };
}
