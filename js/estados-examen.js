// Estados de un examen: borrador, publicado, cerrado y finalizado
import { obtenerExamenes, guardarExamenes } from "./storage.js";
import { llenarSelect } from "./interfaz.js";

const ESTADOS = {
    borrador: "Borrador",
    publicado: "Publicado",
    cerrado: "Cerrado",
    finalizado: "Finalizado"
};

// A qué estados se puede pasar desde cada uno ("finalizado" es definitivo)
const CAMBIOS_PERMITIDOS = {
    borrador: ["publicado"],
    publicado: ["borrador", "cerrado"],
    cerrado: ["publicado", "finalizado"],
    finalizado: []
};

// Texto de los botones
const ACCIONES = {
    borrador: "Pasar a borrador",
    publicado: "Publicar",
    cerrado: "Cerrar",
    finalizado: "Finalizar"
};

// Estado guardado. Los exámenes antiguos no tienen "estado": se deduce de "activo"
function estadoGuardado(examen) {
    if (ESTADOS[examen.estado]) {
        return examen.estado;
    }

    return examen.activo !== false ? "publicado" : "borrador";
}

// Estado real: un examen publicado se cierra solo cuando pasa su fecha de cierre
function obtenerEstado(examen, ahora = Date.now()) {
    const estado = estadoGuardado(examen);

    if (estado === "publicado" && examen.fechaCierre && ahora >= Date.parse(examen.fechaCierre)) {
        return "cerrado";
    }

    return estado;
}

function estaFinalizado(examen) {
    return obtenerEstado(examen) === "finalizado";
}

// Cambia el estado. Devuelve { examen } o { error }
function cambiarEstado(examenId, nuevoEstado) {
    const examenes = obtenerExamenes();
    const examen = examenes.find(e => e.id === examenId);

    if (!examen) {
        return { error: "El examen ya no existe." };
    }

    if (!CAMBIOS_PERMITIDOS[obtenerEstado(examen)].includes(nuevoEstado)) {
        return { error: "Ese cambio de estado no está permitido." };
    }

    if (nuevoEstado === "publicado") {
        if (examen.preguntas.length === 0) {
            return { error: "Agrega al menos una pregunta antes de publicar." };
        }

        if (examen.fechaCierre && Date.now() >= Date.parse(examen.fechaCierre)) {
            return { error: "La fecha de cierre ya pasó. Edita el examen y cámbiala antes de publicar." };
        }
    }

    examen.estado = nuevoEstado;
    // "activo" se mantiene igual que antes: true solo si está publicado
    examen.activo = nuevoEstado === "publicado";
    guardarExamenes(examenes);

    return { examen: examen };
}

// Filtro "Estado" de la gestión de exámenes
function iniciarFiltroEstado(idBotonLimpiar, alCambiar) {
    const filtro = document.getElementById("filtroPublicacion");

    llenarSelect(filtro, Object.keys(ESTADOS).map(e => ({ valor: e, texto: ESTADOS[e] })));
    filtro.addEventListener("change", alCambiar);

    document.getElementById(idBotonLimpiar).addEventListener("click", () => {
        filtro.value = "";
        alCambiar();
    });
}

function filtrarPorEstado(examenes) {
    const estado = document.getElementById("filtroPublicacion").value;

    return examenes.filter(e => estado === "" || obtenerEstado(e) === estado);
}

export { iniciarFiltroEstado, filtrarPorEstado, ESTADOS, CAMBIOS_PERMITIDOS, ACCIONES, obtenerEstado, estaFinalizado, cambiarEstado };
