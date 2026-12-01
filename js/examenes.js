import { cargarDatosIniciales, obtenerExamenes, guardarExamenes } from "./storage.js";
import { protegerPagina } from "./auth.js";
import { filtrarExamenes, leerFiltrosExamenes, iniciarBuscadorExamenes } from "./buscador-examenes.js";
import { ordenarExamenes, leerOrdenExamenes, iniciarOrdenamientoExamenes } from "./ordenar-examenes.js";
import { validarExamen, validarPregunta, marcarCampoInvalido } from "./validaciones-formularios.js";
import { confirmarEliminacion } from "./confirmar-eliminacion.js";
import { duplicarExamen, duplicarPregunta } from "./duplicar-registros.js";
import {
    llenarSugerenciasCategorias, llenarNiveles, llenarFiltroCategorias, textoClasificacion,
    filtrarPorClasificacion, iniciarFiltrosClasificacion, leerFiltrosClasificacion
} from "./clasificacion.js";
import {
    ESTADOS, estaFinalizado, cambiarEstado, iniciarFiltroEstado, filtrarPorEstado
} from "./estados-examen.js";
import { cargarProgramacion, leerProgramacion, validarProgramacion } from "./programacion-examenes.js";
import { leerFormularioPregunta, armarPregunta, llenarFormularioPregunta } from "./formulario-pregunta.js";
import { obtenerBanco, agregarAlBanco, agregarDesdeBanco, mostrarSelectorBanco, leerSeleccionBanco } from "./banco-preguntas.js";
import { reunirPreguntas, confirmarSiHayParecidas } from "./preguntas-duplicadas.js";
import { registrarActividad } from "./registro-actividad.js";
import { crearNotificacion, actualizarContador } from "./notificaciones.js";
import "../components/header.js";
import "../components/tabla-examenes.js";

// ----- Formulario del examen -----
const formExamen = document.getElementById("formExamen");
const tituloExamenForm = document.getElementById("tituloFormularioExamen");
const campoExamenId = document.getElementById("examenId");
const campoCodigo = document.getElementById("codigo");
const campoTitulo = document.getElementById("titulo");
const campoTiempo = document.getElementById("tiempo");
const campoPorcentaje = document.getElementById("porcentaje");
const campoDescripcion = document.getElementById("descripcion");
const campoCategoria = document.getElementById("categoriaExamen");
const campoDificultad = document.getElementById("dificultadExamen");
const campoInstrucciones = document.getElementById("instrucciones");
const botonGuardarExamen = document.getElementById("botonGuardarExamen");
const botonCancelarExamen = document.getElementById("botonCancelarExamen");

// ----- Formulario de preguntas -----
const seccionPreguntas = document.getElementById("seccionPreguntas");
const nombreExamenActual = document.getElementById("nombreExamenActual");
const formPregunta = document.getElementById("formPregunta");
const campoPreguntaId = document.getElementById("preguntaId");
const campoPregunta = document.getElementById("pregunta");
const botonGuardarPregunta = document.getElementById("botonGuardarPregunta");
const botonCancelarPregunta = document.getElementById("botonCancelarPregunta");
const listaPreguntas = document.getElementById("listaPreguntas");
const selectorBanco = document.getElementById("selectorBanco");
const buscarBanco = document.getElementById("buscarBanco");
const botonAgregarBanco = document.getElementById("botonAgregarBanco");

const tabla = document.getElementById("tablaExamenes");
const mensaje = document.getElementById("mensaje");
const contador = document.getElementById("contadorExamenes");

let temporizadorMensaje = null;

function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = "mensaje " + tipo;

    clearTimeout(temporizadorMensaje);
    temporizadorMensaje = setTimeout(() => {
        mensaje.textContent = "";
        mensaje.className = "mensaje";
    }, 4000);
}

// Muestra en la tabla los exámenes que cumplen el buscador, ya ordenados
function mostrarTabla() {
    const todos = obtenerExamenes();
    const filtros = leerFiltrosExamenes();
    const clasificacion = leerFiltrosClasificacion();

    llenarFiltroCategorias("filtroCategoria", todos);
    llenarSugerenciasCategorias("listaCategorias", [...todos, ...todos.flatMap(e => e.preguntas), ...obtenerBanco()]);

    const hayFiltros = filtros.texto.trim() !== "" || filtros.estado !== "" ||
        clasificacion.categoria !== "" || clasificacion.dificultad !== "" ||
        document.getElementById("filtroPublicacion").value !== "";

    const filtrados = filtrarPorEstado(filtrarPorClasificacion(
        filtrarExamenes(todos, filtros.texto, filtros.estado),
        clasificacion.categoria, clasificacion.dificultad
    ));
    const visibles = ordenarExamenes(filtrados, leerOrdenExamenes());

    tabla.mensajeVacio = hayFiltros ? "Ningún examen coincide con la búsqueda." : "No hay exámenes registrados.";
    tabla.examenes = visibles;

    contador.textContent = "Mostrando " + visibles.length + " de " + todos.length + " exámenes";
}

// =====================  EXÁMENES  =====================

function limpiarFormularioExamen() {
    formExamen.reset();
    campoExamenId.value = "";
    tituloExamenForm.textContent = "Crear examen";
    botonGuardarExamen.textContent = "Guardar examen";
    botonCancelarExamen.hidden = true;

    bloquearEdicion(false);

    // Sin examen seleccionado no se pueden agregar preguntas
    seccionPreguntas.hidden = true;
    limpiarFormularioPregunta();
}

function cargarExamenEnFormulario(id) {
    const examen = obtenerExamenes().find(e => e.id === id);

    if (!examen) {
        return;
    }

    campoExamenId.value = examen.id;
    campoCodigo.value = examen.codigo;
    campoTitulo.value = examen.titulo;
    campoTiempo.value = examen.tiempo;
    campoPorcentaje.value = examen.porcentajeAprobacion;
    campoDescripcion.value = examen.descripcion;

    campoCategoria.value = examen.categoria || "";
    campoDificultad.value = examen.dificultad || "";
    campoInstrucciones.value = examen.instrucciones || "";
    cargarProgramacion(examen);

    tituloExamenForm.textContent = "Actualizar examen";
    botonGuardarExamen.textContent = "Actualizar examen";
    botonCancelarExamen.hidden = false;

    mostrarSeccionPreguntas(examen);
    bloquearEdicion(estaFinalizado(examen));

    formExamen.scrollIntoView({ behavior: "smooth" });
    campoCodigo.focus();
}

// Un examen finalizado se puede consultar, pero ya no se modifica
function bloquearEdicion(bloqueado) {
    botonGuardarExamen.disabled = bloqueado;
    botonGuardarPregunta.disabled = bloqueado;
    botonAgregarBanco.disabled = bloqueado;
    document.getElementById("avisoFinalizado").hidden = !bloqueado;
}

function revisarFinalizado(examen) {
    if (examen && estaFinalizado(examen)) {
        mostrarMensaje("El examen está finalizado y no se puede modificar.", "error");
        return true;
    }

    return false;
}

function guardarExamen(evento) {
    evento.preventDefault();

    const examenes = obtenerExamenes();
    const idEnEdicion = campoExamenId.value;

    const codigo = campoCodigo.value.trim();
    const titulo = campoTitulo.value.trim();
    const descripcion = campoDescripcion.value.trim();

    // Campos obligatorios, formatos y código repetido
    const error = validarExamen({
        codigo: codigo,
        titulo: titulo,
        tiempo: campoTiempo.value.trim(),
        porcentaje: campoPorcentaje.value.trim(),
        descripcion: descripcion
    }, examenes, idEnEdicion) || validarProgramacion();

    if (error) {
        mostrarMensaje(error.mensaje, "error");
        marcarCampoInvalido(error.campo);
        return;
    }

    const tiempo = Number(campoTiempo.value);
    const porcentaje = Number(campoPorcentaje.value);

    if (revisarFinalizado(examenes.find(e => e.id === idEnEdicion))) {
        return;
    }

    // Categoría, dificultad, instrucciones y fechas
    const extras = {
        categoria: campoCategoria.value.trim(),
        dificultad: campoDificultad.value,
        instrucciones: campoInstrucciones.value.trim(),
        ...leerProgramacion()
    };

    let examenGuardado;

    if (idEnEdicion === "") {
        examenGuardado = {
            id: "EX" + Date.now(),
            codigo: codigo,
            titulo: titulo,
            tiempo: tiempo,
            porcentajeAprobacion: porcentaje,
            descripcion: descripcion,
            // Empieza como borrador: los estudiantes no lo ven hasta publicarlo
            activo: false,
            estado: "borrador",
            ...extras,
            preguntas: []
        };

        examenes.push(examenGuardado);
        registrarActividad("Creó un examen", codigo);
        mostrarMensaje("Examen creado como borrador. Agrega preguntas y luego publícalo.", "exito");
    } else {
        // Al actualizar se conservan las preguntas que ya tenía
        examenGuardado = examenes.find(e => e.id === idEnEdicion);

        examenGuardado.codigo = codigo;
        examenGuardado.titulo = titulo;
        examenGuardado.tiempo = tiempo;
        examenGuardado.porcentajeAprobacion = porcentaje;
        examenGuardado.descripcion = descripcion;
        Object.assign(examenGuardado, extras);

        registrarActividad("Actualizó un examen", codigo);
        mostrarMensaje("Examen actualizado correctamente.", "exito");
    }

    guardarExamenes(examenes);
    mostrarTabla();

    // Dejamos el examen abierto para agregar o revisar sus preguntas
    cargarExamenEnFormulario(examenGuardado.id);
}

async function eliminarExamen(id) {
    // Ventana de confirmación (si el usuario cancela, no se borra nada)
    if (!await confirmarEliminacion("¿Seguro que quieres eliminar este examen y todas sus preguntas? Esta acción no se puede deshacer.")) {
        return;
    }

    const eliminado = obtenerExamenes().find(e => e.id === id);

    guardarExamenes(obtenerExamenes().filter(e => e.id !== id));
    registrarActividad("Eliminó un examen", eliminado ? eliminado.codigo : id);

    if (campoExamenId.value === id) {
        limpiarFormularioExamen();
    }

    mostrarTabla();
    mostrarMensaje("Examen eliminado.", "exito");
}

function duplicarExamenSeleccionado(id) {
    const copia = duplicarExamen(id);

    if (!copia) {
        return;
    }

    mostrarTabla();
    registrarActividad("Duplicó un examen", copia.codigo);
    mostrarMensaje("Examen duplicado con el código " + copia.codigo + ". Usa Editar para cambiarlo.", "exito");
}

async function cambiarEstadoExamen({ id, estado }) {
    if (estado === "finalizado" && !await confirmarEliminacion(
        "Un examen finalizado no se puede volver a publicar ni modificar. ¿Quieres finalizarlo?",
        { titulo: "Finalizar examen", boton: "Sí, finalizar" })) {
        return;
    }

    const respuesta = cambiarEstado(id, estado);

    if (respuesta.error) {
        mostrarMensaje(respuesta.error, "error");
        return;
    }

    const texto = respuesta.examen.codigo + " → " + ESTADOS[estado];

    registrarActividad("Cambió el estado de un examen", texto);
    crearNotificacion("Cambio de estado: " + texto, "examenes.html");
    mostrarTabla();

    if (campoExamenId.value === id) {
        bloquearEdicion(estado === "finalizado");
    }

    mostrarMensaje("El examen ahora está en estado " + ESTADOS[estado].toLowerCase() + ".", "exito");
}

// =====================  PREGUNTAS  =====================

function mostrarSeccionPreguntas(examen) {
    seccionPreguntas.hidden = false;
    nombreExamenActual.textContent = examen.codigo + " - " + examen.titulo;

    limpiarFormularioPregunta();
    mostrarPreguntas(examen);

    buscarBanco.value = "";
    selectorBanco.innerHTML = "";
    mostrarSelectorBanco(selectorBanco, "");
}

function limpiarFormularioPregunta() {
    formPregunta.reset();
    campoPreguntaId.value = "";
    botonGuardarPregunta.textContent = "Guardar pregunta";
    botonCancelarPregunta.hidden = true;
}

function obtenerExamenActual() {
    return obtenerExamenes().find(e => e.id === campoExamenId.value);
}

// Dibuja la lista de preguntas del examen
function mostrarPreguntas(examen) {
    listaPreguntas.innerHTML = "";

    if (examen.preguntas.length === 0) {
        const vacio = document.createElement("p");
        vacio.className = "vacio";
        vacio.textContent = "Este examen todavía no tiene preguntas. No aparecerá para los estudiantes hasta que tenga al menos una.";
        listaPreguntas.appendChild(vacio);
        return;
    }

    examen.preguntas.forEach((pregunta, indice) => {
        const tarjeta = document.createElement("article");
        tarjeta.className = "pregunta-item";

        const enunciado = document.createElement("h4");
        enunciado.textContent = (indice + 1) + ". " + pregunta.descripcion;

        const lista = document.createElement("ul");

        pregunta.respuestas.forEach(respuesta => {
            const item = document.createElement("li");
            item.textContent = respuesta.descripcion;

            if (respuesta.correcta) {
                item.className = "correcta";
                item.textContent += " (correcta)";
            }

            lista.appendChild(item);
        });

        const botonEditar = document.createElement("button");
        botonEditar.type = "button";
        botonEditar.className = "boton boton-secundario";
        botonEditar.textContent = "Editar pregunta";
        botonEditar.addEventListener("click", () => cargarPreguntaEnFormulario(pregunta.id));

        const botonDuplicar = document.createElement("button");
        botonDuplicar.type = "button";
        botonDuplicar.className = "boton boton-secundario";
        botonDuplicar.textContent = "Duplicar pregunta";
        botonDuplicar.addEventListener("click", () => duplicarPreguntaSeleccionada(pregunta.id));

        const botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.className = "boton boton-peligro";
        botonEliminar.textContent = "Eliminar pregunta";
        botonEliminar.addEventListener("click", () => eliminarPregunta(pregunta.id));

        const botonBanco = document.createElement("button");
        botonBanco.type = "button";
        botonBanco.className = "boton boton-secundario";
        botonBanco.textContent = "Guardar en banco";
        botonBanco.addEventListener("click", () => guardarEnBanco(pregunta));

        tarjeta.appendChild(enunciado);
        tarjeta.appendChild(document.createElement("small")).textContent = textoClasificacion(pregunta);
        tarjeta.appendChild(lista);
        tarjeta.appendChild(botonEditar);
        tarjeta.appendChild(botonDuplicar);
        tarjeta.appendChild(botonBanco);
        tarjeta.appendChild(botonEliminar);

        listaPreguntas.appendChild(tarjeta);
    });
}

function cargarPreguntaEnFormulario(id) {
    const examen = obtenerExamenActual();
    const pregunta = examen.preguntas.find(p => p.id === id);

    campoPreguntaId.value = pregunta.id;
    llenarFormularioPregunta(pregunta);

    botonGuardarPregunta.textContent = "Actualizar pregunta";
    botonCancelarPregunta.hidden = false;

    formPregunta.scrollIntoView({ behavior: "smooth" });
    campoPregunta.focus();
}

async function guardarPregunta(evento) {
    evento.preventDefault();

    let examen = obtenerExamenActual();
    const idEnEdicion = campoPreguntaId.value;

    if (revisarFinalizado(examen)) {
        return;
    }

    const datos = leerFormularioPregunta();

    // Descripción, mínimo 2 respuestas, respuesta correcta y duplicados
    const error = validarPregunta(datos, examen.preguntas, idEnEdicion);

    if (error) {
        mostrarMensaje(error.mensaje, "error");
        marcarCampoInvalido(error.campo);
        return;
    }

    // Aviso si se parece a otra de cualquier examen o del banco (solo si cambió el texto)
    const anterior = examen.preguntas.find(p => p.id === idEnEdicion);

    if ((!anterior || anterior.descripcion !== datos.descripcion) &&
        !await confirmarSiHayParecidas(datos.descripcion,
            reunirPreguntas(obtenerExamenes(), obtenerBanco()), idEnEdicion)) {
        return;
    }

    const examenes = obtenerExamenes();
    examen = examenes.find(e => e.id === campoExamenId.value);

    if (idEnEdicion === "") {
        examen.preguntas.push({ id: "P" + Date.now(), ...armarPregunta(datos) });
        registrarActividad("Agregó una pregunta", examen.codigo);
        mostrarMensaje("Pregunta agregada.", "exito");
    } else {
        Object.assign(examen.preguntas.find(p => p.id === idEnEdicion), armarPregunta(datos));
        registrarActividad("Actualizó una pregunta", examen.codigo);
        mostrarMensaje("Pregunta actualizada.", "exito");
    }

    guardarExamenes(examenes);
    mostrarTabla();
    mostrarPreguntas(examen);
    limpiarFormularioPregunta();
}

function guardarEnBanco(pregunta) {
    if (!agregarAlBanco(pregunta)) {
        mostrarMensaje("Esa pregunta ya está en el banco.", "error");
        return;
    }

    registrarActividad("Guardó una pregunta en el banco", pregunta.descripcion);
    mostrarSelectorBanco(selectorBanco, buscarBanco.value);
    mostrarMensaje("Pregunta guardada en el banco.", "exito");
}

function agregarSeleccionDelBanco() {
    const ids = leerSeleccionBanco(selectorBanco);

    if (revisarFinalizado(obtenerExamenActual())) {
        return;
    }

    if (ids.length === 0) {
        mostrarMensaje("Selecciona al menos una pregunta del banco.", "error");
        return;
    }

    const { examen, agregadas, omitidas } = agregarDesdeBanco(campoExamenId.value, ids);

    if (agregadas > 0) {
        registrarActividad("Agregó preguntas del banco", examen.codigo + ": " + agregadas);
    }

    selectorBanco.innerHTML = "";
    mostrarSelectorBanco(selectorBanco, buscarBanco.value);
    mostrarTabla();
    mostrarPreguntas(examen);
    mostrarMensaje("Se agregaron " + agregadas + " pregunta(s)." +
        (omitidas ? " Se omitieron " + omitidas + " que el examen ya tenía." : ""), agregadas ? "exito" : "error");
}

function duplicarPreguntaSeleccionada(id) {
    if (revisarFinalizado(obtenerExamenActual())) {
        return;
    }

    const copia = duplicarPregunta(campoExamenId.value, id);

    if (!copia) {
        return;
    }

    mostrarTabla();
    mostrarPreguntas(obtenerExamenActual());
    registrarActividad("Duplicó una pregunta", obtenerExamenActual().codigo);
    mostrarMensaje("Pregunta duplicada. Usa Editar pregunta para cambiar la copia.", "exito");
}

async function eliminarPregunta(id) {
    if (revisarFinalizado(obtenerExamenActual())) {
        return;
    }

    // Ventana de confirmación (si el usuario cancela, no se borra nada)
    if (!await confirmarEliminacion("¿Seguro que quieres eliminar esta pregunta?")) {
        return;
    }

    const examenes = obtenerExamenes();
    const examen = examenes.find(e => e.id === campoExamenId.value);

    examen.preguntas = examen.preguntas.filter(p => p.id !== id);

    guardarExamenes(examenes);
    mostrarTabla();
    mostrarPreguntas(examen);
    limpiarFormularioPregunta();
    registrarActividad("Eliminó una pregunta", examen.codigo);
    mostrarMensaje("Pregunta eliminada.", "exito");
}

async function iniciar() {
    await cargarDatosIniciales();

    if (!protegerPagina()) {
        return;
    }

    iniciarOrdenamientoExamenes(mostrarTabla);
    iniciarBuscadorExamenes(mostrarTabla);
    iniciarFiltroEstado("botonLimpiarFiltrosExamenes", mostrarTabla);
    iniciarFiltrosClasificacion("botonLimpiarFiltrosExamenes", mostrarTabla);
    llenarNiveles("dificultadExamen");
    llenarNiveles("dificultadPregunta");
    actualizarContador();
    mostrarTabla();

    botonAgregarBanco.addEventListener("click", agregarSeleccionDelBanco);
    buscarBanco.addEventListener("input", () => mostrarSelectorBanco(selectorBanco, buscarBanco.value));

    formExamen.addEventListener("submit", guardarExamen);
    botonCancelarExamen.addEventListener("click", limpiarFormularioExamen);
    formPregunta.addEventListener("submit", guardarPregunta);
    botonCancelarPregunta.addEventListener("click", limpiarFormularioPregunta);

    // Eventos que lanza el componente <tabla-examenes>
    tabla.addEventListener("editar-examen", evento => cargarExamenEnFormulario(evento.detail));
    tabla.addEventListener("duplicar-examen", evento => duplicarExamenSeleccionado(evento.detail));
    tabla.addEventListener("eliminar-examen", evento => eliminarExamen(evento.detail));
    tabla.addEventListener("cambiar-estado-examen", evento => cambiarEstadoExamen(evento.detail));
}

iniciar();
