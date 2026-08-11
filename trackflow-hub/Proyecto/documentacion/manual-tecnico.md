# Manual Técnico - TrackFlow-HUB

**Curso:** Análisis y Diseño de Sistemas 1  
**Proyecto:** TrackFlow-HUB - Sistema de Gestión de Envíos y Logística  
**Grupo:** 10  
**Versión:** 3.0.0 (Entregable Final)

### Integrantes:
* Mariana Abigail Mejía Garcia – 202300370
* Andy Asael Sánchez Jiménez – 201904024
* Jairo Adelso Gomez Hernandez – 201902672
* Angel Jose Miguel Dávila Aspuac – 202200338
* Edwin Alexander Jax López-202200228
---

## 1. Introducción
El presente Manual Técnico está dirigido al equipo de desarrollo, administradores de sistemas y personal de TI encargado del mantenimiento y despliegue de **TrackFlow-HUB**. Este documento detalla la arquitectura del sistema, las tecnologías empleadas, los procesos de instalación, configuración de contenedores, consumo de endpoints y reglas de negocio críticas como algoritmos de validación y políticas de pago.

---

## 2. Arquitectura del Sistema
El sistema está diseñado bajo una arquitectura **Cliente-Servidor** utilizando el patrón de API REST. La solución se divide en tres capas principales que se ejecutan en contenedores independientes para garantizar el aislamiento y la escalabilidad:

1. **Frontend (Cliente):** Aplicación Single Page Application (SPA) desarrollada en React que consume la API REST.
2. **Backend (Servidor API):** Aplicación en Django encargada de la lógica de negocio, reglas de seguridad, roles, validaciones y comunicación con la base de datos.
3. **Base de Datos:** Motor de base de datos relacional (SQL Server) dedicado a la persistencia de la información de usuarios, envíos, reportes y configuraciones.

![](assets\despliegue.png)


---

## 3. Tecnologías Utilizadas

El desarrollo del sistema hace uso de las siguientes tecnologías y herramientas:

### Frontend
* **React & Vite:** Framework y empaquetador principal para la construcción de interfaces de usuario.
* **Tailwind CSS (v4):** Framework de estilos utilitarios para el diseño visual.
* **Node.js (20-alpine):** Entorno de ejecución para la construcción del proyecto frontend.

### Backend
* **Python:** Lenguaje de programación principal.
* **Django & Django REST Framework:** Frameworks para la construcción de la API RESTful.
* **JWT (JSON Web Tokens):** Estándar utilizado para la autenticación y autorización segura de usuarios.

### Base de Datos
* **Microsoft SQL Server 2022:** Motor de base de datos relacional para el almacenamiento estructurado (`mcr.microsoft.com/mssql/server:2022-latest`).

### Infraestructura y Herramientas
* **Docker & Docker Compose:** Herramientas para la creación, despliegue y orquestación de contenedores locales.
* **GitHub Actions:** Pipeline de CI/CD para automatizar build, lint y unit tests.
* **Playwright:** Framework para pruebas automatizadas End-to-End (E2E).

---

## 4. Instalación y Ejecución Local

El entorno de desarrollo está completamente dockerizado. Para ejecutar el proyecto en una máquina local, siga estos pasos:

### 4.1 Requisitos Previos
* Docker y Docker Desktop instalados en el sistema.
* Git para el control de versiones.
* Puertos locales libres: `8000` (Backend), `3000` (Frontend) y el puerto designado para SQL Server (usualmente `1433`)[cite: 6].

### 4.2 Variables de Entorno
Antes de levantar los contenedores, asegúrese de crear o configurar los archivos `.env`[cite: 6]. A continuación, un ejemplo de las variables requeridas en el archivo `.env` del backend:

```env
# Ejemplo de backend/.env
DB_PASSWORD=SuPasswordSeguro123!
DB_PORT=1433
SECRET_KEY=tu_secret_key_de_django
DEBUG=True
EMAIL_HOST_USER=tu_correo@gmail.com
EMAIL_HOST_PASSWORD=tu_password_de_aplicacion
```
### 4.3 Ejecución mediante Docker Compose
El proyecto utiliza un archivo `docker-compose.yml` que orquesta los tres servicios (`db`, `backend` y `frontend`).

1. Abra una terminal en la raíz del repositorio `TrackFlow-HUB`.
2. Ejecute el siguiente comando para construir y levantar los contenedores:
   ```bash
   docker-compose up --build
   ```
3. El script de inicialización (`entrypoint`) de SQL Server levantará la base de datos automáticamente y el backend ejecutará las migraciones (`makemigrations` y `migrate`).
4. Acceda al sistema desde su navegador:
   * **Frontend:** `http://localhost:3000`
   * **Backend API:** `http://localhost:8000`

![](assets\contenedores.png)
---

## 5. Endpoints Principales

A continuación se listan los endpoints principales de la API, organizados por módulo:

### Autenticación y Usuarios
* `POST /usuarios/login/`: Inicia sesión validando credenciales y estado del usuario.
* `POST /usuarios/login/2fa/`: Segundo factor de autenticación para administradores.
* `POST /usuarios/registro/`: Registro general de nuevos perfiles.

### Módulo de Operadores
* `POST /api/operadores/servicios/`: Crea un nuevo servicio de envío.
* `PUT /api/operadores/servicios/{id}/`: Edita un servicio existente.
* `PATCH /api/operadores/servicios/{id}/suspender/`: Suspende un servicio temporalmente.
* `POST /api/operadores/reportes/`: Crea un reporte contra un cliente (permite archivos adjuntos).

### Módulo de Empresas de Transporte
* `POST /api/empresas/flota/`: Registra un nuevo vehículo en la flota.
* `POST /api/empresas/rutas/importar-csv/`: Carga masiva de rutas mediante archivo CSV.
* `PATCH /api/empresas/rutas/{id}/cancelar/`: Cancela una ruta operativa por motivos de emergencia.

### Promociones y Notificaciones
* `POST /api/promociones/cupones/`: Crea un nuevo cupón de descuento.
* `GET /api/notificaciones/`: Obtiene la lista de notificaciones del usuario autenticado.

---

## 6. Algoritmo de Luhn (Validación de Tarjetas)

Para el módulo de pagos de TrackFlow-HUB, la validación primaria de las tarjetas de crédito y débito se realiza implementando el Algoritmo de Luhn (también conocido como algoritmo de módulo 10). Este mecanismo previene errores de digitación de los clientes antes de enviar la transacción a una pasarela de pagos real.

### Lógica de implementación:
1. Se toma el número de la tarjeta (Primary Account Number - PAN) introducido por el usuario y se invierte el orden de los dígitos.
2. Se recorren los dígitos de izquierda a derecha (comenzando por el primero invertido).
3. A los dígitos en posiciones impares (1, 3, 5...) se les multiplica por 2.
4. Si el resultado de esa multiplicación es igual o mayor a 10, se suman los dígitos del resultado (ej. 12 -> 1 + 2 = 3). Alternativamente, se le resta 9 al resultado.
5. Se suman todos los dígitos obtenidos en el paso anterior junto con los dígitos en posiciones pares (que no fueron multiplicados).
6. Si el total de la suma es múltiplo de 10 (`suma % 10 == 0`), el número de la tarjeta es válido. De lo contrario, se rechaza la operación inmediatamente indicando al usuario que revise el número introducido.

![](assets\componentes.png)

---

## 7. Reglas de Pagos, Cancelaciones y Reembolsos

Para garantizar la viabilidad comercial y la protección operativa tanto de la plataforma (TrackFlow-HUB), los Operadores y las Empresas de Transporte, se aplican las siguientes reglas de negocio procesadas automáticamente por el Backend:

### 7.1 Distribución de Ganancias
Al efectuarse el cobro por la contratación de un servicio:
* **Servicios de Operador Logístico:** El operador recibe el 80% del pago, y TrackFlow-HUB retiene un 20% como comisión por el uso de la plataforma.
* **Servicios de Empresa de Transporte:** La empresa retiene el 90% y TrackFlow-HUB el 10%.
* El cálculo se genera al momento en que el servicio o ruta pasa a estado Completado.

### 7.2 Reglas de Cancelación
* **Por parte del Cliente:**
  * Debe realizarse con al menos 24 horas de anticipación a la fecha y hora programada del envío para no incurrir en penalizaciones.
* **Por parte del Operador / Empresa:**
  * Si cancelan un servicio o ruta (Ej. Cancelación por emergencia), el sistema notifica automáticamente a los clientes afectados y suspende temporalmente la oferta logística hasta una nueva reactivación.

### 7.3 Reglas de Reembolso
* **Reembolso Total (100%):** Se emite de forma automática si la cancelación por parte del cliente se da en el período de gracia (antes de 24 horas del servicio) o si el Operador/Empresa cancelan la ruta por fuerza mayor.
* **Reembolso Parcial / Sin Reembolso:** Si el cliente cancela fuera del período de gracia (menos de 24 horas antes), la plataforma puede retener un porcentaje por gastos administrativos y lucro cesante, derivando la fracción correspondiente al operador reservado.
* Todo reembolso será procesado a la misma tarjeta validada, registrando una notificación (`/api/notificaciones/`) de confirmación para el cliente.

