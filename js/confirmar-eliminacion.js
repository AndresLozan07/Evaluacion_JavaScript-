import "../components/confirmar-dialogo.js";

let dialogo = null;

// Muestra una ventana para confirmar. Devuelve una promesa:
// true si el usuario acepta y false si cancela.
// Uso:  if (await confirmarEliminacion("¿Seguro?")) { ... }
function confirmarEliminacion(texto, opciones) {
    // La ventana se crea una sola vez y se reutiliza
    if (dialogo === null) {
        dialogo = document.createElement("acme-confirmar");
        document.body.appendChild(dialogo);
    }

    return dialogo.preguntar(texto, opciones);
}

export { confirmarEliminacion };
