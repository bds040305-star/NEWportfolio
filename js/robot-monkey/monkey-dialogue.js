const lines = {
  welcome: ['안녕하세요! 다솜이 작업실, 저랑 같이 구경할래요?', '앗, 저 눌러봤어요? 아래로 가면 저도 따라갈게요!', 'happy'],
  contents: ['어디부터 볼까요? 궁금한 페이지를 펼쳐봐요!', '한 장씩 넘기면 다솜이가 써 온 도구랑 해 온 일들이 나와요.', 'love'],
  keywords: ['다솜이는 쓰는 사람 입장에서 화면을 그려요. 버튼도 직접 움직이게 만들고요!', '전 움직이는 화면이 제일 좋아요. 저도 가만히 있으면 좀 심심하거든요!', 'surprised'],
  skillsRelief: ['휴, 잠깐 쉬었다 갈까요?', '앗, 저 쉬는 거 들켰네요!', 'surprised'],
  projects: ['짠! 여기부터는 다솜이가 만든 것들이에요.', '마음에 드는 카드를 열어봐요. 왜 그렇게 만들었는지도 나와요!', 'happy']
};

export function createMonkeyDialogue(host) {
  const bubble = document.createElement('p');
  bubble.className = 'monkey-guide-dialogue';
  bubble.setAttribute('role', 'status');
  bubble.hidden = true;
  document.body.append(bubble);

  let scene;
  let pending;
  let expiry;
  function hide() {
    clearTimeout(pending);
    clearTimeout(expiry);
    bubble.hidden = true;
  }

  function show(text) {
    bubble.textContent = text;
    bubble.hidden = false;
    clearTimeout(expiry);
    if (scene !== 'keywords' && scene !== 'skillsRelief') expiry = setTimeout(hide, 4800);
  }

  host.addEventListener('robot-monkey-interact', () => {
    if (!scene) return;
    clearTimeout(pending);
    show(lines[scene][1]);
  });

  return (nextScene, x, y, scale) => {
    if (nextScene) {
      bubble.style.setProperty('--dialogue-x', `${x * 100}vw`);
      bubble.style.setProperty('--dialogue-y', `${y - host.clientHeight * scale * .31}px`);
    }
    if (scene === nextScene) return;
    if (scene === 'skillsRelief' && host.dataset.expression === 'surprised') host.robotMonkey?.setExpression('neutral');
    scene = nextScene;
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
