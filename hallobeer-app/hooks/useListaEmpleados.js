// hooks/useListaEmpleados.js
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useModal } from '@/components';

export const useListaEmpleados = () => {
  const [empleados, setEmpleados] = useState([]);
  const [empleadosFiltrados, setEmpleadosFiltrados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('todos');
  // ✅ Estado para controlar qué roles están expandidos
  const [rolesExpandidos, setRolesExpandidos] = useState({});
  const { showAlert, ModalComponent } = useModal();

  const obtenerEmpleados = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('perfiles')
        .select('id, nombre, apellido, dni, email, foto_url, rol, estado, push_token')
        .in('rol', ['admin', 'metre', 'mozo', 'cocinero', 'bartender'])
        .order('rol', { ascending: true })
        .order('nombre', { ascending: true });

      if (error) throw error;

      setEmpleados(data || []);
      setEmpleadosFiltrados(data || []);
    } catch (error) {
      console.error('❌ Error al obtener empleados:', error);
      showAlert('Error', 'No se pudieron cargar los empleados');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    obtenerEmpleados();
  }, [obtenerEmpleados]);

  // ✅ Filtrar por búsqueda y rol
  useEffect(() => {
    let filtrados = empleados;

    if (filtroRol !== 'todos') {
      filtrados = filtrados.filter(e => e.rol === filtroRol);
    }

    if (busqueda.trim()) {
      const term = busqueda.toLowerCase();
      filtrados = filtrados.filter(e =>
        e.nombre?.toLowerCase().includes(term) ||
        e.apellido?.toLowerCase().includes(term) ||
        e.dni?.includes(term) ||
        e.email?.toLowerCase().includes(term)
      );
    }

    setEmpleadosFiltrados(filtrados);
  }, [busqueda, filtroRol, empleados]);

  // ✅ Agrupar por rol
  const empleadosPorRol = empleadosFiltrados.reduce((acc, empleado) => {
    const rol = empleado.rol || 'sin_rol';
    if (!acc[rol]) acc[rol] = [];
    acc[rol].push(empleado);
    return acc;
  }, {});

  // ✅ Contar por rol
  const conteoPorRol = empleados.reduce((acc, empleado) => {
    const rol = empleado.rol || 'sin_rol';
    acc[rol] = (acc[rol] || 0) + 1;
    return acc;
  }, {});

  // ✅ Configuración visual de cada rol
  const rolesConfig = {
    admin: {
      label: 'Dueño / Admin',
      icon: 'crown',
      color: '#F59E0B'
    },
    metre: {
      label: 'Metre',
      icon: 'clipboard-list',
      color: '#3B82F6'
    },
    mozo: {
      label: 'Mozo',
      icon: 'bell-concierge',
      color: '#10B981'
    },
    cocinero: {
      label: 'Cocinero',
      icon: 'utensils',
      color: '#EF4444'
    },
    bartender: {
      label: 'Cantinero',
      icon: 'beer-mug-empty',
      color: '#F59E0B'
    },
  };

  // ✅ Toggle para expandir/colapsar un rol
  const toggleRol = (rol) => {
    setRolesExpandidos(prev => ({
      ...prev,
      [rol]: !prev[rol]
    }));
  };

  // ✅ Expandir/colapsar todos
  const toggleTodos = (expandir) => {
    const nuevoEstado = {};
    Object.keys(empleadosPorRol).forEach(rol => {
      nuevoEstado[rol] = expandir;
    });
    setRolesExpandidos(nuevoEstado);
  };

  // ✅ Verificar si un rol está expandido
  const isRolExpandido = (rol) => rolesExpandidos[rol] ?? false;

  return {
    empleados,
    empleadosFiltrados,
    empleadosPorRol,
    conteoPorRol,
    rolesConfig,
    rolesExpandidos,
    toggleRol,
    toggleTodos,
    isRolExpandido,
    loading,
    busqueda,
    setBusqueda,
    filtroRol,
    setFiltroRol,
    refetch: obtenerEmpleados,
    modalElement: <ModalComponent />,
  };
};