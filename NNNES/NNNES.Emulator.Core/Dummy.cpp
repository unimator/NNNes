#include "pch.h"
#include "Dummy.h"

Dummy::Dummy()
	: AddressableDevice(0x4015, 0x0A)
{}

void Dummy::Write(uint16_t address, uint8_t data)
{
}

uint8_t Dummy::Read(uint16_t address)
{
	return 0x00;
}