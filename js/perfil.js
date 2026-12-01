// Perfil del usuario y cambio de contraseña
import { cargarDatosIniciales, obtenerUsuarios, guardarUsuarios } from "./storage.js";
import { protegerPagina, obtenerSesion, guardarSesion } from "./auth.js";
import { validarUsuario, marcarCampoInvalido } from "./validaciones-formularios.js";
import { mostrarMensaje } from "./interfaz.js";
import { registrarActividad } from "./registro-actividad.js";
import { actualizarContador, crearNotificacion } from "./notificaciones.js";
import "../components/header.js";

const formPerfil = document.getElementById("formPerfil");
const formContrasena = document.getElementById("formContrasena");

const valor = id => document.getElementById(id).value;

function usuarioActual() {
    return obtenerUsuarios().find(u => u.id === obtenerSesion().id);
}

function mostrarPerfil() {
    const usuario = usuarioActual();

    document.getElementById("perfilIdentificacion").textContent = usuario.identificacion;
    document.getElementById("perfilCargo").textContent = usuario.cargo;
    document.getElementById("nombre").value = usuario.nombre;
    document.getElementById("correo").value = usuario.email;
    document.getElementById("telefono").value = usuario.telefono;
}

function guardarCambiosUsuario(cambios) {
    const id = obtenerSesion().id;

    guardarUsuarios(obtenerUsuarios().map(u => (u.id === id ? { ...u, ...cambios } : u)));
}

function guardarPerfil(evento) {
    evento.preventDefault();

    const usuario = usuarioActual();
    const cambios = {
        nombre: valor("nombre").trim(),
        email: valor("correo").trim(),
        telefono: valor("telefono").trim()
    };

    // Mismas reglas que en la gestión de usuarios
    const error = validarUsuario({ ...usuario, identificacion: String(usuario.identificacion), ...cambios },
        obtenerUsuarios(), usuario.id);

    if (error) {
        mostrarMensaje(error.mensaje, "error");
        marcarCampoInvalido(error.campo);
        return;
    }

    guardarCambiosUsuario(cambios);
    guardarSesion(usuarioActual());
    registrarActividad("Actualizó su perfil", cambios.email);
    mostrarMensaje("Perfil actualizado.", "exito");
}

// Devuelve null o { campo, mensaje }
function validarCambioContrasena(actual, nueva, confirmacion, guardada) {
    if (actual !== guardada) {
        return { campo: "contrasenaActual", mensaje: "La contraseña actual no es correcta." };
    }

    if (nueva.length < 6) {
        return { campo: "contrasenaNueva", mensaje: "La nueva contraseña debe tener al menos 6 caracteres." };
    }

    if (nueva === actual) {
        return { campo: "contrasenaNueva", mensaje: "La nueva contraseña debe ser diferente a la actual." };
    }

    if (nueva !== confirmacion) {
        return { campo: "contrasenaConfirmacion", mensaje: "La confirmación no coincide." };
    }

    return null;
}

function cambiarContrasena(evento) {
    evento.preventDefault();

    const usuario = usuarioActual();
    const error = validarCambioContrasena(valor("contrasenaActual"), valor("contrasenaNueva"),
        valor("contrasenaConfirmacion"), usuario.contrasena);

    if (error) {
        mostrarMensaje(error.mensaje, "error");
        marcarCampoInvalido(error.campo);
        return;
    }

    guardarCambiosUsuario({ contrasena: valor("contrasenaNueva") });
    formContrasena.reset();
    registrarActividad("Cambió su contraseña", "");
    crearNotificacion("Tu contraseña se cambió correctamente.", "perfil.html", usuario.id);
    mostrarMensaje("Contraseña actualizada.", "exito");
}

async function iniciar() {
    await cargarDatosIniciales();

    if (!protegerPagina()) {
        return;
    }

    actualizarContador();
    mostrarPerfil();
    formPerfil.addEventListener("submit", guardarPerfil);
    formContrasena.addEventListener("submit", cambiarContrasena);
}

iniciar();
