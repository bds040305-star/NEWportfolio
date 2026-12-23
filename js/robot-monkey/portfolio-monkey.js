import { followPortfolioScroll } from './monkey-scroll.js?v=preview1';

const host = document.getElementById('dasom-monkey-3d');
if (host) {
  followPortfolioScroll(host);
  // Use the existing lightweight character while browsing. Only a deliberate
  // activation needs WebGL, the decoder, studio lighting and the model.
  const preview = document.createElement('button');
  preview.type = 'button';
  preview.title = '3D 원숭이 켜기';
  preview.setAttribute('aria-label', preview.title);
  preview.style.cssText = 'position:absolute;inset:12% 17%;width:66%;height:76%;border:0;padding:0;background:transparent;cursor:pointer;pointer-events:auto;touch-action:pan-y';
  const image = new Image();
  image.src = document.querySelector('.character-img.front').src;
  image.alt = '';
  image.draggable = false;
  image.style.cssText = 'display:block;width:100%;height:100%;object-fit:contain';
  preview.append(image);
  host.removeAttribute('role');
  host.removeAttribute('aria-label');
  host.style.pointerEvents = 'none';
  host.append(preview);
  host.classList.add('loaded');

  async function activate() {
    if (preview.disabled) return;
    preview.disabled = true;
    preview.setAttribute('aria-busy','true');
    preview.style.cursor = 'progress';
    try {
      const { mountRobotMonkey } = await import('./robot-monkey.js?v=scroll-rest');
      const api = await mountRobotMonkey(host, {
        zoom: .77, mouseLift: true, optimizeGuide: true, overscan: true,
        randomMotions: ['wave', 'eat', 'dance']
      });
      window.robotMonkey = api;
      const focused = document.activeElement === preview;
      preview.remove();
      host.style.removeProperty('pointer-events');
      host.setAttribute('aria-label','드래그해서 돌려 볼 수 있는 3D 원숭이');
      if (focused) host.focus({ preventScroll:true });
      return api;
    } catch (error) {
      preview.disabled = false;
      preview.removeAttribute('aria-busy');
      preview.style.cursor = 'pointer';
      preview.title = '3D 다시 불러오기';
      console.warn('3D 원숭이 대신 기본 이미지를 유지합니다.', error);
    }
  }
  preview.addEventListener('click', () => { window.robotMonkeyReady = activate(); });
  if (new URLSearchParams(location.search).get('mode') === '3d') {
    window.robotMonkeyReady = activate();
  }
}
