# 📄 Digital Platform - Gestión de Candidatos (Backend)

API REST desarrollada con **NestJS** y **TypeScript** para gestionar la carga y procesamiento de candidatos desde archivos Excel. Este backend procesa archivos Excel enviados desde el frontend, extrae información estructurada y devuelve respuestas en formato JSON.

---

## 📋 Tabla de Contenidos

- [Características](#-características)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Ejecución](#-ejecución)
- [Testing](#-testing)
- [Documentación API](#-documentación-api)
- [Formato del Excel](#-formato-del-excel)
- [Ejemplos de Uso](#-ejemplos-de-uso)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Tecnologías Utilizadas](#-tecnologías-utilizadas)

---

## ✨ Características

- ✅ **Upload de candidatos** mediante multipart/form-data
- ✅ **Procesamiento de archivos Excel** (.xlsx, .xls) con validación estricta
- ✅ **Validaciones robustas** con `class-validator`
- ✅ **Documentación interactiva** con Swagger/OpenAPI
- ✅ **Tests unitarios y E2E** con Vitest
- ✅ **CORS habilitado** para frontend en `localhost:4200`
- ✅ **Límite de tamaño** de archivo (2MB)
- ✅ **TypeScript estricto** para mayor seguridad de tipos
- ✅ **Arquitectura modular** con separación de capas (API, Application, Domain)

---

## 🔧 Requisitos Previos

- **Node.js** >= 22.20.0
- **Yarn** >= 4.9.1
- **Git**

---

## 📦 Instalación

1. **Clonar el repositorio:**

```bash
git clone <repository-url>
cd scalian-technical-test-api
```

2. **Instalar dependencias:**

```bash
yarn install
```

---

## ⚙️ Configuración

### Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto (opcional):

```env
PORT=3000
```

**Nota:** Si no se especifica, el puerto por defecto es `3000`.

---

## 🚀 Ejecución

### Modo Desarrollo

```bash
yarn dev
```

La API estará disponible en: `http://localhost:3000`

### Modo Producción

```bash
# Compilar el proyecto
yarn build

# Iniciar la aplicación
yarn start
```

### Swagger UI

Una vez iniciada la aplicación, accede a la documentación interactiva:

🔗 **http://localhost:3000/api/docs**

---

## 🧪 Testing

### Ejecutar Todos los Tests

```bash
yarn test
```

### Tests Unitarios

```bash
yarn test:unit
```

### Tests E2E (End-to-End)

```bash
yarn test:e2e
```

### Coverage de Tests

Los tests generan automáticamente reportes de cobertura en la carpeta `coverage/`.

---

## 📚 Documentación API

### **POST** `/api/candidates/upload`

Endpoint para subir un candidato con archivo Excel.

#### Request

**Content-Type:** `multipart/form-data`

**Campos:**

| Campo     | Tipo   | Requerido | Descripción                  |
| --------- | ------ | --------- | ---------------------------- |
| `name`    | string | ✅        | Nombre del candidato         |
| `surname` | string | ✅        | Apellido del candidato       |
| `file`    | file   | ✅        | Archivo Excel (.xlsx o .xls) |

#### Response (200 OK)

```json
{
	"name": "Juan",
	"surname": "Pérez",
	"seniority": "senior",
	"years": 5,
	"availability": true
}
```

#### Errores

**400 Bad Request:**

- Archivo no proporcionado
- Archivo excede 2MB
- Tipo MIME inválido
- Excel con formato incorrecto
- Campos faltantes o inválidos

**500 Internal Server Error:**

- Error interno del servidor

---

## 📊 Formato del Excel

El archivo Excel debe cumplir con los siguientes requisitos:

### Estructura Requerida

- **1 sola hoja** (sheet)
- **Exactamente 1 fila de datos** (sin contar la cabecera)
- **3 columnas obligatorias** con los siguientes nombres:

| Columna        | Tipo    | Valores Permitidos                     | Descripción          |
| -------------- | ------- | -------------------------------------- | -------------------- |
| `Seniority`    | string  | `junior` o `senior`                    | Nivel de experiencia |
| `Years`        | number  | >= 0                                   | Años de experiencia  |
| `Availability` | boolean | `true`, `false`, `1`, `0`, `yes`, `no` | Disponibilidad       |

### Ejemplo de Excel Válido

| Seniority | Years | Availability |
| --------- | ----- | ------------ |
| senior    | 5     | true         |

**Archivo de ejemplo:** [`example-candidate.xlsx`](./example-candidate.xlsx)

---

## 🔍 Ejemplos de Uso

### cURL

```bash
# Ejemplo de upload con cURL
curl -X POST http://localhost:3000/api/candidates/upload \
  -F "name=Juan" \
  -F "surname=Pérez" \
  -F "file=@example-candidate.xlsx"
```

### Postman

1. **Method:** POST
2. **URL:** `http://localhost:3000/api/candidates/upload`
3. **Body:**
   - Seleccionar `form-data`
   - Agregar campos:
     - `name` (Text): "Juan"
     - `surname` (Text): "Pérez"
     - `file` (File): Seleccionar `example-candidate.xlsx`
4. **Send**

También puedes importar la colección de Postman incluida en el repositorio.

---

## 📁 Estructura del Proyecto

```
scalia-technical-test-api/
├── src/
│   ├── contexts/
│   │   ├── candidates/              # Módulo de candidatos
│   │   │   ├── api/
│   │   │   │   └── controllers/     # Controllers (capa API)
│   │   │   ├── application/
│   │   │   │   └── services/        # Services (lógica de negocio)
│   │   │   ├── domain/
│   │   │   │   ├── dtos/            # DTOs y validaciones
│   │   │   │   └── models/          # Modelos de dominio
│   │   │   └── candidates.module.ts
│   │   └── shared/                  # Código compartido
│   │       ├── interceptors/        # Interceptors custom
│   │       └── logger/              # Logger service
│   ├── health/                      # Health check module
│   ├── types/                       # Declaraciones de tipos globales
│   ├── app.module.ts                # Módulo raíz
│   ├── main.ts                      # Bootstrap de la aplicación
│   └── constants.ts                 # Constantes globales
├── tests/
│   ├── e2e/                         # Tests End-to-End
│   └── unit/                        # Tests Unitarios
│       └── contexts/
│           └── candidates/
├── scripts/                         # Scripts de utilidad
├── example-candidate.xlsx           # Excel de ejemplo
├── package.json
├── tsconfig.json
├── vitest.config.unit.ts            # Config de tests unitarios
├── vitest.config.e2e.ts             # Config de tests E2E
└── README.md
```

### Arquitectura en Capas

Este proyecto sigue una **arquitectura hexagonal/DDD simplificada**:

- **API Layer** (`api/`): Controllers que exponen endpoints HTTP
- **Application Layer** (`application/`): Services con lógica de negocio
- **Domain Layer** (`domain/`): Modelos, DTOs y reglas de dominio

---

## 🛠 Tecnologías Utilizadas

### Core

- **[NestJS](https://nestjs.com/)** 10.x - Framework para Node.js
- **[Fastify](https://www.fastify.io/)** - Web server de alto rendimiento
- **[TypeScript](https://www.typescriptlang.org/)** 5.x - Strict mode habilitado

### Procesamiento de Archivos

- **[xlsx (SheetJS)](https://sheetjs.com/)** - Parser de archivos Excel
- **[@fastify/multipart](https://github.com/fastify/fastify-multipart)** - Manejo de multipart/form-data

### Validación

- **[class-validator](https://github.com/typestack/class-validator)** - Validación de DTOs
- **[class-transformer](https://github.com/typestack/class-transformer)** - Transformación de objetos

### Documentación

- **[@nestjs/swagger](https://docs.nestjs.com/openapi/introduction)** - Documentación OpenAPI/Swagger

### Testing

- **[Vitest](https://vitest.dev/)** - Framework de testing
- **[Supertest](https://github.com/visionmedia/supertest)** - Testing de APIs HTTP

### Linting & Formatting

- **[ESLint](https://eslint.org/)** - Linter
- **[Prettier](https://prettier.io/)** - Code formatter

---

## 🔒 Seguridad

- ✅ Validación de **tipo MIME** y **extensión** de archivos
- ✅ Límite de **tamaño de archivo** (2MB)
- ✅ **Sanitización** de inputs con `class-validator`
- ✅ **CORS** configurado para orígenes permitidos
- ✅ **No se ejecuta código** del Excel (solo lectura de datos)

---

## 📝 Scripts Disponibles

| Script           | Descripción                                 |
| ---------------- | ------------------------------------------- |
| `yarn dev`       | Inicia el servidor en modo desarrollo       |
| `yarn build`     | Compila el proyecto para producción         |
| `yarn start`     | Inicia el servidor en modo producción       |
| `yarn test`      | Ejecuta todos los tests con cobertura       |
| `yarn test:unit` | Ejecuta solo tests unitarios                |
| `yarn test:e2e`  | Ejecuta solo tests E2E                      |
| `yarn lint`      | Ejecuta el linter                           |
| `yarn lint:fix`  | Ejecuta el linter y corrige automáticamente |
| `yarn format`    | Formatea el código con Prettier             |
