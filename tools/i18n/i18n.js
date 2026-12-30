/*
  ترجمة الموقع للإنجليزي: بيلاقي كل جملة عربي في الملف (نص أو خاصية أو سترينج في الجافاسكربت)
  ويبدلها من القاموس tools/i18n/en.json. أي جملة ناقصة بتطلع في missing عشان تتضاف.
*/
const AR_START = "[\\u0600-\\u06FF\\u00AB]";              // حرف عربي أو «
const INNER = "[\\u0600-\\u06FF0-9A-Za-z \\u00A0.,;:!?()%/+&·×—–\\-…«»؟،؛]";
const RE = new RegExp(AR_START + INNER + "*", "g");
const TRIM_END = /[\s\u00A0,;:(\-–—/+&·×]+$/;

function segments(text){
  const out = [];
  let m;
  RE.lastIndex = 0;
  while((m = RE.exec(text))){
    let s = m[0];
    const t = s.replace(TRIM_END, "");
    if(!/[\u0600-\u06FF]/.test(t)) continue;
    out.push({start:m.index, end:m.index + t.length, text:t});
  }
  return out;
}

/* التعليقات بتفضل زي ما هي: بنغطيها بمسافات بنفس الطول قبل ما ندور */
function maskComments(text){
  const blank = m => m.replace(/[^\n]/g, " ");
  return text
    .replace(/<!--[\s\S]*?-->/g, blank)
    .replace(/\/\*[\s\S]*?\*\//g, blank)
    .replace(/(^|[^:\\"'=])\/\/[^\n]*/g, (m, a) => a + blank(m.slice(a.length)));
}

function translate(text, dict, missing){
  const segs = segments(maskComments(text));
  let res = "", pos = 0;
  for(const sg of segs){
    res += text.slice(pos, sg.start);
    const v = Object.prototype.hasOwnProperty.call(dict, sg.text) ? dict[sg.text] : null;
    if(v == null){ if(missing) missing.add(sg.text); res += sg.text; }
    else res += v;
    pos = sg.end;
  }
  return res + text.slice(pos);
}

module.exports = {segments, translate, maskComments};
