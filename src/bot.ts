import {InputFile, Bot, session} from "grammy";
import fs from "fs";
import { BOT_API_KEY, ADMINS } from "./env";
import {MyContext} from "./types/types.js";
import { User} from "./models/User.js";
import { saveFileFromTelegram } from "./utils/storage.js"
import { setupRegistrationHandler } from './handlers/setupRegistrationHandler.js'
import {activateTrial} from "./handlers/trialHandler.js";
import {activateMonthlySubscription} from "./handlers/monthHandler.js";
import {start, admin} from "./commands/index.js";

export const bot = new Bot<MyContext>(BOT_API_KEY);
bot.use(session({ initial: () => ({}) }));

bot.command("start", start);
bot.command("admin", admin);
bot.command("get_pdf", async (ctx) => {
    try {
        const user = await User.findOne({ telegramId: ctx.from.id });

        if (!user || !user.files || user.files.length === 0) {
            return await ctx.reply("❌ У вас нет сохраненных PDF-файлов");
        }

        // Берём последний загруженный файл
        const lastFile = user.files[user.files.length - 1];

        // Создаём временный файл
        const tempFilePath = `./temp_${lastFile.filename}`;
        fs.writeFileSync(tempFilePath, lastFile.pdf);

        // Отправляем файл пользователю
        await ctx.replyWithDocument(new InputFile(tempFilePath), {
            caption: `Ваш файл: ${lastFile.filename}`
        });

        // Удаляем временный файл
        fs.unlinkSync(tempFilePath);

    } catch (error) {
        console.error("Ошибка при получении PDF:", error);
        await ctx.reply("❌ Произошла ошибка при получении файла");
    }
});

// Добавляем обработчик команды /receipt
bot.command("receipt", async (ctx) => {
    const telegramId = ctx.from?.id;
    if (!telegramId || !ADMINS.includes(telegramId)) {
        return ctx.reply("⛔ У вас нет прав для выполнения этой команды");
    }

    // Извлекаем username из команды
    const commandText = ctx.message?.text || "";
    const username = commandText.split(" ")[1]?.replace("@", "");

    if (!username) {
        return ctx.reply("ℹ️ Пожалуйста, укажите username пользователя:\n/receipt @username");
    }

    try {
        // Ищем пользователя в базе
        const user = await User.findOne({ username })
            .select("parent child payments trialUntil hasActiveTrial groupAccessExpires files")


        if (!user) {
            return ctx.reply(`❌ Пользователь @${username} не найден`);
        }

        if (!user.files || user.files.length === 0) {
            return ctx.reply(`📭 У пользователя @${username} нет сохраненных чеков`);
        }

        // Получаем последний чек (сортировка по дате добавления)
        const latestReceipt = [...user.files]
            .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())[0];

        // Формируем информацию о пользователе
        let userInfo = `👤 *Пользователь:* @${username}\n`;
        userInfo += `👨‍👩‍👧 *Родитель:* ${user.parent.fullName} (${user.parent.phone})\n`;

        if (user.child) {
            userInfo += `👶 *Ребенок:* ${user.child.fullName} (${user.child.phone})\n`;
        }

        userInfo += `⏳ *Пробный период:* ${user.hasActiveTrial ? "Активен" : "Не активен"}\n`;

        if (user.trialUntil) {
            userInfo += `📅 *Окончание пробного:* ${user.trialUntil.toLocaleDateString()}\n`;
        }

        if (user.groupAccessExpires) {
            userInfo += `🔑 *Доступ к группе до:* ${user.groupAccessExpires.toLocaleDateString()}`;
        }

        // Отправляем информацию о пользователе
        await ctx.reply(userInfo, { parse_mode: "Markdown" });

        const filename = latestReceipt.filename || `receipt_${username}_${Date.now()}.pdf`;
        const tempFilePath = `./temp_${filename}`;
        fs.writeFileSync(tempFilePath, latestReceipt.pdf);

        // Отправляем документ
        await ctx.replyWithDocument(
            new InputFile(tempFilePath),
            { caption: `📄 Последний чек пользователя @${username}` }
        );

        // Удаляем временный файл после отправки
        fs.unlinkSync(tempFilePath);


    } catch (error) {
        console.error(`Ошибка при запросе чека для @${username}:`, error);
        ctx.reply("⚠️ Произошла ошибка при обработке запроса");
    }
});

bot.callbackQuery("trial", async (ctx) => {
    await activateTrial(ctx);
    await ctx.answerCallbackQuery();
});

bot.callbackQuery("subscriptionPay", async (ctx) => {
    await activateMonthlySubscription(ctx);
    await ctx.answerCallbackQuery();
});

bot.callbackQuery("user_info", async (ctx) => {
    const telegramId = ctx.from?.id;
    const username = ctx.from?.username;
    if (!telegramId) return;

    if (!ADMINS.includes(telegramId)) return ctx.answerCallbackQuery("Нет доступа");

    // Аналогично, тут может быть логика блокировки пользователя
    await ctx.answerCallbackQuery("Функция получения данных пользователя в разработке");
});
bot.callbackQuery(/^user_receipt:(.+)/, async (ctx) => {
    const telegramId = ctx.from?.id;
    if (!telegramId || !ADMINS.includes(telegramId)) {
        return ctx.answerCallbackQuery("Нет доступа");
    }

    const targetUsername = ctx.match[1]; // Извлекаем username из regex
    try {
        await ctx.answerCallbackQuery({ text: "Ищем чек..." });

        // Находим пользователя и его последний PDF-файл
        const user = await User.findOne({ username: targetUsername }, { files: 1 });
        if (!user || !user.files || user.files.length === 0) {
            return ctx.reply(`Чек для @${targetUsername} не найден ❌`);
        }

        // Сортируем файлы по дате загрузки (новые сверху)
        const sortedFiles = [...user.files].sort(
            (a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime()
        );
        const latestFile = sortedFiles[0];

        // Отправляем документ
        await ctx.api.sendDocument(
            telegramId, // Отправляем админу в личные сообщения
            new InputFile(latestFile.pdf, latestFile.filename || "Чек.pdf"),
            { caption: `Чек пользователя @${targetUsername}` }
        );
    } catch (error) {
        console.error("Ошибка при получении чека:", error);
        await ctx.reply("⚠️ Произошла ошибка при формировании чека");
    }
});



bot.on("message:text", setupRegistrationHandler)
bot.on("message:document", saveFileFromTelegram)
bot.on("message:photo", async (ctx) => {
    // Берём самое большое фото (лучшее качество)
    const photo = ctx.message.photo[ctx.message.photo.length - 1];
    const fileId = photo.file_id;

    // Отправляем это же фото обратно
    await ctx.replyWithPhoto(fileId, { caption: "Вот ваше фото обратно!" });
});

bot.catch((err, ctx) => {
    console.error(`[Global Error] ${err}`);
    ctx.reply("❌ Произошла критическая ошибка");
});