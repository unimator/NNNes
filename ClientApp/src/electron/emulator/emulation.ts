import emulatorApi from "../emulator-api/emulator-api.ts"
import { Session } from "./session.ts";

interface Emulation { 
    session: Session | null,
    nesInstance: bigint | undefined,
    frameTimer: NodeJS.Timeout | undefined
}

let emulation: Emulation | null = null;

function stopEmulator(
    nesInstance: bigint | undefined, 
    frameTimer: NodeJS.Timeout | undefined) 
{
  if (frameTimer) { 
    clearInterval(frameTimer) 
  }
  frameTimer = undefined
  if (nesInstance !== undefined) {
    emulatorApi?.DestroyInstance(nesInstance)
    nesInstance = undefined
  }
}


export default function registerEmulationHandlers() {

}
