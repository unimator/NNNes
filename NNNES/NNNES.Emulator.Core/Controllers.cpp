#include "pch.h"
#include "Controllers.h"

Controllers::Controllers() : AddressableDevice(0x4016, 0x2)
{
	button_state_[0] = button_state_[1] = 0;
	shift_register_[0] = shift_register_[1] = 0;
	strobe_ = false;
}

void Controllers::Latch()
{
	shift_register_[0] = button_state_[0];
	shift_register_[1] = button_state_[1];
}

void Controllers::SetButtonState(uint8_t controller, uint8_t state)
{
	if (controller < 2)
	{
		button_state_[controller] = state;
		if (strobe_)
		{
			Latch();
		}
	}
}

void Controllers::Write(uint16_t address, uint8_t data)
{
	if (address >= 0x4016 && address <= 0x4017)
	{
		const bool new_strobe = (data & 1) != 0;
		if (new_strobe || (strobe_ && !new_strobe))
		{
			Latch();
		}
		strobe_ = new_strobe;
	}
}

uint8_t Controllers::Read(uint16_t address)
{
	uint8_t data = 0;
	if (address >= 0x4016 && address <= 0x4017)
	{
		const auto controller = address & 0x0001;
		data = strobe_ ? (button_state_[controller] & 1) : (shift_register_[controller] & 1);
		if (!strobe_)
		{
			shift_register_[controller] = (shift_register_[controller] >> 1) | 0x80;
		}
	}
	return data;
}
