#include "NNNES.Core_export.h"
#include "Nes.h"
#include "INes.h"

extern "C" {
	NNNES_CORE_EXPORT NesHandle CreateInstance()
	{
		return new Nes();
	}

	NNNES_CORE_EXPORT void DestroyInstance(const NesHandle nes)
	{
		if (nes)
		{
			delete nes;
		}
	}

	NNNES_CORE_EXPORT void ResetState(NesHandle nes)
	{
		nes->Reset();
	}
		
	//const uint8_t* GetRam(const NesHandle nes)
	//{
	//	return nes->GetRam();
	//}

	NNNES_CORE_EXPORT void SetCpuRegisters(const NesHandle nes, const CpuRegisters& registers)
	{
		nes->GetCpu()->Registers() = registers;
	}
	
	NNNES_CORE_EXPORT void GetCpuRegisters(const NesHandle nes, CpuRegisters& registers)
	{
		registers = nes->GetCpu()->Registers();
	}

	NNNES_CORE_EXPORT void SetCartridge(NesHandle nes, const INesHandle iNes)
	{
		nes->SetINesHandle(iNes);
	}

	NNNES_CORE_EXPORT void Clock(const NesHandle nes)
	{
		nes->Clock();
	}

	NNNES_CORE_EXPORT void NextInstruction(const NesHandle nes)
	{
		nes->NextInstruction();
	}

	NNNES_CORE_EXPORT uint8_t* GetRamAddress(const NesHandle nes)
	{
		const auto ram = nes->GetRam();
		return ram;
	}

	NNNES_CORE_EXPORT void SetControllerState(const NesHandle nes, uint8_t controller_index, uint8_t state)
	{
		nes->SetControllerState(controller_index, state);
	}
}
