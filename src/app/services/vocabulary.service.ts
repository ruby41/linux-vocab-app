import { computed, inject, Injectable, signal } from '@angular/core';
import { CATEGORIES } from '../data/categories.data';
import { INITIAL_WORD_SEEDS } from '../data/words.data';
import {
  Category,
  CategoryId,
  CategoryStats,
  OverallStats,
  StudyPreferences,
  Word,
  WordSeed,
  WordStatus,
} from '../models/vocab.model';

const STORAGE_KEY_PROGRESS = 'linuxterm_word_progress_v1';
const STORAGE_KEY_PREFS = 'linuxterm_preferences_v1';

@Injectable({
  providedIn: 'root',
})
export class VocabularyService {
  private readonly defaultPreferences: StudyPreferences = {
    prioritizeUnlearnedInSwipe: true,
    shuffleSwipeDeck: false,
    autoAdvanceQuiz: true,
  };

  private readonly wordSeedsSignal = signal<WordSeed[]>(INITIAL_WORD_SEEDS);
  private readonly progressMapSignal = signal<Record<string, WordStatus>>(this.loadProgress());
  readonly preferencesSignal = signal<StudyPreferences>(this.loadPreferences());

  readonly categories = CATEGORIES;

  // Fully hydrated word list merging seeds with user progress
  readonly allWords = computed<Word[]>(() => {
    const seeds = this.wordSeedsSignal();
    const progress = this.progressMapSignal();
    return seeds.map((seed) => ({
      ...seed,
      status: progress[seed.id] ?? 'new',
    }));
  });

  // Overall dashboard statistics
  readonly overallStats = computed<OverallStats>(() => {
    const words = this.allWords();
    const total = words.length;
    let memorized = 0;
    let learning = 0;
    let newCount = 0;

    for (const w of words) {
      if (w.status === 'memorized') memorized++;
      else if (w.status === 'learning') learning++;
      else newCount++;
    }

    const percent = total > 0 ? Math.round((memorized / total) * 100) : 0;
    return { total, memorized, learning, newCount, percent };
  });

  // Category stats dictionary
  readonly categoryStats = computed<Record<CategoryId, CategoryStats>>(() => {
    const words = this.allWords();
    const result: Partial<Record<CategoryId, CategoryStats>> = {};

    for (const cat of this.categories) {
      result[cat.id] = {
        total: 0,
        memorized: 0,
        learning: 0,
        newCount: 0,
        remaining: 0,
        percent: 0,
      };
    }

    for (const w of words) {
      const stats = result[w.categoryId];
      if (!stats) continue;
      stats.total++;
      if (w.status === 'memorized') stats.memorized++;
      else if (w.status === 'learning') stats.learning++;
      else stats.newCount++;
    }

    for (const cat of this.categories) {
      const stats = result[cat.id]!;
      stats.remaining = stats.learning + stats.newCount;
      stats.percent = stats.total > 0 ? Math.round((stats.memorized / stats.total) * 100) : 0;
    }

    return result as Record<CategoryId, CategoryStats>;
  });

  getCategory(id: CategoryId): Category | undefined {
    return this.categories.find((c) => c.id === id);
  }

  getWordsByCategory(categoryId: CategoryId): Word[] {
    return this.allWords().filter((w) => w.categoryId === categoryId);
  }

  getWordById(id: string): Word | undefined {
    return this.allWords().find((w) => w.id === id);
  }

  updateWordStatus(wordId: string, status: WordStatus): void {
    const current = { ...this.progressMapSignal() };
    current[wordId] = status;
    this.progressMapSignal.set(current);
    this.saveProgress(current);
  }

  batchUpdateWordStatus(updates: { id: string; status: WordStatus }[]): void {
    const current = { ...this.progressMapSignal() };
    for (const u of updates) {
      current[u.id] = u.status;
    }
    this.progressMapSignal.set(current);
    this.saveProgress(current);
  }

  resetCategoryProgress(categoryId: CategoryId): void {
    const words = this.getWordsByCategory(categoryId);
    const current = { ...this.progressMapSignal() };
    for (const w of words) {
      delete current[w.id];
    }
    this.progressMapSignal.set(current);
    this.saveProgress(current);
  }

  resetProgressByStatus(status: 'memorized' | 'learning'): void {
    const current = { ...this.progressMapSignal() };
    for (const [wordId, wordStatus] of Object.entries(current)) {
      if (wordStatus === status) delete current[wordId];
    }
    this.progressMapSignal.set(current);
    this.saveProgress(current);
  }

  resetAllProgress(): void {
    this.progressMapSignal.set({});
    try {
      localStorage.removeItem(STORAGE_KEY_PROGRESS);
    } catch {
      // ignore storage error
    }
  }

  updatePreferences(patch: Partial<StudyPreferences>): void {
    const updated = { ...this.preferencesSignal(), ...patch };
    this.preferencesSignal.set(updated);
    try {
      localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }

  private loadProgress(): Record<string, WordStatus> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PROGRESS);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  private saveProgress(data: Record<string, WordStatus>): void {
    try {
      localStorage.setItem(STORAGE_KEY_PROGRESS, JSON.stringify(data));
    } catch {
      // storage quota or disabled
    }
  }

  private loadPreferences(): StudyPreferences {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PREFS);
      return raw ? { ...this.defaultPreferences, ...JSON.parse(raw) } : this.defaultPreferences;
    } catch {
      return this.defaultPreferences;
    }
  }
}
