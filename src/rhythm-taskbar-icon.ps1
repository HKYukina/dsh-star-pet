param(
  [int]$BrowserPid = 0,
  [Parameter(Mandatory = $true)][string]$IconPath,
  [string]$WindowTitle = '一起去打歌',
  [int]$WaitSeconds = 24,
  [string]$LogPath = ''
)

# Edge/Chromium app windows load the page favicon for their title bar, but on
# Windows their taskbar button still uses the browser executable's real HICON.
# This tiny background helper gives the already-created rhythm HWND our own
# multi-resolution HICON. It keeps the handles alive and re-applies them until
# the game window closes (Chromium can refresh its frame icon after navigation).

$ErrorActionPreference = 'Stop'
if (-not (Test-Path -LiteralPath $IconPath)) { exit 2 }
function Write-Diag([string]$message) {
  if ($LogPath) { try { Add-Content -LiteralPath $LogPath -Value ("{0:o} {1}" -f [DateTime]::UtcNow, $message) -Encoding Ascii } catch { } }
}

Add-Type -TypeDefinition @"
using System;
using System.Text;
using System.Collections.Generic;
using System.Runtime.InteropServices;

public static class StarPetTaskbarIcons
{
    [StructLayout(LayoutKind.Sequential)]
    private struct PROPERTYKEY { public Guid formatId; public uint propertyId; }
    [StructLayout(LayoutKind.Explicit, Size = 24)]
    private struct PROPVARIANT { [FieldOffset(0)] public ushort valueType; [FieldOffset(8)] public IntPtr pointerValue; }
    [ComImport, Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IPropertyStore
    {
        [PreserveSig] int GetCount(out uint count);
        [PreserveSig] int GetAt(uint index, out PROPERTYKEY key);
        [PreserveSig] int GetValue(ref PROPERTYKEY key, out PROPVARIANT value);
        [PreserveSig] int SetValue(ref PROPERTYKEY key, ref PROPVARIANT value);
        [PreserveSig] int Commit();
    }
    [DllImport("shell32.dll", PreserveSig = false)]
    private static extern void SHGetPropertyStoreForWindow(IntPtr hWnd, ref Guid iid, [MarshalAs(UnmanagedType.Interface)] out IPropertyStore store);

    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
    [DllImport("user32.dll")] private static extern bool EnumWindows(EnumWindowsProc callback, IntPtr lParam);
    [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint processId);
    [DllImport("user32.dll")] private static extern bool IsWindow(IntPtr hWnd);
    [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr hWnd);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] private static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int maxCount);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] private static extern int GetClassName(IntPtr hWnd, StringBuilder className, int maxCount);
    [DllImport("user32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern IntPtr LoadImage(IntPtr instance, string name, uint imageType, int width, int height, uint flags);
    [DllImport("user32.dll")] private static extern bool DestroyIcon(IntPtr icon);
    [DllImport("user32.dll", SetLastError = true)]
    private static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint message, IntPtr wParam, IntPtr lParam, uint flags, uint timeout, out IntPtr result);
    [DllImport("user32.dll")] private static extern bool SetWindowPos(IntPtr hWnd, IntPtr insertAfter, int x, int y, int width, int height, uint flags);

    public static IntPtr LoadIcon(string path, int size)
    {
        // LR_LOADFROMFILE | LR_DEFAULTSIZE is deliberately avoided: we ask the
        // ICO's exact 64px or 32px frame, then Windows scales it per monitor.
        return LoadImage(IntPtr.Zero, path, 1, size, size, 0x10);
    }

    public static bool Destroy(IntPtr icon)
    {
        return icon != IntPtr.Zero && DestroyIcon(icon);
    }

    public static int SetRhythmAppId(IntPtr hWnd)
    {
        // Windows groups taskbar buttons by explicit AppUserModel.ID and may
        // keep Edge's cached icon for its own AUMID even after WM_SETICON.
        // Give the rhythm window its own stable identity so the taskbar button
        // uses the custom HICON above instead of the browser package icon.
        try
        {
            Guid iid = typeof(IPropertyStore).GUID;
            IPropertyStore store;
            SHGetPropertyStoreForWindow(hWnd, ref iid, out store);
            if (store == null) return -2147024809;
            IntPtr text = Marshal.StringToCoTaskMemUni("StarPet.RhythmGame");
            try
            {
                var key = new PROPERTYKEY { formatId = new Guid("9F4C2855-9F79-4B39-A8D0-E1D42DE1D5F3"), propertyId = 5 }; // PKEY_AppUserModel_ID
                var value = new PROPVARIANT { valueType = 31, pointerValue = text }; // VT_LPWSTR
                int result = store.SetValue(ref key, ref value);
                if (result == 0) result = store.Commit();
                return result;
            }
            finally
            {
                Marshal.FreeCoTaskMem(text);
                Marshal.ReleaseComObject(store);
            }
        }
        catch (Exception error)
        {
            return Marshal.GetHRForException(error);
        }
    }

    public static IntPtr[] FindGameWindows(string title, int preferredPid)
    {
        var matches = new List<IntPtr>();
        EnumWindows((hWnd, lParam) => {
            if (!IsWindowVisible(hWnd)) return true;
            uint pid;
            GetWindowThreadProcessId(hWnd, out pid);
            var titleBuffer = new StringBuilder(512);
            GetWindowText(hWnd, titleBuffer, titleBuffer.Capacity);
            if (!String.Equals(titleBuffer.ToString(), title, StringComparison.Ordinal)) return true;
            var classBuffer = new StringBuilder(128);
            GetClassName(hWnd, classBuffer, classBuffer.Capacity);
            if (!classBuffer.ToString().StartsWith("Chrome_WidgetWin_", StringComparison.Ordinal)) return true;
            // Prefer windows owned by the browser process that spawn returned.
            // If Edge reused an existing profile process, still adopt the
            // visible game window by its unique title/class.
            if (pid == (uint)preferredPid) matches.Insert(0, hWnd); else matches.Add(hWnd);
            return true;
        }, IntPtr.Zero);
        return matches.ToArray();
    }

    public static void Apply(IntPtr hWnd, IntPtr bigIcon, IntPtr smallIcon)
    {
        IntPtr result;
        // WM_SETICON: 0 = ICON_SMALL (title bar), 1 = ICON_BIG (Alt-Tab and
        // the taskbar HWND icon). Do not send kind 2 here: ICON_SMALL2 is a
        // WM_GETICON query kind, and passing it to WM_SETICON overwrites the
        // big handle on Windows.
        SendMessageTimeout(hWnd, 0x0080, new IntPtr(0), smallIcon, 2, 1000, out result);
        SendMessageTimeout(hWnd, 0x0080, new IntPtr(1), bigIcon, 2, 1000, out result);
        SendMessageTimeout(hWnd, 0x0000, IntPtr.Zero, IntPtr.Zero, 2, 250, out result); // WM_NULL wakes the frame
        // SWP_NOSIZE|NOMOVE|NOZORDER|NOACTIVATE|FRAMECHANGED -> repaint frame/taskbar registration.
        SetWindowPos(hWnd, IntPtr.Zero, 0, 0, 0, 0, 0x0037);
    }

    public static bool IsAlive(IntPtr hWnd) { return hWnd != IntPtr.Zero && IsWindow(hWnd); }
}
"@

# The ICO contains 16,20,24,32,40,48,64,128,256 frames. A 64px big icon is
# downscaled cleanly by the 100%/150% Windows taskbar; 32px stays crisp in
# the title bar and Alt-Tab.
$big = [StarPetTaskbarIcons]::LoadIcon($IconPath, 64)
$small = [StarPetTaskbarIcons]::LoadIcon($IconPath, 32)
Write-Diag ("helper pid={0} target browser={1} big={2} small={3}" -f $PID, $BrowserPid, $big, $small)
if ($big -eq [IntPtr]::Zero -or $small -eq [IntPtr]::Zero) {
  if ($big -ne [IntPtr]::Zero) { [void][StarPetTaskbarIcons]::Destroy($big) }
  if ($small -ne [IntPtr]::Zero) { [void][StarPetTaskbarIcons]::Destroy($small) }
  exit 3
}

$seen = $false
$appliedIds = @{}
$missingSince = $null
$deadline = [DateTime]::UtcNow.AddSeconds([Math]::Max(2, $WaitSeconds))
try {
  while ($true) {
    $windows = [StarPetTaskbarIcons]::FindGameWindows($WindowTitle, $BrowserPid)
    if ($windows.Length -gt 0) {
      if (-not $seen) { Write-Diag ("found windows={0} hwnd={1}" -f $windows.Length, ($windows -join ',')) }
      $seen = $true
      $missingSince = $null
      foreach ($hWnd in $windows) {
        $key = [int64]$hWnd
        if (-not $appliedIds.ContainsKey($key)) {
          $appliedIds[$key] = $true
          $appIdResult = [StarPetTaskbarIcons]::SetRhythmAppId($hWnd)
          Write-Diag ("app-id {0} hr={1}" -f $hWnd, $appIdResult)
        }
        [StarPetTaskbarIcons]::Apply($hWnd, $big, $small)
        if (-not $script:loggedApply) { Write-Diag ("applied to {0}" -f $hWnd); $script:loggedApply = $true }
      }
      Start-Sleep -Milliseconds 700
    } elseif (-not $seen) {
      if ([DateTime]::UtcNow -gt $deadline) { Write-Diag 'timed out before finding a window'; break }
      Start-Sleep -Milliseconds 180
    } else {
      # The window was destroyed. A replacement window opened later gets its
      # own helper; stop shortly after the last known HWND disappears.
      if ($null -eq $missingSince) { $missingSince = [DateTime]::UtcNow }
      if (([DateTime]::UtcNow - $missingSince).TotalSeconds -gt 1.6) { Write-Diag 'window closed; helper exit'; break }
      Start-Sleep -Milliseconds 200
    }
  }
} finally {
  [void][StarPetTaskbarIcons]::Destroy($big)
  [void][StarPetTaskbarIcons]::Destroy($small)
}
