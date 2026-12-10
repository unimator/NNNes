#include "Nes.h"
#include "Cpu.h"
#include "Ram.h"
#include "Bus.h"
#include "Controllers.h"
#include "Dma.h"
#include "Dummy.h"

Nes::Nes()
{
	cpu_ = new Cpu();
	ram_ = new Ram();
	ppu_ = new Ppu(&frame_);
	apu_ = new Apu();
	controllers_ = new Controllers();
	dma_ = new Dma();
	dummy_ = new Dummy();
	bus_ = new Bus();

	bus_->AddDevice(cpu_);
	bus_->AddDevice(ram_);
	bus_->AddDevice(ppu_);
	bus_->AddDevice(apu_);
	bus_->AddDevice(controllers_);
	bus_->AddDevice(dma_);
	bus_->AddDevice(dummy_);
}

Nes::~Nes()
{
	if (i_nes_ != nullptr)
	{
		delete i_nes_;
		i_nes_ = nullptr;
	}
	delete bus_;
	delete ram_;
	delete cpu_;
	delete ppu_;
}

void Nes::Clock()
{
	ppu_->Clock();

	if(counter_ % 3 == 0)
	{
		if (dma_->DmaTransfer())
		{
			if (dma_->DmaDummy())
			{
				if (counter_ % 2 == 1)
				{
					dma_->DmaDummy(false);
				}
			}
			else
			{
				if (counter_ % 2 == 0)
				{
					dma_data_ = bus_->Read((uint16_t)(dma_->DmaPage() << 8) | dma_->DmaAddress());
				}
				else 
				{
					((uint8_t*)ppu_->Oam())[dma_->DmaAddress()] = dma_data_;
					dma_->DmaAddress(dma_->DmaAddress() + 1);

					if (dma_->DmaAddress() == 0x00)
					{
						dma_->DmaTransfer(false);
						dma_->DmaDummy(true);
					}
				}
			}
		}
		else 
		{
			cpu_->Clock();
		}
	}
	
	if (ppu_->NonMaskableInterrupt())
	{
		ppu_->ClearNonMaskableInterrupt();
		cpu_->NonMaskableInterruptRequest();
	}

	++counter_;
}

void Nes::NextInstruction()
{
	auto instructions_count = cpu_->InstructionsCount();
	do 
	{
		Clock();
	} while (instructions_count == cpu_->InstructionsCount());
}


uint8_t* Nes::GetRam() const
{
	return ram_->GetMemory();
}

void Nes::SetControllerState(uint8_t controller_index, uint8_t state)
{
	if (controller_index < 2)
	{
		controllers_->SetButtonState(controller_index, state);
	}
}

void Nes::SetINesHandle(INes* i_nes)
{
	if (this->i_nes_ != nullptr)
	{
		this->bus_->RemoveDevice(this->i_nes_);
		delete this->i_nes_;
	}
	this->i_nes_ = i_nes;
	this->bus_->AddDevice(this->i_nes_);
	this->bus_->SetINesHandle(i_nes);
}

void Nes::Reset()
{
	counter_ = 0;
	bus_->Reset();
}

std::vector<InstructionInfo> Nes::Disassemble(const uint16_t start_address, const uint16_t end_address)
{
	auto address = start_address;
	std::vector<InstructionInfo> result;

	while (address >= start_address && address <= end_address)
	{
		result.push_back(cpu_->DisassembleInstruction(address));
	}

	return result;
}

std::vector<InstructionInfo> Nes::DisassembleByCount(const uint16_t start_address, size_t count)
{
	auto address = start_address;
	std::vector<InstructionInfo> result;

	while (address <= 0xFFFF && count > 0 && address >= start_address)
	{
		result.push_back(cpu_->DisassembleInstruction(address));
		--count;
	}

	return result;
}

