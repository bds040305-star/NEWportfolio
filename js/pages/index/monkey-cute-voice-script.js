(function(){
  const bubble = document.getElementById('monkeySpeechBubble');
  const hint = document.getElementById('monkeyVoiceHint');

  const lines = [
    '안녕! 다솜이 포트폴리오에 온 걸 환영해!',
    '히히, 나 찾았어?',
    '스크롤 내려봐! 내가 안내해줄게!',
    '잠깐! 내 얼굴 너무 가까이 본 거 아니야?',
    '프로젝트 구경하고 가아!',
    '마우스 올리면 내가 또 말하지롱!',
    '나는 다솜이의 작은 인터랙션 가이드야!',
    '오늘도 귀엽게 일하는 중!',
    '오렌지 원숭이 출근 완료!'
  ];

  let lastIndex = -1;
  let lastSpokenAt = 0;
  let bubbleTimer = null;
  let voices = [];

  function refreshVoices(){
    if ('speechSynthesis' in window) voices = window.speechSynthesis.getVoices() || [];
  }
  refreshVoices();
  if ('speechSynthesis' in window) window.speechSynthesis.onvoiceschanged = refreshVoices;

  function chooseKoreanVoice(){
    if (!voices.length) refreshVoices();
    return voices.find(v => /^ko[-_]/i.test(v.lang) && /female|yuna|sora|sunhi|heami|유나|소라|선희/i.test(v.name))
      || voices.find(v => /^ko[-_]/i.test(v.lang))
      || voices.find(v => /korean|한국/i.test(v.name))
      || null;
  }

  function nextLine(){
    if (lines.length === 1) return lines[0];
    let idx = Math.floor(Math.random() * lines.length);
    if (idx === lastIndex) idx = (idx + 1) % lines.length;
    lastIndex = idx;
    return lines[idx];
  }

  function showBubble(text){
    if (!bubble) return;
    bubble.textContent = text;
    bubble.classList.add('show');
    if (hint) hint.classList.add('show');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      bubble.classList.remove('show');
      if (hint) hint.classList.remove('show');
    }, 2100);
  }

  function speakCute(){
    const now = Date.now();
    if (now - lastSpokenAt < 900) return;
    lastSpokenAt = now;

    const text = nextLine();
    showBubble(text);

    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ko-KR';
    utter.rate = 1.18;
    utter.pitch = 1.58;
    utter.volume = 0.9;

    const voice = chooseKoreanVoice();
    if (voice) utter.voice = voice;

    // Small playful ending: slightly faster/pitched than default.
    window.speechSynthesis.speak(utter);
  }

  function isHeroOrBridgeVisible(){
    const toolFlow = document.getElementById('toolFlow');
    if (!toolFlow) return true;
    return window.scrollY < (toolFlow.offsetTop - innerHeight * .04);
  }

  function bindMonkey(){
    const monkey = document.querySelector('.character-zone.flow-master') || document.querySelector('.studio .character-zone');
    if (!monkey || monkey.dataset.voiceBound === '1') return;
    monkey.dataset.voiceBound = '1';

    monkey.addEventListener('mouseenter', () => {
      if (!isHeroOrBridgeVisible()) return;
      speakCute();
    });

    monkey.addEventListener('click', () => {
      if (!isHeroOrBridgeVisible()) return;
      speakCute();
    });
  }

  bindMonkey();

  // The same monkey node is re-parented during the flow; keep binding robust.
  const observer = new MutationObserver(bindMonkey);
  observer.observe(document.body, {childList:true, subtree:true});

  // Browsers may block speech until the user has interacted once.
  // First pointer interaction primes speech synthesis without making sound.
  window.addEventListener('pointerdown', function prime(){
    if ('speechSynthesis' in window) {
      const silent = new SpeechSynthesisUtterance('');
      silent.volume = 0;
      window.speechSynthesis.speak(silent);
      window.speechSynthesis.cancel();
    }
    window.removeEventListener('pointerdown', prime);
  }, {once:true});
})();
