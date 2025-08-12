import { Bot } from 'grammy';
import { MyContext } from '../types/types';
import { User } from '../models/User';

export async function setupAdminHandlers(bot: Bot<MyContext>) {
    bot.command('userinfo', async (ctx) => {
        // Проверка прав администратора
        if (!isAdmin(ctx.from.id)) {
            return ctx.reply('⛔ Доступ запрещен');
        }

        // Получение ID из команды (/userinfo 12345)
        const userId = ctx.message.text.split(' ')[1];

        if (!userId) {
            return ctx.reply('Укажите ID пользователя: /userinfo <ID>');
        }

        try {
            // Поиск пользователя в MongoDB
            const user = await User.findById(userId);

            if (!user) {
                return ctx.reply('❌ Пользователь не найден');
            }

            // Форматирование информации
            const message = `
👤 *Информация о пользователе:*
ID: ${user._id}
Telegram ID: ${user.telegramId}
Имя: ${user.firstName || 'не указано'}
Username: @${user.username || 'не указан'}
Статус оплаты: ${user.paymentStatus || 'не указан'}
Дата регистрации: ${user.createdAt.toLocaleDateString()}
      `;

            await ctx.reply(message, { parse_mode: 'Markdown' });

        } catch (error) {
            console.error('Ошибка запроса:', error);
            ctx.reply('⚠️ Ошибка при получении данных');
        }
    });
}