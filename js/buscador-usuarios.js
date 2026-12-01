import { normalizarTexto } from "./utilidades.js";

// Devuelve solo los usuarios que cumplen la búsqueda y el cargo elegido
function filtrarUsuarios(usuarios, texto, cargo) {
    const busqueda = normalizarTexto(texto);

    return usuarios.filter(usuario => {
        const coincideCargo = cargo === "" || usuario.cargo === cargo;

        const contenido = normalizarTexto(
            usuario.identificacion + " " + usuario.nombre + " " + usuario.email + " " + usuario.telefono
        );

        return coincideCargo && contenido.includes(busqueda);
    });
}

// Lee lo que hay escrito en los campos del buscador
function leerFiltrosUsuarios() {
    return {
        texto: document.getElementById("buscarUsuario").value,
        cargo: document.getElementById("filtroCargo").value
    };
}

// Conecta los campos del buscador: cada vez que cambian se llama a alCambiar()
function iniciarBuscadorUsuarios(alCambiar) {
    const campoBusqueda = document.getElementById("buscarUsuario");
    const filtroCargo = document.getElementById("filtroCargo");
    const botonLimpiar = document.getElementById("botonLimpiarFiltrosUsuarios");

    campoBusqueda.addEventListener("input", alCambiar);
    filtroCargo.addEventListener("change", alCambiar);

    botonLimpiar.addEventListener("click", () => {
        campoBusqueda.value = "";
        filtroCargo.value = "";
        alCambiar();
        campoBusqueda.focus();
    });
}

export { filtrarUsuarios, leerFiltrosUsuarios, iniciarBuscadorUsuarios };
