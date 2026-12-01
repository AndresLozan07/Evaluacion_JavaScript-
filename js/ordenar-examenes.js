// Opciones que aparecen en la lista "Ordenar por"
const CRITERIOS_ORDEN = [
    { valor: "", texto: "Como se registraron" },
    { valor: "titulo-asc", texto: "Título (A - Z)" },
    { valor: "titulo-desc", texto: "Título (Z - A)" },
    { valor: "codigo-asc", texto: "Código" },
    { valor: "tiempo-asc", texto: "Tiempo (menor a mayor)" },
    { valor: "tiempo-desc", texto: "Tiempo (mayor a menor)" },
    { valor: "preguntas-desc", texto: "Más preguntas primero" },
    { valor: "aprobacion-desc", texto: "Mayor porcentaje de aprobación" }
];

// Cada criterio es una función que compara dos exámenes
const COMPARADORES = {
    "titulo-asc": (a, b) => a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" }),
    "titulo-desc": (a, b) => b.titulo.localeCompare(a.titulo, "es", { sensitivity: "base" }),
    "codigo-asc": (a, b) => a.codigo.localeCompare(b.codigo, "es", { numeric: true, sensitivity: "base" }),
    "tiempo-asc": (a, b) => a.tiempo - b.tiempo,
    "tiempo-desc": (a, b) => b.tiempo - a.tiempo,
    "preguntas-desc": (a, b) => b.preguntas.length - a.preguntas.length,
    "aprobacion-desc": (a, b) => b.porcentajeAprobacion - a.porcentajeAprobacion
};

// Devuelve una copia ordenada (no cambia la lista original ni lo guardado)
function ordenarExamenes(examenes, criterio) {
    const copia = [...examenes];
    const comparador = COMPARADORES[criterio];

    if (comparador) {
        copia.sort(comparador);
    }

    return copia;
}

function leerOrdenExamenes() {
    return document.getElementById("ordenExamenes").value;
}

// Llena la lista de opciones y avisa cuando el usuario elige otra
function iniciarOrdenamientoExamenes(alCambiar) {
    const lista = document.getElementById("ordenExamenes");

    CRITERIOS_ORDEN.forEach(criterio => {
        const opcion = document.createElement("option");
        opcion.value = criterio.valor;
        opcion.textContent = criterio.texto;
        lista.appendChild(opcion);
    });

    lista.addEventListener("change", alCambiar);
}

export { ordenarExamenes, leerOrdenExamenes, iniciarOrdenamientoExamenes };
