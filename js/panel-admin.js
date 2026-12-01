// Panel de administración con el resumen general
import { cargarDatosIniciales, obtenerUsuarios, obtenerExamenes, obtenerResultados } from "./storage.js";
import { protegerPagina, obtenerSesion } from "./auth.js";
import { estaActivo } from "./estado-usuarios.js";
import { ESTADOS, obtenerEstado } from "./estados-examen.js";
import { obtenerDisponibilidad, textoProgramacion } from "./programacion-examenes.js";
import { calcularEstadisticas } from "./estadisticas-resultados.js";
import { ordenarMasRecientes } from "./historial-intentos.js";
import { obtenerBanco } from "./banco-preguntas.js";
import { obtenerActividad } from "./registro-actividad.js";
import { actualizarContador, contarNoLeidas } from "./notificaciones.js";
import { formatearFecha } from "./utilidades.js";
import { crearElemento } from "./interfaz.js";
import "../components/header.js";

function mostrarTarjetas(idContenedor, datos) {
    const contenedor = document.getElementById(idContenedor);

    datos.forEach(([etiqueta, cantidad, enlace]) => {
        const tarjeta = crearElemento("a", undefined, "dato-panel");

        tarjeta.href = enlace;
        tarjeta.appendChild(crearElemento("strong", String(cantidad)));
        tarjeta.appendChild(crearElemento("span", etiqueta));
        contenedor.appendChild(tarjeta);
    });
}

function mostrarLista(idLista, textos, textoVacio) {
    const lista = document.getElementById(idLista);

    (textos.length ? textos : [textoVacio]).forEach(texto => lista.appendChild(crearElemento("li", texto)));
}

function mostrarResumen() {
    const usuarios = obtenerUsuarios();
    const examenes = obtenerExamenes();
    const resultados = obtenerResultados();
    const activos = usuarios.filter(estaActivo).length;
    const estadisticas = calcularEstadisticas(resultados);

    mostrarTarjetas("resumenGeneral", [
        ["Usuarios activos", activos, "usuarios.html"],
        ["Usuarios inactivos", usuarios.length - activos, "usuarios.html"],
        ["Exámenes", examenes.length, "examenes.html"],
        ["Preguntas en exámenes", examenes.reduce((suma, e) => suma + e.preguntas.length, 0), "examenes.html"],
        ["Preguntas en el banco", obtenerBanco().length, "banco.html"],
        ["Intentos", estadisticas.total, "resultados.html"],
        ["% aprobados", estadisticas.porcentajeAprobados + "%", "resultados.html"],
        ["Avisos sin leer", contarNoLeidas(), "notificaciones.html"]
    ]);

    mostrarTarjetas("resumenEstados", Object.keys(ESTADOS).map(estado =>
        [ESTADOS[estado], examenes.filter(e => obtenerEstado(e) === estado).length, "examenes.html"]
    ));

    mostrarLista("listaProgramados",
        examenes.filter(e => obtenerDisponibilidad(e) === "programado")
            .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio))
            .map(e => e.titulo + " - " + textoProgramacion(e)),
        "No hay exámenes programados.");

    mostrarLista("listaUltimosIntentos",
        ordenarMasRecientes(resultados).slice(0, 5).map(r =>
            formatearFecha(r.fecha) + " - " + r.nombre + " - " + r.examenTitulo + " - " + r.porcentaje + "%"),
        "Todavía no hay intentos.");

    mostrarLista("listaUltimaActividad",
        obtenerActividad().slice(0, 5).map(a =>
            formatearFecha(a.fecha) + " - " + a.usuario + ": " + a.accion + (a.detalle ? " (" + a.detalle + ")" : "")),
        "Todavía no hay actividad registrada.");
}

async function iniciar() {
    await cargarDatosIniciales();

    if (!protegerPagina()) {
        return;
    }

    document.getElementById("saludo").textContent = obtenerSesion().nombre;
    actualizarContador();
    mostrarResumen();
}

iniciar();
