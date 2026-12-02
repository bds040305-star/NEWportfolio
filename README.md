# DASOM Portfolio

## VS Code에서 실행

GitHub에서 내려받은 압축 파일을 풀고, `index.html`이 들어 있는 폴더를 VS Code로 엽니다. **Live Server**를 설치한 뒤 `index.html`을 우클릭하고 **Open with Live Server**를 선택합니다.

Python이 설치돼 있으면 프로젝트 폴더의 터미널에서 아래 명령을 실행해도 됩니다.

```sh
python -m http.server 8000
```

브라우저에서 <http://localhost:8000/>을 엽니다. 로컬 HTTP 서버를 사용하면 3D 모듈과 모델이 GitHub Pages에서와 같은 방식으로 로드됩니다.

## 폴더 구조

| 위치 | 내용 |
| --- | --- |
| 루트의 HTML 파일 | 메인 페이지와 프로젝트 상세 페이지 |
| `css/pages/`, `js/pages/` | 페이지별 스타일과 스크립트 |
| `css/`, `js/` | 공용 및 기능별 스타일과 스크립트 |
| `assets/images/`, `assets/fonts/`, `assets/video/` | 이미지, 폰트, 영상 |
| `assets/models/`, `assets/data/`, `assets/runtime/` | 3D 모델, 애니메이션 데이터, 디코더 |

리소스 경로는 상대 경로를 사용합니다. 프로젝트 폴더 구조를 유지하면 로컬 서버와 GitHub Pages의 `/NEWportfolio/` 경로에서 같은 파일을 불러옵니다.
