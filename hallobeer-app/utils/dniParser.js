

export  const parsearDNI = (texto) =>{
    if (!texto || typeof texto !== 'string') {return null;}

    let partesDNI = texto.split('@');

    if(partesDNI.length < 8){
        return null;
    }

    return {
        nombres: partesDNI[2].trim(),
        apellido: partesDNI[1].trim(),
        dni: partesDNI[4].trim(),
        sexo: partesDNI[3].trim(),
        nro_tramite: partesDNI[0].trim()
    }

}