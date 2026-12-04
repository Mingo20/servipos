/* ServiPOS · catálogo de actividades. Cada sector define que modulos se encienden,
   como se llaman las cosas y que campos propios aparecen. */
(function (g) {
  "use strict";

  var BASE_MODULOS = { citas: 0, ordenes: 0, contratos: 0, visitas: 0, proyectos: 0, recurrencias: 0 };

  var SECTORES = {
    taller: {
      nombre: "Taller mecanico",
      icono: "wrench",
      resumen: "Ordenes de reparacion, vehiculos y repuestos.",
      modulos: { ordenes: 1, visitas: 1 },
      terminos: { servicio: "Servicio", cliente: "Cliente", profesional: "Tecnico", cita: "Orden" },
      campos: [
        { id: "vehiculo", label: "Vehiculo", tipo: "texto", requerido: true, ejemplo: "Toyota Corolla 2019" },
        { id: "placa", label: "Placa", tipo: "texto", ejemplo: "A123456" },
        { id: "kilometraje", label: "Kilometraje", tipo: "numero", ejemplo: "84500" }
      ],
      servicios: [
        ["Cambio de aceite y filtro", "Mantenimiento", 2500, 45],
        ["Alineacion y balanceo", "Mantenimiento", 1800, 40],
        ["Cambio de pastillas de freno", "Frenos", 4200, 90],
        ["Diagnostico por escaner", "Diagnostico", 1500, 30],
        ["Cambio de bateria", "Electricidad", 6500, 25],
        ["Reparacion de aire acondicionado", "Aire", 5500, 120]
      ]
    },
    belleza: {
      nombre: "Salon de belleza",
      icono: "sparkle",
      resumen: "Citas, tratamientos y profesionales.",
      modulos: { citas: 1, recurrencias: 1 },
      terminos: { servicio: "Servicio", cliente: "Cliente", profesional: "Estilista", cita: "Cita" },
      campos: [{ id: "preferencias", label: "Preferencias", tipo: "texto", ejemplo: "Sin amoniaco" }],
      servicios: [
        ["Corte y peinado", "Cabello", 1200, 45],
        ["Tinte completo", "Color", 3500, 120],
        ["Manicure y pedicure", "Unas", 1500, 60],
        ["Tratamiento capilar", "Cabello", 2200, 60],
        ["Maquillaje profesional", "Maquillaje", 3000, 60],
        ["Depilacion con cera", "Estetica", 900, 30]
      ]
    },
    tecnico: {
      nombre: "Servicios tecnicos",
      icono: "bolt",
      resumen: "Visitas, diagnosticos y ordenes de trabajo.",
      modulos: { visitas: 1, ordenes: 1 },
      terminos: { servicio: "Servicio", cliente: "Cliente", profesional: "Tecnico", cita: "Visita" },
      campos: [
        { id: "equipo", label: "Equipo", tipo: "texto", requerido: true, ejemplo: "Inversor 3kVA" },
        { id: "serie", label: "Serie", tipo: "texto", ejemplo: "SN-99231" },
        { id: "direccion_servicio", label: "Direccion del servicio", tipo: "texto", ejemplo: "Calle 5 #12" }
      ],
      servicios: [
        ["Visita de diagnostico", "Diagnostico", 1200, 45],
        ["Instalacion de inversor", "Instalacion", 8500, 180],
        ["Mantenimiento preventivo", "Mantenimiento", 3000, 90],
        ["Reparacion de nevera", "Reparacion", 4500, 120],
        ["Configuracion de red", "Soporte", 2500, 60]
      ]
    },
    limpieza: {
      nombre: "Limpieza",
      icono: "spray",
      resumen: "Contratos, servicios recurrentes y personal.",
      modulos: { contratos: 1, recurrencias: 1 },
      terminos: { servicio: "Servicio", cliente: "Cliente", profesional: "Colaborador", cita: "Servicio" },
      campos: [{ id: "metros", label: "Metros cuadrados", tipo: "numero", ejemplo: "120" }],
      servicios: [
        ["Limpieza profunda residencial", "Hogar", 4500, 240],
        ["Limpieza de oficina (mensual)", "Oficina", 12000, 480],
        ["Limpieza de alfombras", "Especializado", 3500, 120],
        ["Desinfeccion de areas", "Especializado", 2800, 90]
      ]
    },
    profesional: {
      nombre: "Servicios profesionales",
      icono: "briefcase",
      resumen: "Reservas, tarifas y proyectos.",
      modulos: { citas: 1, proyectos: 1 },
      terminos: { servicio: "Servicio", cliente: "Cliente", profesional: "Profesional", cita: "Reserva" },
      campos: [{ id: "expediente", label: "Expediente", tipo: "texto", ejemplo: "EXP-2026-14" }],
      servicios: [
        ["Consulta inicial", "Consultoria", 2500, 60],
        ["Asesoria legal", "Legal", 5000, 60],
        ["Contabilidad mensual", "Contabilidad", 9000, 240],
        ["Preparacion de declaracion", "Impuestos", 6500, 120]
      ]
    },
    consultoria: {
      nombre: "Consultoria",
      icono: "chart",
      resumen: "Clientes, sesiones y seguimiento.",
      modulos: { proyectos: 1, citas: 1 },
      terminos: { servicio: "Servicio", cliente: "Cliente", profesional: "Consultor", cita: "Sesion" },
      campos: [{ id: "proyecto", label: "Proyecto", tipo: "texto", ejemplo: "Plan de expansion" }],
      servicios: [
        ["Diagnostico organizacional", "Estrategia", 15000, 240],
        ["Sesion de seguimiento", "Estrategia", 4500, 90],
        ["Taller de equipo", "Formacion", 22000, 480],
        ["Plan de marketing", "Marketing", 18000, 300]
      ]
    },
    otro: {
      nombre: "Otro servicio",
      icono: "grid",
      resumen: "Configura tu propio servicio desde cero.",
      modulos: { citas: 1 },
      terminos: { servicio: "Servicio", cliente: "Cliente", profesional: "Profesional", cita: "Cita" },
      campos: [],
      servicios: [
        ["Servicio basico", "General", 1000, 60],
        ["Servicio completo", "General", 2500, 120]
      ]
    }
  };

  function lista() {
    return Object.keys(SECTORES).map(function (k) {
      var s = SECTORES[k];
      return { id: k, nombre: s.nombre, resumen: s.resumen, icono: s.icono };
    });
  }
  function de(id) { return SECTORES[id] || SECTORES.otro; }
  function modulos(id) {
    var m = Object.assign({}, BASE_MODULOS), s = de(id);
    Object.keys(s.modulos || {}).forEach(function (k) { m[k] = s.modulos[k]; });
    return m;
  }
  function sectorDe(cfg) { return (cfg && cfg.negocio && cfg.negocio.sector) || (cfg && cfg.sector) || "otro"; }
  function termino(cfg, clave) {
    var t = (de(sectorDe(cfg)).terminos || {})[clave];
    if (cfg.terminos && cfg.terminos[clave]) return cfg.terminos[clave];
    return t || clave;
  }

  g.PPSectores = { SECTORES: SECTORES, lista: lista, de: de, modulos: modulos, termino: termino, sectorDe: sectorDe, BASE_MODULOS: BASE_MODULOS };
})(window);
