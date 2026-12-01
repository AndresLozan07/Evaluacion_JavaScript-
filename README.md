# Plataforma para exámenes – Acme School

Aplicación web hecha con HTML, CSS y JavaScript (sin frameworks) para que los estudiantes de la escuela Acme presenten exámenes en línea y para que administrativos y docentes los gestionen.

## Módulos

| Módulo | Acceso | Qué hace |
|---|---|---|
| Login | Público | Inicio de sesión con correo y contraseña |
| Gestión de usuarios | Privado | Crear, actualizar y eliminar usuarios |
| Gestión de exámenes | Privado | Crear, actualizar y eliminar exámenes y sus preguntas |
| Resolución de exámenes | Público | Elegir un examen, resolverlo con reloj y ver el resultado |
| Resultados | Privado | Historial de intentos, estadísticas y exportación a CSV o JSON |
| Panel de administración | Privado | Resumen de usuarios, exámenes, intentos y actividad |
| Banco de preguntas | Privado | Preguntas reutilizables y reporte de duplicadas |
| Notificaciones y actividad | Privado | Avisos internos y registro de acciones |
| Mi perfil | Privado | Editar los datos propios y cambiar la contraseña |

## Estructura del proyecto

```
Proyecto-javaScript/
├── components/        Web Components (header, tablas, pregunta, confirmación, progreso, resultados y estadísticas)
├── css/styles.css     Colores y estilos generales
├── data/              JSON con los datos iniciales
├── docs/              Documento de requisitos
├── html/              Una página HTML por cada vista
├── js/                Un archivo JS por página + storage.js, auth.js y un archivo por cada funcionalidad adicional
└── README.md
```

## Cómo ejecutarlo

1. Abrir la carpeta en Visual Studio Code.
2. Iniciar **Live Server** sobre `html/index.html` (es necesario porque los datos iniciales se cargan con `fetch`).
3. Usuario de prueba: `admin@acmeschool.com` / `Admin123`.
4. Los estudiantes entran directamente a `html/resolver-examenes.html`, sin iniciar sesión.

## Cómo está hecho

- **Persistencia:** `localStorage` con las claves `acme_usuarios`, `acme_examenes`, `acme_resultados`, `acme_banco`, `acme_actividad` y `acme_notificaciones`. La primera vez se llenan desde los archivos de `data/`. Todo el acceso pasa por `js/storage.js`.
- **Sesión:** `sessionStorage` (`js/auth.js`). Las páginas privadas llaman a `protegerPagina()` y, si no hay sesión, redirigen al login.
- **Web Components:** `<acme-header>`, `<tabla-usuarios>`, `<tabla-examenes>` y `<acme-pregunta>`. Los componentes avisan a la página con eventos personalizados (`editar-usuario`, `eliminar-examen`, `cerrar-sesion`, etc.).
- **Reloj del examen:** se calcula con la hora real (`Date.now()`) y la hora de inicio de cada intento (examen + estudiante) queda en `localStorage` (`js/temporizador-persistente.js`). Así no se atrasa y no se reinicia si se recarga la página o se cierra la pestaña. Al llegar a 0 el examen se termina solo.
- **Reglas de datos:** identificación y correo únicos por usuario, código único por examen, mínimo 2 respuestas por pregunta y una sola respuesta correcta. Un examen sin preguntas no aparece a los estudiantes.
- **Accesibilidad y diseño:** etiquetas en todos los campos, foco visible, `role="timer"` en el reloj, diseño responsive, transiciones suaves y respeto a `prefers-reduced-motion`.

## Funcionalidades adicionales

Cada funcionalidad vive en su propio archivo de `js/` y las páginas la importan.

| Funcionalidad | Archivo JS | Web Component | Dónde se ve |
|---|---|---|---|
| Buscador y filtros de usuarios | `buscador-usuarios.js` | – | `usuarios.html` |
| Buscador y filtros de exámenes | `buscador-examenes.js` | – | `examenes.html` y `resolver-examenes.html` |
| Validaciones y registros duplicados | `validaciones-formularios.js` | – | usuarios, exámenes, preguntas y datos del estudiante |
| Confirmación antes de eliminar | `confirmar-eliminacion.js` | `<acme-confirmar>` (`confirmar-dialogo.js`) | eliminar usuario, examen o pregunta |
| Ordenamiento de exámenes | `ordenar-examenes.js` | – | `examenes.html` y `resolver-examenes.html` |
| Edición y duplicación | `duplicar-registros.js` (la edición ya estaba en `examenes.js`) | botón *Duplicar* en `<tabla-examenes>` | `examenes.html` |
| Barra de progreso | `barra-progreso.js` | `<barra-progreso>` | `realizar-examen.html` |
| Preguntas y respuestas aleatorias | `orden-aleatorio.js` | – | `realizar-examen.html` |
| Historial de intentos | `historial-intentos.js` | `<tabla-resultados>` | `resultados.html` y `resultado-examen.html` |
| Estadísticas | `estadisticas-resultados.js` | `<panel-estadisticas>` | `resultados.html` |
| Exportación a CSV o JSON | `exportar-resultados.js` | – | `resultados.html` |
| Temporizador que no se reinicia | `temporizador-persistente.js` | – | `realizar-examen.html` |

Archivos de apoyo: `utilidades.js` (texto sin tildes y formato de fecha) y `resultados.js` (script de la página `resultados.html`).

Eventos nuevos: `duplicar-examen` (de `<tabla-examenes>`) y `respuesta-cambiada` (de `<acme-pregunta>`, lo usa la barra de progreso).

Detalles útiles:

- **Validaciones:** cada función devuelve `null` si todo está bien o `{ campo, mensaje }` con el primer error; la página muestra el mensaje y marca el campo en rojo.
- **Duplicados:** usuarios (identificación y correo), exámenes (código), preguntas (mismo texto dentro del examen) y respuestas (no se repiten dentro de una pregunta). Al editar se ignora el propio registro.
- **Orden aleatorio:** se mezcla una copia del examen; lo guardado no cambia. El orden de cada intento queda en `localStorage` para que recargar no lo cambie.
- **Intentos:** el número de intento se calcula con la fecha (primer intento = 1) por estudiante y examen; no se guarda aparte.
- **CSV:** usa `;` como separador y coma decimal para abrirse bien en Excel en español (se cambia en la constante `SEPARADOR` de `exportar-resultados.js`).
- **Exportación y estadísticas** trabajan sobre lo que se ve en `resultados.html`, así que respetan los filtros.

## Funcionalidades nuevas

| Funcionalidad | Archivo JS | Dónde se ve |
|---|---|---|
| Panel de administración | `panel-admin.js` | `panel.html` |
| Activar y desactivar usuarios | `estado-usuarios.js` | `usuarios.html` y login |
| Perfil y cambio de contraseña | `perfil.js` | `perfil.html` |
| Categorías y dificultad | `clasificacion.js` | exámenes, preguntas y banco |
| Banco de preguntas | `banco-preguntas.js` | `banco.html` y `examenes.html` |
| Preguntas duplicadas | `preguntas-duplicadas.js` | al guardar y en `banco.html` |
| Programación por fecha y hora | `programacion-examenes.js` | `examenes.html` y módulo público |
| Estados del examen | `estados-examen.js` | `examenes.html` |
| Instrucciones previas | `instrucciones-examen.js` | `datos-estudiante.html` |
| Revisión de respuestas | `revision-respuestas.js` | `resultado-examen.html` |
| Navegación y pendientes | `navegacion-preguntas.js` | `realizar-examen.html` |
| Registro de actividad | `registro-actividad.js` | `actividad.html` |
| Notificaciones internas | `notificaciones.js` | `notificaciones.html` y encabezado |

Archivos de apoyo: `interfaz.js` (mensajes y elementos), `formulario-pregunta.js` (formulario compartido por exámenes y banco), `banco.js`, `pagina-actividad.js` y `pagina-notificaciones.js` (scripts de página).

Eventos nuevos: `cambiar-estado-usuario` y `cambiar-estado-examen`.

### Reglas

- **Estados:** borrador → publicado → cerrado → finalizado. Un publicado puede volver a borrador y un cerrado puede publicarse otra vez. Finalizado es definitivo: no se edita (sí se puede duplicar, eliminar o guardar sus preguntas en el banco).
- **Exámenes nuevos y duplicados:** empiezan en borrador; hay que publicarlos. Los que ya existían se toman como publicados.
- **Programación:** la fecha de cierre es el límite para **comenzar**. Quien ya empezó conserva su tiempo completo.
- **Duplicadas:** el texto idéntico dentro de un examen se bloquea. Si es igual o muy parecido (80% de palabras en común) a otra pregunta, se muestra un aviso. No detecta preguntas con el mismo sentido escritas con otras palabras.
- **Revisión:** se muestra al terminar cada intento, con las respuestas correctas. Los intentos anteriores a esta versión no la tienen.
- **Permisos:** todos los usuarios activos (Administrativo y Docente) usan los módulos privados, como antes.
- **Notificaciones:** se guardan en el navegador; no son correos ni llegan a otros equipos.

## Estructura de datos (JSON)

```json
{
  "id": "EX001",
  "codigo": "EX001",
  "titulo": "Examen de JavaScript",
  "tiempo": 30,
  "porcentajeAprobacion": 70,
  "descripcion": "Evaluación básica de JavaScript",
  "activo": true,
  "preguntas": [
    {
      "id": "P001",
      "descripcion": "¿Qué palabra se utiliza para declarar una variable?",
      "respuestas": [
        { "id": "R001", "descripcion": "let", "correcta": true },
        { "id": "R002", "descripcion": "print", "correcta": false }
      ]
    }
  ]
}
```

Campos opcionales nuevos: en exámenes `categoria`, `dificultad`, `instrucciones`, `estado`, `fechaInicio` y `fechaCierre`; en preguntas `categoria` y `dificultad`; en usuarios `activo`; en resultados `revision`.

## Limitaciones conocidas

- Las respuestas correctas quedan en el navegador y se muestran en la revisión, por lo que un estudiante podría verlas antes de un nuevo intento.
- Las fechas usan el reloj del equipo.
- Las contraseñas se guardan en texto plano en `localStorage` porque es un proyecto académico sin servidor. En un sistema real se guardarían cifradas en una base de datos.
- Los datos viven en el navegador: cada navegador tiene su propia copia.

## Autor

Andrés Felipe Lozano Ramirez – Unidades Tecnológicas de Santander
