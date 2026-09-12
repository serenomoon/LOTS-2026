export const validarDNI = (dni) => {
    const regexDNI = /^\d{7,8}$/;
    return regexDNI.test(dni);
}

export const validarCuil = (cuil, dni = null) => {

    if (!cuil) return false;
    const cleanCuil = String(cuil).replace(/-/g, '').trim();
    if (!/^\d{11}$/.test(cleanCuil)) return false;

    if (dni) {
        const dniPadded = String(dni).trim().padStart(8, '0');
        const dniEnCuil = cleanCuil.slice(2, 10);
        if (dniPadded !== dniEnCuil) return false;
    }

    const factores = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
    let suma = 0;

    for (let i = 0; i < 10; i++) {
        suma += parseInt(cleanCuil[i]) * factores[i];
    }

    const resto = suma % 11;
    let digitoEsperado = 11 - resto;

    if (digitoEsperado === 11) digitoEsperado = 0;
    if (digitoEsperado === 10) digitoEsperado = 9;

    const digitoIngresado = parseInt(cleanCuil[10]);
    return digitoEsperado === digitoIngresado;

}

export const validarEmail = (email) => {
    if (!email) return false;
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regexEmail.test(String(email).trim());
};

export const validarPassword = (password) => {
    if (!password) return false;
    // Mínimo 8 caracteres, al menos 1 mayúscula, 1 minúscula y 1 número
    const regexPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return regexPassword.test(password);
};




