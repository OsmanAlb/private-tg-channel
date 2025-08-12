import { Context } from "grammy";
import { User } from "../models/User";
import { createGroupInviteLink } from "../services/telegramService";
import { paymentKeyboard } from "../utils/keyboards.js"
import { TELEGRAM_GROUP_ID, TELEGRAM_GROUP_ID2, BOT_API_KEY } from '../env.js';
import { bot } from "../bot"; // Импортируем экземпляр бота

export async function activateTrial(ctx: Context) {
    const telegramId = ctx.from?.id;
    if (!telegramId) return;

    const user = await User.findOne({ telegramId });
    if (!user) return ctx.reply("❌ Пользователь не найден");

    // Проверяем возможность активации
    if (user.hasActiveTrial) {
        return ctx.reply(
            `⏳ У вас уже активен пробный период до ${user.groupAccessExpires?.toLocaleDateString()}!\n` +
            `🔗 Ваша ссылка: ${user.groupInviteLink}`
        );
    }

    if (user.hasUsedTrial) {
        return ctx.reply("⛔ Вы уже использовали пробный период. Для доступа оформите подписку.");
    }

    try {
        const inviteLink = await createGroupInviteLink(BOT_API_KEY!, TELEGRAM_GROUP_ID!);
        const inviteLink2 = await createGroupInviteLink(BOT_API_KEY!, TELEGRAM_GROUP_ID2!);

        if (!inviteLink) throw new Error("Не удалось создать ссылку");

        // Обновляем данные пользователя
        const trialEnd = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await User.updateOne(
            { telegramId },
            {
                groupInviteLink: inviteLink,
                groupAccessExpires: trialEnd,
                hasUsedTrial: true,
                hasActiveTrial: true
            }
        );

        await ctx.reply(
            `✅ Пробный период активирован до ${trialEnd.toLocaleDateString()}!\n\n` +
            `🔗 Ссылка для вступления в группу:\n${inviteLink}\n\n` +
            `🔗 Ссылка для вступления в группу вашего чемпиона:\n${inviteLink2}\n\n` +
            `⚠️ Ссылка действительна только для вас и будет работать 7 дней`,
            { disable_web_page_preview: true }
        );

        setTimeout(async () => {
            try {
                // 2. Отправляем напоминание
                await ctx.reply(`
                ${user.firstName}, добрый день! 🌟\n
Через 3 дня завершается ваша пробная неделя в клубе “Развиваемся вместе”.\n
Надеемся, вы почувствовали нашу атмосферу роста, поддержки и вдохновения — и вам с ребёнком было интересно и полезно!\n
Чтобы продолжить участие и сохранить доступ ко всем материалам, эфирам и заданиям, пожалуйста, оплатите подписку на следующий месяц.\n
🔹 Стоимость: 3000₽
🔹 Получатель: Климкова Анна Витальевна
🔹 Банк: АО «ТБанк»
🔹 После оплаты ОБЯЗАТЕЛЬНО пришлите чек в этот чат
👉 Нажмите для оплаты 👈`,
                    {reply_markup: paymentKeyboard,
                    disable_web_page_preview: true}
                );
                await ctx.reply("Если у вас остались вопросы — напишите в @rvm_help, я с радостью помогу 💌");
            } catch (error) {
                console.error("Ошибка при отправке напоминания:", error);
            }
        }, 10 * 1000 * 4); // 40 sec

    } catch (error) {
        console.error("Ошибка активации пробного периода:", error);
        ctx.reply("❌ Произошла ошибка при активации пробного периода");
    }

    setTimeout(async () => {
        try {
            // 2. Отправляем напоминание
            await ctx.reply(`
                ${user.firstName}, добрый день! 🌈
Сегодня завершается ваша пробная неделя в клубе “Развиваемся вместе”. Мы очень рады, что вы с нами!
\n
Чтобы продолжить участие, сохранить доступ к материалам, заданиям, эфирам и чату, 
и не прерывать развитие — оформите подписку на новый месяц.\n
🔹 Стоимость: 3000₽
🔹 Реквизиты и ссылку для оплаты пришлю следующим сообщением.\n
Если у вас есть вопросы — напишите, я с радостью помогу ❤️
После оплаты ОБЯЗАТЕЛЬНО пришлите чек в этот чат

Сумма оплаты: 3000 рублей

👉 Нажмите для оплаты 👈

Получатель
Климкова Анна Витальевна

Банк-получатель
АО "ТБанк"`,
                {reply_markup: paymentKeyboard,
                disable_web_page_preview: true}
            );
        } catch (error) {
            console.error("Ошибка при отправке напоминания:", error);
        }
    }, 10 * 1000 * 6); // 60 sec
}