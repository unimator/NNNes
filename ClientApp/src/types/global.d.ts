import { CreateSessionOptions, Session } from "../electron/emulator/session"

declare global {
    interface Window {
        emulator: {
            pickRom(): Promise<string | null>
            pickSessionDestination(): Promise<string | null>
            loadSession(): Promise<Session | null>
            createSession(options: CreateSessionOptions): Promise<Session>
            onSessionChanged(callback: (session: Session | null) => void): () => void
            load(): Promise<boolean>
            stop(): Promise<void>
            onFrame(callback: (frame: ArrayBuffer) => void): () => void
        }
    }
}
export {};
