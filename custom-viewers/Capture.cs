using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

public static class VsCodeCapture
{
    private delegate bool WindowVisitor(IntPtr window, IntPtr context);
    [StructLayout(LayoutKind.Sequential)]
    private struct Rect { public int Left, Top, Right, Bottom; }

    [DllImport("user32.dll")] private static extern bool EnumWindows(WindowVisitor visitor, IntPtr context);
    [DllImport("user32.dll")] private static extern bool IsWindowVisible(IntPtr window);
    [DllImport("user32.dll")] private static extern bool IsIconic(IntPtr window);
    [DllImport("user32.dll")] private static extern int GetWindowTextLength(IntPtr window);
    [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr window, out uint process);
    [DllImport("user32.dll")] private static extern bool GetClientRect(IntPtr window, out Rect rect);
    [DllImport("user32.dll")] private static extern bool PrintWindow(IntPtr window, IntPtr dc, uint flags);
    [DllImport("user32.dll")] private static extern bool SetProcessDPIAware();
    [DllImport("dwmapi.dll")] private static extern int DwmGetWindowAttribute(IntPtr window, int flag, out int value, int size);

    private static IntPtr FindCodeWindow()
    {
        IntPtr found = IntPtr.Zero;
        EnumWindows(delegate(IntPtr window, IntPtr unused) {
            if (!IsWindowVisible(window) || IsIconic(window) || GetWindowTextLength(window) < 1) return true;
            uint processId;
            GetWindowThreadProcessId(window, out processId);
            try
            {
                using (Process process = Process.GetProcessById((int)processId))
                {
                    if (!string.Equals(process.ProcessName, "Code", StringComparison.OrdinalIgnoreCase)) return true;
                }
            }
            catch (ArgumentException) { return true; }
            int cloaked;
            if (DwmGetWindowAttribute(window, 14, out cloaked, sizeof(int)) == 0 && cloaked != 0) return true;
            Rect size;
            if (!GetClientRect(window, out size) || size.Right < 320 || size.Bottom < 180) return true;
            found = window;
            return false;
        }, IntPtr.Zero);
        return found;
    }

    private static string Capture()
    {
        IntPtr window = FindCodeWindow();
        if (window == IntPtr.Zero) return "!restore-vscode";
        Rect rect;
        if (!GetClientRect(window, out rect)) return "!restore-vscode";
        int width = rect.Right;
        int height = rect.Bottom;
        if (width < 1 || height < 1 || width > 8192 || height > 8192) return "!restore-vscode";
        using (var original = new Bitmap(width, height, PixelFormat.Format24bppRgb))
        {
            using (Graphics graphics = Graphics.FromImage(original))
            {
                IntPtr dc = graphics.GetHdc();
                try
                {
                    // PW_CLIENTONLY | PW_RENDERFULLCONTENT asks Electron for its own pixels, including when covered.
                    if (!PrintWindow(window, dc, 3)) return "!frame-unavailable";
                }
                finally { graphics.ReleaseHdc(dc); }
            }
            bool nonBlack = false;
            for (int y = 1; y <= 7 && !nonBlack; y++)
                for (int x = 1; x <= 11 && !nonBlack; x++)
                {
                    Color sample = original.GetPixel(width * x / 12, height * y / 8);
                    nonBlack = sample.R > 5 || sample.G > 5 || sample.B > 5;
                }
            if (!nonBlack) return "!frame-unavailable";
            return Encode(original);
        }
    }

    private static string CaptureDesktop()
    {
        var display = System.Windows.Forms.Screen.PrimaryScreen;
        if (display == null) return "!frame-unavailable";
        Rectangle bounds = display.Bounds;
        if (bounds.Width < 1 || bounds.Height < 1 || bounds.Width > 8192 || bounds.Height > 8192)
            return "!frame-unavailable";
        using (var frame = new Bitmap(bounds.Width, bounds.Height, PixelFormat.Format24bppRgb))
        {
            using (Graphics graphics = Graphics.FromImage(frame))
                graphics.CopyFromScreen(bounds.Left, bounds.Top, 0, 0, bounds.Size);
            return Encode(frame);
        }
    }

    private static string Encode(Bitmap original)
    {
        int width = original.Width;
        int height = original.Height;
        double scale = Math.Min(1.0, Math.Min(1920.0 / width, 1200.0 / height));
        using (var output = new Bitmap(Math.Max(1, (int)(width * scale)), Math.Max(1, (int)(height * scale)), PixelFormat.Format24bppRgb))
        using (var bytes = new MemoryStream())
        {
            using (Graphics graphics = Graphics.FromImage(output))
            {
                graphics.InterpolationMode = InterpolationMode.HighQualityBilinear;
                graphics.DrawImage(original, 0, 0, output.Width, output.Height);
            }
            var jpeg = Array.Find(ImageCodecInfo.GetImageEncoders(), item => item.FormatID == ImageFormat.Jpeg.Guid);
            if (jpeg == null) return "!frame-unavailable";
            using (var quality = new EncoderParameters(1))
            {
                quality.Param[0] = new EncoderParameter(Encoder.Quality, 85L);
                output.Save(bytes, jpeg, quality);
            }
            return Convert.ToBase64String(bytes.ToArray());
        }
    }

    public static void Run(bool desktop)
    {
        SetProcessDPIAware();
        while (Console.ReadLine() != null)
        {
            try { Console.WriteLine(desktop ? CaptureDesktop() : Capture()); }
            catch (Exception) { Console.WriteLine("!frame-unavailable"); }
        }
    }

    internal static byte[] Snapshot(bool desktop)
    {
        var frame = desktop ? CaptureDesktop() : Capture();
        return frame.Length == 0 || frame[0] == '!' ? Array.Empty<byte>() : Convert.FromBase64String(frame);
    }
}
