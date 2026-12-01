import { cargarDatosIniciales, obtenerExamenes } from "./storage.js";
import { filtrarExamenes, leerFiltrosExamenes, iniciarBuscadorExamenes } from "./buscador-examenes.js";
import { ordenarExamenes, leerOrdenExamenes, iniciarOrdenamientoExamenes } from "./ordenar-examenes.js";
import { obtenerDisponibilidad, textoProgramacion } from "./programacion-examenes.js";
import {
    textoClasificacion, llenarFiltroCategorias, filtrarPorClasificacion,
    iniciarFiltrosClasificacion, leerFiltrosClasificacion
} from "./clasificacion.js";

const contenedor = document.getElementById("listaExamenes");
const contador = document.getElementById("contadorExamenes");

function crearTarjeta(examen) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta";

    const titulo = document.createElement("h3");
    titulo.textContent = examen.titulo;

    const descripcion = document.createElement("p");
    descripcion.textContent = examen.descripcion;

    const tiempo = document.createElement("p");
    tiempo.textContent = "Tiempo: " + examen.tiempo + " minutos";

    const aprobacion = document.createElement("p");
    aprobacion.textContent = "Porcentaje de aprobación: " + examen.porcentajeAprobacion + "%";

    const preguntas = document.createElement("p");
    preguntas.textContent = "Preguntas: " + examen.preguntas.length;

    const clasificacion = document.createElement("p");
    clasificacion.textContent = textoClasificacion(examen);

    const programacion = document.createElement("p");
    programacion.textContent = textoProgramacion(examen);

    // Si todavía no abre, se muestra un aviso en lugar del enlace
    let enlace;

    if (obtenerDisponibilidad(examen) === "programado") {
        enlace = document.createElement("p");
        enlace.className = "aviso-programado";
        enlace.textContent = "Todavía no está disponible";
    } else {
        enlace = document.createElement("a");
        enlace.className = "boton";
        enlace.textContent = "Presentar examen";
        enlace.href = "datos-estudiante.html?examen=" + encodeURIComponent(examen.id);
    }

    tarjeta.appendChild(titulo);
    tarjeta.appendChild(descripcion);
    tarjeta.appendChild(tiempo);
    tarjeta.appendChild(aprobacion);
    tarjeta.appendChild(preguntas);
    tarjeta.appendChild(clasificacion);
    tarjeta.appendChild(programacion);
    tarjeta.appendChild(enlace);

    return tarjeta;
}

function mostrarExamenes() {
    // Publicados con preguntas: los que ya abrieron y los programados
    const disponibles = obtenerExamenes().filter(e => obtenerDisponibilidad(e) !== "no-disponible");
    llenarFiltroCategorias("filtroCategoria", disponibles);

    // Buscador y orden elegidos por el estudiante
    const filtros = leerFiltrosExamenes();
    const clasificacion = leerFiltrosClasificacion();
    const filtrados = filtrarPorClasificacion(filtrarExamenes(disponibles, filtros.texto, ""),
        clasificacion.categoria, clasificacion.dificultad);
    const visibles = ordenarExamenes(filtrados, leerOrdenExamenes());

    contenedor.innerHTML = "";
    contador.textContent = "Mostrando " + visibles.length + " de " + disponibles.length + " exámenes";

    if (visibles.length === 0) {
        const vacio = document.createElement("p");
        vacio.className = "vacio";
        vacio.textContent = disponibles.length === 0
            ? "Por ahora no hay exámenes disponibles."
            : "Ningún examen coincide con la búsqueda.";
        contenedor.appendChild(vacio);
        return;
    }

    visibles.forEach(examen => {
        contenedor.appendChild(crearTarjeta(examen));
    });
}

async function iniciar() {
    await cargarDatosIniciales();

    iniciarOrdenamientoExamenes(mostrarExamenes);
    iniciarBuscadorExamenes(mostrarExamenes);
    iniciarFiltrosClasificacion("botonLimpiarFiltrosExamenes", mostrarExamenes);
    mostrarExamenes();

    // Revisa cada 15 segundos si algún examen abrió o cerró
    const resumir = () => obtenerExamenes().map(e => obtenerDisponibilidad(e)).join();
    let anterior = resumir();

    setInterval(() => {
        if (resumir() !== anterior) {
            anterior = resumir();
            mostrarExamenes();
        }
    }, 15000);
}

iniciar();
