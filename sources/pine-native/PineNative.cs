using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Text.RegularExpressions;
using System.Windows.Forms;

// PineNative — OpenGL 직접 그리기 화면보호기
// 장면 패스 → 부동소수점 텍스처(밉맵) → 블룸·톤매핑 패스. 장면 4종을 순환하며 모든 모니터에 이어서 그린다.
namespace PineNative
{
    static class GL
    {
        const string G = "opengl32.dll", U = "user32.dll", D = "gdi32.dll";
        [StructLayout(LayoutKind.Sequential)]
        public struct PFD { public ushort nSize, nVersion; public uint dwFlags; public byte iPixelType, cColorBits, cRedBits, cRedShift, cGreenBits, cGreenShift, cBlueBits, cBlueShift, cAlphaBits, cAlphaShift, cAccumBits, cAccumRedBits, cAccumGreenBits, cAccumBlueBits, cAccumAlphaBits, cDepthBits, cStencilBits, cAuxBuffers, iLayerType, bReserved; public uint dwLayerMask, dwVisibleMask, dwDamageMask; }
        [DllImport(U)] public static extern IntPtr GetDC(IntPtr h);
        [DllImport(D)] public static extern int ChoosePixelFormat(IntPtr dc, ref PFD p);
        [DllImport(D)] public static extern bool SetPixelFormat(IntPtr dc, int f, ref PFD p);
        [DllImport(D)] public static extern bool SwapBuffers(IntPtr dc);
        [DllImport(G)] public static extern IntPtr wglCreateContext(IntPtr dc);
        [DllImport(G)] public static extern bool wglMakeCurrent(IntPtr dc, IntPtr rc);
        [DllImport(G)] public static extern IntPtr wglGetProcAddress(string n);
        [DllImport(G)] public static extern void glViewport(int x, int y, int w, int h);
        [DllImport(G)] public static extern void glDrawArrays(int mode, int first, int count);
        [DllImport(G)] public static extern void glReadPixels(int x, int y, int w, int h, int fmt, int type, byte[] data);
        [DllImport(G)] public static extern void glFinish();
        [DllImport(G)] public static extern IntPtr glGetString(int name);
        [DllImport(G)] public static extern void glGenTextures(int n, out uint t);
        [DllImport(G)] public static extern void glBindTexture(int target, uint t);
        [DllImport(G)] public static extern void glTexImage2D(int target, int level, int ifmt, int w, int h, int border, int fmt, int type, IntPtr data);
        [DllImport(G)] public static extern void glTexParameteri(int target, int pname, int v);
        [DllImport(G)] public static extern void glDeleteTextures(int n, ref uint t);

        public delegate uint CreateShaderD(int t); public delegate void ShaderSourceD(uint s, int n, string[] src, int[] len); public delegate void CompileD(uint s);
        public delegate void GetShaderivD(uint s, int pn, out int v); public delegate void GetShaderInfoLogD(uint s, int max, out int len, StringBuilder sb);
        public delegate uint CreateProgramD(); public delegate void AttachD(uint p, uint s); public delegate void LinkD(uint p); public delegate void UseD(uint p);
        public delegate void GetProgramivD(uint p, int pn, out int v); public delegate void GetProgramInfoLogD(uint p, int max, out int len, StringBuilder sb);
        public delegate int GetUniLocD(uint p, string n); public delegate void Uni2fD(int l, float a, float b); public delegate void Uni1fD(int l, float a); public delegate void Uni1iD(int l, int a);
        public delegate void GenD(int n, out uint v); public delegate void BindD(int target, uint v); public delegate void BindVAOD(uint v); public delegate bool SwapIntD(int i);
        public delegate void FbTexD(int target, int att, int textarget, uint tex, int level); public delegate void GenMipD(int target);
        public static CreateShaderD CreateShader; public static ShaderSourceD ShaderSource; public static CompileD CompileShader; public static GetShaderivD GetShaderiv; public static GetShaderInfoLogD GetShaderInfoLog;
        public static CreateProgramD CreateProgram; public static AttachD AttachShader; public static LinkD LinkProgram; public static UseD UseProgram; public static GetProgramivD GetProgramiv; public static GetProgramInfoLogD GetProgramInfoLog;
        public static GetUniLocD GetUniformLocation; public static Uni2fD Uniform2f; public static Uni1fD Uniform1f; public static Uni1iD Uniform1i; public static GenD GenVertexArrays, GenFramebuffers; public static BindVAOD BindVertexArray; public static BindD BindFramebuffer; public static SwapIntD SwapInterval;
        public static FbTexD FramebufferTexture2D; public static GenMipD GenerateMipmap;

        static T Fn<T>(string name) where T : class { IntPtr p = wglGetProcAddress(name); if (p == IntPtr.Zero) return null; return Marshal.GetDelegateForFunctionPointer(p, typeof(T)) as T; }
        public static void Load()
        {
            CreateShader = Fn<CreateShaderD>("glCreateShader"); ShaderSource = Fn<ShaderSourceD>("glShaderSource"); CompileShader = Fn<CompileD>("glCompileShader"); GetShaderiv = Fn<GetShaderivD>("glGetShaderiv"); GetShaderInfoLog = Fn<GetShaderInfoLogD>("glGetShaderInfoLog");
            CreateProgram = Fn<CreateProgramD>("glCreateProgram"); AttachShader = Fn<AttachD>("glAttachShader"); LinkProgram = Fn<LinkD>("glLinkProgram"); UseProgram = Fn<UseD>("glUseProgram"); GetProgramiv = Fn<GetProgramivD>("glGetProgramiv"); GetProgramInfoLog = Fn<GetProgramInfoLogD>("glGetProgramInfoLog");
            GetUniformLocation = Fn<GetUniLocD>("glGetUniformLocation"); Uniform2f = Fn<Uni2fD>("glUniform2f"); Uniform1f = Fn<Uni1fD>("glUniform1f"); Uniform1i = Fn<Uni1iD>("glUniform1i");
            GenVertexArrays = Fn<GenD>("glGenVertexArrays"); BindVertexArray = Fn<BindVAOD>("glBindVertexArray"); SwapInterval = Fn<SwapIntD>("wglSwapIntervalEXT");
            GenFramebuffers = Fn<GenD>("glGenFramebuffers"); BindFramebuffer = Fn<BindD>("glBindFramebuffer"); FramebufferTexture2D = Fn<FbTexD>("glFramebufferTexture2D"); GenerateMipmap = Fn<GenMipD>("glGenerateMipmap");
        }
    }

    class GLForm : Form
    {
        public static readonly string[] SceneFiles = { "bh.frag", "galaxy.frag", "nebula.frag", "pulsar.frag" };
        IntPtr dc, rc; uint progPost, fbo, tex; int sw, sh; uint[] progScene = new uint[4]; int[] uSR = new int[4], uST = new int[4], uSQ = new int[4]; int uPR, uPT, uPQ, uPTex, uPF;
        public string GpuInfo = "", Error;
        public bool InitGL()
        {
            dc = GL.GetDC(Handle); GL.PFD pfd = new GL.PFD(); pfd.nSize = (ushort)Marshal.SizeOf(typeof(GL.PFD)); pfd.nVersion = 1; pfd.dwFlags = 0x4 | 0x20 | 0x1; pfd.iPixelType = 0; pfd.cColorBits = 32;
            int f = GL.ChoosePixelFormat(dc, ref pfd); GL.SetPixelFormat(dc, f, ref pfd); rc = GL.wglCreateContext(dc); GL.wglMakeCurrent(dc, rc); GL.Load();
            if (GL.CreateShader == null || GL.GenFramebuffers == null) { Error = "OpenGL 3.x 이상이 필요합니다"; return false; }
            GpuInfo = Marshal.PtrToStringAnsi(GL.glGetString(0x1F01)) + " / GL " + Marshal.PtrToStringAnsi(GL.glGetString(0x1F02)); if (GL.SwapInterval != null) GL.SwapInterval(1);
            string vsSrc = "#version 330 core\nvoid main(){ vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2); gl_Position = vec4(p*2.0-1.0, 0.0, 1.0); }";
            uint vs = Compile(0x8B31, vsSrc); if (vs == 0) return false;
            for (int i = 0; i < 4; i++) { progScene[i] = Link(vs, ReadRes(SceneFiles[i])); if (progScene[i] == 0) { Error = SceneFiles[i] + ": " + Error; return false; } }
            progPost = Link(vs, ReadRes("post.frag")); if (progPost == 0) return false;
            for (int i = 0; i < 4; i++) { GL.UseProgram(progScene[i]); uSR[i] = U(progScene[i], "R"); uST[i] = U(progScene[i], "T"); uSQ[i] = U(progScene[i], "Q"); }
            GL.UseProgram(progPost); uPR = U(progPost, "R"); uPT = U(progPost, "T"); uPQ = U(progPost, "Q"); uPTex = U(progPost, "tex"); uPF = U(progPost, "Fd");
            uint vao; GL.GenVertexArrays(1, out vao); GL.BindVertexArray(vao); return true;
        }
        static int U(uint p, string n) { return GL.GetUniformLocation(p, n); }
        uint Link(uint vs, string fsSrc)
        {
            uint fs = Compile(0x8B30, fsSrc); if (fs == 0) return 0; uint p = GL.CreateProgram(); GL.AttachShader(p, vs); GL.AttachShader(p, fs); GL.LinkProgram(p); int ok; GL.GetProgramiv(p, 0x8B82, out ok);
            if (ok == 0) { int l; StringBuilder sb = new StringBuilder(4096); GL.GetProgramInfoLog(p, 4096, out l, sb); Error = "링크 오류: " + sb; return 0; } return p;
        }
        uint Compile(int type, string src)
        {
            uint s = GL.CreateShader(type); GL.ShaderSource(s, 1, new string[] { src }, null); GL.CompileShader(s); int ok; GL.GetShaderiv(s, 0x8B81, out ok);
            if (ok == 0) { int l; StringBuilder sb = new StringBuilder(8192); GL.GetShaderInfoLog(s, 8192, out l, sb); Error = "셰이더 오류: " + sb; return 0; } return s;
        }
        // 셰이더 소스: 내장 리소스(환경변수 PINE_DIR 이 있으면 그 폴더의 파일 우선). //COMMON 자리에 common.glsl 삽입.
        static string ReadRes(string name)
        {
            string dir = Environment.GetEnvironmentVariable("PINE_DIR"), txt;
            if (!string.IsNullOrEmpty(dir) && File.Exists(Path.Combine(dir, name))) txt = File.ReadAllText(Path.Combine(dir, name));
            else using (Stream st = Assembly.GetExecutingAssembly().GetManifestResourceStream(name)) using (StreamReader r = new StreamReader(st, Encoding.UTF8)) txt = r.ReadToEnd();
            if (name != "common.glsl" && name != "post.frag") txt = txt.Replace("//COMMON", ReadRes("common.glsl"));
            return Regex.Replace(txt, "[^\\x00-\\x7F]", "?");
        }
        void MakeTarget(int w, int h)
        {
            if (tex != 0) { GL.glDeleteTextures(1, ref tex); } sw = w; sh = h;
            GL.glGenTextures(1, out tex); GL.glBindTexture(0x0DE1, tex); GL.glTexImage2D(0x0DE1, 0, 0x881A, w, h, 0, 0x1908, 0x1406, IntPtr.Zero);
            GL.glTexParameteri(0x0DE1, 0x2801, 0x2703); GL.glTexParameteri(0x0DE1, 0x2800, 0x2601); GL.glTexParameteri(0x0DE1, 0x2802, 0x812F); GL.glTexParameteri(0x0DE1, 0x2803, 0x812F);
            if (fbo == 0) GL.GenFramebuffers(1, out fbo); GL.BindFramebuffer(0x8D40, fbo); GL.FramebufferTexture2D(0x8D40, 0x8CE0, 0x0DE1, tex, 0); GL.BindFramebuffer(0x8D40, 0);
        }
        public void Draw(int sc, float t, float quality, float fade)
        {
            int W = ClientSize.Width, H = ClientSize.Height, w = Math.Max(64, (int)(W * quality)), h = Math.Max(64, (int)(H * quality)); if (w != sw || h != sh || tex == 0) MakeTarget(w, h);
            GL.BindFramebuffer(0x8D40, fbo); GL.glViewport(0, 0, w, h); GL.UseProgram(progScene[sc]); GL.Uniform2f(uSR[sc], w, h); GL.Uniform1f(uST[sc], t); GL.Uniform1f(uSQ[sc], quality); GL.glDrawArrays(0x0004, 0, 3);
            GL.BindFramebuffer(0x8D40, 0); GL.glBindTexture(0x0DE1, tex); GL.GenerateMipmap(0x0DE1);
            GL.glViewport(0, 0, W, H); GL.UseProgram(progPost); GL.Uniform2f(uPR, W, H); GL.Uniform1f(uPT, t); GL.Uniform1f(uPQ, quality); GL.Uniform1i(uPTex, 0); GL.Uniform1f(uPF, fade); GL.glDrawArrays(0x0004, 0, 3);
        }
        public void Present() { GL.SwapBuffers(dc); }
        public Bitmap Grab()
        {
            int w = ClientSize.Width, h = ClientSize.Height; byte[] px = new byte[w * h * 4]; GL.glFinish(); GL.glReadPixels(0, 0, w, h, 0x80E1, 0x1401, px);
            Bitmap bmp = new Bitmap(w, h, PixelFormat.Format32bppArgb); BitmapData bd = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
            for (int y = 0; y < h; y++) Marshal.Copy(px, (h - 1 - y) * w * 4, new IntPtr(bd.Scan0.ToInt64() + y * bd.Stride), w * 4);
            bmp.UnlockBits(bd); return bmp;
        }
        protected override void OnPaintBackground(PaintEventArgs e) { }
    }

    class Config
    {
        public int Mode = 0;                                         // 0 = 모든 모니터를 하나로 이어서, 1 = 주 모니터만 (나머지는 검게)
        public bool[] Scenes = { true, true, true, true }; public int Quality = 0; public int Len = 50;   // Quality 0 = 높음, 1 = 보통, 2 = 낮음
        static string FilePath { get { return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "PineNative", "config.txt"); } }
        public static Config Load()
        {
            Config c = new Config();
            try
            {
                if (File.Exists(FilePath)) foreach (string ln in File.ReadAllLines(FilePath))
                {
                    string[] kv = ln.Split('='); if (kv.Length != 2) continue; int v;
                    if (kv[0] == "scenes") { for (int i = 0; i < 4 && i < kv[1].Length; i++) c.Scenes[i] = kv[1][i] == '1'; }
                    else if (int.TryParse(kv[1], out v)) { if (kv[0] == "mode") c.Mode = v; else if (kv[0] == "quality") c.Quality = v; else if (kv[0] == "len") c.Len = Math.Max(15, Math.Min(300, v)); }
                }
            }
            catch { }
            if (!c.Scenes[0] && !c.Scenes[1] && !c.Scenes[2] && !c.Scenes[3]) c.Scenes[0] = true; return c;
        }
        public void Save()
        {
            try { Directory.CreateDirectory(Path.GetDirectoryName(FilePath)); string m = ""; foreach (bool b in Scenes) m += b ? "1" : "0"; File.WriteAllLines(FilePath, new string[] { "mode=" + Mode, "scenes=" + m, "quality=" + Quality, "len=" + Len }); } catch { }
        }
    }

    class ConfigForm : Form
    {
        public ConfigForm(Config c)
        {
            Text = "PineNative 설정"; FormBorderStyle = FormBorderStyle.FixedDialog; MaximizeBox = false; MinimizeBox = false; StartPosition = FormStartPosition.CenterScreen; ClientSize = new Size(380, 340); Font = new Font("Malgun Gothic", 9f);
            GroupBox g1 = new GroupBox { Text = "모니터", Left = 12, Top = 10, Width = 356, Height = 76 };
            RadioButton r0 = new RadioButton { Text = "모든 모니터를 하나의 큰 화면으로 이어서", Left = 12, Top = 20, Width = 330, Checked = c.Mode == 0 }, r1 = new RadioButton { Text = "주 모니터에만 (나머지는 검은 화면)", Left = 12, Top = 44, Width = 330, Checked = c.Mode == 1 };
            g1.Controls.Add(r0); g1.Controls.Add(r1);
            GroupBox g2 = new GroupBox { Text = "장면 (순서대로 돌아가며 나옵니다)", Left = 12, Top = 92, Width = 356, Height = 100 }; string[] nm = { "블랙홀", "나선은하", "성운", "중성자별(펄서)" }; CheckBox[] cb = new CheckBox[4];
            for (int i = 0; i < 4; i++) { cb[i] = new CheckBox { Text = nm[i], Left = 12 + (i % 2) * 170, Top = 22 + (i / 2) * 32, Width = 160, Checked = c.Scenes[i] }; g2.Controls.Add(cb[i]); }
            Label l1 = new Label { Text = "장면 하나당 시간(초)", Left = 16, Top = 206, Width = 150 }; NumericUpDown nu = new NumericUpDown { Left = 180, Top = 202, Width = 70, Minimum = 15, Maximum = 300, Value = c.Len };
            Label l2 = new Label { Text = "화질", Left = 16, Top = 242, Width = 150 }; ComboBox q = new ComboBox { Left = 180, Top = 238, Width = 150, DropDownStyle = ComboBoxStyle.DropDownList };
            q.Items.AddRange(new object[] { "높음", "보통 (빠름)", "낮음 (가장 빠름)" }); q.SelectedIndex = Math.Max(0, Math.Min(2, c.Quality));
            Button ok = new Button { Text = "저장", Left = 190, Top = 290, Width = 84, DialogResult = DialogResult.OK }, cancel = new Button { Text = "취소", Left = 284, Top = 290, Width = 84, DialogResult = DialogResult.Cancel };
            Controls.AddRange(new Control[] { g1, g2, l1, nu, l2, q, ok, cancel }); AcceptButton = ok; CancelButton = cancel;
            FormClosing += delegate
            {
                if (DialogResult == DialogResult.OK)
                {
                    c.Mode = r1.Checked ? 1 : 0; for (int i = 0; i < 4; i++) c.Scenes[i] = cb[i].Checked;
                    if (!c.Scenes[0] && !c.Scenes[1] && !c.Scenes[2] && !c.Scenes[3]) c.Scenes[0] = true; c.Len = (int)nu.Value; c.Quality = q.SelectedIndex; c.Save();
                }
            };
        }
    }

    static class Program
    {
        [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
        static bool quit;
        static double Sm(double x) { x = Math.Max(0, Math.Min(1, x)); return x * x * (3 - 2 * x); }
        [STAThread]
        static void Main(string[] args)
        {
            SetProcessDPIAware(); string mode = args.Length > 0 ? args[0].ToLower().Substring(0, Math.Min(2, args[0].Length)) : "/s";
            string shot = null, bench = null; float t = 20, qOverride = -1; int W = 1920, H = 1080, scene = 0; bool windowed = false;
            for (int i = 0; i < args.Length; i++)
            {
                if (args[i] == "/shot" && i + 1 < args.Length) shot = args[++i]; else if (args[i] == "/t" && i + 1 < args.Length) t = float.Parse(args[++i]);
                else if (args[i] == "/w" && i + 1 < args.Length) W = int.Parse(args[++i]); else if (args[i] == "/h" && i + 1 < args.Length) H = int.Parse(args[++i]);
                else if (args[i] == "/q" && i + 1 < args.Length) qOverride = float.Parse(args[++i]); else if (args[i] == "/scene" && i + 1 < args.Length) scene = int.Parse(args[++i]);
                else if (args[i] == "/bench" && i + 1 < args.Length) bench = args[++i]; else if (args[i] == "/win") windowed = true;
            }
            Config cfg = Config.Load();
            if (mode == "/p") return;
            if (mode == "/c") { Application.EnableVisualStyles(); new ConfigForm(cfg).ShowDialog(); return; }
            GLForm f = new GLForm(); f.FormBorderStyle = FormBorderStyle.None; f.StartPosition = FormStartPosition.Manual; f.BackColor = Color.Black;
            bool test = shot != null || bench != null || windowed; List<Form> covers = new List<Form>();
            if (test) { f.ClientSize = new Size(W, H); f.Location = new Point(0, 0); f.TopMost = false; }
            else
            {
                Rectangle area = cfg.Mode == 0 ? SystemInformation.VirtualScreen : Screen.PrimaryScreen.Bounds; f.Bounds = area; f.TopMost = true; Cursor.Hide();
                if (cfg.Mode == 1) foreach (Screen sc in Screen.AllScreens) if (!sc.Primary)
                {
                    Form b = new Form(); b.FormBorderStyle = FormBorderStyle.None; b.StartPosition = FormStartPosition.Manual; b.Bounds = sc.Bounds; b.BackColor = Color.Black; b.TopMost = true; b.ShowInTaskbar = false;
                    b.KeyDown += delegate { quit = true; }; b.MouseDown += delegate { quit = true; }; b.Show(); covers.Add(b);
                }
            }
            f.Show(); f.Refresh(); f.Activate();
            string err = Path.Combine(Path.GetTempPath(), "pinenative-error.txt"); try { File.Delete(err); } catch { }
            if (!f.InitGL()) { File.WriteAllText(err, f.Error ?? "init"); if (test) Console.Error.WriteLine(f.Error); foreach (Form b in covers) b.Close(); return; }
            float[] qMul = { 1f, .75f, .5f }; float[] sceneQ = { 1f, 1f, .75f, 1f }; float budget = 4.2e6f;   // 픽셀 수 예산: 모니터가 많아도 자동으로 해상도를 낮춰 부드럽게 유지
            Func<int, float> quality = delegate(int sc)
            {
                if (qOverride > 0) return qOverride; float px = f.ClientSize.Width * (float)f.ClientSize.Height;
                return Math.Min(1f, (float)Math.Sqrt(budget / Math.Max(1f, px))) * qMul[Math.Max(0, Math.Min(2, cfg.Quality))] * sceneQ[sc];
            };
            if (shot != null) { f.Draw(scene, t, quality(scene), 1f); GL.glFinish(); f.Draw(scene, t, quality(scene), 1f); using (Bitmap b = f.Grab()) b.Save(shot, ImageFormat.Png); f.Close(); return; }
            if (bench != null)
            {
                Stopwatch sw = Stopwatch.StartNew(); int n = 0; double worst = 0, last = 0;
                while (sw.Elapsed.TotalSeconds < 6) { f.Draw(scene, t + (float)sw.Elapsed.TotalSeconds, quality(scene), 1f); GL.glFinish(); f.Present(); Application.DoEvents(); n++; double now = sw.Elapsed.TotalMilliseconds; if (n > 5) worst = Math.Max(worst, now - last); last = now; }
                File.WriteAllText(bench, f.GpuInfo + "\nfps=" + (n / sw.Elapsed.TotalSeconds).ToString("0.0") + " worst_ms=" + worst.ToString("0.0")); f.Close(); return;
            }
            List<int> order = new List<int>(); for (int i = 0; i < 4; i++) if (cfg.Scenes[i]) order.Add(i);
            Random rnd = new Random(); int startIdx = rnd.Next(order.Count); float[] offs = new float[4]; for (int i = 0; i < 4; i++) offs[i] = (float)rnd.NextDouble() * 900f;
            Point p0 = Cursor.Position; Stopwatch clock = Stopwatch.StartNew();
            f.KeyDown += delegate { if (!windowed) quit = true; }; f.MouseDown += delegate { if (!windowed) quit = true; }; f.FormClosed += delegate { quit = true; };
            while (!quit)
            {
                Application.DoEvents(); double s = clock.Elapsed.TotalSeconds; Point p = Cursor.Position;
                if (!windowed && s > 1.0 && (Math.Abs(p.X - p0.X) + Math.Abs(p.Y - p0.Y)) > 8) break;
                double len = cfg.Len; int slot = (int)(s / len); double st = s - slot * len; int sc = order[(startIdx + slot) % order.Count];
                float fade = (float)(Sm(st / 2.5) * Sm((len - st) / 2.5));                 // 장면 사이에는 잠깐 어두워졌다가 다음 장면이 밝아진다
                f.Draw(sc, (float)st + offs[sc], quality(sc), fade); f.Present();
            }
            foreach (Form b in covers) b.Close(); f.Close();
        }
    }
}
