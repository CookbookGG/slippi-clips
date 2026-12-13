export const hideWindowsScript = `param([string]$Exe, [int]$Seconds)
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class SlclipWindows {
  public delegate bool EnumProc(IntPtr handle, IntPtr extra);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc proc, IntPtr extra);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr handle, out uint pid);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr handle);
  [DllImport("user32.dll")] public static extern bool IsIconic(IntPtr handle);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr handle, int command);
}
"@
$deadline = (Get-Date).AddSeconds($Seconds)
$seen = $false
while ((Get-Date) -lt $deadline) {
  $ids = @(Get-Process -Name 'Slippi Dolphin' -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $Exe } | ForEach-Object { $_.Id })
  if ($ids.Count -eq 0 -and $seen) { break }
  if ($ids.Count -gt 0) {
    $seen = $true
    [SlclipWindows]::EnumWindows({
      param($handle, $extra)
      $owner = 0
      [void][SlclipWindows]::GetWindowThreadProcessId($handle, [ref]$owner)
      if ($ids -contains $owner -and [SlclipWindows]::IsWindowVisible($handle) -and -not [SlclipWindows]::IsIconic($handle)) {
        [void][SlclipWindows]::ShowWindow($handle, 6)
      }
      return $true
    }, [IntPtr]::Zero) | Out-Null
  }
  Start-Sleep -Milliseconds 50
}
`
