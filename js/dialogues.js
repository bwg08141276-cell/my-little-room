// 대사 모음. 문구만 고치고 싶을 때는 이 파일만 수정하면 됩니다.
// 같은 물건을 여러 번 누르면 목록의 다음 대사 묶음이 순서대로 나옵니다.
// 선택지(choices)가 있는 줄은 묶음의 마지막 줄이어야 합니다.

export const WELCOME = [
  { face: 'happy', text: '어, 왔구나! 내 작은 방에 온 걸 환영해.' },
  { face: 'normal', text: '여긴 연말 동안만 열어 두는 나만의 공간이야.' },
  {
    face: 'normal',
    text: '방 안의 물건을 눌러 보면 이것저것 알려 줄게.',
    choices: [
      { label: '고마워, 둘러볼게!', next: [{ face: 'happy', text: '천천히 구경해. 쿠키도 있어!' }] },
      {
        label: '넌 누구야?',
        next: [
          { face: 'surprised', text: '아, 내 소개를 안 했네!' },
          { face: 'happy', text: '나는 이 방 주인이자, 제타에서 이야기를 만드는 사람이야.' },
          { face: 'normal', text: '궁금한 게 생기면 언제든 나를 눌러 줘.' },
        ],
      },
    ],
  },
];

export const OBJECT_TALK = {
  creator: [
    [
      { face: 'happy', text: '불렀어?' },
      {
        face: 'normal',
        text: '뭐가 궁금해?',
        choices: [
          {
            label: '이 방은 어떤 곳이야?',
            next: [
              { face: 'normal', text: '한 해 동안 내 이야기를 읽어 준 사람들을 초대하려고 꾸민 방이야.' },
              { face: 'happy', text: '컴퓨터로 질문도 받고, 캐릭터들 이야기도 몰래 보여 줄 거야.' },
            ],
          },
          {
            label: '크리스마스 계획 있어?',
            next: [
              { face: 'sleepy', text: '음… 트리 옆에서 코코아 마시면서 원고 쓰기?' },
              { face: 'happy', text: '그리고 여기 놀러 온 사람들 질문에 답하기!' },
            ],
          },
          { label: '아무것도 아니야', next: [{ face: 'pout', text: '뭐야, 괜히 설렜잖아.' }] },
        ],
      },
    ],
  ],
  window: [
    [
      { face: 'normal', text: '밖에 눈이 오고 있어.' },
      { face: 'happy', text: '올해는 진짜 화이트 크리스마스가 되려나?' },
    ],
    [{ face: 'sleepy', text: '창가에 서 있으면 춥다니까… 감기 걸려.' }],
  ],
  switch: [
    [{ face: 'normal', text: '방 불을 켜고 끄는 스위치야.' }],
  ],
  bookshelf: [
    [
      { face: 'normal', text: '읽다 만 책이 반, 다시 읽고 싶은 책이 반이야.' },
      { face: 'surprised', text: '맨 아래 칸은 설정 자료집이라 비밀이야!' },
    ],
    [{ face: 'happy', text: '위에 있는 스노우볼은 작년 크리스마스 선물이야.' }],
  ],
  computer: [
    [
      { face: 'normal', text: '내 컴퓨터야. 질문함이랑 메신저가 다 여기 들어 있어.' },
      { face: 'sleepy', text: '지금은 바탕화면 정리 중이라 조금만 기다려 줘.' },
    ],
  ],
  bed: [
    [{ face: 'pout', text: '여긴 내 자리야. 다른 데 가서 놀아!' }],
    [{ face: 'pout', text: '안 된다니까! 이불 방금 정리했단 말이야.' }],
    [{ face: 'sleepy', text: '…나도 눕고 싶은 거 참는 중이야.' }],
  ],
  tree: [
    [
      { face: 'happy', text: '올해 처음으로 직접 꾸민 트리야.' },
      { face: 'normal', text: '꼭대기 별은 세 번이나 다시 달았어.' },
    ],
    [{ face: 'normal', text: '전구 색은 빨강, 노랑, 파랑, 초록. 하나도 안 빼고 다 넣었어.' }],
  ],
  cookie: [
    [
      { face: 'happy', text: '오늘 구운 진저 쿠키야.' },
      { face: 'normal', text: '모양이 좀 삐뚤어도 맛은 보장할게.' },
    ],
  ],
};
