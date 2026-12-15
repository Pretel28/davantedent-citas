const LETRAS_DNI = 'TRWAGMYFPDXBNJZSQVHLCKE';
const MIN_LONGITUD_NOMBRE = 2;
const MAX_LONGITUD_NOMBRE = 50;
const MAX_LONGITUD_OBSERVACIONES = 200;
const MAX_ANIOS_NACIMIENTO = 120;

const REGEX_FECHA_HORA = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/;
const REGEX_FECHA_SOLA = /^(\d{4})-(\d{2})-(\d{2})$/;
const REGEX_NOMBRE_VALIDO = /^[A-Za-zÁÉÍÓÚáéíóúÀÈÌÒÙàèìòùÜüÑñÇç -]+$/;
const REGEX_CONTIENE_LETRA = /[A-Za-zÁÉÍÓÚáéíóúÀÈÌÒÙàèìòùÜüÑñÇç]/;
const REGEX_FORMATO_DNI_NIE = /^(\d{8}|[XYZ]\d{7})[A-Z]$/;

/**
 * Convierte cualquier valor a texto seguro y elimina espacios sobrantes al inicio y al final.
 * @param {*} valor
 * @returns {string}
 */
function limpiarTexto(valor) {
    return String(valor ?? '').trim();
}

/**
 * Normaliza un DNI o NIE quitando espacios y guiones y pasándolo a mayúsculas.
 * @param {*} valor
 * @returns {string}
 */
function normalizarDniNie(valor) {
    return limpiarTexto(valor).replace(/[\s-]+/g, '').toUpperCase();
}

/**
 * Normaliza un teléfono eliminando todos los espacios en blanco.
 * @param {*} valor
 * @returns {string}
 */
function normalizarTelefono(valor) {
    return limpiarTexto(valor).replace(/\s+/g, '');
}

/**
 * Valida la fecha y hora de la cita (formato datetime-local).
 * Debe ser obligatoria, válida, no anterior al momento actual y máximo a 1 año vista.
 * @param {string} fechaCita
 * @returns {string|null} Mensaje de error o null si es válida.
 */
function validarFechaCita(fechaCita) {
    if (!fechaCita) {
        return 'La fecha y hora de la cita son obligatorias.';
    }

    const coincidencia = REGEX_FECHA_HORA.exec(fechaCita);
    if (!coincidencia) {
        return 'Introduce una fecha y hora válidas para la cita.';
    }

    const anio = Number(coincidencia[1]);
    const mes = Number(coincidencia[2]);
    const dia = Number(coincidencia[3]);
    const horas = Number(coincidencia[4]);
    const minutos = Number(coincidencia[5]);
    const segundos = Number(coincidencia[6] || 0);

    const fecha = new Date(anio, mes - 1, dia, horas, minutos, segundos);

    // Comprobar que JavaScript no ha ajustado una fecha inexistente (ej. 30 de febrero)
    const esFechaReal =
        fecha.getFullYear() === anio &&
        fecha.getMonth() === mes - 1 &&
        fecha.getDate() === dia &&
        fecha.getHours() === horas &&
        fecha.getMinutes() === minutos &&
        fecha.getSeconds() === segundos;

    if (!esFechaReal) {
        return 'La fecha u hora de la cita no es válida.';
    }

    const ahora = new Date();
    if (fecha < ahora) {
        return 'La fecha y hora de la cita no pueden ser anteriores al momento actual.';
    }

    const limiteMaximo = new Date(ahora);
    limiteMaximo.setFullYear(limiteMaximo.getFullYear() + 1);

    if (fecha > limiteMaximo) {
        return 'La cita no puede programarse con más de 1 año de antelación.';
    }

    return null;
}

/**
 * Valida campos de nombre o apellidos.
 * Obligatorios, entre 2 y 50 caracteres y solo letras (con tildes, ñ, ç, espacios y guiones).
 * @param {string} valor
 * @param {string} nombreCampo - Nombre legible del campo para mostrar en el mensaje.
 * @returns {string|null} Mensaje de error o null si es válido.
 */
function validarNombreTexto(valor, nombreCampo) {
    if (!valor) {
        return `El campo ${nombreCampo} es obligatorio.`;
    }

    if (valor.length < MIN_LONGITUD_NOMBRE || valor.length > MAX_LONGITUD_NOMBRE) {
        return `El campo ${nombreCampo} debe tener entre ${MIN_LONGITUD_NOMBRE} y ${MAX_LONGITUD_NOMBRE} caracteres.`;
    }

    if (!REGEX_NOMBRE_VALIDO.test(valor) || !REGEX_CONTIENE_LETRA.test(valor)) {
        return `El campo ${nombreCampo} solo puede contener letras, espacios y guiones.`;
    }

    return null;
}

/**
 * Valida un DNI o NIE ya normalizado (sin espacios ni guiones y en mayúsculas),
 * comprobando su formato y la letra oficial mediante el algoritmo módulo 23.
 * @param {string} dni
 * @returns {string|null} Mensaje de error o null si es válido.
 */
function validarDniNie(dni) {
    if (!dni) {
        return 'El DNI/NIE es obligatorio.';
    }

    if (!REGEX_FORMATO_DNI_NIE.test(dni)) {
        return 'El formato del DNI o NIE no es válido (ejemplo: 12345678Z o X1234567L).';
    }

    // Para NIE, sustituir X/Y/Z inicial por 0/1/2 antes de calcular el módulo 23
    const prefijoNie = { X: '0', Y: '1', Z: '2' };
    const primeraLetra = dni.charAt(0);
    const parteNumericaTexto = prefijoNie[primeraLetra]
        ? prefijoNie[primeraLetra] + dni.slice(1, 8)
        : dni.slice(0, 8);

    const numero = Number(parteNumericaTexto);
    const letraIntroducida = dni.charAt(8);
    const letraEsperada = LETRAS_DNI[numero % 23];

    if (letraIntroducida !== letraEsperada) {
        return 'La letra del DNI/NIE no es correcta.';
    }

    return null;
}

/**
 * Valida un teléfono ya normalizado (sin espacios).
 * Obligatorio, exactamente 9 dígitos numéricos empezando por 6, 7, 8 o 9.
 * @param {string} telefono
 * @returns {string|null} Mensaje de error o null si es válido.
 */
function validarTelefono(telefono) {
    if (!telefono) {
        return 'El teléfono es obligatorio.';
    }

    if (!/^\d+$/.test(telefono)) {
        return 'El teléfono solo puede contener números.';
    }

    if (telefono.length !== 9) {
        return 'El teléfono debe tener exactamente 9 dígitos.';
    }

    if (!/^[6789]/.test(telefono)) {
        return 'El teléfono debe empezar por 6, 7, 8 o 9.';
    }

    return null;
}

/**
 * Valida la fecha de nacimiento (formato date: AAAA-MM-DD).
 * Obligatoria, fecha válida, no posterior a hoy ni anterior a hace 120 años.
 * @param {string} fechaNacimiento
 * @returns {string|null} Mensaje de error o null si es válida.
 */
function validarFechaNacimiento(fechaNacimiento) {
    if (!fechaNacimiento) {
        return 'La fecha de nacimiento es obligatoria.';
    }

    const coincidencia = REGEX_FECHA_SOLA.exec(fechaNacimiento);
    if (!coincidencia) {
        return 'Introduce una fecha de nacimiento válida.';
    }

    const anio = Number(coincidencia[1]);
    const mes = Number(coincidencia[2]);
    const dia = Number(coincidencia[3]);

    const fecha = new Date(anio, mes - 1, dia);

    const esFechaReal =
        fecha.getFullYear() === anio &&
        fecha.getMonth() === mes - 1 &&
        fecha.getDate() === dia;

    if (!esFechaReal) {
        return 'La fecha de nacimiento no es válida.';
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (fecha > hoy) {
        return 'La fecha de nacimiento no puede ser posterior a hoy.';
    }

    const limiteMinimo = new Date(hoy);
    limiteMinimo.setFullYear(limiteMinimo.getFullYear() - MAX_ANIOS_NACIMIENTO);

    if (fecha < limiteMinimo) {
        return `La fecha de nacimiento no puede ser anterior a hace ${MAX_ANIOS_NACIMIENTO} años.`;
    }

    return null;
}

/**
 * Valida el campo opcional de observaciones (máximo 200 caracteres).
 * @param {string} observaciones
 * @returns {string|null} Mensaje de error o null si es válido.
 */
function validarObservaciones(observaciones) {
    if (!observaciones) {
        return null;
    }

    if (observaciones.length > MAX_LONGITUD_OBSERVACIONES) {
        return `Las observaciones no pueden superar los ${MAX_LONGITUD_OBSERVACIONES} caracteres.`;
    }

    return null;
}

/**
 * Valida todos los datos de una cita sin detenerse en el primer error y devuelve
 * el resultado junto con los errores por campo y los datos normalizados.
 * @param {object} datos - Objeto con los campos del formulario de cita.
 * @returns {{ esValido: boolean, errores: object, datosNormalizados: object }}
 */
export function validarDatosCita(datos = {}) {
    const datosNormalizados = {
        fechaCita: limpiarTexto(datos.fechaCita),
        nombre: limpiarTexto(datos.nombre),
        apellidos: limpiarTexto(datos.apellidos),
        dni: normalizarDniNie(datos.dni),
        telefono: normalizarTelefono(datos.telefono),
        fechaNacimiento: limpiarTexto(datos.fechaNacimiento),
        observaciones: limpiarTexto(datos.observaciones),
    };

    const errores = {};

    const errorFechaCita = validarFechaCita(datosNormalizados.fechaCita);
    if (errorFechaCita) {
        errores.fechaCita = errorFechaCita;
    }

    const errorNombre = validarNombreTexto(datosNormalizados.nombre, 'nombre');
    if (errorNombre) {
        errores.nombre = errorNombre;
    }

    const errorApellidos = validarNombreTexto(datosNormalizados.apellidos, 'apellidos');
    if (errorApellidos) {
        errores.apellidos = errorApellidos;
    }

    const errorDni = validarDniNie(datosNormalizados.dni);
    if (errorDni) {
        errores.dni = errorDni;
    }

    const errorTelefono = validarTelefono(datosNormalizados.telefono);
    if (errorTelefono) {
        errores.telefono = errorTelefono;
    }

    const errorFechaNacimiento = validarFechaNacimiento(datosNormalizados.fechaNacimiento);
    if (errorFechaNacimiento) {
        errores.fechaNacimiento = errorFechaNacimiento;
    }

    const errorObservaciones = validarObservaciones(datosNormalizados.observaciones);
    if (errorObservaciones) {
        errores.observaciones = errorObservaciones;
    }

    return {
        esValido: Object.keys(errores).length === 0,
        errores,
        datosNormalizados,
    };
}
