const TabDinamico = ({ name, rol, titulo, icono }) => {
  const esVisible = user?.rol === rol;

  return (
    <Tabs.Screen
      name={name}
      options={{
        href: esVisible ? undefined : null,
        title: esVisible ? titulo : '',
        tabBarIcon: esVisible 
          ? ({ color, size }) => icono(color, size) 
          : () => null,
      }}
    />
  );
};