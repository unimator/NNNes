import { dialog, ipcMain } from "electron";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

export interface Session {
    id: string,
    name: string,
}

export interface CreateSessionOptions {
    name: string,
    romBytes: Uint8Array,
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

const parseSessionFile = (data: Buffer): { name: string, romBytes: Buffer } => {
    const headerSize = 12;
    if (data.byteLength < headerSize || data.toString('ascii', 0, 4) !== 'NNN1') {
        throw new Error('Invalid session file header.');
    }

    const metadataLength = data.readUInt32LE(4);
    const romLength = data.readUInt32LE(8);
    const expectedSize = headerSize + metadataLength + romLength;
    if (expectedSize !== data.byteLength) {
        throw new Error('Session file is truncated or contains unexpected data.');
    }

    let metadata: unknown;
    try {
        metadata = JSON.parse(data.toString('utf8', headerSize, headerSize + metadataLength));
    } catch {
        throw new Error('Session file metadata is invalid JSON.');
    }

    if (!metadata || typeof metadata !== 'object' || !('name' in metadata) || typeof metadata.name !== 'string' || metadata.name.length === 0) {
        throw new Error('Session file does not contain a valid session name.');
    }

    const romStart = headerSize + metadataLength;
    return { name: metadata.name, romBytes: data.subarray(romStart, romStart + romLength) };
};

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

    ipcMain.handle('emulator:load-session', async (event) => {
        const result = await dialog.showOpenDialog({
            title: 'Load Session',
            properties: ['openFile'],
            filters: [{ name: 'NNNES Session', extensions: ['nnn'] }],
        });

        if (result.canceled || result.filePaths.length === 0) return null;

        const filePath = result.filePaths[0];
        const data = await readFile(filePath);
        const parsed = parseSessionFile(data);
        const session: Session = { id: filePath, name: parsed.name };
        event.sender.send('session:changed', session);
        return session;
    });

    ipcMain.handle('emulator:create-session', async (event, options: CreateSessionOptions) => {
        const { name, destinationPath, romBytes } = options;
        if (!name.trim() || !destinationPath || !(romBytes instanceof Uint8Array) || romBytes.byteLength === 0) {
            throw new Error('Session name, ROM data, and destination are required.');
        }

        const filePath = join(destinationPath, `${sanitizeFileName(name)}.nnn`);
        const metadata = Buffer.from(JSON.stringify({ name: name.trim() }), 'utf8');
        const rom = Buffer.from(romBytes);
        const header = Buffer.alloc(12);
        header.write('NNN1', 0, 'ascii');
        header.writeUInt32LE(metadata.byteLength, 4);
        header.writeUInt32LE(rom.byteLength, 8);
        const sessionFile = Buffer.concat([header, metadata, rom]);

        await writeFile(filePath, sessionFile, { flag: 'wx' });

        const session: Session = { id: filePath, name: name.trim() };
        event.sender.send('session:changed', session);
        return session;
    });
}
