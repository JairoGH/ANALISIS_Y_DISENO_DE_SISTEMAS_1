# TRACKFLOW-HUB

**Curso:** Analisis y Diseno de Sistemas 1  
**Proyecto:** TrackFlow-HUB - Sistema de Gestion de Envios y Logistica  
**Grupo:** 10  
**Repositorio:** AYD1_Proyecto_VD_G-10  
**Entregable:** Fase 1 - v1.0.0  

---

# 1. Introduccion

TrackFlow-HUB es una plataforma web orientada a la gestion de envios, servicios logisticos y transporte. Para el primer entregable, el sistema se enfoca en construir la base inicial del proyecto: configuracion del repositorio, estructura del sistema, registro de usuarios, autenticacion, verificacion de correo, control de roles y administracion inicial.

Esta fase permite dejar preparado el nucleo de seguridad y gestion de usuarios sobre el cual se construiran los modulos de operadores logisticos, empresas de transporte, clientes, pagos y reportes en las siguientes entregas.

---

# 2. Objetivos

## 2.1 Objetivo general

Implementar la base funcional de TrackFlow-HUB mediante la configuracion del proyecto, registro de usuarios, autenticacion, verificacion de correo, control de acceso por roles y gestion inicial desde el panel administrativo.

## 2.2 Objetivos especificos

- Configurar el repositorio utilizando GitFlow y Conventional Commits.
- Crear la estructura inicial del proyecto.
- Permitir el registro de clientes, operadores logisticos, empresas de transporte y administradores.
- Verificar el correo electronico mediante token de 6 caracteres.
- Permitir inicio de sesion con correo y contrasena.
- Implementar control de acceso por roles.
- Implementar 2FA para administradores.
- Permitir que el administrador apruebe o rechace operadores logisticos.
- Permitir que el administrador gestione solicitudes de empresas de transporte.
- Enviar notificaciones por correo segun el estado de las solicitudes.
- Crear la documentacion y diagramas iniciales del sistema.

---

# 3. Alcance

## 3.1 Funcionalidades incluidas

- Configuracion inicial del repositorio.
- Definicion de reglas de commits.
- Estructura inicial del proyecto.
- Registro de clientes.
- Registro de operadores logisticos.
- Registro de empresas de transporte.
- Registro de administradores desde el panel administrativo.
- Verificacion de correo con token.
- Inicio de sesion.
- Control de acceso por roles.
- Doble factor de autenticacion para administradores.
- Aprobacion o rechazo de operadores logisticos.
- Gestion inicial de solicitudes de empresas de transporte.
- Envio de notificaciones por correo.
- Documentacion inicial.
- Diagramas iniciales del sistema.

## 3.2 Funcionalidades no incluidas en este entregable

- Gestion completa de servicios de envio.
- Gestion de rutas y flota.
- Contratacion de servicios por clientes.
- Pagos, carrito, cupones y reembolsos.
- Calificaciones, resenas y reportes operativos.
- Reporteria administrativa completa.
- CI/CD, Docker y despliegue final.

---

# 4. Actores del sistema

| Actor | Descripcion |
|---|---|
| Administrador | Usuario encargado de crear administradores, revisar solicitudes, aprobar o rechazar operadores logisticos y gestionar solicitudes de empresas de transporte. |
| Cliente | Usuario que puede registrarse, verificar su correo e iniciar sesion en la plataforma. |
| Operador logistico | Usuario que puede registrarse, verificar su correo y quedar pendiente de aprobacion administrativa. |
| Empresa de transporte | Entidad que puede registrarse, verificar su correo y quedar pendiente de revision administrativa. |
| Equipo de desarrollo | Responsable de configurar el repositorio, estructura inicial, documentacion y diagramas. |

---

# 5. Epicas

| Codigo | Epica | Objetivo |
|---|---|---|
| EP-01 | Configuracion inicial del proyecto | Preparar repositorio, estructura, GitFlow y reglas de commits. |
| EP-02 | Gestion de usuarios | Registrar clientes, operadores logisticos, empresas de transporte y administradores. |
| EP-03 | Autenticacion y seguridad | Verificar correo, iniciar sesion, controlar roles e implementar 2FA para administradores. |
| EP-04 | Administracion inicial | Aprobar o rechazar operadores logisticos y gestionar solicitudes de empresas de transporte. |
| EP-05 | Notificaciones y documentacion | Enviar correos segun estado de solicitud y crear documentacion/diagramas iniciales. |

---

# 6. Requerimientos funcionales

### 1. Configuracion inicial del proyecto

* El sistema debe contar con un repositorio configurado bajo la estrategia GitFlow.
* El repositorio debe incluir las ramas principales `main` y `develop`.
* Cada integrante debe trabajar en ramas `feature` segun la funcionalidad asignada.
* El proyecto debe contar con una estructura inicial organizada para backend, frontend y documentacion.
* El equipo debe definir y aplicar reglas de Conventional Commits.

### 2. Registro de usuarios

* El sistema debe permitir el registro de clientes en la plataforma.
* El sistema debe permitir el registro de operadores logisticos.
* El sistema debe permitir el registro de empresas de transporte.
* El sistema debe permitir registrar administradores desde el panel administrativo.
* El sistema debe solicitar los datos obligatorios correspondientes a cada tipo de usuario.
* El sistema debe validar que la contrasena y su confirmacion coincidan.
* El sistema debe evitar el registro de correos electronicos duplicados.

### 3. Verificacion, autenticacion y roles

* El sistema debe enviar un token de 6 caracteres al correo registrado.
* El sistema debe permitir verificar el correo electronico mediante el token recibido.
* El sistema debe permitir iniciar sesion con correo y contrasena.
* El sistema debe impedir el inicio de sesion de usuarios no verificados.
* El sistema debe implementar control de acceso por roles.
* El sistema debe redirigir a cada usuario al modulo correspondiente segun su rol.
* El sistema debe implementar doble factor de autenticacion para administradores.

### 4. Administracion inicial

* El administrador debe poder aprobar o rechazar operadores logisticos.
* El administrador debe poder consultar solicitudes de empresas de transporte.
* El administrador debe poder gestionar el estado inicial de solicitudes de empresas de transporte.
* El sistema debe permitir registrar nuevos administradores desde el panel administrativo.
* El sistema debe restringir las funciones administrativas solo a usuarios con rol administrador.

### 5. Notificaciones y documentacion

* El sistema debe enviar notificaciones por correo segun el estado de registro o solicitud.
* El sistema debe notificar a operadores logisticos cuando sean aprobados o rechazados.
* El sistema debe notificar a empresas de transporte sobre el estado de su solicitud.
* El equipo debe crear la documentacion inicial del proyecto.
* El equipo debe crear los diagramas iniciales del sistema.

---

# 7. Requerimientos no funcionales

**1. Seguridad**

* El sistema debe proteger las rutas mediante autenticacion.
* El sistema debe restringir funcionalidades segun el rol del usuario.
* El sistema debe manejar contrasenas de forma segura.
* El token de verificacion debe ser unico y de 6 caracteres.
* El acceso de administradores debe contar con doble factor de autenticacion.

**2. Usabilidad**

* Los formularios de registro e inicio de sesion deben mostrar mensajes claros de error y exito.
* El sistema debe indicar cuando una cuenta requiere verificacion de correo.
* El sistema debe informar cuando una solicitud queda pendiente de aprobacion.
* La interfaz debe ser comprensible y consistente para cada tipo de usuario.

**3. Control de versiones**

* El equipo debe utilizar GitFlow durante el desarrollo del entregable.
* Todos los commits deben seguir Conventional Commits.
* Cada funcionalidad debe desarrollarse en una rama `feature`.
* El entregable debe integrarse mediante Pull Request hacia la rama correspondiente.

**4. Documentacion**

* La documentacion debe almacenarse en formato Markdown dentro de `Proyecto/documentacion`.
* El documento de requerimientos debe mantenerse actualizado con el alcance de la fase 1.
* Los diagramas iniciales deben estar disponibles dentro de la documentacion del proyecto.

**5. Mantenibilidad**

* El proyecto debe organizarse con una estructura clara para facilitar el crecimiento en las siguientes fases.
* La logica de usuarios, autenticacion y administracion inicial debe quedar separada por modulos.
* El codigo debe seguir convenciones consistentes de nombres, carpetas y responsabilidades.

---

# 8. Historias de usuario

## 8.1 Historias de usuario por tarjeta PBI

| Codigo | Historia de usuario | Prioridad | Sprint | Modulo |
|---|---|---|---|---|
| HU-001 | Como equipo de desarrollo, quiero configurar el repositorio con GitFlow, para trabajar ordenadamente con ramas main, develop, feature, release y hotfix. | P0 | S1 | Configuracion |
| HU-002 | Como equipo de desarrollo, quiero crear la estructura inicial del proyecto, para organizar correctamente backend, frontend y documentacion. | P0 | S1 | Configuracion |
| HU-003 | Como equipo de desarrollo, quiero definir reglas de Conventional Commits, para mantener un historial de cambios claro y estandarizado. | P0 | S1 | Configuracion |
| HU-004 | Como cliente, quiero registrarme en la plataforma, para poder utilizar los servicios de TrackFlow-HUB. | P0 | S1 | Usuarios |
| HU-005 | Como operador logistico, quiero registrarme en la plataforma, para solicitar autorizacion y posteriormente ofrecer servicios de envio. | P0 | S1 | Usuarios |
| HU-006 | Como empresa de transporte, quiero registrarme en la plataforma, para solicitar autorizacion y posteriormente ofrecer servicios de transporte. | P0 | S1 | Usuarios |
| HU-007 | Como administrador, quiero registrar nuevos administradores desde el panel administrativo, para gestionar el acceso del equipo encargado de la plataforma. | P0 | S1 | Administracion |
| HU-008 | Como usuario registrado, quiero verificar mi correo con un token de 6 caracteres, para activar mi cuenta de forma segura. | P0 | S1 | Autenticacion |
| HU-009 | Como usuario, quiero iniciar sesion con correo y contrasena, para acceder a las funcionalidades de mi rol. | P0 | S1 | Autenticacion |
| HU-010 | Como sistema, quiero controlar el acceso por roles, para mostrar a cada usuario solo las funciones que le corresponden. | P0 | S1 | Seguridad |
| HU-011 | Como administrador, quiero utilizar 2FA, para proteger el acceso al panel administrativo. | P0 | S1 | Seguridad |
| HU-012 | Como administrador, quiero aprobar o rechazar operadores logisticos, para controlar quienes pueden ofrecer servicios en la plataforma. | P0 | S1 | Administracion |
| HU-013 | Como administrador, quiero gestionar solicitudes de empresas de transporte, para validar a los proveedores antes de habilitarlos. | P0 | S1 | Administracion |
| HU-014 | Como sistema, quiero enviar notificaciones por correo segun el estado de solicitud, para mantener informados a los usuarios. | P0 | S1 | Notificaciones |
| HU-015 | Como equipo de desarrollo, quiero crear documentacion inicial del proyecto, para dejar evidencia tecnica y funcional del entregable. | P0 | S1 | Documentacion |
| HU-016 | Como equipo de desarrollo, quiero crear diagramas iniciales del sistema, para representar la arquitectura y comportamiento base del proyecto. | P0 | S1 | Documentacion |

---

# 9. Product Backlog

| PBI | Prioridad | Sprint | Tarjeta para Trello | Historia relacionada |
|---|---|---|---|---|
| PBI-001 | P0 | S1 | Configurar repositorio con GitFlow | HU-001 |
| PBI-002 | P0 | S1 | Crear estructura inicial del proyecto | HU-002 |
| PBI-003 | P0 | S1 | Definir reglas de Conventional Commits | HU-003 |
| PBI-004 | P0 | S1 | Registrar clientes en la plataforma | HU-004 |
| PBI-005 | P0 | S1 | Registrar operadores logisticos | HU-005 |
| PBI-006 | P0 | S1 | Registrar empresas de transporte | HU-006 |
| PBI-007 | P0 | S1 | Registrar administradores desde panel administrativo | HU-007 |
| PBI-008 | P0 | S1 | Verificar correo con token de 6 caracteres | HU-008 |
| PBI-009 | P0 | S1 | Iniciar sesion con correo y contrasena | HU-009 |
| PBI-010 | P0 | S1 | Implementar control de acceso por roles | HU-010 |
| PBI-011 | P0 | S1 | Implementar 2FA para administrador | HU-011 |
| PBI-012 | P0 | S1 | Aprobar o rechazar operadores logisticos | HU-012 |
| PBI-013 | P0 | S1 | Gestionar solicitudes de empresas de transporte | HU-013 |
| PBI-014 | P0 | S1 | Enviar notificaciones por correo segun estado de solicitud | HU-014 |
| PBI-015 | P0 | S1 | Crear documentacion inicial del proyecto | HU-015 |
| PBI-016 | P0 | S1 | Crear diagramas iniciales del sistema | HU-016 |

---

# Fase 2 - v2.0.0

## Introducción

La segunda versión de **TrackFlow-HUB** incorpora las funcionalidades operativas principales del sistema. En esta fase se implementan los módulos que permiten la administración de servicios de envío, reservaciones, gestión de rutas y flotas, cupones promocionales, reportes administrativos y notificaciones.

El objetivo es proporcionar una plataforma funcional que permita la interacción entre operadores logísticos, empresas de transporte, administradores y clientes, manteniendo una arquitectura organizada y escalable.

---

# Objetivos

* Implementar la administración de servicios de envío.
* Gestionar reservaciones y disponibilidad.
* Administrar rutas y flotas de transporte.
* Incorporar cupones promocionales.
* Generar reportes administrativos.
* Implementar un sistema de notificaciones.
* Validar el sistema mediante pruebas unitarias y pruebas E2E.

---

# Alcance

Durante esta versión se desarrollan los siguientes módulos:

* Gestión de Servicios.
* Calendario de Reservaciones.
* Gestión de Flota.
* Gestión de Rutas.
* Importación mediante CSV.
* Gestión de Cupones.
* Reportes PDF.
* Sistema de Notificaciones.

---

# Épicas

| Código | Épica                             |
| ------ | --------------------------------- |
| EP-06  | Gestión de Servicios de Envío     |
| EP-07  | Gestión Operativa del Operador    |
| EP-08  | Gestión de Empresas de Transporte |
| EP-09  | Gestión Comercial                 |
| EP-10  | Notificaciones y Calidad          |

---

# Features

## EP-06 Gestión de Servicios

* Crear servicio.
* Editar servicio.
* Eliminar servicio.
* Suspender servicio.
* Reactivar servicio.
* Administración de fotografías.
* Gestión de calificaciones.

## EP-07 Gestión Operativa

* Calendario.
* Reportes.
* Cambio de perfil.

## EP-08 Empresas

* Flota.
* Rutas.
* Importación CSV.

## EP-09 Gestión Comercial

* Cupones.
* Reportes PDF.

## EP-10 Calidad

* Notificaciones.
* Correos.
* Pruebas automatizadas.
* Mejoras UI/UX.

---

# Product Backlog

* Administración de servicios.
* Gestión de reservaciones.
* Administración de rutas.
* Administración de flota.
* Gestión de cupones.
* Reportes PDF.
* Notificaciones.
* Validaciones de negocio.
* Pruebas unitarias.
* Pruebas End-to-End.

---

# Resultado esperado

Al finalizar la versión **v2.0.0**, el sistema debe permitir la operación principal de operadores logísticos y empresas de transporte, incorporando funcionalidades administrativas y comerciales que preparan la plataforma para la interacción con los clientes.


# Fase 3 - v3.0.0

## Introducción

La tercera versión de **TrackFlow-HUB** incorpora el módulo completo para clientes, permitiendo la contratación de servicios logísticos, la programación de envíos y el seguimiento de reservaciones. Asimismo, se amplían las herramientas administrativas para supervisar la operación del sistema.

Esta versión representa la integración completa de los principales actores de la plataforma.

---

# Objetivos

* Implementar el catálogo de servicios para clientes.
* Permitir la programación de envíos.
* Incorporar el historial de envíos.
* Mejorar el dashboard del cliente.
* Implementar consultas administrativas sobre envíos.
* Consolidar la documentación del proyecto.

---

# Alcance

Esta versión incorpora:

* Dashboard del cliente.
* Catálogo de servicios.
* Detalle de servicio.
* Programación de envíos.
* Historial de envíos.
* Consulta administrativa de envíos.
* Actualización de documentación.
* Prototipos finales.

---

# Épicas

| Código | Épica                      |
| ------ | -------------------------- |
| EP-11  | Gestión de Clientes        |
| EP-12  | Gestión de Reservaciones   |
| EP-13  | Supervisión Administrativa |

---

# Features

## EP-11 Gestión de Clientes

* Dashboard.
* Catálogo de servicios.
* Detalle del servicio.
* Búsqueda por filtros.

## EP-12 Reservaciones

* Programar envío.
* Validación de 24 horas.
* Historial de envíos.

## EP-13 Administración

* Consulta de envíos.
* Filtro por operador.
* Filtro por destino.

---

# Product Backlog

* Dashboard Cliente.
* Catálogo de servicios.
* Detalle del servicio.
* Programación de envíos.
* Historial de envíos.
* Consulta administrativa.
* Validaciones de negocio.
* Documentación final.
* Prototipos finales.
* Optimización de interfaz.

---

# Resultado esperado

Al finalizar la versión **v3.0.0**, TrackFlow-HUB contará con un flujo funcional completo para clientes, operadores, empresas y administradores, permitiendo gestionar servicios de envío, programar reservaciones, supervisar la operación y mantener la documentación del proyecto completamente actualizada.
