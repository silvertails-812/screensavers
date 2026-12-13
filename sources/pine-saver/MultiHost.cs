﻿using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;

// CODE 시리즈 화면보호기 공용 본체(PineSaver.cs 복사본): 내장된 saver.html 을 Edge 전체화면(kiosk)으로 띄우고,
// 키보드/마우스 입력이 감지되면 Edge 를 끄고 종료한다.
static class PineSaver
{
    [StructLayout(LayoutKind.Sequential)]
    struct LASTINPUTINFO { public uint cbSize; public uint dwTime; }
    [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref LASTINPUTINFO p);
    [DllImport("user32.dll")] static extern bool GetCursorPos(out Point p);
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int cmd);
    [DllImport("user32.dll")] static extern int SetWindowLong(IntPtr h, int idx, int val);
    static readonly IntPtr HWND_TOPMOST = new IntPtr(-1);

    static uint LastInput()
    {
        LASTINPUTINFO i = new LASTINPUTINFO();
        i.cbSize = (uint)Marshal.SizeOf(typeof(LASTINPUTINFO));
        GetLastInputInfo(ref i);
        return i.dwTime;
    }

    static string FindEdge()
    {
        string[] c = {
            Environment.GetEnvironmentVariable("ProgramFiles(x86)") + @"\Microsoft\Edge\Application\msedge.exe",
            Environment.GetEnvironmentVariable("ProgramFiles") + @"\Microsoft\Edge\Application\msedge.exe",
            Environment.GetEnvironmentVariable("LocalAppData") + @"\Microsoft\Edge\Application\msedge.exe",
            Environment.GetEnvironmentVariable("ProgramFiles(x86)") + @"\Google\Chrome\Application\chrome.exe",
            Environment.GetEnvironmentVariable("ProgramFiles") + @"\Google\Chrome\Application\chrome.exe"
        };
        foreach (string p in c) if (File.Exists(p)) return p;
        return null;
    }

    static string Extract()
    {
        string dir = Path.Combine(Environment.GetEnvironmentVariable("LocalAppData"), "PineSaver");
        Directory.CreateDirectory(dir);
        string html = Path.Combine(dir, "saver.html");
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream("saver.html"))
        using (FileStream f = new FileStream(html, FileMode.Create, FileAccess.Write))
        {
            byte[] buf = new byte[65536]; int n;
            while ((n = s.Read(buf, 0, buf.Length)) > 0) f.Write(buf, 0, n);
        }
        return html;
    }

    static int DispNo(Screen sc)
    {
        System.Text.RegularExpressions.Match m = System.Text.RegularExpressions.Regex.Match(sc.DeviceName, @"(\d+)$");
        return m.Success ? int.Parse(m.Groups[1].Value) : 0;
    }

    [STAThread]
    static void Main(string[] args)
    {
        string mode = "/c";
        if (args.Length > 0) mode = args[0].ToLowerInvariant().Substring(0, 2);
        if (mode == "/p") return;                       // 설정창 미리보기: 아무것도 안 함
        if (mode == "/c")
        {
            string nm = Path.GetFileNameWithoutExtension(Application.ExecutablePath);
            MessageBox.Show(nm + " 화면보호기\n\n옵션 없음. 장면이 1분마다 자동으로 바뀝니다.",
                nm, MessageBoxButtons.OK, MessageBoxIcon.Information);
            return;
        }
        if (mode != "/s") return;

        SetProcessDPIAware();
        Cursor.Hide();
        string edge = FindEdge();
        string html = Extract();
        string ud = Path.Combine(Path.GetTempPath(), "pinesaver-profile");

        // 모든 모니터를 검은 창으로 덮고, 기본 모니터 위에 Edge 를 띄운다.
        List<Form> covers = new List<Form>();
        foreach (Screen sc in Screen.AllScreens)
        {
            Form f = new Form();
            f.FormBorderStyle = FormBorderStyle.None;
            f.StartPosition = FormStartPosition.Manual;
            f.Bounds = sc.Bounds;
            f.BackColor = Color.Black;
            f.TopMost = true;
            f.ShowInTaskbar = false;

            f.Show();
            covers.Add(f);
        }

        Rectangle vs = SystemInformation.VirtualScreen;
        bool multi = Screen.AllScreens.Length > 1;
        Process edgeProc = null;
        if (edge != null)
        {
            Rectangle pb = Screen.PrimaryScreen.Bounds;
            string url = "file:///" + html.Replace('\\', '/');
            string common = " --no-first-run --no-default-browser-check --disable-features=Translate --autoplay-policy=no-user-gesture-required"
                          + " --user-data-dir=\"" + ud + "\"";
            string a;
            if (multi)
            {
                // 모니터 배치를 화면에 알려 준다 (가상 화면 왼쪽 위를 0,0 으로)
                System.Text.StringBuilder sb = new System.Text.StringBuilder();
                foreach (Screen sc in Screen.AllScreens)
                {
                    if (sb.Length > 0) sb.Append(';');
                    sb.Append((sc.Bounds.X - vs.X) + "," + (sc.Bounds.Y - vs.Y) + "," + sc.Bounds.Width + "," + sc.Bounds.Height + "," + DispNo(sc));
                }
                a = "--app=\"" + url + "?mons=" + sb.ToString() + "\"" + common + " --window-position=" + vs.X + "," + vs.Y
                  + " --window-size=" + vs.Width + "," + vs.Height;
            }
            else
                a = "--kiosk \"" + url + "\" --edge-kiosk-type=fullscreen" + common + " --window-position=" + pb.X + "," + pb.Y
                  + " --window-size=" + pb.Width + "," + pb.Height;
            try { edgeProc = Process.Start(edge, a); } catch { }
        }

        uint baseInput = LastInput();
        DateTime start = DateTime.UtcNow;

        Rectangle primary = multi ? vs : Screen.PrimaryScreen.Bounds;
        DateTime edgeUp = DateTime.MinValue;
        Timer t = new Timer();
        t.Interval = 100;
        t.Tick += delegate
        {
            // Edge 창을 찾아 맨 위로 올린다(검은 덮개 위). 뜨고 나면 기본 모니터 덮개는 치운다.
            if (edgeProc != null && (edgeUp == DateTime.MinValue || (multi && (DateTime.UtcNow - edgeUp).TotalSeconds < 4)))
            {
                try
                {
                    edgeProc.Refresh();
                    IntPtr h = edgeProc.MainWindowHandle;
                    if (h != IntPtr.Zero)
                    {
                        if (multi)
                        {
                            SetWindowLong(h, -16, unchecked((int)0x90000000));   // WS_POPUP | WS_VISIBLE : 테두리·제목줄 제거
                            SetWindowPos(h, HWND_TOPMOST, primary.X, primary.Y, primary.Width, primary.Height, 0x0060);
                        }
                        else { ShowWindow(h, 3); SetWindowPos(h, HWND_TOPMOST, primary.X, primary.Y, primary.Width, primary.Height, 0x0040); }
                        SetForegroundWindow(h);
                        if (edgeUp == DateTime.MinValue) edgeUp = DateTime.UtcNow;
                    }
                }
                catch { }
            }
            if (edgeUp != DateTime.MinValue && (DateTime.UtcNow - edgeUp).TotalMilliseconds > 1500)
                foreach (Form f in covers) if ((multi || f.Bounds == primary) && f.Visible) f.Hide();
            if ((DateTime.UtcNow - start).TotalMilliseconds < 2500) { baseInput = LastInput(); return; }  // 시작 직후 유예
            if (LastInput() != baseInput) { t.Stop(); Application.Exit(); }
        };
        t.Start();
        Application.Run();

        // 정리: 이 화면보호기가 띄운 Edge(전용 프로필) 프로세스만 종료
        try
        {
            ProcessStartInfo k = new ProcessStartInfo("powershell",
                "-NoProfile -WindowStyle Hidden -Command \"Get-CimInstance Win32_Process -Filter \\\"Name='msedge.exe' OR Name='chrome.exe'\\\" | Where-Object { $_.CommandLine -like '*pinesaver-profile*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }\"");
            k.CreateNoWindow = true; k.UseShellExecute = false;
            Process.Start(k).WaitForExit(8000);
        }
        catch { }
        foreach (Form f in covers) f.Close();
    }
}
