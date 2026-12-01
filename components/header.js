
class AcmeHeader extends HTMLElement {
    constructor() {
        super();

        this.attachShadow({ mode: "open" });
    }

    // "avisos" es el número de notificaciones sin leer
    static get observedAttributes() {
        return ["avisos"];
    }

    attributeChangedCallback() {
        this.mostrarContador();
    }

    mostrarContador() {
        const contador = this.shadowRoot.querySelector("#contadorAvisos");

        if (contador) {
            const avisos = Number(this.getAttribute("avisos")) || 0;

            contador.textContent = avisos;
            contador.hidden = avisos === 0;
        }
    }

    connectedCallback() {
        this.mostrarHeader();
    }

    mostrarHeader() {
        this.shadowRoot.innerHTML = `
            <style>
                header {
                    background-color: #1e3a8a;
                    color: white;
                    padding: 20px;
                    font-family: Arial, sans-serif;
                }

                h1 {
                    margin: 0 0 15px;
                }

                nav {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 15px;
                    align-items: center;
                }

                #contadorAvisos {
                    background-color: #dc2626;
                    border-radius: 10px;
                    padding: 1px 7px;
                    font-size: 0.8rem;
                }

                a {
                    color: white;
                    text-decoration: none;
                }

                a:hover {
                    text-decoration: underline;
                }

                button {
                    background-color: #dc2626;
                    color: white;
                    border: none;
                    padding: 8px 12px;
                    border-radius: 5px;
                    cursor: pointer;
                }

                button:hover {
                    background-color: #b91c1c;
                }
            </style>

            <header>
                <h1>Acme School</h1>

                <nav>
                    <a href="panel.html">Panel</a>
                    <a href="usuarios.html">Usuarios</a>
                    <a href="examenes.html">Exámenes</a>
                    <a href="resultados.html">Resultados</a>
                    <a href="banco.html">Banco</a>
                    <a href="notificaciones.html">Notificaciones <span id="contadorAvisos" hidden></span></a>
                    <a href="actividad.html">Actividad</a>
                    <a href="perfil.html">Mi perfil</a>
                    <a href="resolver-examenes.html">Resolver exámenes</a>

                    <button id="cerrarSesion" type="button">
                        Cerrar sesión
                    </button>
                </nav>
            </header>
        `;

        this.mostrarContador();

        const boton = this.shadowRoot.querySelector("#cerrarSesion");

        boton.addEventListener("click", () => {
            this.dispatchEvent(
                new CustomEvent("cerrar-sesion", {
                    bubbles: true,
                    composed: true
                })
            );
        });
    }
}

customElements.define("acme-header", AcmeHeader);
