import { normalizarTexto } from "./utilidades.js";

// estado puede ser: "" (todos), "con-preguntas" o "sin-preguntas"
function filtrarExamenes(examenes, texto, estado) {
    const busqueda = normalizarTexto(texto);

    return examenes.filter(examen => {
        const contenido = normalizarTexto(examen.codigo + " " + examen.titulo + " " + examen.descripcion);

        let coincideEstado = true;

        if (estado === "con-preguntas") {
            coincideEstado = examen.preguntas.length > 0;
        }

        if (estado === "sin-preguntas") {
            coincideEstado = examen.preguntas.length === 0;
        }

        return coincideEstado && contenido.includes(busqueda);
    });
}

// Algunas páginas no tienen todos los campos, por eso se revisa que el campo exista
function valorDelCampo(id) {
    const campo = document.getElementById(id);

    return campo ? campo.value : "";
}

function leerFiltrosExamenes() {
    return {
        texto: valorDelCampo("buscarExamen"),
        estado: valorDelCampo("filtroEstadoExamen")
    };
}

function iniciarBuscadorExamenes(alCambiar) {
    const campoBusqueda = document.getElementById("buscarExamen");
    const filtroEstado = document.getElementById("filtroEstadoExamen");
    const botonLimpiar = document.getElementById("botonLimpiarFiltrosExamenes");

    campoBusqueda.addEventListener("input", alCambiar);

    if (filtroEstado) {
        filtroEstado.addEventListener("change", alCambiar);
    }

    botonLimpiar.addEventListener("click", () => {
        campoBusqueda.value = "";

        if (filtroEstado) {
            filtroEstado.value = "";
        }

        alCambiar();
        campoBusqueda.focus();
    });
}

export { filtrarExamenes, leerFiltrosExamenes, iniciarBuscadorExamenes };
