# ServiPOS

Una plataforma. Múltiples sectores. Una experiencia adaptativa.

ServiPOS es la versión de PediPOS para la venta y gestión de **servicios**. El mismo motor
rápido, simple y offline-first, adaptado a negocios que agendan, atienden y cobran servicios.

## Arquitectura (opción C)

1. **Núcleo universal**: clientes, servicios, ventas, pagos, caja, equipo, reportes y configuración.
2. **Módulos especializados**: citas, órdenes de trabajo, contratos, visitas técnicas, proyectos y recurrencias.
3. **Configuración inteligente**: al registrarse el negocio elige su actividad; ServiPOS activa
   módulos, campos y terminología. Después puede encender o apagar cualquier módulo.

## Sectores incluidos

| Sector | Módulos | Terminología |
|---|---|---|
| Taller mecánico | órdenes, visitas | Técnico / Orden |
| Salón de belleza | citas, recurrencias | Estilista / Cita |
| Servicios técnicos | visitas, órdenes | Técnico / Visita |
| Limpieza | contratos, recurrencias | Colaborador / Servicio |
| Servicios profesionales | citas, proyectos | Profesional / Reserva |
| Consultoría | proyectos, citas | Consultor / Sesión |

## Pantallas

Panel, Agenda, Clientes (con ficha, historial y abonos), Servicios, Órdenes (si el módulo está activo),
Equipo, Caja (apertura, movimientos, cierre), Reportes y Configuración.

Navegación: barra lateral en PC, menú lateral derecho en el teléfono y dock inferior de 5 iconos.

## Tecnología

HTML, CSS y JavaScript sin dependencias, PWA con service worker, almacenamiento local.
Publicado en GitHub Pages.
