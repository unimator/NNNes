#pragma once
#include "AddressableDevice.h"

class Dummy : public AddressableDevice
{
public:
	Dummy();
	virtual ~Dummy() {};

	void Write(uint16_t address, uint8_t data) override;
	uint8_t Read(uint16_t address) override;
};