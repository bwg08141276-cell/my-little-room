// 방 안 물건 배치표.
// 좌표는 방 원본(384×320 픽셀) 기준이며, x/y 는 그림의 왼쪽 위 모서리입니다.
//
//  layer   floor  : 바닥에 깔리는 것 (항상 맨 아래, 클릭 불가)
//          wall   : 벽에 붙은 것 (캐릭터보다 항상 뒤)
//          object : 바닥에 놓인 가구. baseY(바닥에 닿는 높이) 순서로 앞뒤가 정해짐
//  action  : 클릭했을 때 실행할 상호작용 이름 (js/interaction.js). 없으면 장식이라 클릭되지 않음
//  hitPad  : 작은 물건은 손가락으로 누르기 쉽도록 판정을 몇 픽셀 넓힘
//  collide : 캐릭터가 지나갈 수 없는 바닥 영역 [x, y, 너비, 높이] (PHASE 2 이동에서 사용)

export const ROOM_OBJECTS = [
  { id: 'rug', name: '러그', image: 'rug', x: 128, y: 168, layer: 'floor' },

  { id: 'window', name: '창문', image: 'window', x: 136, y: 16, layer: 'wall', action: 'window' },
  { id: 'switch', name: '조명 스위치', image: 'lightSwitch', frameW: 12, frame: (s) => (s.lightsOn ? 0 : 1),
    x: 112, y: 52, layer: 'wall', action: 'switch', hitPad: 8 },

  { id: 'bookshelf', name: '책장', image: 'bookshelf', x: 16, y: 16, layer: 'object', action: 'bookshelf',
    collide: [16, 96, 64, 16] },
  { id: 'plant', name: '화분', image: 'plant', x: 90, y: 70, layer: 'object',
    collide: [94, 104, 22, 10] },
  { id: 'desk', name: '컴퓨터 책상', image: 'desk', x: 216, y: 48, layer: 'object', action: 'computer',
    collide: [216, 96, 80, 24] },
  { id: 'chair', name: '의자', image: 'chair', x: 242, y: 104, layer: 'object',
    collide: [244, 126, 24, 14] },
  { id: 'bed', name: '침대', image: 'bed', x: 304, y: 52, layer: 'object', action: 'bed',
    collide: [304, 96, 64, 60] },
  { id: 'tree', name: '크리스마스 트리', image: 'tree', x: 16, y: 178, layer: 'object', action: 'tree',
    overlay: { image: 'treeLights', frameW: 64, visible: (s) => s.treeLightsOn },
    collide: [26, 256, 44, 26] },
  { id: 'table', name: '간식 테이블', image: 'snackTable', x: 300, y: 222, layer: 'object', action: 'cookie',
    collide: [302, 246, 44, 16] },
  { id: 'cookies', name: '쿠키 접시', image: 'cookiePlate', frameW: 32, frame: (s) => 3 - s.cookies,
    x: 308, y: 220, baseY: 263, layer: 'object', action: 'cookie', hitPad: 2 },
];

// 캐릭터가 걸어 다닐 수 있는 바닥 범위 (PHASE 2)
export const WALK_AREA = { x: 12, y: 100, w: 360, h: 208 };

// 캐릭터 처음 위치 (발끝 가운데 기준)
export const CREATOR_START = { x: 192, y: 208 };
