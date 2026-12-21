param([int]$IntervalMs = 250, [int]$MaxSamples = 0)

$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;

public static class DshStarPetAudioProbe
{
    [ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")]
    private class MMDeviceEnumerator { }

    [ComImport, Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IMMDeviceEnumerator
    {
        [PreserveSig] int EnumAudioEndpoints(int dataFlow, int stateMask, out IntPtr devices);
        [PreserveSig] int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice endpoint);
        [PreserveSig] int GetDevice([MarshalAs(UnmanagedType.LPWStr)] string id, out IMMDevice device);
        [PreserveSig] int RegisterEndpointNotificationCallback(IntPtr client);
        [PreserveSig] int UnregisterEndpointNotificationCallback(IntPtr client);
    }

    [ComImport, Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IMMDevice
    {
        [PreserveSig] int Activate(ref Guid iid, int clsCtx, IntPtr activationParams, [MarshalAs(UnmanagedType.IUnknown)] out object iface);
        [PreserveSig] int OpenPropertyStore(int stgmAccess, out IntPtr properties);
        [PreserveSig] int GetId([MarshalAs(UnmanagedType.LPWStr)] out string id);
        [PreserveSig] int GetState(out int state);
    }

    [ComImport, Guid("C02216F6-8C67-4B5B-9D00-D008E73E0064"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
    private interface IAudioMeterInformation
    {
        [PreserveSig] int GetPeakValue(out float peak);
        [PreserveSig] int GetMeteringChannelCount(out int count);
        [PreserveSig] int GetChannelsPeakValues(int channelCount, [Out] float[] peaks);
        [PreserveSig] int QueryHardwareSupport(out int supportMask);
    }

    // Peak of the default multimedia playback endpoint: all apps' output is mixed here.
    // Returns -1 when the endpoint or meter is unavailable.
    public static float ReadPeak()
    {
        IMMDeviceEnumerator enumerator = null;
        IMMDevice device = null;
        object meterObject = null;
        try
        {
            enumerator = (IMMDeviceEnumerator)new MMDeviceEnumerator();
            int hr = enumerator.GetDefaultAudioEndpoint(0, 1, out device);
            if (hr != 0 || device == null) return -1f;
            Guid iid = typeof(IAudioMeterInformation).GUID;
            hr = device.Activate(ref iid, 23, IntPtr.Zero, out meterObject);
            if (hr != 0 || meterObject == null) return -1f;
            IAudioMeterInformation meter = (IAudioMeterInformation)meterObject;
            float peak = 0f;
            hr = meter.GetPeakValue(out peak);
            if (hr != 0) return -1f;
            if (float.IsNaN(peak) || float.IsInfinity(peak) || peak < 0f) return 0f;
            if (peak > 1f) return 1f;
            return peak;
        }
        catch { return -1f; }
        finally
        {
            if (meterObject != null) { try { Marshal.ReleaseComObject(meterObject); } catch { } }
            if (device != null) { try { Marshal.ReleaseComObject(device); } catch { } }
            if (enumerator != null) { try { Marshal.ReleaseComObject(enumerator); } catch { } }
        }
    }
}
"@

[Console]::Out.WriteLine('ready')
[Console]::Out.Flush()
$samples = 0
while ($true) {
  $peak = [DshStarPetAudioProbe]::ReadPeak()
  [Console]::Out.WriteLine($peak.ToString([System.Globalization.CultureInfo]::InvariantCulture))
  [Console]::Out.Flush()
  $samples += 1
  if ($MaxSamples -gt 0 -and $samples -ge $MaxSamples) { break }
  Start-Sleep -Milliseconds $IntervalMs
}
