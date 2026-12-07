export function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
}

function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '')
  if (!w) return 0
  const matches = w.match(/[aeiouy]+/g)
  let count = matches ? matches.length : 1
  if (w.endsWith('e') && count > 1) count -= 1
  return Math.max(count, 1)
}

/** A simplified Flesch Reading Ease approximation, clamped to 0–100. */
export function readabilityScore(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean)
  const sentences = splitSentences(text)
  if (words.length === 0 || sentences.length === 0) return 0

  const syllables = words.reduce((sum, w) => sum + countSyllables(w), 0)
  const wordsPerSentence = words.length / sentences.length
  const syllablesPerWord = syllables / words.length

  const raw = 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord
  return Math.max(0, Math.min(100, Math.round(raw)))
}

export function estimateReadingTimeMinutes(wordCount: number): number {
  return Math.max(1, Math.round(wordCount / 200))
}
