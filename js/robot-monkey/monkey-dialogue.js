const lines = {
  welcome: ['안녕! 다솜이 작업실에 온 걸 환영해.', '스크롤 내려봐. 나도 따라갈게!', 'happy'],
  contents: ['궁금한 페이지를 펼쳐봐!', '02를 누르면 다솜이 소개가 나와.', 'love'],
  keywords: ['다솜이가 하는 일을 모아봤어.', '설계부터 프로토타입까지 해봤대!', 'surprised'],
  bookLanding: ['내 춤볼래? 발 눌러봐!', null, 'happy'],
  skillsRelief: ['휴, 잠깐 쉬어 갈까?', '앗, 나 쉬는 거 봤어?', 'surprised'],
  projects: ['짠! 다솜이가 만든 작업들이야.', '카드를 열면 어떻게 만들었는지 볼 수 있어.', 'happy']
};

const bananaLine = '나한테 바나나 던지지마.';
const bananaStreakGap = 1400;

export function createMonkeyDialogue(host) {
  const bubble = document.createElement('p');
  bubble.className = 'monkey-guide-dialogue';
  bubble.setAttribute('role', 'status');
  bubble.hidden = true;
  document.body.append(bubble);

  let scene;
  let pending;
  let expiry;
  let reaction = false;
  let bananaCount = 0;
  let lastBanana = -Infinity;

  function hide() {
    clearTimeout(pending);
    clearTimeout(expiry);
    reaction = false;
    bubble.hidden = true;
  }

  function show(text, duration = (scene === 'keywords' || scene === 'skillsRelief' ? 0 : 4800)) {
    bubble.textContent = text;
    bubble.hidden = false;
    clearTimeout(expiry);
    if (duration) expiry = setTimeout(hide, duration);
  }

  host.addEventListener('robot-monkey-interact', () => {
    if (!scene || reaction || !lines[scene][1]) return;
    clearTimeout(pending);
    show(lines[scene][1]);
  });
  host.addEventListener('robotmonkey:dance-finished', () => {
    if (reaction || host.inert) return;
    const rect = host.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    clearTimeout(pending);
    bubble.style.setProperty('--dialogue-x', `${rect.left + rect.width / 2}px`);
    bubble.style.setProperty('--dialogue-y', `${rect.top + rect.height * .19}px`);
    reaction = true;
    show('나한테 바나나 주고 싶으면 손 눌러봐!', 4800);
  });
  host.addEventListener('robotmonkey:part', ({ detail }) => {
    if (detail.part !== 'face' || detail.action !== 'hit') {
      bananaCount = 0;
      lastBanana = -Infinity;
      return;
    }
    const now = performance.now();
    bananaCount = now - lastBanana > bananaStreakGap ? 1 : bananaCount + 1;
    lastBanana = now;
    if (bananaCount !== 4) return;
    bananaCount = 0;
    clearTimeout(pending);
    const rect = host.getBoundingClientRect();
    bubble.style.setProperty('--dialogue-x', `${rect.left + rect.width / 2}px`);
    bubble.style.setProperty('--dialogue-y', `${rect.top + rect.height * .19}px`);
    reaction = true;
    show(bananaLine, 3600);
  });

  return (nextScene, x, y, scale) => {
    const hasPosition = Number.isFinite(x) && Number.isFinite(y);
    if (hasPosition) {
      bubble.style.setProperty('--dialogue-x', `${x * 100}vw`);
      bubble.style.setProperty('--dialogue-y', `${y - host.clientHeight * scale * .31}px`);
    }
    if (!hasPosition && !nextScene) {
      bananaCount = 0;
      lastBanana = -Infinity;
      hide();
    }
    if (scene === nextScene) return;
    if (scene === 'skillsRelief' && host.dataset.expression === 'surprised') host.robotMonkey?.setExpression('neutral');
    scene = nextScene;
    if (reaction) return;
    hide();
    if (!scene) return;
    const [text, , expression] = lines[scene];
    pending = setTimeout(() => {
      const model = host.robotMonkey;
      if (!model) return;
      if (['idle', 'walk'].includes(host.dataset.motion)) {
        model.setExpression(expression, { duration: scene === 'skillsRelief' ? 0 : 1700 });
      }
      show(text);
    }, 240);
  };
}
