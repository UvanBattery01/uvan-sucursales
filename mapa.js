
// ==========================================================
// UVAN BATTERY — MAPA INTERACTIVO v3
// Diciembre 2026 | 7 sucursales activas
// ==========================================================

document.addEventListener("DOMContentLoaded", () => {

    const contenedor = document.getElementById("map");

    if (!contenedor || typeof L === "undefined") return;

    // ================= MAPA =================

    const map = L.map("map", {
        scrollWheelZoom: false,
        zoomControl: true
    }).setView([19.4115, -98.92], 11);

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            maxZoom: 19,
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }
    ).addTo(map);

    // ================= ICONOS =================

    function crearIcono(archivo) {
        return L.icon({
            iconUrl: archivo,
            iconSize: [42, 56],
            iconAnchor: [21, 56],
            popupAnchor: [0, -45]
        });
    }

    const iconoVerde = crearIcono("pin-verde.png");
    const iconoNaranja = crearIcono("pin-naranja.png");
    const iconoRojo = crearIcono("pin-rojo.png");

    // ================= SUCURSALES =================

    const sucursales = [
        {
            nombre: "Texcoco",
            lat: 19.5029687,
            lng: -98.8833891,
            url: "https://maps.app.goo.gl/4W1RzfpkU6i9hMK9A?g_st=ac",
            closedOnSunday: false
        },
        {
            nombre: "Chicoloapan",
            lat: 19.4115743,
            lng: -98.9212438,
            url: "https://maps.app.goo.gl/QEeo3t36j5KMwzyu8?g_st=ac",
            closedOnSunday: false
        },
        {
            nombre: "Central de Abastos",
            lat: 19.4181553,
            lng: -98.9164745,
            url: "https://maps.app.goo.gl/Et2z9b3M82bMTGMa6?g_st=ac",
            closedOnSunday: true
        },
        {
            nombre: "Santa Rosa Outlet",
            lat: 19.4087084,
            lng: -98.9003021,
            url: "https://maps.app.goo.gl/74hsA9DufqnR7Pat6?g_st=ac",
            closedOnSunday: false
        },
        {
            nombre: "Nezahualcóyotl",
            lat: 19.3771615,
            lng: -98.9811315,
            url: "https://maps.app.goo.gl/dQoh16cAvsxBdRTa6?g_st=ac",
            closedOnSunday: false
        },
        {
            nombre: "Ixtapaluca",
            lat: 19.3111313,
            lng: -98.9066519,
            url: "https://maps.app.goo.gl/yoqcMZ3RxHW75azX9?g_st=ac",
            closedOnSunday: false
        },
        {
            nombre: "Zaragoza",
            lat: 19.3822630,
            lng: -99.0299500,
            url: "https://maps.app.goo.gl/9uiX5Advr6fyXXDV9",
            closedOnSunday: true
        }
    ];

    // ================= HORARIOS =================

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
            minutos:
                Number(datos.hour) * 60 +
                Number(datos.minute)
        };
    }

    function obtenerEstado(sucursal) {

        const { dia, minutos } = obtenerHoraMexico();

        if (dia === 0 && sucursal.closedOnSunday) {
            return {
                icono: iconoRojo,
                texto: "Cerrado los domingos",
                color: "#dc2626"
            };
        }

        let abre;
        let cierra;

        if (dia >= 1 && dia <= 5) {
            abre = 480;
            cierra = 1140;
        } else if (dia === 6) {
            abre = 540;
            cierra = 1080;
        } else {
            abre = 540;
            cierra = 900;
        }

        if (minutos < abre) {

            if (abre - minutos <= 60) {
                return {
                    icono: iconoNaranja,
                    texto: "Abre pronto",
                    color: "#c27803"
                };
            }

            return {
                icono: iconoRojo,
                texto: "Cerrado",
                color: "#dc2626"
            };
        }

        if (minutos >= cierra) {
            return {
                icono: iconoRojo,
                texto: "Cerrado",
                color: "#dc2626"
            };
        }

        if (cierra - minutos <= 60) {
            return {
                icono: iconoNaranja,
                texto: "Cierra pronto",
                color: "#c27803"
            };
        }

        return {
            icono: iconoVerde,
            texto: "Abierto ahora",
            color: "#15803d"
        };
    }

    // ================= POPUPS =================

    function contenidoPopup(sucursal, estado) {

        return `
            <div style="
                text-align:center;
                min-width:200px;
                padding:8px 4px;
                font-family:Arial,sans-serif;
            ">

                <img
                    src="1000076225.png"
                    alt="UVAN BATTERY"
                    style="
                        width:65px;
                        height:auto;
                        margin-bottom:5px;
                    "
                >

                <h3 style="
                    color:#10243d;
                    margin:5px 0;
                    font-size:16px;
                ">
                    UVAN BATTERY
                </h3>

                <strong style="
                    color:#172334;
                    font-size:15px;
                ">
                    ${sucursal.nombre}
                </strong>

                <div style="
                    color:${estado.color};
                    font-size:13px;
                    font-weight:bold;
                    margin:10px 0;
                ">
                    ● ${estado.texto}
                </div>

                <div style="
                    font-size:11px;
                    color:#64748b;
                    line-height:1.7;
                    margin-bottom:12px;
                ">
                    Lun–Vie: 8:00–19:00<br>
                    Sáb: 9:00–18:00<br>
                    Dom: ${
                        sucursal.closedOnSunday
                            ? "Cerrado"
                            : "9:00–15:00"
                    }
                </div>

                <a
                    href="${sucursal.url}"
                    target="_blank"
                    rel="noopener noreferrer"
                    style="
                        display:block;
                        background:#10243d;
                        color:#ffffff;
                        padding:10px 14px;
                        border-radius:10px;
                        text-decoration:none;
                        font-weight:bold;
                        margin-bottom:8px;
                    "
                >
                    📍 Cómo llegar
                </a>

                <a
                    href="https://wa.me/525615855066"
                    target="_blank"
                    rel="noopener noreferrer"
                    style="
                        display:block;
                        background:#15803d;
                        color:#ffffff;
                        padding:10px 14px;
                        border-radius:10px;
                        text-decoration:none;
                        font-weight:bold;
                    "
                >
                    💬 Cotizar batería
                </a>

            </div>
        `;
    }

    // ================= MARCADORES =================

    const marcadores = [];

    sucursales.forEach(sucursal => {

        const estado = obtenerEstado(sucursal);

        const marker = L.marker(
            [sucursal.lat, sucursal.lng],
            {
                icon: estado.icono,
                title: `UVAN BATTERY ${sucursal.nombre}`
            }
        ).addTo(map);

        marker.bindPopup(
            contenidoPopup(sucursal, estado)
        );

        marcadores.push({
            marker,
            sucursal
        });

    });

    // Ajustar mapa para mostrar las 7 sucursales

    const limites = L.latLngBounds(
        sucursales.map(s => [s.lat, s.lng])
    );

    map.fitBounds(limites, {
        padding: [35, 35],
        maxZoom: 13
    });

    // ================= ACTUALIZACIÓN AUTOMÁTICA =================

    function actualizarMarcadores() {

        marcadores.forEach(({ marker, sucursal }) => {

            const estado = obtenerEstado(sucursal);

            marker.setIcon(estado.icono);

            marker.setPopupContent(
                contenidoPopup(sucursal, estado)
            );

        });
    }

    setInterval(actualizarMarcadores, 30000);

    document.addEventListener("visibilitychange", () => {

        if (!document.hidden) {
            actualizarMarcadores();
        }

    });

    // ================= LEYENDA =================

    const leyenda = L.control({
        position: "bottomleft"
    });

    leyenda.onAdd = function () {

        const div = L.DomUtil.create("div");

        div.style.cssText = `
            background:rgba(255,255,255,.96);
            padding:10px 12px;
            border-radius:10px;
            box-shadow:0 3px 12px rgba(0,0,0,.15);
            color:#172334;
            font-size:11px;
            line-height:1.8;
        `;

        div.innerHTML = `
            <strong>UVAN BATTERY</strong><br>
            <span style="color:#15803d">●</span> Abierto<br>
            <span style="color:#c27803">●</span> Abre o cierra pronto<br>
            <span style="color:#dc2626">●</span> Cerrado
        `;

        return div;
    };

    leyenda.addTo(map);

});

// ==========================================================
// FIN — MAPA UVAN BATTERY v3
// ==========================================================
