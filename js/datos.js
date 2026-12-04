/* ServiPOS · espejo local. La app lee de aqui; la red solo sincroniza. */
(function (g) {
  "use strict";
  var KEY = "servipos.db.v1";
  var uid = function (p) { return p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  var hoy = function (d) { var x = d ? new Date(d) : new Date(); return x.toISOString().slice(0, 10); };
  var addDias = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

  function base() {
    return {
      v: 1,
      org: "ORG-SERVIPOS",
      configurado: false,
      negocio: { nombre: "", sector: "belleza", telefono: "", direccion: "", ciudad: "", rnc: "", moneda: "RD$", itbisRate: 0.18, itbis: false, propina: false },
      modulos: null,
      terminos: {},
      campos: [],
      clientes: [], servicios: [], equipo: [], citas: [], ordenes: [], ventas: [], pagos: [], caja: [],
      cajaAbierta: null,
      settings: { pinReq: false, recordatorios: true, horaInicio: "08:00", horaFin: "18:00" },
      session: null,
      lastSync: 0
    };
  }

  function demo(sector) {
    var S = g.PPSectores, def = S.de(sector), d = base();
    d.configurado = true;
    d.negocio.sector = sector;
    d.negocio.nombre = def.nombre;
    d.modulos = S.modulos(sector);
    d.campos = def.campos.slice();

    d.servicios = def.servicios.map(function (s) {
      return { sid: uid("S"), nombre: s[0], categoria: s[1], precio: s[2], duracion: s[3], itbis: d.negocio.itbis, activo: true };
    });

    var nombres = ["Ana Perez", "Luis Martinez", "Carmen Diaz", "Jose Rodriguez", "Maria Santos", "Pedro Jimenez", "Rosa Fernandez", "Juan Castillo"];
    d.equipo = [
      { eid: uid("E"), nombre: "Sofia Ramirez", rol: def.terminos.profesional, comision: 20, activo: true, color: "#2F55D4" },
      { eid: uid("E"), nombre: "Carlos Nunez", rol: def.terminos.profesional, comision: 15, activo: true, color: "#12A594" },
      { eid: uid("E"), nombre: "Yamilet Ortiz", rol: def.terminos.profesional, comision: 18, activo: true, color: "#8B5CF6" }
    ];
    d.clientes = nombres.slice(0, 6).map(function (n, i) {
      return { cid: uid("C"), nombre: n, telefono: "809" + (200 + i) + "00" + (10 + i), email: "", notas: "", etiquetas: [], creado: addDias(-30 + i * 3) };
    });

    /* citas de hoy y de los proximos dias */
    var horas = ["09:00", "10:00", "11:30", "14:00", "15:30", "16:30"];
    d.clientes.slice(0, 4).forEach(function (c, i) {
      d.citas.push({
        aid: uid("A"), cliente_id: c.cid, servicio_id: d.servicios[i % d.servicios.length].sid,
        equipo_id: d.equipo[i % d.equipo.length].eid, fecha: hoy(), hora: horas[i],
        duracion: d.servicios[i % d.servicios.length].duracion,
        estado: i === 0 ? "completada" : (i === 1 ? "en_curso" : "confirmada"), notas: ""
      });
    });
    d.clientes.slice(2, 5).forEach(function (c, i) {
      d.citas.push({
        aid: uid("A"), cliente_id: c.cid, servicio_id: d.servicios[(i + 1) % d.servicios.length].sid,
        equipo_id: d.equipo[i % d.equipo.length].eid, fecha: addDias(1), hora: horas[i],
        duracion: 60, estado: "pendiente", notas: ""
      });
    });

    /* ventas de los ultimos dias */
    for (var k = 0; k < 14; k++) {
      var cl = d.clientes[k % d.clientes.length], sv = d.servicios[k % d.servicios.length];
      var precioBase = sv.precio, itb = d.negocio.itbis ? precioBase * d.negocio.itbisRate : 0;
      d.ventas.push({
        vid: uid("V"), fecha: addDias(-(13 - k)) + "T15:20:00.000Z", cliente_id: cl.cid, cliente: cl.nombre,
        lineas: [{ sid: sv.sid, nombre: sv.nombre, precio: precioBase, cant: 1, equipo_id: d.equipo[k % 3].eid }],
        subtotal: precioBase, itbis: itb, total: precioBase + itb, metodo: k % 3 === 0 ? "efectivo" : (k % 3 === 1 ? "tarjeta" : "transferencia"),
        estado: "pagada", cajero: "Caja"
      });
    }
    d.cajaAbierta = { id: uid("CJ"), apertura: new Date().toISOString(), monto: 5000, cajero: "Caja" };
    return d;
  }

  var db = null;
  function load() {
    if (db) return db;
    try { db = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { db = null; }
    if (!db || !db.v) db = base();
    return db;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(load())); } catch (e) {}
    if (g.PPSync && g.PPSync.cola) { try { g.PPSync.cola(); } catch (e) {} }
  }
  function reset(sector) {
    db = sector ? demo(sector) : base();
    save();
    return db;
  }
  function money(n) {
    var v = Number(n) || 0;
    return (load().negocio.moneda || "RD$") + " " + v.toLocaleString("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function money0(n) {
    var v = Number(n) || 0;
    return (load().negocio.moneda || "RD$") + " " + v.toLocaleString("es-DO", { maximumFractionDigits: 0 });
  }
  function num(n) { return (Number(n) || 0).toLocaleString("es-DO", { maximumFractionDigits: 2 }); }

  g.PPDB = { load: load, save: save, reset: reset, base: base, demo: demo, uid: uid, hoy: hoy, addDias: addDias,
    money: money, money0: money0, num: num, KEY: KEY };
})(window);
