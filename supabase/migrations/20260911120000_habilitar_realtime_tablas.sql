-- Habilita realtime para las tablas que cambian durante la operación del bar
ALTER PUBLICATION supabase_realtime ADD TABLE lista_espera;
ALTER PUBLICATION supabase_realtime ADD TABLE mesas;
ALTER PUBLICATION supabase_realtime ADD TABLE pedidos;
ALTER PUBLICATION supabase_realtime ADD TABLE pedido_items;
