# Historias de Usuario

## TrackFlow-HUB - Entregable 1 v1.0.0

**Curso:** Analisis y Diseno de Sistemas 1  
**Proyecto:** TrackFlow-HUB - Sistema de Gestion de Envios y Logistica  
**Grupo:** 10  
**Sprint:** S1  

---

# 1. Objetivo

Este documento describe las historias de usuario correspondientes al primer entregable de TrackFlow-HUB. Las historias se basan en el Product Backlog definido para la fase 1, desde `PBI-001` hasta `PBI-016`.

El objetivo de esta fase es construir la base inicial del sistema: configuracion del proyecto, registro de usuarios, autenticacion, verificacion de correo, control de roles, 2FA para administradores, administracion inicial, notificaciones y documentacion base.

---

# 2. Epicas relacionadas

| Codigo | Epica | Descripcion |
|---|---|---|
| EP-01 | Configuracion inicial del proyecto | Preparar repositorio, estructura, GitFlow y reglas de commits. |
| EP-02 | Gestion de usuarios | Registrar clientes, operadores logisticos, empresas de transporte y administradores. |
| EP-03 | Autenticacion y seguridad | Verificar correo, iniciar sesion, controlar roles e implementar 2FA. |
| EP-04 | Administracion inicial | Aprobar o rechazar operadores y gestionar solicitudes de empresas. |
| EP-05 | Notificaciones y documentacion | Enviar correos y crear documentacion/diagramas iniciales. |

---

# 3. Resumen de historias de usuario

| Codigo | PBI | Historia de usuario | Prioridad | Sprint | Modulo |
|---|---|---|---|---|---|
| HU-001 | PBI-001 | Como equipo de desarrollo, quiero configurar el repositorio con GitFlow, para trabajar ordenadamente con ramas main, develop, feature, release y hotfix. | P0 | S1 | Configuracion |
| HU-002 | PBI-002 | Como equipo de desarrollo, quiero crear la estructura inicial del proyecto, para organizar correctamente backend, frontend y documentacion. | P0 | S1 | Configuracion |
| HU-003 | PBI-003 | Como equipo de desarrollo, quiero definir reglas de Conventional Commits, para mantener un historial de cambios claro y estandarizado. | P0 | S1 | Configuracion |
| HU-004 | PBI-004 | Como cliente, quiero registrarme en la plataforma, para poder utilizar los servicios de TrackFlow-HUB. | P0 | S1 | Usuarios |
| HU-005 | PBI-005 | Como operador logistico, quiero registrarme en la plataforma, para solicitar autorizacion y posteriormente ofrecer servicios de envio. | P0 | S1 | Usuarios |
| HU-006 | PBI-006 | Como empresa de transporte, quiero registrarme en la plataforma, para solicitar autorizacion y posteriormente ofrecer servicios de transporte. | P0 | S1 | Usuarios |
| HU-007 | PBI-007 | Como administrador, quiero registrar nuevos administradores desde el panel administrativo, para gestionar el acceso del equipo encargado de la plataforma. | P0 | S1 | Administracion |
| HU-008 | PBI-008 | Como usuario registrado, quiero verificar mi correo con un token de 6 caracteres, para activar mi cuenta de forma segura. | P0 | S1 | Autenticacion |
| HU-009 | PBI-009 | Como usuario, quiero iniciar sesion con correo y contrasena, para acceder a las funcionalidades de mi rol. | P0 | S1 | Autenticacion |
| HU-010 | PBI-010 | Como sistema, quiero controlar el acceso por roles, para mostrar a cada usuario solo las funciones que le corresponden. | P0 | S1 | Seguridad |
| HU-011 | PBI-011 | Como administrador, quiero utilizar 2FA, para proteger el acceso al panel administrativo. | P0 | S1 | Seguridad |
| HU-012 | PBI-012 | Como administrador, quiero aprobar o rechazar operadores logisticos, para controlar quienes pueden ofrecer servicios en la plataforma. | P0 | S1 | Administracion |
| HU-013 | PBI-013 | Como administrador, quiero gestionar solicitudes de empresas de transporte, para validar a los proveedores antes de habilitarlos. | P0 | S1 | Administracion |
| HU-014 | PBI-014 | Como sistema, quiero enviar notificaciones por correo segun el estado de solicitud, para mantener informados a los usuarios. | P0 | S1 | Notificaciones |
| HU-015 | PBI-015 | Como equipo de desarrollo, quiero crear documentacion inicial del proyecto, para dejar evidencia tecnica y funcional del entregable. | P0 | S1 | Documentacion |
| HU-016 | PBI-016 | Como equipo de desarrollo, quiero crear diagramas iniciales del sistema, para representar la arquitectura y comportamiento base del proyecto. | P0 | S1 | Documentacion |

---

# 4. Detalle de historias de usuario

## HU-001 - Configurar repositorio con GitFlow

**Como** equipo de desarrollo,  
**quiero** configurar el repositorio con GitFlow,  
**para** trabajar ordenadamente con ramas `main`, `develop`, `feature`, `release` y `hotfix`.

**Criterios de aceptacion**

- Existe una rama `main`.
- Existe una rama `develop`.
- Las funcionalidades se trabajan en ramas `feature`.
- La estrategia de ramas queda documentada.
- El repositorio queda preparado para futuras releases.

## HU-002 - Crear estructura inicial del proyecto

**Como** equipo de desarrollo,  
**quiero** crear la estructura inicial del proyecto,  
**para** organizar correctamente backend, frontend y documentacion.

**Criterios de aceptacion**

- Existe estructura base para backend.
- Existe estructura base para frontend.
- Existe carpeta `Proyecto/documentacion`.
- Los archivos iniciales del proyecto estan organizados.
- La estructura permite crecer en siguientes entregables.

## HU-003 - Definir reglas de Conventional Commits

**Como** equipo de desarrollo,  
**quiero** definir reglas de Conventional Commits,  
**para** mantener un historial de cambios claro y estandarizado.

**Criterios de aceptacion**

- El equipo conoce el formato de commits.
- Los commits usan prefijos como `feat`, `fix`, `docs`, `test`, `refactor` o similares.
- La regla queda documentada.
- Los cambios del entregable usan mensajes consistentes.

## HU-004 - Registrar clientes en la plataforma

**Como** cliente,  
**quiero** registrarme en la plataforma,  
**para** poder utilizar los servicios de TrackFlow-HUB.

**Criterios de aceptacion**

- El formulario solicita nombre, apellido, telefono, correo, contrasena y confirmacion.
- El sistema valida campos obligatorios.
- El sistema evita correos duplicados.
- El sistema registra al cliente como pendiente de verificacion.
- El sistema envia token de verificacion al correo registrado.

## HU-005 - Registrar operadores logisticos

**Como** operador logistico,  
**quiero** registrarme en la plataforma,  
**para** solicitar autorizacion y posteriormente ofrecer servicios de envio.

**Criterios de aceptacion**

- El formulario solicita datos personales y datos verificables del operador.
- El sistema valida campos obligatorios.
- El sistema registra al operador como pendiente de verificacion.
- Al verificar correo, el operador queda pendiente de aprobacion administrativa.
- El sistema notifica el estado correspondiente.

## HU-006 - Registrar empresas de transporte

**Como** empresa de transporte,  
**quiero** registrarme en la plataforma,  
**para** solicitar autorizacion y posteriormente ofrecer servicios de transporte.

**Criterios de aceptacion**

- El formulario solicita nombre de empresa, telefono, correo, NIT y licencia operativa.
- El sistema valida campos obligatorios.
- El sistema registra la empresa como pendiente de verificacion.
- Al verificar correo, la solicitud queda disponible para revision administrativa.
- El sistema notifica el estado correspondiente.

## HU-007 - Registrar administradores desde panel administrativo

**Como** administrador,  
**quiero** registrar nuevos administradores desde el panel administrativo,  
**para** gestionar el acceso del equipo encargado de la plataforma.

**Criterios de aceptacion**

- Solo un administrador autenticado puede registrar administradores.
- El formulario solicita datos minimos del nuevo administrador.
- El sistema crea el usuario con rol administrador.
- El nuevo administrador puede iniciar sesion siguiendo el flujo de seguridad.

## HU-008 - Verificar correo con token de 6 caracteres

**Como** usuario registrado,  
**quiero** verificar mi correo con un token de 6 caracteres,  
**para** activar mi cuenta de forma segura.

**Criterios de aceptacion**

- El sistema genera un token de 6 caracteres.
- El token se envia al correo registrado.
- El usuario puede ingresar el token para verificar su cuenta.
- El sistema rechaza tokens invalidos.
- La cuenta queda marcada como verificada cuando el token es correcto.

## HU-009 - Iniciar sesion con correo y contrasena

**Como** usuario,  
**quiero** iniciar sesion con correo y contrasena,  
**para** acceder a las funcionalidades de mi rol.

**Criterios de aceptacion**

- El sistema valida correo y contrasena.
- El sistema impide iniciar sesion a cuentas no verificadas.
- El sistema impide iniciar sesion a cuentas no aprobadas cuando aplique.
- El usuario autenticado accede al modulo correspondiente a su rol.
- El sistema muestra errores claros ante credenciales invalidas.

## HU-010 - Implementar control de acceso por roles

**Como** sistema,  
**quiero** controlar el acceso por roles,  
**para** mostrar a cada usuario solo las funciones que le corresponden.

**Criterios de aceptacion**

- El sistema identifica el rol del usuario autenticado.
- El cliente solo accede a vistas de cliente.
- El operador solo accede a vistas permitidas para operador.
- La empresa solo accede a vistas permitidas para empresa.
- El administrador accede al panel administrativo.
- Usuarios no autorizados no pueden acceder a rutas restringidas.

## HU-011 - Implementar 2FA para administrador

**Como** administrador,  
**quiero** utilizar 2FA,  
**para** proteger el acceso al panel administrativo.

**Criterios de aceptacion**

- Despues de validar contrasena, el sistema envia token al correo del administrador.
- El token tiene vigencia limitada.
- El administrador debe ingresar el token para completar el acceso.
- El sistema rechaza tokens invalidos o vencidos.
- El administrador accede al panel solo si completa ambos factores.

## HU-012 - Aprobar o rechazar operadores logisticos

**Como** administrador,  
**quiero** aprobar o rechazar operadores logisticos,  
**para** controlar quienes pueden ofrecer servicios en la plataforma.

**Criterios de aceptacion**

- El administrador puede consultar operadores pendientes.
- El administrador puede revisar la informacion del operador.
- El administrador puede aprobar la solicitud.
- El administrador puede rechazar la solicitud.
- El sistema notifica al operador la decision.

## HU-013 - Gestionar solicitudes de empresas de transporte

**Como** administrador,  
**quiero** gestionar solicitudes de empresas de transporte,  
**para** validar a los proveedores antes de habilitarlos.

**Criterios de aceptacion**

- El administrador puede consultar empresas pendientes.
- El administrador puede revisar la informacion registrada.
- El administrador puede cambiar el estado de la solicitud.
- El sistema permite dejar la solicitud en proceso de revision.
- El sistema notifica a la empresa el estado correspondiente.

## HU-014 - Enviar notificaciones por correo segun estado de solicitud

**Como** sistema,  
**quiero** enviar notificaciones por correo segun el estado de solicitud,  
**para** mantener informados a los usuarios.

**Criterios de aceptacion**

- El sistema envia correo al registrar un usuario.
- El sistema envia correo con token de verificacion.
- El sistema envia correo cuando un operador es aprobado o rechazado.
- El sistema envia correo cuando una empresa cambia de estado.
- Los correos contienen informacion clara sobre la accion realizada.

## HU-015 - Crear documentacion inicial del proyecto

**Como** equipo de desarrollo,  
**quiero** crear documentacion inicial del proyecto,  
**para** dejar evidencia tecnica y funcional del entregable.

**Criterios de aceptacion**

- Existe documento de requerimientos.
- Existe documento de historias de usuario.
- Existe documentacion en formato Markdown.
- Los documentos se almacenan en `Proyecto/documentacion`.
- La documentacion corresponde al alcance del entregable 1.

## HU-016 - Crear diagramas iniciales del sistema

**Como** equipo de desarrollo,  
**quiero** crear diagramas iniciales del sistema,  
**para** representar la arquitectura y comportamiento base del proyecto.

**Criterios de aceptacion**

- Existe diagrama de casos de uso.
- Los diagramas estan almacenados en la carpeta de documentacion.
- Los diagramas representan el alcance de fase 1.
- Los diagramas pueden consultarse o importarse en la herramienta correspondiente.

---

# 5. Trazabilidad con Product Backlog

| PBI | Tarjeta para Trello | Historia |
|---|---|---|
| PBI-001 | Configurar repositorio con GitFlow | HU-001 |
| PBI-002 | Crear estructura inicial del proyecto | HU-002 |
| PBI-003 | Definir reglas de Conventional Commits | HU-003 |
| PBI-004 | Registrar clientes en la plataforma | HU-004 |
| PBI-005 | Registrar operadores logisticos | HU-005 |
| PBI-006 | Registrar empresas de transporte | HU-006 |
| PBI-007 | Registrar administradores desde panel administrativo | HU-007 |
| PBI-008 | Verificar correo con token de 6 caracteres | HU-008 |
| PBI-009 | Iniciar sesion con correo y contrasena | HU-009 |
| PBI-010 | Implementar control de acceso por roles | HU-010 |
| PBI-011 | Implementar 2FA para administrador | HU-011 |
| PBI-012 | Aprobar o rechazar operadores logisticos | HU-012 |
| PBI-013 | Gestionar solicitudes de empresas de transporte | HU-013 |
| PBI-014 | Enviar notificaciones por correo segun estado de solicitud | HU-014 |
| PBI-015 | Crear documentacion inicial del proyecto | HU-015 |
| PBI-016 | Crear diagramas iniciales del sistema | HU-016 |


## TrackFlow-HUB - Entregable 2 v2.0.0 



# 1. Objetivo

Este documento describe las historias de usuario correspondientes al segundo entregable de TrackFlow-HUB. Las historias se basan en el Product Backlog definido para la fase 2 del proyecto.

El objetivo de esta fase es desarrollar los módulos operativos principales de la plataforma, permitiendo la administración de servicios de envío, reservaciones, rutas de transporte, flotas, cupones promocionales, reportes administrativos, notificaciones y pruebas de calidad del sistema.

---


# 2. Epicas relacionadas

| Codigo | Epica                                     | Descripcion                                                                                              |
| ------ | ----------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| EP-06  | Gestion de servicios de envio             | Permitir a los operadores administrar los servicios logísticos que ofrecen dentro de la plataforma.      |
| EP-07  | Gestion operativa de operadores           | Gestionar reservaciones, calendarios, reportes y solicitudes de cambio de perfil para operadores.        |
| EP-08  | Gestion de empresas de transporte         | Administrar flotas, rutas, importación mediante archivos CSV y disponibilidad de servicios.              |
| EP-09  | Gestion comercial y reportes              | Administrar cupones promocionales y generar reportes PDF para operadores y empresas.                     |
| EP-10  | Notificaciones y aseguramiento de calidad | Implementar notificaciones, envío de correos, pruebas automatizadas y mejoras de experiencia de usuario. |
 

---

# 3. Resumen de historias de usuario

| Código | Historia de usuario                                                                                                                                              | PBI        | Prioridad |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | --------- |
| HU-017 | Como operador, quiero crear servicios de envío para ofrecer opciones logísticas a los clientes.                                                                  | PBI-S2-001 | Alta      |
| HU-018 | Como operador, quiero editar la información de mis servicios para mantener actualizada la oferta disponible.                                                     | PBI-S2-002 | Alta      |
| HU-019 | Como operador, quiero suspender o reactivar un servicio para controlar su disponibilidad.                                                                        | PBI-S2-003 | Alta      |
| HU-020 | Como operador, quiero administrar las fotografías de mis servicios para brindar una mejor presentación a los clientes.                                           | PBI-S2-004 | Media     |
| HU-021 | Como operador, quiero consultar y responder las calificaciones recibidas para mejorar la calidad de mi servicio.                                                 | PBI-S2-005 | Media     |
| HU-022 | Como operador, quiero consultar un calendario de reservaciones para administrar mi disponibilidad.                                                               | PBI-S2-006 | Alta      |
| HU-023 | Como operador, quiero generar reportes sobre clientes para registrar incidentes ocurridos durante un servicio.                                                   | PBI-S2-007 | Media     |
| HU-024 | Como operador, quiero solicitar cambios en mi perfil para mantener actualizada mi información personal.                                                          | PBI-S2-008 | Baja      |
| HU-025 | Como empresa de transporte, quiero administrar mi flota de vehículos para organizar los recursos disponibles.                                                    | PBI-S2-009 | Alta      |
| HU-026 | Como empresa de transporte, quiero administrar rutas de transporte para planificar los recorridos de mis servicios.                                              | PBI-S2-010 | Alta      |
| HU-027 | Como empresa de transporte, quiero importar rutas mediante archivos CSV para registrar información de forma masiva.                                              | PBI-S2-011 | Media     |
| HU-028 | Como empresa de transporte, quiero suspender o cancelar rutas para responder ante situaciones operativas o de emergencia.                                        | PBI-S2-012 | Media     |
| HU-029 | Como empresa de transporte, quiero solicitar cambios en mi perfil para mantener actualizada la información de la empresa.                                        | PBI-S2-013 | Baja      |
| HU-030 | Como operador o empresa, quiero crear cupones promocionales para incentivar la contratación de mis servicios.                                                    | PBI-S2-014 | Media     |
| HU-031 | Como operador o empresa, quiero consultar y administrar mis cupones promocionales para controlar las campañas activas.                                           | PBI-S2-015 | Media     |
| HU-032 | Como operador o empresa, quiero generar reportes PDF para consultar información administrativa y financiera.                                                     | PBI-S2-016 | Media     |
| HU-033 | Como usuario, quiero recibir notificaciones del sistema para mantenerme informado sobre cambios relevantes.                                                      | PBI-S2-017 | Media     |
| HU-034 | Como usuario, quiero visualizar archivos adjuntos relacionados con reportes y notificaciones para consultar la evidencia registrada.                             | PBI-S2-018 | Baja      |
| HU-035 | Como equipo de desarrollo, quiero ejecutar pruebas automatizadas y validar la experiencia de usuario para garantizar la calidad del sistema antes de la entrega. | PBI-S2-019 | Alta      |


# 4. Detalle de historias de usuario


## HU-017 - Crear servicio de envío

**Como** operador,

**quiero** registrar un nuevo servicio de envío,

**para** ofrecer mis servicios logísticos a los clientes de la plataforma.

### Criterios de aceptación

* El operador puede registrar un servicio indicando nombre, descripción, zona de cobertura, capacidad y precio.
* El sistema valida que se carguen al menos tres fotografías.
* El servicio queda disponible para los clientes después de ser creado.
* El sistema calcula automáticamente el porcentaje de ganancia correspondiente al operador y a la plataforma.

### Trazabilidad

**PBI:** PBI-S2-001


---

## HU-018 - Editar servicio de envío

**Como** operador,

**quiero** modificar la información de un servicio registrado,

**para** mantener actualizada la información mostrada a los clientes.

### Criterios de aceptación

* El operador puede modificar nombre, descripción, zona de cobertura, capacidad y precio.
* El sistema conserva las fotografías existentes.
* Los cambios se reflejan inmediatamente en el catálogo.

### Trazabilidad

**PBI:** PBI-S2-002


---

## HU-019 - Suspender o reactivar servicio

**Como** operador,

**quiero** suspender o reactivar un servicio,

**para** controlar cuándo estará disponible para ser contratado.

### Criterios de aceptación

* El operador puede suspender un servicio activo.
* El operador puede reactivar un servicio suspendido.
* Los servicios suspendidos dejan de mostrarse en el catálogo de clientes.
* Los servicios reactivados vuelven a estar disponibles.

### Trazabilidad

**PBI:** PBI-S2-003


---

## HU-020 - Administrar fotografías del servicio

**Como** operador,

**quiero** administrar las fotografías de mis servicios,

**para** mostrar información visual que facilite la decisión de los clientes.

### Criterios de aceptación

* El operador puede agregar fotografías adicionales.
* El sistema valida el formato de las imágenes.
* Cada servicio mantiene asociadas sus fotografías.
* El sistema requiere un mínimo de tres fotografías al crear el servicio.

### Trazabilidad

**PBI:** PBI-S2-004


---

## HU-021 - Consultar y responder calificaciones

**Como** operador,

**quiero** consultar las calificaciones y responder los comentarios realizados por los clientes,

**para** mantener una comunicación adecuada y mejorar la calidad del servicio.

### Criterios de aceptación

* El operador puede visualizar todas las calificaciones recibidas.
* El operador puede consultar el comentario realizado por el cliente.
* El operador puede responder cada comentario.
* La respuesta queda almacenada y visible para futuras consultas.

### Trazabilidad

**PBI:** PBI-S2-005

## TrackFlow-HUB - Entregable 3 v3.0.0
## Objetivo

Desarrollar las funcionalidades principales de operación de la plataforma TrackFlow-HUB, permitiendo la interacción entre clientes, operadores, empresas y administradores mediante la gestión de servicios de envío, reservaciones, seguimiento logístico, administración de flotas, cupones, reportes y supervisión de la información del sistema.

---

# Épicas

## Épica 1 - Gestión de Clientes

Permitir que los clientes puedan consultar servicios de envío, programar reservaciones, dar seguimiento a sus envíos y administrar la información relacionada con sus solicitudes.

### Features

* Consulta del catálogo de servicios.
* Consulta del detalle de un servicio.
* Programación de envíos.
* Consulta del historial de envíos.

---

## Épica 2 - Gestión de Operadores

Permitir que los operadores administren la disponibilidad de sus servicios, gestionen reservaciones, consulten calendarios, respondan calificaciones y administren cupones promocionales.

### Features

* Gestión de reservaciones.
* Calendario de disponibilidad.
* Respuesta a calificaciones.
* Administración de cupones.

---

## Épica 3 - Gestión de Empresas

Permitir que las empresas administren su flota de vehículos, rutas de transporte y disponibilidad de espacios para los servicios logísticos.

### Features

* Administración de vehículos.
* Administración de rutas.
* Disponibilidad de espacios.
* Carga masiva mediante archivos CSV.

---

## Épica 4 - Administración y Supervisión

Permitir al administrador supervisar la operación general del sistema mediante consultas, reportes y aprobación de cambios solicitados por los usuarios.

### Features

* Consulta de envíos por operador.
* Consulta de envíos por destino.
* Aprobación de cambios de perfil.
* Generación de reportes administrativos.

---

# Historias de Usuario


---

## HU-031 - Consultar catalogo de servicios de envio

**Como** cliente,
**quiero** consultar un catalogo de servicios de envio disponibles,
**para** seleccionar el operador que mejor se adapte a mis necesidades.

**Criterios de aceptacion**

* El sistema muestra unicamente los servicios activos.
* El cliente puede filtrar por nombre del servicio.
* El cliente puede filtrar por zona de cobertura.
* El cliente puede filtrar por operador.
* El cliente puede filtrar por precio y capacidad.
* El sistema permite ordenar los resultados.
* Cada servicio muestra nombre, operador, precio, capacidad y calificacion.

**Trazabilidad**

* **PBI:** PBI-S3-001

---

## HU-032 - Consultar detalle de un servicio de envio

**Como** cliente,
**quiero** consultar el detalle completo de un servicio de envio,
**para** conocer sus caracteristicas antes de programar una reservacion.

**Criterios de aceptacion**

* El sistema muestra la descripcion del servicio.
* El sistema muestra las fotografias registradas.
* El sistema muestra el operador responsable.
* El sistema muestra el precio del servicio.
* El sistema muestra la capacidad maxima de carga.
* El sistema permite iniciar la programacion del envio desde esta pantalla.

**Trazabilidad**

* **PBI:** PBI-S3-002

---

## HU-033 - Programar un envio

**Como** cliente,
**quiero** programar un envio,
**para** reservar un servicio logistico en una fecha determinada.

**Criterios de aceptacion**

* La fecha de inicio debe programarse con al menos 24 horas de anticipacion.
* La fecha final debe ser posterior a la fecha inicial.
* El cliente debe ingresar la direccion de origen y destino.
* El sistema registra correctamente la reservacion.
* La reservacion inicia con estado **ACTIVO**.

**Trazabilidad**

* **PBI:** PBI-S3-003

---

## HU-034 - Consultar historial de envios

**Como** cliente,
**quiero** consultar el historial de mis envios,
**para** dar seguimiento a las reservaciones realizadas.

**Criterios de aceptacion**

* El sistema muestra unicamente las reservaciones del cliente autenticado.
* El sistema muestra el servicio contratado.
* El sistema muestra origen y destino del envio.
* El sistema muestra las fechas programadas.
* El sistema muestra el estado actual de cada reservacion.

**Trazabilidad**

* **PBI:** PBI-S3-004

---

## HU-035 - Consultar envios por operador y destino

**Como** administrador,
**quiero** consultar los envios registrados por operador o destino,
**para** supervisar las operaciones logisticas realizadas en la plataforma.

**Criterios de aceptacion**

* El administrador puede consultar todos los envios registrados.
* El administrador puede filtrar por nombre del operador.
* El administrador puede filtrar por destino.
* El sistema muestra cliente, operador, servicio, origen, destino, fecha y estado del envio.
* Solo los usuarios con rol de administrador pueden acceder a esta funcionalidad.

**Trazabilidad**

* **PBI:** PBI-S3-005

