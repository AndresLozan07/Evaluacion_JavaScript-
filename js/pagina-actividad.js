// Script de la página actividad.html
import { cargarDatosIniciales } from "./storage.js";
import { protegerPagina } from "./auth.js";
import { obtenerActividad } from "./registro-actividad.js";
import { actualizarContador } from "./notificaciones.js";
import { normalizarTexto, formatearFecha } from "./utilidades.js";
import { crearElemento } from "./interfaz.js";
import "../components/header.js";

const campoBusqueda = document.getElementById("buscarActividad");
const lista = document.getElementById("listaActividad");

function mostrarActividad() {
    const todos = obtenerActividad();
    const busqueda = normalizarTexto(campoBusqueda.value);
    const visibles = todos.filter(r =>
        normalizarTexto(r.usuario + " " + r.accion + " " + r.detalle).includes(busqueda)
    );

    lista.innerHTML = "";
    document.getElementById("contadorActividad").textContent =
        "Mostrando " + visibles.length + " de " + todos.length + " registros";

    visibles.forEach(r => {
        const item = crearElemento("li");

        item.append(
            crearElemento("strong", r.accion),
            crearElemento("span", r.detalle ? " — " + r.detalle : ""),
            crearElemento("small", r.usuario + " · " + formatearFecha(r.fecha))
        );
        lista.appendChild(item);
    });
}

async function iniciar() {
    await cargarDatosIniciales();

    if (!protegerPagina()) {
        return;
    }

    actualizarContador();
    mostrarActividad();
    campoBusqueda.addEventListener("input", mostrarActividad);
}

iniciar();
