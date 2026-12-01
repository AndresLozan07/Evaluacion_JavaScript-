import { cargarDatosIniciales, obtenerResultados } from "./storage.js";
import { obtenerIntentosDeEstudiante } from "./historial-intentos.js";
import { formatearFecha } from "./utilidades.js";
import { iniciarRevision } from "./revision-respuestas.js";

const CLAVE_RESULTADO = "acme_ultimo_resultado";

const nombreEstudiante = document.getElementById("nombreEstudiante");
const idEstudiante = document.getElementById("idEstudiante");
const tituloExamen = document.getElementById("tituloExamen");
const correctas = document.getElementById("correctas");
const porcentaje = document.getElementById("porcentaje");
const necesario = document.getElementById("necesario");
const mensajeResultado = document.getElementById("mensajeResultado");
const numeroIntento = document.getElementById("numeroIntento");
const listaIntentos = document.getElementById("listaIntentos");

// Muestra el número de intento y la lista de intentos del estudiante en este examen
function mostrarHistorial(resultado) {
    const intentos = obtenerIntentosDeEstudiante(resultado.identificacion, resultado.examenId);
    const actual = intentos.find(i => i.id === resultado.id);

    numeroIntento.textContent = actual ? actual.intento : 1;
    listaIntentos.innerHTML = "";

    intentos.forEach(intento => {
        const item = document.createElement("li");

        item.textContent = "Intento " + intento.intento + " - " + formatearFecha(intento.fecha) +
            " - " + intento.porcentaje + "% - " + (intento.aprobado ? "Aprobado" : "Reprobado");

        if (intento.id === resultado.id) {
            item.className = "intento-actual";
            item.textContent += " (este intento)";
        }

        listaIntentos.appendChild(item);
    });
}

async function iniciar() {
    await cargarDatosIniciales();

    const id = sessionStorage.getItem(CLAVE_RESULTADO);
    const resultado = obtenerResultados().find(r => r.id === id);

    // Si alguien entra directo a esta página, no hay resultado que mostrar
    if (!resultado) {
        window.location.href = "resolver-examenes.html";
        return;
    }

    nombreEstudiante.textContent = resultado.nombre;
    idEstudiante.textContent = resultado.identificacion;
    tituloExamen.textContent = resultado.examenTitulo;
    correctas.textContent = resultado.correctas + " de " + resultado.totalPreguntas;
    porcentaje.textContent = resultado.porcentaje + "%";
    necesario.textContent = resultado.porcentajeAprobacion + "%";

    mostrarHistorial(resultado);
    iniciarRevision(resultado);

    if (resultado.aprobado) {
        mensajeResultado.textContent = "¡Felicidades, aprobaste el examen!";
        mensajeResultado.className = "resultado aprobado";
    } else {
        mensajeResultado.textContent = "No aprobaste el examen. ¡Sigue practicando!";
        mensajeResultado.className = "resultado reprobado";
    }
}

iniciar();
