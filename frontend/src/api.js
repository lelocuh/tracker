const API_URL = 'http://127.0.0.1:8000'

export async function checkHealth() {
  const response = await fetch(`${API_URL}/health`)
  const data = await response.json()
  return data.status
}

export async function getActiveSession() {
  const response = await fetch(`${API_URL}/sessions/active`)
  if (response.status === 404) return null
  return response.json()
}

export async function startSession(subject, topic) {
  const response = await fetch(`${API_URL}/sessions/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subject, topic: topic || null }),
  })
  if (!response.ok) throw new Error('No se pudo iniciar la sesión')
  return response.json()
}


export async function getTodayStats() {
  const response = await fetch(`${API_URL}/stats/today`)
  return response.json()
}

export async function stopSession(notes) {
  const response = await fetch(`${API_URL}/sessions/stop`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ notes: notes || null }),
  })
  if (!response.ok) throw new Error('No se pudo detener la sesión')
  return response.json()
}