import { Keyboard, InlineKeyboard } from "grammy";

export const trialKeyboard = new InlineKeyboard()
    .text("🎮 Активировать пробную неделю", "trial");

export const subscriptionPayKeyboard = new InlineKeyboard()
    .text("🎮 Активировать подписку на месяц", "subscriptionPay");

export const paymentKeyboard = new InlineKeyboard()
    .url("💳 Оплатить следующий месяц", "https://www.tinkoff.ru/rm/r_bwVISSnKKm.HuRMWzyqlU/6581z2094")
    // .url("❓ Помощь", "https://t.me/rvm_help");