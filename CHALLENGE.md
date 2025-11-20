# 📄 _Technical Test – Digital Platform_

## 1. Introducción

Se te solicita crear una aplicación que cargue candidatos desde un frontend y que sean procesados por un backend.

---

## 2. Requisitos

- Usar **Angular 16+** con **Angular Material**.
- Usar **Reactive Forms** para recolectar la información requerida.
- Usar **NestJS** para el backend.

---

## 3. Frontend

El formulario debe incluir:

1. **Nombre** (string) – _obligatorio_
2. **Apellido** (string) – _obligatorio_
3. **Un archivo Excel** con las siguientes columnas (solo 1 fila por Excel) – _obligatorio_:
   - **Seniority** (_junior | senior_)
   - **Años de experiencia** (número)
   - **Disponibilidad** (boolean)

---

## 4. Backend

El backend realizado en **NestJS** debe:

- Recibir el formulario enviado desde el frontend.
- Procesar el archivo Excel.
- Responder con los datos combinados en un **JSON**.
- El frontend debe **almacenar el JSON de forma incremental**.
- Con la información acumulada se debe mostrar una **tabla** con 5 columnas:

| Campo          |
| -------------- |
| nombre         |
| apellido       |
| seniority      |
| años           |
| disponibilidad |

---

## 5. Notas

- El candidato puede elegir **cómo almacenar/persistir los datos** en el frontend.
- Se valorará positivamente:
  - Uso de **programación funcional** y **reactiva**.
  - Aprovechar los recursos del framework para **minimizar código personalizado**.
  - Uso de **standalone components**.
  - Inclusión de **tests (preferiblemente Jest)**.

---

### 📌 Entrega

El código debe subirse a un **repositorio público en GitHub** y compartir la URL para revisión.
