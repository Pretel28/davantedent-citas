# DavanteDent - Gestión de Citas

> Proyecto académico del módulo **Desarrollo Web en Entorno Cliente (DAW)**.

## Descripción del proyecto

**DavanteDent - Gestión de Citas** es una aplicación web **100% cliente** desarrollada con **HTML5 semántico**, **CSS3 nativo** y **JavaScript Vanilla (ES6+)**, sin frameworks, librerías externas ni backend.

Está pensada para la recepción de una clínica dental (uso local e individual por puesto) y permite gestionar el registro diario de citas con **persistencia en las cookies del navegador** (`document.cookie`), utilizando módulos ES6 para mantener una separación clara de responsabilidades.

---

## Funcionalidades principales

- **Alta de citas**: formulario completo para registrar fecha y hora de la cita, nombre, apellidos, DNI/NIE, teléfono, fecha de nacimiento y observaciones opcionales, almacenando cada registro en la cookie `davantedent_citas`.
- **Listado de citas**: tabla dinámica con columna de orden correlativo, fechas formateadas al estándar español (`DD/MM/AAAA HH:MM` y `DD/MM/AAAA`) y un estado inicial de fila única con el texto **`dato vacío`** cuando no hay citas registradas.
- **Modificación de citas**: al pulsar **Modificar**, los datos se recuperan siempre desde la cookie mediante su identificador único oculto (`data-id` y campo `<input type="hidden">`), nunca leyendo el contenido visible de la tabla HTML. El formulario cambia a modo edición y conserva el `id` original al guardar los cambios.
- **Eliminación de citas**: borrado individual protegido con un diálogo de confirmación (`confirm`), actualizando la cookie y la tabla al instante (y restableciendo el formulario si se elimina la cita que estaba siendo editada).

---

## Estructura del proyecto

```text
davantedent-citas/
├── index.html                    # Maquetación semántica de vista única: cabecera, formulario, tabla y pie de contacto.
├── css/
│   └── styles.css                # Estilos responsivos, variables CSS (paleta clínica), tabla y estados visuales de error.
├── assets/
│   └── logo-davantedent.svg      # Logotipo vectorial corporativo de la clínica mostrado en la cabecera.
└── js/
    ├── models/
    │   └── Cita.js               # Clase Cita (POO): estructura del modelo, ID único por timestamp y formateo de fechas.
    ├── services/
    │   └── cookieStorage.js      # Persistencia CRUD en document.cookie (serialización JSON, codificación y reconstrucción de instancias).
    ├── validators/
    │   └── citaValidator.js      # Normalización y validación de todos los campos (fechas, textos, teléfono y DNI/NIE módulo 23).
    └── main.js                   # Controlador principal: gestión de eventos, delegación en tabla, renderizado seguro del DOM y flujo CRUD.
```

---

## Decisiones técnicas y de seguridad

- **Programación Orientada a Objetos (POO) e ID único con `Date.now()`**: cada cita se instancia a través de la clase `Cita`, que encapsula sus propiedades y métodos de formateo (`formatearFechaCita()` y `formatearFechaNacimiento()`). Al crearse una cita nueva, su identificador único se genera mediante el timestamp actual (`Date.now()`) y se normaliza como cadena para comparaciones fiables con los atributos `data-id` del DOM.
- **Límite de 200 caracteres en observaciones**: restringido tanto en HTML (`maxlength="200"`) como en el validador JavaScript para respetar el límite aproximado de **~4 KB por cookie** de los navegadores y evitar truncamientos o pérdidas de datos al serializar el listado en JSON.
- **Atributo `SameSite=Lax` y codificación segura en cookies**: la lista de citas se serializa con `JSON.stringify` y se codifica mediante `encodeURIComponent` antes de guardarse en `document.cookie` con `path=/`, caducidad de 30 días (`max-age`) y `SameSite=Lax`, reduciendo la exposición frente a ataques CSRF sin afectar a la navegación habitual.
- **Validación personalizada por eventos con `novalidate`**: el formulario incorpora `novalidate` para desactivar los mensajes nativos del navegador y centralizar la validación en JavaScript al evento `submit`. Se evalúan todos los campos en una sola pasada sin borrar lo introducido por el usuario, resaltando errores con mensajes claros en español y enfocando el primer campo inválido:
  - **DNI/NIE (módulo 23)**: elimina espacios y guiones, convierte a mayúsculas, valida el formato y verifica la letra oficial mediante el algoritmo módulo 23 (sustituyendo los prefijos `X`, `Y` y `Z` de NIE por `0`, `1` y `2`).
  - **Resto de campos**: comprueba fechas reales en calendario (cita no anterior al momento actual y máximo a 1 año vista; fecha de nacimiento no futura y máximo 120 años atrás), nombre y apellidos de 2 a 50 letras, y teléfono español de 9 dígitos que comience por `6`, `7`, `8` o `9`.
- **Prevención de XSS (`textContent` frente a `innerHTML`)**: tanto la tabla de citas como los mensajes de error se construyen exclusivamente mediante la API del DOM (`document.createElement`, `replaceChildren`) asignando cualquier dato del usuario con `textContent` en lugar de `innerHTML`, lo que impide la interpretación de código HTML o scripts inyectados.

---

## Cómo ejecutarlo en local

> **Aviso importante:** No abras `index.html` directamente desde el explorador de archivos usando el protocolo `file://`. Los navegadores modernos bloquean la carga de módulos ES6 (`<script type="module">`) bajo `file://` por políticas CORS y restringen o deshabilitan el almacenamiento de cookies (`document.cookie`) en archivos locales.

Ejecuta el proyecto a través de un servidor HTTP local con cualquiera de estas opciones:

### Opción 1: Live Server (VS Code)

1. Abre la carpeta del proyecto en Visual Studio Code.
2. Haz clic derecho sobre `index.html` y selecciona **Open with Live Server**.

### Opción 2: Servidor HTTP integrado de Python

Desde la terminal, en la raíz del proyecto, ejecuta:

```bash
python -m http.server 5500
```

Después, abre en tu navegador:

```text
http://localhost:5500
```
