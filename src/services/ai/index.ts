import { generateLocal, editLocal } from './localEngine'
import { AiEditAction, AiGenerateRequest, AiProvider, AiResult, AiTone, TASKS } from './types'

export * from './types'

const ENDPOINT = (import.meta.env.VITE_AI_ENDPOINT ?? '').replace(/\/+$/, '')

const localProvider: AiProvider = {
  id: 'local',
  async generate(req) {
    // A short pause keeps the "Generating…" state visible and consistent with remote providers.
    await new Promise((resolve) => setTimeout(resolve, 450))
    return generateLocal(req)
  },
  async edit(text, action, tone) {
    await new Promise((resolve) => setTimeout(resolve, 250))
    return editLocal(text, action, tone)
  },
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${ENDPOINT}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok) throw new Error(`AI endpoint responded with ${response.status}`)
  return response.json() as Promise<T>
}

/** Talks to your own proxy (never directly to a model vendor, so no API key reaches the browser). */
const remoteProvider: AiProvider = {
  id: 'remote',
  async generate(req) {
    const data = await post<{ items?: string[]; note?: string }>('/generate', req)
    const items = Array.isArray(data.items) ? data.items.filter((i) => typeof i === 'string' && i.trim()) : []
    return { items, groups: items.map((_, i) => i), format: 'paragraph', source: 'remote', note: data.note }
  },
  async edit(text, action, tone) {
    const data = await post<{ text?: string }>('/edit', { text, action, tone })
    if (typeof data.text !== 'string') throw new Error('Malformed AI response')
    return data.text
  },
}

export const aiProvider: AiProvider = ENDPOINT ? remoteProvider : localProvider
export const aiProviderLabel = ENDPOINT ? 'Connected AI' : 'Smart Writer'
export const isRemoteAi = Boolean(ENDPOINT)

/** Generates content; falls back to the on-device writer if the remote endpoint fails. */
export async function generateContent(req: AiGenerateRequest): Promise<AiResult> {
  try {
    const result = await aiProvider.generate(req)
    return { ...result, format: TASKS.find((t) => t.id === req.task)?.format ?? result.format }
  } catch (error) {
    console.error('AI provider failed, using on-device writer', error)
    const fallback = await localProvider.generate(req)
    return { ...fallback, note: 'Your AI endpoint was unreachable, so the on-device writer was used.' }
  }
}

export async function editContent(text: string, action: AiEditAction, tone: AiTone): Promise<string> {
  try {
    return await aiProvider.edit(text, action, tone)
  } catch (error) {
    console.error('AI provider failed, using on-device writer', error)
    return localProvider.edit(text, action, tone)
  }
}
