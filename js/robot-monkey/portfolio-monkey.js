import { mountRobotMonkey } from './robot-monkey.js?v=optimized-mesh-20261225';
import { followPortfolioScroll } from './monkey-scroll.js?v=beauty-no-manual-20261228';

const host = document.getElementById('dasom-monkey-3d');
// Diagnostic URL only: compare page scrolling without the WebGL guide.
const skipGuide = new URLSearchParams(location.search).get('perf') === 'no3d';
if (host && !skipGuide) {
  followPortfolioScroll(host);
  window.robotMonkeyReady = mountRobotMonkey(host, {
    zoom: .77,
    mouseLift: true,
    optimizeGuide: true,
    overscan: true,
    randomMotions: ['wave', 'eat', 'dance']
  }).then(api => {
    window.robotMonkey = api;
    return api;
  }).catch(error => {
    console.error('[Robot Monkey v53]', error);
    host.setAttribute('aria-label', '원숭이 모델을 불러오지 못했습니다. 파일 경로를 확인해 주세요.');
  });
}
