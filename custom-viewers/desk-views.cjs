const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { randomBytes, randomInt, createHash, timingSafeEqual } = require('node:crypto');
const { spawn, execFile } = require('node:child_process');
const { promisify } = require('node:util');
const readline = require('node:readline');

const captureSource = "using System;\nusing System.Diagnostics;\nusing System.Drawing;\nusing System.Drawing.Drawing2D;\nusing System.Drawing.Imaging;\nusing System.IO;\nusing System.Runtime.InteropServices;\n\npublic static class VsCodeCapture\n{\n    private delegate bool WindowVisitor(IntPtr window, IntPtr context);\n    [StructLayout(LayoutKind.Sequential)]\n    private struct Rect { public int Left, Top, Right, Bottom; }\n\n    [DllImport(\"user32.dll\")] private static extern bool EnumWindows(WindowVisitor visitor, IntPtr context);\n    [DllImport(\"user32.dll\")] private static extern bool IsWindowVisible(IntPtr window);\n    [DllImport(\"user32.dll\")] private static extern bool IsIconic(IntPtr window);\n    [DllImport(\"user32.dll\")] private static extern int GetWindowTextLength(IntPtr window);\n    [DllImport(\"user32.dll\")] private static extern uint GetWindowThreadProcessId(IntPtr window, out uint process);\n    [DllImport(\"user32.dll\")] private static extern bool GetClientRect(IntPtr window, out Rect rect);\n    [DllImport(\"user32.dll\")] private static extern bool PrintWindow(IntPtr window, IntPtr dc, uint flags);\n    [DllImport(\"user32.dll\")] private static extern bool SetProcessDPIAware();\n    [DllImport(\"dwmapi.dll\")] private static extern int DwmGetWindowAttribute(IntPtr window, int flag, out int value, int size);\n\n    private static IntPtr FindCodeWindow()\n    {\n        IntPtr found = IntPtr.Zero;\n        EnumWindows(delegate(IntPtr window, IntPtr unused) {\n            if (!IsWindowVisible(window) || IsIconic(window) || GetWindowTextLength(window) < 1) return true;\n            uint processId;\n            GetWindowThreadProcessId(window, out processId);\n            try\n            {\n                using (Process process = Process.GetProcessById((int)processId))\n                {\n                    if (!string.Equals(process.ProcessName, \"Code\", StringComparison.OrdinalIgnoreCase)) return true;\n                }\n            }\n            catch (ArgumentException) { return true; }\n            int cloaked;\n            if (DwmGetWindowAttribute(window, 14, out cloaked, sizeof(int)) == 0 && cloaked != 0) return true;\n            Rect size;\n            if (!GetClientRect(window, out size) || size.Right < 320 || size.Bottom < 180) return true;\n            found = window;\n            return false;\n        }, IntPtr.Zero);\n        return found;\n    }\n\n    private static string Capture()\n    {\n        IntPtr window = FindCodeWindow();\n        if (window == IntPtr.Zero) return \"!restore-vscode\";\n        Rect rect;\n        if (!GetClientRect(window, out rect)) return \"!restore-vscode\";\n        int width = rect.Right;\n        int height = rect.Bottom;\n        if (width < 1 || height < 1 || width > 8192 || height > 8192) return \"!restore-vscode\";\n        using (var original = new Bitmap(width, height, PixelFormat.Format24bppRgb))\n        {\n            using (Graphics graphics = Graphics.FromImage(original))\n            {\n                IntPtr dc = graphics.GetHdc();\n                try\n                {\n                    // PW_CLIENTONLY | PW_RENDERFULLCONTENT asks Electron for its own pixels, including when covered.\n                    if (!PrintWindow(window, dc, 3)) return \"!frame-unavailable\";\n                }\n                finally { graphics.ReleaseHdc(dc); }\n            }\n            bool nonBlack = false;\n            for (int y = 1; y <= 7 && !nonBlack; y++)\n                for (int x = 1; x <= 11 && !nonBlack; x++)\n                {\n                    Color sample = original.GetPixel(width * x / 12, height * y / 8);\n                    nonBlack = sample.R > 5 || sample.G > 5 || sample.B > 5;\n                }\n            if (!nonBlack) return \"!frame-unavailable\";\n            return Encode(original);\n        }\n    }\n\n    private static string CaptureDesktop()\n    {\n        var display = System.Windows.Forms.Screen.PrimaryScreen;\n        if (display == null) return \"!frame-unavailable\";\n        Rectangle bounds = display.Bounds;\n        if (bounds.Width < 1 || bounds.Height < 1 || bounds.Width > 8192 || bounds.Height > 8192)\n            return \"!frame-unavailable\";\n        using (var frame = new Bitmap(bounds.Width, bounds.Height, PixelFormat.Format24bppRgb))\n        {\n            using (Graphics graphics = Graphics.FromImage(frame))\n                graphics.CopyFromScreen(bounds.Left, bounds.Top, 0, 0, bounds.Size);\n            return Encode(frame);\n        }\n    }\n\n    private static string Encode(Bitmap original)\n    {\n        int width = original.Width;\n        int height = original.Height;\n        double scale = Math.Min(1.0, Math.Min(1920.0 / width, 1200.0 / height));\n        using (var output = new Bitmap(Math.Max(1, (int)(width * scale)), Math.Max(1, (int)(height * scale)), PixelFormat.Format24bppRgb))\n        using (var bytes = new MemoryStream())\n        {\n            using (Graphics graphics = Graphics.FromImage(output))\n            {\n                graphics.InterpolationMode = InterpolationMode.HighQualityBilinear;\n                graphics.DrawImage(original, 0, 0, output.Width, output.Height);\n            }\n            ImageCodecInfo jpeg = Array.Find(ImageCodecInfo.GetImageEncoders(), item => item.FormatID == ImageFormat.Jpeg.Guid);\n            using (var quality = new EncoderParameters(1))\n            {\n                quality.Param[0] = new EncoderParameter(Encoder.Quality, 85L);\n                output.Save(bytes, jpeg, quality);\n            }\n            return Convert.ToBase64String(bytes.ToArray());\n        }\n    }\n\n    public static void Run(bool desktop)\n    {\n        SetProcessDPIAware();\n        while (Console.ReadLine() != null)\n        {\n            try { Console.WriteLine(desktop ? CaptureDesktop() : Capture()); }\n            catch (Exception) { Console.WriteLine(\"!frame-unavailable\"); }\n        }\n    }\n}\n";
const mirrorPage = "<!doctype html>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>VS Code</title>\n<style>\n  :root { color-scheme: dark; font: 13px Roboto, \"Segoe UI\", system-ui, sans-serif; background: #0d1015; color: #e9edf4; }\n  body { height: 100vh; margin: 0; display: flex; flex-direction: column; }\n  header { display: flex; align-items: center; gap: 9px; min-height: 32px; padding: 3px 12px; border-bottom: 1px solid #29313d; }\n  header strong { color: #8bc6ff; }\n  #status { font-size: 11px; color: #a5b0c0; margin-right: auto; }\n  button { min-height: 27px; padding: 3px 10px; border: 1px solid #374359; border-radius: 5px; background: #1b2637; color: #e9edf4; }\n  main { display: flex; align-items: center; justify-content: center; flex: 1; min-height: 0; overflow: auto; }\n  #frame { display: block; width: 100%; height: 100%; object-fit: contain; }\n  main.zoom { display: block; }\n  main.zoom #frame { width: auto; height: auto; max-width: none; }\n  #frame[hidden] { display: none; }\n  #message { margin: 15px; text-align: center; color: #a5b0c0; }\n</style>\n<header><strong>VS Code</strong><span id=\"status\">Connecting over USB</span><button id=\"zoom\" type=\"button\" aria-pressed=\"false\">Zoom</button></header>\n<main id=\"view\">\n  <img id=\"frame\" alt=\"Live view of VS Code on your PC\" hidden>\n  <p id=\"message\">Waiting for the VS Code window.</p>\n</main>\n<script>\n\nfunction createDeskViewsAuth() {\n  const storageKey = 'deskpilot.deskviews.session.v1';\n  let credential;\n  let gate;\n  function getKey() {\n    try { return localStorage.getItem(storageKey) || credential; }\n    catch (_) { return credential; }\n  }\n  function saveKey(value) {\n    credential = value;\n    try { if (value) localStorage.setItem(storageKey, value); else localStorage.removeItem(storageKey); } catch (_) {}\n  }\n  function showGate() {\n    if (gate) { gate.hidden = false; return; }\n    gate = document.createElement('section');\n    gate.setAttribute('aria-label', 'DeskPilot USB pairing');\n    gate.className = 'deskviews-pair';\n    gate.innerHTML = '<form><h2>Pair Desk Views</h2><p>Enter the one-time pairing code from the PC.</p><label for=\"deskviews-code\">Pairing code</label><div><input id=\"deskviews-code\" required inputmode=\"numeric\" pattern=\"[0-9]{8}\" maxlength=\"8\" autocomplete=\"off\" enterkeyhint=\"go\"><button type=\"submit\">Pair</button></div><output aria-live=\"polite\"></output></form>';\n    const style = document.createElement('style');\n    style.textContent = '.deskviews-pair{position:fixed;inset:0;z-index:20;display:grid;place-items:center;overflow:auto;background:#10151c;color:#eef2f8;font:15px system-ui;padding:12px;box-sizing:border-box}.deskviews-pair[hidden]{display:none}.deskviews-pair form{width:min(100%,360px);box-sizing:border-box;background:#1b232f;border:1px solid #364254;border-radius:12px;padding:16px}.deskviews-pair h2{margin:0 0 6px;font-size:22px}.deskviews-pair p{margin:0 0 10px;color:#bac6d7}.deskviews-pair label{display:block;margin:0 0 5px}.deskviews-pair form div{display:flex;gap:8px}.deskviews-pair input{min-width:0;flex:1;background:#111821;color:inherit;border:1px solid #52627b;border-radius:6px;padding:8px;font:inherit}.deskviews-pair button{background:#26394f;color:inherit;border:1px solid #52627b;border-radius:6px;padding:8px 14px;font:inherit}.deskviews-pair output{display:block;color:#ffbba7;margin-top:6px}';\n    document.head.append(style);\n    document.body.append(gate);\n    const form = gate.querySelector('form');\n    const input = form.querySelector('input');\n    const submit = form.querySelector('button');\n    const note = form.querySelector('output');\n    form.addEventListener('submit', async event => {\n      event.preventDefault();\n      submit.disabled = true;\n      note.textContent = '';\n      try {\n        const response = await fetch('/pair', {\n          method: 'POST',\n          headers: { 'Content-Type': 'application/json' },\n          body: JSON.stringify({ code: input.value.trim() }),\n          cache: 'no-store',\n        });\n        if (!response.ok) {\n          note.textContent = response.status === 401 ? 'That code is incorrect or expired.' : 'Check the USB connection to the PC.';\n          return;\n        }\n        const result = await response.json();\n        if (!/^[a-f0-9]{64}$/.test(result.key)) throw new Error('invalid pairing response');\n        saveKey(result.key);\n        input.value = '';\n        gate.hidden = true;\n        window.dispatchEvent(new Event('deskviews-paired'));\n      } catch (_) {\n        note.textContent = 'Unable to pair. Check the USB connection.';\n      } finally { submit.disabled = false; }\n    });\n  }\n  if (!getKey()) showGate();\n  return {\n    async fetch(input, options = {}) {\n      const key = getKey();\n      if (!key) { showGate(); throw new Error('Pairing required'); }\n      const response = await fetch(input, {\n        ...options, headers: { ...options.headers, Authorization: 'Bearer ' + key },\n      });\n      if (response.status === 401) { saveKey(null); showGate(); throw new Error('Pairing required'); }\n      if (gate) gate.hidden = true;\n      return response;\n    },\n  };\n}\nconst deskViewsAuth = createDeskViewsAuth();\n\n  const status = document.getElementById('status');\n  const frame = document.getElementById('frame');\n  const message = document.getElementById('message');\n  const zoom = document.getElementById('zoom');\n  let displayedUrl;\n  let visible = false;\n  let timer;\n  let pending;\n  let failures = 0;\n\n  zoom.addEventListener('click', () => {\n    const enlarged = document.getElementById('view').classList.toggle('zoom');\n    zoom.textContent = enlarged ? 'Fit' : 'Zoom';\n    zoom.setAttribute('aria-pressed', String(enlarged));\n  });\n\n  function waiting(text) {\n    frame.hidden = true;\n    message.hidden = false;\n    message.textContent = text;\n    status.textContent = 'Waiting for VS Code';\n  }\n\n  async function nextFrame() {\n    if (document.hidden || !visible || pending) return;\n    const controller = new AbortController();\n    pending = controller;\n    try {\n      const response = await deskViewsAuth.fetch('frame', { cache: 'no-store', signal: controller.signal });\n      if (!response.ok) {\n        const reason = await response.text();\n        const instructions = {\n          'restore-vscode': 'Open or restore a VS Code window on your PC.'\n        };\n        waiting(instructions[reason] || 'Waiting for a new frame from VS Code.');\n      } else {\n        const url = URL.createObjectURL(await response.blob());\n        if (controller.signal.aborted || !visible || document.hidden) {\n          URL.revokeObjectURL(url);\n          return;\n        }\n        const previous = displayedUrl;\n        displayedUrl = url;\n        frame.src = url;\n        frame.hidden = false;\n        message.hidden = true;\n        status.textContent = 'Live over USB';\n        if (previous) URL.revokeObjectURL(previous);\n        failures = 0;\n      }\n    } catch (error) {\n      if (!controller.signal.aborted && ++failures > 2) waiting('Waiting for the PC connection.');\n    } finally {\n      if (pending === controller) pending = null;\n      if (visible && !document.hidden) timer = setTimeout(nextFrame, frame.hidden ? 850 : 260);\n    }\n  }\n\n  function update() {\n    clearTimeout(timer);\n    if (visible && !document.hidden) nextFrame();\n    else if (pending) pending.abort();\n  }\n\n  const observer = new IntersectionObserver(([entry]) => {\n    visible = entry.isIntersecting && entry.intersectionRatio > 0.45;\n    update();\n  }, { threshold: 0.45 });\n  observer.observe(document.body);\n  document.addEventListener('visibilitychange', update);\n  window.addEventListener('pagehide', () => {\n    observer.disconnect();\n    clearTimeout(timer);\n    if (pending) pending.abort();\n    if (displayedUrl) URL.revokeObjectURL(displayedUrl);\n  });\nwindow.addEventListener('deskviews-paired', update);\n</script>\n";
const desktopPage = "<!doctype html>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>Remote Desktop</title>\n<style>\n  :root { color-scheme: dark; font: 13px Roboto, \"Segoe UI\", system-ui, sans-serif; background: #0d1015; color: #e9edf4; }\n  body { height: 100vh; margin: 0; display: flex; flex-direction: column; }\n  header { display: flex; align-items: center; gap: 9px; min-height: 32px; padding: 3px 12px; border-bottom: 1px solid #29313d; }\n  header strong { color: #8bc6ff; }\n  #status { font-size: 11px; color: #a5b0c0; margin-right: auto; }\n  button { min-height: 27px; padding: 3px 10px; border: 1px solid #374359; border-radius: 5px; background: #1b2637; color: #e9edf4; }\n  main { display: flex; align-items: center; justify-content: center; flex: 1; min-height: 0; overflow: auto; }\n  #frame { display: block; width: 100%; height: 100%; object-fit: contain; }\n  main.zoom { display: block; }\n  main.zoom #frame { width: auto; height: auto; max-width: none; }\n  #frame[hidden] { display: none; }\n  #message { margin: 15px; text-align: center; color: #a5b0c0; }\n</style>\n<header><strong>Remote Desktop</strong><span id=\"status\">Connecting over USB</span><button id=\"zoom\" type=\"button\" aria-pressed=\"false\">Zoom</button></header>\n<main id=\"view\">\n  <img id=\"frame\" alt=\"Live view of your primary Windows display\" hidden>\n  <p id=\"message\">Waiting for the Windows desktop.</p>\n</main>\n<script>\n\nfunction createDeskViewsAuth() {\n  const storageKey = 'deskpilot.deskviews.session.v1';\n  let credential;\n  let gate;\n  function getKey() {\n    try { return localStorage.getItem(storageKey) || credential; }\n    catch (_) { return credential; }\n  }\n  function saveKey(value) {\n    credential = value;\n    try { if (value) localStorage.setItem(storageKey, value); else localStorage.removeItem(storageKey); } catch (_) {}\n  }\n  function showGate() {\n    if (gate) { gate.hidden = false; return; }\n    gate = document.createElement('section');\n    gate.setAttribute('aria-label', 'DeskPilot USB pairing');\n    gate.className = 'deskviews-pair';\n    gate.innerHTML = '<form><h2>Pair Desk Views</h2><p>Enter the one-time pairing code from the PC.</p><label for=\"deskviews-code\">Pairing code</label><div><input id=\"deskviews-code\" required inputmode=\"numeric\" pattern=\"[0-9]{8}\" maxlength=\"8\" autocomplete=\"off\" enterkeyhint=\"go\"><button type=\"submit\">Pair</button></div><output aria-live=\"polite\"></output></form>';\n    const style = document.createElement('style');\n    style.textContent = '.deskviews-pair{position:fixed;inset:0;z-index:20;display:grid;place-items:center;overflow:auto;background:#10151c;color:#eef2f8;font:15px system-ui;padding:12px;box-sizing:border-box}.deskviews-pair[hidden]{display:none}.deskviews-pair form{width:min(100%,360px);box-sizing:border-box;background:#1b232f;border:1px solid #364254;border-radius:12px;padding:16px}.deskviews-pair h2{margin:0 0 6px;font-size:22px}.deskviews-pair p{margin:0 0 10px;color:#bac6d7}.deskviews-pair label{display:block;margin:0 0 5px}.deskviews-pair form div{display:flex;gap:8px}.deskviews-pair input{min-width:0;flex:1;background:#111821;color:inherit;border:1px solid #52627b;border-radius:6px;padding:8px;font:inherit}.deskviews-pair button{background:#26394f;color:inherit;border:1px solid #52627b;border-radius:6px;padding:8px 14px;font:inherit}.deskviews-pair output{display:block;color:#ffbba7;margin-top:6px}';\n    document.head.append(style);\n    document.body.append(gate);\n    const form = gate.querySelector('form');\n    const input = form.querySelector('input');\n    const submit = form.querySelector('button');\n    const note = form.querySelector('output');\n    form.addEventListener('submit', async event => {\n      event.preventDefault();\n      submit.disabled = true;\n      note.textContent = '';\n      try {\n        const response = await fetch('/pair', {\n          method: 'POST',\n          headers: { 'Content-Type': 'application/json' },\n          body: JSON.stringify({ code: input.value.trim() }),\n          cache: 'no-store',\n        });\n        if (!response.ok) {\n          note.textContent = response.status === 401 ? 'That code is incorrect or expired.' : 'Check the USB connection to the PC.';\n          return;\n        }\n        const result = await response.json();\n        if (!/^[a-f0-9]{64}$/.test(result.key)) throw new Error('invalid pairing response');\n        saveKey(result.key);\n        input.value = '';\n        gate.hidden = true;\n        window.dispatchEvent(new Event('deskviews-paired'));\n      } catch (_) {\n        note.textContent = 'Unable to pair. Check the USB connection.';\n      } finally { submit.disabled = false; }\n    });\n  }\n  if (!getKey()) showGate();\n  return {\n    async fetch(input, options = {}) {\n      const key = getKey();\n      if (!key) { showGate(); throw new Error('Pairing required'); }\n      const response = await fetch(input, {\n        ...options, headers: { ...options.headers, Authorization: 'Bearer ' + key },\n      });\n      if (response.status === 401) { saveKey(null); showGate(); throw new Error('Pairing required'); }\n      if (gate) gate.hidden = true;\n      return response;\n    },\n  };\n}\nconst deskViewsAuth = createDeskViewsAuth();\n\n  const status = document.getElementById('status');\n  const frame = document.getElementById('frame');\n  const message = document.getElementById('message');\n  const zoom = document.getElementById('zoom');\n  let displayedUrl;\n  let visible = false;\n  let timer;\n  let pending;\n  let failures = 0;\n\n  zoom.addEventListener('click', () => {\n    const enlarged = document.getElementById('view').classList.toggle('zoom');\n    zoom.textContent = enlarged ? 'Fit' : 'Zoom';\n    zoom.setAttribute('aria-pressed', String(enlarged));\n  });\n\n  function waiting(text) {\n    frame.hidden = true;\n    message.hidden = false;\n    message.textContent = text;\n    status.textContent = 'Waiting for the PC';\n  }\n\n  async function nextFrame() {\n    if (document.hidden || !visible || pending) return;\n    const controller = new AbortController();\n    pending = controller;\n    try {\n      const response = await deskViewsAuth.fetch('frame', { cache: 'no-store', signal: controller.signal });\n      if (!response.ok) {\n        const reason = await response.text();\n        const instructions = {\n          'restore-vscode': 'Open or restore a VS Code window on your PC.'\n        };\n        waiting(instructions[reason] || 'Waiting for a new desktop frame.');\n      } else {\n        const url = URL.createObjectURL(await response.blob());\n        if (controller.signal.aborted || !visible || document.hidden) {\n          URL.revokeObjectURL(url);\n          return;\n        }\n        const previous = displayedUrl;\n        displayedUrl = url;\n        frame.src = url;\n        frame.hidden = false;\n        message.hidden = true;\n        status.textContent = 'Live over USB';\n        if (previous) URL.revokeObjectURL(previous);\n        failures = 0;\n      }\n    } catch (error) {\n      if (!controller.signal.aborted && ++failures > 2) waiting('Waiting for the PC connection.');\n    } finally {\n      if (pending === controller) pending = null;\n      if (visible && !document.hidden) timer = setTimeout(nextFrame, frame.hidden ? 850 : 260);\n    }\n  }\n\n  function update() {\n    clearTimeout(timer);\n    if (visible && !document.hidden) nextFrame();\n    else if (pending) pending.abort();\n  }\n\n  const observer = new IntersectionObserver(([entry]) => {\n    visible = entry.isIntersecting && entry.intersectionRatio > 0.45;\n    update();\n  }, { threshold: 0.45 });\n  observer.observe(document.body);\n  document.addEventListener('visibilitychange', update);\n  window.addEventListener('pagehide', () => {\n    observer.disconnect();\n    clearTimeout(timer);\n    if (pending) pending.abort();\n    if (displayedUrl) URL.revokeObjectURL(displayedUrl);\n  });\nwindow.addEventListener('deskviews-paired', update);\n</script>\n";
const githubPage = "<!doctype html>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<title>GitHub</title>\n<style>\n  :root { color-scheme: dark; font: 13px Roboto, \"Segoe UI\", system-ui, sans-serif; background: #11151c; color: #f0f4fa; }\n  * { box-sizing: border-box; }\n  body { margin: 0; padding: 10px 12px; }\n  h1, h2, h3, p { margin: 0; }\n  h1 { font-size: 20px; margin-bottom: 8px; }\n  #accounts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }\n  article { min-width: 0; background: #1a202a; border: 1px solid #303c4a; border-radius: 8px; padding: 9px 10px; }\n  header { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 3px 8px; }\n  h2 { font-size: 15px; color: #a8cfff; }\n  h3 { font-size: 11px; color: #a5b2c4; margin: 9px 0 2px; font-weight: 650; }\n  .meta, .notice { color: #a5b2c4; font-size: 11px; }\n  .notice { margin-top: 6px; }\n  .items { max-height: 83px; overflow: auto; }\n  .row { display: grid; grid-template-columns: 12px minmax(0, 1fr); gap: 4px; padding: 4px 0; border-top: 1px solid #303947; font-size: 11px; }\n  .title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n  .icon { color: #a5b2c4; }\n  .icon[data-ci=\"SUCCESS\"] { color: #8ee0b3; }\n  .icon[data-ci=\"FAILURE\"], .icon[data-ci=\"ERROR\"] { color: #ff9fa8; }\n</style>\n<h1>GitHub</h1>\n<div id=\"accounts\" aria-label=\"GitHub accounts\"></div>\n<script>\n\nfunction createDeskViewsAuth() {\n  const storageKey = 'deskpilot.deskviews.session.v1';\n  let credential;\n  let gate;\n  function getKey() {\n    try { return localStorage.getItem(storageKey) || credential; }\n    catch (_) { return credential; }\n  }\n  function saveKey(value) {\n    credential = value;\n    try { if (value) localStorage.setItem(storageKey, value); else localStorage.removeItem(storageKey); } catch (_) {}\n  }\n  function showGate() {\n    if (gate) { gate.hidden = false; return; }\n    gate = document.createElement('section');\n    gate.setAttribute('aria-label', 'DeskPilot USB pairing');\n    gate.className = 'deskviews-pair';\n    gate.innerHTML = '<form><h2>Pair Desk Views</h2><p>Enter the one-time pairing code from the PC.</p><label for=\"deskviews-code\">Pairing code</label><div><input id=\"deskviews-code\" required inputmode=\"numeric\" pattern=\"[0-9]{8}\" maxlength=\"8\" autocomplete=\"off\" enterkeyhint=\"go\"><button type=\"submit\">Pair</button></div><output aria-live=\"polite\"></output></form>';\n    const style = document.createElement('style');\n    style.textContent = '.deskviews-pair{position:fixed;inset:0;z-index:20;display:grid;place-items:center;overflow:auto;background:#10151c;color:#eef2f8;font:15px system-ui;padding:12px;box-sizing:border-box}.deskviews-pair[hidden]{display:none}.deskviews-pair form{width:min(100%,360px);box-sizing:border-box;background:#1b232f;border:1px solid #364254;border-radius:12px;padding:16px}.deskviews-pair h2{margin:0 0 6px;font-size:22px}.deskviews-pair p{margin:0 0 10px;color:#bac6d7}.deskviews-pair label{display:block;margin:0 0 5px}.deskviews-pair form div{display:flex;gap:8px}.deskviews-pair input{min-width:0;flex:1;background:#111821;color:inherit;border:1px solid #52627b;border-radius:6px;padding:8px;font:inherit}.deskviews-pair button{background:#26394f;color:inherit;border:1px solid #52627b;border-radius:6px;padding:8px 14px;font:inherit}.deskviews-pair output{display:block;color:#ffbba7;margin-top:6px}';\n    document.head.append(style);\n    document.body.append(gate);\n    const form = gate.querySelector('form');\n    const input = form.querySelector('input');\n    const submit = form.querySelector('button');\n    const note = form.querySelector('output');\n    form.addEventListener('submit', async event => {\n      event.preventDefault();\n      submit.disabled = true;\n      note.textContent = '';\n      try {\n        const response = await fetch('/pair', {\n          method: 'POST',\n          headers: { 'Content-Type': 'application/json' },\n          body: JSON.stringify({ code: input.value.trim() }),\n          cache: 'no-store',\n        });\n        if (!response.ok) {\n          note.textContent = response.status === 401 ? 'That code is incorrect or expired.' : 'Check the USB connection to the PC.';\n          return;\n        }\n        const result = await response.json();\n        if (!/^[a-f0-9]{64}$/.test(result.key)) throw new Error('invalid pairing response');\n        saveKey(result.key);\n        input.value = '';\n        gate.hidden = true;\n        window.dispatchEvent(new Event('deskviews-paired'));\n      } catch (_) {\n        note.textContent = 'Unable to pair. Check the USB connection.';\n      } finally { submit.disabled = false; }\n    });\n  }\n  if (!getKey()) showGate();\n  return {\n    async fetch(input, options = {}) {\n      const key = getKey();\n      if (!key) { showGate(); throw new Error('Pairing required'); }\n      const response = await fetch(input, {\n        ...options, headers: { ...options.headers, Authorization: 'Bearer ' + key },\n      });\n      if (response.status === 401) { saveKey(null); showGate(); throw new Error('Pairing required'); }\n      if (gate) gate.hidden = true;\n      return response;\n    },\n  };\n}\nconst deskViewsAuth = createDeskViewsAuth();\n\n  const container = document.getElementById('accounts');\n  let active = false;\n  let timer;\n  let loading = false;\n\n  function node(tag, className, text) {\n    const element = document.createElement(tag);\n    if (className) element.className = className;\n    if (text != null) element.textContent = text;\n    return element;\n  }\n\n  function section(card, label, entries) {\n    card.append(node('h3', '', label));\n    const list = node('div', 'items');\n    if (!entries.length) list.append(node('p', 'meta', 'None'));\n    for (const item of entries) {\n      const row = node('div', 'row');\n      const mark = node('span', 'icon', ({ SUCCESS: '✓', FAILURE: '×', ERROR: '×', PENDING: '•', EXPECTED: '•' })[item.ci] || '◇');\n      if (item.ci) mark.dataset.ci = item.ci;\n      const title = node('span', 'title', item.repo + '#' + item.number + '  ' + item.title);\n      title.title = title.textContent;\n      row.append(mark, title);\n      list.append(row);\n    }\n    card.append(list);\n  }\n\n  function render(accounts) {\n    if (!accounts?.length) {\n      container.replaceChildren(node('p', 'notice', accounts ? 'No GitHub accounts are configured.' : 'Pair the viewer to see configured GitHub accounts.'));\n      return;\n    }\n    const next = accounts.map(account => {\n      const name = account.name;\n      const card = node('article');\n      const heading = node('header');\n      heading.append(node('h2', '', '@' + name));\n      if (account?.notifications != null) heading.append(node('span', 'meta', (account.notifications >= 50 ? '50+' : account.notifications) + ' notifications'));\n      card.append(heading);\n      if (account.state === 'sign-in') {\n        card.append(node('p', 'notice', 'Sign in to this account through GitHub CLI on the PC.'));\n        return card;\n      }\n      if (account.state === 'error') card.append(node('p', 'notice', account.updatedAt ? 'Last available activity' : 'GitHub could not refresh this account.'));\n      if (account.updatedAt) {\n        section(card, 'Review requests', account.reviews);\n        section(card, 'Your open pull requests', account.pulls);\n      }\n      return card;\n    });\n    container.replaceChildren(...next);\n  }\n\n  async function refresh() {\n    if (!active || document.hidden || loading) return;\n    loading = true;\n    try {\n      const response = await deskViewsAuth.fetch('accounts', { cache: 'no-store' });\n      if (response.ok) render(await response.json());\n    } catch (_) {\n      // Keep the last visible activity during a USB interruption.\n    } finally {\n      loading = false;\n      if (active) timer = setTimeout(refresh, 15000);\n    }\n  }\n\n  render();\n  const observer = new IntersectionObserver(([entry]) => {\n    active = entry.isIntersecting && entry.intersectionRatio > .45;\n    clearTimeout(timer);\n    if (active) refresh();\n  }, { threshold: .45 });\n  observer.observe(document.documentElement);\n  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });\nwindow.addEventListener('deskviews-paired', refresh);\n</script>\n";
const usageWidget = "<style>\n  :root { color-scheme: dark; font-family: Roboto, \"Segoe UI\", system-ui, sans-serif; }\n  * { box-sizing: border-box; }\n  body { margin: 0; }\n  main { height: 100%; padding: 12px; overflow: auto; background: #161b23; color: #f1f4f9; border: 1px solid #303947; border-radius: 9px; }\n  header { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 9px; }\n  h1, h2, p { margin: 0; }\n  h1 { font-size: 17px; font-weight: 700; letter-spacing: -.025em; }\n  h2 { font-size: 13px; color: var(--accent); }\n  .meta { font-size: 10px; color: #a9b6c8; }\n  #usage { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 13px; }\n  .provider { min-width: 0; }\n  .provider + .provider { border-left: 1px solid #303947; padding-left: 12px; }\n  .limits { display: grid; gap: 5px; margin-top: 5px; }\n  .quota { min-width: 0; }\n  .quota-top { display: flex; gap: 4px; justify-content: space-between; align-items: baseline; font-size: 11px; }\n  .window { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }\n  .percent { color: var(--accent); font-variant-numeric: tabular-nums; white-space: nowrap; }\n  .reset { color: #a9b6c8; font-size: 10px; }\n  .meter { height: 3px; margin: 2px 0 1px; border-radius: 3px; overflow: hidden; background: #313a48; }\n  .meter span { display: block; height: 100%; background: var(--accent); border-radius: inherit; }\n  .meter[data-level=\"high\"] span { background: #ffba75; }\n  .meter[data-level=\"critical\"] span { background: #ff939d; }\n  @media (max-width: 450px) {\n    main { padding: 8px; }\n    #usage { gap: 8px; }\n    .provider + .provider { padding-left: 7px; }\n  }\n</style>\n<main>\n  <header><h1>AI usage</h1><p class=\"meta\">% used · reset in</p></header>\n  <div id=\"usage\"></div>\n</main>\n<script>\n  (() => {\n    const providers = [\n      { id: 'antigravity', name: 'Antigravity', accent: '#a5b4fc' },\n      { id: 'codex', name: 'Codex', accent: '#79dfbf' },\n      { id: 'claude', name: 'Claude', accent: '#f4ac8e' },\n      { id: 'cursor', name: 'Cursor', accent: '#b9caff' }\n    ];\n    const view = document.getElementById('usage');\n\n    function element(tag, className, text) {\n      const node = document.createElement(tag);\n      if (className) node.className = className;\n      if (text != null) node.textContent = text;\n      return node;\n    }\n\n    function duration(milliseconds) {\n      const minutes = Math.floor(milliseconds / 60000);\n      if (minutes < 1) return '<1m';\n      if (minutes < 60) return minutes + 'm';\n      const hours = Math.floor(minutes / 60);\n      if (hours < 24) return hours + 'h ' + minutes % 60 + 'm';\n      return Math.floor(hours / 24) + 'd ' + hours % 24 + 'h';\n    }\n\n    function quotaRow(limit) {\n      const value = Math.min(100, Math.max(0, limit.percent));\n      const name = limit.label || 'Usage';\n      const label = name.replace(/^5-hour(?: session)?/i, '5h').replace(/^Weekly/i, 'Week')\n        .replace(/ \\(([^)]+)\\)/g, ' · $1');\n      const reset = limit.resetsAt ? limit.resetsAt - Date.now() : null;\n      const resetText = reset == null ? '—' : reset <= 0 ? 'Due' : duration(reset);\n      const row = element('div', 'quota');\n      const top = element('div', 'quota-top');\n      const title = element('span', 'window', label);\n      title.title = name;\n      const measure = element('span', '', '');\n      measure.append(element('strong', 'percent', Math.round(value) + '%'), element('span', 'reset', ' · ' + resetText));\n      top.append(title, measure);\n      const meter = element('div', 'meter');\n      meter.setAttribute('role', 'progressbar');\n      meter.setAttribute('aria-label', name + ' used');\n      meter.setAttribute('aria-valuenow', Math.round(value));\n      if (value >= 95) meter.dataset.level = 'critical';\n      else if (value >= 80) meter.dataset.level = 'high';\n      const fill = element('span');\n      fill.style.width = value + '%';\n      meter.append(fill);\n      row.append(top, meter);\n      return row;\n    }\n\n    function render(data) {\n      view.replaceChildren();\n      for (const provider of providers) {\n        const item = data?.providers?.find(entry => entry.id === provider.id);\n        const column = element('section', 'provider');\n        column.style.setProperty('--accent', provider.accent);\n        const title = element('h2', '', provider.name);\n        const limits = element('div', 'limits');\n        const entries = (item?.limits || []).filter(limit => Number.isFinite(limit.percent));\n        if (entries.length) limits.append(...entries.map(quotaRow));\n        else limits.append(element('p', 'meta', data ? (provider.id === 'cursor' ? 'Sessions below' : 'Usage unavailable') : 'Loading usage…'));\n        if (item?.error && entries.length) limits.append(element('p', 'meta', 'Last known usage'));\n        column.append(title, limits);\n        view.append(column);\n      }\n    }\n\n    render(deskpilot.data.quotas);\n    deskpilot.on('quotas', render);\n  })();\n</script>\n";
const run = promisify(execFile);
const root = path.join(process.env.LOCALAPPDATA || '.', 'DeskPilot', 'DeskViews');
const settingsPath = path.join(root, 'local.json');
const installedScript = path.join(root, 'desk-views.cjs');
const capturePath = path.join(root, 'Capture.cs');
const deskpilot = 'http://127.0.0.1:28765';
const graphQL = `query {
  viewer {
    login
    pullRequests(first: 8, states: OPEN, orderBy: { field: UPDATED_AT, direction: DESC }) {
      nodes { number title repository { name } commits(last: 1) { nodes { commit { statusCheckRollup { state } } } } }
    }
  }
  search(query: "is:open is:pr review-requested:@me archived:false", type: ISSUE, first: 8) {
    nodes { ... on PullRequest { number title repository { name } } }
  }
}`;

function settings() {
  return JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
}

function githubAccounts(config) {
  const accounts = config.githubAccounts ?? [];
  assert.ok(Array.isArray(accounts), 'githubAccounts must be an array of GitHub logins');
  return [...new Set(accounts.map(account => {
    assert.ok(typeof account === 'string', 'Each GitHub login must be a string');
    const login = account.trim().toLowerCase();
    assert.ok(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(login) && login.length <= 39,
      'githubAccounts contains an invalid GitHub login');
    return login;
  }))];
}

function address(config) {
  return 'http://127.0.0.1:' + config.port;
}

async function request(route, options = {}) {
  const response = await fetch(deskpilot + route, { ...options, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(route + ' returned HTTP ' + response.status);
  return response;
}

async function reverse(config) {
  const port = 'tcp:' + config.port;
  const options = { windowsHide: true, timeout: 3500 };
  const { stdout } = await run(config.adb, ['-s', config.serial, 'reverse', '--list'], options);
  const existing = stdout.split(/\r?\n/).map(line => line.trim().split(/\s+/)).find(line => line.at(-2) === port);
  if (existing && existing.at(-1) !== port) throw new Error('The selected USB port is already allocated');
  if (!existing) await run(config.adb, ['-s', config.serial, 'reverse', '--no-rebind', port, port], options);
}

function captureReader(desktop = false) {
  let processHandle;
  let pending;
  let idleTimer;
  function stop() {
    const handle = processHandle;
    processHandle = null;
    if (handle) handle.kill();
    if (pending) pending.finish({ status: 'frame-unavailable' });
  }
  function start() {
    const command = "$ErrorActionPreference='Stop'; Add-Type -AssemblyName System.Drawing; Add-Type -AssemblyName System.Windows.Forms; " +
      "Add-Type -TypeDefinition ([IO.File]::ReadAllText('Capture.cs')) -ReferencedAssemblies System.Drawing,System.Windows.Forms; [VsCodeCapture]::Run(" + (desktop ? "$true" : "$false") + ")";
    const handle = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', command], {
      cwd: root, windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'],
    });
    handle.stdin.on('error', () => { if (processHandle === handle) stop(); });
    handle.on('error', () => { if (processHandle === handle) stop(); });
    handle.on('exit', () => { if (processHandle === handle) stop(); });
    const lines = readline.createInterface({ input: handle.stdout });
    lines.on('line', line => {
      if (!pending || processHandle !== handle) return;
      if (/^!(restore-vscode|frame-unavailable)$/.test(line)) pending.finish({ status: line.slice(1) });
      else {
        const bytes = Buffer.from(line, 'base64');
        const jpeg = bytes.length > 500 && bytes[0] === 255 && bytes[1] === 216;
        pending.finish(jpeg ? { bytes } : { status: 'frame-unavailable' });
      }
    });
    return handle;
  }
  return () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(stop, 8000);
    if (pending) return pending.promise;
    if (!processHandle) processHandle = start();
    let finish;
    const promise = new Promise(resolve => { finish = resolve; });
    const timeout = setTimeout(stop, 6000);
    pending = {
      promise,
      finish(result) {
        clearTimeout(timeout);
        pending = null;
        finish(result);
      },
    };
    processHandle.stdin.write('\n');
    return promise;
  };
}

function accountReader(config) {
  const accounts = githubAccounts(config);
  const cache = new Map();
  const pending = new Map();
  const localEnv = { ...process.env };
  delete localEnv.GH_TOKEN;
  delete localEnv.GITHUB_TOKEN;
  localEnv.GH_PROMPT_DISABLED = '1';
  const options = { timeout: 17000, windowsHide: true, maxBuffer: 1024 * 1024 };
  function prs(nodes) {
    return nodes.filter(pr => pr.number).map(pr => ({
      repo: pr.repository.name, number: pr.number, title: pr.title,
      ci: pr.commits?.nodes?.[0]?.commit?.statusCheckRollup?.state ?? null,
    }));
  }
  async function refresh(name) {
    let token;
    try {
      const { stdout } = await run(config.gh, ['auth', 'token', '--hostname', 'github.com', '--user', name], { ...options, env: localEnv });
      token = stdout.trim();
      if (!token) return { name, state: 'sign-in' };
    } catch (_) { return { name, state: 'sign-in' }; }
    const env = { ...localEnv, GH_HOST: 'github.com', GH_TOKEN: token };
    try {
      const [graph, notifications] = await Promise.allSettled([
        run(config.gh, ['api', 'graphql', '-f', 'query=' + graphQL], { ...options, env }),
        run(config.gh, ['api', 'notifications?per_page=50'], { ...options, env }),
      ]);
      if (graph.status === 'rejected') throw new Error('GitHub query failed');
      const data = JSON.parse(graph.value.stdout).data;
      if (data?.viewer?.login.toLowerCase() !== name) throw new Error('Unexpected GitHub account');
      let count = null;
      if (notifications.status === 'fulfilled') count = JSON.parse(notifications.value.stdout).length;
      return {
        name, state: 'live', updatedAt: Date.now(), notifications: count,
        reviews: prs(data.search.nodes), pulls: prs(data.viewer.pullRequests.nodes),
      };
    } catch (_) {
      return { ...cache.get(name)?.data, name, state: 'error' };
    }
  }
  return async () => Promise.all(accounts.map(name => {
    const existing = cache.get(name);
    if (existing && existing.expiry > Date.now()) return existing.data;
    if (!pending.has(name)) pending.set(name, refresh(name).then(data => {
      cache.set(name, { data, expiry: Date.now() + (data.state === 'live' ? 90000 : 15000) });
      return data;
    }).finally(() => pending.delete(name)));
    return pending.get(name);
  }));
}

function send(response, status, type, content) {
  response.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors http://appassets.androidplatform.net https://appassets.androidplatform.net http://127.0.0.1:28765; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' blob:; connect-src 'self'; form-action 'none'",
  });
  response.end(content);
}


const accessPath = path.join(root, 'access.json');
const sessionLifetime = 30 * 24 * 60 * 60 * 1000;

function readAccess() {
  try { return JSON.parse(fs.readFileSync(accessPath, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return {}; throw error; }
}

function replaceFile(file, data) {
  const temp = file + '.' + randomBytes(8).toString('hex') + '.tmp';
  try {
    fs.writeFileSync(temp, data, { encoding: 'utf8', flag: 'wx' });
    fs.renameSync(temp, file);
  } finally {
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
  }
}

function digest(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

function equalHash(actual, expected) {
  return typeof actual === 'string' && typeof expected === 'string'
    && /^[a-f0-9]{64}$/.test(actual) && /^[a-f0-9]{64}$/.test(expected)
    && timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(expected, 'hex'));
}

function bearer(req) {
  return (req.headers.authorization || '').match(/^Bearer ([a-f0-9]{64})$/)?.[1] || '';
}

function signedIn(req) {
  const auth = readAccess().session;
  const key = bearer(req);
  return !!key && auth?.expires > Date.now() && equalHash(digest(key), auth.hash);
}

function pairingCode() {
  const access = readAccess();
  const code = String(randomInt(10000000, 100000000));
  const salt = randomBytes(16).toString('hex');
  access.pair = { salt, hash: digest(salt + code), attempts: 5, expires: Date.now() + 5 * 60 * 1000 };
  replaceFile(accessPath, JSON.stringify(access));
  console.log(code);
}

async function pair(req, response, config) {
  if (req.method !== 'POST' || req.headers.origin !== address(config)
      || req.headers['content-type'] !== 'application/json')
    return send(response, 403, 'text/plain', 'Pair from a Desk Views page');
  let body = '';
  for await (const chunk of req) {
    body += chunk.toString('utf8');
    if (body.length > 64) return send(response, 400, 'text/plain', 'Invalid pairing request');
  }
  let code;
  try { code = JSON.parse(body).code; } catch (_) {}
  const access = readAccess();
  const pending = access.pair;
  if (!pending || pending.expires <= Date.now() || pending.attempts <= 0)
    return send(response, 401, 'text/plain', 'Pairing code expired');
  if (typeof code !== 'string' || !/^\d{8}$/.test(code) || !equalHash(digest(pending.salt + code), pending.hash)) {
    pending.attempts--;
    replaceFile(accessPath, JSON.stringify(access));
    return send(response, 401, 'text/plain', 'Invalid pairing code');
  }
  const key = randomBytes(32).toString('hex');
  replaceFile(accessPath, JSON.stringify({ session: { hash: digest(key), expires: Date.now() + sessionLifetime } }));
  return send(response, 200, 'application/json', JSON.stringify({ key }));
}

function serve(config) {
  const prefix = '';
  let usbAttached = false;
  const privatePaths = new Set(['/mirror/frame','/desktop/frame','/github/accounts']);
  const capture = captureReader();
  const captureDesktop = captureReader(true);
  const github = accountReader(config);
  const metrics = { pageLoads: 0, frames: 0, androidFrames: 0, desktopFrames: 0, androidDesktopFrames: 0, githubPageLoads: 0, githubReads: 0, androidGithubReads: 0, lastCapture: null };
  const server = http.createServer(async (req, response) => {
    const host = req.headers.host;
    if (host !== '127.0.0.1:' + config.port) {
      return send(response, 404, 'text/plain', 'Not found');
    }
    try {
      if (req.url === '/pair') {
        if (!usbAttached) return send(response, 503, 'text/plain', 'USB phone unavailable');
        return await pair(req, response, config);
      }
      if (req.method !== 'GET') return send(response, 404, 'text/plain', 'Not found');
      if (req.url === '/health') return send(response, 200, 'text/plain', 'Ready');
      if (req.url === '/status' && !equalHash(bearer(req), config.operatorKey))
        return send(response, 401, 'text/plain', 'Operator authentication required');
      if (privatePaths.has(req.url)) {
        if (!signedIn(req)) return send(response, 401, 'text/plain', 'Pairing required');
        if (!usbAttached) return send(response, 503, 'text/plain', 'USB phone unavailable');
      }
      switch (req.url) {
        case prefix + '/mirror/':
          metrics.pageLoads++;
          return send(response, 200, 'text/html; charset=utf-8', mirrorPage);
        case prefix + '/mirror/frame': {
          const frame = await capture();
          metrics.lastCapture = frame.status || 'live';
          if (!frame.bytes) return send(response, 503, 'text/plain', frame.status);
          metrics.frames++;
          if (/Android/i.test(req.headers['user-agent'] || '')) metrics.androidFrames++;
          return send(response, 200, 'image/jpeg', frame.bytes);
        }
        case prefix + '/github/':
          metrics.githubPageLoads++;
          return send(response, 200, 'text/html; charset=utf-8', githubPage);
        case prefix + '/github/accounts':
          metrics.githubReads++;
          if (/Android/i.test(req.headers['user-agent'] || '')) metrics.androidGithubReads++;
          return send(response, 200, 'application/json', JSON.stringify(await github()));
        case prefix + '/desktop/':
          return send(response, 200, 'text/html; charset=utf-8', desktopPage);
        case prefix + '/desktop/frame': {
          const frame = await captureDesktop();
          if (!frame.bytes) return send(response, 503, 'text/plain', frame.status);
          metrics.desktopFrames++;
          if (/Android/i.test(req.headers['user-agent'] || '')) metrics.androidDesktopFrames++;
          return send(response, 200, 'image/jpeg', frame.bytes);
        }
        case prefix + '/status':
          return send(response, 200, 'application/json', JSON.stringify(metrics));
        default:
          return send(response, 404, 'text/plain', 'Not found');
      }
    } catch (_) {
      if (!response.headersSent) send(response, 503, 'text/plain', 'Temporarily unavailable');
    }
  });
  let updating = false;
  async function attach() {
    if (updating) return;
    updating = true;
    try { await reverse(config); usbAttached = true; } catch (_) { usbAttached = false; }
    finally { updating = false; }
  }
  server.requestTimeout = 5000;
  server.headersTimeout = 5000;
  server.listen(config.port, '127.0.0.1', () => {
    attach();
    setInterval(attach, 8000);
  });
}

async function prepare() {
  fs.mkdirSync(root, { recursive: true });
  let config;
  if (fs.existsSync(settingsPath)) config = settings();
  else {
    const adb = process.env.DESKPILOT_MIRROR_ADB;
    const gh = process.env.DESKPILOT_MIRROR_GH;
    assert.ok(adb && fs.existsSync(adb) && gh && fs.existsSync(gh), 'The PC tools are unavailable');
    const { stdout } = await run(adb, ['devices'], { windowsHide: true, timeout: 5000 });
    const connected = [...stdout.matchAll(/^([^\s]+)\s+device\s*$/gm)].map(match => match[1]);
    assert.equal(connected.length, 1, 'Connect just the Android running DeskPilot');
    config = { port: 28767, serial: connected[0], operatorKey: randomBytes(32).toString('hex'), adb, gh, githubAccounts: [] };
    fs.writeFileSync(settingsPath, JSON.stringify(config), { flag: 'wx' });
  }
  if (path.resolve(__filename) !== installedScript) fs.copyFileSync(__filename, installedScript);
  fs.writeFileSync(capturePath, captureSource, 'utf8');
  const statusUrl = address(config) + '/health';
  const online = () => fetch(statusUrl, { signal: AbortSignal.timeout(700) }).then(response => response.ok).catch(() => false);
  if (!await online()) {
    const child = spawn(process.execPath, [installedScript, 'serve'], { detached: true, windowsHide: true, stdio: 'ignore' });
    child.unref();
    for (let n = 0; n < 12 && !await online(); n++) await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(await online(), 'The USB view server did not start');
  await reverse(config);
  console.log('USB view server ready on the PC');
}

async function status() {
  const config = settings();
  const response = await fetch(address(config) + '/status', { headers: { Authorization: 'Bearer ' + config.operatorKey }, signal: AbortSignal.timeout(3000) });
  if (!response.ok) throw new Error('Desk Views status HTTP ' + response.status);
  console.log(await response.text());
}

const action = process.argv[2];
if (action === 'serve') serve(settings());
else if (action === 'pairing-code') pairingCode();
else {
  const task = action === 'prepare' ? prepare() : status();
  task.catch(error => { console.error(error.message); process.exitCode = 1; });
}
