# Community Safe — Demo web administrativa

Demo navegable del panel de administración de Community Safe. Está hecha con HTML, CSS y JavaScript sin dependencias ni servidor de base de datos.

## Funciones de demostración

- Resumen de reportes totales y conteos por estado.
- Búsqueda y filtros por texto, estado y prioridad.
- Registro y edición de reportes.
- Estados: En espera, En proceso y Atendido.
- Prioridades: Baja, Media y Alta.
- Historial de cada reporte.
- Registro, edición, búsqueda y activación/desactivación de usuarios.
- Exportación CSV y restauración de los datos ficticios.

Los datos se guardan en `localStorage` del navegador donde se abre la demo. No hay conexión real a MySQL, cuentas de usuario ni servicio externo. Usa solo información ficticia.

## Abrir

Para instrucciones detalladas, consulta [INSTALL.md](INSTALL.md). En XAMPP, coloca esta carpeta dentro de `C:\xampp\htdocs\` e ingresa a `http://localhost/Community_Safe_Demo_Web/`.
