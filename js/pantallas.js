/* ServiPOS · pantallas */
(function (g) {
  "use strict";
  var U = g.PPUI, $ = U.$, DB = g.PPDB, S = g.PPSectores;
  var P = {};

  function db() { return DB.load(); }
  function T(k) { return g.PPServiPOS.term(k); }
  function M(k) { return g.PPServiPOS.mod(k); }
  function nombreCliente(id) { var c = db().clientes.find(function (x) { return x.cid === id; }); return c ? c.nombre : "Sin cliente"; }
  function nombreServicio(id) { var s = db().servicios.find(function (x) { return x.sid === id; }); return s ? s.nombre : "Servicio"; }
  function nombreEquipo(id) { var e = db().equipo.find(function (x) { return x.eid === id; }); return e ? e.nombre : ""; }
  function fechaLarga(iso) {
    var d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString("es-DO", { weekday: "long", day: "numeric", month: "long" });
  }
  function hoy() { return DB.hoy(); }

  /* ============================ PANEL ============================ */
  P.panel = { render: function (v) {
    var d = db();
    var citasHoy = d.citas.filter(function (c) { return c.fecha === hoy(); });
    var pendientes = citasHoy.filter(function (c) { return c.estado === "pendiente" || c.estado === "confirmada"; });
    var enCurso = citasHoy.filter(function (c) { return c.estado === "en_curso"; });
    var ingresosHoy = d.ventas.filter(function (x) { return (x.fecha || "").slice(0, 10) === hoy(); })
      .reduce(function (a, x) { return a + (x.total || 0); }, 0);
    var porCobrar = d.ventas.filter(function (x) { return x.estado === "pendiente"; }).reduce(function (a, x) { return a + (x.total || 0); }, 0);
    var prox = d.citas.filter(function (c) { return c.fecha > hoy() && c.estado !== "cancelada"; })
      .sort(function (a, b) { return (a.fecha + a.hora).localeCompare(b.fecha + b.hora); }).slice(0, 4);

    v.innerHTML =
      '<div class="hero"><span class="pill">' + U.iconoSector(S.de(d.negocio.sector).icono) + " " + U.esc(d.negocio.nombre) + "</span>" +
      "<h1>" + (citasHoy.length ? citasHoy.length + " " + T("cita").toLowerCase() + "s para hoy" : "Sin " + T("cita").toLowerCase() + "s para hoy") + "</h1>" +
      "<p>" + U.esc(fechaLarga(hoy()).replace(/^./, function (m) { return m.toUpperCase(); })) + " · " + (enCurso.length ? enCurso.length + " en curso" : "todo al dia") + "</p>" +
      '<div class="row" style="margin-top:16px;gap:10px"><button class="btn" id="nuevaCita" style="background:#fff;color:#0B1520">' + U.I.plus + " Nueva " + T("cita").toLowerCase() + "</button>" +
      '<button class="btn" id="verAgenda" style="background:#ffffff1f;color:#fff;border:1px solid #ffffff33">Ver agenda</button></div></div>' +

      '<div class="grid g2" style="margin-top:14px">' +
        '<div class="card kpi"><span>Ingresos de hoy</span><b class="mono">' + DB.money0(ingresosHoy) + "</b><span>" + d.ventas.filter(function (x) { return (x.fecha || "").slice(0, 10) === hoy(); }).length + " ventas</span></div>" +
        '<div class="card kpi"><span>Por cobrar</span><b class="mono" style="color:' + (porCobrar ? "var(--warn)" : "inherit") + '">' + DB.money0(porCobrar) + '</b><span>creditos abiertos</span></div>' +
      "</div>" +

      '<div class="sec"><h2>Agenda de hoy</h2><button class="btn soft sm" id="verTodas">Ver todo</button></div>' +
      (citasHoy.length ? '<div class="list">' + citasHoy.sort(function (a, b) { return a.hora.localeCompare(b.hora); }).map(filaCita).join("") + "</div>"
        : '<div class="card empty">No hay ' + T("cita").toLowerCase() + 's agendadas para hoy.<br><button class="btn acc sm" id="nuevaCita2" style="margin-top:12px">Agendar la primera</button></div>') +

      (prox.length ? '<div class="sec"><h2>Proximas</h2></div><div class="list">' + prox.map(filaCita).join("") + "</div>" : "") +

      '<div class="sec"><h2>Accesos rapidos</h2></div>' +
      '<div class="grid g3">' +
        accion("clientes", "clientes", "Clientes", d.clientes.length + " registrados") +
        accion("servicios", "servicios", "Servicios", d.servicios.length + " activos") +
        accion("caja", "caja", "Caja", d.cajaAbierta ? "abierta" : "cerrada") +
      "</div>";

    $("#nuevaCita").onclick = function () { P.agenda.nueva(); };
    var n2 = $("#nuevaCita2"); if (n2) n2.onclick = function () { P.agenda.nueva(); };
    $("#verAgenda").onclick = function () { g.PPServiPOS.go("agenda"); };
    $("#verTodas").onclick = function () { g.PPServiPOS.go("agenda"); };
    U.$$("[data-ir]").forEach(function (b) { b.onclick = function () { g.PPServiPOS.go(b.getAttribute("data-ir")); }; });
  }};

  function accion(id, icono, titulo, sub) {
    return '<button class="card" data-ir="' + id + '" style="text-align:left"><span class="avatar sq" style="margin-bottom:8px">' + U.I[icono] + "</span>" +
      '<b style="display:block;font-size:14.5px">' + U.esc(titulo) + '</b><span style="color:var(--mut);font-size:12.5px">' + U.esc(sub) + "</span></button>";
  }

  function filaCita(c) {
    var st = { pendiente: ["warn", "Pendiente"], confirmada: ["info", "Confirmada"], en_curso: ["ok", "En curso"], completada: ["mut", "Completada"], cancelada: ["bad", "Cancelada"], no_asistio: ["bad", "No asistio"] }[c.estado] || ["mut", c.estado];
    return '<div class="item" data-cita="' + c.aid + '">' +
      '<div class="avatar sq" style="background:#f1f3f6;color:#3A4652;font-size:12.5px;font-weight:750">' + U.esc(c.hora) + "</div>" +
      '<div style="flex:1;min-width:0"><div class="t">' + U.esc(nombreCliente(c.cliente_id)) + "</div>" +
      '<div class="s">' + U.esc(nombreServicio(c.servicio_id)) + (nombreEquipo(c.equipo_id) ? " · " + U.esc(nombreEquipo(c.equipo_id)) : "") + "</div></div>" +
      '<span class="tag ' + st[0] + '">' + st[1] + "</span></div>";
  }

  /* ============================ AGENDA ============================ */
  P.agenda = {
    render: function (v) {
      var d = db(), f = this.dia || hoy();
      var lista = d.citas.filter(function (c) { return c.fecha === f; }).sort(function (a, b) { return a.hora.localeCompare(b.hora); });
      v.innerHTML =
        '<div class="row" style="margin-bottom:14px"><button class="iconbtn" id="prev">' + U.I.back + "</button>" +
        '<div style="flex:1;text-align:center"><b style="font-size:15px">' + U.esc(fechaLarga(f).replace(/^./, function (m) { return m.toUpperCase(); })) + "</b>" +
        '<div style="color:var(--mut);font-size:12.5px">' + lista.length + " " + T("cita").toLowerCase() + "s</div></div>" +
        '<button class="iconbtn" id="next" style="transform:rotate(180deg)">' + U.I.back + "</button></div>" +
        '<button class="btn acc" id="nueva" style="width:100%;margin-bottom:14px">' + U.I.plus + " Nueva " + T("cita").toLowerCase() + "</button>" +
        (lista.length ? '<div class="list">' + lista.map(filaCita).join("") + "</div>" : '<div class="card empty">Dia libre. Agenda la primera ' + T("cita").toLowerCase() + ".</div>");
      $("#prev").onclick = function () { P.agenda.dia = DB.addDias(-1, f) || shift(f, -1); P.agenda.render(v); };
      $("#next").onclick = function () { P.agenda.dia = shift(f, 1); P.agenda.render(v); };
      $("#nueva").onclick = function () { P.agenda.nueva(f); };
      U.$$("[data-cita]").forEach(function (b) { b.onclick = function () { P.agenda.ver(b.getAttribute("data-cita")); }; });
    },
    nueva: function (fecha) {
      var d = db();
      var s = U.sheet(
        '<div class="sh-h"><h2>Nueva ' + T("cita").toLowerCase() + '</h2><button class="sh-x">' + U.I.x + "</button></div>" +
        '<label class="field"><span>Cliente</span><select id="cli">' + d.clientes.map(function (c) { return '<option value="' + c.cid + '">' + U.esc(c.nombre) + "</option>"; }).join("") + "</select></label>" +
        '<label class="field"><span>Servicio</span><select id="sv">' + d.servicios.filter(function (x) { return x.activo !== false; }).map(function (x) { return '<option value="' + x.sid + '">' + U.esc(x.nombre) + " · " + DB.money0(x.precio) + "</option>"; }).join("") + "</select></label>" +
        '<label class="field"><span>' + T("profesional") + "</span><select id=\"eq\">" + d.equipo.map(function (e) { return '<option value="' + e.eid + '">' + U.esc(e.nombre) + "</option>"; }).join("") + "</select></label>" +
        '<div class="f2"><label class="field"><span>Fecha</span><input type="date" id="f" value="' + (fecha || hoy()) + '"></label>' +
        '<label class="field"><span>Hora</span><input type="time" id="h" value="09:00"></label></div>' +
        '<label class="field"><span>Notas</span><textarea id="nt" placeholder="Opcional"></textarea></label>' +
        '<div class="sh-f"><button class="btn ghost" id="cancel">Cancelar</button><button class="btn acc" id="save">Agendar</button></div>'
      );
      $("#cancel", s).onclick = function () { U.cerrarHoja(); };
      $("#save", s).onclick = function () {
        var sv = d.servicios.find(function (x) { return x.sid === $("#sv", s).value; });
        d.citas.push({ aid: DB.uid("A"), cliente_id: $("#cli", s).value, servicio_id: $("#sv", s).value,
          equipo_id: $("#eq", s).value, fecha: $("#f", s).value, hora: $("#h", s).value,
          duracion: sv ? sv.duracion : 60, estado: "pendiente", notas: $("#nt", s).value.trim() });
        DB.save(); U.cerrarHoja(); g.PPSound && g.PPSound.ok && g.PPSound.ok();
        U.toast(T("cita") + " agendada"); g.PPServiPOS.render();
      };
    },
    ver: function (aid) {
      var d = db(), c = d.citas.find(function (x) { return x.aid === aid; });
      if (!c) return;
      var s = U.sheet(
        '<div class="sh-h"><h2>' + U.esc(nombreCliente(c.cliente_id)) + '</h2><button class="sh-x">' + U.I.x + "</button></div>" +
        '<div class="card" style="margin:6px 0 12px"><div class="row"><span>' + T("cita") + "</span><span class=\"sp\"></span><b>" + U.esc(fechaLarga(c.fecha)) + " · " + U.esc(c.hora) + "</b></div>" +
        '<div class="row" style="margin-top:8px"><span>Servicio</span><span class="sp"></span><b>' + U.esc(nombreServicio(c.servicio_id)) + "</b></div>" +
        (c.equipo_id ? '<div class="row" style="margin-top:8px"><span>' + T("profesional") + '</span><span class="sp"></span><b>' + U.esc(nombreEquipo(c.equipo_id)) + "</b></div>" : "") +
        (c.notas ? '<div class="row" style="margin-top:8px"><span>Notas</span><span class="sp"></span><b>' + U.esc(c.notas) + "</b></div>" : "") + "</div>" +
        '<div class="list">' +
          '<button class="item" data-est="confirmada">' + U.I.check + '<div style="flex:1"><div class="t">Confirmar</div></div></button>' +
          '<button class="item" data-est="en_curso">' + U.I.clock + '<div style="flex:1"><div class="t">Marcar en curso</div></div></button>' +
          '<button class="item" data-est="completada">' + U.I.check + '<div style="flex:1"><div class="t">Completar y cobrar</div></div></button>' +
          '<button class="item" data-est="no_asistio">' + U.I.x + '<div style="flex:1"><div class="t">No asistio</div></div></button>' +
          '<button class="item" data-est="cancelada" style="color:var(--bad)">' + U.I.trash + '<div style="flex:1"><div class="t">Cancelar ' + T("cita").toLowerCase() + "</div></div></button>" +
        "</div>"
      );
      U.$$("[data-est]", s).forEach(function (b) {
        b.onclick = function () {
          var est = b.getAttribute("data-est");
          c.estado = est; DB.save(); U.cerrarHoja();
          if (est === "completada") { g.PPServiPOS.agregarAlCarrito(c.servicio_id, c.cliente_id, c.equipo_id); g.PPServiPOS.abrirCobrar(); }
          else { U.toast("Actualizado"); g.PPServiPOS.render(); }
        };
      });
    }
  };
  function shift(f, n) { var d = new Date(f + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }

  /* ============================ CLIENTES ============================ */
  P.clientes = {
    render: function (v) {
      var d = db(), q = (this.q || "").toLowerCase();
      var lista = d.clientes.filter(function (c) { return !q || c.nombre.toLowerCase().includes(q) || (c.telefono || "").includes(q); });
      v.innerHTML =
        '<div class="row" style="margin-bottom:12px"><div class="field" style="flex:1;margin:0"><input id="q" placeholder="Buscar cliente" value="' + U.esc(this.q || "") + '"></div>' +
        '<button class="iconbtn" id="add" style="background:var(--acc);color:#fff;border-color:var(--acc)">' + U.I.plus + "</button></div>" +
        (lista.length ? '<div class="list">' + lista.map(function (c) {
          var ventas = d.ventas.filter(function (x) { return x.cliente_id === c.cid; });
          var total = ventas.reduce(function (a, x) { return a + x.total; }, 0);
          var debe = ventas.filter(function (x) { return x.estado === "pendiente"; }).reduce(function (a, x) { return a + x.total; }, 0);
          return '<div class="item" data-cli="' + c.cid + '"><div class="avatar">' + U.esc(c.nombre.split(" ").map(function (w) { return w[0]; }).slice(0, 2).join("")) + "</div>" +
            '<div style="flex:1;min-width:0"><div class="t">' + U.esc(c.nombre) + '</div><div class="s">' + U.esc(c.telefono || "sin telefono") + " · " + ventas.length + " servicios</div></div>" +
            '<div style="text-align:right"><b class="mono" style="font-size:13.5px">' + DB.money0(total) + "</b>" +
            (debe ? '<div class="tag warn" style="margin-top:4px">debe ' + DB.money0(debe) + "</div>" : "") + "</div></div>";
        }).join("") + "</div>" : '<div class="card empty">Sin clientes todavia.</div>');
      $("#q").oninput = function (e) { P.clientes.q = e.target.value; P.clientes.render(v); };
      $("#add").onclick = function () { P.clientes.nuevo(); };
      U.$$("[data-cli]").forEach(function (b) { b.onclick = function () { P.clientes.ver(b.getAttribute("data-cli")); }; });
    },
    nuevo: function () {
      var d = db();
      var s = U.sheet(
        '<div class="sh-h"><h2>Nuevo cliente</h2><button class="sh-x">' + U.I.x + "</button></div>" +
        '<label class="field"><span>Nombre</span><input id="n" placeholder="Nombre completo"></label>' +
        '<label class="field"><span>Telefono</span><input id="t" inputmode="tel" placeholder="8090000000"></label>' +
        '<label class="field"><span>Correo</span><input id="e" inputmode="email" placeholder="Opcional"></label>' +
        d.campos.map(function (c) { return '<label class="field"><span>' + U.esc(c.label) + '</span><input id="cf_' + c.id + '" placeholder="' + U.esc(c.ejemplo || "") + '"></label>'; }).join("") +
        '<label class="field"><span>Notas</span><textarea id="nt" placeholder="Preferencias, alergias, observaciones"></textarea></label>' +
        '<div class="sh-f"><button class="btn ghost" id="c">Cancelar</button><button class="btn acc" id="g">Guardar</button></div>'
      );
      $("#c", s).onclick = function () { U.cerrarHoja(); };
      $("#g", s).onclick = function () {
        var nom = $("#n", s).value.trim();
        if (!nom) return U.toast("Escribe el nombre");
        var extra = {};
        d.campos.forEach(function (c) { var el = $("#cf_" + c.id, s); if (el) extra[c.id] = el.value.trim(); });
        d.clientes.push({ cid: DB.uid("C"), nombre: nom, telefono: $("#t", s).value.trim(), email: $("#e", s).value.trim(),
          notas: $("#nt", s).value.trim(), etiquetas: [], extra: extra, creado: hoy() });
        DB.save(); U.cerrarHoja(); U.toast("Cliente guardado"); g.PPServiPOS.render();
      };
    },
    ver: function (cid) {
      var d = db(), c = d.clientes.find(function (x) { return x.cid === cid; });
      if (!c) return;
      var ventas = d.ventas.filter(function (x) { return x.cliente_id === cid; }).sort(function (a, b) { return b.fecha.localeCompare(a.fecha); });
      var debe = ventas.filter(function (x) { return x.estado === "pendiente"; }).reduce(function (a, x) { return a + x.total; }, 0);
      var s = U.sheet(
        '<div class="sh-h"><h2>' + U.esc(c.nombre) + '</h2><button class="sh-x">' + U.I.x + "</button></div>" +
        '<div class="row" style="gap:8px;margin:4px 0 12px">' +
          (c.telefono ? '<a class="btn ghost sm" href="https://wa.me/1' + U.esc(c.telefono.replace(/\D/g, "")) + '" target="_blank" rel="noopener">' + U.I.wa + " WhatsApp</a>" : "") +
          '<button class="btn ghost sm" id="nuevaCita">' + U.I.plus + " " + T("cita") + "</button></div>" +
        (debe ? '<div class="card" style="border-color:#f0d9a8;background:#fffaf0;margin-bottom:12px"><div class="row"><span>Saldo pendiente</span><span class="sp"></span><b class="mono" style="color:#8A6200">' + DB.money(debe) + "</b></div>" +
          '<button class="btn sm" id="abonar" style="width:100%;margin-top:10px">Registrar abono</button></div>' : "") +
        '<div class="sec"><h2>Historial</h2></div>' +
        (ventas.length ? '<div class="list">' + ventas.map(function (x) {
          return '<div class="item"><div style="flex:1"><div class="t">' + U.esc((x.lineas || []).map(function (l) { return l.nombre; }).join(", ")) + '</div><div class="s">' + new Date(x.fecha).toLocaleDateString("es-DO") + " · " + U.esc(x.metodo) + "</div></div>" +
            '<b class="mono">' + DB.money0(x.total) + "</b></div>";
        }).join("") + "</div>" : '<div class="card empty">Sin servicios registrados.</div>') +
        (c.notas ? '<div class="sec"><h2>Notas</h2></div><div class="card">' + U.esc(c.notas) + "</div>" : "")
      );
      var nc = $("#nuevaCita", s); if (nc) nc.onclick = function () { U.cerrarHoja(); P.agenda.nueva(); };
      var ab = $("#abonar", s); if (ab) ab.onclick = function () { U.cerrarHoja(); P.caja.abono(cid); };
    }
  };

  /* ============================ SERVICIOS ============================ */
  P.servicios = {
    render: function (v) {
      var d = db();
      var cats = {};
      d.servicios.forEach(function (s) { (cats[s.categoria] = cats[s.categoria] || []).push(s); });
      v.innerHTML = '<button class="btn acc" id="add" style="width:100%;margin-bottom:14px">' + U.I.plus + " Nuevo servicio</button>" +
        (d.servicios.length ? Object.keys(cats).map(function (cat) {
          return '<div class="sec"><h2>' + U.esc(cat) + "</h2><span style=\"color:var(--mut);font-size:12.5px\">" + cats[cat].length + "</span></div>" +
            '<div class="list">' + cats[cat].map(function (s) {
              return '<div class="item" data-sv="' + s.sid + '"><div class="avatar sq">' + U.I.servicios + "</div>" +
                '<div style="flex:1;min-width:0"><div class="t">' + U.esc(s.nombre) + '</div><div class="s">' + s.duracion + " min" + (s.activo === false ? " · inactivo" : "") + "</div></div>" +
                '<b class="mono">' + DB.money0(s.precio) + "</b></div>";
            }).join("") + "</div>";
        }).join("") : '<div class="card empty">Aun no tienes servicios.</div>');
      $("#add").onclick = function () { P.servicios.editar(); };
      U.$$("[data-sv]").forEach(function (b) { b.onclick = function () { P.servicios.editar(b.getAttribute("data-sv")); }; });
    },
    editar: function (sid) {
      var d = db(), s0 = sid ? d.servicios.find(function (x) { return x.sid === sid; }) : null;
      var s = U.sheet(
        '<div class="sh-h"><h2>' + (s0 ? "Editar servicio" : "Nuevo servicio") + '</h2><button class="sh-x">' + U.I.x + "</button></div>" +
        '<label class="field"><span>Nombre</span><input id="n" value="' + U.esc(s0 ? s0.nombre : "") + '" placeholder="Ej. Corte y peinado"></label>' +
        '<label class="field"><span>Categoria</span><input id="cat" value="' + U.esc(s0 ? s0.categoria : "General") + '"></label>' +
        '<div class="f2"><label class="field"><span>Precio</span><input id="p" inputmode="decimal" value="' + (s0 ? s0.precio : "") + '"></label>' +
        '<label class="field"><span>Duracion (min)</span><input id="d" inputmode="numeric" value="' + (s0 ? s0.duracion : 60) + '"></label></div>' +
        '<label class="field"><span>Descripcion</span><textarea id="ds">' + U.esc(s0 ? (s0.descripcion || "") : "") + "</textarea></label>" +
        '<div class="sh-f">' + (s0 ? '<button class="btn ghost" id="del" style="flex:0;width:52px;color:var(--bad)">' + U.I.trash + "</button>" : "") +
        '<button class="btn acc" id="g">Guardar</button></div>'
      );
      $("#g", s).onclick = function () {
        var nom = $("#n", s).value.trim(); if (!nom) return U.toast("Escribe el nombre");
        var obj = { nombre: nom, categoria: $("#cat", s).value.trim() || "General",
          precio: parseFloat($("#p", s).value) || 0, duracion: parseInt($("#d", s).value, 10) || 60,
          descripcion: $("#ds", s).value.trim(), itbis: d.negocio.itbis, activo: true };
        if (s0) Object.assign(s0, obj); else d.servicios.push(Object.assign({ sid: DB.uid("S") }, obj));
        DB.save(); U.cerrarHoja(); U.toast("Servicio guardado"); g.PPServiPOS.render();
      };
      var del = $("#del", s); if (del) del.onclick = function () {
        U.confirmar("Eliminar servicio", "Se quitara del catalogo. Las ventas anteriores no cambian.", function () {
          d.servicios = d.servicios.filter(function (x) { return x.sid !== sid; }); DB.save(); U.toast("Eliminado"); g.PPServiPOS.render();
        });
      };
    }
  };

  /* ============================ EQUIPO ============================ */
  P.equipo = {
    render: function (v) {
      var d = db();
      v.innerHTML = '<button class="btn acc" id="add" style="width:100%;margin-bottom:14px">' + U.I.plus + " Agregar " + T("profesional").toLowerCase() + "</button>" +
        (d.equipo.length ? '<div class="list">' + d.equipo.map(function (e) {
          var citas = d.citas.filter(function (c) { return c.equipo_id === e.eid && c.estado !== "cancelada"; }).length;
          var ventas = d.ventas.filter(function (x) { return (x.lineas || []).some(function (l) { return l.equipo_id === e.eid; }); });
          var monto = ventas.reduce(function (a, x) { return a + x.total; }, 0);
          return '<div class="item" data-eq="' + e.eid + '"><div class="avatar" style="background:' + e.color + '22;color:' + e.color + '">' + U.esc(e.nombre.split(" ").map(function (w) { return w[0]; }).slice(0, 2).join("")) + "</div>" +
            '<div style="flex:1;min-width:0"><div class="t">' + U.esc(e.nombre) + '</div><div class="s">' + U.esc(e.rol) + " · " + e.comision + "% comision</div></div>" +
            '<div style="text-align:right"><b class="mono" style="font-size:13px">' + DB.money0(monto) + '</b><div class="s">' + citas + " " + T("cita").toLowerCase() + "s</div></div></div>";
        }).join("") + "</div>" : '<div class="card empty">Sin equipo todavia.</div>');
      $("#add").onclick = function () { P.equipo.editar(); };
      U.$$("[data-eq]").forEach(function (b) { b.onclick = function () { P.equipo.editar(b.getAttribute("data-eq")); }; });
    },
    editar: function (eid) {
      var d = db(), e0 = eid ? d.equipo.find(function (x) { return x.eid === eid; }) : null;
      var s = U.sheet(
        '<div class="sh-h"><h2>' + (e0 ? "Editar" : "Nuevo") + " " + T("profesional").toLowerCase() + '</h2><button class="sh-x">' + U.I.x + "</button></div>" +
        '<label class="field"><span>Nombre</span><input id="n" value="' + U.esc(e0 ? e0.nombre : "") + '"></label>' +
        '<div class="f2"><label class="field"><span>Rol</span><input id="r" value="' + U.esc(e0 ? e0.rol : T("profesional")) + '"></label>' +
        '<label class="field"><span>Comision (%)</span><input id="c" inputmode="numeric" value="' + (e0 ? e0.comision : 15) + '"></label></div>' +
        '<label class="field"><span>Color</span><input id="col" type="color" value="' + (e0 ? e0.color : "#2F55D4") + '" style="padding:6px;height:52px"></label>' +
        '<div class="sh-f"><button class="btn acc" id="g">Guardar</button></div>'
      );
      $("#g", s).onclick = function () {
        var nom = $("#n", s).value.trim(); if (!nom) return U.toast("Escribe el nombre");
        var obj = { nombre: nom, rol: $("#r", s).value.trim() || T("profesional"), comision: parseInt($("#c", s).value, 10) || 0, color: $("#col", s).value, activo: true };
        if (e0) Object.assign(e0, obj); else d.equipo.push(Object.assign({ eid: DB.uid("E") }, obj));
        DB.save(); U.cerrarHoja(); U.toast("Guardado"); g.PPServiPOS.render();
      };
    }
  };

  /* ============================ CAJA ============================ */
  P.caja = {
    render: function (v) {
      var d = db();
      var hoyV = d.ventas.filter(function (x) { return (x.fecha || "").slice(0, 10) === hoy(); });
      var ef = hoyV.filter(function (x) { return x.metodo === "efectivo"; }).reduce(function (a, x) { return a + x.total; }, 0);
      var tj = hoyV.filter(function (x) { return x.metodo === "tarjeta"; }).reduce(function (a, x) { return a + x.total; }, 0);
      var tr = hoyV.filter(function (x) { return x.metodo === "transferencia"; }).reduce(function (a, x) { return a + x.total; }, 0);
      var total = ef + tj + tr;
      v.innerHTML =
        '<div class="hero"><span class="pill">' + U.I.cash + " Caja</span><h1>" + (d.cajaAbierta ? "Caja abierta" : "Caja cerrada") + "</h1>" +
        "<p>" + (d.cajaAbierta ? "Fondo inicial " + DB.money0(d.cajaAbierta.monto) + " · abierta " + new Date(d.cajaAbierta.apertura).toLocaleTimeString("es-DO", { hour: "2-digit", minute: "2-digit" }) : "Abre la caja para registrar el turno") + "</p>" +
        (d.cajaAbierta ? '<button class="btn" id="cerrar" style="background:#fff;color:#0B1520;margin-top:14px">Cerrar caja</button>'
          : '<button class="btn" id="abrir" style="background:#fff;color:#0B1520;margin-top:14px">Abrir caja</button>') + "</div>" +
        '<div class="sec"><h2>Movimiento de hoy</h2></div>' +
        '<div class="grid g2">' +
          '<div class="card kpi"><span>Efectivo</span><b class="mono">' + DB.money0(ef) + "</b></div>" +
          '<div class="card kpi"><span>Tarjeta</span><b class="mono">' + DB.money0(tj) + "</b></div>" +
          '<div class="card kpi"><span>Transferencia</span><b class="mono">' + DB.money0(tr) + "</b></div>" +
          '<div class="card kpi"><span>Total del dia</span><b class="mono" style="color:var(--acc)">' + DB.money0(total) + "</b></div>" +
        "</div>" +
        '<div class="sec"><h2>Ultimos movimientos</h2></div>' +
        (hoyV.length ? '<div class="list">' + hoyV.slice().reverse().map(function (x) {
          return '<div class="item"><div style="flex:1"><div class="t">' + U.esc(x.cliente || "Cliente") + '</div><div class="s">' + U.esc(x.metodo) + " · " + new Date(x.fecha).toLocaleTimeString("es-DO", { hour: "2-digit", minute: "2-digit" }) + "</div></div>" +
            '<b class="mono">' + DB.money0(x.total) + "</b></div>";
        }).join("") + "</div>" : '<div class="card empty">Sin movimientos hoy.</div>');
      var a = $("#abrir"); if (a) a.onclick = function () {
        d.cajaAbierta = { id: DB.uid("CJ"), apertura: new Date().toISOString(), monto: 0, cajero: "Caja" };
        DB.save(); U.toast("Caja abierta"); g.PPServiPOS.render();
      };
      var c = $("#cerrar"); if (c) c.onclick = function () {
        U.confirmar("Cerrar caja", "Se cerrara el turno con " + DB.money(total) + " en ventas de hoy.", function () {
          d.caja.push({ id: d.cajaAbierta.id, apertura: d.cajaAbierta.apertura, cierre: new Date().toISOString(), total: total, efectivo: ef });
          d.cajaAbierta = null; DB.save(); U.toast("Caja cerrada"); g.PPServiPOS.render();
        }, "Cerrar");
      };
    },
    abono: function (cid) {
      var d = db(), c = d.clientes.find(function (x) { return x.cid === cid; });
      var pend = d.ventas.filter(function (x) { return x.cliente_id === cid && x.estado === "pendiente"; });
      var debe = pend.reduce(function (a, x) { return a + x.total; }, 0);
      var s = U.sheet(
        '<div class="sh-h"><h2>Abono de ' + U.esc(c.nombre) + '</h2><button class="sh-x">' + U.I.x + "</button></div>" +
        '<div class="card" style="margin:6px 0 12px"><div class="row"><span>Debe</span><span class="sp"></span><b class="mono">' + DB.money(debe) + "</b></div></div>" +
        '<label class="field"><span>Monto del abono</span><input id="m" inputmode="decimal" placeholder="0.00"></label>' +
        '<div class="sh-f"><button class="btn acc" id="g">Registrar abono</button></div>'
      );
      $("#g", s).onclick = function () {
        var m = parseFloat($("#m", s).value) || 0;
        if (m <= 0) return U.toast("Escribe un monto");
        var resto = m;
        pend.forEach(function (x) {
          if (resto <= 0) return;
          if (resto >= x.total) { resto -= x.total; x.total = 0; x.estado = "pagada"; }
          else { x.total = x.total - resto; resto = 0; }
        });
        d.pagos.push({ pid: DB.uid("P"), cliente_id: cid, monto: m, fecha: new Date().toISOString(), metodo: "efectivo" });
        DB.save(); U.cerrarHoja(); U.toast("Abono registrado"); g.PPServiPOS.render();
      };
    }
  };

  /* ============================ REPORTES ============================ */
  P.reportes = {
    render: function (v) {
      var d = db(), dias = this.dias || 30;
      var desde = new Date(); desde.setDate(desde.getDate() - dias);
      var ventas = d.ventas.filter(function (x) { return new Date(x.fecha) >= desde; });
      var total = ventas.reduce(function (a, x) { return a + x.total; }, 0);
      var ticket = ventas.length ? total / ventas.length : 0;
      var porServicio = {};
      ventas.forEach(function (x) { (x.lineas || []).forEach(function (l) { porServicio[l.nombre] = (porServicio[l.nombre] || 0) + l.precio * l.cant; }); });
      var top = Object.keys(porServicio).sort(function (a, b) { return porServicio[b] - porServicio[a]; }).slice(0, 5);
      var porEquipo = {};
      ventas.forEach(function (x) { (x.lineas || []).forEach(function (l) { if (l.equipo_id) porEquipo[l.equipo_id] = (porEquipo[l.equipo_id] || 0) + l.precio * l.cant; }); });
      var maxS = top.length ? porServicio[top[0]] : 1;

      v.innerHTML =
        '<div class="row" style="gap:8px;margin-bottom:14px">' +
          [7, 30, 90].map(function (n) { return '<button class="btn sm ' + (dias === n ? "acc" : "ghost") + '" data-d="' + n + '">' + n + " dias</button>"; }).join("") +
        "</div>" +
        '<div class="grid g2">' +
          '<div class="card kpi"><span>Ingresos</span><b class="mono">' + DB.money0(total) + "</b><span>" + ventas.length + " servicios</span></div>" +
          '<div class="card kpi"><span>Ticket promedio</span><b class="mono">' + DB.money0(ticket) + "</b><span>por servicio</span></div>" +
        "</div>" +
        '<div class="sec"><h2>Servicios mas vendidos</h2></div>' +
        (top.length ? '<div class="card">' + top.map(function (n) {
          var w = Math.round((porServicio[n] / maxS) * 100);
          return '<div style="margin-bottom:12px"><div class="row" style="font-size:13.5px"><b>' + U.esc(n) + '</b><span class="sp"></span><span class="mono">' + DB.money0(porServicio[n]) + "</span></div>" +
            '<div style="height:7px;border-radius:99px;background:#eef0f4;margin-top:6px;overflow:hidden"><i style="display:block;height:100%;width:' + w + '%;background:linear-gradient(90deg,var(--acc),#6B8AF0);border-radius:99px"></i></div></div>';
        }).join("") + "</div>" : '<div class="card empty">Sin ventas en este periodo.</div>') +
        '<div class="sec"><h2>Por ' + T("profesional").toLowerCase() + "</h2></div>" +
        (Object.keys(porEquipo).length ? '<div class="list">' + Object.keys(porEquipo).sort(function (a, b) { return porEquipo[b] - porEquipo[a]; }).map(function (id) {
          return '<div class="item"><div class="avatar sq">' + U.esc(nombreEquipo(id).slice(0, 2)) + '</div><div style="flex:1"><div class="t">' + U.esc(nombreEquipo(id)) + "</div></div><b class=\"mono\">" + DB.money0(porEquipo[id]) + "</b></div>";
        }).join("") + "</div>" : '<div class="card empty">Sin datos.</div>');
      U.$$("[data-d]").forEach(function (b) { b.onclick = function () { P.reportes.dias = parseInt(b.getAttribute("data-d"), 10); g.PPServiPOS.render(); }; });
    }
  };

  /* ============================ ORDENES ============================ */
  P.ordenes = {
    render: function (v) {
      var d = db();
      var lista = (d.ordenes || []).slice().sort(function (a, b) { return (b.fecha || "").localeCompare(a.fecha || ""); });
      v.innerHTML = '<button class="btn acc" id="add" style="width:100%;margin-bottom:14px">' + U.I.plus + " Nueva orden de trabajo</button>" +
        (lista.length ? '<div class="list">' + lista.map(function (o) {
          return '<div class="item" data-ord="' + o.oid + '"><div class="avatar sq">' + U.I.ordenes + "</div>" +
            '<div style="flex:1;min-width:0"><div class="t">' + U.esc(o.titulo) + '</div><div class="s">' + U.esc(nombreCliente(o.cliente_id)) + " · " + U.esc(o.estado) + "</div></div>" +
            '<b class="mono">' + DB.money0(o.total || 0) + "</b></div>";
        }).join("") + "</div>" : '<div class="card empty">Sin ordenes abiertas.</div>');
      $("#add").onclick = function () { P.ordenes.nueva(); };
      U.$$("[data-ord]").forEach(function (b) { b.onclick = function () { U.toast("Detalle de orden en la proxima version"); }; });
    },
    nueva: function () {
      var d = db();
      var s = U.sheet(
        '<div class="sh-h"><h2>Nueva orden</h2><button class="sh-x">' + U.I.x + "</button></div>" +
        '<label class="field"><span>Cliente</span><select id="cli">' + d.clientes.map(function (c) { return '<option value="' + c.cid + '">' + U.esc(c.nombre) + "</option>"; }).join("") + "</select></label>" +
        '<label class="field"><span>Servicio</span><select id="sv">' + d.servicios.map(function (x) { return '<option value="' + x.sid + '">' + U.esc(x.nombre) + " · " + DB.money0(x.precio) + "</option>"; }).join("") + "</select></label>" +
        d.campos.map(function (c) { return '<label class="field"><span>' + U.esc(c.label) + '</span><input id="cf_' + c.id + '" placeholder="' + U.esc(c.ejemplo || "") + '"></label>'; }).join("") +
        '<div class="sh-f"><button class="btn acc" id="g">Crear orden</button></div>'
      );
      $("#g", s).onclick = function () {
        var sv = d.servicios.find(function (x) { return x.sid === $("#sv", s).value; });
        var extra = {};
        d.campos.forEach(function (c) { var el = $("#cf_" + c.id, s); if (el) extra[c.id] = el.value.trim(); });
        d.ordenes = d.ordenes || [];
        d.ordenes.push({ oid: DB.uid("O"), cliente_id: $("#cli", s).value, servicio_id: $("#sv", s).value,
          titulo: sv ? sv.nombre : "Orden", total: sv ? sv.precio : 0, estado: "abierta",
          fecha: new Date().toISOString(), extra: extra });
        DB.save(); U.cerrarHoja(); U.toast("Orden creada"); g.PPServiPOS.render();
      };
    }
  };

  /* ============================ CONFIGURACION ============================ */
  P.config = {
    render: function (v) {
      var d = db();
      var mods = { citas: "Citas y agenda", ordenes: "Ordenes de trabajo", contratos: "Contratos", visitas: "Visitas tecnicas", proyectos: "Proyectos", recurrencias: "Servicios recurrentes" };
      v.innerHTML =
        '<div class="card" style="margin-bottom:12px"><div class="row"><div class="avatar sq">' + U.iconoSector(S.de(d.negocio.sector).icono) + "</div>" +
          '<div style="flex:1"><b>' + U.esc(d.negocio.nombre) + '</b><div class="s">' + U.esc(S.de(d.negocio.sector).nombre) + "</div></div></div>" +
          '<button class="btn ghost sm" id="cambiar" style="width:100%;margin-top:12px">Cambiar de actividad</button></div>' +

        '<div class="sec"><h2>Datos del negocio</h2></div>' +
        '<div class="card"><label class="field"><span>Nombre</span><input id="nb" value="' + U.esc(d.negocio.nombre) + '"></label>' +
        '<div class="f2"><label class="field"><span>Telefono</span><input id="tel" value="' + U.esc(d.negocio.telefono || "") + '"></label>' +
        '<label class="field"><span>RNC</span><input id="rnc" value="' + U.esc(d.negocio.rnc || "") + '"></label></div>' +
        '<label class="field"><span>Direccion</span><input id="dir" value="' + U.esc(d.negocio.direccion || "") + '"></label>' +
        '<label class="field"><span>ITBIS</span><select id="itb"><option value="0"' + (!d.negocio.itbis ? " selected" : "") + '>Apagado</option><option value="1"' + (d.negocio.itbis ? " selected" : "") + ">Encendido (18%)</option></select></label>" +
        '<button class="btn acc" id="guardar" style="width:100%">Guardar cambios</button></div>' +

        '<div class="sec"><h2>Modulos</h2><span style="color:var(--mut);font-size:12.5px">enciende lo que uses</span></div>' +
        '<div class="card">' + Object.keys(mods).map(function (k) {
          var on = !!(d.modulos && d.modulos[k]);
          return '<div class="row" style="padding:10px 0;border-bottom:1px solid var(--line)"><div style="flex:1"><b style="font-size:14px">' + mods[k] + "</b></div>" +
            '<button class="btn sm ' + (on ? "acc" : "ghost") + '" data-mod="' + k + '">' + (on ? "Activo" : "Apagado") + "</button></div>";
        }).join("") + "</div>" +

        '<div class="sec"><h2>Terminologia</h2></div>' +
        '<div class="card"><div class="f2">' +
          '<label class="field"><span>Profesional</span><input id="tp" value="' + U.esc(g.PPServiPOS.term("profesional")) + '"></label>' +
          '<label class="field"><span>Cita</span><input id="tc" value="' + U.esc(g.PPServiPOS.term("cita")) + '"></label></div>' +
          '<button class="btn ghost" id="tguardar" style="width:100%">Guardar terminos</button></div>' +

        '<div class="sec"><h2>Datos</h2></div>' +
        '<div class="card"><button class="btn ghost" id="demo" style="width:100%;margin-bottom:8px">Cargar datos de ejemplo</button>' +
        '<button class="btn ghost" id="borrar" style="width:100%;color:var(--bad)">Borrar todo y empezar de cero</button></div>';

      $("#guardar").onclick = function () {
        d.negocio.nombre = $("#nb").value.trim() || d.negocio.nombre;
        d.negocio.telefono = $("#tel").value.trim();
        d.negocio.rnc = $("#rnc").value.trim();
        d.negocio.direccion = $("#dir").value.trim();
        d.negocio.itbis = $("#itb").value === "1";
        DB.save(); U.toast("Guardado"); g.PPServiPOS.render();
      };
      U.$$("[data-mod]").forEach(function (b) {
        b.onclick = function () {
          var k = b.getAttribute("data-mod");
          d.modulos[k] = d.modulos[k] ? 0 : 1;
          DB.save(); U.toast(mods[k] + (d.modulos[k] ? " activado" : " apagado")); g.PPServiPOS.render();
        };
      });
      $("#tguardar").onclick = function () {
        d.terminos = d.terminos || {};
        d.terminos.profesional = $("#tp").value.trim() || "Profesional";
        d.terminos.cita = $("#tc").value.trim() || "Cita";
        DB.save(); U.toast("Terminos guardados"); g.PPServiPOS.render();
      };
      $("#cambiar").onclick = function () {
        U.confirmar("Cambiar de actividad", "Se aplicaran los modulos y la terminologia del nuevo sector. Tus clientes, servicios y ventas se conservan.", function () {
          d.configurado = false; DB.save(); g.PPServiPOS.onboarding();
        }, "Cambiar");
      };
      $("#demo").onclick = function () {
        var sec = d.negocio.sector; DB.reset(sec); U.toast("Datos de ejemplo cargados"); g.PPServiPOS.render();
      };
      $("#borrar").onclick = function () {
        U.confirmar("Borrar todo", "Se eliminaran clientes, servicios, citas y ventas de este dispositivo.", function () {
          localStorage.removeItem(DB.KEY); location.reload();
        }, "Borrar todo");
      };
    }
  };

  g.PPScreens = P;
})(window);
