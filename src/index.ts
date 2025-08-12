import mongoose from "mongoose";
import { MONGODB_URI } from "./env";
import { bot } from "./bot";

async function startApp() {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log("✅ MongoDB подключена. Бот запущен! \n" +
            "P.s ебашить надо🌟🌟🌟🌟🌟");
        await bot.start();
        setTimeout(async () => {
            console.log("=== ЗАПУСК ОТЛОЖЕННОГО УВЕДОМЛЕНИЯ ===");
            await sendNotification("Это тестовое уведомление через 30 секунд!");
        }, 30 * 1000);
    } catch (error) {
        console.error("Ошибка запуска бота:", error);
    }
}

startApp();