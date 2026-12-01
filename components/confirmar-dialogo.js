
class AcmeConfirmar extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: "open" });
        this._resolver = null;
    }

    connectedCallback() {
        this.mostrarDialogo();
    }

    mostrarDialogo() {
        this.shadowRoot.innerHTML = `
            <style>
                dialog {
                    border: none;
                    border-radius: 10px;
                    padding: 25px;
                    max-width: 420px;
                    width: calc(100% - 40px);
                    font-family: Arial, sans-serif;
                    color: #1f2937;
                }

                dialog::backdrop {
                    background-color: rgba(0, 0, 0, 0.5);
                }

                h3 {
                    margin: 0 0 10px;
                    color: #b91c1c;
                }

                p {
                    margin: 0 0 20px;
                }

                .botones {
                    display: flex;
                    justify-content: flex-end;
                    gap: 10px;
                }

                button {
                    padding: 10px 16px;
                    border: none;
                    border-radius: 5px;
                    color: white;
                    font-size: 1rem;
                    cursor: pointer;
                }

                #cancelar {
                    background-color: #6b7280;
                }

                #cancelar:hover {
                    background-color: #4b5563;
                }

                #aceptar {
                    background-color: #dc2626;
                }

                #aceptar:hover {
                    background-color: #b91c1c;
                }

                button:focus-visible {
                    outline: 3px solid #f59e0b;
                    outline-offset: 2px;
                }
            </style>

            <dialog>
                <h3>Confirmar eliminación</h3>

                <p id="texto"></p>

                <div class="botones">
                    <button id="cancelar" type="button" autofocus>Cancelar</button>
                    <button id="aceptar" type="button">Sí, eliminar</button>
                </div>
            </dialog>
        `;

        const dialogo = this.shadowRoot.querySelector("dialog");

        this.shadowRoot.querySelector("#cancelar").addEventListener("click", () => this.responder(false));
        this.shadowRoot.querySelector("#aceptar").addEventListener("click", () => this.responder(true));

        // Si se cierra con la tecla Escape, cuenta como "cancelar"
        dialogo.addEventListener("close", () => {
            if (this._resolver) {
                const resolver = this._resolver;

                this._resolver = null;
                resolver(false);
            }
        });
    }

    // Abre la ventana y devuelve una promesa con la respuesta (true o false)
    // opciones (opcional) cambia el título y el texto del botón
    preguntar(texto, opciones = {}) {
        this.shadowRoot.querySelector("h3").textContent = opciones.titulo || "Confirmar eliminación";
        this.shadowRoot.querySelector("#aceptar").textContent = opciones.boton || "Sí, eliminar";
        this.shadowRoot.querySelector("#texto").textContent = texto;
        this.shadowRoot.querySelector("dialog").showModal();

        return new Promise(resolver => {
            this._resolver = resolver;
        });
    }

    responder(valor) {
        const resolver = this._resolver;

        this._resolver = null;
        this.shadowRoot.querySelector("dialog").close();

        if (resolver) {
            resolver(valor);
        }
    }
}

customElements.define("acme-confirmar", AcmeConfirmar);
