# -*- coding: utf-8 -*-
"""CODE MULTI 화면보호기 만들기: 모니터마다 다른 장면 (1 우주 / 2 바다속 / 3 도시 야경 / 4 코딩 화면).
  python build_code_multi.py          -> code-multi.html + CodeMulti.scr
  python build_code_multi.py --html   -> html 만
장면 원본은 code-ocean.html(바다·우주)과 scenes/earth.js(도시 야경)에서 그대로 가져온다.
"""
import os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CSC = r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"


def rd(name):
    return open(os.path.join(HERE, name), encoding="utf-8").read()


def between(s, a, b):
    i = s.index(a)
    j = s.index(b, i)
    return s[i:j]


def code_of(s):
    i = s.index("const CODE = `") + len("const CODE = `")
    return s[i:s.index("`;\n", i)]


def make_html():
    ocean = rd("code-ocean.html")
    earth = rd(os.path.join("scenes", "earth.js"))
    scenes_ocean = between(ocean, "/* ---------- 장면: 바다 ---------- */", "const SCN = [sceneOcean, sceneSpace];")
    earth_head = between(earth, "const STARS", "/* --- 대륙 지도")
    earth_city = between(earth, "/* --- 도시 야경 --- */", "/* --- 오로라와 호수 --- */")
    codes = "const CODES = {\n  ocean: `" + code_of(ocean) + "`,\n  city: `" + code_of(earth) + "`,\n};"
    tpl = rd("multi.tpl.html")
    out = tpl.replace("/*@@CODES@@*/", codes).replace("/*@@SCENES@@*/", scenes_ocean + "\n" + earth_head + "\n" + earth_city)
    assert "@@" not in out
    open(os.path.join(HERE, "code-multi.html"), "w", encoding="utf-8").write(out)
    print("html code-multi.html", len(out))


def make_host():
    # SaverHost.cs 복사본: 모니터 배치 뒤에 윈도우 화면 번호(DISPLAYn 의 n)를 붙여 보낸다.
    s = rd("SaverHost.cs")
    a = 'sb.Append((sc.Bounds.X - vs.X) + "," + (sc.Bounds.Y - vs.Y) + "," + sc.Bounds.Width + "," + sc.Bounds.Height);'
    assert s.count(a) == 1
    s = s.replace(a, a[:-2] + ' + "," + DispNo(sc));')
    helper = ('    static int DispNo(Screen sc)\n    {\n        System.Text.RegularExpressions.Match m = System.Text.RegularExpressions.Regex.Match(sc.DeviceName, @"(\\d+)$");\n'
              '        return m.Success ? int.Parse(m.Groups[1].Value) : 0;\n    }\n\n    [STAThread]')
    assert s.count("    [STAThread]") == 1
    s = s.replace("    [STAThread]", helper)
    p = os.path.join(HERE, "MultiHost.cs")
    open(p, "w", encoding="utf-8-sig").write(s)
    return p


def main():
    make_html()
    if "--html" in sys.argv:
        return
    host = make_host()
    out = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "CodeMulti.scr"
    subprocess.run([CSC, "/nologo", "/target:winexe", f"/out:{out}", "/r:System.Windows.Forms.dll", "/r:System.Drawing.dll",
                    "/resource:code-multi.html,saver.html", host], cwd=HERE, check=True)
    print("scr ", out)


main()
