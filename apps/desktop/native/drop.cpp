#include <shlobj.h>
#include <shellapi.h>
#include <shlwapi.h>
#include <atomic>
#include <new>
#include "launch.h"

static const CLSID DropClsid = {0x64fac10e, 0x51f9, 0x49f4, {0xbe,0x8b,0x59,0x67,0x26,0x84,0x25,0x6c}};
static const wchar_t* formats[] = {L"webp", L"png", L"jpg", L"pdf", L"png", L"docx"};
static const wchar_t* labels[] = {L"MTools：转为 WebP 到这里", L"MTools：转为 PNG 到这里", L"MTools：转为 JPG 到这里",
    L"MTools：转为 PDF 到这里", L"MTools：逐页转为 PNG 到这里", L"MTools：转为可编辑 Word 到这里"};
static std::atomic_ulong objects{0};
static HMODULE module;

class Handler final : public IShellExtInit, public IContextMenu {
    std::atomic_ulong refs{1};
    std::vector<std::wstring> files;
    std::wstring target;
    std::vector<UINT> available;

public:
    Handler() { ++objects; }
    ~Handler() { --objects; }
    STDMETHODIMP QueryInterface(REFIID riid, void** out) override {
        if (!out) return E_POINTER;
        *out = nullptr;
        if (riid == IID_IUnknown || riid == IID_IShellExtInit)
            *out = static_cast<IShellExtInit*>(this);
        else if (riid == IID_IContextMenu) *out = static_cast<IContextMenu*>(this);
        else return E_NOINTERFACE;
        AddRef();
        return S_OK;
    }
    STDMETHODIMP_(ULONG) AddRef() override { return ++refs; }
    STDMETHODIMP_(ULONG) Release() override {
        const auto n = --refs;
        if (!n) delete this;
        return n;
    }
    STDMETHODIMP Initialize(PCIDLIST_ABSOLUTE folder, IDataObject* data, HKEY) override {
        files.clear();
        target.clear();
        available.clear();
        if (!folder || !data) return E_INVALIDARG;
        wchar_t path[32768];
        if (!SHGetPathFromIDListEx(folder, path, ARRAYSIZE(path), GPFIDL_DEFAULT)
            || path[1] != L':') return E_INVALIDARG;
        FORMATETC format{CF_HDROP, nullptr, DVASPECT_CONTENT, -1, TYMED_HGLOBAL};
        STGMEDIUM medium{};
        if (FAILED(data->GetData(&format, &medium))) return E_INVALIDARG;
        struct ReleaseMedium {
            STGMEDIUM& medium;
            ~ReleaseMedium() { ReleaseStgMedium(&medium); }
        } release{medium};
        const auto drop = reinterpret_cast<HDROP>(medium.hGlobal);
        UINT count = DragQueryFileW(drop, UINT(-1), nullptr, 0);
        try {
            bool needed[3]{};
            bool allImages = true;
            unsigned documentOptions = 0b111;
            for (UINT i = 0; i < count; ++i) {
                const UINT length = DragQueryFileW(drop, i, path, ARRAYSIZE(path));
                if (!length || length >= ARRAYSIZE(path) - 1 || path[1] != L':')
                    return E_INVALIDARG;
                const wchar_t* extension = PathFindExtensionW(path);
                const bool png = !_wcsicmp(extension, L".png");
                const bool jpg = !_wcsicmp(extension, L".jpg") || !_wcsicmp(extension, L".jpeg");
                const bool webp = !_wcsicmp(extension, L".webp");
                const bool image = png || jpg || webp || !_wcsicmp(extension, L".avif");
                allImages = allImages && image;
                if (image) {
                    needed[0] = needed[0] || !webp;
                    needed[1] = needed[1] || !png;
                    needed[2] = needed[2] || !jpg;
                }
                if (!_wcsicmp(extension, L".pdf")) documentOptions &= 0b110;
                else if (!_wcsicmp(extension, L".dwg") || !_wcsicmp(extension, L".dxf")
                    || !_wcsicmp(extension, L".docx")) documentOptions &= 0b001;
                else documentOptions = 0;
                files.emplace_back(path);
            }
            if (!SHGetPathFromIDListEx(folder, path, ARRAYSIZE(path), GPFIDL_DEFAULT))
                files.clear();
            else target.assign(path);
            for (UINT i = 0; i < ARRAYSIZE(needed); ++i) {
                if (allImages && needed[i]) available.push_back(i);
                if (documentOptions & (1u << i)) available.push_back(3 + i);
            }
        } catch (...) { return E_OUTOFMEMORY; }
        return S_OK;
    }
    STDMETHODIMP QueryContextMenu(HMENU menu, UINT position, UINT first, UINT last, UINT flags) override {
        if (files.empty() || target.empty() || flags & CMF_DEFAULTONLY || last < first
            || available.empty() || last - first + 1 < available.size()) return S_OK;
        for (UINT i = 0; i < available.size(); ++i) {
            if (!InsertMenuW(menu, position + i, MF_BYPOSITION | MF_STRING, first + i, labels[available[i]])) {
                while (i) DeleteMenu(menu, first + --i, MF_BYCOMMAND);
                return E_FAIL;
            }
        }
        return MAKE_HRESULT(SEVERITY_SUCCESS, 0, static_cast<USHORT>(available.size()));
    }
    STDMETHODIMP InvokeCommand(CMINVOKECOMMANDINFO* invoke) override {
        if (!invoke || HIWORD(invoke->lpVerb) || files.empty() || target.empty()) return E_INVALIDARG;
        const auto selected = LOWORD(invoke->lpVerb);
        if (selected >= available.size()) return E_INVALIDARG;
        try {
            const UINT conversion = available[selected];
            std::vector<std::wstring> args{
                conversion < 3 ? L"_drop-image" : L"_drop-document", formats[conversion], target};
            args.insert(args.end(), files.begin(), files.end());
            if (HANDLE process = launch(module, args, true)) {
                CloseHandle(process);
                return S_OK;
            }
            MessageBoxW(invoke->hwnd, GetLastError() == ERROR_FILENAME_EXCED_RANGE
                ? L"所选路径总长度超过 Windows 命令行上限，请分批处理。"
                : L"无法启动 MTools。请检查程序目录是否已移动。", L"MTools", MB_ICONERROR);
            return E_FAIL;
        } catch (...) { return E_OUTOFMEMORY; }
    }
    STDMETHODIMP GetCommandString(UINT_PTR, UINT, UINT*, LPSTR, UINT) override { return E_NOTIMPL; }
};

class Factory final : public IClassFactory {
    std::atomic_ulong refs{1};
public:
    Factory() { ++objects; }
    ~Factory() { --objects; }
    STDMETHODIMP QueryInterface(REFIID riid, void** out) override {
        if (!out) return E_POINTER;
        *out = nullptr;
        if (riid != IID_IUnknown && riid != IID_IClassFactory) return E_NOINTERFACE;
        *out = static_cast<IClassFactory*>(this);
        AddRef();
        return S_OK;
    }
    STDMETHODIMP_(ULONG) AddRef() override { return ++refs; }
    STDMETHODIMP_(ULONG) Release() override {
        const auto n = --refs;
        if (!n) delete this;
        return n;
    }
    STDMETHODIMP CreateInstance(IUnknown* outer, REFIID riid, void** out) override {
        if (!out) return E_POINTER;
        *out = nullptr;
        if (outer) return CLASS_E_NOAGGREGATION;
        auto handler = new (std::nothrow) Handler;
        if (!handler) return E_OUTOFMEMORY;
        HRESULT result = handler->QueryInterface(riid, out);
        handler->Release();
        return result;
    }
    STDMETHODIMP LockServer(BOOL lock) override {
        if (lock) ++objects; else --objects;
        return S_OK;
    }
};

BOOL WINAPI DllMain(HINSTANCE instance, DWORD reason, void*) {
    if (reason == DLL_PROCESS_ATTACH) module = instance;
    return TRUE;
}
extern "C" HRESULT WINAPI DllCanUnloadNow() {
    return objects ? S_FALSE : S_OK;
}
extern "C" HRESULT WINAPI DllGetClassObject(REFCLSID id, REFIID riid, void** out) {
    if (!out) return E_POINTER;
    *out = nullptr;
    if (id != DropClsid) return CLASS_E_CLASSNOTAVAILABLE;
    auto factory = new (std::nothrow) Factory;
    if (!factory) return E_OUTOFMEMORY;
    HRESULT result = factory->QueryInterface(riid, out);
    factory->Release();
    return result;
}
