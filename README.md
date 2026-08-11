# 🚚 TrackFlow Hub

<div align="center">

### Logística visible para cada envío, ruta y operador

**Plataforma web para conectar clientes, operadores logísticos, empresas de transporte y administradores en un solo ecosistema.**

![Versión](https://img.shields.io/badge/versi%C3%B3n-3.0.0-198754?style=for-the-badge)
![Estado](https://img.shields.io/badge/estado-entregable%20final-0d9488?style=for-the-badge)
![Grupo](https://img.shields.io/badge/grupo-10-1a3c34?style=for-the-badge)
![USAC](https://img.shields.io/badge/USAC-An%C3%A1lisis%20y%20Dise%C3%B1o%20de%20Sistemas%201-d97706?style=for-the-badge)

</div>

---

## 📌 Descripción del proyecto

**TrackFlow Hub** es un sistema de gestión de envíos y transporte que reúne en una misma plataforma la contratación de servicios logísticos, la publicación de rutas, la administración de flotas, los pagos simulados y el seguimiento operativo.

La plataforma organiza la experiencia según el tipo de usuario. Un cliente puede localizar y contratar alternativas de envío o transporte; un operador logístico puede publicar sus servicios y controlar reservaciones; una empresa de transporte puede administrar su flota y sus rutas; y el equipo administrador supervisa registros, usuarios, reportes e información global del sistema.

<div align="center">
  <img src="./trackflow-hub/Proyecto/documentacion/assets/LandingPageCompleta.png" alt="Página principal de TrackFlow Hub" width="720">
  <p><em>Página pública de TrackFlow Hub y presentación general de sus servicios.</em></p>
</div>

---

## 🎯 Objetivo

Centralizar el ciclo completo de una operación logística: desde el registro y validación de los participantes hasta la búsqueda, reservación, pago, seguimiento y evaluación de un servicio. TrackFlow Hub busca ofrecer información clara, control por roles y trazabilidad para todas las partes involucradas.

---

## 👥 Usuarios del sistema

| Rol | ¿Qué puede hacer? |
|:---:|---|
| 👤 **Cliente** | Buscar servicios de envío y rutas de transporte, aplicar filtros, programar reservaciones, gestionar un carrito, realizar pagos simulados, utilizar cupones, cancelar dentro del plazo permitido, calificar y reportar inconvenientes. |
| 📦 **Operador logístico** | Publicar servicios con fotografías, zonas, capacidad y precio; administrar su disponibilidad; consultar el calendario de envíos; gestionar reportes, calificaciones, cupones y solicitudes de cambio de perfil. |
| 🚌 **Empresa de transporte** | Registrar vehículos, administrar rutas, importar rutas desde archivos CSV, suspender o cancelar operaciones por emergencia, crear cupones y consultar reportes de actividad. |
| 🛡️ **Administrador** | Aprobar o rechazar solicitudes, organizar reuniones de validación para empresas, gestionar usuarios y vetos, resolver reportes y cambios de perfil, registrar administradores y consultar informes generales. |

---

## ✨ Funcionalidades principales

### 🔐 Acceso y seguridad

- Registro diferenciado para clientes, operadores logísticos y empresas de transporte.
- Verificación de correo mediante código de seis dígitos.
- Aprobación administrativa para perfiles operativos.
- Acceso protegido de acuerdo con el rol de cada usuario.
- Segundo factor de autenticación por correo para administradores.
- Notificaciones internas y correos sobre solicitudes, cambios y operaciones importantes.

### 📦 Envíos y reservaciones

- Catálogo con filtros por zona, operador, precio, capacidad y calificación.
- Ficha detallada con fotografías, cobertura, precio y comentarios.
- Programación de fechas con validación de disponibilidad y anticipación mínima.
- Calendario para que el operador consulte sus compromisos.
- Estados operativos para identificar servicios activos, en tránsito, entregados o cancelados.

### 🚛 Transporte, rutas y flota

- Catálogo de rutas por destino, fecha, empresa, vehículo y precio.
- Registro y mantenimiento de la flota de cada empresa.
- Creación manual e importación masiva de rutas mediante CSV.
- Suspensión temporal y cancelación de emergencia con aviso a clientes afectados.
- Sugerencias de servicios complementarios según el destino elegido.

### 🛒 Compras, promociones y pagos

- Carrito persistente para conservar los servicios seleccionados.
- Métodos de pago simulados y validación de tarjetas con el algoritmo de Luhn.
- Saldo ficticio para demostrar el flujo completo de compra.
- Cupones creados por operadores o empresas y enviados a clientes seleccionados.
- Historial de pagos, cancelaciones y reembolsos.

### 📊 Calidad, reportes e información

- Calificaciones y reseñas al finalizar un servicio.
- Reportes entre clientes, operadores y administración, con evidencia adjunta.
- Flujo de revisión con estados enviado, en revisión, aceptado y rechazado.
- Informes PDF de ganancias, historial, calificaciones, rutas, usuarios e ingresos.
- Paneles con indicadores y accesos rápidos según el rol.

---

## 🔄 ¿Cómo funciona?

| Etapa | Proceso |
|:---:|---|
| **1. Registro** | El usuario crea una cuenta según su rol y verifica su correo. |
| **2. Validación** | Los operadores y empresas pasan por revisión administrativa antes de publicar servicios. |
| **3. Búsqueda** | El cliente compara envíos o rutas utilizando filtros y recomendaciones. |
| **4. Reservación** | Selecciona fechas, origen, destino y añade servicios al carrito. |
| **5. Pago** | Confirma la operación mediante el entorno de pagos simulado y puede aplicar cupones. |
| **6. Seguimiento** | Consulta el estado de sus servicios, recibe notificaciones y puede cancelar bajo las reglas definidas. |
| **7. Cierre** | Al terminar, califica el servicio o genera un reporte si ocurrió algún problema. |

---

## 📸 La aplicación

### Inicio de sesión

<div align="center">
  <img src="./trackflow-hub/Proyecto/documentacion/assets/Login.jpg" alt="Inicio de sesión de TrackFlow Hub" width="820">
  <p><em>Acceso centralizado y redirección automática al panel correspondiente.</em></p>
</div>

### Registro por tipo de cuenta

<div align="center">
  <img src="./trackflow-hub/Proyecto/documentacion/assets/Registro.jpg" alt="Registro por roles en TrackFlow Hub" width="820">
  <p><em>Formulario adaptable para clientes, operadores logísticos y empresas de transporte.</em></p>
</div>

### Panel administrativo

<div align="center">
  <img src="./trackflow-hub/Proyecto/documentacion/assets/Dashboard.jpg" alt="Dashboard administrativo de TrackFlow Hub" width="900">
  <p><em>Resumen de usuarios, solicitudes pendientes, reportes y distribución por rol.</em></p>
</div>

### Gestión de solicitudes

<div align="center">
  <img src="./trackflow-hub/Proyecto/documentacion/assets/SolicitudRegistro.jpg" alt="Gestión de solicitudes de registro" width="900">
  <p><em>Revisión separada de operadores logísticos y empresas de transporte.</em></p>
</div>

---

## 🧩 Arquitectura general

TrackFlow Hub utiliza una arquitectura cliente-servidor organizada en tres partes principales:

| Capa | Responsabilidad |
|:---:|---|
| **Aplicación web** | Presenta las pantallas, paneles y flujos de interacción de cada rol. |
| **API y lógica de negocio** | Procesa autenticación, permisos, reservaciones, pagos, promociones, reportes y notificaciones. |
| **Persistencia** | Conserva usuarios, servicios, rutas, pagos y demás información operativa en una base de datos relacional. |

Los componentes se ejecutan en contenedores independientes y se comunican mediante una API REST. El sistema también se conecta con un servicio de correo para verificaciones, doble factor de autenticación y avisos automáticos.

<div align="center">
  <img src="./trackflow-hub/Proyecto/documentacion/assets/despliegue.png" alt="Arquitectura de despliegue de TrackFlow Hub" width="950">
  <p><em>Despliegue de la aplicación web, API, base de datos y servicio de correo.</em></p>
</div>

---

## 🛠️ Tecnologías aplicadas

<div align="center">

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=111827)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-4.2-092E20?style=flat-square&logo=django&logoColor=white)
![SQL Server](https://img.shields.io/badge/SQL_Server-2022-CC2927?style=flat-square&logo=microsoftsqlserver&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?style=flat-square&logo=playwright&logoColor=white)

</div>

| Área | Tecnologías | Aplicación dentro del proyecto |
|---|---|---|
| **Frontend** | React 19, React Router, Vite 8 y Tailwind CSS 4 | Interfaz SPA, navegación por módulos, paneles y diseño adaptable. |
| **Backend** | Python 3.11, Django 4.2 y Django REST Framework | API REST, reglas de negocio, validaciones y separación funcional por módulos. |
| **Seguridad** | JWT, hash de contraseñas y 2FA por correo | Sesiones autenticadas, control de acceso por roles y protección del panel administrativo. |
| **Base de datos** | Microsoft SQL Server 2022, Django ORM y ODBC Driver 18 | Persistencia relacional y acceso estructurado a la información. |
| **Comunicación** | SMTP de Gmail | Verificación de cuentas, credenciales temporales, cupones y notificaciones. |
| **Documentos y multimedia** | ReportLab y Pillow | Generación de informes PDF y manejo de imágenes o evidencias. |
| **Infraestructura** | Docker, Docker Compose y Nginx | Construcción, aislamiento y publicación de los componentes del sistema. |
| **Calidad** | Playwright, ESLint y pruebas de Django | Pruebas de flujos completos, revisión del frontend y validación del backend. |
| **Diseño y gestión** | Figma, Trello, Git, GitHub, GitFlow y Conventional Commits | Prototipado, organización Scrum y control colaborativo de versiones. |

---

## 📐 Reglas importantes del sistema

- Los pagos de este proyecto son **simulados**; no se conecta una pasarela bancaria real.
- Una tarjeta se comprueba con el algoritmo de Luhn antes de aceptar el método de pago.
- El cliente debe cancelar con al menos **24 horas de anticipación** para aplicar el flujo normal de reembolso.
- En servicios de operador, el **80 %** corresponde al operador y el **20 %** a la plataforma.
- En servicios de empresa de transporte, el **90 %** corresponde a la empresa y el **10 %** a la plataforma.
- Los cambios de perfil de operadores y empresas requieren aprobación administrativa.
- Una cancelación de emergencia puede suspender la oferta y notificar a los clientes afectados.

> **Nota:** TrackFlow Hub es un proyecto académico. Las cifras, saldos, cobros y operaciones financieras se utilizan para demostrar el comportamiento del sistema.

---

## 👨‍💻 Equipo de desarrollo

Proyecto desarrollado por el **Grupo 10** para el curso **Análisis y Diseño de Sistemas 1**, Escuela de Vacaciones 2026, Universidad de San Carlos de Guatemala.

| Participante | Carné | Participación destacada |
|---|:---:|---|
| **Edwin Alexander Jax López** | 202200338 | Scrum Master; estructura y documentación inicial, servicios del operador y gestión de envíos del cliente. |
| **Mariana Abigail Mejía García** | 202300370 | Product Owner; autenticación del cliente, flota y rutas, pagos, checkout y reembolsos. |
| **Andy Asael Sánchez Jiménez** | 201904024 | Registro de empresas, cupones, reportes PDF, reseñas, reportes y perfil del cliente. |
| **Ángel José Miguel Dávila Aspuac** | 202300360 | Administración, 2FA, notificaciones, correo, adjuntos, QA, UI/UX y automatización de pruebas. |
| **Jairo Adelso Gómez Hernández** | 201902672 | Operadores, calendario y reportes; catálogo de transporte, recomendaciones y carrito persistente. |

---

## 📚 Documentación relacionada

- [Manual de usuario](./trackflow-hub/Proyecto/documentacion/manual_usuario.md)
- [Manual técnico](./trackflow-hub/Proyecto/documentacion/manual-tecnico.md)
- [Requerimientos](./trackflow-hub/Proyecto/documentacion/requerimientos.md)
- [Historias de usuario](./trackflow-hub/Proyecto/documentacion/historias-de-usuario.md)
- [Casos de uso](./trackflow-hub/Proyecto/documentacion/casos-de-uso.md)
- [Documentación Scrum](./trackflow-hub/Proyecto/documentacion/SCRUM.md)
- [Principios de UI/UX](./trackflow-hub/Proyecto/documentacion/principios-ui-ux.md)
- [Prototipos de interfaces](./trackflow-hub/Proyecto/documentacion/prototipo-interfaces.md)
- [Diagramas del sistema](./trackflow-hub/Proyecto/documentacion/diagrama-componentes.md)

---

<div align="center">

### TrackFlow Hub · Gestión logística conectada

**Grupo 10 — Universidad de San Carlos de Guatemala — 2026**

[![Repositorio](https://img.shields.io/badge/Ver_repositorio-GitHub-181717?style=for-the-badge&logo=github)](https://github.com/JairoGH/AN-LISIS-Y-DISE-O-DE-SISTEMAS-1)

</div>
