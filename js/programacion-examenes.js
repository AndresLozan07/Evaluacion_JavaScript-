// Programación de exámenes: fecha y hora de apertura y de cierre
import { obtenerEstado } from "./estados-examen.js";
import { formatearFecha } from "./utilidades.js";

// Convierte lo guardado (ISO) al formato del campo datetime-local
function aCampoFecha(fechaIso) {
    if (!fechaIso) {
        return "";
    }

    const fecha = new Date(fechaIso);
    const local = new Date(fecha.getTime() - fecha.getTimezoneOffset() * 60000);

    return local.toISOString().slice(0, 16);
}

function aFechaIso(valorCampo) {
    return valorCampo ? new Date(valorCampo).toISOString() : "";
}

function cargarProgramacion(examen) {
    document.getElementById("fechaInicio").value = aCampoFecha(examen.fechaInicio);
    document.getElementById("fechaCierre").value = aCampoFecha(examen.fechaCierre);
}

function leerProgramacion() {
    return {
        fechaInicio: aFechaIso(document.getElementById("fechaInicio").value),
        fechaCierre: aFechaIso(document.getElementById("fechaCierre").value)
    };
}

// Devuelve null o { campo, mensaje }, igual que las demás validaciones
function validarProgramacion() {
    const campos = ["fechaInicio", "fechaCierre"].map(id => document.getElementById(id));
    const incompleto = campos.find(c => c.validity.badInput);

    if (incompleto) {
        return { campo: incompleto.id, mensaje: "Completa la fecha y la hora, o deja el campo vacío." };
    }

    const datos = leerProgramacion();

    if (datos.fechaInicio && datos.fechaCierre && datos.fechaCierre <= datos.fechaInicio) {
        return { campo: "fechaCierre", mensaje: "El cierre debe ser posterior a la apertura." };
    }

    return null;
}

// "programado": publicado pero todavía no abre. "disponible": se puede presentar
function obtenerDisponibilidad(examen, ahora = Date.now()) {
    if (obtenerEstado(examen, ahora) !== "publicado" || examen.preguntas.length === 0) {
        return "no-disponible";
    }

    if (examen.fechaInicio && ahora < Date.parse(examen.fechaInicio)) {
        return "programado";
    }

    return "disponible";
}

function textoProgramacion(examen) {
    const partes = [];

    if (examen.fechaInicio) {
        partes.push("Abre: " + formatearFecha(examen.fechaInicio));
    }

    if (examen.fechaCierre) {
        partes.push("Cierra: " + formatearFecha(examen.fechaCierre));
    }

    return partes.join(" · ");
}

export { cargarProgramacion, leerProgramacion, validarProgramacion, obtenerDisponibilidad, textoProgramacion };
