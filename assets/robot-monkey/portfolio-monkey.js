import { mountRobotMonkey } from './robot-monkey.js?v=form-v115';
import { followPortfolioScroll } from './monkey-scroll.js?v=paper-both-ways';

const host = document.getElementById('dasom-monkey-3d');
if (host) {
  followPortfolioScroll(host);
  window.robotMonkeyReady = mountRobotMonkey(host, {
    look: 'form',
    ledSampling: 'balanced',
    mouseLift: true,
    framingDistance: 1.14
  }).then(api => {
    window.robotMonkey = api;
    return api;
  }).catch(error => {
    console.error('[Robot Monkey]', error);
    host.setAttribute('aria-label', '원숭이 모델을 불러오지 못했습니다.');
  });
}
