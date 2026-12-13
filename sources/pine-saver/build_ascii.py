# ASCII 시리즈 화면보호기 빌드: ascii/engine.tpl.html(글자 변환 엔진) + ascii/<세트>.js(장면 4개)
# -> <이름>.html + <이름>.scr  (SaverHost.cs 사용)
#   python build_ascii.py              -> 모든 세트
#   python build_ascii.py night --html -> night 세트 html 만
import base64, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CSC = r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
SETS = {  # 세트: (장면 파일, 출력 이름, 제목)
    "city": ("city.js", "AsciiCity", "ASCII City"),
    "wonder": ("wonder.js", "AsciiWonder", "ASCII Wonder"),
    "night": ("night.js", "AsciiNight", "ASCII Night"),
}
args = [a for a in sys.argv[1:] if not a.startswith("--")]
font = base64.b64encode(open(os.path.join(HERE, "reef", "fonts", "jetbrains-mono.woff2"), "rb").read()).decode()
eng = open(os.path.join(HERE, "ascii", "engine.tpl.html"), encoding="utf-8").read()
for key in (args or SETS):
    js, name, title = SETS[key]
    scenes = open(os.path.join(HERE, "ascii", js), encoding="utf-8").read()
    s = eng.replace("__FONT_B64__", font).replace("__TITLE__", title).replace("/*SCENES*/", scenes)
    html = name.lower().replace("ascii", "ascii-") + ".html"
    open(os.path.join(HERE, html), "w", encoding="utf-8").write(s)
    print("html", html, len(s))
    if "--html" in sys.argv:
        continue
    subprocess.run([CSC, "/nologo", "/target:winexe", f"/out:{name}.scr", "/r:System.Windows.Forms.dll", "/r:System.Drawing.dll",
                    f"/resource:{html},saver.html", "SaverHost.cs"], cwd=HERE, check=True)
    print("scr ", name + ".scr")
