import "../components/barra-progreso.js";

// Actualiza la barra cada vez que el estudiante marca una respuesta.
// barra: el elemento <barra-progreso>
// elementosPregunta: la lista de elementos <acme-pregunta> del examen
function iniciarBarraProgreso(barra, elementosPregunta) {
    function actualizar() {
        const respondidas = elementosPregunta.filter(e => e.respuestaSeleccionada !== null).length;

        barra.total = elementosPregunta.length;
        barra.respondidas = respondidas;
    }

    // <acme-pregunta> lanza este evento cada vez que cambia una respuesta
    document.addEventListener("respuesta-cambiada", actualizar);

    actualizar();
}

export { iniciarBarraProgreso };
