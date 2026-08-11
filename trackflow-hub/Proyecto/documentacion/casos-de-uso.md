# Diagrama de Casos de Uso

## Actores

# Diagrama de Casos de Uso - TrackFlow-HUB

## Introducción
El siguiente diagrama de casos de uso describe las interacciones principales entre los diferentes actores del sistema **TrackFlow-HUB** y las funcionalidades que la plataforma les expone[cite: 7]. Este modelo arquitectónico define los límites del sistema y garantiza que se cumplan las reglas de negocio establecidas en los requerimientos[cite: 7].

## Actores del Sistema
El ecosistema logístico está compuesto por cuatro actores principales, cada uno con un nivel de acceso y responsabilidades delimitadas[cite: 7]:

1. **Cliente:** Usuario final de la plataforma encargado de contratar los servicios[cite: 7].
2. **Operador Logístico:** Usuario proveedor encargado de publicar servicios de envío mediante cobertura por zonas y capacidades de carga[cite: 7].
3. **Empresa de Transporte:** Entidad jurídica encargada de administrar una flota vehicular y programar rutas de transporte de punto a punto[cite: 7].
4. **Administrador:** Personal interno encargado de la moderación, seguridad y auditoría de la plataforma[cite: 7].

## Descripción de los Casos de Uso por Actor

### 1. Cliente
Es el motor económico del sistema. Sus interacciones principales incluyen:
* **Reservar Envío y/o Transporte:** Permite buscar, filtrar y programar servicios a través de un carrito de compras unificado.
* **Gestionar Métodos de Pago:** Integración de un simulador de tarjetas (validado mediante algoritmo de Luhn) y métodos alternativos (Wallet/Transferencias).
* **Feedback y Soporte:** Capacidad para dejar calificaciones sobre servicios finalizados y generar reportes adjuntando evidencia multimedia ante problemas (retrasos, daños).
* **Promociones:** Canje de cupones de descuento generados por los operadores o empresas.

### 2. Operador Logístico
Se enfoca en la gestión de logística local:
* **Gestionar Servicios de Envío:** Flujo CRUD para publicar servicios y aplicar suspensiones temporales.
* **Calendario de Reservas:** Visualización gráfica de las fechas en las que los clientes han programado envíos.
* **Gestión de Calidad:** Herramientas para reportar clientes por malas prácticas y descargar reportes PDF de sus ganancias (donde retienen el 80%).

### 3. Empresa de Transporte
Se encarga del flujo logístico a gran escala:
* **Gestión de Flota Vehicular:** Registro del parque automotor definiendo tipo de vehículo, placa y capacidad.
* **Publicación de Rutas:** Permite registrar rutas de forma individual o mediante procesos de **Carga Masiva (Archivos CSV)**, además de cancelarlas con notificación automática a los clientes.
* **Gestión Financiera:** Descarga de métricas en formato PDF con la retención del 90% de las ganancias.

### 4. Administrador
Garantiza el correcto funcionamiento de toda la red:
* **Aprobar/Rechazar Usuarios:** Moderación del ingreso de operadores logísticos y validación de empresas de transporte (vía reuniones programadas).
* **Moderar Reportes y Perfiles:** Resolución de conflictos (con capacidad de aplicar suspensiones temporales o vetos definitivos) y aprobación de actualizaciones de información.
* **Inteligencia de Negocios:** Acceso a estadísticas globales, ingresos de plataforma (10% transporte, 20% envíos) y bitácoras de seguridad.

![Diagrama Casos de Uso](./assets/diagramacasosdeuso.jpg)