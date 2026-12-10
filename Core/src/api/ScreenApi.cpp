#include "NNNES.Core_export.h"
#include "ScreenPalette.h"

extern "C" {
	NNNES_CORE_EXPORT void GetScreenPalette(uint32_t** screen_colors, size_t* size)
	{
		*screen_colors = screen_palette;
		*size = 0x40;
	}
}
