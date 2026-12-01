// Detección de preguntas duplicadas o muy parecidas entre exámenes y banco.
// (Las preguntas idénticas dentro de un mismo examen ya las bloquea validaciones-formularios.js)
import { normalizarTexto } from "./utilidades.js";
import { crearElemento } from "./interfaz.js";
import { confirmarEliminacion } from "./confirmar-eliminacion.js";

// Parecido mínimo (de 0 a 1) para avisar
const UMBRAL = 0.8;

// Quita signos y el "(copia)" que agrega el botón Duplicar
function limpiar(texto) {
    return normalizarTexto(texto)
        .replace(/\(copia( \d+)?\)/g, "")
        .replace(/[^a-z0-9ñ+#=<>*/-]+/g, " ")
        .trim();
}

// Palabras en común divididas entre todas las palabras
function calcularParecido(textoA, textoB) {
    const a = limpiar(textoA);
    const b = limpiar(textoB);

    if (a === b) {
        return 1;
    }

    const palabrasA = new Set(a.split(" "));
    const palabrasB = new Set(b.split(" "));
    const comunes = [...palabrasA].filter(p => palabrasB.has(p)).length;
    const parecido = comunes / (palabrasA.size + palabrasB.size - comunes);

    // Con las mismas palabras en otro orden no se puede asegurar que sea idéntica
    return Math.min(parecido, 0.99);
}

// Lista con las preguntas de todos los exámenes y del banco, indicando dónde están
function reunirPreguntas(examenes, banco) {
    const deExamenes = examenes.flatMap(examen => examen.preguntas.map(pregunta => ({
        id: pregunta.id,
        descripcion: pregunta.descripcion,
        origen: "Examen " + examen.codigo,
        enBanco: false
    })));

    const delBanco = banco.map(pregunta => ({
        id: pregunta.id,
        descripcion: pregunta.descripcion,
        origen: "Banco",
        enBanco: true
    }));

    return [...deExamenes, ...delBanco];
}

function buscarParecidas(descripcion, preguntas, idIgnorado) {
    return preguntas.filter(p => p.id !== idIgnorado && calcularParecido(descripcion, p.descripcion) >= UMBRAL);
}

// Compara en parejas. No reporta banco contra examen porque eso es reutilizar la pregunta
function buscarGruposDuplicados(preguntas) {
    const parejas = [];

    for (let i = 0; i < preguntas.length; i++) {
        for (let j = i + 1; j < preguntas.length; j++) {
            if (preguntas[i].enBanco !== preguntas[j].enBanco) {
                continue;
            }

            const parecido = calcularParecido(preguntas[i].descripcion, preguntas[j].descripcion);

            if (parecido >= UMBRAL) {
                parejas.push({ a: preguntas[i], b: preguntas[j], parecido: parecido });
            }
        }
    }

    return parejas;
}

// Avisa antes de guardar. Devuelve true si se puede continuar
async function confirmarSiHayParecidas(descripcion, preguntas, idIgnorado) {
    const parecidas = buscarParecidas(descripcion, preguntas, idIgnorado);

    if (parecidas.length === 0) {
        return true;
    }

    const lugares = [...new Set(parecidas.map(p => p.origen))].join(", ");

    return confirmarEliminacion(
        "Ya hay una pregunta igual o muy parecida en: " + lugares + ". ¿Quieres guardarla de todas formas?",
        { titulo: "Posible pregunta duplicada", boton: "Guardar de todas formas" }
    );
}

// Dibuja el reporte de duplicadas
function mostrarReporte(contenedor, parejas) {
    contenedor.innerHTML = "";

    if (parejas.length === 0) {
        contenedor.appendChild(crearElemento("p", "No se encontraron preguntas duplicadas.", "vacio"));
        return;
    }

    parejas.forEach(pareja => {
        const tarjeta = crearElemento("article", undefined, "pregunta-item");
        const tipo = pareja.parecido === 1 ? "Iguales" : "Parecidas (" + Math.floor(pareja.parecido * 100) + "%)";

        tarjeta.appendChild(crearElemento("h4", tipo));
        tarjeta.appendChild(crearElemento("p", pareja.a.origen + ": " + pareja.a.descripcion));
        tarjeta.appendChild(crearElemento("p", pareja.b.origen + ": " + pareja.b.descripcion));
        contenedor.appendChild(tarjeta);
    });
}

export { calcularParecido, reunirPreguntas, buscarParecidas, buscarGruposDuplicados, confirmarSiHayParecidas, mostrarReporte };
