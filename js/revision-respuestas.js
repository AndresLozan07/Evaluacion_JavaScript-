// Revisión de las respuestas después de finalizar el examen
import { crearElemento } from "./interfaz.js";

// Copia de las preguntas tal como se presentaron. Así la revisión no cambia
// aunque después se edite o se elimine el examen
function crearCopiaRevision(examen, respuestasDadas) {
    return examen.preguntas.map(pregunta => {
        const dada = respuestasDadas.find(r => r.preguntaId === pregunta.id);

        return {
            descripcion: pregunta.descripcion,
            respuestas: pregunta.respuestas.map(r => ({
                descripcion: r.descripcion,
                correcta: r.correcta,
                elegida: Boolean(dada) && dada.respuestaId === r.id
            }))
        };
    });
}

function crearTarjetaRevision(pregunta, indice) {
    const elegida = pregunta.respuestas.find(r => r.elegida);
    const estado = !elegida ? "sin responder" : elegida.correcta ? "correcta" : "incorrecta";

    const tarjeta = crearElemento("article", undefined,
        "pregunta-item revision-" + estado.replace(" ", "-"));

    tarjeta.appendChild(crearElemento("h4", (indice + 1) + ". " + pregunta.descripcion + " (" + estado + ")"));

    const lista = crearElemento("ul");

    pregunta.respuestas.forEach(respuesta => {
        // Se usa texto (no solo color) para indicar cada marca
        const marcas = [];

        if (respuesta.elegida) {
            marcas.push("tu respuesta");
        }

        if (respuesta.correcta) {
            marcas.push("correcta");
        }

        const texto = respuesta.descripcion + (marcas.length ? " (" + marcas.join(", ") + ")" : "");
        const clase = respuesta.correcta ? "correcta" : respuesta.elegida ? "incorrecta" : "";

        lista.appendChild(crearElemento("li", texto, clase));
    });

    tarjeta.appendChild(lista);

    return tarjeta;
}

// Conecta el botón "Revisar mis respuestas" de la página de resultado
function iniciarRevision(resultado) {
    const boton = document.getElementById("botonRevisar");
    const contenedor = document.getElementById("listaRevision");

    // Los intentos antiguos no guardaron la copia de las preguntas
    if (!Array.isArray(resultado.revision)) {
        boton.hidden = true;
        document.getElementById("avisoRevision").textContent = "Este intento no tiene revisión disponible.";
        return;
    }

    resultado.revision.forEach((pregunta, indice) => {
        contenedor.appendChild(crearTarjetaRevision(pregunta, indice));
    });

    boton.addEventListener("click", () => {
        contenedor.hidden = !contenedor.hidden;
        boton.textContent = contenedor.hidden ? "Revisar mis respuestas" : "Ocultar revisión";
        boton.setAttribute("aria-expanded", String(!contenedor.hidden));
    });
}

export { crearCopiaRevision, iniciarRevision };
