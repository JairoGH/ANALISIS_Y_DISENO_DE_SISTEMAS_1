---
title: Manual de Usuario — TrackFlow-HUB

---

# Manual de Usuario — TrackFlow-HUB

**Sistema de Gestión de Envíos y Logística**  
Universidad San Carlos de Guatemala — AyD1 Escuela de Vacaciones 2026
##
Grupo 10

---

## Índice

1. [Acceso al sistema](#1-acceso-al-sistema)
2. [Módulo de Cliente](#2-módulo-de-cliente)
3. [Módulo de Operador Logístico](#3-módulo-de-operador-logístico)
4. [Módulo de Empresa de Transporte](#4-módulo-de-empresa-de-transporte)
5. [Módulo de Administrador](#5-módulo-de-administrador)
6. [Mensajes del sistema](#6-mensajes-del-sistema)

---

## 1. Acceso al sistema

### 1.1 Registro de clientes

Cualquier persona puede crear una cuenta de cliente desde la pantalla de inicio.

![image](https://hackmd.io/_uploads/rJ6F_pZXzg.png)


1. Ir a la página principal y hacer clic en **"Crear cuenta"**
2. Llenar: nombre, apellido, teléfono, correo y contraseña (confirmar dos veces)
3. Hacer clic en **"Registrarme"**

Después del registro, se envía un código de 6 dígitos al correo para verificar la cuenta.

![image](https://hackmd.io/_uploads/S1v1qp-7Mg.png)

---

### 1.2 Registro de operadores logísticos

![image](https://hackmd.io/_uploads/SkIXKaWmfg.png)

Campos requeridos: nombre, apellido, DPI/CUI, teléfono, correo, fotografía, zona de operación y género.

Después del registro el operador debe:
1. Verificar su correo (código de 6 dígitos)
2. Esperar aprobación del administrador
3. Al ser aceptado, recibe una contraseña temporal por correo que debe cambiar en el primer ingreso

---

### 1.3 Registro de empresas de transporte

![image](https://hackmd.io/_uploads/B1aNF6Wmze.png)

Campos requeridos: nombre de la empresa, teléfono, correo, NIT y número de licencia operativa.

El proceso de aprobación incluye una reunión virtual con el administrador antes de obtener acceso.

---

### 1.4 Inicio de sesión

![image](https://hackmd.io/_uploads/BkNUYaWQfe.png)

Cada tipo de usuario es redirigido automáticamente a su panel correspondiente al iniciar sesión.

> **Administradores:** tienen doble factor de autenticación (2FA). Después de la contraseña, deben ingresar un código de 6 dígitos enviado a su correo que vence en 2 minutos.

![image](https://hackmd.io/_uploads/r1AF9TWmMe.png)


---

## 2. Módulo de Cliente

### 2.1 Dashboard del cliente

![image](https://hackmd.io/_uploads/Bka_iabXfg.png)

El dashboard muestra:
- Servicios de envío disponibles
- Total de envíos realizados
- Próximo envío programado
- Servicios entregados
- Accesos rápidos a las funciones principales

---

### 2.2 Servicios de envío

**Catálogo**

![image](https://hackmd.io/_uploads/BygiopWQGg.png)

Buscar servicios por zona, operador, precio o capacidad. Filtros disponibles:
- Zona de cobertura
- Nombre del operador
- Precio mínimo y máximo
- Capacidad de carga (kg)
- Orden: alfabético, mejor calificación, precio, capacidad

**Detalle del servicio**

![image](https://hackmd.io/_uploads/SkcATpWmfe.png)`

Muestra fotos del vehículo/bodega, precio, zona de cobertura, calificación promedio y comentarios de clientes anteriores.

**Programar un envío**

![image](https://hackmd.io/_uploads/ryPxRTZXfl.png)

1. Hacer clic en **"Programar envío"**
2. Elegir fecha de inicio y fin (mínimo 24 horas de anticipación)
3. Ingresar dirección de origen y destino
4. Confirmar

> Si la fecha elegida está ocupada, el sistema lo indica y no permite continuar.

---

### 2.3 Servicios de transporte

**Catálogo**

![image](https://hackmd.io/_uploads/HyVGC6bmfx.png)

Buscar rutas por destino, fecha, empresa o tipo de vehículo. Filtros disponibles:
- Destino
- Fecha de salida
- Empresa proveedora
- Tipo de vehículo
- Precio mínimo y máximo
- Orden: próxima salida, precio, mejor calificación

**Detalle de la ruta**

![image](https://hackmd.io/_uploads/SJKVRaZXGe.png)


**Sugerencias automáticas**

`📸 CAPTURA: sección de sugerencias mostrando 3 operadores o 3 rutas recomendadas`

- Si el cliente eligió primero un **envío**, el sistema sugiere las 3 rutas de transporte mejor calificadas hacia el mismo destino.
- Si eligió primero un **transporte**, sugiere los 3 operadores de envío mejor calificados de esa zona.

---

### 2.4 Carrito de compras


El carrito es persistente: se mantiene guardado aunque el cliente cierre sesión.

![image](https://hackmd.io/_uploads/H1gDApZmMg.png)


Desde el carrito se puede:
- Eliminar un item individual
- Vaciar el carrito completo
- Proceder al pago

---

### 2.5 Métodos de pago

![image](https://hackmd.io/_uploads/HJiORTZ7Mg.png)


**Registrar tarjeta:**
1. Ingresar número, nombre del titular, fecha de vencimiento y CVV
2. El sistema valida el número automáticamente (algoritmo de Luhn)
3. Al guardar, se asigna un saldo inicial de **Q1,000** (simulado)

También existe un segundo método de pago alternativo (tipo wallet o transferencia).


---

### 2.6 Confirmar compra (Checkout)

![image](https://hackmd.io/_uploads/ryU-yCW7ze.png)


1. Desde el carrito, hacer clic en **"Proceder al pago"**
2. Seleccionar método de pago
3. Revisar el resumen de compra
4. Confirmar

> La reservación **solo se confirma** si el pago fue exitoso. El saldo se descuenta automáticamente.


---

### 2.7 Mis servicios

![image](https://hackmd.io/_uploads/BkO710-XMg.png)


Vista unificada de todos los servicios contratados con su estado: **Activo**, **En tránsito**, **Entregado** o **Cancelado**.

**Cancelar una reservación:**

Se puede cancelar hasta **24 horas antes** de la fecha programada. Si el tiempo ya pasó, el sistema bloquea la cancelación.

---

### 2.8 Calificaciones y reseñas


Una vez finalizado el servicio (estado **Entregado**), el cliente puede calificar al operador o empresa y dejar un comentario.

---

### 2.9 Reportes

![image](https://hackmd.io/_uploads/HkMn1Ab7zl.png)


El cliente puede reportar problemas como:
- Operador no realizó la recolección a tiempo
- Cobro no acordado
- Daño al paquete
- Retraso no justificado
- Cancelación sin aviso

---

### 2.10 Cupones

![image](https://hackmd.io/_uploads/B1s61CbmMe.png)


Los clientes reciben cupones por correo de operadores o empresas. Se pueden canjear al momento del pago para obtener descuentos.

---

### 2.11 Editar perfil

![image](https://hackmd.io/_uploads/S1tAyA-QMe.png)


El cliente puede actualizar su información de contacto y dirección. El correo no se puede cambiar directamente.

---

## 3. Módulo de Operador Logístico

### 3.1 Dashboard del operador

![image](https://hackmd.io/_uploads/r1BglAbXzl.png)


Vista general de los servicios registrados, calendario de envíos y accesos rápidos.

---

### 3.2 Gestión de servicios

**Crear servicio**

![image](https://hackmd.io/_uploads/BkfzeCWQMx.png)


Campos requeridos: nombre, zona de cobertura, capacidad de carga (kg), precio y mínimo **3 fotografías** del vehículo o bodega.

**Lista de servicios**

![image](https://hackmd.io/_uploads/BJmExRZQMl.png)


Desde aquí se puede:
- **Editar** la información del servicio
- **Suspender temporalmente** (se oculta de los clientes sin eliminarse)
- **Reactivar** un servicio suspendido
- **Eliminar** el servicio

---

### 3.3 Calendario de envíos

![image](https://hackmd.io/_uploads/H1ELlAZmze.png)

Muestra todas las fechas en que los clientes han programado envíos. Se puede ver en modo general (todos los servicios) o filtrado por servicio individual.

---

### 3.4 Calificaciones


El operador puede ver las calificaciones de sus clientes y responder cada comentario.

---

### 3.5 Reportes

![image](https://hackmd.io/_uploads/SkHqx0bXMl.png)

- **Crear reporte:** denunciar a un cliente por daño intencional, información falsa, etc. (con evidencia fotográfica o en video)
- **Reportes recibidos:** ver los reportes que clientes han hecho sobre los servicios del operador

---

### 3.6 Cupones

![image](https://hackmd.io/_uploads/rJT3lC-7Mg.png)

El operador puede crear cupones de descuento para temporadas o fechas especiales y enviarlos a clientes seleccionados.

---

### 3.7 Reportes PDF del operador

![image](https://hackmd.io/_uploads/rJd7WA-mMe.png)


Reportes disponibles para descargar:
1. Ganancias generales y por servicio (distribución 80% operador / 20% plataforma)
2. Historial de clientes que usaron sus servicios
3. Calificaciones y comentarios recibidos

---

### 3.8 Editar perfil

![image](https://hackmd.io/_uploads/rkfSZRZ7Gl.png)


El operador puede solicitar cambios en su información. Los cambios quedan pendientes hasta que el administrador los apruebe.

---

## 4. Módulo de Empresa de Transporte

### 4.1 Dashboard de la empresa

![image](https://hackmd.io/_uploads/SyfcbCZmzx.png)


Vista general de rutas registradas, flota disponible y accesos rápidos.

---

### 4.2 Gestión de flota

![image](https://hackmd.io/_uploads/B1f3Z0ZXfx.png)


La empresa puede registrar, editar y eliminar los vehículos de su flota. Cada vehículo tiene: placa, tipo y capacidad de carga en kg.

---

### 4.3 Gestión de rutas

![image](https://hackmd.io/_uploads/r1_C-RW7Ge.png)

**Crear ruta manualmente**


**Importar rutas por CSV**


Permite cargar múltiples rutas a la vez desde un archivo CSV con el formato requerido.

**Lista de rutas**


Desde aquí se puede:
- Editar una ruta (los cambios se reflejan inmediatamente al cliente)
- **Suspender** temporalmente por mantenimiento o condiciones climáticas
- **Cancelar** una ruta de emergencia (el sistema notifica automáticamente a todos los clientes con reservaciones activas)

---

### 4.4 Reportes

![image](https://hackmd.io/_uploads/rJblz0bXzg.png)


La empresa ve los reportes que los clientes han generado sobre sus servicios, pero no puede reportar directamente a los clientes.

---

### 4.5 Cupones

![image](https://hackmd.io/_uploads/rJjZz0-Xzg.png)

La empresa puede generar cupones de descuento por temporada y enviarlos a los correos de clientes seleccionados.

---

### 4.6 Reportes PDF de la empresa
![image](https://hackmd.io/_uploads/r1kVG0ZQzl.png)


Reportes disponibles:
1. Ganancias por servicio (distribución 90% empresa / 10% plataforma)
2. Historial de servicios contratados
3. Calificaciones y reseñas recibidas
4. Estado de las rutas

---

### 4.7 Editar perfil


Igual que el operador, los cambios de perfil requieren aprobación del administrador.

---

## 5. Módulo de Administrador

### 5.1 Dashboard del administrador

![image](https://hackmd.io/_uploads/BkQLfAWXze.png)


Vista general del estado del sistema: solicitudes pendientes, usuarios registrados por rol, reportes activos y accesos rápidos a todas las funciones.

---

### 5.2 Gestión de solicitudes de operadores

![image](https://hackmd.io/_uploads/rJg3G0bmzl.png)


1. Revisar la información del operador (foto, zona, DPI)
2. Hacer clic en **"Aceptar"** o **"Rechazar"**
3. El operador recibe una notificación por correo en ambos casos


Al aceptar, el sistema genera y envía automáticamente una contraseña temporal al operador.

---

### 5.3 Gestión de solicitudes de empresas

1. Revisar la información de la empresa
2. **Agendar reunión virtual** (fecha, hora y enlace de videollamada)
3. El sistema envía la invitación al correo de la empresa

4. Después de la reunión, aceptar o rechazar la solicitud
5. Al aceptar, la empresa recibe credenciales de acceso especiales

---

### 5.4 Gestión de usuarios

![image](https://hackmd.io/_uploads/Sydz7CbXfl.png)


El administrador puede ver todos los usuarios filtrados por rol (cliente, operador, empresa, administrador).

**Editar usuario:**

![image](https://hackmd.io/_uploads/H1BNmC-mMg.png)


**Vetar usuario:**

![image](https://hackmd.io/_uploads/H16SQC-XMg.png)

1. Hacer clic en **"Vetar"**
2. Escribir el motivo (obligatorio)
3. Confirmar

El usuario vetado recibe un correo con la razón y al intentar iniciar sesión verá un mensaje informándole que debe contactar al administrador.

---

### 5.5 Gestión de reportes

![image](https://hackmd.io/_uploads/H1nwQR-Qfl.png)

El administrador ve todos los reportes generados en el sistema y puede cambiar su estado:

| Estado | Significado |
|---|---|
| Enviado | Recibido, aún no revisado |
| En revisión | En proceso de análisis |
| Aceptado | Procede y se aplica sanción |
| Rechazado | Desestimado |

---

### 5.6 Solicitudes de cambio de perfil

![image](https://hackmd.io/_uploads/Hk_RQCb7Mx.png)

El administrador acepta o rechaza cada solicitud. El usuario recibe una notificación con la resolución.

---

### 5.7 Visualización de información
![image](https://hackmd.io/_uploads/rk0BVCb7Gl.png)


**Transporte por zona y empresa:**

**Envíos por operador y destino:**



---

### 5.8 Registro de nuevos administradores

![image](https://hackmd.io/_uploads/ry5uV0ZXfx.png)


Solo los administradores existentes pueden crear nuevas cuentas de administrador.

---

### 5.9 Reportes administrativos en PDF

![image](https://hackmd.io/_uploads/B1MnNR-7fe.png)


Reportes disponibles para descargar:

1. Logs de registros y vetos de usuarios
2. Gráfica de usuarios aceptados/rechazados por tipo
3. Gráfica de zonas con mayor volumen de envíos
4. Gráfica de servicios de transporte más utilizados
5. Gráfica de ingresos por tipo de servicio
6. Resumen de reportes emitidos y su estado
7. Historial de usuarios con mayor gasto
8. Historial de envíos realizados
9. Historial de servicios de transporte
10. Gráfica de destinos más frecuentes
11. Gráfica de uso de clientes: solo envíos, solo transporte o ambos

---

## 6. Mensajes del sistema

### 6.1 Mensajes de éxito 

Aparecen en verde después de completar una acción correctamente.

![image](https://hackmd.io/_uploads/B1Q1B0bQGl.png)

| Acción | Mensaje |
|---|---|
| Registro de cliente | "Registro creado exitosamente. Se envió un token de verificación al correo." |
| Verificación de correo | "Correo verificado correctamente." |
| Programar envío | "Envío programado correctamente." |
| Pago confirmado | "Compra confirmada. Tu reservación está activa." |
| Cancelar reservación | "Reservación cancelada correctamente." |
| Crear servicio | "Servicio creado exitosamente." |
| Aceptar operador | "Operador aceptado correctamente." |
| Aceptar empresa | "Empresa de transporte aceptada correctamente." |
| Cambiar contraseña | "Contraseña actualizada correctamente." |

---

### 6.2 Mensajes de error

Aparecen en rojo cuando algo no se puede completar.

![image](https://hackmd.io/_uploads/SkLrBAbXfe.png)

| Situación | Mensaje |
|---|---|
| Credenciales incorrectas | "Credenciales incorrectas." |
| Cuenta sin verificar | Redirección a pantalla de verificación |
| Cuenta vetada | "Tu cuenta está suspendida. Contacta al administrador." |
| Menos de 3 fotos en servicio | "Debes seleccionar mínimo 3 imágenes." |
| Cancelar con menos de 24h | "No se puede cancelar con menos de 24 horas de anticipación." |
| Ruta no disponible | "La ruta no está disponible." |
| Saldo insuficiente | Error al procesar el pago por saldo insuficiente |
| Código 2FA inválido | "Código inválido o expirado." |

---

### 6.3 Confirmaciones antes de acciones importantes 

![image](https://hackmd.io/_uploads/BJOqHC-XMl.png)


El sistema pide confirmación antes de:
- Vetar un usuario
- Cancelar una reservación
- Eliminar un servicio
- Suspender o cancelar una ruta
- Vaciar el carrito

---

*Manual de Usuario — TrackFlow-HUB | AyD1 Escuela de Vacaciones 2026 — USAC*