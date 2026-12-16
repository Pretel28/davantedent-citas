import { Cita } from './models/Cita.js';
import {
    obtenerCitas,
    obtenerCitaPorId,
    guardarOActualizarCita,
    eliminarCitaPorId,
} from './services/cookieStorage.js';
import { validarDatosCita } from './validators/citaValidator.js';

// Referencias a elementos principales del DOM
const seccionFormulario = document.querySelector('.seccion-formulario');
const formCita = document.getElementById('form-cita');
const formTitulo = document.getElementById('form-titulo');
const inputCitaId = document.getElementById('cita-id');
const btnGuardar = document.getElementById('btn-guardar');
const tbodyCitas = document.getElementById('tbody-citas');

// Relación entre los nombres de campo del validador, su input y su <span> de error
const CAMPOS_FORMULARIO = {
    fechaCita: {
        input: document.getElementById('fecha-cita'),
        error: document.getElementById('error-fecha-cita'),
    },
    nombre: {
        input: document.getElementById('nombre'),
        error: document.getElementById('error-nombre'),
    },
    apellidos: {
        input: document.getElementById('apellidos'),
        error: document.getElementById('error-apellidos'),
    },
    dni: {
        input: document.getElementById('dni'),
        error: document.getElementById('error-dni'),
    },
    telefono: {
        input: document.getElementById('telefono'),
        error: document.getElementById('error-telefono'),
    },
    fechaNacimiento: {
        input: document.getElementById('fecha-nacimiento'),
        error: document.getElementById('error-fecha-nacimiento'),
    },
    observaciones: {
        input: document.getElementById('observaciones'),
        error: document.getElementById('error-observaciones'),
    },
};

/**
 * Elimina todos los estilos y mensajes de error visibles en el formulario.
 */
function limpiarErrores() {
    Object.values(CAMPOS_FORMULARIO).forEach(({ input, error }) => {
        input.classList.remove('input-error');
        error.textContent = '';
    });
}

/**
 * Muestra los mensajes de error devueltos por el validador sin borrar lo escrito
 * por el usuario y coloca el foco en el primer campo con error.
 * @param {object} errores - Objeto clave-mensaje con los errores de validación.
 */
function mostrarErrores(errores) {
    let primerCampoConError = null;

    Object.entries(errores).forEach(([nombreCampo, mensaje]) => {
        const campo = CAMPOS_FORMULARIO[nombreCampo];
        if (!campo) {
            return;
        }

        campo.input.classList.add('input-error');
        campo.error.textContent = mensaje;

        if (!primerCampoConError) {
            primerCampoConError = campo.input;
        }
    });

    if (primerCampoConError) {
        primerCampoConError.focus();
    }
}

/**
 * Restaura los indicadores visuales y el ID oculto del formulario al modo creación.
 */
function restaurarModoCreacion() {
    inputCitaId.value = '';
    limpiarErrores();
    formTitulo.textContent = 'Nueva cita';
    btnGuardar.textContent = 'Guardar cita';
}

/**
 * Crea una celda de tabla (<td>) asignando el texto de forma segura mediante textContent.
 * @param {string} texto
 * @returns {HTMLTableCellElement}
 */
function crearCelda(texto) {
    const td = document.createElement('td');
    td.textContent = texto;
    return td;
}

/**
 * Lee las citas desde la cookie y renderiza la tabla de forma segura (sin innerHTML).
 */
function mostrarCitas() {
    const citas = obtenerCitas();
    tbodyCitas.replaceChildren();

    if (citas.length === 0) {
        const filaVacia = document.createElement('tr');
        filaVacia.className = 'fila-vacia';

        const celdaVacia = document.createElement('td');
        celdaVacia.colSpan = 9;
        celdaVacia.textContent = 'dato vacío';

        filaVacia.appendChild(celdaVacia);
        tbodyCitas.appendChild(filaVacia);
        return;
    }

    citas.forEach((cita, index) => {
        const fila = document.createElement('tr');

        fila.appendChild(crearCelda(String(index + 1)));
        fila.appendChild(crearCelda(cita.formatearFechaCita()));
        fila.appendChild(crearCelda(cita.nombre));
        fila.appendChild(crearCelda(cita.apellidos));
        fila.appendChild(crearCelda(cita.dni));
        fila.appendChild(crearCelda(cita.telefono));
        fila.appendChild(crearCelda(cita.formatearFechaNacimiento()));
        fila.appendChild(crearCelda(cita.observaciones || '-'));

        const celdaAcciones = document.createElement('td');
        const contenedorAcciones = document.createElement('div');
        contenedorAcciones.className = 'acciones-tabla';

        const btnEditar = document.createElement('button');
        btnEditar.type = 'button';
        btnEditar.className = 'btn-editar';
        btnEditar.textContent = 'Modificar';
        btnEditar.dataset.id = cita.id;

        const btnEliminar = document.createElement('button');
        btnEliminar.type = 'button';
        btnEliminar.className = 'btn-eliminar';
        btnEliminar.textContent = 'Eliminar';
        btnEliminar.dataset.id = cita.id;

        contenedorAcciones.appendChild(btnEditar);
        contenedorAcciones.appendChild(btnEliminar);
        celdaAcciones.appendChild(contenedorAcciones);
        fila.appendChild(celdaAcciones);

        tbodyCitas.appendChild(fila);
    });
}

/**
 * Carga los datos de una cita en el formulario para editarla, recuperándolos
 * siempre desde la cookie a partir de su ID oculto.
 * @param {string} id - Identificador único de la cita.
 */
function cargarCitaEnFormulario(id) {
    const cita = obtenerCitaPorId(id);
    if (!cita) {
        return;
    }

    inputCitaId.value = cita.id;
    CAMPOS_FORMULARIO.fechaCita.input.value = cita.fechaCita;
    CAMPOS_FORMULARIO.nombre.input.value = cita.nombre;
    CAMPOS_FORMULARIO.apellidos.input.value = cita.apellidos;
    CAMPOS_FORMULARIO.dni.input.value = cita.dni;
    CAMPOS_FORMULARIO.telefono.input.value = cita.telefono;
    CAMPOS_FORMULARIO.fechaNacimiento.input.value = cita.fechaNacimiento;
    CAMPOS_FORMULARIO.observaciones.input.value = cita.observaciones;

    limpiarErrores();
    formTitulo.textContent = 'Modificar cita';
    btnGuardar.textContent = 'Guardar cambios';

    const destinoScroll = seccionFormulario || formCita;
    destinoScroll.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Maneja el envío del formulario: valida los datos, muestra errores si los hay
 * o guarda/actualiza la cita en la cookie y actualiza la tabla.
 * @param {SubmitEvent} event
 */
function manejarEnvioFormulario(event) {
    event.preventDefault();

    const datosFormulario = {
        fechaCita: CAMPOS_FORMULARIO.fechaCita.input.value,
        nombre: CAMPOS_FORMULARIO.nombre.input.value,
        apellidos: CAMPOS_FORMULARIO.apellidos.input.value,
        dni: CAMPOS_FORMULARIO.dni.input.value,
        telefono: CAMPOS_FORMULARIO.telefono.input.value,
        fechaNacimiento: CAMPOS_FORMULARIO.fechaNacimiento.input.value,
        observaciones: CAMPOS_FORMULARIO.observaciones.input.value,
    };

    const { esValido, errores, datosNormalizados } = validarDatosCita(datosFormulario);

    if (!esValido) {
        limpiarErrores();
        mostrarErrores(errores);
        return;
    }

    const cita = new Cita(
        datosNormalizados.fechaCita,
        datosNormalizados.nombre,
        datosNormalizados.apellidos,
        datosNormalizados.dni,
        datosNormalizados.telefono,
        datosNormalizados.fechaNacimiento,
        datosNormalizados.observaciones,
        inputCitaId.value
    );

    guardarOActualizarCita(cita);
    formCita.reset();
    mostrarCitas();
}

/**
 * Maneja el evento reset del formulario restaurando el estado inicial.
 */
function manejarResetFormulario() {
    restaurarModoCreacion();
}

/**
 * Gestiona por delegación de eventos los clics en los botones de editar y eliminar.
 * @param {MouseEvent} event
 */
function manejarClickTabla(event) {
    const btnEditar = event.target.closest('.btn-editar');
    if (btnEditar) {
        cargarCitaEnFormulario(btnEditar.dataset.id);
        return;
    }

    const btnEliminar = event.target.closest('.btn-eliminar');
    if (btnEliminar) {
        const id = btnEliminar.dataset.id;
        const confirmado = confirm('¿Seguro que deseas eliminar esta cita?');
        if (!confirmado) {
            return;
        }

        eliminarCitaPorId(id);

        if (inputCitaId.value === id) {
            formCita.reset();
        }

        mostrarCitas();
    }
}

// Inicialización de la aplicación cuando el DOM está listo
document.addEventListener('DOMContentLoaded', () => {
    mostrarCitas();

    formCita.addEventListener('submit', manejarEnvioFormulario);
    formCita.addEventListener('reset', manejarResetFormulario);
    tbodyCitas.addEventListener('click', manejarClickTabla);
});
