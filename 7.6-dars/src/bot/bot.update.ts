import { Update, Start, Action, Ctx, Command } from 'nestjs-telegraf';
import { Context, Markup } from 'telegraf';
import { QuestionService } from './services/question.service';
import { SessionService } from './services/session.service';
import { Question, UserSession } from './interfaces/session.interface';

const QUESTIONS_PER_PACKAGE = 10;

@Update()
export class BotUpdate {
  constructor(
    private readonly questionService: QuestionService,
    private readonly sessionService: SessionService,
  ) {}

  @Start()
  async onStart(@Ctx() ctx: Context) {
    const chatId = ctx.chat!.id;

    const firstPackage = this.questionService.generatePackage(QUESTIONS_PER_PACKAGE);
    const session = await this.sessionService.createNewSession(chatId, firstPackage);

    await ctx.reply(
      "Assalomu alaykum math test botga xush kelibsiz!"
    );

    await this.sendQuestion(ctx, session);
  }

  @Command('stats')
  async onStats(@Ctx() ctx: Context) {
    const chatId = ctx.chat!.id;
    const stats = await this.sessionService.getLifetimeStats(chatId);

    if (!stats || stats.lifetimeCorrect + stats.lifetimeWrong === 0) {
      await ctx.reply(
        "Sizda hali umumiy statistika yo'q. Test ishlash uchun /start bosing.",
      );
      return;
    }

    const total = stats.lifetimeCorrect + stats.lifetimeWrong;
    const percent = Math.round((stats.lifetimeCorrect / total) * 100);

    await ctx.reply(
      `📊 Sizning umrbod statistikangiz:\n\n` +
        `Tugatilgan bo'limlar: ${stats.packagesCompleted}\n` +
        `Jami savollar: ${total}\n` +
        `✅ To'g'ri: ${stats.lifetimeCorrect}\n` +
        `❌ Xato: ${stats.lifetimeWrong}\n` +
        `Natija: ${percent}%`,
    );
  }

  @Action(/^ans:(\d+)$/)
  async onAnswer(@Ctx() ctx: Context) {
    const chatId = ctx.chat!.id;
    const session = await this.sessionService.getSession(chatId);

    if (!session) {
      await ctx.answerCbQuery("Sessiya topilmadi. Iltimos /start bosing.");
      return;
    }
    const match = (ctx.callbackQuery as any).data.match(/^ans:(\d+)$/);
    const chosenIndex = Number(match[1]);

    const currentQuestion = session.questions[session.currentQuestionIndex];
    const chosenValue = currentQuestion.options[chosenIndex];
    const isCorrect = chosenValue === currentQuestion.correctAnswer;

    await ctx.answerCbQuery(
      isCorrect ? '✅ To\'g\'ri!' : `❌ Xato. To'g'ri javob: ${currentQuestion.correctAnswer}`,
      { show_alert: false },
    );

    try {
      await ctx.editMessageReplyMarkup(undefined);
    } catch {
    }

    const updatedSession = await this.sessionService.registerAnswer(chatId, isCorrect);
    if (!updatedSession) return;

    if (updatedSession.currentQuestionIndex < QUESTIONS_PER_PACKAGE) {
      await this.sendQuestion(ctx, updatedSession);
    } else {
      await this.sendPackageSummary(ctx, updatedSession);
    }
  }

  @Action('continue')
  async onContinue(@Ctx() ctx: Context) {
    const chatId = ctx.chat!.id;
    const nextPackage = this.questionService.generatePackage(QUESTIONS_PER_PACKAGE);
    const session = await this.sessionService.startNextPackage(chatId, nextPackage);

    if (!session) {
      await ctx.answerCbQuery("Sessiya topilmadi. Iltimos /start bosing.");
      return;
    }

    await ctx.answerCbQuery();
    await ctx.reply(` ${session.packageNumber}-toplam boshlandi!`);
    await this.sendQuestion(ctx, session);
  }

  @Action('finish')
  async onFinish(@Ctx() ctx: Context) {
    const chatId = ctx.chat!.id;
    const session = await this.sessionService.getSession(chatId);

    await ctx.answerCbQuery();

    if (session) {
      const total = session.totalCorrect + session.totalWrong;
      const percent = total > 0 ? Math.round((session.totalCorrect / total) * 100) : 0;
      await ctx.reply(
        `Test yakunlandi!\n\n` +
          `Jami bolimlar: ${session.packageNumber}\n` +
          `Jami savollar: ${total}\n` +
          `✅ To'g'ri: ${session.totalCorrect}\n` +
          `❌ Xato: ${session.totalWrong}\n` +
          `📊 Natija: ${percent}%\n\n` +
          `Umrbod statistikangizni ko'rish uchun /stats, qayta boshlash uchun /start ni bosing.`,
      );
    }

    await this.sessionService.clearSession(chatId);
  }

  private async sendQuestion(ctx: Context, session: UserSession) {
    const question: Question = session.questions[session.currentQuestionIndex];
    const questionNumber = session.currentQuestionIndex + 1;

    const buttons = question.options.map((value, index) =>
      Markup.button.callback(String(value), `ans:${index}`),
    );

    await ctx.reply(
      `${session.packageNumber}-bloim | Savol ${questionNumber}/${QUESTIONS_PER_PACKAGE}\n\n` +
        `${question.text} = ?`,
      Markup.inlineKeyboard(buttons, { columns: 2 }),
    );
  }

  private async sendPackageSummary(ctx: Context, session: UserSession) {
    const packagePercent = Math.round(
      (session.packageCorrect / QUESTIONS_PER_PACKAGE) * 100,
    );

    await ctx.reply(
      `✅ ${session.packageNumber}-bolim yakunlandi!\n\n` +
        `To'g'ri: ${session.packageCorrect}/${QUESTIONS_PER_PACKAGE}\n` +
        `Xato: ${session.packageWrong}/${QUESTIONS_PER_PACKAGE}\n` +
        `Natija: ${packagePercent}%\n\n` +
        `📈 Umumiy: ${session.totalCorrect} to'g'ri, ${session.totalWrong} xato ` +
        `(${session.packageNumber} bolim)`,
      Markup.inlineKeyboard([
        Markup.button.callback('Yana 10 ta savol', 'continue'),
        Markup.button.callback('Tugatish', 'finish'),
      ]),
    );
  }
}
