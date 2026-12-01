// Funciones pequeñas que usan varios módulos

// Pasa a minúsculas y quita las tildes para que "Matemáticas" también se encuentre al escribir "matematicas"
function normalizarTexto(texto) {
    return String(texto || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

// Convierte una fecha guardada (formato ISO) en un texto fácil de leer: 01/12/2026 09:30
function formatearFecha(fechaIso) {
    const fecha = new Date(fechaIso);

    if (isNaN(fecha)) {
        return "";
    }

    // Agrega un cero adelante si hace falta (9 -> 09)
    const dos = numero => String(numero).padStart(2, "0");

    return dos(fecha.getDate()) + "/" + dos(fecha.getMonth() + 1) + "/" + fecha.getFullYear() +
        " " + dos(fecha.getHours()) + ":" + dos(fecha.getMinutes());
}

export { normalizarTexto, formatearFecha };
