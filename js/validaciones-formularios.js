import { normalizarTexto } from "./utilidades.js";

const REGEX_SOLO_NUMEROS = /^[0-9]+$/;
const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' ]+$/;
const REGEX_CODIGO = /^[A-Za-z0-9_-]+$/;

// Cada validación devuelve null si todo está bien,
// o un objeto { campo, mensaje } con el primer error que encontró.
// "campo" es el id del input para poder marcarlo.
function crearError(campo, mensaje) {
    return { campo: campo, mensaje: mensaje };
}

function identificacionValida(texto) {
    return REGEX_SOLO_NUMEROS.test(texto) && texto.length >= 5 && texto.length <= 12;
}

function nombreValido(texto) {
    return texto.length >= 3 && texto.length <= 60 && REGEX_NOMBRE.test(texto);
}

// ===== Usuarios =====

const CAMPOS_USUARIO = [
    { propiedad: "identificacion", campo: "identificacion" },
    { propiedad: "nombre", campo: "nombre" },
    { propiedad: "email", campo: "correo" },
    { propiedad: "telefono", campo: "telefono" },
    { propiedad: "cargo", campo: "cargo" },
    { propiedad: "contrasena", campo: "contrasena" }
];

function validarUsuario(datos, usuarios, idEnEdicion) {
    const vacio = CAMPOS_USUARIO.find(c => datos[c.propiedad] === "");

    if (vacio) {
        return crearError(vacio.campo, "Todos los campos son obligatorios.");
    }

    if (!identificacionValida(datos.identificacion)) {
        return crearError("identificacion", "La identificación debe tener solo números (entre 5 y 12 dígitos).");
    }

    if (!nombreValido(datos.nombre)) {
        return crearError("nombre", "El nombre solo puede tener letras y espacios (mínimo 3 caracteres).");
    }

    if (!REGEX_CORREO.test(datos.email)) {
        return crearError("correo", "Escribe un correo válido, por ejemplo nombre@correo.com.");
    }

    if (!REGEX_SOLO_NUMEROS.test(datos.telefono) || datos.telefono.length < 7 || datos.telefono.length > 10) {
        return crearError("telefono", "El teléfono debe tener solo números (entre 7 y 10 dígitos).");
    }

    if (datos.contrasena.length < 6) {
        return crearError("contrasena", "La contraseña debe tener al menos 6 caracteres.");
    }

    // Registros duplicados: se ignora el propio usuario cuando se está editando
    const otros = usuarios.filter(u => u.id !== idEnEdicion);

    if (otros.some(u => String(u.identificacion) === datos.identificacion)) {
        return crearError("identificacion", "Ya existe un usuario con esa identificación.");
    }

    if (otros.some(u => u.email.toLowerCase() === datos.email.toLowerCase())) {
        return crearError("correo", "Ya existe un usuario con ese correo.");
    }

    return null;
}

// ===== Exámenes =====
// tiempo y porcentaje llegan como texto (tal cual están en el formulario)

function validarExamen(datos, examenes, idEnEdicion) {
    if (datos.codigo === "" || datos.titulo === "" || datos.descripcion === "" ||
        datos.tiempo === "" || datos.porcentaje === "") {
        const vacio = ["codigo", "titulo", "tiempo", "porcentaje", "descripcion"].find(c => datos[c] === "");

        return crearError(vacio, "Completa todos los campos del examen.");
    }

    if (!REGEX_CODIGO.test(datos.codigo) || datos.codigo.length > 30) {
        return crearError("codigo", "El código solo puede tener letras, números, guiones y guion bajo (sin espacios).");
    }

    if (datos.titulo.length < 3) {
        return crearError("titulo", "El título debe tener al menos 3 caracteres.");
    }

    const tiempo = Number(datos.tiempo);

    if (!Number.isInteger(tiempo) || tiempo < 1 || tiempo > 300) {
        return crearError("tiempo", "El tiempo debe ser un número entero de minutos entre 1 y 300.");
    }

    const porcentaje = Number(datos.porcentaje);

    if (Number.isNaN(porcentaje) || porcentaje < 0 || porcentaje > 100) {
        return crearError("porcentaje", "El porcentaje de aprobación debe estar entre 0 y 100.");
    }

    const codigoRepetido = examenes.some(e =>
        e.id !== idEnEdicion && e.codigo.toLowerCase() === datos.codigo.toLowerCase()
    );

    if (codigoRepetido) {
        return crearError("codigo", "Ya existe un examen con ese código.");
    }

    return null;
}

// ===== Preguntas =====
// datos = { descripcion, respuestas: [texto1, texto2, texto3, texto4], marcada: 1 a 4 o null }
// preguntasDelExamen son las preguntas que ya tiene el examen

function validarPregunta(datos, preguntasDelExamen, idEnEdicion) {
    if (datos.descripcion === "") {
        return crearError("pregunta", "Escribe la descripción de la pregunta.");
    }

    if (datos.descripcion.length < 5) {
        return crearError("pregunta", "La pregunta debe tener al menos 5 caracteres.");
    }

    const preguntaRepetida = preguntasDelExamen.some(p =>
        p.id !== idEnEdicion && normalizarTexto(p.descripcion) === normalizarTexto(datos.descripcion)
    );

    if (preguntaRepetida) {
        return crearError("pregunta", "Este examen ya tiene una pregunta igual.");
    }

    const conTexto = datos.respuestas.filter(texto => texto !== "");

    if (conTexto.length < 2) {
        const primeraVacia = datos.respuestas.findIndex(texto => texto === "");

        return crearError("respuesta" + (primeraVacia + 1), "La pregunta necesita al menos 2 respuestas.");
    }

    // Las respuestas de una misma pregunta no se pueden repetir
    const vistas = [];

    for (let i = 0; i < datos.respuestas.length; i++) {
        const texto = normalizarTexto(datos.respuestas[i]);

        if (texto === "") {
            continue;
        }

        if (vistas.includes(texto)) {
            return crearError("respuesta" + (i + 1), "Las respuestas de una pregunta no pueden repetirse.");
        }

        vistas.push(texto);
    }

    if (datos.marcada === null || datos.respuestas[datos.marcada - 1] === "") {
        return crearError("", "Marca cuál es la respuesta correcta (debe tener texto).");
    }

    return null;
}

// ===== Datos del estudiante =====

function validarEstudiante(identificacion, nombre) {
    if (identificacion === "" || nombre === "") {
        return crearError(identificacion === "" ? "identificacion" : "nombre", "Completa tu identificación y tu nombre.");
    }

    if (!identificacionValida(identificacion)) {
        return crearError("identificacion", "La identificación debe tener solo números (entre 5 y 12 dígitos).");
    }

    if (!nombreValido(nombre)) {
        return crearError("nombre", "El nombre solo puede tener letras y espacios (mínimo 3 caracteres).");
    }

    return null;
}

// Marca el campo con error (borde rojo), pone el cursor en él y quita la marca al escribir
function marcarCampoInvalido(idCampo) {
    if (!idCampo) {
        return;
    }

    const campo = document.getElementById(idCampo);

    if (!campo) {
        return;
    }

    campo.classList.add("campo-invalido");
    campo.focus();

    const quitarMarca = () => campo.classList.remove("campo-invalido");

    campo.addEventListener("input", quitarMarca, { once: true });
    campo.addEventListener("change", quitarMarca, { once: true });
}

export {
    validarUsuario,
    validarExamen,
    validarPregunta,
    validarEstudiante,
    marcarCampoInvalido
};
