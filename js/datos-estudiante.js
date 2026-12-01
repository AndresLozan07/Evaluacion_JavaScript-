import { cargarDatosIniciales, obtenerExamenes } from "./storage.js";
import { validarEstudiante, marcarCampoInvalido } from "./validaciones-formularios.js";
import { mostrarInstrucciones, validarAceptacion } from "./instrucciones-examen.js";
import { obtenerDisponibilidad } from "./programacion-examenes.js";

const CLAVE_ESTUDIANTE = "acme_estudiante";

const parametros = new URLSearchParams(window.location.search);
const examenId = parametros.get("examen");

const formulario = document.getElementById("formEstudiante");
const nombreExamen = document.getElementById("nombreExamen");
const campoIdentificacion = document.getElementById("identificacion");
const campoNombre = document.getElementById("nombre");
const mensaje = document.getElementById("mensaje");

async function iniciar() {
    await cargarDatosIniciales();

    const examen = obtenerExamenes().find(e => e.id === examenId);

    // Si el examen no existe o no está disponible, se vuelve a la lista
    if (!examen || obtenerDisponibilidad(examen) !== "disponible") {
        window.location.href = "resolver-examenes.html";
        return;
    }

    nombreExamen.textContent = examen.titulo;
    mostrarInstrucciones(document.getElementById("contenidoInstrucciones"), examen);

    formulario.addEventListener("submit", evento => {
        evento.preventDefault();

        const identificacion = campoIdentificacion.value.trim();
        const nombre = campoNombre.value.trim();

        const error = validarEstudiante(identificacion, nombre) || validarAceptacion();

        if (error) {
            mensaje.textContent = error.mensaje;
            mensaje.className = "mensaje error";
            marcarCampoInvalido(error.campo);
            return;
        }

        // Se revisa otra vez por si se cerró mientras leía las instrucciones
        const actual = obtenerExamenes().find(e => e.id === examen.id);

        if (!actual || obtenerDisponibilidad(actual) !== "disponible") {
            mensaje.textContent = "El examen ya no está disponible.";
            mensaje.className = "mensaje error";
            return;
        }

        // Guardamos los datos para usarlos en el examen y en el resultado
        const estudiante = {
            identificacion: identificacion,
            nombre: nombre,
            examenId: examen.id
        };

        sessionStorage.setItem(CLAVE_ESTUDIANTE, JSON.stringify(estudiante));

        window.location.href = "realizar-examen.html?examen=" + encodeURIComponent(examen.id);
    });
}

iniciar();
