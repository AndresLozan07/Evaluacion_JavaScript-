// Notificaciones internas para administrativos y docentes
import { leerLista, guardarLista, CLAVE_NOTIFICACIONES } from "./storage.js";
import { obtenerSesion } from "./auth.js";

const MAXIMO_AVISOS = 200;

// paraUsuarioId vacío = la ven todos. Cada usuario tiene su propio "leído"
function crearNotificacion(texto, enlace, paraUsuarioId) {
    const avisos = leerLista(CLAVE_NOTIFICACIONES);

    avisos.unshift({
        id: "NOT" + Date.now() + "-" + Math.floor(Math.random() * 10000),
        texto: texto,
        enlace: enlace || "",
        para: paraUsuarioId || "",
        leidaPor: [],
        fecha: new Date().toISOString()
    });

    guardarLista(CLAVE_NOTIFICACIONES, avisos.slice(0, MAXIMO_AVISOS));
    actualizarContador();
}

function obtenerNotificaciones() {
    const sesion = obtenerSesion();

    if (!sesion) {
        return [];
    }

    return leerLista(CLAVE_NOTIFICACIONES)
        .filter(aviso => aviso.para === "" || aviso.para === sesion.id)
        .map(aviso => ({ ...aviso, leida: aviso.leidaPor.includes(sesion.id) }));
}

function contarNoLeidas() {
    return obtenerNotificaciones().filter(aviso => !aviso.leida).length;
}

// Sin id marca todas las del usuario
function marcarComoLeida(id) {
    const sesion = obtenerSesion();
    const propias = obtenerNotificaciones().map(aviso => aviso.id);
    const avisos = leerLista(CLAVE_NOTIFICACIONES);

    avisos.forEach(aviso => {
        const corresponde = id ? aviso.id === id : propias.includes(aviso.id);

        if (corresponde && !aviso.leidaPor.includes(sesion.id)) {
            aviso.leidaPor.push(sesion.id);
        }
    });

    guardarLista(CLAVE_NOTIFICACIONES, avisos);
    actualizarContador();
}

// Muestra el número de avisos pendientes en el encabezado
function actualizarContador() {
    const encabezado = document.querySelector("acme-header");

    if (encabezado) {
        encabezado.setAttribute("avisos", contarNoLeidas());
    }
}

export { crearNotificacion, obtenerNotificaciones, contarNoLeidas, marcarComoLeida, actualizarContador };
