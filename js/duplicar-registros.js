import { obtenerExamenes, guardarExamenes } from "./storage.js";

// Hace una copia de una pregunta con ids nuevos (para que no se mezclen con los de la original)
function copiarPregunta(pregunta, sufijo) {
    return {
        ...pregunta,
        id: "P" + sufijo,
        descripcion: pregunta.descripcion,
        respuestas: pregunta.respuestas.map((respuesta, indice) => ({
            id: "R" + sufijo + "-" + (indice + 1),
            descripcion: respuesta.descripcion,
            correcta: respuesta.correcta
        }))
    };
}

// EX001 -> EX001-COPIA, y si ya existe -> EX001-COPIA2, EX001-COPIA3...
function generarCodigoCopia(codigoOriginal, examenes) {
    let numero = 1;
    let codigo = codigoOriginal + "-COPIA";

    while (examenes.some(e => e.codigo.toLowerCase() === codigo.toLowerCase())) {
        numero++;
        codigo = codigoOriginal + "-COPIA" + numero;
    }

    return codigo;
}

// Duplica un examen completo (con todas sus preguntas). Devuelve la copia o null
function duplicarExamen(examenId) {
    const examenes = obtenerExamenes();
    const posicion = examenes.findIndex(e => e.id === examenId);

    if (posicion === -1) {
        return null;
    }

    const original = examenes[posicion];
    const marca = Date.now();

    const copia = {
        // Conserva categoría, dificultad e instrucciones
        ...original,
        // La copia empieza como borrador y sin fechas programadas
        estado: "borrador",
        fechaInicio: "",
        fechaCierre: "",
        id: "EX" + marca,
        codigo: generarCodigoCopia(original.codigo, examenes),
        titulo: "Copia de " + original.titulo,
        tiempo: original.tiempo,
        porcentajeAprobacion: original.porcentajeAprobacion,
        descripcion: original.descripcion,
        activo: false,
        preguntas: original.preguntas.map((pregunta, indice) => copiarPregunta(pregunta, marca + "-" + indice))
    };

    // La copia queda justo debajo del examen original
    examenes.splice(posicion + 1, 0, copia);
    guardarExamenes(examenes);

    return copia;
}

// Duplica una pregunta dentro de su examen. Devuelve la copia o null
function duplicarPregunta(examenId, preguntaId) {
    const examenes = obtenerExamenes();
    const examen = examenes.find(e => e.id === examenId);

    if (!examen) {
        return null;
    }

    const posicion = examen.preguntas.findIndex(p => p.id === preguntaId);

    if (posicion === -1) {
        return null;
    }

    const original = examen.preguntas[posicion];
    const copia = copiarPregunta(original, Date.now() + "-c");

    // El texto cambia un poco porque no puede haber dos preguntas iguales en un examen
    let numero = 1;
    copia.descripcion = original.descripcion + " (copia)";

    while (examen.preguntas.some(p => p.descripcion === copia.descripcion)) {
        numero++;
        copia.descripcion = original.descripcion + " (copia " + numero + ")";
    }

    examen.preguntas.splice(posicion + 1, 0, copia);
    guardarExamenes(examenes);

    return copia;
}

export { duplicarExamen, duplicarPregunta, copiarPregunta };
