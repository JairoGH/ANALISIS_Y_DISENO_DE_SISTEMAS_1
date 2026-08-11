# Diagrama de Clases - Arquitectura de Base de Datos TrackFlow-HUB

## Introducción
El presente diagrama de clases modela la estructura de datos relacional y orientada a objetos del backend de **TrackFlow-HUB**[cite: 5]. La plataforma utiliza el ORM (Object-Relational Mapping) de Django para mapear las clases del sistema hacia las tablas de la base de datos, garantizando la integridad referencial y el aislamiento de dominios[cite: 5].

## Arquitectura por Módulos (Apps)

El sistema ha sido diseñado bajo un enfoque modular, dividiendo las responsabilidades en paquetes cohesivos.

### 1. Módulo Core de Usuarios (`users`)
* **`CustomUser`**: Es la entidad central del sistema. Extiende el modelo base de autenticación para soportar inicio de sesión mediante correo electrónico y gestión de roles (`CLIENTE`, `OPERADOR`, `EMPRESA`, `ADMIN`). Controla estados críticos como vetos, activaciones y correos verificados.
* **`TokenVerificacion`**: Gestiona el ciclo de vida de los tokens de seguridad (correos, contraseñas temporales y 2FA del administrador), aplicando políticas de expiración estrictas.

### 2. Perfiles y Dominios Específicos
Mediante relaciones `OneToOne` con `CustomUser`, el sistema aísla los datos específicos de cada actor.
* **`PerfilCliente` (`clients`)**: Almacena preferencias como direcciones predeterminadas.
* **`PerfilOperador` (`operators`)**: Almacena credenciales de operaciones logísticas, DPI, zonas de operación y el estado de revisión por parte del administrador.
* **`PerfilEmpresaTransporte` (`transport`)**: Gestiona datos empresariales (NIT, licencias operativas) e información de reuniones virtuales agendadas.

### 3. Logística de Envíos (`operators`)
* **`ServicioEnvio`**: Define los catálogos de servicios ofertados por los operadores, especificando zona de cobertura, capacidad y precios.
* **`ReservacionEnvio`**: Entidad transaccional que vincula a un cliente con un servicio específico, controlando el rango de fechas sin traslapes y el ciclo de vida logístico (Pendiente, En tránsito, Entregado).

### 4. Gestión de Transporte (`transport`)
* **`Flota`**: Inventario de vehículos (paneles, camiones) bajo el control de una empresa, validados por restricciones de placa única.
* **`Ruta`**: Define los trayectos geográficos programados en el tiempo. Las rutas agrupan las entidades de `ReservacionTransporte` de los clientes.

### 5. Finanzas y Pagos (`payments`)
* **`MetodoPago`**: Modela el simulador bancario del sistema (Tarjetas, Wallets), resguardando los saldos iniciales y aplicando máscaras de seguridad a los números.
* **`Pago`**: Registra la trazabilidad financiera de cada `Reservacion` mediante transacciones de tipo Checkout y Reembolso.

### 6. Transversales (`promotions` & `notifications`)
* **`Cupon`**: Soporta la estrategia de fidelización, almacenando códigos únicos, rangos de vigencia y vinculación polimórfica al operador o empresa emisora.
* **`Notification`**: Entidad encargada de persistir el historial de alertas internas (aprobaciones, reportes, vetos) para la bandeja de entrada de cada usuario.

![Diagrama Clases](./assets/DiagramadeClase.png)