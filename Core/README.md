# NNNES Emulator Core

Core is a platform-independent C++20 shared library built with CMake. It has no
Windows API dependency. The managed emulator and tests still run on Windows and
need a Windows build of the native library copied beside their executables.

## Requirements

- CMake 3.21 or newer
- A C++20 compiler

## Build on Windows

Use a Visual Studio Developer PowerShell or Command Prompt with the C++ Build
Tools and Windows SDK installed. From this directory, configure and build x64
Debug:

```powershell
cmake -S . -B build/x64 -A x64
cmake --build build/x64 --config Debug
```

For x64 Release, use `--config Release`. To build 32-bit, use a 32-bit MSVC
developer environment and configure a separate build directory:

```powershell
cmake -S . -B build/x86 -A Win32
cmake --build build/x86 --config Debug
```

The DLL is written to `build/x64/Debug/NNNES.Emulator.Core.dll` or
`build/x86/Debug/NNNES.Emulator.Core.dll` (use `Release` for Release builds).

## Build on Linux

```sh
cmake -S . -B build/linux -DCMAKE_BUILD_TYPE=Release
cmake --build build/linux
```

The shared library is written to the build directory with the platform's native
shared-library suffix.

## Managed applications and tests

Build the managed solution separately. Before running an app or test, copy the
matching Windows architecture and configuration's DLL into that managed
project's output directory (next to its executable). The native library is not
built or copied automatically by MSBuild.
