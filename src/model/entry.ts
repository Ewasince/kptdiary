import type { Diary, Entry, Thought } from './types';

export function createEntry(now: string): Entry {
  return {
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    situation: '',
    emotions: [],
    thoughts: [],
    outcomeEmotions: [],
  };
}

export function createThought(): Thought {
  return {
    id: crypto.randomUUID(),
    text: '',
    belief: null,
    response: '',
    responseBelief: null,
    beliefAfter: null,
  };
}

export type MissingField =
  | 'situation'
  | 'emotions'
  | `intensity:${string}`
  | `thought:${string}`
  | `belief:${string}`;

/** Validate on «Готово» only. Partial entries can still be autosaved and transferred. */
export function missingFields(entry: Entry): MissingField[] {
  const missing: MissingField[] = [];
  if (!entry.situation.trim()) missing.push('situation');
  if (!entry.emotions.length) missing.push('emotions');
  for (const rating of entry.emotions) {
    if (rating.intensity === null) missing.push(`intensity:${rating.name}`);
  }
  for (const thought of entry.thoughts) {
    if (thought.text.trim()) {
      if (thought.belief === null) missing.push(`belief:${thought.id}`);
    } else if (thought.belief !== null || thought.response.trim()) {
      missing.push(`thought:${thought.id}`);
    }
  }
  return missing;
}

/** An empty entry has never been anywhere else and may be removed physically. */
export function isEmptyEntry(entry: Entry): boolean {
  return (
    entry.situation.trim() === '' &&
    entry.emotions.length === 0 &&
    entry.thoughts.length === 0 &&
    entry.outcomeEmotions.length === 0
  );
}

export function touch(entry: Entry, now: string): Entry {
  return { ...entry, updatedAt: now };
}

/** Replaces the entry with the same id, or appends it when absent. */
export function replaceEntry(diary: Diary, entry: Entry): Diary {
  const exists = diary.entries.some((existing) => existing.id === entry.id);
  const entries = exists
    ? diary.entries.map((existing) => (existing.id === entry.id ? entry : existing))
    : [...diary.entries, entry];
  return { ...diary, entries };
}

/** Physical removal; soft deletion goes through `deletedAt` instead. */
export function removeEntry(diary: Diary, id: string): Diary {
  return { ...diary, entries: diary.entries.filter((entry) => entry.id !== id) };
}
