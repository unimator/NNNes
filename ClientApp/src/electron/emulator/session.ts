import { dialog, ipcMain } from "electron";
import { readFileSync } from "fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import cartridgeApi from "../emulator-api/cartridge-api.ts";

export interface Session {
    id: string,
}

export interface CreateSessionOptions {
    name: string,
    romPath?: string,
    destinationPath: string,
}

const sanitizeFileName = (value: string) => {
    const safeName = value
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9_-]+/g, '_')
        .replace(/^[_-]+|[_-]+$/g, '')
        .replace(/[. ]+$/g, '')
        .slice(0, 100);

    return safeName || 'Session';
};

interface SessionInternal {
    path: string,
    cartridgeData?: Uint8Array,
    dispose: () => void,
    session: Session
}

let sessionInternal: SessionInternal | null = null;

export default function registerSessionHandlers() {
    ipcMain.handle('emulator:pick-rom', async () => {
        const result = await dialog.showOpenDialog({
            title: 'Open NES ROM',
            properties: ['openFile'],
            filters: [{ name: 'NES ROM', extensions: ['nes'] }],
        });

        return result.canceled ? null : result.filePaths[0] ?? null;
    });

    ipcMain.handle('emulator:pick-session-destination', async () => {
        const result = await dialog.showOpenDialog({
            title: 'Choose session location',
            properties: ['openDirectory', 'createDirectory'],
        });
        return result.canceled ? null : result.filePaths[0] ?? null;
    });

    ipcMain.handle('emulator:create-session', async (event, options: CreateSessionOptions) => {
        const { name, destinationPath } = options;
        if (!name.trim() || !destinationPath) {
            throw new Error('Session name and destination are required.');
        }

        const filePath = join(destinationPath, `${sanitizeFileName(name)}.nnn`);
        await writeFile(filePath, new Uint8Array(), { flag: 'wx' });

        if (!options.romPath) return { id: filePath };

        if (sessionInternal !== null) {
            sessionInternal.dispose();
            sessionInternal = null;
        }

        const romPath = options.romPath;
        const romBytes = readFileSync(romPath);
        const cartridge = cartridgeApi.LoadINes(romBytes, romBytes.byteLength);

        if (cartridge === 0n) {
            throw new Error('Could not load the selected ROM.');
        }

        sessionInternal = {
            path: romPath,
            cartridgeData: romBytes,
            dispose: () => cartridgeApi.DestroyINes(cartridge),
            session: {
                id: filePath
            }
        };

        event.sender.send('session:changed', sessionInternal.session)

        return sessionInternal.session;
    });
}
