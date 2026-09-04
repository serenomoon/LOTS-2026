const crearTab = ({ user, name, rol, titulo, icono }) => {
  const rolesPermitidos = Array.isArray(rol) ? rol : [rol];
  
  const esVisible = rolesPermitidos.includes(user?.rol);

  return {
    name,
    options: {
      href: esVisible ? undefined : null,
      title: esVisible ? titulo : '',
      tabBarIcon: esVisible 
        ? ({ color, size }) => icono(color, size) 
        : () => null,
    },
  };
};

export default crearTab;