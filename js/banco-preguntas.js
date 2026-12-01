// Banco de preguntas reutilizables (datos del banco)
import { leerLista, guardarLista, obtenerExamenes, guardarExamenes, CLAVE_BANCO } from "./storage.js";
import { copiarPregunta } from "./duplicar-registros.js";
import { calcularParecido } from "./preguntas-duplicadas.js";
import { crearElemento } from "./interfaz.js";
import { textoClasificacion } from "./clasificacion.js";
import { normalizarTexto } from "./utilidades.js";

function obtenerBanco() {
    return leerLista(CLAVE_BANCO);
}

function sufijoUnico() {
    return Date.now() + "-" + Math.floor(Math.random() * 100000);
}

// Dos preguntas son la misma si tienen igual enunciado e iguales respuestas
function esLaMisma(a, b) {
    const firma = p => p.respuestas.map(r => r.descripcion.trim().toLowerCase() + r.correcta).sort().join("|");

    return calcularParecido(a.descripcion, b.descripcion) === 1 && firma(a) === firma(b);
}

// Guarda una copia en el banco. Devuelve false si ya estaba
function agregarAlBanco(pregunta) {
    const banco = obtenerBanco();

    if (banco.some(p => esLaMisma(p, pregunta))) {
        return false;
    }

    banco.push({ ...copiarPregunta(pregunta, sufijoUnico()), id: "BAN" + sufijoUnico() });
    guardarLista(CLAVE_BANCO, banco);

    return true;
}

function actualizarEnBanco(id, datos) {
    guardarLista(CLAVE_BANCO, obtenerBanco().map(p => (p.id === id ? { ...p, ...datos } : p)));
}

function eliminarDelBanco(id) {
    guardarLista(CLAVE_BANCO, obtenerBanco().filter(p => p.id !== id));
}

// Copia preguntas del banco a un examen. Omite las que el examen ya tiene
function agregarDesdeBanco(examenId, ids) {
    const examenes = obtenerExamenes();
    const examen = examenes.find(e => e.id === examenId);
    let agregadas = 0;
    let omitidas = 0;

    obtenerBanco().filter(p => ids.includes(p.id)).forEach(pregunta => {
        const repetida = examen.preguntas.some(p => calcularParecido(p.descripcion, pregunta.descripcion) === 1);

        if (repetida) {
            omitidas++;
            return;
        }

        // La copia es independiente: editarla no cambia el banco
        examen.preguntas.push(copiarPregunta(pregunta, sufijoUnico()));
        agregadas++;
    });

    guardarExamenes(examenes);

    return { examen: examen, agregadas: agregadas, omitidas: omitidas };
}

// Lista con casillas para elegir preguntas del banco. Conserva lo que ya estaba marcado
function mostrarSelectorBanco(contenedor, texto) {
    const marcadas = leerSeleccionBanco(contenedor);
    const busqueda = normalizarTexto(texto);
    const banco = obtenerBanco();

    contenedor.innerHTML = "";

    if (banco.length === 0) {
        contenedor.appendChild(crearElemento("p", "El banco está vacío.", "vacio"));
        return;
    }

    banco.forEach(pregunta => {
        const etiqueta = crearElemento("label", undefined, "opcion-banco");
        const casilla = crearElemento("input");

        casilla.type = "checkbox";
        casilla.value = pregunta.id;
        casilla.checked = marcadas.includes(pregunta.id);

        // Las que no coinciden se ocultan (sin perder la marca)
        etiqueta.hidden = !normalizarTexto(pregunta.descripcion + " " + textoClasificacion(pregunta))
            .includes(busqueda);

        etiqueta.append(casilla,
            crearElemento("span", pregunta.descripcion + " — " + textoClasificacion(pregunta)));
        contenedor.appendChild(etiqueta);
    });
}

function leerSeleccionBanco(contenedor) {
    return [...contenedor.querySelectorAll("input:checked")].map(casilla => casilla.value);
}

export { mostrarSelectorBanco, leerSeleccionBanco, obtenerBanco, agregarAlBanco, actualizarEnBanco, eliminarDelBanco, agregarDesdeBanco };
