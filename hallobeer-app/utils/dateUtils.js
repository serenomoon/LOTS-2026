export function formatearHoraArgentina(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  
  // Argentina está en UTC-3
  // Tomamos el timestamp UTC en milisegundos y le restamos 3 horas (3 * 60 * 60 * 1000 = 10800000)
  const argTime = new Date(date.getTime() - 10800000);
  
  // Usamos getUTCHours y getUTCMinutes para obtener la hora ya calculada, evitando bugs nativos
  const hours = argTime.getUTCHours().toString().padStart(2, '0');
  const minutes = argTime.getUTCMinutes().toString().padStart(2, '0');
  
  return `${hours}:${minutes}`;
}

export function formatearFechaArgentina(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  
  const argTime = new Date(date.getTime() - 10800000);
  
  const day = argTime.getUTCDate().toString().padStart(2, '0');
  const month = (argTime.getUTCMonth() + 1).toString().padStart(2, '0');
  const year = argTime.getUTCFullYear();
  
  return `${day}/${month}/${year}`;
}

export function formatearFechaHoraArgentina(dateString) {
  if (!dateString) return '';
  return `${formatearFechaArgentina(dateString)} ${formatearHoraArgentina(dateString)}`;
}

export function formatearTiempoRelativoArgentina(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  
  const argTime = new Date(date.getTime() - 10800000);
  
  // Obtener fechas en formato YYYY-MM-DD para comparar
  const hoyStr = new Date(Date.now() - 10800000).toISOString().split('T')[0];
  const dateStr = argTime.toISOString().split('T')[0];
  
  const ayerTime = new Date(Date.now() - 10800000 - 86400000);
  const ayerStr = ayerTime.toISOString().split('T')[0];
  
  const hora = formatearHoraArgentina(dateString);
  const fechaCompleta = formatearFechaArgentina(dateString);
  
  if (dateStr === hoyStr) {
    return `Hoy, ${fechaCompleta} - ${hora}`;
  } else if (dateStr === ayerStr) {
    return `Ayer, ${fechaCompleta} - ${hora}`;
  } else {
    return `${fechaCompleta} - ${hora}`;
  }
}
