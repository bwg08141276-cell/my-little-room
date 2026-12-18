// 휴지통에 들어 있는 '지운 척한 파일'. 방문자가 되살리면 바탕화면에 나타나요.
// type: 'text' (글) 또는 'image' (그림, src 에 assets/ 경로)
// 아래 글은 모두 예시예요. 숨기고 싶은 진짜 내용으로 바꿔 주세요.
export const TRASH_ITEMS = [
  {
    id: 'draft-final',
    name: '(예시) 설정 초안_진짜최종_2.txt',
    type: 'text',
    deletedAt: '2026-12-02',
    body: '진짜 최종이라고 썼는데 또 고쳤다…\n\n(여기에는 공개하지 않은 설정이나 비하인드를 넣으면 좋아요.)',
  },
  {
    id: 'unsent-letter',
    name: '(예시) 보내지 못한 편지.txt',
    type: 'text',
    deletedAt: '2026-12-10',
    body: '안녕, 올해도 고마웠어.\n\n…라고 쓰다가 부끄러워서 지웠어요.',
  },
  {
    id: 'xmas-plan',
    name: '(예시) 크리스마스 계획.txt',
    type: 'text',
    deletedAt: '2026-12-15',
    body: '1. 트리 꾸미기\n2. 코코아 마시기\n3. 원고 쓰기 ← 이게 제일 중요한데 맨날 미룸',
  },
];
