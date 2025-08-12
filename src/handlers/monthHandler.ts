import { Context } from "grammy";
import { User } from "../models/User";
import { createGroupInviteLink } from "../services/telegramService";
import { paymentKeyboard } from "../utils/keyboards.js"
import { TELEGRAM_GROUP_ID, TELEGRAM_GROUP_ID2, BOT_API_KEY } from '../env.js';
import { bot } from "../bot"; // Импортируем экземпляр бота

export async function activateMonthlySubscription(ctx: Context) {
    const telegramId = ctx.from?.id;
    if (!telegramId) return;

    const user = await User.findOne({ telegramId });
    if (!user) return ctx.reply("❌ Пользователь не найден");

    // Проверяем возможность активации
    if (user.hasActiveTrial) {
        return ctx.reply(
            `⏳ У вас уже активна подписка до ${user.groupAccessExpires?.toLocaleDateString()}!\n` +
            `🔗 Ваша ссылка: ${user.groupInviteLink}`
        );
    }

    try {
        const inviteLink = await createGroupInviteLink(BOT_API_KEY!, TELEGRAM_GROUP_ID!);
        const inviteLink2 = await createGroupInviteLink(BOT_API_KEY!, TELEGRAM_GROUP_ID2!);

        if (!inviteLink) throw new Error("Не удалось создать ссылку");

        // Обновляем данные пользователя
        const MonthlySubscriptionEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        await User.updateOne(
            { telegramId },
            {
                groupInviteLink: inviteLink,
                groupAccessExpires: MonthlySubscriptionEnd,
                hasActiveSubscription: true
            }
        );

        await ctx.reply(
            `✅ Подписка активирована до ${MonthlySubscriptionEnd.toLocaleDateString()}!\n\n` +
            `🔗 Ссылка для вступления в группу:\n${inviteLink}\n\n` +
            `🔗 Ссылка для вступления в группу вашего чемпиона:\n${inviteLink2}\n\n` +
            `⚠️ Ссылка действительна только для вас и будет работать месяц`,
            { disable_web_page_preview: true }
        );

    } catch (error) {
        console.error("Ошибка активации подписки периода:", error);
        ctx.reply("❌ Произошла ошибка при активации подписки");
    }
}