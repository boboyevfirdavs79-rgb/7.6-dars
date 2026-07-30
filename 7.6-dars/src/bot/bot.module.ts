import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TelegrafModule } from 'nestjs-telegraf';
import { MongooseModule } from '@nestjs/mongoose';
import { BotUpdate } from './bot.update';
import { QuestionService } from './services/question.service';
import { SessionService } from './services/session.service';
import { SessionDoc, SessionSchema } from './schemas/session.schema';
import { UserStatDoc, UserStatSchema } from './schemas/user-stat.schema';

@Module({
  imports: [
    TelegrafModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        token: config.get<string>('BOT_TOKEN')!,
      }),
    }),
    MongooseModule.forFeature([
      { name: SessionDoc.name, schema: SessionSchema },
      { name: UserStatDoc.name, schema: UserStatSchema },
    ]),
  ],
  providers: [BotUpdate, QuestionService, SessionService],
})
export class BotModule {}
