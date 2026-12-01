// Registro de lo que hacen los administrativos y docentes
import { leerLista, guardarLista, CLAVE_ACTIVIDAD } from "./storage.js";
import { obtenerSesion } from "./auth.js";

const MAXIMO_REGISTROS = 500;

// Se guarda quién, qué hizo, sobre qué y cuándo (nunca contraseñas)
function registrarActividad(accion, detalle) {
    const sesion = obtenerSesion();

    if (!sesion) {
        return;
    }

    const registros = leerLista(CLAVE_ACTIVIDAD);

    registros.unshift({
        id: "ACT" + Date.now() + "-" + Math.floor(Math.random() * 10000),
        usuarioId: sesion.id,
        usuario: sesion.nombre,
        accion: accion,
        detalle: detalle || "",
        fecha: new Date().toISOString()
    });

    guardarLista(CLAVE_ACTIVIDAD, registros.slice(0, MAXIMO_REGISTROS));
}

// Los más nuevos van primero
function obtenerActividad() {
    return leerLista(CLAVE_ACTIVIDAD);
}

export { registrarActividad, obtenerActividad };
