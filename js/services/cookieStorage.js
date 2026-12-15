import { Cita } from '../models/Cita.js';

const NOMBRE_COOKIE = 'davantedent_citas';
const MAX_AGE_SEGUNDOS = 30 * 24 * 60 * 60; // 30 días en segundos

/**
 * Lee las citas almacenadas en la cookie del navegador y las reconstruye como instancias de Cita.
 * Si la cookie no existe o contiene datos corruptos, devuelve un array vacío.
 * @returns {Cita[]}
 */
export function obtenerCitas() {
    const cookies = document.cookie ? document.cookie.split(';') : [];
    const prefijo = `${NOMBRE_COOKIE}=`;
    let valorCodificado = null;

    for (const cookie of cookies) {
        const cookieLimpia = cookie.trim();
        if (cookieLimpia.startsWith(prefijo)) {
            valorCodificado = cookieLimpia.slice(prefijo.length);
            break;
        }
    }

    if (!valorCodificado) {
        return [];
    }

    try {
        const jsonTexto = decodeURIComponent(valorCodificado);
        const datos = JSON.parse(jsonTexto);

        if (!Array.isArray(datos)) {
            return [];
        }

        return datos.map(
            (item) =>
                new Cita(
                    item.fechaCita,
                    item.nombre,
                    item.apellidos,
                    item.dni,
                    item.telefono,
                    item.fechaNacimiento,
                    item.observaciones,
                    item.id
                )
        );
    } catch (error) {
        console.error('Error al leer o parsear la cookie de citas:', error);
        return [];
    }
}

/**
 * Serializa el listado de citas y lo guarda en document.cookie con codificación segura.
 * @param {Cita[]} citas - Array de instancias de Cita.
 */
export function guardarCitas(citas) {
    const jsonTexto = JSON.stringify(citas);
    const valorCodificado = encodeURIComponent(jsonTexto);
    document.cookie = `${NOMBRE_COOKIE}=${valorCodificado}; path=/; max-age=${MAX_AGE_SEGUNDOS}; SameSite=Lax`;
}

/**
 * Busca una cita concreta leyendo siempre desde la cookie mediante su identificador.
 * @param {string|number} id - Identificador único de la cita.
 * @returns {Cita|null}
 */
export function obtenerCitaPorId(id) {
    const citas = obtenerCitas();
    const idBuscado = String(id);
    return citas.find((cita) => cita.id === idBuscado) || null;
}

/**
 * Guarda una cita nueva o actualiza una existente si coincide su id (conservando ese id).
 * @param {Cita} cita - Instancia de Cita a guardar o actualizar.
 */
export function guardarOActualizarCita(cita) {
    const citas = obtenerCitas();
    const idBuscado = String(cita.id);
    const indice = citas.findIndex((item) => item.id === idBuscado);

    if (indice !== -1) {
        citas[indice] = cita;
    } else {
        citas.push(cita);
    }

    guardarCitas(citas);
}

/**
 * Elimina una cita por su identificador y actualiza la cookie.
 * @param {string|number} id - Identificador único de la cita a eliminar.
 */
export function eliminarCitaPorId(id) {
    const citas = obtenerCitas();
    const idBuscado = String(id);
    const citasActualizadas = citas.filter((cita) => cita.id !== idBuscado);
    guardarCitas(citasActualizadas);
}
