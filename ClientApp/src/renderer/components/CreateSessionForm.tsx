import { useState } from 'react'

interface CreateSessionFormProps {
    onCancel: () => void
    onCreated: (sessionName: string) => void
}

export const CreateSessionForm = ({ onCancel, onCreated }: CreateSessionFormProps) => {
    const [name, setName] = useState('')
    const [romFile, setRomFile] = useState<File | null>(null)
    const [destination, setDestination] = useState<string | null>(null)

    const chooseDestination = async () => {
        const path = await window.emulator.pickSessionDestination()
        if (path) setDestination(path)
    }

    const createSession = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!name.trim() || !destination || !romFile) return

        try {
            const romBytes = new Uint8Array(await romFile.arrayBuffer())
            const session = await window.emulator.createSession({ name: name.trim(), destinationPath: destination, romBytes })
            console.log('Session file created:', session.id)
            onCreated(session.name)
        } catch (error) {
            console.error('Could not create session file:', error)
        }
    }

    return <form onSubmit={createSession} className="flex w-[min(440px,calc(100vw-32px))] flex-col gap-5 rounded-lg border border-[#30303a] bg-[#1b1b22] p-6">
        <h1 className="m-0 text-xl font-semibold">Create Session</h1>
        <label className="flex flex-col gap-2 text-sm">
            Session name
            <input autoFocus required value={name} onChange={(event) => setName(event.target.value)} className="rounded border border-[#454550] bg-[#111116] px-3 py-2 text-white outline-none focus:border-[#7777ff]" />
        </label>
        <div className="flex flex-col gap-2 text-sm">
            <span>ROM file</span>
            <input required type="file" accept=".nes" onChange={(event) => {
                const file = event.target.files?.[0] ?? null
                setRomFile(file?.name.toLowerCase().endsWith('.nes') ? file : null)
            }} className="block w-full text-sm text-[#b8b8c2] file:mr-3 file:cursor-pointer file:rounded file:border-0 file:bg-[#292932] file:px-3 file:py-2 file:text-white hover:file:bg-[#383842]" />
            {romFile && <span className="text-[#b8b8c2]">{romFile.name}</span>}
        </div>
        <div className="flex flex-col gap-2 text-sm">
            <span>New session location</span>
            <div className="flex items-center gap-3">
                <button type="button" onClick={chooseDestination} className="cursor-pointer rounded border border-[#454550] bg-[#292932] px-3 py-2 text-white hover:bg-[#383842]">Choose folder</button>
                <span className="min-w-0 truncate text-[#b8b8c2]">{destination ?? 'No folder selected'}</span>
            </div>
        </div>
        <div className="flex justify-end gap-3 pt-1">
            <button type="button" onClick={onCancel} className="cursor-pointer rounded border border-[#454550] bg-transparent px-4 py-2 text-white hover:bg-[#292932]">Cancel</button>
            <button type="submit" disabled={!name.trim() || !romFile || !destination} className="cursor-pointer rounded border-0 bg-[#4646cb] px-4 py-2 text-white enabled:hover:bg-[#5858e0] disabled:cursor-not-allowed disabled:opacity-50">Create Session</button>
        </div>
    </form>
}
