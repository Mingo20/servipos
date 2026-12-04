/* ServiPOS · nucleo: arranque, navegacion y registro del negocio */
(function (g) {
  "use strict";
  var U = g.PPUI, $ = U.$, DB = g.PPDB, S = g.PPSectores;
  var tab = "panel", listaActual = [];

  function db() { return DB.load(); }
  function cfg() { return db().negocio; }
  function term(k) { return S.termino(db(), k); }
  function mod(k) { return !!(db().modulos && db().modulos[k]); }

  function pantallas() {
    var l = [
      { id: "panel", nombre: "Panel", icono: "panel" },
      { id: "agenda", nombre: term("cita") + "s", icono: "agenda" },
      { id: "clientes", nombre: "Clientes", icono: "clientes" },
      { id: "servicios", nombre: "Servicios", icono: "servicios" }
    ];
    if (mod("ordenes")) l.push({ id: "ordenes", nombre: "Ordenes", icono: "ordenes" });
    l.push({ id: "equipo", nombre: "Equipo", icono: "equipo" });
    l.push({ id: "caja", nombre: "Caja", icono: "caja" });
    l.push({ id: "reportes", nombre: "Reportes", icono: "reportes" });
    l.push({ id: "config", nombre: "Configuracion", icono: "config" });
    return l;
  }

  function go(t) {
    if (t === "cobrar") return abrirCobrar();
    tab = t;
    var v = $("#view");
    v.scrollTop = 0;
    render();
    if (g.PPRuta) g.PPRuta.alIr(t);
  }

  function render() {
    var d = db();
    if (!d.configurado) return onboarding();
    var v = $("#view");
    var P = g.PPScreens || {};
    if (P[tab] && P[tab].render) P[tab].render(v);
    else v.innerHTML = '<div class="empty">Pantalla en construccion</div>';
    pintarNav();
  }

  function pintarNav() {
    var l = pantallas();
    var dock = $("#dock");
    var fijas = ["panel", "agenda", "clientes", "caja"];
    var items = l.filter(function (x) { return fijas.indexOf(x.id) >= 0; }).slice(0, 4);
    items.push({ id: "menu", nombre: "Mas", icono: "menu" });
    dock.innerHTML = items.map(function (x) {
      var on = x.id === tab ? " on" : "";
      return '<button class="' + on.trim() + '" data-go="' + x.id + '">' + U.I[x.icono] + "<span>" + U.esc(x.nombre) + "</span></button>";
    }).join("");
    U.$$("#dock button").forEach(function (b) {
      b.onclick = function () {
        var t = b.getAttribute("data-go");
        if (t === "menu") return abrirMenu();
        if (g.PPSound) g.PPSound.click();
        go(t);
      };
    });
    var sb = $("#sidebar");
    if (sb) {
      sb.innerHTML = '<div class="lg"><i>S</i> ServiPOS</div>' + l.map(function (x) {
        return '<button class="it' + (x.id === tab ? " on" : "") + '" data-go="' + x.id + '">' + U.I[x.icono] + "<span>" + U.esc(x.nombre) + "</span></button>";
      }).join("") + '<div class="pie">' + U.esc(db().negocio.nombre || "Sin negocio") + "</div>";
      U.$$("#sidebar .it").forEach(function (b) {
        b.onclick = function () { if (g.PPSound) g.PPSound.click(); go(b.getAttribute("data-go")); };
      });
    }

    var m = $("#menuLista");
    if (m) {
      m.innerHTML = l.map(function (x) {
        return '<button class="it' + (x.id === tab ? " on" : "") + '" data-go="' + x.id + '">' + U.I[x.icono] + "<span>" + U.esc(x.nombre) + "</span></button>";
      }).join("");
      U.$$("#menuLista .it").forEach(function (b) {
        b.onclick = function () { cerrarMenu(); go(b.getAttribute("data-go")); };
      });
    }
  }

  function abrirMenu() {
    $("#menu").classList.add("on");
    pintarNav();
  }
  function cerrarMenu() { $("#menu").classList.remove("on"); }

  /* ---------------- registro del negocio (configuracion inteligente) ---------------- */
  function onboarding() {
    var paso = 0, sector = null, nombre = "";
    var v = $("#view");

    function pintar() {
      if (paso === 0) {
        v.innerHTML =
          '<div class="hero" style="margin-bottom:16px"><span class="pill">' + U.I.sparkle + ' ServiPOS</span>' +
          "<h1>Una plataforma.<br>Multiples sectores.</h1>" +
          "<p>Elige tu actividad y ServiPOS arma tu espacio de trabajo. Despues puedes encender o apagar lo que necesites.</p></div>" +
          '<div class="sec"><h2>Que servicio ofreces</h2></div>' +
          '<div class="grid g2" id="sectores">' + S.lista().map(function (s) {
            return '<button class="card" data-sector="' + s.id + '" style="text-align:left;display:flex;gap:12px;align-items:center">' +
              '<span class="avatar sq" style="background:#eef2ff;color:var(--acc)">' + U.iconoSector(s.icono) + "</span>" +
              '<span style="flex:1"><b style="display:block;font-size:15px">' + U.esc(s.nombre) + "</b>" +
              '<span style="color:var(--mut);font-size:12.5px">' + U.esc(s.resumen) + "</span></span></button>";
          }).join("") + "</div>";
        U.$$("#sectores .card").forEach(function (b) {
          b.onclick = function () { sector = b.getAttribute("data-sector"); paso = 1; pintar(); };
        });
        return;
      }
      if (paso === 1) {
        var def = S.de(sector);
        v.innerHTML =
          '<button class="btn ghost sm" id="volver" style="margin-bottom:14px">' + U.I.back + " Cambiar actividad</button>" +
          '<div class="hero"><span class="pill">' + U.iconoSector(def.icono) + " " + U.esc(def.nombre) + "</span>" +
          "<h1>Asi quedara tu ServiPOS</h1><p>Estos modulos se activan solos segun tu actividad. Podras cambiarlos en Configuracion.</p></div>" +
          '<div class="sec"><h2>Modulos que se activan</h2></div>' +
          '<div class="grid g2">' + Object.keys(S.BASE_MODULOS).map(function (k) {
            var on = !!(S.modulos(sector) || {})[k];
            var nombres = { citas: "Citas y agenda", ordenes: "Ordenes de trabajo", contratos: "Contratos", visitas: "Visitas tecnicas", proyectos: "Proyectos", recurrencias: "Servicios recurrentes" };
            return '<div class="card" style="display:flex;align-items:center;gap:10px;opacity:' + (on ? 1 : .5) + '">' +
              '<span class="tag ' + (on ? "ok" : "mut") + '">' + (on ? "Activo" : "Apagado") + "</span>" +
              "<b style=\"font-size:14px\">" + nombres[k] + "</b></div>";
          }).join("") + "</div>" +
          '<div class="sec"><h2>Nombre de tu negocio</h2></div>' +
          '<label class="field"><span>Como aparece en los comprobantes</span><input id="nb" placeholder="' + U.esc(def.nombre) + '" value="' + U.esc(nombre) + '"></label>' +
          '<label class="field"><span>Terminologia</span><input value="' + U.esc(def.terminos.profesional) + " / " + U.esc(def.terminos.cita) + '" disabled></label>' +
          '<button class="btn acc" id="crear" style="width:100%;margin-top:8px">Crear mi ServiPOS</button>';
        $("#volver").onclick = function () { paso = 0; pintar(); };
        $("#nb").oninput = function (e) { nombre = e.target.value; };
        $("#crear").onclick = function () {
          var d = DB.reset(sector);
          d.negocio.nombre = nombre.trim() || S.de(sector).nombre;
          DB.save();
          g.PPSound && g.PPSound.ok && g.PPSound.ok();
          U.toast("Listo, tu espacio esta configurado");
          go("panel");
        };
      }
    }
    pintar();
  }

  /* ---------------- cobrar (venta de servicios) ---------------- */
  var carrito = [];
  function abrirCobrar() {
    if (!carrito.length) return U.toast("Agrega un servicio primero");
    var d = db();
    var sub = carrito.reduce(function (a, l) { return a + l.precio * l.cant; }, 0);
    var itb = d.negocio.itbis ? sub * d.negocio.itbisRate : 0;
    var tot = sub + itb;
    var s = U.sheet(
      '<div class="sh-h"><h2>Cobrar</h2><button class="sh-x">' + U.I.x + "</button></div>" +
      '<div class="list" style="margin:10px 0">' + carrito.map(function (l, i) {
        return '<div class="item"><div class="avatar sq">' + U.esc(l.nombre.slice(0, 2)) + '</div><div style="flex:1"><div class="t">' + U.esc(l.nombre) + '</div><div class="s">' + DB.money(l.precio) + " x " + l.cant + '</div></div><b class="mono">' + DB.money(l.precio * l.cant) + "</b></div>";
      }).join("") + "</div>" +
      '<div class="card" style="margin-bottom:12px"><div class="row"><span>Subtotal</span><span class="sp"></span><b class="mono">' + DB.money(sub) + "</b></div>" +
      (itb ? '<div class="row" style="margin-top:6px"><span>ITBIS</span><span class="sp"></span><b class="mono">' + DB.money(itb) + "</b></div>" : "") +
      '<div class="row" style="margin-top:8px;font-size:19px"><b>Total</b><span class="sp"></span><b class="mono">' + DB.money(tot) + "</b></div></div>" +
      '<label class="field"><span>Metodo de pago</span><select id="met"><option value="efectivo">Efectivo</option><option value="tarjeta">Tarjeta</option><option value="transferencia">Transferencia</option><option value="credito">Credito</option></select></label>' +
      '<div class="sh-f"><button class="btn ghost" id="cancel">Cancelar</button><button class="btn acc" id="pagar">Cobrar ' + DB.money0(tot) + "</button></div>",
      function () { carrito = []; }
    );
    $("#cancel", s).onclick = function () { carrito = []; U.cerrarHoja(); render(); };
    $("#pagar", s).onclick = function () {
      var met = $("#met", s).value;
      var cli = carrito[0].cliente_id || "";
      var cliNom = (d.clientes.find(function (c) { return c.cid === cli; }) || {}).nombre || "Cliente";
      d.ventas.push({
        vid: DB.uid("V"), fecha: new Date().toISOString(), cliente_id: cli, cliente: cliNom,
        lineas: carrito.map(function (l) { return { sid: l.sid, nombre: l.nombre, precio: l.precio, cant: l.cant, equipo_id: l.equipo_id || "" }; }),
        subtotal: sub, itbis: itb, total: tot, metodo: met, estado: met === "credito" ? "pendiente" : "pagada", cajero: "Caja"
      });
      DB.save();
      carrito = [];
      U.cerrarHoja();
      g.PPSound && g.PPSound.ok && g.PPSound.ok();
      U.toast("Cobrado " + DB.money(tot));
      go("panel");
    };
  }

  function agregarAlCarrito(sid, cliente_id, equipo_id) {
    var sv = db().servicios.find(function (x) { return x.sid === sid; });
    if (!sv) return;
    carrito.push({ sid: sid, nombre: sv.nombre, precio: sv.precio, cant: 1, cliente_id: cliente_id || "", equipo_id: equipo_id || "" });
    U.toast(sv.nombre + " agregado");
  }

  /* ---------------- arranque ---------------- */
  function arrancar() {
    $("#btnMenu").onclick = abrirMenu;
    $("#menu .mask").onclick = cerrarMenu;
    $("#menu .sh-x").onclick = cerrarMenu;
    if (g.PPRuta) g.PPRuta.arrancar();
    var ruta = (location.hash || "").replace("#/", "");
    tab = (ruta && pantallas().some(function (p) { return p.id === ruta; })) ? ruta : "panel";
    render();
  }

  g.PPServiPOS = { go: go, render: render, db: db, cfg: cfg, term: term, mod: mod, pantallas: pantallas,
    agregarAlCarrito: agregarAlCarrito, carrito: function () { return carrito; }, abrirCobrar: abrirCobrar, onboarding: onboarding };
  document.addEventListener("DOMContentLoaded", arrancar);
  g.go = go;
})(window);
