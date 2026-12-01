// Ayudas de pantalla que comparten las páginas nuevas

let temporizadorMensaje = null;

// Muestra un aviso en el <p id="mensaje"> de la página
function mostrarMensaje(texto, tipo) {
    const mensaje = document.getElementById("mensaje");

    mensaje.textContent = texto;
    mensaje.className = "mensaje " + tipo;

    clearTimeout(temporizadorMensaje);
    temporizadorMensaje = setTimeout(() => {
        mensaje.textContent = "";
        mensaje.className = "mensaje";
    }, 4000);
}

// Crea un elemento con su texto y su clase (el texto nunca se lee como HTML)
function crearElemento(etiqueta, texto, clase) {
    const elemento = document.createElement(etiqueta);

    if (texto !== undefined) {
        elemento.textContent = texto;
    }

    if (clase) {
        elemento.className = clase;
    }

    return elemento;
}

function crearBoton(texto, clase, alPulsar) {
    const boton = crearElemento("button", texto, clase);
    boton.type = "button";
    boton.addEventListener("click", alPulsar);

    return boton;
}

// Agrega opciones a un <select>. opciones: [{ valor, texto }]
function llenarSelect(lista, opciones) {
    opciones.forEach(opcion => {
        const elemento = crearElemento("option", opcion.texto);
        elemento.value = opcion.valor;
        lista.appendChild(elemento);
    });
}

export { mostrarMensaje, crearElemento, crearBoton, llenarSelect };
