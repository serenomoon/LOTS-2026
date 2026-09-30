/**
 * 📦 components/index.js — Barrel Export de Componentes para HalloBeer
 * 
 * Permite importar cualquier componente desde una sola línea limpia:
 * import { CustomButton, CustomInput, useModal, FormScreen } from '@/components';
 */

// UI / Atómicos
export * from './ui/CustomButton';
export * from './ui/CustomInput';
export * from './ui/CuilInput';
export * from './ui/BackButton';
export * from './ui/SearchBar';
export * from './ui/FilterChips';
export * from './ui/RoleSelector';
export * from './ui/MultiImagePickerField';
export * from './ui/SingleImagePickerField';
export * from './ui/AppImagePickerField';
export * from './ui/ClienteDatosPersonalesFields';
export * from './ui/ClienteCredencialesFields';
export * from './ui/ActionCard';
export * from './ui/SectionHeader';
export * from './ui/TabDinamico';
export * from './ui/card';
export * from './ui/spinner';
export * from './ui/text';
export * from './ui/ChatConversationView';
export * from './ui/CameraPermissionRequestView';
export * from './ui/RatingEstrellas';
export * from './ui/ScreenWrapper';
export * from './ui/EmptyState';
export * from './ui/AnimatedTabIcon';
export * from './ui/LoadingOverlay';

// Layout
export * from './layout/FormScreen';
export * from './layout/HeaderBar';
export * from './layout/NotificacionesScreen';
export * from './layout/ProtectedRoute';
export * from './layout/PerfilScreenLayout';
export * from './layout/CustomTabBar';
export * from './layout/FormularioProducto';
export * from './layout/ComandaPendienteLayout';
export * from './layout/MesasScreenLayout';
export * from './layout/ListaProductosLayout';

// Modales
export * from './modals/modal';
export * from './modals/CameraCaptureModal';
export * from './modals/CameraGalleryModal';
export * from './modals/QrScannerModal';
export * from './modals/AgregarClienteEsperaModal';
export * from './modals/ModalMesa';
export * from './modals/SeleccionarMesaModal';
export * from './modals/ModalDetallePedido';
export * from './modals/ModalDetalleCuenta';

// Juegos
export * from './juegos/JuegoHeader';
export * from './juegos/JuegoResultadoModal';

// Cliente
export * from './cliente';
export * from './menu';
export * from './empleados';


