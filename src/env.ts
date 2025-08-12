import "dotenv/config";

export const BOT_API_KEY = process.env.BOT_API_KEY!;
export const MONGODB_URI = process.env.MONGODB_URI!;
export const TELEGRAM_GROUP_ID = process.env.TELEGRAM_GROUP_ID!;
export const TELEGRAM_GROUP_ID2 = process.env.TELEGRAM_GROUP_ID2!;
export const ADMINS = [1897174868, 767194566];

if (!BOT_API_KEY) throw new Error("BOT_API_KEY missing in .env");
if (!MONGODB_URI) throw new Error("MONGODB_URI missing in .env");
if (!TELEGRAM_GROUP_ID) throw new Error("TELEGRAM_GROUP_ID missing in .env");