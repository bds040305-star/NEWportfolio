(() => {
  const root = document.getElementById('razer-view');
  if (!root) return;
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const by = id => root.querySelector('[data-node-id="' + id + '"]');
  const clean = text => (text || '').replace(/\s+/g, ' ').trim();
  const copy = node => clean(node?.innerText || node?.textContent);
  const tx = id => copy(by(id));
  const blocks = node => Array.from(node?.children || []).map(copy).filter(Boolean);
  const bodyText = id => {
    const node = by(id);
    if (!node) return '';
    const paragraphs = [...node.querySelectorAll('p')].map(copy).filter(Boolean);
    return paragraphs.length ? paragraphs.join(' ') : blocks(node).join(' ') || copy(node);
  };
  const line = text => el('p', 'razer-reading__copy', text);
  const heading = text => el('h3', 'razer-reading__title', text);
  const card = (title, ...children) => {
    const article = el('article', 'razer-reading__card');
    if (title) article.append(heading(title));
    article.append(...children.filter(Boolean));
    return article;
  };
  const pictures = (id, mode, max = 1) => {
    const group = by(id);
    const originals = group?.matches('img') ? [group] : [...(group?.querySelectorAll('img') || [])];
    if (!originals.length) return null;
    const figure = el('figure', 'razer-reading__media' + (mode ? ' razer-reading__media--' + mode : ''));
    const seen = new Set();
    for (const source of originals) {
      const src = source.getAttribute('src');
      if (!src || seen.has(src)) continue;
      seen.add(src);
      const img = el('img');
      img.src = src;
      img.alt = source.getAttribute('alt') || '';
      img.loading = 'lazy';
      img.decoding = 'async';
      figure.append(img);
      if (seen.size === max) break;
    }
    return figure.childElementCount ? figure : null;
  };
  const sourceLink = id => {
    const original = by(id);
    const href = original?.getAttribute('href');
    if (!href) return null;
    const a = el('a', 'razer-reading__link', copy(original) + ' ↗');
    a.href = href;
    if (original.target) a.target = original.target;
    if (original.rel) a.rel = original.rel;
    return a;
  };
  const list = (values, ordered = false) => {
    const node = el(ordered ? 'ol' : 'ul', 'razer-reading__list');
    node.append(...values.filter(Boolean).map(value => el('li', '', value)));
    return node;
  };
  const mount = (id, children, options = {}) => {
    const s = document.getElementById('razer-' + id);
    const frame = s?.querySelector(':scope > .razer-section__frame');
    if (!frame || !children.length || s.hasAttribute('data-razer-reading-ready')) return;
    const panel = el('article', 'razer-reading');
    panel.append(...children.filter(Boolean));
    if (options.toggle) {
      frame.id ||= 'razer-reading-board-' + id;
      const button = el('button', 'razer-reading__link razer-reading__toggle', options.toggle + ' 보기');
      button.type = 'button';
      button.setAttribute('aria-controls', frame.id);
      button.setAttribute('aria-expanded', 'false');
      button.addEventListener('click', () => {
        const open = s.toggleAttribute('data-razer-reading-board-open');
        button.setAttribute('aria-expanded', String(open));
        button.textContent = options.toggle + (open ? ' 닫기' : ' 보기');
      });
      panel.append(button);
    }
    s.insertBefore(panel, frame);
    s.setAttribute('data-razer-reading-ready', '');
    if (options.keep) s.setAttribute('data-razer-reading-keep', '');
  };
  const r = n => '167:117' + n;
  const q = n => '167:118' + n;

  mount('why-razer', [
    pictures(r(494)),
    ...[[498,499],[501,502],[504,505]].map(([title, detail]) => card(tx(r(title)), line(tx(r(detail)))))
  ]);
  mount('goals', [[516,517,515],[521,522,520],[526,527,525]].map(([title, detail, art]) =>
    card(tx(r(title)), pictures(r(art), 'icon'), line(bodyText(r(detail))))
  ));
  mount('benchmark', [[533,534,537,538],[541,542,545,546],[549,550,553,554]].map(([title, art, detail, href]) =>
    card(tx(r(title)), pictures(r(art), '', 2), line(bodyText(r(detail)).replace('커스트마이징','커스터마이징').replace(/(연결|참고|확인) (하고자|해 |하는|하도록)/g, '$1$2')), sourceLink(r(href)))
  ));
  mount('implementation', [[558,560,561,563],[567,569,570,572],[576,578,579,580],[584,586,587,589]].map(([group, title, art, detail]) => {
    const titleText = tx(r(title));
    const fullText = bodyText(r(group));
    const split = fullText.indexOf(titleText);
    const badge = split > 0 ? el('p', 'razer-reading__badge', fullText.slice(0, split).trim()) : null;
    const detailNode = by(r(detail));
    const wrapped = blocks(detailNode);
    const pieces = wrapped.length ? wrapped : [bodyText(r(detail))];
    return card(titleText, badge, pictures(r(art)), ...pieces.map(line));
  }));
  mount('strategy', [637,641,645,649].map(x => {
    const bits = blocks(by(r(x)));
    return card(bits.shift(), ...bits.map(line));
  }), {toggle: '더블 다이아몬드 도식'});
  const personas = [[9373,9376],[9384,9387],[9395,9398]].map(([art, n]) => {
    const profile = el('dl', 'razer-reading__facts');
    for (const [label,value] of [[n+2,n+3],[n+4,n+5]]) profile.append(el('dt','',tx('1:'+label)),el('dd','',tx('1:'+value)));
    return card(tx('1:'+n), pictures('1:'+art,'portrait'), el('p','razer-reading__badge',tx('1:'+(n+1))),profile);
  });
  const journey = [[9406,9408,209],[9409,9411,210],[9412,9414,211],[9415,9417,212]];
  mount('persona', [...personas, card('제품 발견부터 구매까지의 주요 어려움',
    list(journey.map(([stage,action,response]) => tx('1:'+stage)+' · '+tx('1:'+action)+' '+tx('119:'+response)), true),
    pictures('1:9418'),
    line(tx('1:9425'))
  )]);
  mount('research', [
    ...[[597,598,599],[602,603,604],[607,608,609]].map(([title, detail, take]) => card(tx(r(title)),line(bodyText(r(detail))),el('p','razer-reading__take',tx(r(take))))),
    el('p','razer-reading__source',tx(r(610)))
  ]);
  mount('problem', [
    card('AS-IS · 기존 흐름', ...[[658,659],[661,662],[664,665]].map(([title,detail]) => card(tx(r(title)),line(tx(r(detail)))))),
    card('TO-BE · 개선 흐름', ...[[668,669],[671,672],[674,675]].map(([title,detail]) => card(tx(r(title)),line(tx(r(detail))))))
  ]);
  const ia = n => '168:748' + String(n).padStart(2,'0');
  mount('architecture', [
    card(tx(ia(4)), ...[[9,10],[13,14],[17,18],[21,22]].map(([title,detail]) => card(tx(ia(title)),list(blocks(by(ia(detail))))))),
    card(tx(ia(24)),list(tx(ia(25)).split(/\s*→\s*/),true),line(tx(ia(26))))
  ]);
  mount('style-guide', [
    card(tx('174:24442'),
      line('Pretendard · 본문과 UI'),
      list(['Display 44 / 52 · 700', 'Heading 24 / 32 · 700', 'Body 16 / 24 · 400', 'Caption 12 / 16 · 400']),
      line('Stalinist One · 브랜드 강조')
    )
  ], {keep:true});
  mount('validation', [
    card('탐색부터 구매까지', list([[686,687],[679,680],[673,674]].map(([title,detail]) => tx(q(title))+' · '+tx(q(detail))),true)),
    ...[[692,693],[695,696],[698,699]].map(([title,detail]) => card(tx(q(title)),line(bodyText(q(detail))))),
    line(tx(q(700)))
  ], {toggle:'기대 효과 도식'});
  mount('reflection', ['172:119459','172:119461','172:119460'].map(id => {
    const note = by(id);
    return card(copy(note?.querySelector('h3')),line(copy(note?.querySelector('p'))),el('p','razer-reading__source',copy(note?.querySelector('small'))));
  }));
})();
