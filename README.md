# 화면보호기 모음 (Windows)

직접 만든 화면보호기들. 받는 방법은 `builds/` 의 `.scr` 하나만 가져가면 돼요.

## 종류
| 이름 | 파일 | 한 줄 설명 |
|---|---|---|
| PineSaver / PineSaver4 | `builds/PineSaver.scr`, `PineSaver4.scr` | 소나무 숲 화면보호기 |
| PineCinema | `builds/PineCinema.scr` | 시네마틱 소나무 장면 |
| NeonPine | `builds/NeonPine.scr` | 네온 톤 소나무 |
| PineNative | `builds/PineNative.scr` | OpenGL 로 그린 블랙홀·은하·성운·중성자별 (WebView 없이 네이티브) |
| CodeOcean | `builds/CodeOcean.scr` | 글자로 그린 바다와 우주 |
| CodeEarth / CodeUniverse / CodeArcade | `builds/Code*.scr` | 코드 글자 느낌의 지구·우주·아케이드 |
| CodeMulti | `builds/CodeMulti.scr` | 모니터마다 다른 장면 (다중 모니터) |
| AsciiCity / AsciiNight / AsciiWonder | `builds/Ascii*.scr` | 글자(ASCII)로 그린 도시·밤·원더랜드 |

## 폴더
- `builds/` — 바로 쓸 수 있는 `.scr`
- `packs/` — 설명서가 들어 있는 zip 묶음 (CodeArcade·CodeEarth·CodeUniverse), 루트의 zip 은 CodeOcean·PineNative
- `sources/pine-saver` — 웹 기반 장면(HTML/JS)과 호스트(`PineSaver.cs`, `SaverHost.cs`, `MultiHost.cs`), 빌드용 파이썬 스크립트
- `sources/pine-native` — PineNative C# 호스트와 셰이더(`*.frag`, `common.glsl`)

## 쓰는 법
1. `.scr` 파일을 원하는 폴더에 둡니다. (설치 후에는 옮기지 마세요)
2. 우클릭 → **테스트** 로 미리 보기, **설치** 로 등록.
3. 웹 기반 장면은 Microsoft Edge(WebView2, Windows 10/11 기본)가 필요해요. PineNative 는 OpenGL 3.3 이상.

서명 없는 파일이라 처음 실행할 때 Windows 보안 경고가 뜰 수 있어요 (추가 정보 → 실행).

## 주의
- 산호초 화면보호기(AsciiReef)는 외부 자료(wasm·오디오 등)를 쓰고 있어 출처·라이선스를 확인할 때까지 이 공개 저장소에서 뺐어요.
- 개발 PC 한 대에서만 시험했어요.
