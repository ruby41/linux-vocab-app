export type WordStatus = 'new' | 'learning' | 'memorized';

export type CategoryId =
  | 'man-page'
  | 'exam-verbs'
  | 'storage-lvm'
  | 'users-perms'
  | 'processes-systemd'
  | 'network-firewall'
  | 'selinux-crypto'
  | 'text-shell'
  | 'packages-boot'
  | 'containers';

export interface Word {
  id: string;
  categoryId: CategoryId;
  term: string;
  phonetics: string;
  partOfSpeech: string;
  translation: string;
  manDefinition: string;
  manExample: string;
  manExampleTr: string;
  relatedCommand: string;
  status: WordStatus;
}

export type WordSeed = Omit<Word, 'status'>;

export interface Category {
  id: CategoryId;
  order: number;
  title: string;
  subtitle: string;
  tag: string;
  icon: string;
}

export interface CategoryStats {
  total: number;
  memorized: number;
  learning: number;
  newCount: number;
  remaining: number;
  percent: number;
}

export interface OverallStats {
  total: number;
  memorized: number;
  learning: number;
  newCount: number;
  percent: number;
}

export interface StudyPreferences {
  prioritizeUnlearnedInSwipe: boolean;
  shuffleSwipeDeck: boolean;
  autoAdvanceQuiz: boolean;
}
