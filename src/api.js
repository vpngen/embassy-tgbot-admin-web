const BASE = '/api'

function langQuery(lang) {
  return lang && lang !== 'ru' ? `?lang=${lang}` : ''
}

function getToken() {
  return localStorage.getItem('token')
}

function setToken(token) {
  localStorage.setItem('token', token)
}

function clearToken() {
  localStorage.removeItem('token')
}

async function request(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  }

  const token = getToken()
  if (token) {
    opts.headers['Authorization'] = `Bearer ${token}`
  }

  if (body) opts.body = JSON.stringify(body)

  const res = await fetch(`${BASE}${path}`, opts)

  if (res.status === 401) {
    clearToken()
    window.location.href = '/login'
    throw new Error('unauthorized')
  }

  const data = await res.json()
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
  return data
}

export default {
  // Auth
  async login(username, password) {
    const res = await fetch(`${BASE}/login`, {
      method: 'POST',
      headers: {
        'Authorization': 'Basic ' + btoa(username + ':' + password),
        'Content-Type': 'application/json',
      },
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Login failed')
    setToken(data.token)
    return data
  },

  logout() {
    clearToken()
    window.location.href = '/login'
  },

  isAuthenticated() {
    return !!getToken()
  },

  // Flows
  listFlows() {
    return request('GET', '/flows')
  },
  getFlow(id, lang) {
    return request('GET', `/flows/${encodeURIComponent(id)}${langQuery(lang)}`)
  },
  updateFlow(id, payload, lang) {
    return request('PUT', `/flows/${encodeURIComponent(id)}${langQuery(lang)}`, payload)
  },
  deleteFlow(id) {
    return request('DELETE', `/flows/${encodeURIComponent(id)}`)
  },
  publishFlows() {
    return request('POST', '/flows/publish')
  },
  reorderButtons(flowId, stageId, from, to) {
    return request('PATCH', `/flows/${encodeURIComponent(flowId)}/stages/${encodeURIComponent(stageId)}/buttons/reorder`, { from, to })
  },

  // Decisions
  getDecisions(lang) {
    return request('GET', `/decisions${langQuery(lang)}`)
  },
  updateDecisions(payload, lang) {
    return request('PUT', `/decisions${langQuery(lang)}`, payload)
  },

  // Ministry Messages
  getMinistryMessages(lang) {
    return request('GET', `/ministry${langQuery(lang)}`)
  },
  updateMinistryMessages(payload, lang) {
    return request('PUT', `/ministry${langQuery(lang)}`, payload)
  },

  // Export
  async exportFlows() {
    const token = getToken()
    const res = await fetch(`${BASE}/flows/export`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })

    if (res.status === 401) {
      clearToken()
      window.location.href = '/login'
      throw new Error('unauthorized')
    }

    if (!res.ok) throw new Error(`HTTP ${res.status}`)

    const disposition = res.headers.get('Content-Disposition') || ''
    const match = disposition.match(/filename="?([^"]+)"?/)
    const filename = match ? match[1] : 'flows.zip'

    return { blob: await res.blob(), filename }
  },
}
