const lines = {
  welcome: ['안녕! 다솜이 작업실에 온 걸 환영해.', '스크롤 내려봐. 나도 따라갈게!', 'happy'],
  contents: ['궁금한 페이지를 펼쳐봐!', '02를 누르면 다솜이 소개가 나와.', 'love'],
  keywords: ['다솜이가 하는 일을 모아봤어.', '설계부터 프로토타입까지 해봤대!', 'surprised'],
  skillsRelief: ['휴, 잠깐 쉬어 갈까?', '앗, 나 쉬는 거 봤어?', 'surprised'],
  projects: ['짠! 다솜이가 만든 작업들이야.', '카드를 열면 어떻게 만들었는지 볼 수 있어.', 'happy']
};

const controlsLine = '나를 콕 눌러봐!\n발은 춤, 손은 바나나 냠냠!\n몸통은 인사, 얼굴엔 바나나 슝!';

export function createMonkeyDialogue(host) {
  const bubble = document.createElement('p');
  bubble.className = 'monkey-guide-dialogue';
  bubble.setAttribute('role', 'status');
  bubble.hidden = true;
  document.body.append(bubble);

  let scene;
  let pending;
  let expiry;
  let controlsPending;
  let controlsShown = false;
  function hide() {
    clearTimeout(pending);
    clearTimeout(expiry);
    clearTimeout(controlsPending);
    bubble.hidden = true;
  }

  function show(text, controls = false) {
    bubble.classList.toggle('is-controls', controls);
    bubble.textContent = text;
    bubble.hidden = false;
    clearTimeout(expiry);
    if (scene !== 'keywords' && scene !== 'skillsRelief') expiry = setTimeout(hide, controls ? 8500 : 4800);
  }

  function showControls() {
    if (scene !== 'welcome' || controlsShown) return;
    clearTimeout(controlsPending);
    controlsShown = true;
    show(controlsLine, true);
  }

  host.addEventListener('robot-monkey-interact', () => {
    if (!scene) return;
    clearTimeout(pending);
    if (scene === 'welcome' && !controlsShown) showControls();
    else if (!(scene === 'welcome' && !bubble.hidden && bubble.classList.contains('is-controls'))) show(lines[scene][1]);
  });

  return (nextScene, x, y, scale) => {
    if (nextScene) {
      bubble.style.setProperty('--dialogue-x', `${x * 100}vw`);
      bubble.style.setProperty('--dialogue-y', `${y - host.clientHeight * scale * .31}px`);
    }
    if (scene === nextScene) return;
    if (scene === 'skillsRelief' && host.dataset.expression === 'surprised') host.robotMonkey?.setExpression('neutral');
    scene = nextScene;
    controlsShown = false;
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
      if (scene === 'welcome') controlsPending = setTimeout(showControls, 2800);
    }, 240);
  };
}
