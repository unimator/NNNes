interface CurrentSessionProps {
    sessionName: string
}

export const CurrentSession = ({ sessionName }: CurrentSessionProps) => (
    <section className="flex w-[min(520px,calc(100vw-32px))] flex-col gap-3 rounded-lg border border-[#30303a] bg-[#1b1b22] p-6">
        <h1 className="m-0 text-xl font-semibold">Current Session</h1>
        <p className="m-0 text-[#b8b8c2]">Session name: <strong className="font-medium text-white">{sessionName}</strong></p>
    </section>
)
