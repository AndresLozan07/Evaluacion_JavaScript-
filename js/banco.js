// Script de la página banco.html
import { cargarDatosIniciales, obtenerExamenes } from "./storage.js";
import { protegerPagina } from "./auth.js";
import { obtenerBanco, agregarAlBanco, actualizarEnBanco, eliminarDelBanco } from "./banco-preguntas.js";
import { reunirPreguntas, buscarGruposDuplicados, confirmarSiHayParecidas, mostrarReporte } from "./preguntas-duplicadas.js";
import {
    llenarSugerenciasCategorias, llenarNiveles, llenarFiltroCategorias, textoClasificacion,
    filtrarPorClasificacion, iniciarFiltrosClasificacion, leerFiltrosClasificacion
} from "./clasificacion.js";
import { leerFormularioPregunta, armarPregunta, llenarFormularioPregunta } from "./formulario-pregunta.js";
import { validarPregunta, marcarCampoInvalido } from "./validaciones-formularios.js";
import { confirmarEliminacion } from "./confirmar-eliminacion.js";
import { registrarActividad } from "./registro-actividad.js";
import { actualizarContador } from "./notificaciones.js";
import { normalizarTexto } from "./utilidades.js";
import { mostrarMensaje, crearElemento, crearBoton } from "./interfaz.js";
import "../components/header.js";

const formulario = document.getElementById("formBanco");
const campoId = document.getElementById("preguntaId");
const campoBusqueda = document.getElementById("buscarPregunta");
const lista = document.getElementById("listaBanco");
const reporte = document.getElementById("reporteDuplicadas");

function limpiarFormulario() {
    formulario.reset();
    campoId.value = "";
    document.getElementById("tituloFormularioBanco").textContent = "Nueva pregunta del banco";
    document.getElementById("botonGuardarBanco").textContent = "Guardar en el banco";
    document.getElementById("botonCancelarBanco").hidden = true;
}

function editar(pregunta) {
    limpiarFormulario();
    campoId.value = pregunta.id;
    llenarFormularioPregunta(pregunta);
    document.getElementById("tituloFormularioBanco").textContent = "Actualizar pregunta del banco";
    document.getElementById("botonGuardarBanco").textContent = "Actualizar pregunta";
    document.getElementById("botonCancelarBanco").hidden = false;
    formulario.scrollIntoView({ behavior: "smooth" });
}

async function eliminar(pregunta) {
    if (!await confirmarEliminacion("¿Eliminar esta pregunta del banco? Los exámenes que la usan no cambian.")) {
        return;
    }

    eliminarDelBanco(pregunta.id);

    if (campoId.value === pregunta.id) {
        limpiarFormulario();
    }

    registrarActividad("Eliminó una pregunta del banco", pregunta.descripcion);
    mostrarBanco();
    mostrarMensaje("Pregunta eliminada del banco.", "exito");
}

function mostrarBanco() {
    const todas = obtenerBanco();

    llenarFiltroCategorias("filtroCategoria", todas);
    llenarSugerenciasCategorias("listaCategorias", [...todas, ...obtenerExamenes()]);

    const filtros = leerFiltrosClasificacion();
    const visibles = filtrarPorClasificacion(todas, filtros.categoria, filtros.dificultad)
        .filter(p => normalizarTexto(p.descripcion).includes(normalizarTexto(campoBusqueda.value)));

    lista.innerHTML = "";
    reporte.innerHTML = "";
    document.getElementById("contadorBanco").textContent =
        "Mostrando " + visibles.length + " de " + todas.length + " preguntas";

    if (visibles.length === 0) {
        lista.appendChild(crearElemento("p", "No hay preguntas para mostrar.", "vacio"));
        return;
    }

    visibles.forEach(pregunta => {
        const tarjeta = crearElemento("article", undefined, "pregunta-item");
        const respuestas = crearElemento("ul");

        pregunta.respuestas.forEach(r => respuestas.appendChild(
            crearElemento("li", r.descripcion + (r.correcta ? " (correcta)" : ""), r.correcta ? "correcta" : "")
        ));

        tarjeta.append(
            crearElemento("h4", pregunta.descripcion),
            crearElemento("small", textoClasificacion(pregunta)),
            respuestas,
            crearBoton("Editar", "boton-secundario", () => editar(pregunta)),
            crearBoton("Eliminar", "boton-peligro", () => eliminar(pregunta))
        );
        lista.appendChild(tarjeta);
    });
}

async function guardar(evento) {
    evento.preventDefault();

    const id = campoId.value;
    const datos = leerFormularioPregunta();
    const banco = obtenerBanco();

    // En el banco puede haber textos distintos; los idénticos no se permiten
    const error = validarPregunta(datos, banco, id);

    if (error) {
        const texto = error.mensaje.replace("Este examen", "El banco");
        mostrarMensaje(texto, "error");
        marcarCampoInvalido(error.campo);
        return;
    }

    const anterior = banco.find(p => p.id === id);
    // Una pregunta nueva del banco puede venir de un examen: solo se avisa por parecidas dentro del banco
    if ((!anterior || anterior.descripcion !== datos.descripcion) &&
        !await confirmarSiHayParecidas(datos.descripcion, reunirPreguntas([], banco), id)) {
        return;
    }

    if (id) {
        actualizarEnBanco(id, armarPregunta(datos));
    } else if (!agregarAlBanco(armarPregunta(datos))) {
        mostrarMensaje("Esa pregunta ya está en el banco.", "error");
        return;
    }

    registrarActividad(id ? "Actualizó una pregunta del banco" : "Creó una pregunta en el banco", datos.descripcion);
    limpiarFormulario();
    mostrarBanco();
    mostrarMensaje("Pregunta guardada.", "exito");
}

async function iniciar() {
    await cargarDatosIniciales();

    if (!protegerPagina()) {
        return;
    }

    actualizarContador();
    llenarNiveles("dificultadPregunta");
    iniciarFiltrosClasificacion("botonLimpiarBanco", mostrarBanco);
    document.getElementById("botonLimpiarBanco").addEventListener("click", () => {
        campoBusqueda.value = "";
        mostrarBanco();
    });
    campoBusqueda.addEventListener("input", mostrarBanco);
    formulario.addEventListener("submit", guardar);
    document.getElementById("botonCancelarBanco").addEventListener("click", limpiarFormulario);

    document.getElementById("botonBuscarDuplicadas").addEventListener("click", () => {
        mostrarReporte(reporte, buscarGruposDuplicados(reunirPreguntas(obtenerExamenes(), obtenerBanco())));
    });

    mostrarBanco();
}

iniciar();
