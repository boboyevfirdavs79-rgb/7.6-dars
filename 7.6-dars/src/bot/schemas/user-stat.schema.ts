import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserStatDocument = UserStatDoc & Document;

// Foydalanuvchining umrbod (butun vaqt davomidagi) statistikasi.
// "Tugatish" bosilganda ham, bot qayta ishga tushirilganda ham o'chmaydi.
@Schema({ collection: 'user_stats', timestamps: true })
export class UserStatDoc {
  @Prop({ required: true, unique: true, index: true })
  chatId: number;

  @Prop({ required: true, default: 0 })
  lifetimeCorrect: number;

  @Prop({ required: true, default: 0 })
  lifetimeWrong: number;

  @Prop({ required: true, default: 0 })
  packagesCompleted: number;
}

export const UserStatSchema = SchemaFactory.createForClass(UserStatDoc);
