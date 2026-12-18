// 캐릭터들끼리 나누는 대화방 (방문자는 구경만 해요).
// from: data/buddies.js 의 친구 id / time: 화면에 보일 시각 / text: 내용
// 아래 대화는 모두 예시예요. 진짜 대본으로 바꿔 주세요.

export const CHAT_ROOMS = [
  {
    id: 'xmas',
    title: '(예시) 크리스마스 계획 회의',
    members: ['a1', 'a2', 'b1'],
    messages: [
      { from: 'a1', time: '오후 9:02', text: '다들 크리스마스에 뭐 해?' },
      { from: 'b1', time: '오후 9:02', text: '알바 ㅠㅠ 케이크 300개 포장해야 됨' },
      { from: 'a2', time: '오후 9:04', text: '…잠' },
      { from: 'a1', time: '오후 9:04', text: 'ㅋㅋㅋㅋ 서린 또 잠만 자' },
      { from: 'a2', time: '오후 9:05', text: '자는 게 제일 따뜻해' },
      { from: 'b1', time: '오후 9:06', text: '알바 끝나고 남은 케이크 가져갈게 ^^' },
      { from: 'a1', time: '오후 9:06', text: '오 그럼 우리 집에서 모이자!!' },
    ],
  },
  {
    id: 'creator',
    title: '(예시) 닷지 몰래 얘기하는 방',
    members: ['a1', 'b2'],
    messages: [
      { from: 'b2', time: '오전 1:13', text: '닷지 또 새벽까지 원고 쓴다' },
      { from: 'a1', time: '오전 1:14', text: '우리 얘기 쓰는 중이겠지?' },
      { from: 'b2', time: '오전 1:14', text: '내 분량 늘려 달라고 쪽지 보내야겠다' },
      { from: 'a1', time: '오전 1:15', text: 'ㅋㅋㅋ 나도 나도' },
    ],
  },
];
