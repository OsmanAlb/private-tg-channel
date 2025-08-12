import {MyContext} from "../types/types";
import {bot} from '../bot'
import { User } from '../models/User'
import { trialKeyboard, paymentKeyboard } from "../utils/keyboards"
import mongoose from "mongoose";

export const setupRegistrationHandler = async (ctx: MyContext) => {
        const text = ctx.message.text.trim();
        if (!ctx.session.step) return;
        try {
            if (ctx.session.step === "parent") {// Парсинг данных родителя
                const [fullName, phone] = parseUserData(text);
                // Сохранение в сессию
                ctx.session.parent = { fullName, phone };
                ctx.session.step = "child";
                await ctx.reply(
                    "Отлично! Теперь мне нужны ФИО и номер телефона ребенка, чтобы добавить его в чат.\n\n" +
                    "Напишите ФИО и номер телефона ребенка\n\n" +
                    "Пример: Иванов Петр Иванович 79123456780"
                );
            } else if (ctx.session.step === "child" && ctx.session.parent) {// Парсинг данных ребенка
                const [childFullName, childPhone] = parseUserData(text);
                const userData: Omit<IUser, keyof mongoose.Document | "createdAt" | "updatedAt"> = {
                    telegramId: ctx.from.id,
                    chatId: ctx.chat.id,
                    firstName: ctx.from.first_name,
                    username: ctx.from.username,
                    parent: ctx.session.parent,
                    child: {
                        fullName: childFullName,
                        phone: childPhone
                    },
                }

                const newUser = new User(userData);
                await newUser.save();

                ctx.session = {}; // Сброс сессии

                await ctx.reply("✅ Данные успешно сохранены! Ребенок будет добавлен в чат.\n\n" +
                    "Теперь вы можете активировать пробный период:",
                    { reply_markup: trialKeyboard }
                )
            }
        } catch (error) {
            console.error(error);
            await ctx.reply("❌ Ошибка формата данных. Пожалуйста, введите данные в формате:\n\nФИО Телефон\n\nПример: Иванова Мария Петровна 79123456789");
        }
}


function parseUserData(text: string): [string, string] {
    const parts = text.split(/\s+/).filter(p => p);
    if (parts.length < 4) throw new Error("Недостаточно данных");

    const phone = parts.pop()!;
    const fullName = parts.join(" ");

    if (!/^[7|8]\d{10}$/.test(phone)) throw new Error("Неверный формат телефона");

    return [fullName, phone.replace(/^8/, "7")];
}