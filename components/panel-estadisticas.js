
class PanelEstadisticas extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: "open" });
        this._resumen = null;
        this._porExamen = [];
    }

    connectedCallback() {
        this.mostrarPanel();
    }

    set resumen(datos) {
        this._resumen = datos;
        this.mostrarPanel();
    }

    get resumen() {
        return this._resumen;
    }

    set porExamen(datos) {
        this._porExamen = datos;
        this.mostrarPanel();
    }

    get porExamen() {
        return this._porExamen;
    }

    mostrarPanel() {
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    font-family: Arial, sans-serif;
                }

                .tarjetas {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
                    gap: 12px;
                }

                .dato {
                    background-color: #eff6ff;
                    border-radius: 8px;
                    padding: 12px;
                    text-align: center;
                }

                .dato strong {
                    display: block;
                    font-size: 1.6rem;
                    color: #1e3a8a;
                }

                .dato.verde strong {
                    color: #15803d;
                }

                .dato.rojo strong {
                    color: #b91c1c;
                }

                .barra {
                    display: flex;
                    height: 14px;
                    margin: 15px 0;
                    border-radius: 7px;
                    overflow: hidden;
                    background-color: #e5e7eb;
                }

                .barra-aprobados {
                    background-color: #16a34a;
                }

                .barra-reprobados {
                    background-color: #dc2626;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                }

                th, td {
                    border: 1px solid #d1d5db;
                    padding: 8px;
                    text-align: left;
                }

                th {
                    background-color: #1e3a8a;
                    color: white;
                }

                tr:nth-child(even) {
                    background-color: #f3f4f6;
                }

                .contenedor {
                    overflow-x: auto;
                }

                h4 {
                    color: #1e3a8a;
                    margin: 20px 0 8px;
                }
            </style>

            <div class="tarjetas" id="tarjetas"></div>

            <div class="barra" id="barra" role="img" aria-label="Proporción de aprobados y reprobados"></div>

            <h4>Resumen por examen</h4>

            <div class="contenedor">
                <table>
                    <thead>
                        <tr>
                            <th>Examen</th>
                            <th>Intentos</th>
                            <th>Aprobados</th>
                            <th>Reprobados</th>
                            <th>% aprobados</th>
                            <th>Promedio</th>
                        </tr>
                    </thead>

                    <tbody id="cuerpoTabla"></tbody>
                </table>
            </div>
        `;

        this.mostrarTarjetas();
        this.mostrarTabla();
    }

    mostrarTarjetas() {
        const tarjetas = this.shadowRoot.querySelector("#tarjetas");
        const barra = this.shadowRoot.querySelector("#barra");
        const r = this._resumen;

        if (!r) {
            return;
        }

        const datos = [
            { etiqueta: "Intentos", valor: r.total, clase: "" },
            { etiqueta: "Aprobados", valor: r.aprobados, clase: "verde" },
            { etiqueta: "Reprobados", valor: r.reprobados, clase: "rojo" },
            { etiqueta: "% aprobados", valor: r.porcentajeAprobados + "%", clase: "" },
            { etiqueta: "Promedio", valor: r.promedio + "%", clase: "" },
            { etiqueta: "Mejor nota", valor: r.mejor + "%", clase: "" },
            { etiqueta: "Nota más baja", valor: r.peor + "%", clase: "" }
        ];

        datos.forEach(dato => {
            const caja = document.createElement("div");
            caja.className = "dato " + dato.clase;

            const numero = document.createElement("strong");
            numero.textContent = dato.valor;

            const etiqueta = document.createElement("span");
            etiqueta.textContent = dato.etiqueta;

            caja.appendChild(numero);
            caja.appendChild(etiqueta);
            tarjetas.appendChild(caja);
        });

        // Barra verde (aprobados) y roja (reprobados)
        if (r.total > 0) {
            const verde = document.createElement("div");
            verde.className = "barra-aprobados";
            verde.style.width = (r.aprobados / r.total) * 100 + "%";

            const roja = document.createElement("div");
            roja.className = "barra-reprobados";
            roja.style.width = (r.reprobados / r.total) * 100 + "%";

            barra.appendChild(verde);
            barra.appendChild(roja);
        }
    }

    mostrarTabla() {
        const cuerpo = this.shadowRoot.querySelector("#cuerpoTabla");

        if (this._porExamen.length === 0) {
            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 6;
            celda.textContent = "Todavía no hay resultados para calcular estadísticas.";

            fila.appendChild(celda);
            cuerpo.appendChild(fila);

            return;
        }

        this._porExamen.forEach(examen => {
            const fila = document.createElement("tr");

            const textos = [
                examen.titulo,
                examen.total,
                examen.aprobados,
                examen.reprobados,
                examen.porcentajeAprobados + "%",
                examen.promedio + "%"
            ];

            textos.forEach(texto => {
                const celda = document.createElement("td");
                celda.textContent = texto;
                fila.appendChild(celda);
            });

            cuerpo.appendChild(fila);
        });
    }
}

customElements.define("panel-estadisticas", PanelEstadisticas);
