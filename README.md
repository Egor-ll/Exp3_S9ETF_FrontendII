# Biblioteca Tacataca

Proyecto transversal de Desarrollo Frontend II para el caso “Lecturas para Todos”. Permite consultar el catálogo, la disponibilidad y los préstamos activos. El sistema es de solo lectura, tal como establece el alcance de la actividad.

## Requisitos e inicio

- Node.js 20 o superior
- npm

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173`.

## Funcionalidades del caso

- Inicio con resumen del catálogo, copias disponibles, préstamos activos y conexiones REST/GraphQL.
- Catálogo con filtro por género, búsqueda por título, autor o ISBN y un máximo de 10 resultados.
- Cada libro muestra título, autor, ISBN, cantidad prestada y disponible, y las personas asociadas a copias prestadas.
- Usuarios muestra perfiles e historial de préstamos con libro, autor, ISBN y fechas.
- Calendario de préstamos: verde para la fecha de préstamo y rojo para la fecha de devolución; al elegir un día filtra la lista.
- Préstamos permite buscar por persona, libro, autor o ISBN.
- La aplicación entra directo, sin login. No permite crear, editar ni eliminar registros.

## Tecnologías e integración mock

React, React Router, Redux Toolkit y Tailwind CSS organizan interfaz, navegación y estado. MSW intercepta solicitudes y responde con datos locales de demostración; no hay un servidor real ni cambios persistentes.

| Interfaz | Solicitud | Uso |
| --- | --- | --- |
| REST | `GET /api/books` | Catálogo; admite `?genre=` y devuelve hasta 10 libros |
| REST | `GET /api/users` | Socios y préstamos activos |
| GraphQL | `POST /graphql` | Consultas `Books` y `Users` |

Al iniciar, la aplicación consulta catálogo y socios mediante REST y consulta libros por GraphQL. El Dashboard expone el estado de ambas integraciones. El código de las respuestas mock se encuentra en `src/mocks/`.

## Pruebas y cobertura

```bash
npm test
npm run test:e2e
npm run build
# Secuencia completa:
npm run test:all
```

Última ejecución: **16/16 pruebas unitarias** y **8/8 pruebas end to end** aprobadas. Jest midió **88,40%** de sentencias, **76,56%** de ramas, **83,33%** de funciones y **92,56%** de líneas. Cypress midió **95,27%** de sentencias, **81,36%** de ramas, **90,17%** de funciones y **97,46%** de líneas. Los informes quedan en `coverage/`.

## Capturas de evidencia

Las pruebas E2E guardan capturas al ejecutarse. Estas muestran Inicio, Catálogo, Usuarios con calendario, Préstamos y el diseño móvil.

![Inicio con indicadores y conexiones mock](docs/capturas/library.cy.js/01-inicio.png)

![Catálogo de libros](docs/capturas/library.cy.js/02-catalogo.png)

![Catálogo en móvil](docs/capturas/library.cy.js/05-catalogo-movil.png)

## Estructura

```text
src/mocks/       datos y endpoints de lectura mock
src/pages/       Inicio, Catálogo, Usuarios y Préstamos
src/services/    cliente REST y GraphQL
src/test/        Jest y React Testing Library
cypress/e2e/     recorridos de consulta en Cypress
docs/capturas/   capturas de evidencia generadas por Cypress
architecture/    diagrama de arquitectura
```

## Preparación de la entrega

Las capturas de evidencia se generan al ejecutar `npm run test:e2e` y quedan en `docs/capturas/`. El video debe mostrar el sistema, sus consultas REST/GraphQL y la ejecución de las pruebas.
## Publicar en GitHub Pages

El repositorio incluye `.github/workflows/deploy-pages.yml`. Al subir cambios a `main`, GitHub Actions instala dependencias, ejecuta lint, pruebas unitarias y E2E y compila el sitio. El nombre del repositorio se usa automáticamente como subruta; las rutas directas se atienden con `dist/404.html`. El despliegue está separado y se ejecuta manualmente para que subir el código no publique el sitio antes de configurarlo.

1. El repositorio preparado para este proyecto es [Egor-ll/Exp3_S9ETF_FrontendII](https://github.com/Egor-ll/Exp3_S9ETF_FrontendII). Usa la rama `main`.
2. En GitHub, abre **Settings → Pages** y selecciona **GitHub Actions** como origen del despliegue.
3. Abre **Actions → Test and deploy to GitHub Pages → Run workflow**, marca `publish` y ejecútalo. La verificación termina antes del despliegue.
4. La URL será `https://<usuario>.github.io/<repositorio>/` (para repositorios de usuario `usuario.github.io`, será la raíz del dominio).

La app también inicia MSW en el sitio publicado y usa la subruta del repositorio para las llamadas mock y el registro del service worker.

