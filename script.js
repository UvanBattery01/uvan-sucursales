
// ==========================================================
// UVAN BATTERY v9 — DICIEMBRE 2026
// Horarios, geolocalización, notificaciones y navegación
// ==========================================================

console.log("UVAN BATTERY v9");

// ================= NOTIFICACIONES =================

const mensajes = [
  "🔋 Encuentra la batería ideal para tu vehículo",
  "🚚 Servicio a domicilio GRATIS, sujeto a cobertura",
  "🔧 Instalación de batería GRATIS",
  "⚡ Diagnóstico de batería GRATIS",
  "📍 Contamos con 7 sucursales",
  "💳 Consulta nuestras opciones de pago",
  "📲 Cotiza tu batería por WhatsApp",
  "🛡️ Consulta nuestras opciones de garantía",
  "🏪 Visita nuestra sucursal Zaragoza",
  "🚗 Asesoría especializada para tu automóvil"
];

if (document.documentElement.classList.contains("navidad")) {
  mensajes.push(
    "🎄 Esta Navidad, que nada detenga tu camino",
    "✨ Viaja con tranquilidad en estas fiestas",
    "🎅 UVAN BATTERY te desea felices fiestas",
    "🔋 Prepara tu vehículo para tus viajes de diciembre"
  );
}

const popup = document.getElementById("popup");
const mensaje = document.getElementById("mensaje");

let ultimoIndice = -1;

function mostrarPopup() {
  if (!popup || !mensaje || mensajes.length === 0) return;
  if (document.hidden) return;

  let i;

  do {
    i = Math.floor(Math.random() * mensajes.length);
  } while (i === ultimoIndice && mensajes.length > 1);

  ultimoIndice = i;

  mensaje.textContent = mensajes[i];

  popup.classList.add("show");

  setTimeout(() => {
    popup.classList.remove("show");
  }, 4500);
}

setTimeout(mostrarPopup, 8000);
setInterval(mostrarPopup, 25000);

// ================= HORARIOS =================

const horarios = {
  semana: { abre: 480, cierra: 1140 },
  sabado: { abre: 540, cierra: 1080 },
  domingo: { abre: 540, cierra: 900 }
};

// Únicamente sucursales activas

const sucursales = {
  "estado-texcoco": {
    closedOnSunday: false
  },
  "estado-chicoloapan": {
    closedOnSunday: false
  },
  "estado-zaragoza": {
    closedOnSunday: true
  },
  "estado-central": {
    closedOnSunday: true
  },
  "estado-santarosa": {
    closedOnSunday: false
  },
  "estado-neza": {
    closedOnSunday: false
  },
  "estado-ixtapaluca": {
    closedOnSunday: false
  }
};

// Hora oficial del centro de México

function obtenerHoraMexico() {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Mexico_City",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date());

  const datos = Object.fromEntries(
    partes.map(p => [p.type, p.value])
  );

  const dias = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6
  };

  return {
    dia: dias[datos.weekday],
    minutos: Number(datos.hour) * 60 + Number(datos.minute)
  };
}

function horarioDelDia(dia, config) {

  if (dia === 0 && config.closedOnSunday) {
    return null;
  }

  if (dia === 0) return horarios.domingo;

  if (dia === 6) return horarios.sabado;

  return horarios.semana;
}

function hm(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;

  if (h > 0 && m > 0) {
    return `${h} h ${m} min`;
  }

  if (h > 0) {
    return `${h} h`;
  }

  return `${m} min`;
}

function formato(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;

  const periodo = h >= 12 ? "p. m." : "a. m.";
  const hora = h % 12 || 12;

  return `${hora}:${String(m).padStart(2, "0")} ${periodo}`;
}

function estadoHTML(tipo, titulo, detalle) {

  return `
    <div class="estado-box ${tipo}">
      <span class="estado-dot"></span>
      <div>
        <strong>${titulo}</strong><br>
        <small>${detalle}</small>
      </div>
    </div>
  `;
}

function calcularEstadoSucursal(ahora, config) {

  const { dia, minutos } = ahora;

  const horario = horarioDelDia(dia, config);

  if (!horario) {
    return estadoHTML(
      "closed",
      "🔴 Cerrado",
      "Los domingos no abre. Abre el lunes a las 8:00 a. m."
    );
  }

  // Sucursal abierta

  if (
    minutos >= horario.abre &&
    minutos < horario.cierra
  ) {

    const faltan = horario.cierra - minutos;

    if (faltan <= 60) {
      return estadoHTML(
        "closing-soon",
        "🟠 Cierra pronto",
        `Cierran en ${hm(faltan)}`
      );
    }

    return estadoHTML(
      "open",
      "🟢 Abierto ahora",
      `Cierran a las ${formato(horario.cierra)}`
    );
  }

  // Antes de abrir

  if (minutos < horario.abre) {

    const faltan = horario.abre - minutos;

    if (faltan <= 60) {
      return estadoHTML(
        "opening-soon",
        "🟠 Abre pronto",
        `Abren en ${hm(faltan)}`
      );
    }

    return estadoHTML(
      "closed",
      "🔴 Cerrado",
      `Abren hoy a las ${formato(horario.abre)}`
    );
  }

  // Buscar el siguiente día de apertura

  const nombresDias = [
    "domingo",
    "lunes",
    "martes",
    "miércoles",
    "jueves",
    "viernes",
    "sábado"
  ];

  for (let i = 1; i <= 7; i++) {

    const siguienteDia = (dia + i) % 7;

    const siguienteHorario = horarioDelDia(
      siguienteDia,
      config
    );

    if (siguienteHorario) {

      const etiqueta = i === 1
        ? "mañana"
        : `el ${nombresDias[siguienteDia]}`;

      return estadoHTML(
        "closed",
        "🔴 Cerrado",
        `Abren ${etiqueta} a las ${formato(siguienteHorario.abre)}`
      );
    }
  }

  return estadoHTML(
    "closed",
    "🔴 Cerrado",
    "Consulta nuestro horario por WhatsApp"
  );
}

function actualizarEstados() {

  const ahora = obtenerHoraMexico();

  Object.entries(sucursales).forEach(([id, config]) => {

    const elemento = document.getElementById(id);

    if (elemento) {
      elemento.innerHTML = calcularEstadoSucursal(
        ahora,
        config
      );
    }

  });
}

actualizarEstados();

setInterval(actualizarEstados, 30000);

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    actualizarEstados();
  }
});

// ================= TEMA DEL SISTEMA =================

const media = window.matchMedia(
  "(prefers-color-scheme: dark)"
);

function actualizarTema() {
  document.body.classList.toggle("dark", media.matches);
}

actualizarTema();

if (typeof media.addEventListener === "function") {
  media.addEventListener("change", actualizarTema);
} else if (typeof media.addListener === "function") {
  media.addListener(actualizarTema);
}

// ================= SUCURSALES ACTIVAS =================

const ubicacionesUVAN = [
  {
    nombre: "Texcoco",
    lat: 19.5029683,
    lng: -98.8834303,
    maps: "https://maps.app.goo.gl/9HAYZaAyCkRL5mMTA?g_st=ac"
  },
  {
    nombre: "Chicoloapan",
    lat: 19.4115212,
    lng: -98.9212045,
    maps: "https://maps.app.goo.gl/ggwnW9UNHGjDFVax8?g_st=ac"
  },
  {
    nombre: "Central de Abastos",
    lat: 19.4181540,
    lng: -98.9164916,
    maps: "https://maps.app.goo.gl/6KPNaBt4Tt4oi6n9A?g_st=ac"
  },
  {
    nombre: "Santa Rosa Outlet",
    lat: 19.4087388,
    lng: -98.9003034,
    maps: "https://maps.app.goo.gl/GcoLjX25NzuEHpDRA?g_st=ac"
  },
  {
    nombre: "Nezahualcóyotl",
    lat: 19.3980,
    lng: -98.9954,
    maps: "https://maps.app.goo.gl/RhqqZvsU55jCkFkJA"
  },
  {
    nombre: "Ixtapaluca",
    lat: 19.3110377,
    lng: -98.9066676,
    maps: "https://maps.app.goo.gl/rK3GeP3tyu62Vuha8?g_st=ac"
  },
  {
    nombre: "Zaragoza",
    lat: 19.3822630,
    lng: -99.0299500,
    maps: "https://maps.app.goo.gl/9uiX5Advr6fyXXDV9"
  }
];

// ================= GEOLOCALIZACIÓN =================

function distanciaKm(lat1, lon1, lat2, lon2) {

  const R = 6371;

  const dLat = (lat2 - lat1) * Math.PI / 180;

  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;

  const valor = Math.min(1, Math.max(0, a));

  return R * (
    2 * Math.atan2(
      Math.sqrt(valor),
      Math.sqrt(1 - valor)
    )
  );
}

let sucursalSeleccionada = null;

function buscarSucursalMasCercana() {

  const texto = document.getElementById("texto-cercana");

  const boton = document.getElementById("buscarSucursal");

  if (!texto || !boton) return;

  // Abrir Google Maps si ya existe un resultado

  if (sucursalSeleccionada) {
    window.open(
      sucursalSeleccionada.maps,
      "_blank",
      "noopener,noreferrer"
    );

    return;
  }

  if (!navigator.geolocation) {

    texto.textContent =
      "Tu navegador no admite geolocalización.";

    return;
  }

  texto.textContent = "📡 Buscando tu ubicación...";

  boton.disabled = true;
  boton.textContent = "Buscando...";

  navigator.geolocation.getCurrentPosition(

    (posicion) => {

      const { latitude, longitude } = posicion.coords;

      let mejor = null;

      ubicacionesUVAN.forEach(sucursal => {

        const distancia = distanciaKm(
          latitude,
          longitude,
          sucursal.lat,
          sucursal.lng
        );

        if (!mejor || distancia < mejor.d) {
          mejor = {
            ...sucursal,
            d: distancia
          };
        }

      });

      sucursalSeleccionada = mejor;

      texto.innerHTML = `
        <strong>🏪 UVAN BATTERY ${mejor.nombre}</strong>
        <br>
        📏 A ${mejor.d.toFixed(1)} km aproximadamente
        <br>
        <small>Distancia en línea recta.</small>
      `;

      boton.textContent = "🧭 Cómo llegar";

      boton.disabled = false;
    },

    (error) => {

      let aviso = "No fue posible obtener tu ubicación.";

      if (error.code === 1) {
        aviso = "Activa los permisos de ubicación e inténtalo nuevamente.";
      }

      if (error.code === 2) {
        aviso = "Tu ubicación no está disponible.";
      }

      if (error.code === 3) {
        aviso = "La búsqueda tardó demasiado. Inténtalo nuevamente.";
      }

      texto.textContent = `⚠️ ${aviso}`;

      boton.textContent = "📍 Intentar nuevamente";

      boton.disabled = false;
    },

    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 60000
    }

  );
}

const btnBuscar = document.getElementById("buscarSucursal");

if (btnBuscar) {
  btnBuscar.addEventListener(
    "click",
    buscarSucursalMasCercana
  );
}

// ================= MENÚ LATERAL =================

(() => {

  const menuBtn = document.getElementById("menuBtn");
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("overlay");

  if (!menuBtn || !sidebar || !overlay) return;

  menuBtn.setAttribute("aria-expanded", "false");

  function abrirMenu() {

    sidebar.classList.add("open");

    overlay.classList.add("show");

    menuBtn.setAttribute("aria-expanded", "true");
  }

  function cerrarMenu() {

    sidebar.classList.remove("open");

    overlay.classList.remove("show");

    menuBtn.setAttribute("aria-expanded", "false");
  }

  menuBtn.addEventListener("click", abrirMenu);

  overlay.addEventListener("click", cerrarMenu);

  sidebar.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", cerrarMenu);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      cerrarMenu();
    }
  });

})();

// ==========================================================
// FIN — UVAN BATTERY v9
// ==========================================================
