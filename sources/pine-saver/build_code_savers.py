# CODE 시리즈 화면보호기 만들기: code-ocean.html 의 틀(글자 변환·비·시계·블룸)에
# scenes/*.js 의 장면을 끼워 code-*.html 을 만들고, SaverHost.cs 로 .scr 을 빌드한다.
#   python build_code_savers.py          -> html + scr 모두
#   python build_code_savers.py --html   -> html 만
import os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CSC = r"C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
SAVERS = [  # (장면 파일, html, scr 이름, 제목)
    ("universe.js", "code-universe.html", "CodeUniverse", "Code Universe"),
    ("earth.js", "code-earth.html", "CodeEarth", "Code Earth"),
    ("arcade.js", "code-arcade.html", "CodeArcade", "Code Arcade"),
]


def cut(s, a, b):
    i, j = s.index(a), s.index(b)
    return s[:i], s[j:]


def make_html(tpl, scene_js, title):
    s = tpl.replace("<title>Code Ocean</title>", f"<title>{title}</title>")
    # 템플릿의 CODE 문자열 제거(장면 파일이 자기 CODE 를 정의)
    i = s.index("const CODE = `"); j = s.index("`;\n", i) + 3
    s = s[:i] + s[j:]
    head, tail = cut(s, "/* ---------- 장면: 바다 ---------- */", "/* ---------- 글자 변환 ---------- */")
    s = head + scene_js + "\n" + tail
    reps = [
        ("const SCENE_LEN = 70, BLEND = 4;", "const SCENE_LEN = 60, BLEND = 4;"),
        ("const SCN_NAME = ['OCEAN', 'SPACE'];\n", ""),
        ("a = mod(k, 2), b = 1 - a;", "NS = SCN.length, a = mod(k, NS), b = mod(k + 1, NS);"),
        ("applyRain(dt, t, 0.13 + storm, tint);", "applyRain(dt, t, RAIN0 + storm, tint);"),
    ]
    for a, b in reps:
        assert s.count(a) == 1, a
        s = s.replace(a, b)
    i = s.index("    drawText(t, SCN_NAME[sceneNow]"); j = s.index("\n", i)
    s = s[:i] + "    const hd = HUD[sceneNow](t); drawText(t, SCN_NAME[sceneNow], hd[0], hd[1]);" + s[j:]
    return s


def main():
    tpl = open(os.path.join(HERE, "code-ocean.html"), encoding="utf-8").read()
    for js, html, scr, title in SAVERS:
        scene = open(os.path.join(HERE, "scenes", js), encoding="utf-8").read()
        out = make_html(tpl, scene, title)
        open(os.path.join(HERE, html), "w", encoding="utf-8").write(out)
        print("html", html, len(out))
        if "--html" in sys.argv:
            continue
        subprocess.run([CSC, "/nologo", "/target:winexe", f"/out:{scr}.scr", "/r:System.Windows.Forms.dll", "/r:System.Drawing.dll",
                        f"/resource:{html},saver.html", "SaverHost.cs"], cwd=HERE, check=True)
        print("scr ", scr + ".scr")


main()
