#pragma once
#include "AddressableDevice.h"

class Controllers : public AddressableDevice
{
private:
	uint8_t button_state_[2];
	uint8_t shift_register_[2];
	bool strobe_;

	void Latch();

public:
	Controllers();
	virtual ~Controllers() {};
	void SetButtonState(uint8_t controller, uint8_t state);
	void Write(uint16_t address, uint8_t data) override;
	uint8_t Read(uint16_t address) override;
};
