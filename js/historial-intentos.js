import { obtenerResultados } from "./storage.js";
import { normalizarTexto } from "./utilidades.js";

// Agrega a cada resultado el número de intento del estudiante en ese examen
// (1 = primera vez, 2 = segunda vez...). Devuelve la lista en orden cronológico.
function numerarIntentos(resultados) {
    const cronologico = [...resultados].sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
    const contadores = {};

    return cronologico.map(resultado => {
        const clave = resultado.identificacion + "|" + resultado.examenId;

        contadores[clave] = (contadores[clave] || 0) + 1;

        return { ...resultado, intento: contadores[clave] };
    });
}

// Los más nuevos primero
function ordenarMasRecientes(resultados) {
    return [...resultados].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
}

// texto: nombre o identificación del estudiante
// examenId: "" para todos los exámenes
// estado: "", "aprobado" o "reprobado"
function filtrarHistorial(resultados, texto, examenId, estado) {
    const busqueda = normalizarTexto(texto);

    return resultados.filter(resultado => {
        const contenido = normalizarTexto(resultado.nombre + " " + resultado.identificacion);

        const coincideExamen = examenId === "" || resultado.examenId === examenId;

        let coincideEstado = true;

        if (estado === "aprobado") {
            coincideEstado = resultado.aprobado === true;
        }

        if (estado === "reprobado") {
            coincideEstado = resultado.aprobado === false;
        }

        return coincideExamen && coincideEstado && contenido.includes(busqueda);
    });
}

// Intentos de un estudiante en un examen (con su número), del más nuevo al más viejo
function obtenerIntentosDeEstudiante(identificacion, examenId) {
    const delEstudiante = obtenerResultados().filter(r =>
        r.identificacion === identificacion && r.examenId === examenId
    );

    return ordenarMasRecientes(numerarIntentos(delEstudiante));
}

export { numerarIntentos, ordenarMasRecientes, filtrarHistorial, obtenerIntentosDeEstudiante };
