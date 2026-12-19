import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AlertController, ToastController } from '@ionic/angular';
import { OverallStats, StudyPreferences } from '../../models/vocab.model';
import { VocabularyService } from '../../services/vocabulary.service';
import { SettingsPage } from './settings.page';

describe('SettingsPage', () => {
  let dismissRole: string;
  let page: SettingsPage;

  const alertRef = {
    present: vi.fn(),
    onDidDismiss: vi.fn(() => Promise.resolve({ role: dismissRole })),
  };
  const toastRef = { present: vi.fn() };
  const alertController = {
    create: vi.fn(() => Promise.resolve(alertRef)),
  };
  const toastController = {
    create: vi.fn(() => Promise.resolve(toastRef)),
  };
  const vocabularyService = {
    preferencesSignal: signal<StudyPreferences>({
      prioritizeUnlearnedInSwipe: true,
      shuffleSwipeDeck: false,
      autoAdvanceQuiz: true,
    }),
    overallStats: signal<OverallStats>({
      total: 10,
      memorized: 3,
      learning: 2,
      newCount: 5,
      percent: 30,
    }),
    updatePreferences: vi.fn(),
    resetProgressByStatus: vi.fn(),
    resetAllProgress: vi.fn(),
  };

  beforeEach(async () => {
    dismissRole = 'cancel';
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [SettingsPage],
      providers: [
        { provide: AlertController, useValue: alertController },
        { provide: ToastController, useValue: toastController },
        { provide: VocabularyService, useValue: vocabularyService },
      ],
    }).compileComponents();

    page = TestBed.createComponent(SettingsPage).componentInstance;
  });

  it('does not reset or show a toast when the alert is cancelled', async () => {
    await page.confirmReset('memorized');

    expect(vocabularyService.resetProgressByStatus).not.toHaveBeenCalled();
    expect(vocabularyService.resetAllProgress).not.toHaveBeenCalled();
    expect(toastController.create).not.toHaveBeenCalled();
  });

  it.each([
    { scope: 'memorized' as const, count: 3 },
    { scope: 'learning' as const, count: 2 },
    { scope: 'all' as const, count: 5 },
  ])('resets $scope only after destructive confirmation', async ({ scope, count }) => {
    dismissRole = 'destructive';

    await page.confirmReset(scope);

    expect(alertController.create).toHaveBeenCalledWith(
      expect.objectContaining({
        header: 'Emin misiniz?',
        message: expect.stringMatching(new RegExp(`${count} kelimenin.*geri alınamaz`)),
        buttons: expect.arrayContaining([
          expect.objectContaining({ text: 'İptal', role: 'cancel' }),
          expect.objectContaining({ text: 'Evet, Sıfırla', role: 'destructive' }),
        ]),
      })
    );

    if (scope === 'all') {
      expect(vocabularyService.resetAllProgress).toHaveBeenCalledOnce();
    } else {
      expect(vocabularyService.resetProgressByStatus).toHaveBeenCalledWith(scope);
    }
    expect(toastController.create).toHaveBeenCalledWith(
      expect.objectContaining({ duration: 2000, position: 'bottom' })
    );
    expect(toastRef.present).toHaveBeenCalledOnce();
  });
});

describe('VocabularyService status reset', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('resets the selected status while preserving other progress and updating stats', () => {
    const service = new VocabularyService();
    const [memorizedWord, learningWord, newWord] = service.allWords();
    service.batchUpdateWordStatus([
      { id: memorizedWord.id, status: 'memorized' },
      { id: learningWord.id, status: 'learning' },
    ]);

    service.resetProgressByStatus('memorized');

    expect(service.getWordById(memorizedWord.id)?.status).toBe('new');
    expect(service.getWordById(learningWord.id)?.status).toBe('learning');
    expect(service.getWordById(newWord.id)?.status).toBe('new');
    expect(service.overallStats().memorized).toBe(0);
    expect(service.overallStats().learning).toBe(1);
  });
});
