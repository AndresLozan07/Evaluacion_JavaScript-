import { cargarDatosIniciales, obtenerResultados } from "./storage.js";
import { protegerPagina } from "./auth.js";
import { numerarIntentos, ordenarMasRecientes, filtrarHistorial } from "./historial-intentos.js";
import { calcularEstadisticas, estadisticasPorExamen } from "./estadisticas-resultados.js";
import { exportarResultadosCSV, exportarResultadosJSON } from "./exportar-resultados.js";
import { registrarActividad } from "./registro-actividad.js";
import { actualizarContador } from "./notificaciones.js";
import "../components/header.js";
import "../components/tabla-resultados.js";
import "../components/panel-estadisticas.js";

const campoBusqueda = document.getElementById("buscarResultado");
const filtroExamen = document.getElementById("filtroExamenResultado");
const filtroEstado = document.getElementById("filtroEstadoResultado");
const botonLimpiar = document.getElementById("botonLimpiarResultados");
const botonCSV = document.getElementById("botonExportarCSV");
const botonJSON = document.getElementById("botonExportarJSON");
const panel = document.getElementById("panelEstadisticas");
const tabla = document.getElementById("tablaResultados");
const contador = document.getElementById("contadorResultados");
const mensaje = document.getElementById("mensaje");

let temporizadorMensaje = null;

// Resultados que se ven en pantalla (con los filtros aplicados).
// Son los mismos que usan las estadísticas y la exportación.
let visibles = [];

function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = "mensaje " + tipo;

    clearTimeout(temporizadorMensaje);
    temporizadorMensaje = setTimeout(() => {
        mensaje.textContent = "";
        mensaje.className = "mensaje";
    }, 4000);
}

// Llena la lista de exámenes con los que tienen resultados
function llenarFiltroExamenes(resultados) {
    const examenes = {};

    resultados.forEach(r => {
        examenes[r.examenId] = r.examenTitulo;
    });

    Object.keys(examenes).forEach(id => {
        const opcion = document.createElement("option");
        opcion.value = id;
        opcion.textContent = examenes[id];
        filtroExamen.appendChild(opcion);
    });
}

function mostrarResultados() {
    // Primero se numeran los intentos con TODOS los resultados, así el número no cambia al filtrar
    const todos = numerarIntentos(obtenerResultados());
    const hayFiltros = campoBusqueda.value.trim() !== "" || filtroExamen.value !== "" || filtroEstado.value !== "";

    const filtrados = filtrarHistorial(todos, campoBusqueda.value, filtroExamen.value, filtroEstado.value);
    visibles = ordenarMasRecientes(filtrados);

    panel.resumen = calcularEstadisticas(visibles);
    panel.porExamen = estadisticasPorExamen(visibles);

    tabla.mensajeVacio = hayFiltros ? "Ningún resultado coincide con los filtros." : "Todavía no hay resultados registrados.";
    tabla.resultados = visibles;

    contador.textContent = "Mostrando " + visibles.length + " de " + todos.length + " intentos";
}

function exportar(funcionExportar, nombreFormato) {
    if (visibles.length === 0) {
        mostrarMensaje("No hay resultados para exportar.", "error");
        return;
    }

    funcionExportar(visibles);
    registrarActividad("Exportó resultados", nombreFormato + ": " + visibles.length);
    mostrarMensaje("Se descargó el archivo " + nombreFormato + " con " + visibles.length + " resultados.", "exito");
}

async function iniciar() {
    await cargarDatosIniciales();

    if (!protegerPagina()) {
        return;
    }

    actualizarContador();
    llenarFiltroExamenes(obtenerResultados());
    mostrarResultados();

    campoBusqueda.addEventListener("input", mostrarResultados);
    filtroExamen.addEventListener("change", mostrarResultados);
    filtroEstado.addEventListener("change", mostrarResultados);

    botonLimpiar.addEventListener("click", () => {
        campoBusqueda.value = "";
        filtroExamen.value = "";
        filtroEstado.value = "";
        mostrarResultados();
    });

    botonCSV.addEventListener("click", () => exportar(exportarResultadosCSV, "CSV"));
    botonJSON.addEventListener("click", () => exportar(exportarResultadosJSON, "JSON"));
}

iniciar();
