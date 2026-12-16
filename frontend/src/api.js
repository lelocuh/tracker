export const API_URL = import.meta.env.VITE_API_URL || 'https://d2p9ne0x34qda0.cloudfront.net'  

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

export async function startSession(subject, topic, energy) {
  const response = await fetch(`${API_URL}/sessions/start`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ subject, topic: topic || null, energy }),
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

export async function getSessions() {
  const response = await fetch(`${API_URL}/sessions`)
  return response.json()
}

export async function updateSession(id, changes) {
  const response = await fetch(`${API_URL}/sessions/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  })
  if (!response.ok) throw new Error('No se pudo actualizar la sesión')
  return response.json()
}

export async function deleteSession(id) {
  const response = await fetch(`${API_URL}/sessions/${id}`, { method: 'DELETE' })
  if (!response.ok) throw new Error('No se pudo borrar la sesión')
}

export async function getWeekStats() {
  const response = await fetch(`${API_URL}/stats/week`)
  return response.json()
}

export async function getRangeStats(start, end) {
  const params = new URLSearchParams({ start, end })
  const response = await fetch(`${API_URL}/stats/range?${params}`)
  if (!response.ok) throw new Error('No se pudo cargar el mapa de calor')
  return response.json()
}

export async function getProfile() {
  const response = await fetch(`${API_URL}/profile`)
  if (!response.ok) throw new Error('No se pudo cargar el perfil')
  return response.json()
}

export async function updateProfile(changes) {
  const response = await fetch(`${API_URL}/profile`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  })
  if (!response.ok) throw new Error('No se pudo guardar el perfil')
  return response.json()
}

export async function uploadProfilePhoto(file) {
  const formData = new FormData()
  formData.append('file', file)
  const response = await fetch(`${API_URL}/profile/photo`, { method: 'POST', body: formData })
  if (!response.ok) throw new Error('No se pudo subir la foto. Usa JPG, PNG o WEBP de 2 MB o menos.')
  return response.json()
}

export async function getLevel() {
  const response = await fetch(`${API_URL}/stats/level`)
  if (!response.ok) throw new Error('No se pudo cargar el nivel')
  return response.json()
}

export async function getMissions() {
  const response = await fetch(`${API_URL}/missions`)
  if (!response.ok) throw new Error('No se pudieron cargar las misiones')
  return response.json()
}

export async function createMission(title, subject) {
  const response = await fetch(`${API_URL}/missions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, subject }),
  })
  if (!response.ok) throw new Error('No se pudo crear la misión')
  return response.json()
}

export async function updateMission(id, completed) {
  const response = await fetch(`${API_URL}/missions/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed }),
  })
  if (!response.ok) throw new Error('No se pudo actualizar la misión')
  return response.json()
}