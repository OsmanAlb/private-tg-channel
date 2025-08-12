import mongoose, { Schema } from "mongoose";

export interface IUser extends mongoose.Document {
    telegramId: number;
    chatId: number;
    firstName?: string;
    username?: string;
    trialUntil?: Date;          // Дата окончания пробного периода
    hasUsedTrial?: boolean;     // Использовал ли пробный период
    parent: {
        fullName: string;
        phone: string;
    };
    child?: {
        fullName: string;
        phone: string;
    };
    hasActiveSubscription: boolean;
    groupInviteLink?: string;   // Ссылка-приглашение в группу
    groupAccessExpires?: Date;  // Дата истечения доступа к группе
    hasActiveTrial?: boolean;   // Активен ли пробный период
}

const userSchema = new mongoose.Schema<IUser>({
    telegramId: {
        type: Number,
        required: true,
        unique: true
    },
    chatId: {
        type: Number,
        required: true
    },
    firstName: String,
    username: String,
    trialUntil: Date,
    hasUsedTrial: {
        type: Boolean,
        default: false
    },
    parent: {
        fullName: {
            type: String,
            required: true
        },
        phone: {
            type: String,
            required: true
        }
    },
    child: {
        fullName: String,
        phone: String
    },
    hasActiveSubscription: {
        type: Boolean,
        default: false
    },
    groupInviteLink: String,
    groupAccessExpires: Date,
    hasActiveTrial: {
        type: Boolean,
        default: false
    },
    files: [{
        pdf: Buffer,
        filename: String,
        mimetype: String,
        uploadedAt: { type: Date, default: Date.now }
    }]
}, {
    timestamps: true,   
    versionKey: false
});

export const User = mongoose.model<IUser>("User", userSchema);