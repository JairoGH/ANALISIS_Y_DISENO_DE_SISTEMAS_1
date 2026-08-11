# Diagrama de Secuencias Global - Ciclo de Vida TrackFlow-HUB

## Introducción
El siguiente diagrama de secuencias de alto nivel ilustra el "Happy Path" o ciclo de vida transversal de la plataforma **TrackFlow-HUB**. Su objetivo es demostrar cómo interactúan todos los actores con la arquitectura del sistema y cómo se comunican los distintos módulos internos (aplicaciones de Django) para completar un proceso logístico de inicio a fin.

## Fases del Flujo Global

Para garantizar la claridad de la traza, el diagrama se divide en cuatro fases operativas consecutivas:

1. **Registro y Aprobación (`users`, `administrator`):** Demuestra el filtro de seguridad de la plataforma. Un operador o empresa se registra, pero su perfil permanece inactivo hasta que el Administrador evalúa los datos y aprueba el ingreso, momento en el que el sistema dispara la generación de contraseñas temporales.
2. **Oferta de Servicios (`operators`, `transport`):** Los actores logísticos preparan su infraestructura. Incluye la creación manual de servicios de envío y el procesamiento de carga masiva de archivos CSV para la publicación de rutas y flotas de transporte.
3. **Reserva y Pagos (`promotions`, `clients`, `payments`):** Es el núcleo transaccional. El cliente recibe notificaciones de cupones, añade servicios a su carrito persistente y procesa el pago, momento en el cual el backend ejecuta el **Algoritmo de Luhn** para validar la tarjeta antes de confirmar las reservaciones.
4. **Ejecución, Feedback y Moderación (`notifications`, `reports`):** Una vez entregado el servicio, se habilita la retroalimentación. El cliente califica el servicio y, en caso de incidencias, levanta un reporte con evidencias. El ciclo cierra cuando el Administrador modera dicho reporte, pudiendo aplicar sanciones o vetos directos a la base de datos de usuarios.

![Diagrama de Secuencias](./assets/DiagramadeSecuencias.png)