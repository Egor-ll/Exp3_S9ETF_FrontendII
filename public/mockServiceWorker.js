/* eslint-disable */


const INTEGRITY_CHECKSUM = '3d6b9f06410d179a7f7404d4bf4c3c70'
const activeClientIds = new Set()

self.addEventListener('install', function () {
  self.skipWaiting()
})

self.addEventListener('activate', function (event) {
  event.waitUntil(self.clients.claim())
})

self.addEventListener('message', async function (event) {
  const clientId = event.source.id

  if (!clientId || !self.clients) {
    return
  }

  const client = await self.clients.get(clientId)

  if (!client) {
    return
  }

  const allClients = await self.clients.matchAll({
    type: 'window',
  })

  switch (event.data) {
    case 'KEEPALIVE_REQUEST': {
      sendToClient(client, {
        type: 'KEEPALIVE_RESPONSE',
      })
      break
    }

    case 'INTEGRITY_CHECK_REQUEST': {
      sendToClient(client, {
        type: 'INTEGRITY_CHECK_RESPONSE',
        payload: INTEGRITY_CHECKSUM,
      })
      break
    }

    case 'MOCK_ACTIVATE': {
      activeClientIds.add(clientId)

      sendToClient(client, {
        type: 'MOCKING_ENABLED',
        payload: true,
      })
      break
    }

    case 'MOCK_DEACTIVATE': {
      activeClientIds.delete(clientId)
      break
    }

    case 'CLIENT_CLOSED': {
      activeClientIds.delete(clientId)

      const remainingClients = allClients.filter((client) => {
        return client.id !== clientId
      })

      // Anular su registro cuando ya no haya clientes.
      if (remainingClients.length === 0) {
        self.registration.unregister()
      }

      break
    }
  }
})

self.addEventListener('fetch', function (event) {
  const { request } = event
  const accept = request.headers.get('accept') || ''

  // Dejar pasar los eventos enviados por el servidor.
  if (accept.includes('text/event-stream')) {
    return
  }

  // Dejar pasar las solicitudes de navegación.
  if (request.mode === 'navigate') {
    return
  }

  // Abrir las herramientas de desarrollo genera una solicitud "only-if-cached"
  // que el trabajador no puede gestionar. Dejar pasar esas solicitudes.
  if (request.cache === 'only-if-cached' && request.mode !== 'same-origin') {
    return
  }

  // Dejar pasar todas las solicitudes cuando no haya clientes activos.
  // Esto evita que el trabajador sin registro gestione solicitudes
  // después de eliminarse (permanece activo hasta la siguiente recarga).
  if (activeClientIds.size === 0) {
    return
  }

  // Generar un identificador único para la solicitud.
  const requestId = Math.random().toString(16).slice(2)

  event.respondWith(
    handleRequest(event, requestId).catch((error) => {
      if (error.name === 'NetworkError') {
        console.warn(
          '[MSW] Successfully emulated a network error for the "%s %s" request.',
          request.method,
          request.url,
        )
        return
      }

      // En este punto, cualquier excepción indica un problema con la solicitud o respuesta original.
      console.error(
        `\
[MSW] Caught an exception from the "%s %s" request (%s). This is probably not a problem with Mock Service Worker. There is likely an additional logging output above.`,
        request.method,
        request.url,
        `${error.name}: ${error.message}`,
      )
    }),
  )
})

async function handleRequest(event, requestId) {
  const client = await resolveMainClient(event)
  const response = await getResponse(event, client, requestId)

  // Enviar una copia de la respuesta para los eventos del ciclo de vida "response:*".
  // Confirmar que MSW esté activo y listo para gestionar el mensaje; de lo contrario,
  // el mensaje quedaría pendiente indefinidamente.
  if (client && activeClientIds.has(client.id)) {
    ;(async function () {
      const clonedResponse = response.clone()
      sendToClient(client, {
        type: 'RESPONSE',
        payload: {
          requestId,
          type: clonedResponse.type,
          ok: clonedResponse.ok,
          status: clonedResponse.status,
          statusText: clonedResponse.statusText,
          body:
            clonedResponse.body === null ? null : await clonedResponse.text(),
          headers: Object.fromEntries(clonedResponse.headers.entries()),
          redirected: clonedResponse.redirected,
        },
      })
    })()
  }

  return response
}

// Resolver el cliente principal del evento recibido.
// El cliente que inicia una solicitud no siempre es el mismo que registró el trabajador.
// Durante la resolución de la respuesta, el trabajador debe comunicarse con el cliente que lo registró.
async function resolveMainClient(event) {
  const client = await self.clients.get(event.clientId)

  if (client?.frameType === 'top-level') {
    return client
  }

  const allClients = await self.clients.matchAll({
    type: 'window',
  })

  return allClients
    .filter((client) => {
      // Obtener únicamente los clientes que están visibles.
      return client.visibilityState === 'visible'
    })
    .find((client) => {
      // Buscar el identificador del cliente registrado en el
      // conjunto de clientes que registraron el trabajador.
      return activeClientIds.has(client.id)
    })
}

async function getResponse(event, client, requestId) {
  const { request } = event
  const clonedRequest = request.clone()

  function passthrough() {
    // Copiar la solicitud porque podría haberse utilizado previamente
    // (por ejemplo, si el cuerpo ya se leyó y envió al cliente).
    const headers = Object.fromEntries(clonedRequest.headers.entries())

    // Quitar los encabezados propios de MSW para que las solicitudes omitidas
    // cumplan la comprobación previa de CORS del servidor.
    // Gestionar los encabezados como objeto porque los encabezados "Headers"
    // de la solicitud son inmutables.
    delete headers['x-msw-bypass']

    return fetch(clonedRequest, { headers })
  }

  // Omitir la simulación cuando el cliente no esté activo.
  if (!client) {
    return passthrough()
  }

  // Omitir las solicitudes de carga inicial de la página (por ejemplo, recursos estáticos).
  // Si el cliente inmediato o principal no aparece en el mapa de clientes activos,
  // significa que MSW aún no ha enviado el evento "MOCK_ACTIVATE"
  // y todavía no está listo para gestionar solicitudes.
  if (!activeClientIds.has(client.id)) {
    return passthrough()
  }

  // Omitir las solicitudes que tengan el encabezado explícito de omisión.
  // Estas solicitudes se pueden generar con "ctx.fetch()".
  if (request.headers.get('x-msw-bypass') === 'true') {
    return passthrough()
  }

  // Notificar al cliente que se interceptó una solicitud.
  const clientMessage = await sendToClient(client, {
    type: 'REQUEST',
    payload: {
      id: requestId,
      url: request.url,
      method: request.method,
      headers: Object.fromEntries(request.headers.entries()),
      cache: request.cache,
      mode: request.mode,
      credentials: request.credentials,
      destination: request.destination,
      integrity: request.integrity,
      redirect: request.redirect,
      referrer: request.referrer,
      referrerPolicy: request.referrerPolicy,
      body: await request.text(),
      bodyUsed: request.bodyUsed,
      keepalive: request.keepalive,
    },
  })

  switch (clientMessage.type) {
    case 'MOCK_RESPONSE': {
      return respondWithMock(clientMessage.data)
    }

    case 'MOCK_NOT_FOUND': {
      return passthrough()
    }

    case 'NETWORK_ERROR': {
      const { name, message } = clientMessage.data
      const networkError = new Error(message)
      networkError.name = name

      // Rechazar una promesa de "respondWith" simula un error de red.
      throw networkError
    }
  }

  return passthrough()
}

function sendToClient(client, message) {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel()

    channel.port1.onmessage = (event) => {
      if (event.data && event.data.error) {
        return reject(event.data.error)
      }

      resolve(event.data)
    }

    client.postMessage(message, [channel.port2])
  })
}

function sleep(timeMs) {
  return new Promise((resolve) => {
    setTimeout(resolve, timeMs)
  })
}

async function respondWithMock(response) {
  await sleep(response.delay)
  return new Response(response.body, response)
}
