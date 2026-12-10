#include "NNNES.Core_export.h"
#include "NesDebug.h"
#include "CpuRegisters.h"

extern "C" {
	NNNES_CORE_EXPORT NesDebugHandle CreateDebugInstance()
	{
		return new NesDebug();
	}

	NNNES_CORE_EXPORT void DestroyDebugInstance(const NesDebugHandle nes_debug)
	{
		if (nes_debug)
		{
			delete nes_debug;
		}
	}

	NNNES_CORE_EXPORT void ResetStateDebug(NesDebugHandle nes_debug)
	{
		nes_debug->Reset();
	}

	NNNES_CORE_EXPORT void SetCpuRegistersDebug(const NesDebugHandle nes_debug, const CpuRegisters& registers)
	{
		nes_debug->GetCpu()->Registers() = registers;
	}

	NNNES_CORE_EXPORT void GetCpuRegistersDebug(const NesDebugHandle nes_debug, CpuRegisters& registers)
	{
		registers = nes_debug->GetCpu()->Registers();
		nes_debug->GetCpu()->StackPointer() = 1;
	}

	NNNES_CORE_EXPORT void ClockDebug(const NesDebugHandle nes_debug)
	{
		nes_debug->Clock();
	}

	NNNES_CORE_EXPORT void NextInstructionDebug(const NesDebugHandle nes_debug)
	{
		nes_debug->NextInstruction();
	}

	NNNES_CORE_EXPORT void DirectBusWriteDebug(const NesDebugHandle nes_debug, const uint16_t address, const uint8_t data)
	{
		nes_debug->GetCpu()->Write(address, data);
	}

	NNNES_CORE_EXPORT uint8_t DirectBusReadDebug(const NesDebugHandle nes_debug, const uint16_t address)
	{
		return nes_debug->GetCpu()->Read(address);
	}
}
