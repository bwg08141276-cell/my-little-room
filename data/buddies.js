// Puffy Buddy 친구 목록.
// status: 'online'(온라인) | 'away'(자리 비움) | 'busy'(다른 용무 중) | 'offline'(오프라인)
// avatar: 프로필 사진 경로 (정사각형 400×400, assets/buddies/ 에 넣기). 비워 두면 이름 첫 글자 동그라미로 보여요.
// color: 대화방에서 이 친구 이름에 쓰는 글자 색
// 아래 캐릭터는 모두 예시예요. 진짜 캐릭터로 바꿔 주세요.

export const CREATOR = {
  id: 'dodge',
  name: '닷지♡',
  nick: '☆。닷지♡ 작업 중。☆',
  mood: '질문 많이 보내 주세요 ♡',
  status: 'online',
  color: '#e0679f',
  avatar: '',
};

export const GROUPS = [
  {
    name: '친구',
    buddies: [
      // 닉네임(nick)·상태 메시지(mood)는 꾸밈 정해지면 바꾸기
      { id: 'haeil', name: '반해일', nick: '반해일', mood: '', status: 'online', color: '#d0453f', avatar: 'assets/buddies/haeil.jpg' },
      { id: 'arom', name: '신아롬', nick: '신아롬', mood: '', status: 'away', color: '#c4912a', avatar: 'assets/buddies/arom.jpg' },
    ],
  },
  {
    name: '(예시) 작품 하나',
    buddies: [
      { id: 'a1', name: '(예시) 하루', nick: '★하루★', mood: '오늘도 맑음 ~', status: 'online', color: '#3f8fd0', avatar: '' },
      { id: 'a2', name: '(예시) 서린', nick: 'ⓢⓔⓡⓘⓝ', mood: '…자는 중 아님', status: 'away', color: '#8a6bd0', avatar: '' },
    ],
  },
  {
    name: '(예시) 작품 둘',
    buddies: [
      { id: 'b1', name: '(예시) 도윤', nick: '♬ 도윤 ♬', mood: '크리스마스 알바 중', status: 'busy', color: '#3fae92', avatar: '' },
      { id: 'b2', name: '(예시) 미오', nick: '미오。゚+.(*´∇`)', mood: '눈 오면 깨워 줘', status: 'offline', color: '#e08a3f', avatar: '' },
    ],
  },
];

export const ALL_BUDDIES = [CREATOR, ...GROUPS.flatMap((g) => g.buddies)];
export const findBuddy = (id) => ALL_BUDDIES.find((b) => b.id === id);
