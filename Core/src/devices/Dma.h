#pragma once
#include "AddressableDevice.h"

class Dma : public AddressableDevice
{
private:
	uint8_t dma_page_ = 0x00, dma_address_ = 0x00;

	bool dma_transfer_ = false, dma_dummy_ = true;

public:
	Dma();
	virtual ~Dma() {};

	void Write(uint16_t address, uint8_t data) override;
	uint8_t Read(uint16_t address) override;

	void Reset() override;

	auto DmaTransfer() const -> bool { return dma_transfer_; }
	auto DmaTransfer(bool value) -> void { dma_transfer_ = value; }
	
	auto DmaDummy() const -> bool { return dma_dummy_; }
	auto DmaDummy(bool value) -> void { dma_dummy_ = value; }

	auto DmaPage() const -> uint8_t { return dma_page_; }

	auto DmaAddress() const -> uint8_t { return dma_address_; }
	auto DmaAddress(uint8_t value) -> void { dma_address_ = value; }
};