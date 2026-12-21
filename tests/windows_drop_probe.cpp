#include <windows.h>
#include <shlobj.h>
#include <shlwapi.h>

static const CLSID DropClsid = {0x64fac10e, 0x51f9, 0x49f4, {0xbe,0x8b,0x59,0x67,0x26,0x84,0x25,0x6c}};

int wmain(int argc, wchar_t* argv[]) {
    if (argc != 5 && argc != 6) return 2;
    if (FAILED(CoInitializeEx(nullptr, COINIT_APARTMENTTHREADED))) return 3;
    HMODULE dll = LoadLibraryW(argv[1]);
    if (!dll) return 4;
    using Entry = HRESULT (WINAPI*)(REFCLSID, REFIID, void**);
    auto get = reinterpret_cast<Entry>(GetProcAddress(dll, "DllGetClassObject"));
    IClassFactory* factory = nullptr;
    if (!get || FAILED(get(DropClsid, IID_PPV_ARGS(&factory)))) return 5;
    IShellExtInit* handler = nullptr;
    if (FAILED(factory->CreateInstance(nullptr, IID_PPV_ARGS(&handler)))) return 6;
    IContextMenu* menu = nullptr;
    if (FAILED(handler->QueryInterface(IID_PPV_ARGS(&menu)))) return 7;
    PIDLIST_ABSOLUTE source = nullptr, target = nullptr;
    if (FAILED(SHParseDisplayName(argv[2], nullptr, &source, 0, nullptr))
        || FAILED(SHParseDisplayName(argv[3], nullptr, &target, 0, nullptr))) return 8;
    PIDLIST_ABSOLUTE parent = ILCloneFull(source);
    PCUITEMID_CHILD child = ILFindLastID(source);
    if (!parent || !ILRemoveLastID(parent) || !child) return 9;
    IDataObject* data = nullptr;
    if (FAILED(SHCreateDataObject(parent, 1, &child, nullptr, IID_PPV_ARGS(&data)))) return 10;
    if (FAILED(handler->Initialize(target, data, nullptr))) return 11;
    HMENU popup = CreatePopupMenu();
    HRESULT displayed = menu->QueryContextMenu(popup, 0, 4100, 4200, CMF_NORMAL);
    const wchar_t* suffix = PathFindExtensionW(argv[2]);
    const bool document = !_wcsicmp(suffix, L".docx") || !_wcsicmp(suffix, L".dwg") || !_wcsicmp(suffix, L".dxf");
    const bool pdf = !_wcsicmp(suffix, L".pdf");
    const int expected = !_wcsicmp(suffix, L".avif") ? 3 : document ? 1 : 2;
    if (FAILED(displayed) || HRESULT_CODE(displayed) != expected
        || GetMenuItemCount(popup) != expected || GetMenuItemID(popup, 0) != 4100) return 12;
    for (int i = 0; i < expected; ++i) {
        wchar_t label[256]{};
        GetMenuStringW(popup, i, label, ARRAYSIZE(label), MF_BYPOSITION);
        if ((!_wcsicmp(suffix,L".png") && wcsstr(label,L"PNG"))
            || ((!_wcsicmp(suffix,L".jpg") || !_wcsicmp(suffix,L".jpeg")) && wcsstr(label,L"JPG"))
            || (!_wcsicmp(suffix,L".webp") && wcsstr(label,L"WebP"))
            || (document && !wcsstr(label,L"PDF"))
            || (pdf && !wcsstr(label,i == 0 ? L"PNG" : L"Word"))) return 14;
    }
    if (lstrcmpW(argv[4], L"convert") == 0) {
        CMINVOKECOMMANDINFO command{};
        command.cbSize = sizeof(command);
        command.lpVerb = MAKEINTRESOURCEA(argc == 6 ? _wtoi(argv[5]) : 0);
        if (FAILED(menu->InvokeCommand(&command))) return 13;
    }
    DestroyMenu(popup);
    data->Release();
    CoTaskMemFree(target);
    CoTaskMemFree(source);
    CoTaskMemFree(parent);
    menu->Release();
    handler->Release();
    factory->Release();
    FreeLibrary(dll);
    CoUninitialize();
    return 0;
}
