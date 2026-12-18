# MY LITTLE ROOM

A little retro world, just for you.

크리에이터의 작은 픽셀 방에 초대받아 물건을 눌러 보며 이야기를 나누는 인터랙티브 웹페이지예요.
HTML, CSS, JavaScript 만으로 만든 정적 사이트라서 GitHub Pages 에 그대로 올리면 돼요.

## 진행 상황

- [x] **PHASE 1** 방 배경, 가구 배치, 캐릭터 스프라이트, 대화창, 오브젝트 클릭
- [ ] PHASE 2 캐릭터 이동, 트리 조명, 방 조명, 쿠키 먹기, 침대 반응, 창문 효과
- [ ] PHASE 3 레트로 데스크톱 (ASK ME, INBOX, MESSENGER, ARCHIVE, NOTICE, TRASH)
- [ ] PHASE 4 Firebase (질문 저장, 공개 답변, 관리자 로그인, 보안 규칙)
- [ ] PHASE 5 마무리 (반응형 점검, 사운드, 최적화, 배포)

## 폴더 구조

```
my-little-room/
├─ index.html            방 화면
├─ css/
│  ├─ room.css           페이지 바탕, 상단 UI, 방, 로딩 화면
│  ├─ dialogue.css       대화창
│  └─ responsive.css     PC(대화창이 방 위에 겹침) / 휴대폰(대화창이 방 아래) 배치
├─ js/
│  ├─ main.js            시작점: 불러오기, 화면 크기 맞추기, 환영 인사
│  ├─ config.js          제목, 캐릭터 이름, 글자 속도 등 설정
│  ├─ assets.js          그림 파일 목록과 불러오기
│  ├─ room-data.js       가구 배치표 (위치, 클릭 동작, 충돌 영역)
│  ├─ room.js            방 그리기와 클릭 판정
│  ├─ character.js       크리에이터 캐릭터 스프라이트
│  ├─ sprites.js         픽셀 단위 판정, 강조 테두리
│  ├─ dialogue.js        대화창 (글자 출력, 다음 대사, 선택지)
│  ├─ dialogues.js       모든 대사
│  ├─ interaction.js     물건별 상호작용
│  ├─ sound.js           효과음
│  └─ state.js           조명·트리·쿠키·사운드 상태 (브라우저에 저장)
├─ assets/
│  ├─ background/        방 배경, 페이지 무늬
│  ├─ characters/        캐릭터 스프라이트, 초상화
│  ├─ objects/           가구와 물건
│  ├─ icons/             상단 아이콘, 대화창 테두리
│  ├─ sounds/            효과음 (PHASE 2)
│  └─ fonts/             갈무리11 글꼴
├─ tools/make_assets.py  임시 픽셀 아트 생성기
└─ ASSETS.md             그림 교체 규격
```

## 자주 고치는 곳

- 대사 바꾸기: `js/dialogues.js`
- 캐릭터 이름 바꾸기: `js/config.js` 의 `creatorName`
- 가구 위치 옮기기: `js/room-data.js`
- 그림 바꾸기: `ASSETS.md` 의 규격대로 같은 이름의 PNG 덮어쓰기

## 내 컴퓨터에서 미리 보기

`index.html` 을 더블클릭하면 브라우저 보안 규칙 때문에 그림이 안 보여요. 이 폴더에서 아래 명령을 실행한 뒤 http://localhost:8000 을 열어 주세요.

```
python3 -m http.server 8000
```

## 조작

- 물건이나 캐릭터를 누르면 대화가 열려요. PC 에서는 마우스를 올리면 이름과 테두리가 보여요.
- 대화창을 누르거나 Enter, Space 로 다음 대사, 선택지는 버튼을 누르거나 숫자키로 골라요.
- 키보드만 쓸 때는 Tab 으로 물건을 고르고 Enter 로 눌러요.
- 상단 사운드 버튼으로 효과음을 켜고 끌 수 있고, 설정은 저장돼요.
