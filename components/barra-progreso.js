
class BarraProgreso extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: "open" });
        this._total = 0;
        this._respondidas = 0;
    }

    connectedCallback() {
        this.mostrarBarra();
    }

    set total(valor) {
        this._total = valor;
        this.actualizar();
    }

    get total() {
        return this._total;
    }

    set respondidas(valor) {
        this._respondidas = valor;
        this.actualizar();
    }

    get respondidas() {
        return this._respondidas;
    }

    mostrarBarra() {
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    display: block;
                    font-family: Arial, sans-serif;
                }

                p {
                    margin: 0 0 5px;
                    font-size: 0.9rem;
                }

                .pista {
                    height: 12px;
                    background-color: rgba(255, 255, 255, 0.3);
                    border-radius: 6px;
                    overflow: hidden;
                }

                .relleno {
                    height: 100%;
                    width: 0;
                    background-color: #4ade80;
                    border-radius: 6px;
                    transition: width 0.3s ease;
                }
            </style>

            <p id="texto"></p>

            <div class="pista" role="progressbar" aria-label="Progreso del examen"
                 aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                <div class="relleno"></div>
            </div>
        `;

        this.actualizar();
    }

    actualizar() {
        const texto = this.shadowRoot.querySelector("#texto");

        // Todavía no se dibujó la barra
        if (!texto) {
            return;
        }

        const porcentaje = this._total === 0 ? 0 : Math.round((this._respondidas / this._total) * 100);

        texto.textContent = "Progreso: " + this._respondidas + " de " + this._total +
            " preguntas respondidas (" + porcentaje + "%)";

        this.shadowRoot.querySelector(".relleno").style.width = porcentaje + "%";
        this.shadowRoot.querySelector(".pista").setAttribute("aria-valuenow", porcentaje);
    }
}

customElements.define("barra-progreso", BarraProgreso);
