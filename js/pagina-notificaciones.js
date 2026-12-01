// Script de la página notificaciones.html
import { cargarDatosIniciales } from "./storage.js";
import { protegerPagina } from "./auth.js";
import { obtenerNotificaciones, marcarComoLeida, actualizarContador } from "./notificaciones.js";
import { formatearFecha } from "./utilidades.js";
import { crearElemento, crearBoton } from "./interfaz.js";
import "../components/header.js";

// Solo se permiten enlaces a páginas de la aplicación
const ENLACE_INTERNO = /^[a-z-]+\.html$/;

const lista = document.getElementById("listaNotificaciones");
const botonTodas = document.getElementById("botonLeerTodas");

function mostrarNotificaciones() {
    const avisos = obtenerNotificaciones();
    const pendientes = avisos.filter(a => !a.leida).length;

    lista.innerHTML = "";
    botonTodas.disabled = pendientes === 0;
    document.getElementById("contadorNotificaciones").textContent =
        avisos.length === 0 ? "No tienes notificaciones." : "Sin leer: " + pendientes + " de " + avisos.length;

    avisos.forEach(aviso => {
        const item = crearElemento("li", undefined, aviso.leida ? "" : "sin-leer");

        item.append(
            crearElemento("span", (aviso.leida ? "" : "Nueva: ") + aviso.texto),
            crearElemento("small", formatearFecha(aviso.fecha))
        );

        if (ENLACE_INTERNO.test(aviso.enlace)) {
            const enlace = crearElemento("a", "Ver detalle", "boton");
            enlace.href = aviso.enlace;
            enlace.addEventListener("click", () => marcarComoLeida(aviso.id));
            item.appendChild(enlace);
        }

        if (!aviso.leida) {
            item.appendChild(crearBoton("Marcar como leída", "boton-secundario", () => {
                marcarComoLeida(aviso.id);
                mostrarNotificaciones();
            }));
        }

        lista.appendChild(item);
    });
}

async function iniciar() {
    await cargarDatosIniciales();

    if (!protegerPagina()) {
        return;
    }

    actualizarContador();
    mostrarNotificaciones();

    botonTodas.addEventListener("click", () => {
        marcarComoLeida();
        mostrarNotificaciones();
    });
}

iniciar();
