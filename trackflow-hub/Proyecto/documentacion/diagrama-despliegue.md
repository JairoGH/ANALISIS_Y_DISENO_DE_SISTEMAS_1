# Diagrama de Despliegue
![](assets\despliegue.png)
---
Describe la topología de red y la virtualización del sistema mediante Docker. El entorno está formado por docker-compose, dividiendo la solución en tres contenedores asilados: trackflow_frontend (expuesto en el puerto 3000), trackflow_backend (expuesto en el puerto 8000) y trackflow_db (puerto 1433). Se destaca la inclusión de un volumen de datos administrado por Docker para garantizar la persistencia de SQL Server, evitando la pérdida de información de la base de datos al detener los contenedores.