import { Component, computed, DestroyRef, inject, input, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { CategoryId, Word } from '../../models/vocab.model';
import { VocabularyService } from '../../services/vocabulary.service';

interface QuizQuestion {
  word: Word;
  questionType: 'term-to-tr' | 'tr-to-term' | 'definition-to-term';
  prompt: string;
  options: string[];
  correctAnswer: string;
}

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonContent,
  ],
  templateUrl: './quiz.page.html',
  styleUrl: './quiz.page.css',
})
export class QuizPage implements OnInit {
  readonly categoryId = input.required<string>();

  private readonly vocabService = inject(VocabularyService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly mode = signal<'all' | 'unlearned'>('all');

  ngOnInit(): void {
    this.route.queryParamMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        this.mode.set(params.get('mode') === 'unlearned' ? 'unlearned' : 'all');
        this.initQuiz();
      });
  }

  readonly category = computed(() => this.vocabService.getCategory(this.categoryId() as CategoryId));

  readonly questions = signal<QuizQuestion[]>([]);
  readonly currentIndex = signal<number>(0);
  readonly selectedOption = signal<string | null>(null);
  readonly isAnswered = signal<boolean>(false);
  readonly score = signal<number>(0);
  readonly quizCompleted = signal<boolean>(false);
  readonly incorrectWords = signal<Word[]>([]);

  readonly currentQuestion = computed<QuizQuestion | null>(() => {
    return this.questions()[this.currentIndex()] ?? null;
  });

  readonly successPercent = computed<number>(() => {
    const total = this.questions().length;
    if (total === 0) return 0;
    return Math.round((this.score() / total) * 100);
  });

  private initQuiz(): void {
    const catId = this.categoryId() as CategoryId;
    const allWords = this.vocabService.getWordsByCategory(catId);
    const modeVal = this.mode();

    let pool = allWords;
    if (modeVal === 'unlearned') {
      pool = allWords.filter((w) => w.status === 'learning');
    }

    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const selectedWords = shuffled;

    const generatedQuestions: QuizQuestion[] = selectedWords.map((word) => {
      const qTypes: ('term-to-tr' | 'tr-to-term' | 'definition-to-term')[] = [
        'term-to-tr',
        'tr-to-term',
        'definition-to-term',
      ];
      const qType = qTypes[Math.floor(Math.random() * qTypes.length)];

      let prompt = '';
      let correctAnswer = '';
      let distractorsPool: string[] = [];

      if (qType === 'term-to-tr') {
        prompt = `"${word.term}" (${word.relatedCommand}) teriminin Türkçe manası nedir?`;
        correctAnswer = word.translation;
        distractorsPool = allWords.filter((w) => w.id !== word.id).map((w) => w.translation);
      } else if (qType === 'tr-to-term') {
        prompt = `"${word.translation}" anlamına gelen Linux terimi hangisidir?`;
        correctAnswer = word.term;
        distractorsPool = allWords.filter((w) => w.id !== word.id).map((w) => w.term);
      } else {
        prompt = `Tanımı: "${word.manDefinition}" olan terim hangisidir?`;
        correctAnswer = word.term;
        distractorsPool = allWords.filter((w) => w.id !== word.id).map((w) => w.term);
      }

      const shuffledDistractors = [...distractorsPool].sort(() => 0.5 - Math.random());
      const chosenDistractors = shuffledDistractors.slice(0, 3);

      const options = [correctAnswer, ...chosenDistractors].sort(() => 0.5 - Math.random());

      return {
        word,
        questionType: qType,
        prompt,
        options,
        correctAnswer,
      };
    });

    this.questions.set(generatedQuestions);
    this.currentIndex.set(0);
    this.selectedOption.set(null);
    this.isAnswered.set(false);
    this.score.set(0);
    this.quizCompleted.set(false);
    this.incorrectWords.set([]);
  }

  selectOption(option: string): void {
    if (this.isAnswered()) return;

    this.selectedOption.set(option);
    this.isAnswered.set(true);

    const q = this.currentQuestion();
    if (!q) return;

    const isCorrect = option === q.correctAnswer;
    if (isCorrect) {
      this.score.update((s) => s + 1);
      if (q.word.status !== 'memorized') {
        this.vocabService.updateWordStatus(q.word.id, 'memorized');
      }
    } else {
      this.vocabService.updateWordStatus(q.word.id, 'learning');
      this.incorrectWords.update((list) => [...list, q.word]);
    }
  }

  nextQuestion(): void {
    const nextIdx = this.currentIndex() + 1;
    if (nextIdx < this.questions().length) {
      this.currentIndex.set(nextIdx);
      this.selectedOption.set(null);
      this.isAnswered.set(false);
    } else {
      this.quizCompleted.set(true);
    }
  }

  restartQuiz(): void {
    this.initQuiz();
  }
}
