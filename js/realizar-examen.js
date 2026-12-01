import {
    cargarDatosIniciales,
    obtenerExamenes,
    obtenerResultados,
    guardarResultados
} from "./storage.js";
import { calcularHoraFin, borrarHoraInicio, hayIntentoIniciado } from "./temporizador-persistente.js";
import { obtenerDisponibilidad } from "./programacion-examenes.js";
import { iniciarNavegacion, obtenerPendientes } from "./navegacion-preguntas.js";
import { crearCopiaRevision } from "./revision-respuestas.js";
import { crearNotificacion } from "./notificaciones.js";
import { prepararExamenAleatorio, olvidarOrden } from "./orden-aleatorio.js";
import { iniciarBarraProgreso } from "./barra-progreso.js";
import "../components/pregunta.js";

const CLAVE_ESTUDIANTE = "acme_estudiante";
const CLAVE_RESULTADO = "acme_ultimo_resultado";

const parametros = new URLSearchParams(window.location.search);
const examenId = parametros.get("examen");

const tituloExamen = document.getElementById("tituloExamen");
const totalPreguntas = document.getElementById("totalPreguntas");
const porcentajeAprobacion = document.getElementById("porcentajeAprobacion");
const nombreEstudiante = document.getElementById("nombreEstudiante");
const reloj = document.getElementById("reloj");
const formulario = document.getElementById("formExamen");
const contenedor = document.getElementById("preguntas");
const barraProgreso = document.getElementById("barraProgreso");

let examen = null;
let estudiante = null;
let claveIntento = "";
let finalizado = false;
let temporizador = null;
let horaFin = 0;

// Aquí guardamos los elementos <acme-pregunta> para leer sus respuestas al final
const elementosPregunta = [];

// Convierte segundos a formato mm:ss
function formatearTiempo(segundos) {
    const minutos = Math.floor(segundos / 60);
    const resto = segundos % 60;

    return String(minutos).padStart(2, "0") + ":" + String(resto).padStart(2, "0");
}

function actualizarReloj() {
    // Se calcula con la hora real, así el reloj no se atrasa
    const restante = Math.max(0, Math.ceil((horaFin - Date.now()) / 1000));

    reloj.textContent = formatearTiempo(restante);

    // En el último minuto el reloj se pone en rojo
    reloj.classList.toggle("poco-tiempo", restante <= 60);

    if (restante === 0) {
        finalizarExamen();
    }
}

function iniciarReloj() {
    // La hora de inicio queda guardada en localStorage (temporizador-persistente.js),
    // así que recargar la página no reinicia el tiempo
    horaFin = calcularHoraFin(claveIntento, examen.tiempo);

    actualizarReloj();
    temporizador = setInterval(actualizarReloj, 500);
}

function mostrarPreguntas() {
    examen.preguntas.forEach((pregunta, indice) => {
        const elemento = document.createElement("acme-pregunta");

        elemento.pregunta = pregunta;
        elemento.numero = indice + 1;

        contenedor.appendChild(elemento);
        elementosPregunta.push(elemento);
    });
}

// Revisa las respuestas, guarda el resultado y pasa a la página final
function finalizarExamen() {
    if (finalizado) {
        return;
    }

    finalizado = true;
    clearInterval(temporizador);

    let correctas = 0;
    const respuestasDadas = [];

    examen.preguntas.forEach((pregunta, indice) => {
        const seleccionada = elementosPregunta[indice].respuestaSeleccionada;
        const correcta = pregunta.respuestas.find(r => r.correcta);

        respuestasDadas.push({ preguntaId: pregunta.id, respuestaId: seleccionada });

        if (correcta && seleccionada === correcta.id) {
            correctas++;
        }
    });

    const total = examen.preguntas.length;
    const porcentaje = Math.round((correctas / total) * 10000) / 100;

    const resultado = {
        id: "RES" + Date.now(),
        examenId: examen.id,
        examenTitulo: examen.titulo,
        identificacion: estudiante.identificacion,
        nombre: estudiante.nombre,
        totalPreguntas: total,
        correctas: correctas,
        porcentaje: porcentaje,
        porcentajeAprobacion: examen.porcentajeAprobacion,
        aprobado: porcentaje >= examen.porcentajeAprobacion,
        fecha: new Date().toISOString(),
        respuestas: respuestasDadas,
        revision: crearCopiaRevision(examen, respuestasDadas)
    };

    const resultados = obtenerResultados();
    resultados.push(resultado);
    guardarResultados(resultados);
    crearNotificacion(resultado.nombre + " finalizó " + resultado.examenTitulo +
        " (" + resultado.porcentaje + "%).", "resultados.html");

    sessionStorage.setItem(CLAVE_RESULTADO, resultado.id);

    // Se borran los datos del intento para que no se pueda volver atrás
    sessionStorage.removeItem(CLAVE_ESTUDIANTE);
    borrarHoraInicio(claveIntento);
    olvidarOrden(claveIntento);

    window.location.href = "resultado-examen.html";
}

function terminarManual(evento) {
    evento.preventDefault();

    const pendientes = obtenerPendientes(elementosPregunta);

    if (pendientes.length > 0) {
        const texto = "Tienes " + pendientes.length + " pregunta(s) sin responder (números: " +
            pendientes.join(", ") + "). ¿Quieres terminar el examen de todas formas?";

        if (!confirm(texto)) {
            return;
        }
    }

    finalizarExamen();
}

async function iniciar() {
    await cargarDatosIniciales();

    examen = obtenerExamenes().find(e => e.id === examenId);

    if (!examen) {
        window.location.href = "resolver-examenes.html";
        return;
    }

    estudiante = JSON.parse(sessionStorage.getItem(CLAVE_ESTUDIANTE));

    // Si no pasó por el formulario de datos, se le pide primero
    if (!estudiante || estudiante.examenId !== examen.id) {
        window.location.href = "datos-estudiante.html?examen=" + encodeURIComponent(examen.id);
        return;
    }

    tituloExamen.textContent = examen.titulo;
    totalPreguntas.textContent = examen.preguntas.length;
    porcentajeAprobacion.textContent = examen.porcentajeAprobacion + "%";
    nombreEstudiante.textContent = estudiante.nombre;

    // Un intento se identifica por el examen y el estudiante
    claveIntento = examen.id + "_" + estudiante.identificacion;

    // Solo se puede comenzar si está disponible (un intento ya iniciado puede continuar)
    if (!hayIntentoIniciado(claveIntento) && obtenerDisponibilidad(examen) !== "disponible") {
        window.location.href = "resolver-examenes.html";
        return;
    }

    // Preguntas y respuestas en orden aleatorio (se conserva si se recarga la página)
    examen = prepararExamenAleatorio(examen, claveIntento);

    mostrarPreguntas();
    iniciarBarraProgreso(barraProgreso, elementosPregunta);
    iniciarNavegacion(document.getElementById("navegacion"), elementosPregunta);
    iniciarReloj();

    formulario.addEventListener("submit", terminarManual);
}

iniciar();
