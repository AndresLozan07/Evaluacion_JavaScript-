import { formatearFecha } from "../js/utilidades.js";

class TablaResultados extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: "open" });
        this._resultados = [];
        this._mensajeVacio = "No hay resultados registrados.";
    }

    connectedCallback() {
        this.mostrarTabla();
    }

    set resultados(datos) {
        this._resultados = datos;
        this.mostrarTabla();
    }

    get resultados() {
        return this._resultados;
    }

    set mensajeVacio(texto) {
        this._mensajeVacio = texto;
    }

    mostrarTabla() {
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    font-family: Arial, sans-serif;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 15px;
                }

                th, td {
                    border: 1px solid #d1d5db;
                    padding: 10px;
                    text-align: left;
                }

                th {
                    background-color: #1e3a8a;
                    color: white;
                }

                tr:nth-child(even) {
                    background-color: #f3f4f6;
                }

                .estado {
                    display: inline-block;
                    padding: 3px 10px;
                    border-radius: 12px;
                    font-weight: bold;
                    font-size: 0.85rem;
                }

                .aprobado {
                    background-color: #dcfce7;
                    color: #15803d;
                }

                .reprobado {
                    background-color: #fee2e2;
                    color: #b91c1c;
                }

                .contenedor {
                    overflow-x: auto;
                }
            </style>

            <div class="contenedor">
                <table>
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Identificación</th>
                            <th>Estudiante</th>
                            <th>Examen</th>
                            <th>Intento</th>
                            <th>Correctas</th>
                            <th>Porcentaje</th>
                            <th>Estado</th>
                        </tr>
                    </thead>

                    <tbody id="cuerpoTabla"></tbody>
                </table>
            </div>
        `;

        const cuerpo = this.shadowRoot.querySelector("#cuerpoTabla");

        if (this._resultados.length === 0) {
            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 8;
            celda.textContent = this._mensajeVacio;

            fila.appendChild(celda);
            cuerpo.appendChild(fila);

            return;
        }

        this._resultados.forEach(resultado => {
            const fila = document.createElement("tr");

            const textos = [
                formatearFecha(resultado.fecha),
                resultado.identificacion,
                resultado.nombre,
                resultado.examenTitulo,
                resultado.intento,
                resultado.correctas + " de " + resultado.totalPreguntas,
                resultado.porcentaje + "%"
            ];

            textos.forEach(texto => {
                const celda = document.createElement("td");
                celda.textContent = texto;
                fila.appendChild(celda);
            });

            const celdaEstado = document.createElement("td");
            const estado = document.createElement("span");

            estado.className = "estado " + (resultado.aprobado ? "aprobado" : "reprobado");
            estado.textContent = resultado.aprobado ? "Aprobado" : "Reprobado";

            celdaEstado.appendChild(estado);
            fila.appendChild(celdaEstado);

            cuerpo.appendChild(fila);
        });
    }
}

customElements.define("tabla-resultados", TablaResultados);
