#pragma once
#include <windows.h>
#include <string>
#include <vector>

inline std::wstring quote(const std::wstring& text) {
    std::wstring result = L"\"";
    size_t slashes = 0;
    for (wchar_t ch : text) {
        if (ch == L'\\') {
            ++slashes;
            continue;
        }
        result.append(ch == L'"' ? 2 * slashes + 1 : slashes, L'\\');
        result.push_back(ch);
        slashes = 0;
    }
    result.append(2 * slashes, L'\\');
    return result + L'"';
}

inline HANDLE launch(HMODULE module, const std::vector<std::wstring>& args, bool hidden) {
    std::wstring path(32768, L'\0');
    DWORD size = GetModuleFileNameW(module, path.data(), static_cast<DWORD>(path.size()));
    if (!size || size >= path.size()) return nullptr;
    path.resize(size);
    const auto directory = path.substr(0, path.find_last_of(L'\\'));
    path = directory + L"\\MTools.exe";
    std::wstring command = quote(path);
    for (const auto& arg : args) command += L' ' + quote(arg);
    if (command.size() >= 32767) {
        SetLastError(ERROR_FILENAME_EXCED_RANGE);
        return nullptr;
    }
    STARTUPINFOW start{};
    start.cb = sizeof(start);
    if (hidden) {
        start.dwFlags = STARTF_USESHOWWINDOW;
        start.wShowWindow = SW_HIDE;
    }
    PROCESS_INFORMATION child{};
    if (!CreateProcessW(path.c_str(), command.data(), nullptr, nullptr, FALSE,
                        hidden ? CREATE_NO_WINDOW : 0, nullptr, directory.c_str(), &start, &child)) {
        return nullptr;
    }
    CloseHandle(child.hThread);
    return child.hProcess;
}
