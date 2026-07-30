import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class QuestionDoc {
  @Prop({ required: true })
  text: string;

  @Prop({ required: true })
  correctAnswer: number;

  @Prop({ type: [Number], required: true })
  options: number[];
}

export const QuestionSchema = SchemaFactory.createForClass(QuestionDoc);

export type SessionDocument = SessionDoc & Document;

// Faol (davom etayotgan) test sessiyasi. Bot qayta ishga tushsa ham
// foydalanuvchi qayerda to'xtagan bo'lsa o'sha yerdan davom etadi.
@Schema({ collection: 'sessions', timestamps: true })
export class SessionDoc {
  @Prop({ required: true, unique: true, index: true })
  chatId: number;

  @Prop({ required: true, default: 1 })
  packageNumber: number;

  @Prop({ type: [QuestionSchema], required: true })
  questions: QuestionDoc[];

  @Prop({ required: true, default: 0 })
  currentQuestionIndex: number;

  @Prop({ required: true, default: 0 })
  packageCorrect: number;

  @Prop({ required: true, default: 0 })
  packageWrong: number;

  @Prop({ required: true, default: 0 })
  totalCorrect: number;

  @Prop({ required: true, default: 0 })
  totalWrong: number;
}

export const SessionSchema = SchemaFactory.createForClass(SessionDoc);
