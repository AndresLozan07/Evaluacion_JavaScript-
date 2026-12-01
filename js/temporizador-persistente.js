// Guarda en localStorage la hora en que empezó cada intento.
// Como el tiempo se calcula con esa hora (y no con un contador que empieza en 0),
// recargar la página o cerrar la pestaña no reinicia el temporizador.

const PREFIJO_INICIO = "acme_inicio_";

// claveIntento identifica un intento: examen + estudiante (por ejemplo "EX001_1001234567")
function obtenerHoraInicio(claveIntento) {
    const guardada = Number(localStorage.getItem(PREFIJO_INICIO + claveIntento));

    // Si ya había una hora guardada, se usa esa
    if (guardada > 0) {
        return guardada;
    }

    // Si no, este es el comienzo del intento: se guarda la hora actual
    const ahora = Date.now();
    localStorage.setItem(PREFIJO_INICIO + claveIntento, String(ahora));

    return ahora;
}

// Devuelve el momento exacto (en milisegundos) en que se acaba el tiempo
function calcularHoraFin(claveIntento, minutos) {
    return obtenerHoraInicio(claveIntento) + minutos * 60 * 1000;
}

// Se llama al terminar el examen para que el próximo intento empiece de cero
function borrarHoraInicio(claveIntento) {
    localStorage.removeItem(PREFIJO_INICIO + claveIntento);
}

// true si el intento ya había comenzado
function hayIntentoIniciado(claveIntento) {
    return localStorage.getItem(PREFIJO_INICIO + claveIntento) !== null;
}

export { calcularHoraFin, borrarHoraInicio, hayIntentoIniciado };
