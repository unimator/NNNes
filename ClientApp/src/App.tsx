import { useEffect, useRef, useState } from 'react'

declare global {
    interface Window {
        emulator: {
            load(): Promise<boolean>
            stop(): Promise<void>
            onFrame(callback: (frame: ArrayBuffer) => void): () => void
        }
    }
}

export const App = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [status, setStatus] = useState('Open a ROM to start emulation')

    useEffect(() => {
        const canvas = canvasRef.current
        const gl = canvas?.getContext('webgl2', { alpha: false, antialias: false })
        if (!canvas || !gl) {
            setStatus('WebGL 2 is unavailable')
            return
        }

        const compile = (type: number, source: string) => {
            const shader = gl.createShader(type)
            if (!shader) throw new Error('Could not create WebGL shader')
            gl.shaderSource(shader, source)
            gl.compileShader(shader)
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
                const message = gl.getShaderInfoLog(shader)
                gl.deleteShader(shader)
                throw new Error(message || 'WebGL shader compilation failed')
            }
            return shader
        }

        const vertex = compile(gl.VERTEX_SHADER, `#version 300 es
            out vec2 uv;
            void main() {
                vec2 position = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
                gl_Position = vec4(position, 0.0, 1.0);
                uv = (position + 1.0) * 0.5;
            }`)
        const fragment = compile(gl.FRAGMENT_SHADER, `#version 300 es
            precision highp float;
            uniform sampler2D frameTexture;
            in vec2 uv;
            out vec4 color;
            void main() { color = texture(frameTexture, vec2(uv.x, 1.0 - uv.y)); }`)
        const program = gl.createProgram()
        if (!program) throw new Error('Could not create WebGL program')
        gl.attachShader(program, vertex)
        gl.attachShader(program, fragment)
        gl.linkProgram(program)
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'WebGL program link failed')
        gl.deleteShader(vertex)
        gl.deleteShader(fragment)

        const vao = gl.createVertexArray()
        gl.bindVertexArray(vao)
        const texture = gl.createTexture()
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
        gl.useProgram(program)
        gl.uniform1i(gl.getUniformLocation(program, 'frameTexture'), 0)
        gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4)
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
        const bgra = gl.getExtension('EXT_texture_format_BGRA8888')
        const textureFormat = bgra?.BGRA_EXT ?? gl.RGBA

        const unsubscribe = window.emulator.onFrame((frame) => {
            gl.bindTexture(gl.TEXTURE_2D, texture)
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 256, 240, 0, textureFormat, gl.UNSIGNED_BYTE, new Uint8Array(frame))
            gl.viewport(0, 0, canvas.width, canvas.height)
            gl.clear(gl.COLOR_BUFFER_BIT)
            gl.drawArrays(gl.TRIANGLES, 0, 3)
            setStatus('Running')
        })

        return () => {
            unsubscribe()
            gl.deleteTexture(texture)
            gl.deleteVertexArray(vao)
            gl.deleteProgram(program)
        }
    }, [])

    const openRom = async () => {
        try {
            if (await window.emulator.load()) setStatus('Loading ROM…')
        } catch (error) {
            setStatus(error instanceof Error ? error.message : String(error))
        }
    }

    return <main className="grid grid-rows-[52px_1fr_32px]">
        <header className="flex items-center justify-between border-b border-[#30303a] bg-[#1b1b22] px-4">
            <strong className="tracking-[.08em]">NNNES</strong>
            <button
                className="cursor-pointer rounded-[4px] border-0 bg-[#4646cb] px-[14px] py-2 text-white hover:bg-[#5858e0]"
                onClick={openRom}
            >
                Open ROM
            </button>
        </header>
        <section className="grid min-h-0 place-items-center p-6">
            <canvas
                className="h-auto max-h-full w-[min(100%,calc((100vh-130px)*1.0666667))] aspect-[256/240] bg-black [image-rendering:pixelated]"
                ref={canvasRef}
                width={768}
                height={720}
                aria-label="NES screen"
            />
        </section>
        <footer className="border-t border-[#30303a] px-3 py-[7px] text-[#aaaab5]">{status}</footer>
    </main>
}
