// Instrucciones que el estudiante lee antes de iniciar el examen
import { crearElemento } from "./interfaz.js";
import { textoProgramacion } from "./programacion-examenes.js";

function reglasGenerales(examen) {
    const reglas = [
        "Tienes " + examen.tiempo + " minutos. El reloj no se detiene si recargas o cierras la página.",
        "El examen tiene " + examen.preguntas.length + " pregunta(s) de única respuesta.",
        "Para aprobar necesitas " + examen.porcentajeAprobacion + "%.",
        "Cuando el tiempo llegue a 0, el examen se termina automáticamente."
    ];

    if (examen.fechaCierre) {
        reglas.push(textoProgramacion(examen) + ". La fecha de cierre es el límite para comenzar.");
    }

    return reglas;
}

// Dibuja las reglas del examen y el texto escrito por el docente
function mostrarInstrucciones(contenedor, examen) {
    const lista = crearElemento("ul");

    reglasGenerales(examen).forEach(regla => lista.appendChild(crearElemento("li", regla)));

    contenedor.innerHTML = "";
    contenedor.appendChild(lista);

    if (examen.instrucciones) {
        contenedor.appendChild(crearElemento("h4", "Indicaciones del docente"));
        contenedor.appendChild(crearElemento("p", examen.instrucciones, "texto-instrucciones"));
    }
}

// Devuelve null si marcó la casilla "He leído las instrucciones"
function validarAceptacion() {
    if (!document.getElementById("aceptoInstrucciones").checked) {
        return { campo: "aceptoInstrucciones", mensaje: "Confirma que leíste las instrucciones." };
    }

    return null;
}

export { mostrarInstrucciones, validarAceptacion };
