// Mezcla las preguntas del examen y las respuestas de cada pregunta.
// El orden se guarda en localStorage para que, si se recarga la página
// durante el intento, las preguntas no cambien de lugar.

const PREFIJO_ORDEN = "acme_orden_";

// Mezcla una lista (algoritmo de Fisher-Yates) y devuelve una copia
function mezclar(lista) {
    const copia = [...lista];

    for (let i = copia.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copia[i], copia[j]] = [copia[j], copia[i]];
    }

    return copia;
}

// Ordena una lista de objetos según una lista de ids.
// Devuelve null si los ids no coinciden con la lista (por ejemplo, si el examen cambió)
function ordenarPorIds(lista, ids) {
    if (!Array.isArray(ids) || ids.length !== lista.length) {
        return null;
    }

    const ordenada = ids.map(id => lista.find(elemento => elemento.id === id));

    return ordenada.includes(undefined) ? null : ordenada;
}

function leerOrdenGuardado(claveIntento) {
    try {
        return JSON.parse(localStorage.getItem(PREFIJO_ORDEN + claveIntento));
    } catch (error) {
        return null;
    }
}

// Devuelve una copia del examen con las preguntas y respuestas en orden aleatorio.
// El examen original (el que está guardado) no se modifica.
function prepararExamenAleatorio(examen, claveIntento) {
    const guardado = leerOrdenGuardado(claveIntento);

    const ordenGuardadoPreguntas = guardado ? ordenarPorIds(examen.preguntas, guardado.preguntas) : null;
    const ordenGuardadoRespuestas = guardado && guardado.respuestas ? guardado.respuestas : {};
    const ordenRespuestas = {};

    // Si hay un orden guardado se reutiliza; si no, se mezcla de nuevo
    const preguntas = (ordenGuardadoPreguntas || mezclar(examen.preguntas)).map(pregunta => {
        const respuestas = ordenarPorIds(pregunta.respuestas, ordenGuardadoRespuestas[pregunta.id])
            || mezclar(pregunta.respuestas);

        ordenRespuestas[pregunta.id] = respuestas.map(r => r.id);

        return { ...pregunta, respuestas: respuestas };
    });

    localStorage.setItem(PREFIJO_ORDEN + claveIntento, JSON.stringify({
        preguntas: preguntas.map(p => p.id),
        respuestas: ordenRespuestas
    }));

    return { ...examen, preguntas: preguntas };
}

// Se llama al terminar el examen
function olvidarOrden(claveIntento) {
    localStorage.removeItem(PREFIJO_ORDEN + claveIntento);
}

export { mezclar, prepararExamenAleatorio, olvidarOrden };
