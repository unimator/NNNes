#include "NNNES.Core_export.h"
#include "INes.h"

extern "C" {
	NNNES_CORE_EXPORT INesHandle LoadINes(uint8_t* bytes, const uint32_t length)
	{
		return new INes(bytes, length);
	}

	NNNES_CORE_EXPORT void DestroyINes(const INesHandle i_nes)
	{
		if (i_nes)
		{
			delete i_nes;
		}
	}

	NNNES_CORE_EXPORT void GetPrgRom(const INesHandle i_nes, uint8_t** out_data, uint32_t* out_size)
	{
		auto t = i_nes->PrgRomSize();
		*out_data = i_nes->PrgRom();
		*out_size = i_nes->PrgRomSize();
	}

	/*uint8_t GetPrgRomSize(const INesHandle i_nes)
	{
		return i_nes->PrgRomSize();
	}*/

	/*uint8_t GetChrRomSize(const INesHandle i_nes)
	{
		return i_nes->ChrRomSize();
	}*/
}
