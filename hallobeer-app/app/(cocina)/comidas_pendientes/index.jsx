import { ComandaPendienteLayout } from '@/components';
import { usePedidosCocina } from '@/hooks';

export default function PedidosCocinaScreen() {
  const comandaData = usePedidosCocina();
  return <ComandaPendienteLayout tipo="cocina" {...comandaData} />;
}