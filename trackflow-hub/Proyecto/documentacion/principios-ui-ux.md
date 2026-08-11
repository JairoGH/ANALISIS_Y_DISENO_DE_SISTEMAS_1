# Documentación UI/UX — TrackFlow-HUB

## Principios heurísticos UI/UX aplicados

TrackFlow-HUB aplica principios heurísticos de usabilidad en sus principales módulos: administración, operador, empresa de transporte y cliente. Las heurísticas permiten evaluar si la interfaz comunica claramente lo que ocurre, reduce errores, mantiene consistencia visual y facilita que el usuario complete sus tareas sin fricción.

Para el análisis se seleccionaron 6 principios de Jakob Nielsen, debido a que son directamente observables en los flujos principales del sistema: autenticación, gestión de usuarios, aprobación de registros, reportes, servicios de envío, rutas y flota.

---

## 1. Visibilidad del estado del sistema

La interfaz debe mantener informado al usuario sobre lo que está ocurriendo. En TrackFlow-HUB esto se aplica mediante indicadores de carga, mensajes de confirmación, estados visibles y colores semánticos que comunican si una acción está pendiente, fue exitosa o requiere atención.

**Aplicación en el sistema:**

- En las vistas administrativas, como Dashboard, Usuarios, Registros y Reportes, se muestran indicadores de carga mientras se consultan datos del servidor. Esto evita que el usuario piense que la pantalla está congelada o que la acción no se ejecutó.
- Las solicitudes de registro muestran el estado **Pendiente** con un badge amarillo, lo que permite identificar rápidamente qué registros aún requieren revisión.
- Al aceptar o rechazar operadores o empresas, el sistema muestra un toast de confirmación. Este mensaje confirma que la acción fue procesada y reduce la incertidumbre después de presionar un botón.
- La gestión de reportes utiliza estados diferenciados, como **Enviado**, **En revisión**, **Aceptado** y **Rechazado**, acompañados de colores para facilitar la lectura visual.
- En el módulo del operador, los servicios activos y suspendidos se distinguen con badges y estilos diferentes, permitiendo reconocer el estado operativo de cada servicio sin abrir una pantalla adicional.
- En los módulos de empresa, acciones como crear rutas, importar rutas o registrar vehículos muestran mensajes de éxito o error, reforzando la retroalimentación inmediata.

**Beneficio UX:**

El usuario siempre recibe una señal clara sobre el resultado de sus acciones y el estado actual de los elementos del sistema. Esto mejora la confianza, reduce la repetición innecesaria de acciones y facilita la toma de decisiones.

![principio1](https://hackmd.io/_uploads/H1jcZKFfGl.png)

---

## 2. Consistencia y estándares

El sistema debe usar patrones visuales y funcionales consistentes para que el usuario pueda aprender una vez y aplicar ese conocimiento en diferentes pantallas. TrackFlow-HUB mantiene una identidad visual común en layouts, botones, badges, tablas, modales y navegación.

**Aplicación en el sistema:**

- La paleta de colores se mantiene estable: verde oscuro para navegación lateral, verde para acciones positivas o principales, rojo para acciones destructivas, amarillo para estados pendientes y azul para información.
- Los roles de usuario, como Cliente, Operador, Empresa y Administrador, se representan con badges consistentes en color y forma dentro de las vistas administrativas.
- Los botones siguen una convención clara: acciones positivas como **Aceptar**, **Guardar**, **Crear servicio** o **Registrar vehículo** usan estilos primarios; acciones negativas como **Rechazar**, **Vetar** o **Cancelar** usan estilos diferenciados.
- Los modales mantienen el mismo patrón de interacción: título descriptivo, contenido principal, botón de cierre y acciones finales claramente ubicadas.
- Los layouts por rol conservan navegación lateral o superior con etiquetas claras, lo que ayuda a que el usuario no tenga que reaprender la estructura al cambiar de módulo.
- Las tablas de usuarios, rutas, flota y reportes utilizan estructuras similares de filas, columnas y acciones, favoreciendo la lectura comparativa.

**Beneficio UX:**

La consistencia reduce la carga cognitiva. Cuando los elementos se comportan y se ven de forma predecible, el usuario puede concentrarse en la tarea y no en descubrir cómo funciona cada pantalla.

**Dashboard Admin:**
![Admin_dashboard](https://hackmd.io/_uploads/BkMEGtFMGl.png)

**Dashboard Operador:**
![Dashboard_operador](https://hackmd.io/_uploads/rku6GYKMMg.png)

---

## 3. Prevención de errores

Una buena interfaz no solo muestra errores después de que ocurren; también ayuda a evitarlos antes de que el usuario envíe información incorrecta o ejecute acciones delicadas. TrackFlow-HUB aplica validaciones, campos obligatorios y confirmaciones en los flujos críticos.

**Aplicación en el sistema:**

- En el formulario de login, si las credenciales son incorrectas o faltan datos, el sistema muestra mensajes de error específicos antes de permitir avanzar.
- En el registro de servicios del operador, se valida que el servicio incluya la información obligatoria y las fotografías requeridas. Si no se cumple la condición de imágenes mínimas, se muestra una advertencia clara.
- El botón **Confirmar veto** permanece deshabilitado mientras no se ingrese un motivo, evitando sanciones sin justificación.
- El formulario de creación de administradores exige que los datos necesarios estén completos antes de enviar la solicitud.
- En el flujo de reunión con empresas, la invitación requiere campos como fecha, hora y enlace para evitar solicitudes incompletas.
- Los formularios de rutas y vehículos separan claramente las acciones de creación, edición y cancelación, reduciendo el riesgo de modificar datos por accidente.
- Los campos con error se resaltan visualmente, mientras que los campos enfocados cambian de estilo para orientar al usuario durante la escritura.

**Beneficio UX:**

Estas validaciones reducen errores operativos, evitan datos incompletos y protegen acciones sensibles como vetos, rechazos, creación de servicios o cambios administrativos.

![principio3](https://hackmd.io/_uploads/r115QYFzfx.png)

---

## 4. Control y libertad del usuario

El usuario debe poder salir de un flujo, cancelar una acción o corregir una decisión sin sentirse atrapado. TrackFlow-HUB incorpora mecanismos de cancelación, retorno y navegación persistente en los procesos principales.

**Aplicación en el sistema:**

- Los modales administrativos, como veto, edición de usuario, detalle de reporte, agendar reunión y creación de administrador, incluyen opciones para **Cancelar** o cerrar con el botón **X**.
- En el inicio de sesión con 2FA para administradores, el usuario puede cancelar el ingreso y volver al paso anterior si necesita corregir el correo o interrumpir el proceso.
- En formularios como creación de servicios, edición de servicios, rutas y flota, existen botones de **Cancelar** que permiten abandonar el flujo sin guardar cambios.
- La navegación lateral se mantiene visible en los módulos administrativos y operativos, permitiendo cambiar de sección sin depender del botón de retroceso del navegador.
- En la gestión de reportes, el administrador puede cambiar el estado del reporte según el avance de la revisión, lo que permite corregir o ajustar la decisión administrativa.
- En servicios del operador, las acciones de **Suspender** y **Activar** dan control sobre la disponibilidad del servicio sin eliminarlo definitivamente.

**Beneficio UX:**

El sistema ofrece rutas de salida claras. Esto disminuye la ansiedad durante tareas sensibles y permite que el usuario explore o corrija sin temor a perder el control.

![principio4](https://hackmd.io/_uploads/SJByBYFzGe.png)

---

## 5. Reconocimiento antes que memorización

La interfaz debe mostrar la información necesaria en el momento adecuado para que el usuario no tenga que recordarla. TrackFlow-HUB favorece el reconocimiento mediante etiquetas, datos visibles, formularios precargados y opciones explícitas.

**Aplicación en el sistema:**

- El sidebar muestra iconos acompañados de texto, evitando que el usuario dependa únicamente de símbolos para entender la navegación.
- Las solicitudes de registro presentan datos relevantes como nombre, correo, DPI, teléfono y zona directamente en la tarjeta, permitiendo decidir sin buscar información en otra pantalla.
- Los filtros de usuarios y servicios usan opciones legibles, como roles o estados, en lugar de códigos internos.
- El modal de edición de usuario carga los datos actuales del usuario, por lo que el administrador no necesita recordar la información original antes de modificarla.
- En el modal de veto se conserva el contexto del usuario afectado, incluyendo información como nombre y rol.
- En las tarjetas de servicios del operador se muestran datos clave como estado, zona, precio, capacidad y acciones disponibles.
- En rutas y flota, las tablas muestran la información operativa principal junto a las acciones de edición o cancelación, facilitando el reconocimiento de cada registro.

**Beneficio UX:**

El usuario toma decisiones con información visible y contextual. Esto acelera el trabajo, reduce errores por memoria y mejora la comprensión de cada flujo.

![principio5](https://hackmd.io/_uploads/H1jcZKFfGl.png)

---

## 6. Diseño estético y minimalista

La interfaz debe presentar solo la información necesaria para cada tarea. TrackFlow-HUB organiza el contenido con jerarquía visual, tarjetas, tablas limpias y separación por secciones para evitar saturación.

**Aplicación en el sistema:**

- El Dashboard administrativo prioriza métricas clave, como usuarios totales, usuarios activos, solicitudes pendientes y reportes sin revisar, sin mostrar datos secundarios innecesarios.
- La Landing Page divide la información en secciones claras: presentación principal, estadísticas, funcionalidades, funcionamiento y llamada a la acción.
- Las solicitudes de registro muestran solo los campos necesarios para aceptar, rechazar o agendar una reunión.
- La tabla de usuarios evita mostrar identificadores internos o datos técnicos; se enfoca en nombre, correo, rol, estado y acciones.
- Los modales presentan únicamente la información requerida para completar la acción. Por ejemplo, el modal de veto se centra en el usuario afectado y el motivo.
- En el módulo de servicios del operador, las tarjetas resumen la información principal del servicio sin obligar al usuario a procesar todos los detalles técnicos en el listado.
- Las pantallas de empresa, como rutas y flota, separan formularios y tablas para que la creación o edición no se mezcle visualmente con el listado de registros.

**Beneficio UX:**

El diseño reduce ruido visual y permite que el usuario encuentre rápidamente lo importante. La jerarquía clara ayuda a completar tareas frecuentes con menor esfuerzo.

![principio6a](https://hackmd.io/_uploads/rJ5yUFYzzl.png)

![principio6b](https://hackmd.io/_uploads/SyGS8FFMGe.png)

---

## Conclusión

TrackFlow-HUB aplica principios heurísticos UI/UX para construir una experiencia clara, consistente y orientada a tareas. Las decisiones de interfaz ayudan a que administradores, operadores, empresas y clientes comprendan el estado del sistema, eviten errores, mantengan control sobre sus acciones y encuentren la información necesaria sin esfuerzo adicional.
