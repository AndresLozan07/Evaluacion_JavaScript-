// Navegación entre preguntas y detección de preguntas pendientes
import { crearElemento, crearBoton } from "./interfaz.js";

// Números (desde 1) de las preguntas sin responder
function obtenerPendientes(elementosPregunta) {
    return elementosPregunta
        .map((elemento, indice) => (elemento.respuestaSeleccionada === null ? indice + 1 : null))
        .filter(numero => numero !== null);
}

function iniciarNavegacion(contenedor, elementosPregunta) {
    let actual = 0;

    const texto = crearElemento("p", "", "texto-pendientes");
    texto.setAttribute("role", "status");

    const numeros = crearElemento("div", undefined, "numeros-preguntas");

    // Lleva a una pregunta dejando libre el espacio del encabezado fijo
    function irA(indice) {
        if (indice < 0 || indice >= elementosPregunta.length) {
            return;
        }

        actual = indice;

        const encabezado = document.querySelector(".encabezado-examen");
        const espacio = getComputedStyle(encabezado).position === "sticky" ? encabezado.offsetHeight : 0;
        const elemento = elementosPregunta[indice];

        window.scrollTo({
            top: elemento.getBoundingClientRect().top + window.scrollY - espacio - 10,
            behavior: "smooth"
        });

        const radio = elemento.shadowRoot.querySelector("input:checked") ||
            elemento.shadowRoot.querySelector("input");

        radio.focus({ preventScroll: true });
        actualizar();
    }

    const botones = elementosPregunta.map((elemento, indice) => {
        const boton = crearBoton(String(indice + 1), "numero-pregunta", () => irA(indice));
        numeros.appendChild(boton);

        // Si el estudiante pasa por una pregunta, esa es la actual
        elemento.addEventListener("focusin", () => {
            actual = indice;
            actualizar();
        });

        return boton;
    });

    const anterior = crearBoton("Anterior", "boton-secundario", () => irA(actual - 1));
    const siguiente = crearBoton("Siguiente", "boton-secundario", () => irA(actual + 1));

    // Busca la próxima pendiente y, al llegar al final, vuelve a empezar
    const pendiente = crearBoton("Ir a pendiente", "", () => {
        const pendientes = obtenerPendientes(elementosPregunta);
        const proxima = pendientes.find(n => n - 1 > actual) || pendientes[0];

        if (proxima) {
            irA(proxima - 1);
        }
    });

    function actualizar() {
        const pendientes = obtenerPendientes(elementosPregunta);

        botones.forEach((boton, indice) => {
            const falta = pendientes.includes(indice + 1);

            boton.classList.toggle("respondida", !falta);
            boton.classList.toggle("actual", indice === actual);
            boton.setAttribute("aria-label",
                "Pregunta " + (indice + 1) + (falta ? " (pendiente)" : " (respondida)"));
        });

        texto.textContent = pendientes.length === 0
            ? "Respondiste todas las preguntas."
            : "Pendientes: " + pendientes.length;

        anterior.disabled = actual === 0;
        siguiente.disabled = actual === elementosPregunta.length - 1;
        pendiente.disabled = pendientes.length === 0;
    }

    const acciones = crearElemento("div", undefined, "acciones-navegacion");
    acciones.append(anterior, siguiente, pendiente);

    contenedor.append(numeros, texto, acciones);
    document.addEventListener("respuesta-cambiada", actualizar);
    actualizar();
}

export { iniciarNavegacion, obtenerPendientes };
