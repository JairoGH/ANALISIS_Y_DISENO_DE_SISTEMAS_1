# Diagrama Entidad-Relación

## Descripción general

El presente diagrama representa la estructura inicial de la base de datos del sistema **TrackFlow-HUB**, enfocada principalmente en la gestión de usuarios, autenticación, roles, permisos y perfiles específicos.

Este modelo permite visualizar cómo se relacionan las tablas principales utilizadas para registrar usuarios, controlar accesos y administrar los diferentes tipos de perfiles dentro de la plataforma.

## Objetivo

El objetivo del Diagrama Entidad-Relación es mostrar la organización de los datos y las relaciones existentes entre las entidades principales del sistema, sirviendo como base para la implementación de la base de datos relacional.

## Entidades principales

El modelo se centra en la tabla **users_customuser**, la cual almacena la información general de los usuarios, como correo, nombre, teléfono, rol, estado de cuenta, verificación de correo y control de acceso.

A partir de esta tabla se relacionan los perfiles específicos:

* **clients_perfilcliente:** almacena información propia de los clientes.
* **operators_perfiloperador:** almacena datos de operadores logísticos.
* **transport_perfilempresatransporte:** almacena información de empresas de transporte.
* **users_tokenverificacion:** gestiona tokens para verificación de usuarios.
* **auth_group** y **auth_permission:** controlan grupos y permisos del sistema.
* **django_admin_log:** registra acciones realizadas desde el panel administrativo.

## Relaciones principales

La entidad **users_customuser** se relaciona con los perfiles de cliente, operador logístico y empresa de transporte mediante llaves foráneas. Esto permite separar la información general del usuario de los datos específicos de cada tipo de cuenta.

También se incluyen relaciones con grupos, permisos y tokens de verificación, lo que permite implementar control de acceso, seguridad y validación de cuentas.

![Diagrama E-R](./assets/MODELOFINAL.jpeg)
## Importancia del modelo

Este diagrama es importante porque permite comprender la estructura interna de la base de datos, mantener organizada la información y evitar duplicidad de datos.

Además, facilita el desarrollo del backend al definir claramente cómo se conectan las tablas y qué datos pertenecen a cada entidad.

## Conclusión

El Diagrama Entidad-Relación de TrackFlow-HUB representa la base de datos inicial del sistema, enfocada en usuarios, perfiles, autenticación y permisos.

Este modelo proporciona una estructura ordenada, escalable y adecuada para la primera fase del proyecto.

