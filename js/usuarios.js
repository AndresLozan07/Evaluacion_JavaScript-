import { cargarDatosIniciales, obtenerUsuarios, guardarUsuarios } from "./storage.js";
import { protegerPagina, obtenerSesion } from "./auth.js";
import { filtrarUsuarios, leerFiltrosUsuarios, iniciarBuscadorUsuarios } from "./buscador-usuarios.js";
import { validarUsuario, marcarCampoInvalido } from "./validaciones-formularios.js";
import { confirmarEliminacion } from "./confirmar-eliminacion.js";
import { estaActivo, alternarEstadoUsuario } from "./estado-usuarios.js";
import { registrarActividad } from "./registro-actividad.js";
import { crearNotificacion, actualizarContador } from "./notificaciones.js";
import "../components/header.js";
import "../components/tabla-usuarios.js";

const formulario = document.getElementById("formUsuario");
const titulo = document.getElementById("tituloFormulario");
const campoId = document.getElementById("usuarioId");
const campoIdentificacion = document.getElementById("identificacion");
const campoNombre = document.getElementById("nombre");
const campoCorreo = document.getElementById("correo");
const campoTelefono = document.getElementById("telefono");
const campoCargo = document.getElementById("cargo");
const campoContrasena = document.getElementById("contrasena");
const botonGuardar = document.getElementById("botonGuardar");
const botonCancelar = document.getElementById("botonCancelar");
const tabla = document.getElementById("tablaUsuarios");
const mensaje = document.getElementById("mensaje");
const contador = document.getElementById("contadorUsuarios");

let temporizadorMensaje = null;

function mostrarMensaje(texto, tipo) {
    mensaje.textContent = texto;
    mensaje.className = "mensaje " + tipo;

    clearTimeout(temporizadorMensaje);
    temporizadorMensaje = setTimeout(() => {
        mensaje.textContent = "";
        mensaje.className = "mensaje";
    }, 4000);
}

// Muestra en la tabla solo los usuarios que cumplen el buscador y el filtro de cargo
function mostrarTabla() {
    const todos = obtenerUsuarios();
    const filtros = leerFiltrosUsuarios();
    const visibles = filtrarUsuarios(todos, filtros.texto, filtros.cargo);
    const hayFiltros = filtros.texto.trim() !== "" || filtros.cargo !== "";

    tabla.mensajeVacio = hayFiltros ? "Ningún usuario coincide con la búsqueda." : "No hay usuarios registrados.";
    tabla.usuarios = visibles;

    contador.textContent = "Mostrando " + visibles.length + " de " + todos.length + " usuarios";
}

// Deja el formulario listo para crear un usuario nuevo
function limpiarFormulario() {
    formulario.reset();
    campoId.value = "";
    titulo.textContent = "Registrar usuario";
    botonGuardar.textContent = "Guardar usuario";
    botonCancelar.hidden = true;
}

// Llena el formulario con los datos de un usuario para actualizarlo
function cargarUsuarioEnFormulario(id) {
    const usuario = obtenerUsuarios().find(u => u.id === id);

    if (!usuario) {
        return;
    }

    campoId.value = usuario.id;
    campoIdentificacion.value = usuario.identificacion;
    campoNombre.value = usuario.nombre;
    campoCorreo.value = usuario.email;
    campoTelefono.value = usuario.telefono;
    campoCargo.value = usuario.cargo;
    campoContrasena.value = usuario.contrasena;

    titulo.textContent = "Actualizar usuario";
    botonGuardar.textContent = "Actualizar usuario";
    botonCancelar.hidden = false;

    formulario.scrollIntoView({ behavior: "smooth" });
    campoIdentificacion.focus();
}

function guardarUsuario(evento) {
    evento.preventDefault();

    const usuarios = obtenerUsuarios();
    const idEnEdicion = campoId.value;

    const datos = {
        identificacion: campoIdentificacion.value.trim(),
        nombre: campoNombre.value.trim(),
        email: campoCorreo.value.trim(),
        telefono: campoTelefono.value.trim(),
        cargo: campoCargo.value,
        contrasena: campoContrasena.value
    };

    // Campos obligatorios, formatos y registros duplicados (identificación y correo)
    const error = validarUsuario(datos, usuarios, idEnEdicion);

    if (error) {
        mostrarMensaje(error.mensaje, "error");
        marcarCampoInvalido(error.campo);
        return;
    }

    if (idEnEdicion === "") {
        usuarios.push({ id: "USR" + Date.now(), ...datos });
        registrarActividad("Creó un usuario", datos.nombre);
        mostrarMensaje("Usuario creado correctamente.", "exito");
    } else {
        const posicion = usuarios.findIndex(u => u.id === idEnEdicion);
        // Se conservan los datos que no están en el formulario (como "activo")
        usuarios[posicion] = { ...usuarios[posicion], ...datos };
        registrarActividad("Actualizó un usuario", datos.nombre);
        mostrarMensaje("Usuario actualizado correctamente.", "exito");
    }

    guardarUsuarios(usuarios);
    mostrarTabla();
    limpiarFormulario();
}

async function eliminarUsuario(id) {
    const sesion = obtenerSesion();

    if (id === sesion.id) {
        mostrarMensaje("No puedes eliminar el usuario con el que iniciaste sesión.", "error");
        return;
    }

    const usuario = obtenerUsuarios().find(u => u.id === id);
    const nombre = usuario ? usuario.nombre : "este usuario";

    // Ventana de confirmación (si el usuario cancela, no se borra nada)
    if (!await confirmarEliminacion("¿Seguro que quieres eliminar a " + nombre + "? Esta acción no se puede deshacer.")) {
        return;
    }

    guardarUsuarios(obtenerUsuarios().filter(u => u.id !== id));

    // Si estaba editando justo ese usuario, se limpia el formulario
    if (campoId.value === id) {
        limpiarFormulario();
    }

    mostrarTabla();
    registrarActividad("Eliminó un usuario", nombre);
    mostrarMensaje("Usuario eliminado.", "exito");
}

async function cambiarEstadoUsuario(id) {
    const usuario = obtenerUsuarios().find(u => u.id === id);

    // Solo se pide confirmación para desactivar
    if (usuario && estaActivo(usuario) && id !== obtenerSesion().id && !await confirmarEliminacion(
        usuario.nombre + " no podrá iniciar sesión. ¿Quieres desactivarlo?",
        { titulo: "Desactivar usuario", boton: "Sí, desactivar" })) {
        return;
    }

    const respuesta = alternarEstadoUsuario(id, obtenerSesion().id);

    if (respuesta.error) {
        mostrarMensaje(respuesta.error, "error");
        return;
    }

    const accion = estaActivo(respuesta.usuario) ? "activó" : "desactivó";

    registrarActividad(accion === "activó" ? "Activó un usuario" : "Desactivó un usuario", respuesta.usuario.nombre);
    crearNotificacion(obtenerSesion().nombre + " " + accion + " a " + respuesta.usuario.nombre + ".", "usuarios.html");
    mostrarTabla();
    mostrarMensaje("Se " + accion + " el usuario.", "exito");
}

async function iniciar() {
    await cargarDatosIniciales();

    if (!protegerPagina()) {
        return;
    }

    actualizarContador();
    mostrarTabla();
    iniciarBuscadorUsuarios(mostrarTabla);

    formulario.addEventListener("submit", guardarUsuario);
    botonCancelar.addEventListener("click", limpiarFormulario);

    // Eventos que lanza el componente <tabla-usuarios>
    tabla.addEventListener("editar-usuario", evento => cargarUsuarioEnFormulario(evento.detail));
    tabla.addEventListener("eliminar-usuario", evento => eliminarUsuario(evento.detail));
    tabla.addEventListener("cambiar-estado-usuario", evento => cambiarEstadoUsuario(evento.detail));
}

iniciar();
