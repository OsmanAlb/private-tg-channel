import axios from 'axios';
import fs from 'fs/promises';
import path from 'path';
import { PDFDocument } from 'pdf-lib';
import { MyContext } from "../types/types.js";
import { bot } from '../bot.js';
import { User } from '../models/User.js';
import { subscriptionPayKeyboard } from "../utils/keyboards.js"

export const saveFileFromTelegram = async (ctx: MyContext) => {
    try {
        const { file_id, file_name, mime_type } = ctx.message.document;

        // Получаем информацию о файле
        const file = await ctx.api.getFile(file_id);
        const downloadLink = `https://api.telegram.org/file/bot${bot.token}/${file.file_path}`;

        // Скачиваем файл
        const response = await axios.get(downloadLink, { responseType: 'arraybuffer' });
        let fileBuffer = response.data;

        const allowedMimeTypes = [
            'application/pdf',
            'image/jpeg',
            'image/png'
        ];

        if (!allowedMimeTypes.includes(mime_type)) {
            await ctx.reply("❌ Поддерживаются только PDF, JPG и PNG файлы");
            return;
        }

        // Если нужно сжать PDF
        if (mime_type === 'application/pdf') {
            try {
                const pdfDoc = await PDFDocument.load(fileBuffer);
                // Оптимизация PDF
                const optimizedPdf = await pdfDoc.save({
                    useObjectStreams: true,
                    compress: true,
                    reduceMemoryUsage: true
                });
                fileBuffer = Buffer.from(optimizedPdf);
            } catch (optimizeError) {
                console.warn("Ошибка оптимизации PDF:", optimizeError);
            }
        }

        // Ищем пользователя
        const user = await User.findOne({ telegramId: ctx.from.id });
        if (!user) {
            return await ctx.reply("❌ Сначала зарегистрируйтесь через команду /start");
        }

        // Добавляем файл
        user.files.push({
            fileId: file_id,
            pdf: fileBuffer,
            filename: file_name,
            mimetype: mime_type
        });

        await user.save();
        await ctx.reply("✅ Файл успешно сохранён в вашем профиле!",
            {reply_markup: subscriptionPayKeyboard}
            );
    } catch (error) {
        console.error("Ошибка при сохранении документа:", error);

        let errorMessage = "❌ Произошла ошибка при обработке файла";
        if (error.message.includes("maximum size")) {
            errorMessage = "❌ Файл слишком большой. Максимальный размер: 15MB";
        } else if (error.message.includes("MongoError") && error.code === 17419) {
            errorMessage = "❌ Слишком большой файл для базы данных";
        }

        await ctx.reply(errorMessage);
    }
}