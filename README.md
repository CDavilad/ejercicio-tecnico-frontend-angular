# Prueba Técnica Frontend - Angular 2024

Aplicación frontend bancaria desarrollada con **Angular 21** como solución a la prueba técnica de nivel **SemiSenior**.

---

## Funcionalidades implementadas

| # | Funcionalidad | Descripción |
|---|---|---|
| F1 | Listado de productos | Tabla con productos cargados desde la API local |
| F2 | Búsqueda | Filtro en tiempo real por cualquier campo |
| F3 | Paginación | Selector de 5 / 10 / 20 registros con contador de resultados |
| F4 | Agregar producto | Formulario con validaciones completas |
| F5 | Editar producto | Menú contextual (⋮) → edición con ID bloqueado |
| F6 | Eliminar producto | Menú contextual (⋮) → modal de confirmación |

---

## Tecnologías y decisiones técnicas

- **Angular 21.2.9** — standalone components, signals API, zoneless
- **TypeScript strict** — tipado estricto en todo el proyecto
- **OnPush** change detection en todos los componentes
- **Lazy loading** en las rutas de features
- **SCSS puro** — sin frameworks de estilos (requisito del reto)
- **Skeleton screens** durante la carga de datos
- **Interceptor HTTP funcional** para manejo global de errores
- **Toast de error** global basado en signals
- **Jest 30** + `jest-preset-angular` para pruebas unitarias

---

## Cobertura de tests

```
Test Suites: 7 passed
Tests:       70 passed
Statements:  90.35%
Branches:    88.46%
Functions:   80.88%
Lines:       90.5%
```

---

## Cómo ejecutar

### Requisitos previos

- Node.js 18+
- Angular CLI instalado globalmente: `npm install -g @angular/cli`

### 1. Backend (API en puerto 3002)

```bash
cd angular-repo-interview-main/repo-interview-main
npm install
npm run start:dev
```

Verificar: `Servidor Iniciado` en consola y `http://localhost:3002` accesible.

### 2. Frontend

```bash
cd bank-app
npm install
ng serve
```

Abrir **http://localhost:4200** en el navegador.

> El backend debe estar corriendo antes de iniciar el frontend.

### 3. Tests unitarios

```bash
cd bank-app

# Sin cobertura
npm test -- --no-coverage

# Con reporte de cobertura
npm test -- --coverage
```

---

## Estructura del proyecto

```
.
├── angular-repo-interview-main/
│   └── repo-interview-main/      # Backend Node.js (puerto 3002)
└── bank-app/                     # Frontend Angular (puerto 4200)
    └── src/app/
        ├── core/
        │   ├── interceptors/     # errorInterceptor (manejo global de errores HTTP)
        │   ├── models/           # interfaces TypeScript (Product, respuestas)
        │   └── services/         # ProductService, ProductValidationService, ErrorNotificationService
        ├── features/
        │   ├── product-list/     # F1, F2, F3, F5, F6
        │   └── product-form/     # F4, F5
        └── shared/
            ├── header/           # Cabecera BANCO
            └── error-toast/      # Notificaciones de error globales
```
