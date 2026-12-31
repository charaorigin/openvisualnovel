<p align="center">
  <a href="https://openvisualnovel.com/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/OVN-white.png">
      <img src="assets/OVN-black.png" width="152" alt="OpenVN">
    </picture>
  </a>
</p>

<h1 align="center">Open Visual Novel</h1>

<p align="center">
  OpenVN은 오픈 소스 웹 비주얼 노벨 엔진입니다.<br>
  대사와 분기, 연출을 텍스트로 작성하고 브라우저에서 미리 본 뒤 정적 웹사이트로 배포하세요.
</p>

<p align="center">
  <a href="https://openvisualnovel.com/docs/guide/quick-start.html"><img src="assets/readme/ko/start.svg" alt="빠른 시작" width="140" height="46"></a>
  <a href="https://openvisualnovel.com/examples/"><img src="assets/readme/ko/demo.svg" alt="체험판" width="140" height="46"></a>
  <a href="https://openvisualnovel.com/docs/"><img src="assets/readme/ko/docs.svg" alt="중국어 문서" width="140" height="46"></a>
  <a href="https://openvisualnovel.com/"><img src="assets/readme/ko/website.svg" alt="홈페이지" width="140" height="46"></a>
</p>

<p align="center">
  <a href="README.md">中文</a>&ensp;<a href="README_EN.md">English</a>&ensp;<a href="README_JP.md">日本語</a>&ensp;<kbd>&nbsp;한국어&nbsp;</kbd>&ensp;<a href="README_FR.md">Français</a>
</p>

## 《등대에서 온 편지》(灯塔来信) 플레이 화면

마지막 배가 막 떠난 부두에서 린시가 편지 한 통을 건넵니다. 십 년 전 자신에게 썼던 편지입니다. 등대를 향해 손전등을 세 번 깜빡일까요? 아니면 편지를 다시 종이배로 접을까요? 이미지를 클릭하면 크게 볼 수 있습니다.

<table>
  <tr>
    <td width="50%" align="center"><a href="assets/examples/title.webp"><img src="assets/examples/title.webp" alt="해 질 무렵의 등대와 빨간 우체통을 배경으로 한 시작 메뉴"></a><br>타이틀 화면</td>
    <td width="50%" align="center"><a href="assets/examples/pier.webp"><img src="assets/examples/pier.webp" alt="부두에서 편지를 건네는 린시"></a><br>부두에서 나누는 대화</td>
  </tr>
  <tr>
    <td width="50%" align="center"><a href="assets/examples/choice.webp"><img src="assets/examples/choice.webp" alt="손전등으로 신호를 보내거나 편지로 종이배를 접는 선택지"></a><br>이야기의 갈림길</td>
    <td width="50%" align="center"><a href="assets/examples/post.webp"><img src="assets/examples/post.webp" alt="아허와 차오산 옆에 표시된 세 단서 중 두 개를 조사하는 화면"></a><br>옛 우체국 조사</td>
  </tr>
</table>

## 특징

- **이야기 구성**　선택지로 경로를 나누고 플레이어의 결정을 변수에 저장해 이후 대사에 반영할 수 있습니다.
- **화면과 연출**　배경, 캐릭터 일러스트, 전환 효과와 소리를 조합하세요. 저장과 불러오기, 대화 기록, 흐름도 화면이 기본으로 제공되며 React와 Pixi로 화면과 무대를 직접 꾸밀 수 있습니다.
- **통합과 배포**　파서와 엔진은 각각 독립적으로 사용할 수 있습니다. Builder로 편집 가능한 프로젝트, 정적 사이트, 단일 HTML 플레이어, Electron 데스크톱 앱, Android 앱을 내보낼 수 있습니다.

## 빠른 시작

[Node.js 24 LTS](https://nodejs.org/)를 권장합니다. npm으로 OpenVN CLI를 전역에 한 번만 설치하세요.

```sh
npm install -g @charaorigin/openvn
```

`my-story` 폴더에 프로젝트를 만들고 의존성을 설치한 뒤 미리보기를 시작하세요.

```sh
openvn init my-story
cd my-story
openvn install
openvn dev
```

현재 폴더가 비어 있다면 처음 두 줄 대신 `openvn init .`을 실행해도 됩니다.

터미널에 표시된 주소를 열고 **开始游戏**(게임 시작)를 선택하면 기본 예제를 중국어로 플레이할 수 있습니다. 작품 설정과 프로젝트별 저장 키는 `public/game/config.txt`에 있습니다.

시각 편집기를 선호한다면 [CharaStudio](https://charastudio.net/)에서 OpenVN 프로젝트를 만들고 편집할 수 있습니다.

## 분기가 있는 장면 쓰기

부두에서 답장을 보내는 장면을 짧게 각색한 예제입니다. 기본 프로젝트에 포함된 배경과 캐릭터 이미지를 사용합니다. 새 프로젝트의 `public/game/scene/start.txt`를 백업한 뒤 내용을 아래 스크립트로 바꾸고 UTF-8로 저장하세요. 페이지가 자동으로 새로고침되면 게임을 다시 시작하세요.

```openvn
changeBg:pier.webp -next;
changeFigure:lin.webp -id=lin -next;
린시:등대에 불이 켜졌어. 답장은 어떻게 보낼래?;
setVar:flashes=0;
choose:손전등을 세 번 깜빡인다:flash|편지로 종이배를 접는다:fold -label=어떻게 답장할까?;
label:flash;
setVar:flashes=3;
jumpLabel:reply;
label:fold;
:종이배가 물살을 타고 등대로 향한다.;
label:reply;
:건너편에서도 불빛이 {flashes}번 깜빡인다. -when=flashes>0;
린시:자, 이제 우체국 문 잠그러 가자.;
end;
```

손전등을 선택하면 건너편에서도 불빛이 **3번** 깜빡입니다. 종이배를 선택하면 배가 물살을 타고 떠갑니다. 두 경로 모두 우체국 문을 잠그러 가자는 린시의 대사로 끝납니다.

<details>
<summary><strong>스크립트 해설과 명령어 참고 자료</strong></summary>

기본 형식은 `명령:내용 -매개변수=값 -옵션;`입니다. 논리적 한 줄에 명령을 하나씩 쓰고 구분 기호는 반각으로 입력하세요. 명령은 대소문자를 구분합니다. 이스케이프하지 않은 첫 `;` 뒤는 주석입니다. 본문에 세미콜론을 표시하려면 `\;`를 쓰세요.

| 용도 | 작성 방법과 동작 |
| --- | --- |
| [대사와 지문](https://openvisualnovel.com/docs/script/say.html) | `린시:가자.;`는 이름을 표시하고 `:해가 진다.;`는 이름을 지웁니다. 콜론을 생략하면 이전 화자가 유지됩니다. |
| [배경](https://openvisualnovel.com/docs/script/changeBg.html)과 [캐릭터](https://openvisualnovel.com/docs/script/changeFigure.html) | `changeBg`는 `background/`에서, `changeFigure`는 `figure/`에서 이미지를 불러옵니다. `-id=lin`은 캐릭터 레이어의 이름입니다. `-next`를 쓰면 다음 줄과 함께 연출됩니다. |
| [선택지](https://openvisualnovel.com/docs/script/choose.html)와 [이동](https://openvisualnovel.com/docs/script/jumpLabel.html) | `choose`에서 `선택지:목적지`를 세로줄로 구분하고 `-label`로 질문을 지정합니다. `label`로 목적지를 표시하고 `jumpLabel:reply;`로 종이배 분기를 건너뜁니다. |
| [변수](https://openvisualnovel.com/docs/script/setVar.html)와 [조건](https://openvisualnovel.com/docs/script/syntax.html) | `setVar`로 횟수를 저장하고 `{flashes}`로 본문에 표시합니다. `-when=flashes>0`이 붙은 줄은 손전등을 선택했을 때만 나옵니다. |
| [장면 전환](https://openvisualnovel.com/docs/script/scenes.html) | `changeScene:post.txt;`로 우체국으로 이동합니다. 원래 장면으로 돌아오려면 `callScene`과 `return;`을 사용합니다. `end;`는 이야기 전체를 끝냅니다. |

[첫 수업](https://openvisualnovel.com/docs/script/first-story.html)에서 이름을 입력받고 소지금에 따라 표를 살 수 있는지 결정해 보세요. 연출 방법은 [배경 음악](https://openvisualnovel.com/docs/script/bgm.html), [효과음](https://openvisualnovel.com/docs/script/playEffect.html), [전환 효과](https://openvisualnovel.com/docs/script/setTransition.html)를 참고하세요.

</details>

## 점검과 빌드

<kbd>Ctrl</kbd> + <kbd>C</kbd>로 개발 서버를 종료하고 프로젝트 폴더에서 아래 명령을 실행하세요.

```sh
openvn doctor
openvn inspect
openvn build
openvn preview
```

두 경로를 확인한 후 `dist/` 폴더 전체를 HTTPS 정적 사이트에 배포하세요. 다른 플랫폼으로 배포하려면 [CLI 내보내기 가이드](https://openvisualnovel.com/docs/builder/README.html)를 참고하세요.

## 개발과 기여

OpenVN은 개발 초기 단계입니다. 버그 제보와 문서 개선, 코드 기여를 환영합니다.

| 작업 | 관련 문서 |
| --- | --- |
| **제작과 배포** | [스크립트 입문](https://openvisualnovel.com/docs/script/README.html) · [배포 방법](https://openvisualnovel.com/docs/guide/release.html) |
| **엔진 통합** | [파서](https://openvisualnovel.com/docs/parser/README.html) · [Engine API](https://openvisualnovel.com/docs/engine/README.html) |
| **플레이어 맞춤 설정** | [화면 개발](https://openvisualnovel.com/docs/guide/development.html) · [플레이어 템플릿](https://openvisualnovel.com/docs/openvn/README.html) · [React 컴포넌트](https://openvisualnovel.com/docs/react/README.html) · [DOM 컴포넌트](https://openvisualnovel.com/docs/ui/README.html) |
| **개발 참여** | [기여 가이드](CONTRIBUTING.md) · [변경 기록](CHANGELOG.md) |

## 감사의 말

[WebGAL](https://github.com/OpenWebGAL/WebGAL)의 원작자와 기여자 여러분께 특별히 감사드립니다. 간결한 텍스트로 대사, 연출, 분기를 연결하는 이 프로젝트의 방식은 OpenVN의 스크립트 문법과 연출 설계에 큰 영감을 주었습니다.

## 후원사

OpenVN을 후원해 주신 두 회사에 감사드립니다.

| 후원사 | 서비스 |
| --- | --- |
| [**CharaGateway**](https://charagateway.com/) | 개발자가 대규모 언어 모델과 이미지, 동영상, 오디오, 3D 에셋 생성 서비스를 이용할 수 있도록 API를 제공합니다. |
| [**CharaStudio**](https://charastudio.net/) | 캐릭터 설정, 이야기 구성, 소설 집필과 만화 콘티 제작을 지원하는 AI 창작 플랫폼입니다. |

## 라이선스

엔진은 [MPL-2.0](LICENSE)으로 공개됩니다. 빌드 배포 시 변경 사항을 포함한 해당 버전의 MPL 적용 소스 코드를 구하는 방법을 안내하세요. 저작권 표시를 유지하고 글꼴, 에셋, 외부 컴포넌트의 라이선스는 각각 확인하세요.

<p align="center">
  <a href="#open-visual-novel">↑ 맨 위로</a>
</p>
