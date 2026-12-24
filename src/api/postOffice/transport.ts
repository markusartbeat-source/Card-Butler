// Der Versand der Poststelle: Cookie, CSRF, Request-ID, JSON/FormData. Nur Transport –
// Fachliches gehört in die Themen-Ordner unter src/api/. Nur diese nutzen die
// Datei direkt, der Rest der App geht über postOffice.ts.
import { ApiError } from './apiError'
import { showErrorToast } from './errorToast'

export type PostOfficeRequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** Wird als JSON gesendet, `FormData` (z.B. eine Datei) unverändert. */
  body?: unknown
  /** Stand (Feld `version`) des Objekts, das geändert wird. Geht als If-Match
   *  mit; ist er veraltet, antwortet das Backend mit 412. */
  version?: number
  /** Fertiges ETag aus einer früheren Antwort (z.B. das einer Karte). Geht
   *  unverändert als If-Match mit; ist es veraltet, antwortet das Backend mit 412. */
  eTag?: string
  /** Status, mit denen der Aufrufer rechnet: Geworfen wird trotzdem, aber
   *  ohne Toast und Konsole (z.B. 401 bei /api/me = niemand angemeldet). */
  expectedStatuses?: number[]
  /** Kein Fehler zeigt einen Toast, z.B. bei vielen Aufrufen im Hintergrund. In
   *  der Konsole steht er trotzdem. */
  silent?: boolean
  /** Antwort als JSON, als Datei (`Blob`, z.B. ein Bild) oder nur ihr ETag. */
  responseType?: 'json' | 'blob' | 'eTag'
}

type CsrfToken = { headerName: string; token: string }

// Schutz gegen gefälschte Aufrufe fremder Seiten. Wird beim ersten
// schreibenden Aufruf geholt und im Speicher gehalten.
let csrfToken: CsrfToken | null = null

/** Schickt einen Aufruf ans Backend (relativer Pfad, Sitzungs-Cookie dabei)
 *  und liefert die Antwort als JSON oder Datei. Wirft bei Fehlern nur `ApiError`. */
async function request<ResponseBody>(
  path: string,
  {
    method = 'GET',
    body,
    version,
    eTag,
    expectedStatuses = [],
    silent = false,
    responseType = 'json',
  }: PostOfficeRequestOptions = {},
): Promise<ResponseBody> {
  // Kennzeichnet den Aufruf, damit er sich in Protokollen wiederfinden lässt.
  const requestId = crypto.randomUUID()
  const headers: Record<string, string> = {
    Accept: responseType === 'blob' ? '*/*' : 'application/json',
    'X-Request-Id': requestId,
  }
  // Bei FormData setzt der Browser den Content-Type selbst, samt Trenner
  // zwischen den Teilen.
  const requestBody = body instanceof FormData || body === undefined ? body : JSON.stringify(body)
  if (typeof requestBody === 'string') headers['Content-Type'] = 'application/json'
  // Das Backend schreibt seine Versionen als ETag in Anführungszeichen.
  if (version !== undefined) headers['If-Match'] = `"${version}"`
  if (eTag !== undefined) headers['If-Match'] = eTag
  if (method !== 'GET') {
    csrfToken ??= await request<CsrfToken>('/api/csrf')
    headers[csrfToken.headerName] = csrfToken.token
  }

  // Baut den Fehler und meldet ihn in Konsole und Toast – die einzige Stelle
  // dafür. Erwartete Status bleiben still.
  function fail(status: number, detail: string | null = null) {
    const error = new ApiError({ status, detail, method, path, requestId })
    if (!expectedStatuses.includes(status)) {
      console.error(error)
      if (!silent) showErrorToast(error)
    }
    return error
  }

  // Keine Antwort (offline, Server aus) wirft hier – das wird Status 0.
  const response = await fetch(path, {
    method,
    credentials: 'include',
    redirect: 'manual',
    headers,
    body: requestBody,
  }).catch(() => null)
  if (!response) throw fail(0)

  // Weiterleitungen des Backends (z.B. nach dem Abmelden) gelten der
  // Adresszeile, nicht diesem Aufruf: Ihnen wird nicht gefolgt, sie zählen
  // als Erfolg ohne Inhalt.
  if (response.type === 'opaqueredirect') return undefined as ResponseBody

  if (!response.ok) {
    // Nicht jede Fehlerantwort hat einen JSON-Inhalt (z.B. 502 vom Proxy).
    const problem = await response.json().catch(() => null)
    throw fail(response.status, problem?.detail ?? null)
  }

  if (responseType === 'blob') return (await response.blob()) as ResponseBody
  if (responseType === 'eTag') return (response.headers.get('ETag') ?? '') as ResponseBody

  // Manche Antworten (z.B. 204) haben keinen Inhalt.
  const responseText = await response.text()
  return (responseText ? JSON.parse(responseText) : undefined) as ResponseBody
}

/** Nach dem Abmelden aufrufen: Das Backend macht den Token dann ungültig. */
function forgetCsrfToken() {
  csrfToken = null
}

/** In den Themen-Ordnern als `postOffice.request(...)` aufrufen. */
export const postOffice = { request, forgetCsrfToken }
