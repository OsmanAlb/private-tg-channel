import { SessionContext } from "grammy";

interface SessionData {
    step?: "parent" | "child";
    parent?: {
        fullName: string;
        phone: string;
    };
}

export type MyContext = SessionContext<SessionData>;