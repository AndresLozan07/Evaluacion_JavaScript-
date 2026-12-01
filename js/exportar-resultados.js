import { formatearFecha } from "./utilidades.js";

// En Excel con idioma español el separador de columnas suele ser ";"
// (si prefieres coma, cambia esta línea por ",")
const SEPARADOR = ";";

// Si el texto tiene separador, comillas o saltos de línea, se encierra entre comillas
function escaparCelda(valor) {
    const texto = String(valor === undefined || valor === null ? "" : valor);

    if (texto.includes(SEPARADOR) || texto.includes('"') || texto.includes("\n")) {
        return '"' + texto.replace(/"/g, '""') + '"';
    }

    return texto;
}

// En Excel en español los decimales llevan coma (66,67 y no 66.67)
function numeroConComa(numero) {
    return String(numero).replace(".", ",");
}

function crearCSV(resultados) {
    const encabezados = [
        "Fecha", "Identificación", "Estudiante", "Examen", "Intento",
        "Correctas", "Total preguntas", "Porcentaje", "Porcentaje para aprobar", "Estado"
    ];

    const filas = resultados.map(r => [
        formatearFecha(r.fecha),
        r.identificacion,
        r.nombre,
        r.examenTitulo,
        r.intento || "",
        r.correctas,
        r.totalPreguntas,
        numeroConComa(r.porcentaje),
        numeroConComa(r.porcentajeAprobacion),
        r.aprobado ? "Aprobado" : "Reprobado"
    ]);

    const lineas = [encabezados, ...filas].map(fila => fila.map(escaparCelda).join(SEPARADOR));

    // El "\uFEFF" del inicio hace que Excel muestre bien las tildes
    return "\uFEFF" + lineas.join("\r\n");
}

function crearJSON(resultados) {
    return JSON.stringify(resultados, null, 2);
}

// Crea un archivo en memoria y hace que el navegador lo descargue
function descargarArchivo(nombre, contenido, tipo) {
    const archivo = new Blob([contenido], { type: tipo });
    const url = URL.createObjectURL(archivo);

    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombre;

    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function fechaDeHoy() {
    return new Date().toISOString().slice(0, 10);
}

function exportarResultadosCSV(resultados) {
    descargarArchivo("resultados-" + fechaDeHoy() + ".csv", crearCSV(resultados), "text/csv;charset=utf-8");
}

function exportarResultadosJSON(resultados) {
    descargarArchivo("resultados-" + fechaDeHoy() + ".json", crearJSON(resultados), "application/json");
}

export { crearCSV, crearJSON, exportarResultadosCSV, exportarResultadosJSON };
