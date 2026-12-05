# Mapa de la demo

## Archivos

| Archivo | Responsabilidad |
|---|---|
| `index.html` | Estructura de las vistas del panel, formularios y navegación. |
| `styles.css` | Colores, distribución, tablas, formularios, estados responsive y ventanas modales. |
| `app.js` | Datos ficticios, renderizado, búsqueda, filtros, altas, edición, historial y exportación CSV. |
| `README.md` | Resumen, alcance y funciones de la demo. |
| `INSTALL.md` | Requisitos e instrucciones para abrirla. |
| `MAPA.md` | Este mapa de archivos y flujo. |

## Flujo

```text
index.html
  ├── carga styles.css
  └── carga app.js
        ├── lee localStorage (o crea la muestra inicial)
        ├── dibuja Resumen, Reportes y Usuarios
        ├── guarda cambios de formularios e historial
        └── exporta reportes a CSV
```

## Vistas

- **Resumen:** conteos y actividad reciente.
- **Reportes:** búsqueda, filtros y edición de estado, prioridad, datos y nota de seguimiento.
- **Usuarios:** registro, búsqueda, edición y activación/desactivación de fichas.
- **Configuración:** exportar reportes o restaurar los datos ficticios.

## Alcance técnico

Es un prototipo frontend: `localStorage` sustituye temporalmente a una base de datos, y el usuario visible “Administrador Demo” es solo una etiqueta de muestra. Para producción harían falta autenticación del lado del servidor, MySQL, permisos, validación backend y protección de datos.
