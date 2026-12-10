cmake_minimum_required(VERSION 3.21)

project(NNNES.Emulator.Core LANGUAGES CXX)

include(GenerateExportHeader)

add_library(NNNES.Emulator.Core SHARED
    src/api/CartridgeApi.cpp
    src/api/NesApi.cpp
    src/api/NesDebugApi.cpp
    src/api/NesDiagnosticApi.cpp
    src/api/ScreenApi.cpp
    src/cartridge/INes.cpp
    src/cartridge/Mapper.cpp
    src/cartridge/Nrom.cpp
    src/core/Bus.cpp
    src/core/Device.cpp
    src/core/Nes.cpp
    src/core/NesDebug.cpp
    src/cpu/Cpu.cpp
    src/cpu/CpuAddressing.cpp
    src/cpu/CpuInstructions.cpp
    src/cpu/InstructionInfo.cpp
    src/devices/AddressableDevice.cpp
    src/devices/Apu.cpp
    src/devices/Controllers.cpp
    src/devices/Dma.cpp
    src/devices/Dummy.cpp
    src/memory/Ram.cpp
    src/memory/RamDebug.cpp
    src/ppu/Ppu.cpp
    src/ppu/PpuRam.cpp
)

set_target_properties(NNNES.Emulator.Core PROPERTIES
    DEFINE_SYMBOL NNNES_CORE_EXPORTS
)

generate_export_header(NNNES.Emulator.Core
    BASE_NAME NNNES_CORE
    EXPORT_FILE_NAME "${CMAKE_CURRENT_BINARY_DIR}/generated/NNNES.Core_export.h"
)

target_include_directories(NNNES.Emulator.Core PRIVATE
    src/api
    src/cartridge
    src/common
    src/core
    src/cpu
    src/devices
    "${CMAKE_CURRENT_BINARY_DIR}/generated"
    src/memory
    src/ppu
)

target_compile_features(NNNES.Emulator.Core PRIVATE cxx_std_20)
set_target_properties(NNNES.Emulator.Core PROPERTIES
    OUTPUT_NAME "NNNES.Emulator.Core"
    CXX_EXTENSIONS OFF
    DEFINE_SYMBOL NNNES_CORE_EXPORTS
)

if(MSVC)
    target_compile_options(NNNES.Emulator.Core PRIVATE /W3 /permissive- /sdl)
else()
    target_compile_options(NNNES.Emulator.Core PRIVATE -Wall -Wextra -Wpedantic)
endif()

if(WIN32)
    set_target_properties(NNNES.Emulator.Core PROPERTIES PREFIX "")
endif()
