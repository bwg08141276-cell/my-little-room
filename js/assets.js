// 그림 파일 목록과 불러오기.
// 그림을 바꿀 때는 같은 경로에 같은 크기의 PNG를 덮어쓰면 됩니다. (규격: ASSETS.md)
export const ASSET_FILES = {
  room: 'assets/background/room.png',
  rug: 'assets/objects/rug.png',
  window: 'assets/objects/window.png',
  lightSwitch: 'assets/objects/light-switch.png',
  bookshelf: 'assets/objects/bookshelf.png',
  plant: 'assets/objects/plant.png',
  desk: 'assets/objects/desk.png',
  chair: 'assets/objects/chair.png',
  bed: 'assets/objects/bed.png',
  tree: 'assets/objects/tree.png',
  treeLights: 'assets/objects/tree-lights.png',
  snackTable: 'assets/objects/snack-table.png',
  cookiePlate: 'assets/objects/cookie-plate.png',
  creator: 'assets/characters/creator.png',
  creatorPortrait: 'assets/characters/creator-portrait.png',
};

export const images = {};

function loadImage(key, src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => { images[key] = img; resolve(img); };
    img.onerror = () => reject(new Error(src));
    img.src = src;
  });
}

// onProgress(불러온 개수, 전체 개수)
export async function loadAssets(onProgress) {
  const entries = Object.entries(ASSET_FILES);
  let done = 0;
  const failed = [];
  await Promise.all(entries.map(([key, src]) =>
    loadImage(key, src)
      .catch(() => failed.push(src))
      .finally(() => onProgress?.(++done, entries.length))
  ));
  if (failed.length) {
    const err = new Error('그림 파일을 불러오지 못했어요');
    err.files = failed;
    throw err;
  }
  return images;
}
