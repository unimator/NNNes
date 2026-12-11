import { useSessionChanged } from './hooks/useSessionChanged'
import { useState } from 'react'
import { CreateSessionForm } from './components/CreateSessionForm'
import { CurrentSession } from './components/CurrentSession'

export const App = () => {
    const [showCreateSession, setShowCreateSession] = useState(false)
    const [currentSessionName, setCurrentSessionName] = useState<string | null>(null)
    const [loadError, setLoadError] = useState<string | null>(null)

    const loadSession = async () => {
        try {
            setLoadError(null)
            const session = await window.emulator.loadSession()
            if (session) setCurrentSessionName(session.name)
        } catch (error) {
            setLoadError(error instanceof Error ? error.message : 'Could not load session file.')
        }
    }
    useSessionChanged((session) => {
        if (session) {
            console.log('Session changed:', session)
        } else {
            console.log('Session ended')
        }
    });

    return <main className="grid min-h-screen grid-rows-[52px_1fr_32px]">
        <header className="flex items-center justify-between border-b border-[#30303a] bg-[#1b1b22] px-4">
            <strong className="tracking-[.08em]">NNNES</strong>
        </header>
        <main className="flex items-center justify-center">
            {currentSessionName ? <CurrentSession sessionName={currentSessionName} /> : showCreateSession ? <CreateSessionForm onCancel={() => setShowCreateSession(false)} onCreated={setCurrentSessionName} /> : <div className="flex gap-4">
                <button onClick={() => setShowCreateSession(true)} className="cursor-pointer rounded-[4px] border-0 bg-[#4646cb] px-6 py-3 text-white hover:bg-[#5858e0]">
                    Create Session
                </button>
                <button onClick={loadSession} className="cursor-pointer rounded-[4px] border-0 bg-[#4646cb] px-6 py-3 text-white hover:bg-[#5858e0]">
                    Load Session
                </button>
                {loadError && <p role="alert" className="absolute mt-16 text-sm text-[#ff9999]">{loadError}</p>}
            </div>}
        </main>
    </main>
}
