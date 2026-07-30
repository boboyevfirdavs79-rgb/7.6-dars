import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { SessionDoc, SessionDocument } from '../schemas/session.schema';
import { UserStatDoc, UserStatDocument } from '../schemas/user-stat.schema';
import { UserSession, Question } from '../interfaces/session.interface';

@Injectable()
export class SessionService {
  constructor(
    @InjectModel(SessionDoc.name)
    private readonly sessionModel: Model<SessionDocument>,
    @InjectModel(UserStatDoc.name)
    private readonly userStatModel: Model<UserStatDocument>,
  ) {}

  async createNewSession(
    chatId: number,
    firstPackage: Question[],
  ): Promise<UserSession> {
    const session = await this.sessionModel.findOneAndUpdate(
      { chatId },
      {
        chatId,
        packageNumber: 1,
        questions: firstPackage,
        currentQuestionIndex: 0,
        packageCorrect: 0,
        packageWrong: 0,
        totalCorrect: 0,
        totalWrong: 0,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return this.toPlain(session);
  }

  async getSession(chatId: number): Promise<UserSession | undefined> {
    const session = await this.sessionModel.findOne({ chatId });
    return session ? this.toPlain(session) : undefined;
  }

  async startNextPackage(
    chatId: number,
    newQuestions: Question[],
  ): Promise<UserSession | undefined> {
    const session = await this.sessionModel.findOneAndUpdate(
      { chatId },
      {
        $inc: { packageNumber: 1 },
        $set: {
          questions: newQuestions,
          currentQuestionIndex: 0,
          packageCorrect: 0,
          packageWrong: 0,
        },
      },
      { new: true },
    );
    return session ? this.toPlain(session) : undefined;
  }

  async registerAnswer(
    chatId: number,
    isCorrect: boolean,
  ): Promise<UserSession | undefined> {
    const inc: Record<string, number> = { currentQuestionIndex: 1 };
    if (isCorrect) {
      inc.packageCorrect = 1;
      inc.totalCorrect = 1;
    } else {
      inc.packageWrong = 1;
      inc.totalWrong = 1;
    }

    const session = await this.sessionModel.findOneAndUpdate(
      { chatId },
      { $inc: inc },
      { new: true },
    );
    return session ? this.toPlain(session) : undefined;
  }

  // Aktiv sessiyani tugatadi va uning natijalarini umrbod statistikaga qo'shadi.
  async clearSession(chatId: number): Promise<void> {
    const session = await this.sessionModel.findOne({ chatId });

    if (session) {
      await this.userStatModel.findOneAndUpdate(
        { chatId },
        {
          $inc: {
            lifetimeCorrect: session.totalCorrect,
            lifetimeWrong: session.totalWrong,
            packagesCompleted: session.packageNumber,
          },
        },
        { upsert: true },
      );
    }

    await this.sessionModel.deleteOne({ chatId });
  }

  async getLifetimeStats(chatId: number): Promise<UserStatDoc | null> {
    return this.userStatModel.findOne({ chatId }).lean();
  }

  private toPlain(doc: SessionDocument): UserSession {
    return {
      chatId: doc.chatId,
      packageNumber: doc.packageNumber,
      questions: doc.questions as Question[],
      currentQuestionIndex: doc.currentQuestionIndex,
      packageCorrect: doc.packageCorrect,
      packageWrong: doc.packageWrong,
      totalCorrect: doc.totalCorrect,
      totalWrong: doc.totalWrong,
    };
  }
}
