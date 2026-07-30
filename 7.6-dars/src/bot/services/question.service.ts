import { Injectable } from '@nestjs/common';
import { Question } from '../interfaces/session.interface';

const OPERATORS = ['+', '-', '*'] as const;
const QUESTIONS_PER_PACKAGE = 10;
const OPTIONS_COUNT = 4;

@Injectable()
export class QuestionService {
  generatePackage(count: number = QUESTIONS_PER_PACKAGE): Question[] {
    const questions: Question[] = [];
    for (let i = 0; i < count; i++) {
      questions.push(this.generateQuestion());
    }
    return questions;
  }

  private generateQuestion(): Question {
    const operator = OPERATORS[this.randomInt(0, OPERATORS.length - 1)];

    let a = this.randomInt(1, 20);
    let b = this.randomInt(1, 20);

    if (operator === '-' && a < b) {
      [a, b] = [b, a];
    }
    if (operator === '*') {
      a = this.randomInt(1, 12);
      b = this.randomInt(1, 12);
    }

    const correctAnswer = this.calculate(a, b, operator);
    const options = this.generateOptions(correctAnswer);

    return {
      text: `${a} ${operator} ${b}`,
      correctAnswer,
      options,
    };
  }

  private calculate(a: number, b: number, operator: (typeof OPERATORS)[number]): number {
    switch (operator) {
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '*':
        return a * b;
    }
  }

  private generateOptions(correctAnswer: number): number[] {
    const options = new Set<number>([correctAnswer]);

    while (options.size < OPTIONS_COUNT) {
      const offset = this.randomInt(-5, 5);
      const candidate = correctAnswer + (offset === 0 ? 1 : offset);
      if (candidate >= 0) {
        options.add(candidate);
      }
    }

    return this.shuffle(Array.from(options));
  }

  private shuffle<T>(arr: T[]): T[] {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = this.randomInt(0, i);
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  private randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
}
