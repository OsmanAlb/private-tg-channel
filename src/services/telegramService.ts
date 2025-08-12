import { Api } from "grammy";

export const createGroupInviteLink = async (botToken: string, chatId: string) => {
    const api = new Api(botToken);

    try {
        const result = await api.createChatInviteLink(chatId, {
            member_limit: 1,
            expire_date: Math.floor(Date.now() / 1000) + 7 * 86400 // 7 дней
        });

        return result.invite_link;
    } catch (error) {
        console.error("Ошибка создания ссылки:", error);
        return null;
    }
};