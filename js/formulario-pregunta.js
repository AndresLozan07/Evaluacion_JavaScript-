// Lectura y llenado del formulario de preguntas (lo usan examenes.html y banco.html)

const NUMERO_RESPUESTAS = 4;

function camposRespuesta() {
    return Array.from({ length: NUMERO_RESPUESTAS }, (_, i) => document.getElementById("respuesta" + (i + 1)));
}

// Devuelve los datos con la forma que espera validarPregunta()
function leerFormularioPregunta() {
    const marcada = document.querySelector('input[name="correcta"]:checked');

    return {
        descripcion: document.getElementById("pregunta").value.trim(),
        respuestas: camposRespuesta().map(campo => campo.value.trim()),
        marcada: marcada ? Number(marcada.value) : null,
        categoria: document.getElementById("categoriaPregunta").value.trim(),
        dificultad: document.getElementById("dificultadPregunta").value
    };
}

// Convierte los datos del formulario en una pregunta (solo respuestas con texto)
function armarPregunta(datos) {
    const idBase = "R" + Date.now();

    return {
        descripcion: datos.descripcion,
        categoria: datos.categoria,
        dificultad: datos.dificultad,
        respuestas: datos.respuestas
            .map((texto, indice) => ({
                id: idBase + "-" + (indice + 1),
                descripcion: texto,
                correcta: datos.marcada === indice + 1
            }))
            .filter(respuesta => respuesta.descripcion !== "")
    };
}

function llenarFormularioPregunta(pregunta) {
    document.getElementById("pregunta").value = pregunta.descripcion;
    document.getElementById("categoriaPregunta").value = pregunta.categoria || "";
    document.getElementById("dificultadPregunta").value = pregunta.dificultad || "";

    camposRespuesta().forEach((campo, indice) => {
        const respuesta = pregunta.respuestas[indice];

        campo.value = respuesta ? respuesta.descripcion : "";

        if (respuesta && respuesta.correcta) {
            document.querySelector('input[name="correcta"][value="' + (indice + 1) + '"]').checked = true;
        }
    });
}

export { leerFormularioPregunta, armarPregunta, llenarFormularioPregunta };
