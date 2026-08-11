# **SCRUM**
## **1. Creacion de Product Backlog:**
En **TrackFlow-HUB**, el Product Backlog contiene las historias de usuario priorizadas que representan todo lo que el sistema debe realizar durante los entregables definidos.

Para este **Sprint 1**, el Product Owner priorizó las historias relacionadas con la configuración inicial del proyecto, autenticación, registro de usuarios, verificación de correo, control de roles, administración inicial, notificaciones y documentación.

| ID | Prioridad | Sprint | Tarjeta para Trello |
|---|---|---|---|
| PBI-001 | P0 | S1 | Configurar repositorio con GitFlow |
| PBI-002 | P0 | S1 | Crear estructura inicial del proyecto |
| PBI-003 | P0 | S1 | Definir reglas de Conventional Commits |
| PBI-004 | P0 | S1 | Registrar clientes en la plataforma |
| PBI-005 | P0 | S1 | Registrar operadores logísticos |
| PBI-006 | P0 | S1 | Registrar empresas de transporte |
| PBI-007 | P0 | S1 | Registrar administradores desde panel administrativo |
| PBI-008 | P0 | S1 | Verificar correo con token de 6 caracteres |
| PBI-009 | P0 | S1 | Iniciar sesión con correo y contraseña |
| PBI-010 | P0 | S1 | Implementar control de acceso por roles |
| PBI-011 | P0 | S1 | Implementar 2FA para administrador |
| PBI-012 | P0 | S1 | Aprobar o rechazar operadores logísticos |
| PBI-013 | P0 | S1 | Gestionar solicitudes de empresas de transporte |
| PBI-014 | P0 | S1 | Enviar notificaciones por correo según estado de solicitud |
| PBI-015 | P0 | S1 | Crear documentación inicial del proyecto |
| PBI-016 | P0 | S1 | Crear diagramas iniciales del sistema |


## **2. Sprint Planning**
Durante la reunión de Sprint Planning, el equipo seleccionó las historias del Product Backlog que serán desarrolladas durante el **Sprint 1**.

El Sprint tendrá una duración de 14 días y estará enfocado en construir la base funcional inicial de **TrackFlow-HUB**.

![Sprint Planning](https://hackmd.io/_uploads/HJdbQDefMe.png)

### **Datos de la reunión**

- **Fecha:** 17/06/2026
- **Duración:** 2 horas aproximadamente
- **Plataforma:** Google Meet
- **Fin Sprint 1:** 01/07/2026
---

### **Roles presentes**

- **Scrum Master:** Edwin Alexander Jax Lopez  - 202200338
- **Product Owner:** Mariana Abigail Mejía Garcia - 202300370
- **Dev Team:**
  - Mariana Abigail Mejía Garcia - 202300370
  - Andy Asael Sánchez Jiménez - 201904024
  - Angel Jose MIguel Dávila Aspuac - 202300360
  - Jairo Adelso Gomez Hernandez - 201902672
  - Edwin Alexander Jax Lopez - 202200338

---

### **Story Points comprometidos**

Para el Sprint 1, el equipo se comprometió con un total de:

# **60 Story Points Comprometidos - Sprint 1**

| Historia | Descripción | Story Points |
|---|---|---:|
| PBI-001 | Configurar repositorio con GitFlow | 2 |
| PBI-002 | Crear estructura inicial del proyecto | 3 |
| PBI-003 | Definir reglas de Conventional Commits | 1 |
| PBI-004 | Registrar clientes en la plataforma | 5 |
| PBI-005 | Registrar operadores logísticos | 5 |
| PBI-006 | Registrar empresas de transporte | 5 |
| PBI-007 | Registrar administradores desde panel administrativo | 3 |
| PBI-008 | Verificar correo con token de 6 caracteres | 5 |
| PBI-009 | Iniciar sesión con correo y contraseña | 5 |
| PBI-010 | Implementar control de acceso por roles | 5 |
| PBI-011 | Implementar 2FA para administrador | 8 |
| PBI-012 | Aprobar o rechazar operadores logísticos | 3 |
| PBI-013 | Gestionar solicitudes de empresas de transporte | 3 |
| PBI-014 | Enviar notificaciones por correo según estado de solicitud | 3 |
| PBI-015 | Crear documentación inicial del proyecto | 2 |
| PBI-016 | Crear diagramas iniciales del sistema | 2 |
| **Total** |  | **60** |

---

### **Decisiones técnicas**

- **Framework Frontend:** React
- **Framework Backend:** Django
- **Base de datos:** SQL Server
- **Autenticación:** JWT
- **Algoritmo / mecanismo de seguridad:** Encriptación de contraseñas mediante hash seguro del backend
- **Verificación de correo:** Token de 6 caracteres enviado por correo electrónico
- **Seguridad para administrador:** 2FA mediante token enviado por correo
- **Herramienta Kanban:** Trello
- **Control de versiones:** GitFlow
- **Formato de commits:** Conventional Commits
- **Documentación:** Markdown

---

### **Sprint Goal — Objetivo del Sprint 1**

Al finalizar el Sprint 1, TrackFlow-HUB debe contar con la base inicial del sistema, incluyendo configuración del repositorio con GitFlow, estructura del proyecto, registro de usuarios, verificación de correo, inicio de sesión, control de acceso por roles, 2FA para administradores, administración inicial de solicitudes, notificaciones por correo y documentación base del entregable **v1.0.0**.

---

## **3. Sprint Backlog**

Las historias seleccionadas para el Sprint 1 fueron descompuestas en tareas técnicas y asignadas a los integrantes del equipo.

| Integrante | Historias asignadas | Responsabilidad principal |
|---|---|---|
| Integrante 1: Mariana Abigail Mejía Garcia  - 202300370 | PBI-004, PBI-008, PBI-009, PBI-010 | Registro de clientes, verificación de correo, login y roles |
| Integrante 2: Jairo Adelso Gomez Hernandez - 201902672 | PBI-005, PBI-012 | Registro de operadores logísticos y aprobación/rechazo |
| Integrante 3: Andy Asael Sánchez Jiménez - 201904024 | PBI-006, PBI-013 | Registro de empresas de transporte y gestión de solicitudes |
| Integrante 4: Angel Jose Miguel Dávila Aspuac - 202300360 | PBI-007, PBI-011, PBI-014 | Administradores, 2FA y notificaciones por correo |
| Integrante 5: Edwin Alexander Jax Lopez - 202200338 | PBI-001, PBI-002, PBI-003, PBI-015, PBI-016 | GitFlow, estructura inicial, commits, documentación y diagramas |

---

### **Tareas técnicas por historia**

| Historia | Tareas principales |
|---|---|
| PBI-001 | Crear ramas `main` y `develop`, definir ramas `feature`, documentar GitFlow |
| PBI-002 | Crear estructura de backend, frontend y documentación |
| PBI-003 | Definir formato de commits y documentar ejemplos |
| PBI-004 | Crear formulario y endpoint para registro de clientes |
| PBI-005 | Crear formulario y endpoint para registro de operadores logísticos |
| PBI-006 | Crear formulario y endpoint para registro de empresas de transporte |
| PBI-007 | Crear opción para registrar administradores desde el panel administrativo |
| PBI-008 | Generar token de 6 caracteres y validar confirmación de correo |
| PBI-009 | Crear login con correo y contraseña |
| PBI-010 | Proteger rutas y vistas según rol de usuario |
| PBI-011 | Implementar segundo factor de autenticación para administradores |
| PBI-012 | Crear vista para aprobar o rechazar operadores logísticos |
| PBI-013 | Crear vista para gestionar solicitudes de empresas de transporte |
| PBI-014 | Enviar correos según registro, verificación y estado de solicitud |
| PBI-015 | Crear documentación inicial del proyecto |
| PBI-016 | Crear diagramas iniciales del sistema |

---

## **4. Daily Scrum**
Durante el Sprint 1 se realizarán reuniones Daily Scrum para dar seguimiento al avance del equipo.

# Daily Scrum — Sprint #1 — Día #1
Fecha: 14 Junio 2026 

## Integrante 1: Edwin Alexander Jax Lopez - 202200338

**¿Qué hice ayer?**
Configuré el repositorio con Gitflow, creé la estructura inicial del proyecto con Django y definí la arquitectura de carpetas para el backend incluyendo las apps users, clients, operators, transport y reports.

**¿Qué haré hoy?**
Implementaré el generador de tokens de 6 caracteres y configuraré la conexión con el servicio de envío de correos mediante SMTP de Gmail.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 2: Mariana Abigail Mejía Garcia - 202300370

**¿Qué hice ayer?**
Ayer no tuvimos reunión de seguimiento, pero configuré el tablero en Trello para organizar, estructurar y priorizar las tareas del proyecto.

**¿Qué haré hoy?**
Estaré trabajando en la implementación y validación de la confirmación de contraseña en el frontend.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 3: Andy Asael Sánchez Jiménez - 201904024

**¿Qué hice ayer?**
Modifiqué el modelo CustomUser para incluir los campos de control debe_cambiar_password y credenciales_especiales, ejecutando las migraciones correspondientes en el backend. Inicié la estructura de los servicios de administración.

**¿Qué haré hoy?**
Desarrollaré los endpoints de backend para la gestión de solicitudes (aprobación/rechazo de operadores y empresas), implementando la lógica de generación de contraseñas temporales y envío de notificaciones.

**¿Impedimentos?**
Asegurar la sincronización de las migraciones con la base de datos actual sin perder datos de prueba.

## Integrante 4: Angel Jose MIguel Dávila Aspuac - 202300360

**¿Qué hice ayer?**
Inicié la maquetación del frontend para el módulo de administrador, definiendo la estructura base de componentes (AdminLayout) y las páginas principales de Dashboard, Usuarios y Registros con datos mock para validar el diseño.

**¿Qué haré hoy?**
Conectaré el formulario de login con los endpoints reales del backend, implementando el flujo diferenciado por rol (cliente, operador, empresa, admin) y el paso adicional de verificación 2FA para administradores.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 5: Jairo Adelso Gomez Hernandez - 201902672

**¿Qué hice ayer?**
Realice la lectura de mi lectura y configure el repositorio en mi ambiente de trabajo.

**¿Qué haré hoy?**
Realice el registro de usuarios, operadores logisticos, empresas de transporte a la base de datos, mediante un CRUD para tener mayor control en nuestro flujo de trabajo.

**¿Impedimentos?**
Ninguno por el momento.


![Daily 1](https://hackmd.io/_uploads/HyMupDlGfg.jpg)




---

# Daily Scrum — Sprint #1 — Día #2
Fecha: 15 Junio 2026 

## Integrante 1: Edwin Alexander Jax Lopez - 202200338

**¿Qué hice ayer?**
Implementé el generador de tokens alfanuméricos de 6 caracteres y configuré el servicio SMTP con Gmail para el envío de correos de verificación. También dockericé el backend junto con SQL Server usando Docker Compose.

**¿Qué haré hoy?**
Implementaré la lógica de bloqueo de acceso para usuarios no verificados o no aprobados por el administrador, y desarrollaré la funcionalidad 2FA para el administrador con temporizador de 2 minutos.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 2: Mariana Abigail Mejía Garcia - 202300370

**¿Qué hice ayer?**
Finalicé el desarrollo de mi primera tarea asignada. Entregué los resultados y actualicé el estado de la tarjeta a Done en Trello para mantener sincronizado el flujo de trabajo del equipo.

**¿Qué haré hoy?**
Estaré trabajando en el módulo de gestión de usuarios. Específicamente, implementaré la lógica para que el Administrador tenga los permisos para crear nuevos administradores. Además, desarrollaré las funcionalidades de edición y eliminación para los perfiles con rol de operador, cliente y transporte.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 3: Andy Asael Sánchez Jiménez - 201904024

**¿Qué hice ayer?**
Implementé y conecté los servicios de aprobación (AprobarOperadorView, RechazarOperadorView) y configuré las rutas en urls.py. Corregí errores de atributos en el servicio de correo para asegurar el flujo de notificación.

**¿Qué haré hoy?**
Desarrollaré la lógica de autenticación en login_views.py para manejar los distintos flujos por rol (cliente, operador, empresa, admin), incluyendo la validación de estados y la obligatoriedad de cambio de contraseña.

**¿Impedimentos?**
Configuración del entorno de correo para pruebas locales en consola.

## Integrante 4: Angel Jose MIguel Dávila Aspuac - 202300360

**¿Qué hice ayer?**
Completé el LoginPage.jsx con el flujo de dos pasos (credenciales y 2FA para administrador), conectándolo a los endpoints /usuarios/login/ y /usuarios/login/2fa/, con manejo de errores por estado (correo no verificado, usuario vetado, perfil pendiente o rechazado).

**¿Qué haré hoy?**
Rediseñaré la paleta de colores y la LandingPage completa siguiendo un estilo profesional tipo dashboard (verde oscuro, cards con métricas, sección de funcionalidades y como funciona), y actualizaré el AdminLayout para mantener consistencia visual.

**¿Impedimentos?**
Ninguno por el momento.


## Integrante 5: Jairo Adelso Gomez Hernandez - 201902672

**¿Qué hice ayer?**
Completé el diseño del formulario...

**¿Qué haré hoy?**
Agregaré las validaciones de...

**¿Impedimentos?**
Ninguno por el momento.

![Daily 2](https://hackmd.io/_uploads/SkZWJ_efGx.jpg)


---

# Daily Scrum — Sprint #1 — Día #3
Fecha: 16 Junio 2026 

## Integrante 1: Edwin Alexander Jax Lopez - 202200338

**¿Qué hice ayer?**
Implementé la lógica de bloqueo de acceso en el login para usuarios con correo no verificado, usuarios vetados, operadores y empresas pendientes o rechazadas por el administrador. También desarrollé el sistema 2FA para administradores con token de 6 caracteres y expiración de 2 minutos, incluyendo protección contra spam de tokens.

**¿Qué haré hoy?**
Apoyaré en la integración del frontend dockerizado con el backend y realizaré el tag v1.0.0 para el primer entregable.

**¿Impedimentos?**
Ninguno por el momento. 

## Integrante 2: Mariana Abigail Mejía Garcia - 202300370

**¿Qué hice ayer?**
Completé otra de las tareas asignadas y actualicé su estado a Done en el tablero para reflejar el avance del equipo.

**¿Qué haré hoy?**
Me enfocaré en la depuración y resolución del servicio de notificaciones. Estoy aplicando correcciones y realizando pruebas para solucionar un fallo con los correos electrónicos que no se estaban enviando.

**¿Impedimentos?**
Enfrentamos un cuello de botella al estandarizar el entorno de desarrollo. Nos tomó tiempo y esfuerzo lograr que todos los miembros del equipo pudieran construir y levantar correctamente los contenedores de Docker para el frontend, el backend y la base de datos.

## Integrante 3: Andy Asael Sánchez Jiménez - 201904024

**¿Qué hice ayer?**
Finalicé la lógica del LoginView en el backend para validar el estado de los perfiles antes de conceder acceso, integré la vista CambiarPasswordObligatorioView y preparé el LoginPage.jsx en el frontend con soporte para los estados de login, 2FA y cambio de contraseña.

**¿Qué haré hoy?**
Realizaré pruebas de integración para validar todo el flujo (desde la solicitud hasta el primer login), protegeré las rutas con App.jsx y depuraré el despliegue del frontend.

**¿Impedimentos?**
Ajustes finales en la comunicación entre el estado del frontend y las respuestas del backend.

## Integrante 4: Angel Jose MIguel Dávila Aspuac - 202300360

**¿Qué hice ayer?**
Finalicé el rediseño visual de la LandingPage con la nueva paleta verde y el AdminLayout actualizado. Diagnostiqué y corregí la configuración de Tailwind v4 con Vite (faltaba el plugin @tailwindcss/vite), permitiendo que los estilos cargaran correctamente en el contenedor Docker.

**¿Qué haré hoy?**
Construiré el módulo completo de administrador en el frontend: capa de acceso a API centralizada (adminApi.js), y las vistas de Gestión de Usuarios (editar, vetar), Solicitudes de Registro (aceptar/rechazar operadores, agendar reunión con empresas, crear administradores), Reportes y Cambios de Perfil, conectadas a los endpoints reales del backend.

**¿Impedimentos?**
Algunos endpoints del módulo de reportes y cambios de perfil aún no estaban implementados en el backend, por lo que dejé el frontend preparado con manejo de errores para conectarse automáticamente cuando estén disponibles.

## Integrante 5: Jairo Adelso Gomez Hernandez - 201902672

**¿Qué hice ayer?**
Complete la vista de registro, y verificacion de confirmacion del correo electronico mediante el codigo enviado. Asi mismo finalie el diagrama entidad-relacion.

**¿Qué haré hoy?**
Apoyare en el desarrollo de landing page, aplicando principios UI/UX para facilitar la navegacion y flujo del sistema. Asi mismo apoyare en la documentacion de diagrama de casos de uso y prototipos.

**¿Impedimentos?**
Ninguno por el momento.

---

![Daily 3](https://hackmd.io/_uploads/rk1wJOlMMl.png)


## **5. Sprint Retrospective**

Cada integrante responde:
1. ¿Qué se hizo BIEN durante el Sprint? (Lo que funcionó, logros técnicos, buena comunicación, etc.)
2. ¿Qué se hizo MAL durante el Sprint? (Retrasos, problemas técnicos, falta de comunicación, etc.)
3. ¿Qué MEJORAS implementaremos en el Sprint 2? (Acciones concretas para mejorar)

# Sprint Retrospective — Sprint #1

Al finalizar el Sprint 1, el equipo realizará una reunión de retrospectiva para identificar qué funcionó bien, qué problemas ocurrieron y qué acciones de mejora se aplicarán para el siguiente Sprint.

Fecha: 17 Junio 2026 

## Integrante 1: Edwin Alexander Jax Lopez - 202200338

**¿Qué se hizo BIEN durante el Sprint?**
Se logro dockerizar de manera correcta la parte del backend, frontend y la base de datos separando de manera correcta cada carpeta para poder trabajar de una manera ordenada 
**¿Qué se hizo MAL durante el Sprint?**
No se asignaron de manera correcta las tareas que cada uno deberia de realizar 
**¿Qué MEJORAS implementaremos en el proximo Sprint?**
Tener una mejor organizacion para evitar conflictos a la hora de realizar merge y poder asignar de una mejor manera las tareas a realizar

## Integrante 2: Mariana Abigail Mejía Garcia - 202300370

**¿Qué se hizo BIEN durante el Sprint?**

Durante este sprint logramos mantener un ritmo de trabajo rápido y eficiente que nos permitió avanzar significativamente con los entregables planificados. Además, logramos establecer unas bases técnicas sólidas y estructuradas, lo cual será fundamental para agilizar el desarrollo de las siguientes fases del proyecto.

**¿Qué se hizo MAL durante el Sprint?**

Nuestro principal problema fue la falta de una distribución clara y organizada del trabajo, lo que generó confusión al no tener visibilidad sobre qué tareas estaban asignadas a cada miembro, cuáles estaban en proceso o si ya habían sido completadas. Por otro lado, enfrentamos cuellos de botella técnicos importantes al intentar estandarizar el entorno de desarrollo, ya que nos costó bastante lograr que todo el equipo levantara y configurara correctamente los contenedores de Docker para el frontend, el backend y la base de datos.

**¿Qué MEJORAS implementaremos en el proximo Sprint?**

Para la próxima iteración, es indispensable que nos repartamos las tareas de una manera mucho más estructurada y utilicemos correctamente las herramientas de gestión para evitar estarnos consultando constantemente sobre el estado del trabajo de cada uno. Asimismo, continuaremos consolidando nuestro manejo de la estrategia GitFlow, una práctica que hemos ido mejorando con cada sprint y que será clave para mantener nuestro repositorio limpio y ordenado.

## Integrante 3: Andy Asael Sánchez Jiménez - 201904024

**¿Qué se hizo BIEN durante el Sprint?**
Durante este sprint, el diseño de la arquitectura de autenticación fue un gran acierto. Se logró definir de manera exitosa el modelo CustomUser, logrando extenderlo con todos los atributos necesarios para gestionar eficazmente los estados complejos de los distintos perfiles, tales como los flujos de aprobación, los requerimientos de cambio de contraseña y el manejo de credenciales especiales.

**¿Qué se hizo MAL durante el Sprint?**
El principal obstáculo que enfrentamos fue una deficiente organización en la gestión y asignación de tareas. Esta falta de estructura y seguimiento dificultó mantener un flujo de desarrollo continuo, lo que impactó negativamente en el ritmo de avance esperado para el equipo.

**¿Qué MEJORAS implementaremos en el proximo Sprint?**
Para la siguiente iteración, nos enfocaremos en establecer una planificación de tareas mucho más rigurosa, clara y visible para todos desde el inicio. De igual manera, es indispensable fomentar una comunicación más proactiva y constante entre los miembros del equipo, garantizando que todos estemos alineados con los objetivos diarios y podamos resolver cualquier bloqueo de forma oportuna.

## Integrante 4: Angel Jose MIguel Dávila Aspuac - 202300360

**¿Qué se hizo BIEN durante el Sprint?**
Se logró construir un sistema de diseño consistente (paleta de colores, componentes reutilizables) que se aplicó tanto a la landing page como a todo el módulo de administrador, lo que aceleró el desarrollo de las vistas posteriores al reutilizar los mismos patrones de cards, modales y badges. Tambien se identificó y resolvió a tiempo un problema de configuración de Tailwind v4 con Vite que hubiera bloqueado el avance visual de todo el equipo.

**¿Qué se hizo MAL durante el Sprint?**
Se avanzó en el frontend de algunos módulos (reportes, cambios de perfil) antes de que los endpoints correspondientes estuvieran completamente definidos en el backend, lo que obligó a trabajar con supuestos sobre la forma de las respuestas y a dejar partes del frontend a la espera de confirmacion del compañero encargado de esa parte del backend. Tambien hubo conflictos al fusionar la rama con develop por trabajar en paralelo sobre los mismos archivos sin sincronizar avances con frecuencia.

**¿Qué MEJORAS implementaremos en el proximo Sprint?**
Coordinar con el equipo de backend la definicion de contratos de API (forma de los endpoints y respuestas) antes de iniciar el desarrollo del frontend correspondiente, y hacer commits y merges mas frecuentes para reducir el riesgo de conflictos grandes al final del sprint.

## Integrante 5: Jairo Adelso Gomez Hernandez - 201902672

**¿Qué se hizo BIEN durante el Sprint?**
Se logro concluir los modulos de gestion de usuarios, autenticacion y seguridad, administracion, notificacion. Se logro hacer el guardado de clientes, operadores logisticos, empresas de transporte y administradores en nuestra base de datos.
Se logro implementar las vistas para consumir nuestros endpoints y hacer la verificacion por correo. 
Y lo mejor fue tener todo dockerizado para facilitarnos el flujo del sistema.

**¿Qué se hizo MAL durante el Sprint?**
Coordinacion en la parte de asignacion de tareas en el backend, se priorizo mucho las vistas en el frontend y luego tuvimos que hacer la implementacion de los endpoints.


**¿Qué MEJORAS implementaremos en el proximo Sprint?**
Coordinar mejor las tareas para distribuir y lograr terminar la parte de backend, y hacer las vistas correctas. Para evitar conflictos futuros.

![Retrospective](https://hackmd.io/_uploads/H1Rr9ZbGfe.png)

---

# **SCRUM - Sprint Planning 2**

## **1. Creacion de Product Backlog — Sprint 2**

Para la **Fase 2** de **TrackFlow-HUB**, el Product Backlog se amplió con historias enfocadas en la operación principal del sistema: gestión de servicios del operador, calendario de reservaciones, reportes, administración de rutas y flota para empresas de transporte, cupones, reportes PDF, notificaciones, adjuntos, pruebas automatizadas, revisión UI/UX e integración continua.

El Product Owner priorizó estas historias tomando como base los módulos pendientes después del Sprint 1 y las necesidades funcionales del entregable correspondiente al **Sprint 2**.

| ID | Prioridad | Sprint | Tarjeta para Trello |
|---|---|---|---|
| PBI-017 | P0 | S2 | Gestionar servicios de envío del operador |
| PBI-018 | P0 | S2 | Subir fotografías de servicios y validar mínimo 3 imágenes |
| PBI-019 | P0 | S2 | Suspender y reactivar servicios del operador |
| PBI-020 | P0 | S2 | Calcular ganancias del operador y de la plataforma |
| PBI-021 | P1 | S2 | Ver calificaciones y responder comentarios de clientes |
| PBI-022 | P0 | S2 | Consultar calendario de reservaciones del operador |
| PBI-023 | P0 | S2 | Crear reportes contra clientes con evidencia opcional |
| PBI-024 | P1 | S2 | Ver reportes recibidos por el operador |
| PBI-025 | P1 | S2 | Solicitar cambios de perfil del operador y consultar estado |
| PBI-026 | P0 | S2 | Gestionar flota de empresas de transporte |
| PBI-027 | P0 | S2 | Gestionar rutas de empresas de transporte |
| PBI-028 | P0 | S2 | Importar rutas mediante archivo CSV |
| PBI-029 | P0 | S2 | Suspender o cancelar rutas por emergencia |
| PBI-030 | P1 | S2 | Solicitar cambios de perfil de empresa y consultar estado |
| PBI-031 | P1 | S2 | Crear y listar cupones para operadores y empresas |
| PBI-032 | P1 | S2 | Enviar cupones a usuarios desde el sistema |
| PBI-033 | P1 | S2 | Generar reportes PDF para operadores |
| PBI-034 | P1 | S2 | Generar reportes PDF para empresas de transporte |
| PBI-035 | P0 | S2 | Implementar módulo de notificaciones del sistema |
| PBI-036 | P0 | S2 | Implementar servicio reutilizable de correos electrónicos |
| PBI-037 | P0 | S2 | Implementar gestión reutilizable de adjuntos |
| PBI-038 | P0 | S2 | Crear pruebas unitarias del Sprint 2 |
| PBI-039 | P0 | S2 | Crear pruebas E2E con Playwright |
| PBI-040 | P1 | S2 | Validar criterios UI/UX y documentar evidencias |
| PBI-041 | P0 | S2 | Configurar pipeline de GitHub Actions |

---

### **Historias de usuario — Sprint 2**

| Historia | Como | Quiero | Para |
|---|---|---|---|
| HU-017 | Operador logístico | Crear, editar y eliminar mis servicios de envío | Mantener actualizada mi oferta de servicios dentro de la plataforma |
| HU-018 | Operador logístico | Subir fotografías de mis servicios | Mostrar evidencia visual y generar confianza en los clientes |
| HU-019 | Operador logístico | Suspender o reactivar un servicio | Controlar temporalmente la disponibilidad de mis servicios |
| HU-020 | Sistema | Calcular automáticamente la ganancia del operador y de la plataforma | Aplicar correctamente la distribución 80% operador y 20% plataforma |
| HU-021 | Operador logístico | Ver calificaciones y responder comentarios | Dar seguimiento a la retroalimentación de los clientes |
| HU-022 | Operador logístico | Consultar un calendario de reservaciones | Organizar mis servicios por fecha y disponibilidad |
| HU-023 | Operador logístico | Crear reportes contra clientes con o sin evidencia | Informar incidentes ocurridos durante un servicio |
| HU-024 | Operador logístico | Ver los reportes recibidos | Conocer observaciones o incidencias asociadas a mi cuenta |
| HU-025 | Operador logístico | Solicitar cambios de perfil | Actualizar mi información sin modificar datos sensibles directamente |
| HU-026 | Empresa de transporte | Administrar mi flota | Mantener registrados los vehículos disponibles para prestar servicios |
| HU-027 | Empresa de transporte | Crear, editar y eliminar rutas | Gestionar los trayectos ofrecidos a los clientes |
| HU-028 | Empresa de transporte | Importar rutas desde CSV | Registrar varias rutas de forma rápida y controlada |
| HU-029 | Empresa de transporte | Suspender o cancelar rutas por emergencia | Responder ante eventos que impidan prestar el servicio |
| HU-030 | Empresa de transporte | Solicitar cambios de perfil | Mantener actualizada la información de la empresa bajo revisión |
| HU-031 | Operador o empresa | Crear y consultar cupones | Ofrecer descuentos promocionales a clientes |
| HU-032 | Operador o empresa | Enviar cupones desde el sistema | Comunicar promociones disponibles a los usuarios |
| HU-033 | Operador logístico | Descargar reportes PDF de ganancias, clientes y calificaciones | Analizar el rendimiento de mis servicios |
| HU-034 | Empresa de transporte | Descargar reportes PDF de ganancias, servicios, calificaciones y rutas | Revisar el estado operativo y financiero de la empresa |
| HU-035 | Usuario del sistema | Recibir y consultar notificaciones | Mantenerme informado sobre eventos importantes de la plataforma |
| HU-036 | Sistema | Enviar correos reutilizables para reportes, solicitudes, rutas y cupones | Centralizar la comunicación automática del sistema |
| HU-037 | Sistema | Guardar imágenes y videos como adjuntos reutilizables | Permitir evidencia en reportes y otros módulos |
| HU-038 | Equipo de desarrollo | Ejecutar pruebas unitarias del Sprint 2 | Validar reglas de negocio críticas antes de integrar cambios |
| HU-039 | Equipo de QA | Ejecutar pruebas E2E con Playwright | Verificar los flujos principales desde la interfaz de usuario |
| HU-040 | Equipo de desarrollo | Validar criterios UI/UX | Mejorar la experiencia de uso y documentar evidencias visuales |
| HU-041 | Equipo de desarrollo | Configurar GitHub Actions | Automatizar build, lint y pruebas unitarias en el repositorio |

---

## **2. Sprint Planning — Sprint 2**

Durante la reunión de Sprint Planning, el equipo seleccionó las historias del Product Backlog que serán desarrolladas durante el **Sprint 2**.

El Sprint tendrá una duración de 14 días y estará enfocado en implementar funcionalidades operativas para operadores logísticos y empresas de transporte, además de fortalecer la calidad del sistema mediante pruebas unitarias, pruebas E2E, validación UI/UX e integración continua.

> 




### **Datos de la reunión**

- **Fecha:** 20/06/2026
- **Duración:** 2 horas aproximadamente
- **Plataforma:** Google Meet
- **Fin Sprint 2:** 04/07/2026

---

### **Roles presentes**

- **Scrum Master:** Edwin Alexander Jax Lopez - 202200338
- **Product Owner:** Mariana Abigail Mejía Garcia - 202300370
- **Dev Team:**
  - Mariana Abigail Mejía Garcia - 202300370
  - Andy Asael Sánchez Jiménez - 201904024
  - Angel Jose Miguel Dávila Aspuac - 202300360
  - Jairo Adelso Gomez Hernandez - 201902672
  - Edwin Alexander Jax Lopez - 202200338

---

### **Ramas de trabajo definidas**

| Integrante | Rama | Módulo principal |
|---|---|---|
| Integrante 1: Edwin Alexander Jax Lopez - 202200338 | `feature/operador-servicios-202200338` | Servicios del operador |
| Integrante 2: Jairo Adelso Gomez Hernandez - 201902672 | `feature/operador-reportes-201902672` | Calendario, reportes y perfil operador |
| Integrante 3: Mariana Abigail Mejía Garcia - 202300370  | `feature/empresa-rutas-202300370` | Empresas de transporte, flota, rutas y CSV |
| Integrante 4: Andy Asael Sánchez Jiménez - 201904024 | `feature/cupones-reportes-201904024` | Cupones y reportes PDF |
| Integrante 5: Angel Jose Miguel Dávila Aspuac - 202300360 | `feature/qa-ux-testing-202300360` | Notificaciones, QA, UI/UX y CI |

---

### **Story Points comprometidos**

Para el Sprint 2, el equipo se comprometió con un total de:

# **114 Story Points Comprometidos - Sprint 2**

| Historia | Descripción | Story Points |
|---|---|---:|
| PBI-017 | Gestionar servicios de envío del operador | 8 |
| PBI-018 | Subir fotografías de servicios y validar mínimo 3 imágenes | 5 |
| PBI-019 | Suspender y reactivar servicios del operador | 3 |
| PBI-020 | Calcular ganancias del operador y de la plataforma | 3 |
| PBI-021 | Ver calificaciones y responder comentarios de clientes | 5 |
| PBI-022 | Consultar calendario de reservaciones del operador | 5 |
| PBI-023 | Crear reportes contra clientes con evidencia opcional | 5 |
| PBI-024 | Ver reportes recibidos por el operador | 3 |
| PBI-025 | Solicitar cambios de perfil del operador y consultar estado | 3 |
| PBI-026 | Gestionar flota de empresas de transporte | 5 |
| PBI-027 | Gestionar rutas de empresas de transporte | 5 |
| PBI-028 | Importar rutas mediante archivo CSV | 8 |
| PBI-029 | Suspender o cancelar rutas por emergencia | 3 |
| PBI-030 | Solicitar cambios de perfil de empresa y consultar estado | 3 |
| PBI-031 | Crear y listar cupones para operadores y empresas | 5 |
| PBI-032 | Enviar cupones a usuarios desde el sistema | 3 |
| PBI-033 | Generar reportes PDF para operadores | 5 |
| PBI-034 | Generar reportes PDF para empresas de transporte | 5 |
| PBI-035 | Implementar módulo de notificaciones del sistema | 5 |
| PBI-036 | Implementar servicio reutilizable de correos electrónicos | 5 |
| PBI-037 | Implementar gestión reutilizable de adjuntos | 5 |
| PBI-038 | Crear pruebas unitarias del Sprint 2 | 3 |
| PBI-039 | Crear pruebas E2E con Playwright | 8 |
| PBI-040 | Validar criterios UI/UX y documentar evidencias | 3 |
| PBI-041 | Configurar pipeline de GitHub Actions | 3 |
| **Total** |  | **114** |

---

### **Decisiones técnicas — Sprint 2**

- **Framework Frontend:** React
- **Framework Backend:** Django
- **Base de datos:** SQL Server
- **Autenticación:** JWT y control de acceso por roles
- **Módulos Backend:** `operators`, `promotions`, `notifications` y módulos de empresa/transporte
- **Gestión de archivos:** Adjuntos reutilizables para imágenes, videos y evidencias
- **Correos:** Servicio reutilizable mediante SMTP Gmail
- **Reportes:** Generación de PDF para operadores y empresas
- **Pruebas unitarias:** Validación de reglas de negocio críticas
- **Pruebas E2E:** Playwright
- **Control de versiones:** GitFlow
- **Integración continua:** GitHub Actions con Build, Lint y Unit Tests
- **Documentación:** Markdown con evidencias de pruebas y validación UI/UX

---

### **Sprint Goal — Objetivo del Sprint 2**

Al finalizar el Sprint 2, TrackFlow-HUB debe permitir que los operadores logísticos administren sus servicios, fotografías, calendario, reportes, calificaciones y solicitudes de perfil. Además, las empresas de transporte deben poder gestionar flota, rutas, importación CSV, emergencias y solicitudes de perfil. El sistema también debe contar con cupones, reportes PDF, notificaciones, correos reutilizables, gestión de adjuntos, pruebas unitarias, pruebas E2E con Playwright, validación UI/UX y pipeline de integración continua para el entregable de la **Fase 2**.

---

## **3. Sprint Backlog — Sprint 2**

Las historias seleccionadas para el Sprint 2 fueron descompuestas en tareas técnicas y asignadas a los integrantes del equipo según el módulo correspondiente.

| Integrante | Historias asignadas | Responsabilidad principal |
|---|---|---|
| Integrante 1: Edwin Alexander Jax Lopez - 202200338 | PBI-017, PBI-018, PBI-019, PBI-020, PBI-021 | Servicios del operador, fotografías, suspensión/reactivación, ganancias y calificaciones |
| Integrante 2: Jairo Adelso Gomez Hernandez - 201902672 | PBI-022, PBI-023, PBI-024, PBI-025 | Calendario de reservaciones, reportes del operador y solicitudes de cambio de perfil |
| Integrante 3: Mariana Abigail Mejía Garcia - 202300370  | PBI-026, PBI-027, PBI-028, PBI-029, PBI-030 | Flota, rutas, importación CSV, emergencias y perfil de empresa |
| Integrante 4: Andy Asael Sánchez Jiménez - 201904024  | PBI-031, PBI-032, PBI-033, PBI-034 | Cupones y reportes PDF para operadores y empresas |
| Integrante 5: Angel Jose Miguel Dávila Aspuac - 202300360 | PBI-035, PBI-036, PBI-037, PBI-038, PBI-039, PBI-040, PBI-041 | Notificaciones, correos, adjuntos, QA, UI/UX, Playwright y GitHub Actions |

---

### **Tareas técnicas por historia**

| Historia | Tareas principales |
|---|---|
| PBI-017 | Crear app `operators`, modelo `NServicioEnvio`, endpoints CRUD, serializers, validaciones y vistas frontend `ServiciosPage.jsx`, `CrearServicioPage.jsx`, `EditarServicioPage.jsx` y `DetalleServicioPage.jsx` |
| PBI-018 | Implementar endpoint para subir fotografías, asociar imágenes al servicio, validar mínimo 3 fotografías y mostrar mensajes de error en frontend |
| PBI-019 | Crear endpoints para suspender y reactivar servicios, actualizar estado del servicio y reflejar la disponibilidad en la interfaz |
| PBI-020 | Implementar cálculo 80% operador y 20% plataforma, crear pruebas unitarias para validar la distribución de ganancias |
| PBI-021 | Crear modelo `Calificacion`, endpoint para listar calificaciones y endpoint para responder comentarios |
| PBI-022 | Crear modelo `Reservacion`, endpoints de reservaciones y calendario, vista general y vista por servicio en `CalendarioPage.jsx` |
| PBI-023 | Crear modelo `ReporteOperador`, endpoint para crear reportes, permitir evidencia opcional y reutilizar módulo de adjuntos |
| PBI-024 | Crear endpoint para consultar reportes recibidos y vista `ReportesPage.jsx` |
| PBI-025 | Implementar solicitud de cambio de perfil del operador, endpoint de consulta de estado y vista `PerfilOperadorPage.jsx` |
| PBI-026 | Crear modelo `Flota`, endpoints para crear, editar y eliminar unidades de transporte, y vista `FlotaPage.jsx` |
| PBI-027 | Crear modelo `Ruta`, endpoints para crear, editar y eliminar rutas, y vista `RutasPage.jsx` |
| PBI-028 | Implementar carga de CSV, validar formato, mostrar errores de archivo inválido y crear prueba unitaria `test_importar_csv_invalido_lanza_error` |
| PBI-029 | Crear endpoints para suspender y cancelar rutas por emergencia, actualizar estado de ruta y enviar notificación/correo cuando aplique |
| PBI-030 | Implementar solicitud de cambio de perfil de empresa y vista `PerfilEmpresaPage.jsx` |
| PBI-031 | Crear app `apps/promotions/`, modelo `Cupon`, endpoints para crear y listar cupones de operador y empresa |
| PBI-032 | Implementar envío de cupones mediante servicio de correo y notificaciones |
| PBI-033 | Generar reportes PDF del operador: ganancias generales, ganancias por servicio, historial de clientes y calificaciones |
| PBI-034 | Generar reportes PDF de empresa: ganancias, historial de servicios, calificaciones y estado de rutas |
| PBI-035 | Crear app `apps/notifications/`, modelo `Notification`, endpoints para crear, listar y marcar como leída |
| PBI-036 | Implementar servicio reutilizable de correos para reportes, solicitudes de perfil, suspensión/cancelación de rutas y cupones |
| PBI-037 | Crear modelo `Attachment`, guardar imágenes y videos, y reutilizar adjuntos en reportes |
| PBI-038 | Crear pruebas unitarias definidas para servicios, ganancias, reportes, CSV, cupones y PDF |
| PBI-039 | Configurar Playwright y crear 11 pruebas E2E para login, servicios, reportes, empresa, CSV, rutas, cupones, PDF y cambio de perfil |
| PBI-040 | Validar criterios UI/UX: visibilidad del estado, consistencia, prevención de errores, control del usuario, reconocimiento y diseño minimalista |
| PBI-041 | Crear workflow de GitHub Actions con etapas de Build, Lint y Unit Tests |

---


![WhatsApp Image 2026-06-23 at 23.33.19](https://hackmd.io/_uploads/r116egYzMx.jpg)

---

## **4. Daily Scrum — Sprint 2**

Durante el Sprint 2 se realizarán reuniones Daily Scrum para dar seguimiento al avance del equipo, identificar impedimentos y validar la integración entre módulos.

# Daily Scrum — Sprint #2 — Día #1
Fecha: 21 Junio 2026

## Integrante 1: Edwin Alexander Jax Lopez - 202200338

**¿Qué hice ayer?**
Revisé los requerimientos del módulo de servicios del operador y preparé la rama `feature/operador-servicios-202200338`. También analicé los modelos necesarios para representar servicios, fotografías y calificaciones.

**¿Qué haré hoy?**
Crearé la app `operators`, los modelos `NServicioEnvio` y `Calificacion`, y comenzaré con los endpoints para crear, editar y eliminar servicios.

**¿Impedimentos?**
Definir la estructura final para almacenar fotografías y asociarlas correctamente a cada servicio.

## Integrante 2: Mariana Abigail Mejía Garcia - 202300370

**¿Qué hice ayer?**
Analicé el flujo del operador para consultar reservaciones, generar reportes contra clientes y solicitar cambios de perfil.

**¿Qué haré hoy?**
Crearé los modelos `Reservacion` y `ReporteOperador`, y comenzaré con los endpoints de consulta de reservaciones y calendario.

**¿Impedimentos?**
Coordinar con el módulo de adjuntos para reutilizar la carga de evidencias en los reportes.

## Integrante 3: Andy Asael Sánchez Jiménez - 201904024

**¿Qué hice ayer?**
Revisé los requerimientos de empresas de transporte, flota, rutas, importación CSV y acciones de emergencia.

**¿Qué haré hoy?**
Crearé los modelos `Ruta` y `Flota`, junto con los endpoints iniciales para crear, editar y eliminar registros.

**¿Impedimentos?**
Definir el formato exacto del archivo CSV para evitar errores de importación durante las pruebas.

## Integrante 4: Angel Jose Miguel Dávila Aspuac - 202300360

**¿Qué hice ayer?**
Revisé los requerimientos de cupones y reportes PDF para operadores y empresas de transporte.

**¿Qué haré hoy?**
Crearé la app `apps/promotions/`, el modelo `Cupon` y la estructura base para generar reportes PDF.

**¿Impedimentos?**
Validar qué datos estarán disponibles desde los módulos de servicios, rutas y ganancias para construir los reportes.

## Integrante 5: Jairo Adelso Gomez Hernandez - 201902672

**¿Qué hice ayer?**
Revisé los requerimientos de notificaciones, correos, adjuntos, pruebas E2E, criterios UI/UX y pipeline de integración continua.

**¿Qué haré hoy?**
Crearé la app `apps/notifications/`, los modelos `Notification` y `Attachment`, y prepararé la configuración inicial de Playwright.

**¿Impedimentos?**
Coordinar con todos los módulos que utilizarán notificaciones, correos y adjuntos para evitar duplicar lógica.

![WhatsApp Image 2026-06-23 at 23.36.57](https://hackmd.io/_uploads/SknaggtMfe.jpg)



---

# Daily Scrum — Sprint #2 — Día #2
Fecha: 22 Junio 2026

## Integrante 1: Edwin Alexander Jax Lopez - 202200338

**¿Qué hice ayer?**
Creé la app `operators`, implementé los modelos `NServicioEnvio` y `Calificacion`, y avancé con los endpoints para crear, editar y eliminar servicios.

**¿Qué haré hoy?**
Implementaré la carga de fotografías, la validación de mínimo 3 imágenes, los endpoints para suspender/reactivar servicios y el cálculo de ganancias 80% operador y 20% plataforma.

**¿Impedimentos?**
Validar cómo se mostrarán los errores de fotografías insuficientes desde el frontend.

## Integrante 2: Jairo Adelso Gomez Hernandez - 201902672

**¿Qué hice ayer?**
Creé los modelos `Reservacion` y `ReporteOperador`, y avancé con los endpoints de reservaciones y calendario para el operador.

**¿Qué haré hoy?**
Implementaré la creación de reportes contra clientes, la consulta de reportes recibidos y la solicitud de cambio de perfil del operador.

**¿Impedimentos?**
Esperar la integración final del módulo de adjuntos para evidencias opcionales.

## Integrante 3: Mariana Abigail Mejía Garcia - 202300370

**¿Qué hice ayer?**
Creé los modelos `Ruta` y `Flota`, y avancé con los endpoints CRUD para flota y rutas.

**¿Qué haré hoy?**
Implementaré la importación de rutas mediante CSV, la validación del formato, y los endpoints para suspender o cancelar rutas por emergencia.

**¿Impedimentos?**
Asegurar que la validación del CSV sea clara para mostrar errores entendibles al usuario.

## Integrante 4: Andy Asael Sánchez Jiménez - 201904024

**¿Qué hice ayer?**
Creé la app `apps/promotions/`, el modelo `Cupon` y la estructura inicial de reportes PDF.

**¿Qué haré hoy?**
Implementaré la creación y listado de cupones para operador y empresa, además de la generación de reportes PDF de ganancias.

**¿Impedimentos?**
Coordinar el cálculo de ganancias con los módulos de operador y empresa para que los reportes sean consistentes.

## Integrante 5: Angel Jose Miguel Dávila Aspuac - 202300360

**¿Qué hice ayer?**
Creé la app `apps/notifications/`, los modelos `Notification` y `Attachment`, y dejé lista la configuración base de Playwright.

**¿Qué haré hoy?**
Implementaré los endpoints de notificaciones, el servicio reutilizable de correos, el guardado de imágenes y videos, y comenzaré las pruebas E2E principales.

**¿Impedimentos?**
Definir datos de prueba estables para que Playwright pueda ejecutar flujos completos sin depender de información manual.

![WhatsApp Image 2026-06-23 at 23.39.37](https://hackmd.io/_uploads/SypCglYffx.jpg)



---

# Daily Scrum — Sprint #2 — Día #3
Fecha: 23 Junio 2026

## Integrante 1: Edwin Alexander Jax Lopez - 202200338

**¿Qué hice ayer?**
Implementé la carga de fotografías, la validación de mínimo 3 imágenes, la suspensión/reactivación de servicios y el cálculo de ganancias 80/20. También avancé con las vistas `ServiciosPage.jsx`, `CrearServicioPage.jsx`, `EditarServicioPage.jsx` y `DetalleServicioPage.jsx`.

**¿Qué haré hoy?**
Finalizaré la integración de calificaciones, respuesta a comentarios y pruebas unitarias `test_crear_servicio_menos_de_tres_fotos_falla` y `test_calculo_ganancias_operador_80_20`.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 2: Jairo Adelso Gomez Hernandez - 201902672

**¿Qué hice ayer?**
Implementé la creación de reportes contra clientes, la consulta de reportes recibidos y la solicitud de cambio de perfil del operador.

**¿Qué haré hoy?**
Finalizaré las vistas `CalendarioPage.jsx`, `ReportesPage.jsx` y `PerfilOperadorPage.jsx`, además de las pruebas `test_crear_reporte_sin_adjunto_exitoso` y `test_crear_reporte_con_adjunto_exitoso`.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 3: Mariana Abigail Mejía Garcia - 202300370

**¿Qué hice ayer?**
Implementé la importación CSV, la validación del formato y los endpoints de suspensión/cancelación de rutas por emergencia.

**¿Qué haré hoy?**
Finalizaré las vistas `FlotaPage.jsx`, `RutasPage.jsx`, `ImportarCSVPage.jsx` y `PerfilEmpresaPage.jsx`, y agregaré las pruebas `test_importar_csv_invalido_lanza_error` y `test_calculo_ganancias_empresa_90_10`.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 4: Andy Asael Sánchez Jiménez - 201904024

**¿Qué hice ayer?**
Implementé la creación/listado de cupones y la generación inicial de reportes PDF de ganancias.

**¿Qué haré hoy?**
Finalizaré las vistas `CuponesOperadorPage.jsx`, `CuponesEmpresaPage.jsx` y `ReportesPage.jsx`, además de los reportes PDF de historial, calificaciones y estado de rutas.

**¿Impedimentos?**
Validar que los PDF descargados contengan datos reales al integrar con los módulos de operador y empresa.

## Integrante 5: Angel Jose Miguel Dávila Aspuac - 202300360

**¿Qué hice ayer?**
Implementé endpoints de notificaciones, servicio reutilizable de correos, guardado de adjuntos e inicié las pruebas E2E con Playwright.

**¿Qué haré hoy?**
Finalizaré las 11 pruebas E2E, documentaré evidencias UI/UX y configuraré el pipeline de GitHub Actions con Build, Lint y Unit Tests.

**¿Impedimentos?**
Ajustar algunos selectores del frontend para que las pruebas E2E sean más estables.

![WhatsApp Image 2026-06-23 at 23.42.39](https://hackmd.io/_uploads/r1NxblKffl.jpg)



---

## **5. Sprint Retrospective — Sprint 2**

Cada integrante responde:
1. ¿Qué se hizo BIEN durante el Sprint? (Lo que funcionó, logros técnicos, buena comunicación, etc.)
2. ¿Qué se hizo MAL durante el Sprint? (Retrasos, problemas técnicos, falta de comunicación, etc.)
3. ¿Qué MEJORAS implementaremos en el Sprint 3? (Acciones concretas para mejorar)

# Sprint Retrospective — Sprint #2

Al finalizar el Sprint 2, el equipo realizó una reunión de retrospectiva para analizar el avance de los módulos operativos, la integración entre backend y frontend, la calidad de las pruebas y las oportunidades de mejora para el siguiente Sprint.

Fecha: 23 Junio 2026

## Integrante 1: Edwin Alexander Jax Lopez - 202200338

**¿Qué se hizo BIEN durante el Sprint?**
Se logró implementar el módulo de servicios del operador con funcionalidades importantes como creación, edición, eliminación, suspensión, reactivación, carga de fotografías, validación de mínimo 3 imágenes, cálculo de ganancias y visualización de calificaciones. También fue positivo haber definido pruebas unitarias para reglas de negocio críticas.

**¿Qué se hizo MAL durante el Sprint?**
Al inicio hubo dudas sobre la estructura más adecuada para almacenar fotografías y relacionarlas con los servicios, lo que provocó algunos ajustes en el backend y en el frontend.

**¿Qué MEJORAS implementaremos en el proximo Sprint?**
Definir previamente la estructura de archivos y relaciones entre modelos antes de iniciar el desarrollo, especialmente en funcionalidades que dependan de imágenes, videos o evidencias.

## Integrante 2: Jairo Adelso Gomez Hernandez - 201902672

**¿Qué se hizo BIEN durante el Sprint?**
Se avanzó correctamente con el calendario de reservaciones, reportes del operador y solicitudes de cambio de perfil. Además, se logró integrar el uso de evidencias opcionales en reportes, manteniendo una experiencia clara para el usuario.

**¿Qué se hizo MAL durante el Sprint?**
Algunas funcionalidades dependían del módulo compartido de adjuntos, por lo que fue necesario coordinar cambios durante el desarrollo y adaptar parte del flujo inicialmente planteado.

**¿Qué MEJORAS implementaremos en el proximo Sprint?**
Coordinar desde el inicio los módulos compartidos y definir contratos de uso para evitar retrabajo cuando varias historias dependan de una misma funcionalidad.

## Integrante 3: Mariana Abigail Mejía Garcia - 202300370

**¿Qué se hizo BIEN durante el Sprint?**
Se implementó la gestión de flota y rutas para empresas de transporte, incluyendo la importación por CSV y las acciones de emergencia para suspender o cancelar rutas. También se incluyeron validaciones que ayudan a prevenir registros incorrectos.

**¿Qué se hizo MAL durante el Sprint?**
La validación del CSV requirió varios ajustes porque el formato debía ser suficientemente estricto para evitar errores, pero también entendible para el usuario final.

**¿Qué MEJORAS implementaremos en el proximo Sprint?**
Documentar los formatos de carga masiva antes de desarrollar la funcionalidad y agregar ejemplos de archivos válidos e inválidos para facilitar las pruebas.

## Integrante 4: Andy Asael Sánchez Jiménez - 201904024

**¿Qué se hizo BIEN durante el Sprint?**
Se logró implementar el módulo de cupones y la generación de reportes PDF para operadores y empresas, cubriendo ganancias, historial, calificaciones y estado de rutas. Esto aporta valor al sistema porque permite consultar información operativa de forma descargable.

**¿Qué se hizo MAL durante el Sprint?**
La generación de reportes dependía de datos provenientes de varios módulos, por lo que algunos PDF tuvieron que ajustarse después de integrar servicios, rutas y ganancias.

**¿Qué MEJORAS implementaremos en el proximo Sprint?**
Definir desde el Sprint Planning qué datos necesita cada reporte, de qué endpoint vendrán y qué estructura tendrá la respuesta para evitar cambios posteriores.

## Integrante 5: Angel Jose Miguel Dávila Aspuac - 202300360

**¿Qué se hizo BIEN durante el Sprint?**
Se implementó el módulo de notificaciones, el servicio reutilizable de correos, el manejo de adjuntos, las pruebas E2E con Playwright, la validación UI/UX y el pipeline de GitHub Actions. Esto ayudó a mejorar la calidad del entregable y a detectar errores antes de integrar los cambios.

**¿Qué se hizo MAL durante el Sprint?**
Algunas pruebas E2E fueron sensibles a cambios visuales del frontend, principalmente por selectores poco estables o componentes que cambiaron durante la integración.

**¿Qué MEJORAS implementaremos en el proximo Sprint?**
Definir identificadores estables para pruebas, como atributos `data-testid`, y mantener una convención clara para que los cambios de UI no rompan los flujos automatizados.

![WhatsApp Image 2026-06-23 at 23.47.12](https://hackmd.io/_uploads/rJHbbeKfGg.jpg)

---

# **SCRUM - Sprint Planning 3**

## **1. Creacion de Product Backlog — Sprint 3**

Para el **Sprint 3** de **TrackFlow-HUB**, el Product Backlog se enfocó en cerrar el entregable final **v3.0.0**, completando el módulo de clientes, el módulo de administrador completo, la documentación Scrum final, la actualización del tablero Kanban, la evidencia de UI/UX, la configuración de CI/CD y las pruebas E2E pendientes del Sprint 2.

El Product Owner priorizó estas historias porque representan el cierre funcional del sistema y permiten entregar una plataforma completa, funcional, documentada y desplegable.

| ID | Prioridad | Sprint | Responsable | Tarjeta para Trello | Entregable esperado |
|---|---|---|---|---|---|
| S3-PBI-001 | P0 | S3 | Integrante 1 | Cliente - Gestión de envíos y programación | Búsqueda, filtros, detalle y programación de envíos |
| S3-PBI-002 | P0 | S3 | Integrante 2 | Cliente - Gestión de transporte, sugerencias y carrito persistente | Catálogo de transporte, sugerencias y carrito |
| S3-PBI-003 | P0 | S3 | Integrante 3 | Cliente - Gestión de pagos, checkout, cancelaciones y reembolsos | Métodos de pago, Luhn, checkout y cancelación |
| S3-PBI-004 | P0 | S3 | Integrante 4 | Cliente - Calificaciones, reseñas, reportes, cupones y perfil | Reseñas, reportes, cupones y edición de perfil |
| S3-PBI-005 | P0 | S3 | Integrante 5 | Administrador completo, Scrum final, UI/UX, CI/CD y E2E pendientes | Admin final, Scrum, UI/UX, CI/CD |

---

### **Historias de usuario — Sprint 3**

| Historia | Como | Quiero | Para |
|---|---|---|---|
| HU-042 | Cliente | Buscar servicios de envío por zona de cobertura, operador logístico y nombre del servicio | Encontrar la mejor opción disponible |
| HU-043 | Cliente | Filtrar servicios de envío por orden alfabético, calificación, precio y capacidad | Comparar opciones antes de contratar |
| HU-044 | Cliente | Ver el detalle completo de un servicio de envío | Conocer precio, capacidad, fotografías, operador y disponibilidad |
| HU-045 | Cliente | Programar un envío con al menos 24 horas de anticipación | Reservar el servicio sin traslapes con otras reservaciones |
| HU-046 | Administrador | Visualizar envíos registrados por operador y destino | Supervisar la operación logística |
| HU-047 | Cliente | Buscar servicios de transporte por destino, fecha, empresa y tipo de servicio | Seleccionar la opción que necesito |
| HU-048 | Cliente | Filtrar transporte por hora, proveedor, tiempo estimado, precio y calificación | Comparar rutas disponibles |
| HU-049 | Cliente | Recibir sugerencias de los 3 operadores logísticos mejor calificados | Complementar mi contratación según zona o destino |
| HU-050 | Cliente | Agregar servicios a un carrito persistente | Continuar mi compra aunque cierre sesión |
| HU-051 | Cliente | Ver mis servicios contratados o completados con su estado actual | Dar seguimiento a mis reservas |
| HU-052 | Administrador | Visualizar servicios de transporte por zona geográfica y empresa | Supervisar la oferta disponible |
| HU-053 | Cliente | Registrar tarjetas simuladas de crédito o débito | Pagar servicios dentro de la plataforma |
| HU-054 | Cliente | Validar mi tarjeta mediante el algoritmo de Luhn | Evitar datos inválidos durante el pago |
| HU-055 | Cliente | Usar un segundo método de pago simulado | Contar con una alternativa de compra |
| HU-056 | Cliente | Confirmar servicios únicamente cuando el pago sea exitoso | Asegurar mi reservación |
| HU-057 | Cliente | Cancelar una reservación hasta 24 horas antes | Recibir un reembolso según la regla definida |
| HU-058 | Administrador | Visualizar ingresos generados por tipo de servicio | Analizar el rendimiento de la plataforma |
| HU-059 | Cliente | Calificar servicios de envío y transporte finalizados | Compartir mi experiencia con otros usuarios |
| HU-060 | Cliente | Crear reportes con evidencia sobre problemas de servicios contratados | Solicitar revisión administrativa |
| HU-061 | Cliente | Ver el historial y estado de mis reportes | Conocer el avance de cada caso |
| HU-062 | Cliente | Canjear cupones y consultar el historial de uso | Aplicar descuentos válidos |
| HU-063 | Cliente | Editar mi perfil | Mantener actualizada mi información personal |
| HU-064 | Administrador | Revisar reportes de clientes y aplicar acciones | Controlar usuarios infractores |
| HU-065 | Administrador | Gestionar solicitudes, usuarios, vetos, cambios de perfil y reportes PDF | Completar el módulo administrativo |
| HU-066 | Equipo Scrum | Cerrar Scrum final, tablero Kanban, UI/UX, CI/CD y pruebas E2E pendientes | Entregar evidencia completa del proyecto |

---

## **2. Sprint Planning — Sprint 3**

Durante la reunión de Sprint Planning, el equipo seleccionó las historias del Product Backlog que serán desarrolladas durante el **Sprint 3**.

El Sprint tendrá una duración de **6 días** y estará enfocado en entregar el sistema completo, funcional, documentado, desplegable y con evidencia Scrum completa para el entregable final **v3.0.0**.


![SprintPlanning3](assets/sprintplanning3.jpeg)


### **Datos de la reunión**

- **Fecha:** 24/06/2026
- **Duración:** 2 horas aproximadamente
- **Plataforma:** Google Meet
- **Inicio Sprint 3:** 24/06/2026
- **Fin Sprint 3:** 30/06/2026
- **Entregable:** v3.0.0
- **Herramienta Kanban:** Trello
- **Columnas mínimas:** Por hacer, En proceso, Realizado

---

### **Roles presentes**

- **Scrum Master:** Edwin Alexander Jax Lopez - 202200338
- **Product Owner:** Mariana Abigail Mejía Garcia - 202300370
- **Dev Team:**
  - Edwin Alexander Jax Lopez - 202200338
  - Jairo Adelso Gomez Hernandez - 201902672
  - Mariana Abigail Mejía Garcia - 202300370
  - Andy Asael Sánchez Jiménez - 201904024
  - Angel Jose Miguel Dávila Aspuac - 202300360

---

### **Ramas definidas para el Sprint 3**

| Integrante | Rama feature | Responsabilidad principal |
|---|---|---|
| Integrante 1: Edwin Alexander Jax Lopez - 202200338 | `feature/cliente-envios-202200338` | Gestión de envíos y programación de servicios |
| Integrante 2: Jairo Adelso Gomez Hernandez - 201902672 | `feature/cliente-transporte-carrito-201902672` | Transporte, sugerencias y carrito persistente |
| Integrante 3: Mariana Abigail Mejía Garcia - 202300370 | `feature/cliente-pagos-reembolsos-202300370` | Pagos, métodos de pago, checkout y reembolsos |
| Integrante 4: Andy Asael Sánchez Jiménez - 201904024 | `feature/cliente-resenas-reportes-cupones-201904024` | Reseñas, reportes, cupones y perfil del cliente |
| Integrante 5: Jairo Adelso Gomez Hernandez - 201902672 | `feature/admin-final-cicd-e2e-202300360` | Administrador completo, Scrum final, UI/UX, CI/CD y E2E pendientes |

---

### **Story Points comprometidos**

Para el Sprint 3, el equipo se comprometió con un total de:

# **45 Story Points Comprometidos - Sprint 3**

| Historia | Descripción | Story Points |
|---|---|---:|
| S3-PBI-001 | Cliente - Gestión de envíos y programación | 8 |
| S3-PBI-002 | Cliente - Gestión de transporte, sugerencias y carrito persistente | 8 |
| S3-PBI-003 | Cliente - Gestión de pagos, checkout, cancelaciones y reembolsos | 8 |
| S3-PBI-004 | Cliente - Calificaciones, reseñas, reportes, cupones y perfil | 8 |
| S3-PBI-005 | Administrador completo, Scrum final, UI/UX, CI/CD y E2E pendientes | 13 |
| **Total** |  | **45** |

---

### **Decisiones técnicas — Sprint 3**

- **Framework Frontend:** React
- **Framework Backend:** Django
- **Base de datos:** SQL Server
- **Autenticación:** JWT y control de acceso por roles
- **Pagos simulados:** Tarjeta ficticia validada con algoritmo de Luhn y segundo método alternativo simulado
- **Carrito:** Persistente por usuario autenticado
- **Reportes administrativos:** Visualización y descarga en PDF
- **CI/CD:** GitHub Actions con etapas Build, Test y Deploy
- **Pruebas E2E pendientes:** Playwright
- **UI/UX:** Aplicación documentada de principios heurísticos de Jakob Nielsen
- **Documentación:** Markdown dentro de `Proyecto/documentacion`
- **Control de versiones:** GitFlow con ramas `feature`, integración a `develop`, release final y tag `v3.0.0`

---

### **Sprint Goal — Objetivo del Sprint 3**

Al finalizar el Sprint 3, TrackFlow-HUB debe contar con el módulo de clientes completo, permitiendo buscar y contratar servicios de envío y transporte, gestionar carrito persistente, realizar pagos simulados, cancelar reservaciones, calificar servicios, crear reportes, canjear cupones y editar perfil. Además, el módulo de administrador debe quedar completo con gestión de solicitudes, usuarios, vetos, cambios de perfil, visualización de información y reportes PDF. Finalmente, el equipo debe cerrar la evidencia Scrum, actualizar el tablero Kanban, documentar UI/UX, completar las pruebas E2E pendientes y configurar CI/CD para el entregable final **v3.0.0**.

---

## **3. Sprint Backlog — Sprint 3**

Las historias seleccionadas para el Sprint 3 fueron descompuestas en tareas técnicas y asignadas a los integrantes del equipo según el módulo correspondiente.

| Integrante | Historias asignadas | Responsabilidad principal |
|---|---|---|
| Integrante 1: Edwin Alexander Jax Lopez - 202200338 | S3-PBI-001 / HU-042 a HU-046 | Catálogo de envíos, filtros, detalle, programación y vista administrativa de envíos |
| Integrante 2: Jairo Adelso Gomez Hernandez - 201902672 | S3-PBI-002 / HU-047 a HU-052 | Catálogo de transporte, sugerencias, carrito persistente y servicios contratados |
| Integrante 3: Mariana Abigail Mejía Garcia - 202300370 | S3-PBI-003 / HU-053 a HU-058 | Métodos de pago, algoritmo de Luhn, checkout, cancelaciones, reembolsos e ingresos |
| Integrante 4: Andy Asael Sánchez Jiménez - 201904024 | S3-PBI-004 / HU-059 a HU-064 | Calificaciones, reportes, cupones, historial y edición de perfil |
| Integrante 5: Jairo Adelso Gomez Hernandez - 201902672 | S3-PBI-005 / HU-065 a HU-066 | Administrador completo, Scrum final, UI/UX, CI/CD y pruebas E2E pendientes |


---

## **4. Daily Scrum — Sprint 3**

Durante el Sprint 3 se realizaron reuniones Daily Scrum para dar seguimiento al avance del equipo, identificar impedimentos y validar el cierre funcional del proyecto.

---

# Daily Scrum — Sprint #3 — Día #1
Fecha: 28 Junio 2026

## Integrante 1: Edwin Alexander Jax Lopez - 202200338

**¿Qué hice ayer?**
Participé en el Sprint Planning 3, revisé el alcance del módulo de clientes y organicé las tareas del catálogo de servicios de envío, filtros, detalle y programación.

**¿Qué haré hoy?**
Implementaré los endpoints para listar servicios de envío activos, filtros principales, detalle del servicio y estructura inicial de la reservación programada.

**¿Impedimentos?**
Validar correctamente la regla de traslapes con reservaciones existentes.

## Integrante 2: 

**¿Qué hice ayer?**
Participé en la planificación del Sprint 3 y revisé las historias relacionadas con transporte, sugerencias de operadores y carrito persistente.

**¿Qué haré hoy?**
Crearé los endpoints para listar servicios de transporte, aplicar filtros por destino, fecha, empresa, tipo, hora, precio y calificación, además de iniciar el modelo del carrito persistente.

**¿Impedimentos?**
Definir cómo se asociará el carrito al usuario autenticado para mantenerlo después de cerrar sesión.

## Integrante 3: 

**¿Qué hice ayer?**
Revisé los requisitos de pagos, checkout, cancelaciones y reembolsos definidos para el entregable final.

**¿Qué haré hoy?**
Implementaré el modelo de métodos de pago, el registro de tarjeta simulada y la validación manual mediante algoritmo de Luhn.

**¿Impedimentos?**
Validar el flujo exacto de saldo inicial, descuento y confirmación de reservación.

## Integrante 4:

**¿Qué hice ayer?**
Revisé los requisitos de calificaciones, reportes, cupones y edición de perfil del cliente.

**¿Qué haré hoy?**
Crearé los endpoints para calificar servicios finalizados, reportar problemas con evidencia y consultar el historial de reportes del cliente.

**¿Impedimentos?**
Coordinar con los módulos de servicios para validar cuándo un envío o transporte se considera finalizado.

## Integrante 5: Jairo Adelso Gomez Hernandez - 201902672

**¿Qué hice ayer?**
Participé en la planificación del cierre del proyecto, revisando el módulo de administrador completo, CI/CD, UI/UX, Scrum final y pruebas E2E pendientes.

**¿Qué haré hoy?**
Completaré los endpoints de administración para usuarios por rol, edición de usuarios, vetos con motivo y bloqueo de login para usuarios vetados.

**¿Impedimentos?**
Verificar que las reglas de usuarios vetados se apliquen correctamente en autenticación y frontend.


![Daily 1](assets/daily1.jpeg)

---

# Daily Scrum — Sprint #3 — Día #2
Fecha: 27 Junio 2026

## Integrante 1: Edwin Alexander Jax Lopez - 202200338

**¿Qué hice ayer?**
Implementé los endpoints de listado, filtros y detalle de servicios de envío. También avancé con la validación de fecha mínima de 24 horas para programar envíos.

**¿Qué haré hoy?**
Finalizaré la validación de traslapes, crearé la vista administrativa de envíos por operador/destino e integraré las pantallas de catálogo, filtros, detalle y formulario de programación.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 2:

**¿Qué hice ayer?**
Implementé el listado y filtros de transporte, además de la estructura del carrito persistente asociado al cliente autenticado.

**¿Qué haré hoy?**
Completaré la lógica de sugerencia de los 3 operadores mejor calificados, endpoints para agregar/quitar/listar/limpiar carrito y pantalla de servicios contratados.

**¿Impedimentos?**
Validar que el carrito no se duplique al agregar el mismo servicio más de una vez.

## Integrante 3:

**¿Qué hice ayer?**
Implementé el modelo de método de pago, el registro de tarjeta simulada, la validación de Luhn y la asignación de saldo inicial de Q1,000.

**¿Qué haré hoy?**
Implementaré el segundo método de pago simulado, el checkout, la confirmación de reservación únicamente con pago exitoso y el descuento de saldo.

**¿Impedimentos?**
Asegurar que las respuestas de error de pago sean claras para el frontend.

## Integrante 4:

**¿Qué hice ayer?**
Implementé calificaciones para servicios finalizados, creación de reportes con evidencia e historial de reportes del cliente.

**¿Qué haré hoy?**
Implementaré canje de cupones, validación de vigencia, restricciones, uso único, historial de cupones y edición de perfil del cliente.

**¿Impedimentos?**
Definir datos de prueba para cupones válidos, vencidos y ya utilizados.

## Integrante 5: Jairo Adelso Gomez Hernandez - 201902672

**¿Qué hice ayer?**
Implementé la gestión de usuarios por rol, edición de usuarios, veto con motivo y bloqueo de login para usuarios vetados.

**¿Qué haré hoy?**
Completaré la revisión de solicitudes de cambio de perfil, reportes administrativos, generación de PDF y configuración inicial del workflow de GitHub Actions.

**¿Impedimentos?**
Configurar correctamente los secretos requeridos para el deploy del backend.

![Daily 2](assets/daily2.jpeg)

---

# Daily Scrum — Sprint #3 — Día #3
Fecha: 29 Junio 2026

## Integrante 1: Edwin Alexander Jax Lopez - 202200338

**¿Qué hice ayer?**
Finalicé la programación de envíos, validación de 24 horas, validación de traslapes y vista administrativa de envíos por operador y destino.

**¿Qué haré hoy?**
Actualizaré la documentación `historias_usuario.md` y `Prototipos.md`, agregaré evidencia de Trello y apoyaré la integración final del frontend.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 2: 

**¿Qué hice ayer?**
Finalicé las sugerencias de operadores mejor calificados, carrito persistente, servicios contratados/completados y vista administrativa de transporte por zona y empresa.

**¿Qué haré hoy?**
Actualizaré el `manual_usuario.md` con flujos de cliente y administrador, capturas finales, mensajes de éxito, error y confirmación.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 3: 

**¿Qué hice ayer?**
Finalicé checkout, confirmación de reservación con pago exitoso, descuento de saldo, cancelación hasta 24 horas antes, reembolso e ingresos administrativos por tipo de servicio.

**¿Qué haré hoy?**
Actualizaré el `manual_tecnico.md` con arquitectura, tecnologías, Docker, variables de entorno, endpoints, algoritmo de Luhn y reglas de pagos/reembolsos.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 4: 

**¿Qué hice ayer?**
Finalicé cupones, historial de cupones, edición de perfil, revisión administrativa de reportes y estados visuales de reportes.

**¿Qué haré hoy?**
Actualizaré `diagramas.md` con casos de uso, clases, secuencias, componentes, despliegue y entidad-relación final, agregando explicación de cada diagrama.

**¿Impedimentos?**
Ninguno por el momento.

## Integrante 5: Jairo Adelso Gomez Hernandez - 201902672

**¿Qué hice ayer?**
Finalicé el módulo de administrador completo, reportes administrativos, descarga PDF, workflow de GitHub Actions, revisión UI/UX y pruebas E2E pendientes.

**¿Qué haré hoy?**
Actualizaré `scrum_uiux_cicd.md`, documentaré Sprint Planning 3, Daily 7-9, Retrospective 3, Kanban final, calificación del equipo, UI/UX, CI/CD y evidencia del pipeline.

**¿Impedimentos?**
Ninguno por el momento.

![Daily 3](assets/daily3.jpeg)

---


## **9. Sprint Retrospective — Sprint 3**

Cada integrante responde:
1. ¿Qué se hizo BIEN durante el Sprint? (Lo que funcionó, logros técnicos, buena comunicación, etc.)
2. ¿Qué se hizo MAL durante el Sprint? (Retrasos, problemas técnicos, falta de comunicación, etc.)
3. ¿Qué MEJORAS implementaremos para futuros proyectos? (Acciones concretas para mejorar)

# Sprint Retrospective — Sprint #3

Al finalizar el Sprint 3, el equipo realizó una reunión de retrospectiva para analizar el cierre del proyecto, el cumplimiento del entregable final, la documentación, la integración de los módulos de cliente y administrador, la configuración de CI/CD y las evidencias Scrum requeridas.

Fecha: 30 Junio 2026

> **Espacio para captura de Sprint Retrospective 3:** colocar aquí evidencia de la reunión con fecha y hora.

![Retrospective Sprint 3](assets/retrospective.jpeg)

## Integrante 1: Edwin Alexander Jax Lopez - 202200338

**¿Qué se hizo BIEN durante el Sprint?**
Se logró completar el flujo de gestión de envíos para el cliente, incluyendo catálogo, filtros, detalle del servicio, programación con anticipación mínima de 24 horas y validación de traslapes. También se dejó una vista administrativa para consultar envíos por operador y destino.

**¿Qué se hizo MAL durante el Sprint?**
Algunas validaciones de disponibilidad requirieron ajustes adicionales porque dependían del formato final de las reservaciones y de la integración con otros módulos.

**¿Qué MEJORAS implementaremos para futuros proyectos?**
Definir desde el inicio los contratos de reservación y disponibilidad, incluyendo ejemplos de fechas válidas, fechas inválidas y casos de traslape para facilitar pruebas e integración.

## Integrante 2: 

**¿Qué se hizo BIEN durante el Sprint?**
Se completó el catálogo de transporte, los filtros, la sugerencia de operadores mejor calificados, el carrito persistente y la consulta de servicios contratados. Esto permitió cerrar una parte importante del flujo de compra del cliente.

**¿Qué se hizo MAL durante el Sprint?**
La persistencia del carrito necesitó validaciones adicionales para evitar duplicados y mantener la información correcta después de cerrar sesión.

**¿Qué MEJORAS implementaremos para futuros proyectos?**
Diseñar previamente los flujos de sesión, carrito y persistencia para definir con claridad cuándo se crea, actualiza, limpia o recupera la información del usuario.

## Integrante 3:

**¿Qué se hizo BIEN durante el Sprint?**
Se implementó el flujo de pagos simulados, validación de tarjeta con Luhn, saldo inicial, checkout, cancelación y reembolso. También se generó la consulta administrativa de ingresos por tipo de servicio.

**¿Qué se hizo MAL durante el Sprint?**
El flujo de pago dependía de varios estados de reservación, por lo que fue necesario ajustar la lógica para que una reservación solo quedara confirmada cuando el pago fuera exitoso.

**¿Qué MEJORAS implementaremos para futuros proyectos?**
Documentar de forma temprana los estados del flujo transaccional y crear diagramas de estado para pagos, reservaciones, cancelaciones y reembolsos.

## Integrante 4: 

**¿Qué se hizo BIEN durante el Sprint?**
Se finalizaron las funcionalidades de calificaciones, reportes con evidencia, historial de reportes, cupones, historial de uso y edición de perfil del cliente. Además, se actualizó la documentación de diagramas finales del sistema.

**¿Qué se hizo MAL durante el Sprint?**
Algunos diagramas tuvieron que actualizarse al final porque ciertos detalles de implementación cambiaron durante la integración de backend y frontend.

**¿Qué MEJORAS implementaremos para futuros proyectos?**
Actualizar los diagramas durante cada Sprint y no únicamente al final, para que la documentación evolucione junto con el sistema implementado.

## Integrante 5: Jairo Adelso Gomez Hernandez - 201902672

**¿Qué se hizo BIEN durante el Sprint?**
Se completó el módulo de administrador, incluyendo gestión de solicitudes, usuarios, vetos, cambios de perfil y reportes administrativos PDF. También se cerró la documentación Scrum, UI/UX, CI/CD, tablero Kanban y pruebas E2E pendientes.

**¿Qué se hizo MAL durante el Sprint?**
La documentación final concentró muchas evidencias en poco tiempo, por lo que fue necesario coordinar capturas, pruebas y pipeline al cierre del Sprint.

**¿Qué MEJORAS implementaremos para futuros proyectos?**
Recolectar evidencias desde el inicio de cada Sprint y mantener una carpeta de capturas organizada por evento Scrum, módulo, pruebas y pipeline para facilitar el cierre documental.

---

## **10. Calificación del equipo por parte del Scrum Master**

Escala utilizada: **1 a 100 puntos**.

| Integrante | Carnet | Calificación | Justificación |
|---|---:|---:|---|
| Edwin Alexander Jax Lopez | 202200338 | 100 | Completó el módulo de envíos, validaciones principales y documentación asignada. |
| Angel Jose Miguel Dávila Aspuac | 201902672 | 100 | Completó transporte, sugerencias, carrito persistente y manual de usuario. |
| Mariana Abigail Mejía Garcia | 202300370 | 100 | Completó pagos, checkout, Luhn, cancelaciones, reembolsos y manual técnico. |
| Andy Asael Sánchez Jiménez | 201904024 | 100 | Completó reseñas, reportes, cupones, perfil y documentación de diagramas. |
| Jairo Adelso Gomez Hernandez | 202300360 | 100 | Completó administrador final, Scrum, UI/UX, CI/CD y pruebas E2E pendientes. |
| **Promedio del equipo** |  | 100| El equipo logró cerrar el entregable final con funcionalidades, documentación y evidencias requeridas. |

---

