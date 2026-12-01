// Categorías y niveles de dificultad de exámenes y preguntas
import { llenarSelect, crearElemento } from "./interfaz.js";
import { normalizarTexto } from "./utilidades.js";

const NIVELES = ["Fácil", "Media", "Difícil"];
const CATEGORIAS_BASE = ["Programación", "Matemáticas", "Bases de datos", "General"];

// Une las categorías base con las que ya se han usado (sin repetirlas)
function listarCategorias(registros) {
    const categorias = new Map();

    [...CATEGORIAS_BASE, ...registros.map(r => r.categoria)].forEach(categoria => {
        if (categoria && !categorias.has(normalizarTexto(categoria))) {
            categorias.set(normalizarTexto(categoria), categoria);
        }
    });

    return [...categorias.values()].sort((a, b) => a.localeCompare(b, "es"));
}

// Sugerencias para los campos de categoría (<datalist>)
function llenarSugerenciasCategorias(idLista, registros) {
    const lista = document.getElementById(idLista);
    lista.innerHTML = "";

    listarCategorias(registros).forEach(categoria => {
        const opcion = crearElemento("option");
        opcion.value = categoria;
        lista.appendChild(opcion);
    });
}

function llenarNiveles(idSelect) {
    llenarSelect(document.getElementById(idSelect), NIVELES.map(n => ({ valor: n, texto: n })));
}

// Vuelve a llenar un filtro de categoría sin perder lo elegido
function llenarFiltroCategorias(idSelect, registros) {
    const lista = document.getElementById(idSelect);
    const elegida = lista.value;
    const usadas = listarCategorias(registros).filter(categoria =>
        registros.some(r => normalizarTexto(r.categoria) === normalizarTexto(categoria))
    );

    lista.length = 1; // se conserva la opción "Todas"
    llenarSelect(lista, usadas.map(c => ({ valor: c, texto: c })));
    lista.value = usadas.includes(elegida) ? elegida : "";
}

// Texto corto para tarjetas y tablas
function textoClasificacion(registro) {
    return (registro.categoria || "Sin categoría") + " · " + (registro.dificultad || "Sin nivel");
}

function filtrarPorClasificacion(registros, categoria, dificultad) {
    return registros.filter(r =>
        (categoria === "" || normalizarTexto(r.categoria) === normalizarTexto(categoria)) &&
        (dificultad === "" || r.dificultad === dificultad)
    );
}

// Conecta los filtros de la página (también responden al botón "Limpiar filtros")
function iniciarFiltrosClasificacion(idBotonLimpiar, alCambiar) {
    const categoria = document.getElementById("filtroCategoria");
    const dificultad = document.getElementById("filtroDificultad");

    llenarNiveles("filtroDificultad");
    categoria.addEventListener("change", alCambiar);
    dificultad.addEventListener("change", alCambiar);

    document.getElementById(idBotonLimpiar).addEventListener("click", () => {
        categoria.value = "";
        dificultad.value = "";
        alCambiar();
    });
}

function leerFiltrosClasificacion() {
    return {
        categoria: document.getElementById("filtroCategoria").value,
        dificultad: document.getElementById("filtroDificultad").value
    };
}

export {
    llenarSugerenciasCategorias,
    llenarNiveles,
    llenarFiltroCategorias,
    textoClasificacion,
    filtrarPorClasificacion,
    iniciarFiltrosClasificacion,
    leerFiltrosClasificacion
};
