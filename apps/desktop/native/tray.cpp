#include <windows.h>
#include <shellapi.h>
#include "launch.h"

static constexpr UINT TrayMessage = WM_APP + 1;
static HANDLE desktop;
static HINSTANCE instance;
static UINT restarted;

static void notify(HWND window, DWORD action) {
    NOTIFYICONDATAW icon{};
    icon.cbSize = sizeof(icon);
    icon.hWnd = window;
    icon.uID = 1;
    icon.uFlags = NIF_MESSAGE | NIF_ICON | NIF_TIP;
    icon.uCallbackMessage = TrayMessage;
    icon.hIcon = LoadIconW(instance, MAKEINTRESOURCEW(101));
    if (!icon.hIcon) icon.hIcon = LoadIconW(nullptr, IDI_APPLICATION);
    lstrcpyW(icon.szTip, L"MTools");
    Shell_NotifyIconW(action, &icon);
}

static BOOL CALLBACK reveal(HWND window, LPARAM pid) {
    DWORD owner = 0;
    GetWindowThreadProcessId(window, &owner);
    if (owner == static_cast<DWORD>(pid) && IsWindowVisible(window)) {
        ShowWindow(window, SW_RESTORE);
        SetForegroundWindow(window);
        return FALSE;
    }
    return TRUE;
}

static void open_tools(HWND window) {
    if (desktop && WaitForSingleObject(desktop, 0) == WAIT_TIMEOUT) {
        if (!EnumWindows(reveal, GetProcessId(desktop))) return;
    }
    if (desktop) CloseHandle(desktop);
    desktop = launch(instance, {}, false);
    if (!desktop) MessageBoxW(window, L"无法打开 MTools", L"MTools", MB_ICONERROR);
}

static LRESULT CALLBACK window_proc(HWND window, UINT message, WPARAM wparam, LPARAM lparam) {
    if (message == restarted && restarted) {
        notify(window, NIM_ADD);
        return 0;
    }
    if (message == TrayMessage) {
        if (lparam == WM_LBUTTONDBLCLK) open_tools(window);
        if (lparam == WM_RBUTTONUP) {
            HMENU menu = CreatePopupMenu();
            AppendMenuW(menu, MF_STRING, 1, L"打开 MTools");
            AppendMenuW(menu, MF_STRING, 2, L"退出托盘");
            POINT at{};
            GetCursorPos(&at);
            SetForegroundWindow(window);
            const auto action = TrackPopupMenu(menu, TPM_RETURNCMD | TPM_RIGHTBUTTON,
                                               at.x, at.y, 0, window, nullptr);
            PostMessageW(window, WM_NULL, 0, 0);
            DestroyMenu(menu);
            if (action == 1) open_tools(window);
            if (action == 2) DestroyWindow(window);
        }
        return 0;
    }
    if (message == WM_DESTROY) {
        notify(window, NIM_DELETE);
        PostQuitMessage(0);
        return 0;
    }
    return DefWindowProcW(window, message, wparam, lparam);
}

int WINAPI wWinMain(HINSTANCE self, HINSTANCE, PWSTR, int) {
    HANDLE sole = CreateMutexW(nullptr, FALSE, L"Local\\MTools.Tray.2");
    if (!sole) return 1;
    if (GetLastError() == ERROR_ALREADY_EXISTS) {
        CloseHandle(sole);
        return 0;
    }
    instance = self;
    restarted = RegisterWindowMessageW(L"TaskbarCreated");
    WNDCLASSW wc{};
    wc.lpfnWndProc = window_proc;
    wc.hInstance = self;
    wc.lpszClassName = L"MTools.LightweightTray";
    if (!RegisterClassW(&wc)) { CloseHandle(sole); return 1; }
    HWND window = CreateWindowExW(WS_EX_TOOLWINDOW, wc.lpszClassName, L"MTools Tray",
                                  WS_POPUP, 0, 0, 0, 0, nullptr, nullptr, self, nullptr);
    if (!window) { CloseHandle(sole); return 1; }
    notify(window, NIM_ADD);
    MSG message{};
    while (GetMessageW(&message, nullptr, 0, 0) > 0) {
        TranslateMessage(&message);
        DispatchMessageW(&message);
    }
    if (desktop) CloseHandle(desktop);
    CloseHandle(sole);
    return 0;
}
