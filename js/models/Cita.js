/**
 * Modelo que representa una cita de la clínica DavanteDent.
 */
export class Cita {
    /**
     * Crea una nueva instancia de Cita.
     * @param {string} fechaCita - Fecha y hora en formato datetime-local (AAAA-MM-DDTHH:MM).
     * @param {string} nombre - Nombre del paciente.
     * @param {string} apellidos - Apellidos del paciente.
     * @param {string} dni - DNI o NIE normalizado.
     * @param {string} telefono - Teléfono de contacto (9 dígitos).
     * @param {string} fechaNacimiento - Fecha de nacimiento en formato date (AAAA-MM-DD).
     * @param {string} [observaciones=''] - Notas opcionales (máximo 200 caracteres).
     * @param {number|string} [id=Date.now()] - Identificador único generado por timestamp.
     */
    constructor(
        fechaCita,
        nombre,
        apellidos,
        dni,
        telefono,
        fechaNacimiento,
        observaciones = '',
        id = Date.now()
    ) {
        // Se guarda siempre como texto para evitar fallos de comparación con el DOM
        this.id = String(id || Date.now());
        this.fechaCita = fechaCita;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.dni = dni;
        this.telefono = telefono;
        this.fechaNacimiento = fechaNacimiento;
        this.observaciones = observaciones;
    }

    /**
     * Devuelve la fecha y hora de la cita en formato legible español: DD/MM/AAAA HH:MM.
     * @returns {string}
     */
    formatearFechaCita() {
        if (!this.fechaCita || !this.fechaCita.includes('T')) {
            return this.fechaCita || '';
        }

        const [fecha, hora] = this.fechaCita.split('T');
        const [anio, mes, dia] = fecha.split('-');
        const horaCorta = hora.slice(0, 5);

        return `${dia}/${mes}/${anio} ${horaCorta}`;
    }

    /**
     * Devuelve la fecha de nacimiento en formato legible español: DD/MM/AAAA.
     * @returns {string}
     */
    formatearFechaNacimiento() {
        if (!this.fechaNacimiento || !this.fechaNacimiento.includes('-')) {
            return this.fechaNacimiento || '';
        }

        const [anio, mes, dia] = this.fechaNacimiento.split('-');
        return `${dia}/${mes}/${anio}`;
    }
}
