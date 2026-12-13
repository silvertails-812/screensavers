# ASCII City 화면보호기 만들기: city.tpl.html 에 글꼴을 넣어 ascii-city.html 을 만들고,
# SaverHost.cs 로 AsciiCity.scr 을 빌드한다.
#   python build_city.py          -> html + scr
#   python build_city.py --html   -> html 만
import base64, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CSC = r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"

font = base64.b64encode(open(os.path.join(HERE, "reef", "fonts", "jetbrains-mono.woff2"), "rb").read()).decode()
s = open(os.path.join(HERE, "city2.tpl.html"), encoding="utf-8").read()
assert s.count("__FONT_B64__") == 1
s = s.replace("__FONT_B64__", font)
open(os.path.join(HERE, "ascii-city.html"), "w", encoding="utf-8").write(s)
print("html ascii-city.html", len(s))
if "--html" not in sys.argv:
    subprocess.run([CSC, "/nologo", "/target:winexe", "/out:AsciiCity.scr", "/r:System.Windows.Forms.dll", "/r:System.Drawing.dll",
                    "/resource:ascii-city.html,saver.html", "SaverHost.cs"], cwd=HERE, check=True)
    print("scr  AsciiCity.scr")
