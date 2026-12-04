
// ==========================================================
// UVAN BATTERY — SERVICE WORKER v6
// Diciembre 2026 | Actualización de caché
// ==========================================================

const CACHE_NAME = "uvanbattery-v6-navidad-2026";

const urlsToCache = [
    "/styles.css?v=8",
    "/menu.css?v=1",
    "/script.js?v=9",
    "/menu.js?v=1",
    "/buscador.js?v=1",
    "/mapa.js?v=3",
    "/manifest.webmanifest",
    "/favicon.ico",
    "/favicon-32x32.png",
    "/favicon-16x16.png",
    "/apple-touch-icon.png",
    "/logo-navidad.png",
    "/1000056332.png?v=2",
    "/1000076225.png",
    "/pin-verde.png",
    "/pin-naranja.png",
    "/pin-rojo.png"
];

// ================= INSTALACIÓN =================

self.addEventListener("install", event => {

    event.waitUntil(

        caches.open(CACHE_NAME)

            .then(async cache => {

                await Promise.allSettled(

                    urlsToCache.map(async url => {

                        try {

                            const response = await fetch(url, {
                                cache: "reload"
                            });

                            if (response.ok) {
                                await cache.put(url, response);
                            }

                        } catch (error) {

                            console.warn(
                                "No se pudo almacenar:",
                                url
                            );

                        }

                    })

                );

            })

            .then(() => self.skipWaiting())

    );

});

// ================= ACTIVACIÓN =================

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys()

            .then(keys => {

                return Promise.all(

                    keys

                        .filter(key =>
                            key.startsWith("uvanbattery-") &&
                            key !== CACHE_NAME
                        )

                        .map(key => caches.delete(key))

                );

            })

            .then(() => self.clients.claim())

    );

});

// ================= SOLICITUDES =================

self.addEventListener("fetch", event => {

    const request = event.request;

    const url = new URL(request.url);

    // Solo solicitudes GET

    if (request.method !== "GET") return;

    // No intervenir en servicios externos

    if (url.origin !== self.location.origin) return;

    // HTML siempre actualizado desde internet

    if (
        request.mode === "navigate" ||
        request.destination === "document"
    ) {

        event.respondWith(

            fetch(request, {
                cache: "no-store"
            })

            .catch(() => {

                return new Response(

                    `<!DOCTYPE html>
                    <html lang="es">
                    <head>
                        <meta charset="UTF-8">
                        <meta name="viewport"
                        content="width=device-width, initial-scale=1.0">
                        <title>UVAN BATTERY</title>
                    </head>

                    <body style="
                        background:#071426;
                        color:#ffffff;
                        font-family:Arial,sans-serif;
                        text-align:center;
                        padding:60px 20px;
                    ">

                        <h1>🔋 UVAN BATTERY</h1>

                        <h2>Sin conexión a internet</h2>

                        <p>
                            Verifica tu conexión para continuar.
                        </p>

                        <button
                            onclick="location.reload()"
                            style="
                                background:#b91c2b;
                                color:white;
                                padding:15px 25px;
                                border:0;
                                border-radius:12px;
                                font-size:16px;
                                cursor:pointer;
                            "
                        >
                            Intentar nuevamente
                        </button>

                    </body>
                    </html>`,

                    {
                        status: 503,
                        headers: {
                            "Content-Type":
                                "text/html; charset=UTF-8"
                        }
                    }

                );

            })

        );

        return;
    }

    // Actualizar CSS y JavaScript desde internet

    if (
        request.destination === "script" ||
        request.destination === "style"
    ) {

        event.respondWith(

            fetch(request, {
                cache: "no-cache"
            })

            .then(async response => {

                if (response.ok) {

                    try {

                        const cache = await caches.open(
                            CACHE_NAME
                        );

                        await cache.put(
                            request,
                            response.clone()
                        );

                    } catch (error) {
                        console.warn("Error de caché:", error);
                    }

                }

                return response;

            })

            .catch(async () => {

                const cache = await caches.open(CACHE_NAME);

                const cached = await cache.match(request);

                return cached || Response.error();

            })

        );

        return;
    }

    // Imágenes, logos e iconos incluidos en la caché

    const ruta = url.pathname + url.search;

    if (urlsToCache.includes(ruta)) {

        event.respondWith(

            caches.open(CACHE_NAME)

                .then(async cache => {

                    const cached = await cache.match(request);

                    if (cached) return cached;

                    const response = await fetch(request);

                    if (response.ok) {

                        try {

                            await cache.put(
                                request,
                                response.clone()
                            );

                        } catch (error) {
                            console.warn("Error de caché:", error);
                        }

                    }

                    return response;

                })

        );

    }

});

// ==========================================================
// FIN — SERVICE WORKER UVAN BATTERY v6
// ==========================================================
