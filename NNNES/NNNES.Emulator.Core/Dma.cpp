#include "pch.h"
#include "Dma.h"

Dma::Dma()
	: AddressableDevice(0x4014, 0x1)
{

}

void Dma::Write(uint16_t address, uint8_t data)
{
	dma_page_ = data;
	dma_address_ = 0x00;
	dma_transfer_ = true;
}

uint8_t Dma::Read(uint16_t address)
{
	// Implementation for reading from DMA
	return 0;
}

void Dma::Reset()
{
	dma_page_ = 0x00;
	dma_address_ = 0x00;
	dma_transfer_ = false;
	dma_dummy_ = true;
}