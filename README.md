# MY LITTLE ROOM

A little retro world, just for you.

2000년대 초 반투명 민트 컴퓨터를 클로즈업한 레트로 데스크톱 웹사이트예요. 전원을 켜고, 로그인하고, 바탕화면에서 프로그램을 열어 써요.
HTML, CSS, JavaScript 만으로 만든 정적 사이트라 GitHub Pages 에 그대로 올리면 돼요.

## 진행 상황

- [x] **1단계** 컴퓨터 외관, 전원·부팅·로그인, 바탕화면, 창(열기·옮기기·크기 조절·최소화·최대화·닫기), 메뉴 줄, 작업 표시줄, 시작 메뉴, 메모장, 휴지통, 설정
- [x] 2단계 메신저 Puffy Buddy (로그인, 친구 목록, 상태, 접속 알림, 프로필, 캐릭터 대화방 구경). 쪽지 보내기는 4단계에서 질문함과 함께 연결
  - 캐릭터·대화 내용: `data/buddies.js`, `data/chats.js` (지금은 "(예시)" 내용)
- [ ] 3단계 사진첩, 내 작품 폴더
- [ ] 4단계 Firebase (쪽지 저장, 받은 편지함 공개 답변, 관리자 페이지, 보안 규칙)
- [ ] 5단계 마무리 (화면보호기, 점검, 공개)

## 폴더 구조

```
index.html              화면 뼈대 (컴퓨터, 꺼짐/부팅/로그인/바탕화면)
css/
  base.css              글꼴, 색
  computer.css          컴퓨터 외관, 책상, 부팅·로그인 화면
  desktop.css           바탕화면, 메뉴 줄, 작업 표시줄, 창, 확인 창
  apps.css              메모장, 휴지통, 설정 등 프로그램 안쪽
  responsive.css        휴대폰에서는 화면만 꽉 차게
js/
  main.js               시작점
  config.js             사이트 이름, 크리에이터 닉네임, 바탕화면 목록
  power.js              전원, 부팅, 로그인, 시스템 종료
  desktop.js            아이콘, 메뉴, 시계, 바탕화면 그림
  windows.js            창 관리
  storage.js            이 브라우저에만 저장되는 설정과 내 메모
  sound.js              효과음 (파일 없이 코드로 만듦)
  ui.js                 확인 창 등 공용 도구
  apps/                 프로그램별 파일 (notepad, trash, settings, about, viewer)
data/
  notes.js              메모장의 '방장의 메모'와 공지
  trash.js              휴지통 속 숨겨진 파일
assets/
  wallpapers/           바탕화면 그림 1600×1000 JPG
  icons/                아이콘 SVG
  fonts/                갈무리11 (픽셀 글꼴, OFL)
tools/make_wallpapers.py  임시 바탕화면 그림 생성기
```

## 자주 고치는 곳

- 공지·메모 글: `data/notes.js`
- 휴지통 숨김 글: `data/trash.js`
- 크리에이터 닉네임: `js/config.js` 의 `creatorName`
- 바탕화면 그림: `assets/wallpapers/` 에 같은 이름, 1600×1000 으로 덮어쓰기

## 내 컴퓨터에서 미리 보기

`index.html` 을 바로 열면 보안 규칙 때문에 동작하지 않아요. 이 폴더에서 `python3 -m http.server 8000` 을 실행하고 http://localhost:8000 을 열어 주세요.
