import {User} from "../models/User.js";
import {MyContext} from "../types/types.js";
import { trialKeyboard } from "../utils/keyboards.js"

export const start = async (ctx: MyContext) => {
    const telegramId = ctx.from?.id;
    const username = ctx.from?.username;
    if (!telegramId) return;

    const user = await User.findOne({ telegramId });

    if (user) {
        await ctx.reply("✅ Данные успешно сохранены! Ребенок будет добавлен в чат.\n\n" +
            "Теперь вы можете активировать пробный период:",
            { reply_markup: trialKeyboard }
        )
    } else {
        ctx.session.step = "parent";
        await ctx.reply(
            "Добро пожаловать в клуб “Развиваемся вместе”! 🎉\n\n" +
            "Для начала давайте познакомимся!\n\n" +
            "Напишите ваше ФИО и номер телефона\n\n" +
            "Пример: Иванов Иван Иванович 79123456789"
        );
    };
}

