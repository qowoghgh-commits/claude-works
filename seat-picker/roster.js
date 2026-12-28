// 명단 읽기: 붙여 넣은 글, CSV, 엑셀(.xlsx)을 [{no, name}]로 바꾼다
{
const isName = s => /^[가-힣]{2,6}$/.test(s) || /^[A-Za-z][A-Za-z .'-]{1,24}$/.test(s) || /^[가-힣]{1,6}[A-Z0-9]?$/.test(s);
function table(rows) {
  rows = rows.map(r => r.map(c => String(c ?? '').trim())).filter(r => r.some(Boolean));
  const h = rows.slice(0, 12).findIndex(r => r.some(c => /^(이름|성명|학생명|학생 ?이름)$/.test(c)));
  let nc, no;
  if (h >= 0) { nc = rows[h].findIndex(c => /^(이름|성명|학생명|학생 ?이름)$/.test(c)); no = rows[h].findIndex(c => /^(번호|출석 ?번호|no\.?)$/i.test(c)); rows = rows.slice(h + 1); }
  else {
    const w = Math.max(0, ...rows.map(r => r.length)), score = f => [...Array(w)].map((_, i) => rows.filter(r => f(r[i] || '')).length), a = score(isName), b = score(c => /^\d{1,2}$/.test(c));
    nc = a.indexOf(Math.max(...a)); no = b.findIndex((v, i) => i !== nc && v >= rows.length * .6);
  }
  return rows.filter(r => r[nc]).map(r => ({ no: no >= 0 && /^\d{1,3}$/.test(r[no]) ? +r[no] : null, name: r[nc].slice(0, 12) })).filter(r => !/^(합계|계|총원)$/.test(r.name));
}
function text(t) {
  const ls = t.split(/\r?\n/).filter(l => l.trim());
  if (ls.some(l => l.includes('\t'))) return table(ls.map(l => l.split('\t')));
  const tidy = s => s.replace(/\s+(남|여|남자|여자|남학생|여학생)$/, '').trim();
  return ls.flatMap(l => l.split(/[,;、]+/)).map(s => s.trim()).filter(Boolean).flatMap(s => {
    // 한 줄에 여러 명: "1 김민준 2 이서연" 또는 "김민준 이서연 박도윤"
    const many = [...s.matchAll(/(\d{1,3})\s*(?:번|[.):])?\s*([가-힣]{2,6})/g)]; if (many.length > 1) return many.map(m => ({ no: +m[1], name: m[2] }));
    const w = s.split(/\s+/); if (w.length > 2 && w.every(x => /^[가-힣]{2,5}$/.test(x))) return w.map(name => ({ no: null, name }));
    const m = s.match(/^(\d{1,3})\s*(?:번|[.):-])?\s*(\D.*)$/); return [m ? { no: +m[1], name: tidy(m[2]).slice(0, 12) } : { no: null, name: tidy(s).slice(0, 12) }]; }).filter(r => r.name && !/^\d+$/.test(r.name) && !/^(번호|이름|성명|번호 ?이름|합계|총원)$/.test(r.name));
}
function csv(t) {
  const rows = [[]]; let c = '', q = false;
  for (let i = 0; i < t.length; i++) { const k = t[i]; if (q) { if (k === '"') { if (t[i + 1] === '"') { c += k; i++; } else q = false; } else c += k; } else if (k === '"') q = true; else if (k === ',') { rows.at(-1).push(c); c = ''; } else if (k === '\n') { rows.at(-1).push(c.replace(/\r$/, '')); c = ''; rows.push([]); } else c += k; }
  rows.at(-1).push(c); return table(rows);
}
async function xlsx(buf) {
  const v = new DataView(buf), u = new Uint8Array(buf), dec = new TextDecoder(), files = {};
  let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error('zip');
  let p = v.getUint32(e + 16, true);
  for (let n = v.getUint16(e + 10, true); n--;) { const nl = v.getUint16(p + 28, true); files[dec.decode(u.subarray(p + 46, p + 46 + nl))] = { m: v.getUint16(p + 10, true), z: v.getUint32(p + 20, true), o: v.getUint32(p + 42, true) }; p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
  const read = async n => { const f = files[n]; if (!f) return null; const s = f.o + 30 + v.getUint16(f.o + 26, true) + v.getUint16(f.o + 28, true), raw = u.slice(s, s + f.z); const t = f.m ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : dec.decode(raw); return new DOMParser().parseFromString(t, 'application/xml'); };
  const all = (d, t) => [...d.getElementsByTagNameNS('*', t)], ss = await read('xl/sharedStrings.xml');
  const str = ss ? all(ss, 'si').map(s => all(s, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('')) : [];
  let best = [];
  for (const n of Object.keys(files).filter(n => /^xl\/worksheets\/[^/]+\.xml$/.test(n)).sort()) {
    const rows = all(await read(n), 'row').map(r => { const o = []; for (const c of all(r, 'c')) { const col = [...(c.getAttribute('r') || '').replace(/\d/g, '')].reduce((a, k) => a * 26 + k.charCodeAt(0) - 64, 0) - 1, t = c.getAttribute('t'), x = all(c, 'v')[0]?.textContent ?? ''; o[col < 0 ? o.length : col] = t === 's' ? str[+x] : t === 'inlineStr' ? all(c, 't').map(y => y.textContent).join('') : x; } return Array.from(o, y => y ?? ''); });
    const got = table(rows); if (got.length > best.length) best = got;
  }
  return best;
}
async function file(f) {
  if (/\.xlsx$/i.test(f.name)) return xlsx(await f.arrayBuffer());
  if (/\.xls$/i.test(f.name)) throw Error('xls');
  const b = await f.arrayBuffer(); let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { t = new TextDecoder('euc-kr').decode(b); }
  return /\.csv$/i.test(f.name) ? csv(t) : text(t);
}
window.Roster = { text, csv, file, table };
}
