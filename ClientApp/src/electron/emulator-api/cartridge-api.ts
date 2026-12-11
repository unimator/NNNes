import nativeLibrary from "./core-lib.ts"

export type CartridgeApi = {
  LoadINes(bytes: Buffer, length: number): bigint
  DestroyINes(cartridge: bigint): void
}

const cartridgeApi = {
  LoadINes: nativeLibrary.func('uintptr_t LoadINes(uint8_t* bytes, size_t length)') as (bytes: Buffer, length: number) => bigint,
  DestroyINes: nativeLibrary.func('void DestroyINes(uintptr_t cartridge)') as (cartridge: bigint) => void
} as CartridgeApi

export default cartridgeApi