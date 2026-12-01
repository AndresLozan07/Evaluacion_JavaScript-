// Activar y desactivar usuarios
import { obtenerUsuarios, guardarUsuarios } from "./storage.js";

// Los usuarios antiguos no tienen "activo": se consideran activos
function estaActivo(usuario) {
    return usuario.activo !== false;
}

// Activa o desactiva. Devuelve { usuario } o { error }
function alternarEstadoUsuario(id, idSesion) {
    const usuarios = obtenerUsuarios();
    const usuario = usuarios.find(u => u.id === id);

    if (!usuario) {
        return { error: "El usuario ya no existe." };
    }

    // Como nadie puede desactivarse, siempre queda al menos un usuario activo
    if (id === idSesion) {
        return { error: "No puedes desactivar el usuario con el que iniciaste sesión." };
    }

    usuario.activo = !estaActivo(usuario);
    guardarUsuarios(usuarios);

    return { usuario: usuario };
}

export { estaActivo, alternarEstadoUsuario };
