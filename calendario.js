/* Lectura del fragmento que arma el bot (src/reservabelleza/infraestructura/telegram/miniapp.py) y
   armado de la respuesta para Telegram.WebApp.sendData(). Sin dependencias; también corre en Node para las pruebas. */
(function (raiz) {
  "use strict";
  var DIGITOS = "0123456789abcdefghijklmnopqrstuvwxyz";

  function sumarDias(aaaammdd, n) {
    var f = new Date(Date.UTC(+aaaammdd.slice(0, 4), +aaaammdd.slice(4, 6) - 1, +aaaammdd.slice(6, 8) + n));
    return f.getUTCFullYear() + String(f.getUTCMonth() + 1).padStart(2, "0") + String(f.getUTCDate()).padStart(2, "0");
  }

  function leer(fragmento) {
    var p = {};
    fragmento.replace(/^#/, "").split("&").forEach(function (par) {
      var i = par.indexOf("=");
      if (i > 0) p[par.slice(0, i)] = decodeURIComponent(par.slice(i + 1));
    });
    if (p.v !== "1" || !/^\d{8}$/.test(p.d || "") || p.h === undefined) return null;
    var dias = p.h.split(".").map(function (texto, n) {
      var horas = [];
      for (var i = 0; i + 1 < texto.length; i += 2) {
        horas.push((DIGITOS.indexOf(texto[i]) * 36 + DIGITOS.indexOf(texto[i + 1])) * 5);
      }
      return { fecha: sumarDias(p.d, n), horas: horas };
    });
    return { s: +p.s, p: +p.p, z: +p.z, titulo: p.n || "Tu cita", dias: dias };
  }

  function hhmm(minutos) {
    return String(Math.floor(minutos / 60)).padStart(2, "0") + ":" + String(minutos % 60).padStart(2, "0");
  }

  function respuesta(datos, fecha, minutos) {
    return JSON.stringify({ v: 1, s: datos.s, p: datos.p, z: datos.z, l: fecha + hhmm(minutos).replace(":", "") });
  }

  var api = { leer: leer, hhmm: hhmm, respuesta: respuesta };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.Calendario = api;
})(this);
