// 짝짝이 양말 캐릭터. 학생마다 색, 무늬, 표정이 다르다. 전자칠판과 학생 태블릿이 같은 그림을 쓴다.
{
const INK = '#17151f', C = ['#ff5a3c', '#ffcf1f', '#4d8dff', '#1fc48b', '#a274ff', '#ff8fc0', '#2b2734', '#ffffff', '#ff8a2b', '#6fd3ff'], P = ['stripe', 'dot', 'zig', 'check', 'plain'], E = ['half', 'open', 'wink', 'happy'];
let n = 0;
const kid = i => { const c = C[(i * 3) % 10]; let d = C[(i * 3 + [7, 1, 4, 6, 8, 2, 3][i % 7]) % 10]; if (c === d || (c === '#ffcf1f' && d === '#ff8a2b') || (d === '#ffcf1f' && c === '#ff8a2b')) d = c === '#ffffff' ? '#4d8dff' : '#ffffff'; return [c, d, P[i % 5], E[i * 7 % 4]]; };
const PAT = {
  stripe: d => [-60, -24, 12, 48, 84, 120].map(t => `<path d="M-60 ${t}H160v16H-60z" fill="${d}"/>`).join(''),
  dot: d => [[-26, -62], [26, -62], [0, -86], [-30, -4], [32, 2], [-26, 60], [20, 62], [66, 82], [40, 112], [-6, 116], [96, 116]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="${d}"/>`).join(''),
  zig: d => [-52, 40, 84, 128].map(t => `<path d="M-60 ${t}${'l26-16 26 16'.repeat(4)}v14${'l-26-16-26 16'.repeat(4)}z" fill="${d}"/>`).join(''),
  check: d => { let p = ''; for (let a = 0; a < 9; a++) for (let b = 0; b < 11; b++) if ((a + b) % 2) p += `M${a * 24 - 48} ${b * 24 - 96}h24v24h-24z`; return `<path d="${p}" fill="${d}"/>`; },
  plain: d => `<path d="M-60 60H0C10 60 8 100-60 104z" fill="${d}"/>`
};
const eyes = (k, c) => [-1, 1].map(s => { const x = s * 17, r = 14, y = -24; if (k === 'happy' || (k === 'wink' && s > 0)) return `<path d="M${x - r} ${y + 3}q${r} ${-r * 1.5} ${2 * r} 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + 2}" cy="${y + (k === 'half' ? 2 : 0)}" r="8.7" fill="${INK}"/><circle cx="${x + 5}" cy="${y - 2.5}" r="2.8" fill="#fff"/>` + (k === 'half' ? `<path d="M${x - r - 1} ${y - 2}A${r + 1} ${r + 1} 0 0 1 ${x + r + 1} ${y - 2}z" fill="${c}"/><path d="M${x - r - 1} ${y - 2}h${2 * r + 2}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` : ''); }).join('');
// 양말 하나. 발목 가운데가 x=0, 위 -124, 바닥 140
const g = ([c, d, p, e], o = {}) => { const i = 'sk' + n++, S = 'M-46-120H46V20C46 34 54 44 70 52L112 74C146 92 140 140 100 140H10C-26 140-46 118-46 84z', dark = c === '#2b2734', L = dark ? '#fff' : INK;
  return `<clipPath id="${i}"><path d="${S}"/></clipPath><g clip-path="url(#${i})"><path d="${S}" fill="${c}"/>${PAT[p](d)}<path d="M88 60C120 80 120 120 86 146L170 150V50z" fill="${d}"/><path d="M-60-124H60v34H-60z" fill="${d}"/><path d="M-34-124v34M-17-124v34M0-124v34M17-124v34M34-124v34" stroke="${c}" stroke-width="4" opacity=".6"/><path d="M-46-120h13V84c0 24 14 44 36 56h-60z" fill="${INK}" opacity=".13"/></g><g transform="scale(${o.flip ? -1 : 1} 1)"><rect x="-37" y="-49" width="74" height="68" rx="30" fill="${c}"/>${dark ? eyes(e, c).replaceAll(`fill="none" stroke="${INK}"`, 'fill="none" stroke="#fff"') : eyes(e, c)}${o.open ? `<ellipse cx="0" cy="4" rx="7" ry="8" fill="${L}"/>` : `<path d="M-9 0q9 9 18-2" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>`}</g>${o.peg ? '<rect x="-10" y="-150" width="20" height="50" rx="5" fill="#ffd9a0"/><path d="M0-150v50" stroke="#c98a3c" stroke-width="4"/>' : ''}`; };
window.Sock = { kid, g, C, svg: (i, o = {}) => `<svg viewBox="-52 ${o.peg ? -152 : -128} 194 ${o.peg ? 296 : 272}" class="sock ${o.cls || ''}" aria-hidden="true">${o.flip ? '<g transform="translate(88 0) scale(-1 1)">' : ''}${g(typeof i === 'number' ? kid(i) : i, o)}${o.flip ? '</g>' : ''}</svg>` };
}
