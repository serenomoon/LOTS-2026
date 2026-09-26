import { ComandaPendienteLayout } from '@/components';
import { usePedidosBar } from '@/hooks';

export default function BebidasPendientesScreen() {
  const comandaData = usePedidosBar();
  return <ComandaPendienteLayout tipo="bebida" {...comandaData} />;
}