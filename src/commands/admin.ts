import { User } from "../models/User.js";
import { MyContext } from "../types/types.js";
import { ADMINS } from "../env";
import {InlineKeyboard} from "grammy"
import {bot} from "../bot";


export const admin = async (ctx: MyContext) => {
    const telegramId = ctx.from?.id;
    if(!telegramId) return;

    if (ADMINS.includes(telegramId)) {
        console.log(`Пользователь ${telegramId} является админом. Доступ разрешен!`);

        const keyboard = new InlineKeyboard()
            .text("Получить чек пользователя", "user_receipt")
            .row()
            .text("Получить данные пользователя", "user_info");

        await ctx.reply("Выберите действие:", { reply_markup: keyboard });

        await ctx.replyWithPhoto(`https://i.pinimg.com/originals/84/5a/0e/845a0e58356a48c88ccfb66ffa5d9f4e.jpg`, {caption: `Данные`})
        return;
    }

    console.log(`Пользователь ${telegramId} НЕ админ. Показываем контент...`);

    const user = await User.findOne({ telegramId });

    if (user) {
        await ctx.replyWithPhoto(`https://i.imgur.com/BF8kqQo.jpeg`, { caption: "Вам не стоит сюда заходить" })
    } else {
        await ctx.replyWithPhoto(`https://i.imgur.com/BF8kqQo.jpeg`, { caption: "Вам не стоит сюда заходить" })
    }
};




//https://i.pinimg.com/736x/36/83/ https://i.pinimg.com/736x/36/83/ca/3683ca7645e645bc563f15eb10296c49.jpgca/3683ca7645e645bc563f15eb10296c49.jpg
//https://i.pinimg.com/originals/29/34/f9/2934f9d5fbe75a9c5bc9df4f72b20888.jpg