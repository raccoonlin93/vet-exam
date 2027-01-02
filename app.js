'use strict';{
/* ───────── 小工具與常數 ───────── */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SUB=[['path','病理','獸醫病理學'],['pharm','藥理','獸醫藥理學'],['lab','實診','獸醫實驗診斷學'],['med','普疾','獸醫普通疾病學'],['inf','傳染','獸醫傳染病學'],['ph','公衛','獸醫公共衛生學']];
const SN=Object.fromEntries(SUB.map(s=>[s[0],s])),SI=Object.fromEntries(SUB.map((s,i)=>[s[0],i]));
const LET=['A','B','C','D','E'];
// 各科章節依據的書；沒有指定課本的三科照實寫明。OVV：換過大綱的科目，版本較舊的「改分類」指的是舊主題，不再套用
const BOOK={path:['Pathologic Basis of Veterinary Disease','Zachary 編，第 7 版，2022','章次依這本書的目錄，章內細項為自行整理。「教材目錄」可以改看原文書、《家畜病理學》上下冊與李崇道《獸醫病理學》各自的目錄與頁碼。'],
  pharm:['Handbook of Veterinary Pharmacology','Hsu 編，第一版，2008','章次依這本書的目錄，章內細項為自行整理；「中毒與解毒」「維生素與礦物質」兩章是原書目錄沒有的。「教材目錄」可以改看《獸醫藥理學手冊》第二版的目錄與頁碼，那是藥理解析優先引用的主要教材。'],
  lab:['獸醫實驗診斷學提要','修增第六版','章、節、項都依這本書的目錄。「教材目錄」可以改看這本書各章、節、項的印刷頁碼。解析另外引用複習筆記《流汗實診》與原文書 BSAVA Manual of Canine and Feline Clinical Pathology 第三版，這兩份不另外提供目錄。'],med:['','','沒有指定課本，章節依一般普通疾病學教科書的架構整理。'],inf:['','','沒有指定課本，章節依一般傳染病學教科書的架構整理。'],ph:['','','沒有指定課本，章節依一般公共衛生學教科書的架構整理。']};
const OVV={path:2,pharm:2,lab:3};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('vet:'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('vet:'+k,JSON.stringify(v));return true}catch{return false}},del(k){try{localStorage.removeItem('vet:'+k)}catch{}}};
// 題目與單元的關聯層級；M 是舊標記的「提及」（只出現在其他選項），還沒分級
const LV=[['P','核心','不懂這個單元就答不出來'],['S','次要','題目確實涉及，但主要考的是別的內容'],['D','鑑別','要和它比較才能排除'],['C','病例背景','只是病例或計算題的情境，換成別的疾病解法也一樣'],['O','僅選項','只出現在選項，不構成考點'],['M','提及','舊標記：只出現在其他選項，還沒逐題分級']];
const LN=Object.fromEntries(LV.map(x=>[x[0],x[1]])),LW=Object.fromEntries(LV.map(x=>[x[0],x[2]])),ALL='PSDCOM';
const FN={因:'病因與病原',傳:'傳播與流病',機:'機轉與特性',症:'臨床症狀',變:'病變',診:'診斷與判讀',治:'治療與用藥',防:'預防與控制',鑑:'鑑別',法:'法規與公衛',綜:'綜合敘述',概:'名詞與概念'};
const AN={d:'犬',c:'貓',h:'馬',b:'牛',s:'羊',p:'豬',f:'禽',q:'水產',x:'其他動物'};
// 知識庫題數要計入的關聯層級、單元類型
const XS=[['P','只計核心'],['PS','核心＋次要'],['PSD','核心＋次要＋鑑別'],[ALL,'全部相關（含背景與選項）']];
const TYG={dis:'dis syn sgn les',d:'dis',con:'dis syn sgn les mec lab dxm epi law org prc spc'},okTy=(d,g)=>!TYG[g]||TYG[g].split(' ').includes(d.ty||'dis');
const nf=n=>n.toLocaleString('en-US'),pct=(a,b)=>b?Math.round(a/b*100)+'%':'—',avg1=(a,b)=>b?(a/b).toFixed(1):'0';
const day=864e5,ago=t=>{const a=new Date(t).setHours(0,0,0,0),b=new Date().setHours(0,0,0,0),d=Math.round((b-a)/day);return d<=0?'今天':d===1?'昨天':d<30?d+' 天前':d<365?Math.floor(d/30)+' 個月前':'一年前'};
const phone=matchMedia('(max-width:720px)'),calm=matchMedia('(prefers-reduced-motion:reduce)');

/* 線條圖示：取自 Tabler Icons（MIT 授權） */
const IC={"book":"M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0M3 6l0 13M12 6l0 13M21 6l0 13","user":"M8 7a4 4 0 1 0 8 0a4 4 0 0 0-8 0M6 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2","chart":"M3 13a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1l0-6M15 9a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1l0-10M9 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1l0-14M4 20h14","paper":"M14 3v4a1 1 0 0 0 1 1h4M17 21h-10a2 2 0 0 1-2-2v-14a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2M9 9l1 0M9 13l6 0M9 17l6 0","note":"M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-11a1 1 0 0 1-1-1v-14a1 1 0 0 1 1-1m3 0v18M13 8l2 0M13 12l2 0","diff":"M11 16h10M11 16l4 4M11 16l4-4M13 8h-10M13 8l-4 4M13 8l-4-4","info":"M3 12a9 9 0 1 0 18 0a9 9 0 0 0-18 0M12 9h.01M11 12h1v4h1","cal":"M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2v-12M16 3v4M8 3v4M4 11h16","dots":"M4 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M18 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0","search":"M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M21 21l-6-6","adj":"M12 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4 6l8 0M16 6l4 0M6 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4 12l2 0M10 12l10 0M15 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M4 18l11 0M19 18l1 0","x":"M18 6l-12 12M6 6l12 12","check":"M5 12l5 5l10-10","down":"M6 9l6 6l6-6","right":"M9 6l6 6l-6 6","mark":"M18 7v14l-6-4l-6 4v-14a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4","pen":"M4 20h4l10.5-10.5a2.828 2.828 0 1 0-4-4l-10.5 10.5v4M13.5 6.5l4 4","tag":"M6.5 7.5a1 1 0 1 0 2 0a1 1 0 1 0-2 0M3 6v5.172a2 2 0 0 0 .586 1.414l7.71 7.71a2.41 2.41 0 0 0 3.408 0l5.592-5.592a2.41 2.41 0 0 0 0-3.408l-7.71-7.71a2 2 0 0 0-1.414-.586h-5.172a3 3 0 0 0-3 3","bulb":"M3 12h1m8-9v1m8 8h1m-15.4-6.4l.7 .7m12.1-.7l-.7 .7M9 16a5 5 0 1 1 6 0a3.5 3.5 0 0 0-1 3a2 2 0 0 1-4 0a3.5 3.5 0 0 0-1-3M9.7 17l4.6 0","redo":"M20 11a8.1 8.1 0 0 0-15.5-2m-.5-4v4h4M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4","rep":"M4 12v-3a3 3 0 0 1 3-3h13m-3-3l3 3l-3 3M20 12v3a3 3 0 0 1-3 3h-13m3 3l-3-3l3-3","wrong":"M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M10 10l4 4m0-4l-4 4","ey":"M10 12a2 2 0 1 0 4 0a2 2 0 0 0-4 0M21 12c-2.4 4-5.4 6-9 6c-3.6 0-6.6-2-9-6c2.4-4 5.4-6 9-6c3.6 0 6.6 2 9 6","home":"M5 12l-2 0l9-9l9 9l-2 0M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7M9 21v-6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v6","toc":"M9 6h11M12 12h8M15 18h5M5 6v.01M8 12v.01M11 18v.01","top":"M11 6h9M11 12h9M12 18h8M4 16a2 2 0 1 1 4 0c0 .591-.5 1-1 1.5l-3 2.5h4M6 10v-6l-2 2","dis":"M6 4h-1a2 2 0 0 0-2 2v3.5a5.5 5.5 0 0 0 11 0v-3.5a2 2 0 0 0-2-2h-1M8 15a6 6 0 1 0 12 0v-3M11 3v2M6 3v2M18 10a2 2 0 1 0 4 0a2 2 0 1 0-4 0","aa":"M3 7v-2h13v2M10 5v14M12 19h-4M15 13v-1h6v1M18 12v7M17 19h2","more":"M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 19a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 5a1 1 0 1 0 2 0a1 1 0 1 0-2 0","hist":"M12 7v5l3 3M13 20.94a9 9 0 1 0-4.087-.49M4 21h5v-5","flag":"M5 5a5 5 0 0 1 7 0a5 5 0 0 0 7 0v9a5 5 0 0 1-7 0a5 5 0 0 0-7 0v-9M5 21v-7","pane":"M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-12a2 2 0 0 1-2-2l0-12M9 4l0 16","copy":"M7 9.667a2.667 2.667 0 0 1 2.667-2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1-2.667 2.667h-8.666a2.667 2.667 0 0 1-2.667-2.667l0-8.666M4.012 16.737a2.005 2.005 0 0 1-1.012-1.737v-10c0-1.1 .9-2 2-2h10c.75 0 1.158 .385 1.5 1","stem":"M4 6l16 0M4 12l10 0M4 18l14 0","prac":"M4 20h4l10.5-10.5a2.828 2.828 0 1 0-4-4l-10.5 10.5v4M13.5 6.5l4 4M15 19l2 2l4-4","back":"M15 6l-6 6l6 6","img":"M15 8h.01M3 6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-12a3 3 0 0 1-3-3v-12M3 16l5-5c.928-.893 2.072-.893 3 0l5 5M14 14l1-1c.928-.893 2.072-.893 3 0l3 3","eyeo":"M10.585 10.587a2 2 0 0 0 2.829 2.828M16.681 16.673a8.717 8.717 0 0 1-4.681 1.327c-3.6 0-6.6-2-9-6c1.272-2.12 2.712-3.678 4.32-4.674m2.86-1.146a9.055 9.055 0 0 1 1.82-.18c3.6 0 6.6 2 9 6c-.666 1.11-1.379 2.067-2.138 2.87M3 3l18 18","up":"M6 15l6-6l6 6","plus":"M12 5l0 14M5 12l14 0","sort":"M3 9l4-4l4 4m-4-4v14M21 15l-4 4l-4-4m4 4v-14","zin":"M3 10a7 7 0 1 0 14 0a7 7 0 1 0-14 0M7 10l6 0M10 7l0 6M21 21l-6-6","au":"M12 5l0 14M18 11l-6-6M6 11l6-6","ad":"M12 5l0 14M18 13l-6 6M6 13l6 6","moon":"M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1-8.313-12.454z","minus":"M7 12l10 0","watch":"M5 13a7 7 0 1 0 14 0a7 7 0 0 0-14 0M14.5 10.5l-2.5 2.5M17 8l1-1M14 3h-4","grid":"M4 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1l0-4M14 5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1l0-4M4 15a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1l0-4M14 15a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1l0-4","help":"M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 17v.01M12 13.5a1.5 1.5 0 0 1 1-1.5a2.6 2.6 0 1 0-3-4","strike":"M5 12l14 0M16 6.5a4 2 0 0 0-4-1.5h-1a3.5 3.5 0 0 0 0 7h2a3.5 3.5 0 0 1 0 7h-1.5a4 2 0 0 1-4-1.5","sun":"M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0M3 12h1M12 3v1M20 12h1M12 20v1M5.6 5.6l.7 .7M18.4 5.6l-.7 .7M17.7 17.7l.7 .7M6.3 17.7l-.7 .7"};
const ic=(n,c='')=>`<svg class="i${c&&' '+c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
/* ───────── 反向題的關鍵否定詞 ─────────
   只處理標為反向題的題目，挑出真正決定作答方向的那個詞：先看問詞（何者、何種…）後面的第一個，
   沒有才看問詞前面最近的一個。題幹裡其他的否定詞不標。NX 是規則挑不準的題目，逐題指定。 */
const NW='太可能|可能|適當|適合|適宜|適用|恰當|妥當|正確|需要|必要|常見|常發生|常|易|容易|符合|相關|重要|具有|具|敏感|合適|推薦|建議|宜|會|應|能|受|明顯|顯著|佳|理想|利|安全|有效|相同|同|好|發達|實際|採用|等於|希望';
const NG=new RegExp('(?:最為?|較為?|比較|並)?不(?:至於|'+NW+'|屬於|相符|符|包括|包含|含有|含|可以|可|需|必|是|致|得|在|存在|存|影響|被|參與|產生|引起|造成|發生|用|列|出現|導致|經|曾|見於|見|以|一定|涉及|因|使用|顯示|表現|容許)'
  +'|錯誤|有誤|除外|例外|(?:最|較|並|尚)?無(?:關聯|關連|關係|關|法|效果|效|相關性|相關|助益|作用|直接關係|直接|明顯)?|(?:最|較|並)?沒有|並非|非(?!人靈長|洲|典型|固醇|類|特異|傳染|選擇|去極化|再生|細菌)'
  +'|(?:最|較)為?(?:少見|罕見|少|差|低|小)|很少|少(?:見|發生)|尚未|未(?!成|能|來|知|熟|滿|受|經|必)|誤(?!食|認|診|用|以)','g');
const QW=/何者|何種|何項|何物|何處|何時|何人|何類|何屬|何病|何藥|何在|何|[哪那](?:一|些|個|種|項|類|幾|兩|二|段|顆|位|隻|株|部)|誰/g;
const NX={'101-2-path-63':'常不見','109-1-med-53':'不會','113-lab-63':'除了','105-2-med-64':'禁止','108-1-ph-41':'無益','104-2-pharm-11':'最弱','102-1-med-68':'較其他組織差',
  '104-1-med-21':'避免','109-2-lab-07':'避免','109-2-pharm-42':'避免','111-ph-70':'避免','114-pharm-33':'避免','105-2-inf-46':'排除','106-1-inf-67':'排除','113-inf-67':'剔除','111-med-16':'忽略','108-1-inf-01':'缺乏','113-lab-23':'缺乏'};
function negAt(r,t){
  if(!r.ng||!t)return null;
  if(r.i in NX){const w=NX[r.i],k=w?t.lastIndexOf(w):-1;return k<0?null:[k,w.length]}
  const all=x=>[...t.matchAll(x)],ns=all(NG),qs=all(QW);if(!ns.length)return null;
  let m;if(qs.length){const q=qs.at(-1),end=q.index+q[0].length;m=ns.find(n=>n.index>=end-1)??ns.filter(n=>n.index+n[0].length<=q.index+1).at(-1)}
  m??=ns.at(-1);return[m.index,m[0].length];
}
/* ───────── 狀態 ─────────
   S 是跨頁保留的偏好與篩選（存在這台裝置的 vet:ui3）；pg 是每一筆瀏覽紀錄自己的狀態，返回時照原樣還原。
   新增設定只在 D0 加預設值，舊的存檔會自動補上；舊版用過、現在不用的鍵（top、tab、pane、ans）留著不刪，退回舊版時還讀得到。
   舊版存過的 km（先讀觀念或先做題目）已經不用，讀到就忽略。 */
const F0={kw:'',sub:'',topic:'',exam:'',y:'',dis:'',own:'',lv:'',st:'',sim:'',rep:'',wide:'',ng:'',fc:'',an:'',og:'',cs:'',img:'',set:'',ids:'',no:'',sort:'new'};
const D0={v:1,yr:store.get('ui2',{}).yr??null,mode:'fast',ans:false,fs:1,dn:1,one:true,pn:0,
  learn:{sub:'path',vw:'toc',so:'toc',bv:'u',bvs:{},op:{},sc:'',kso:'e',kch:'',cch:''},dis:{q:'',cat:'all',so:'n',sub:'',g:'',o:'',k:'',x:'',xs:'P',xl:'up'},bank:{...F0},
  stat:{sub:'path',vw:'bar',lv:'chap',so:'n',raw:0,win:5},pr:{set:'all',n:10,ord:'r'},mx:{ex:'',md:'l'},sq:[]};   // mx：正式模考上次選的考次（空白＝最新）與成績顯示方式
let S=(o=>{const s={...D0,...o};for(const k of['learn','dis','bank','stat','pr','mx'])s[k]={...D0[k],...o[k]};if(s.mode!=='stem')s.mode='fast';if(s.learn.vw==='stat')s.learn.vw='toc';if(s.stat.vw==='raw')s.stat.vw='bar';return s})(store.get('ui3',{})),noPos=0;   // 考頻分析與原始數據是次要的看法，下次開啟從章節目錄、章節比較開始
let sT;const saveUI=()=>{clearTimeout(sT);sT=setTimeout(()=>store.set('ui3',S),250)};
/* 這一次的作答狀態（題號為鍵）：live 這次選的選項；seen 作答之前就看過答案或解析。
   seen 記的是看的時間，有值時之後選的選項只給對錯，不寫進作答紀錄（見 pick）。先作答、後看答案不算。只有「重作」和開始新的練習會清掉。
   兩者只存在這個分頁（sessionStorage 的 vet:att，12 小時沒動就失效），重新整理不會變回沒看過；不同步，也不影響 P 裡的作答紀錄 */
const live={},seen={};let atT;
const saveAtt=()=>{clearTimeout(atT);try{sessionStorage.setItem('vet:att',JSON.stringify({at:Date.now(),live,seen}))}catch{}},keepAtt=()=>{clearTimeout(atT);atT=setTimeout(saveAtt,200)};
try{const o=JSON.parse(sessionStorage.getItem('vet:att')||'null');if(o&&Date.now()-o.at<432e5){Object.assign(live,o.live);Object.assign(seen,o.seen)}}catch{}
let M,IDX=[],BY={},DIS={},DL=[],TOP={},SEC={},CHAP={},IMG={},TXT={},textDone={},EXI={};
let Y=[],EX=[],RX=[],RK={};         // Y：全部年度；其餘只含所選年度：EX 考次、RX 題目、RK 反覆出題的分組
let UK={};                          // 六科合計時的分組：跨科共同知識優先，其餘和 RK 相同（見 ek）
let XK={},XI={},XNT={};            // data/xk.json：共同知識 代碼→［名稱, 一句知識, 題號, 同主題的小標題］、題號→代碼、題號→查證說明
const xkSet=d=>{XK=d.x||{};XNT=d.nt||{};XI={};for(const k in XK)for(const i of XK[k][2])XI[i]=k};
const ek=r=>r.ck||r.k||'';         // 六科合計時，這一題算在哪一條
let KPI={},KTP={};                 // 對照過教材的知識點：KPI 知識點→用得到它的題號，KTP 細項→知識點
let ver=0;                         // 分類有變時加一，統計快取跟著失效
const view=$('#view');

/* ───────── 載入 ───────── */
let bytes=0;
async function load(name){
  const r=await fetch('data/'+name+'.json');if(!r.ok)throw new Error(name+' '+r.status);
  if(!r.body)return r.json();
  const rd=r.body.getReader(),parts=[];
  for(;;){const{done,value}=await rd.read();if(done)break;parts.push(value);bytes+=value.length;const b=$('#bytes');if(b)b.textContent=(bytes/1048576).toFixed(1)+' MB'}
  return JSON.parse(await new Blob(parts).text());
}
const textP={};
function loadText(s){return textP[s]??=load('q-'+s).then(a=>{for(const q of a)TXT[q.i]=q;textDone[s]=1},e=>{delete textP[s];throw e})}
const allText=()=>Promise.all(SUB.map(s=>loadText(s[0])));

/* ───────── 個人紀錄（沒登入存在這台裝置；登入後存到雲端，見 cloud.js） ─────────
   cloud：local＝沒登入；wait＝已登入、等雲端第一次回應；ok＝已同步；off＝連不上
   登入後的變更先放 pend（同時寫進本機，依帳號分開），雲端收到才刪掉，斷線也不會掉紀錄。
   ans 作答、mk 收藏與筆記、ex 解析：以考卷分組；un 單元與章節的收藏、筆記、熟悉度；rd 最近閱讀與未完成的練習；ov 自己改過的分類；
   mr 進行中的模考、mx 已交卷的模考：以考卷分組，一場一筆（格式見「正式模考」）。 */
const P={ans:{},mk:{},ex:{},un:{},rd:{},mr:{},mx:{},ov:{}},KS=['ans','mk','ex','un','rd','mr','mx'];let api=null,me=store.get('me',null),uid=me?.id||null,ready=false,cloud='local';
const paper=i=>i.slice(0,i.lastIndexOf('-')),num=i=>String(+i.slice(i.lastIndexOf('-')+1));
const get=(k,i)=>P[k][paper(i)]?.[num(i)];
const ts=(k,v)=>(k==='ans'?v?.t:k==='mx'?v?.te:v?.at)||0;
/* 同一場模考有兩個版本時（另一個分頁、另一台裝置）留哪一個：
   mr　已經結束的（null）優先，其次看走到哪個階段，再看改過幾次，所以舊版本不會蓋掉新的作答；
   mx　只認先交卷的那一份，交卷後不再改變。
   over 把兩份紀錄併起來；其他種類照舊，後面的蓋掉前面的 */
const isM=k=>k==='mr'||k==='mx',MST={r:0,w:1,x:2};
const mxWin=(k,a,b)=>k==='mx'?!a||b&&b.te<a.te?b:a:a===null||b===null?null:!a||b&&(MST[b.st]-MST[a.st]||(b.rv||0)-(a.rv||0)||(b.at||0)-(a.at||0))>0?b:a;
const over=(k,a,b)=>{if(!isM(k))return{...a,...b};const o={...a};for(const n in b)o[n]=n in o?mxWin(k,o[n],b[n]):b[n];return o};
let pend={};const busy={},tm={};
// 模考的紀錄寫進本機前，先併入其他分頁剛存的，不整份蓋掉。gone：這次已經送出、可以從待送清單拿掉的
const keep=k=>{if(isM(k)){const o=store.get('p:'+k,{});for(const p in o)P[k][p]=over(k,o[p],P[k][p])}return store.set('p:'+k,P[k])};
function keepPend(id0,gone={}){
  if(!uid)return true;const o={...pend},st=store.get('pend:'+uid,{});
  for(const id in st){const k=id.slice(0,2);if(id[2]==='~'&&isM(k))for(const n in st[id]){const v=st[id][n];if(id===id0&&n in gone&&mxWin(k,gone[n],v)===gone[n])continue;o[id]=over(k,{[n]:v},o[id])}}
  return store.set('pend:'+uid,o);
}
/* 回傳這台裝置有沒有存成功。模考作答中每一題都會存進本機，送雲端則最多 15 秒一次（hold），節省免費額度 */
function putB(k,p,n,v,hold){return putAll(k,p,{[n]:v},hold)}
function putAll(k,p,o,hold){
  Object.assign(P[k][p]??={},o);
  if(cloud==='local')return keep(k);
  const id=k+'~'+p;Object.assign(pend[id]??={},o);const ok=keepPend();later(id,hold?15000:k==='rd'?4000:600,hold);return ok;
}
const put=(k,i,v)=>putB(k,paper(i),num(i),v);
const later=(id,ms,hold)=>{if(hold&&tm[id])return;clearTimeout(tm[id]);tm[id]=setTimeout(()=>{tm[id]=0;flush(id)},ms)};
const LATE='雲端目前連不上，紀錄先存在這台裝置，連上後會自動補存。';
async function flush(id){
  if(cloud!=='ok'||busy[id]||!pend[id])return;busy[id]=true;
  const sent={...pend[id]};let wait=0;
  try{
    await api.save(uid,id,sent);
    const d=pend[id]||{};for(const n in sent)if(d[n]===sent[n])delete d[n];if(!Object.keys(d).length)delete pend[id];
    keepPend(id,sent);say('');
  }catch(e){say(e?.code==='resource-exhausted'?'網站今天的雲端額度用完了，紀錄先存在這台裝置，之後會自動補存。':LATE);wait=e?.code==='resource-exhausted'?6e5:3e4}
  busy[id]=false;if(pend[id])later(id,wait||(id.startsWith('mr~')?15000:300));
}
let sayMsg='';function say(t){if(t===sayMsg)return;sayMsg=t;const m=$('#msg');m.textContent=t;m.hidden=!t}
// 本機紀錄：沒登入時存的、登入後還沒送出的、上次從雲端帶回來的
function readLocal(){
  for(const k of[...KS,'ov'])P[k]=store.get('p:'+k,{});
  if(!uid)return;
  pend=store.get('pend:'+uid,{});
  for(const[id,o]of Object.entries(store.get('c:'+uid+':rec',{}).d||{})){const[k,p]=id.split('~');if(P[k])P[k][p]=over(k,o,P[k][p])}
  for(const[id,o]of Object.entries(pend)){const[k,p]=id.split('~');if(P[k])P[k][p]=over(k,P[k][p],o)}
  P.ov={...store.get('c:'+uid+':ov',{}).d,...P.ov};
}
const loadCloud=()=>import('./cloud.js').then(m=>api=m);
async function connect(){
  readLocal();ready=true;acctMark();
  if(!me)return;
  cloud='wait';
  const t=setTimeout(()=>{if(cloud==='wait')say(LATE)},10000);
  let u;try{await loadCloud();u=await api.current()}catch{clearTimeout(t);cloud='off';say(LATE);return}
  clearTimeout(t);
  if(u?.id===uid)attach();
  // 登入過期：雲端的副本不留在畫面上，還沒送出的留著，等同一個帳號再登入時補存
  else{store.del('me');me=null;uid=null;pend={};cloud='local';readLocal();acctMark();applyIf();say('登入已過期，請重新登入，之後的紀錄先存在這台裝置。');softRefresh()}
}
const applyIf=()=>{if(IDX.length)applyOv()};
// 開始和雲端同步。沒登入時留在這台裝置的紀錄，逐題併進帳號，同一題以較新的為準
function attach(){
  cloud='wait';const old={};for(const k of KS)old[k]=store.get('p:'+k,{});
  const t=setTimeout(()=>{if(cloud==='wait')say(LATE)},10000);
  const fail=e=>{clearTimeout(t);console.error(e);cloud='off';say('雲端紀錄目前連不上，紀錄先存在這台裝置，重新開啟頁面後會再試。');softRefresh()};
  api.watch(uid,'rec',(got,fresh)=>{
    if(fresh&&cloud==='wait'){
      for(const k of KS)for(const[p,o]of Object.entries(old[k]))for(const[n,v]of Object.entries(o)){const id=k+'~'+p;if(v&&ts(k,v)>=ts(k,got[id]?.[n])&&JSON.stringify(v)!==JSON.stringify(got[id]?.[n]))(pend[id]??={})[n]??=v}
      keepPend();for(const k of KS)store.del('p:'+k);
      clearTimeout(t);cloud='ok';say('');
    }
    for(const[id,o]of Object.entries(got)){const[k,p]=id.split('~');if(!P[k]||!p)continue;if(isM(k)){mxMerge(k,p,id,o);continue}P[k][p]=cloud==='ok'?{...o,...pend[id]}:{...o,...P[k][p]}}
    if(cloud==='ok')for(const id in pend)if(!busy[id])later(id,300,id.startsWith('mr~'));
    softRefresh();
  },fail);
  api.watch(uid,'ov',(got,fresh)=>{
    let ch=false;for(const[i,v]of Object.entries(got))if(!P.ov[i]||(v.at||0)>(P.ov[i].at||0)){P.ov[i]=v;ch=true}
    if(fresh)for(const[i,v]of Object.entries(store.get('p:ov',{})))if((v.at||0)>(got[i]?.at??-1))sendOv(i,v);
    if(ch){applyIf();softRefresh()}
  },()=>{});
}

// 雲端送來的模考紀錄：雲端比較新就用雲端的，並取消還沒送出的舊版本；這裡比較新而雲端被別台裝置的舊版本蓋掉時，再送一次
function mxMerge(k,p,id,o){
  const c=over(k,P[k][p]||{},pend[id]),out=over(k,o,c),drop={};P[k][p]=out;if(cloud!=='ok')return;
  for(const n in o){
    if(pend[id]&&n in pend[id]){if(pend[id][n]!==null&&mxWin(k,pend[id][n],o[n])===o[n])drop[n]=o[n]}
    else if(n in c&&JSON.stringify(out[n])!==JSON.stringify(o[n])&&mxWin(k,o[n],c[n])!==o[n]){(pend[id]??={})[n]=out[n];keepPend();later(id,300)}
  }
  for(const n in drop)delete pend[id][n];if(pend[id]&&!Object.keys(pend[id]).length)delete pend[id];if(Object.keys(drop).length)keepPend(id,drop);
}

/* ───────── 登入 ───────── */
const INAPP=/\bLine\/|FBAN|FBAV|Instagram|Messenger|; wv\)/i.test(navigator.userAgent);   // Google 不讓人在這些 App 的內建瀏覽器登入
const syncT=()=>cloud==='ok'?(Object.keys(pend).length?'正在存到雲端':'紀錄已同步，換裝置登入也看得到'):cloud==='off'?'雲端連不上，紀錄先存在這台裝置':'正在讀取雲端紀錄';
function acctMark(){$$('[data-acct]').forEach(e=>e.textContent=me?'我的帳號':'登入')}
const acctPop=()=>me?`<p class="who"><b>${E(me.name||'已登入')}</b><small>${E(me.mail)}</small></p><p class="mute">${syncT()}。</p><button class="btn wide" data-a="logout">登出</button>`
  :INAPP?`<p>Google 不允許在這個 App 裡登入。請改用手機的瀏覽器開啟網站，再按登入。</p><a class="btn key wide" href="${E(location.origin+location.pathname)}?openExternalBrowser=1">用瀏覽器開啟</a><p class="note">按了沒反應的話，請從右上角選單選「用瀏覽器開啟」。</p>`
  :`<p>登入後，作答、錯題、收藏和筆記會跟著你的帳號，換裝置也能接著用。</p><button class="btn key wide" data-a="login"${api?'':' disabled'}>用 Google 帳號登入</button><p class="note">這台裝置上現有的紀錄會併進你登入的帳號。同學看不到你的紀錄，網站管理者可以看到。</p>`;
function acct(v,b){
  const a=b.closest('#pop')?popA:b;if(b.closest('#pop'))closePop();openPop(a,'acct',me?'我的帳號':'登入',acctPop());
  if(!me&&!INAPP&&!api)loadCloud().then(()=>{if(popK==='acct')popBody(acctPop())},()=>{if(popK==='acct')popBody('<p>登入功能載入失敗，請檢查網路後重新開啟頁面。</p>')});
}
async function login(v,b){
  b.disabled=true;let u;
  try{u=await api.login()}
  catch(e){b.disabled=false;const c=e?.code||'';if(!/popup-closed|cancelled-popup/.test(c)){console.error(e);toast(/popup-blocked/.test(c)?'瀏覽器擋住了登入視窗，請允許彈出視窗後再試':/unauthorized-domain/.test(c)?'這個網址還沒開放登入':/network/.test(c)?'網路連不上，請稍後再試':'登入沒有成功，請再試一次')}return}
  me=u;uid=u.id;store.set('me',me);const ov=P.ov,ho=store.get('ovp:'+uid,null);if(ho){store.set('p:ov',{...ho,...store.get('p:ov',{})});store.del('ovp:'+uid)}readLocal();P.ov={...P.ov,...ov};if(popK==='acct')closePop();acctMark();applyIf();attach();toast('已登入');render(true);
}
async function logout(){
  for(const id in pend)flush(id);
  const wait=()=>Object.keys(pend).length||Object.keys(store.get('p:ov',{})).length;
  for(let k=0;k<15&&wait();k++)await new Promise(r=>setTimeout(r,200));
  if(wait()&&!confirm('還有紀錄沒存到雲端。現在登出的話，這些紀錄要等你在這台裝置重新登入才會補存。要登出嗎？'))return;
  try{if(!api)await loadCloud();await api.logout()}catch{toast('登出沒有成功，請再試一次');return}
  // 這台裝置不留帳號的紀錄；沒送出的分類修改改存到帳號名下
  const ov=store.get('p:ov',{});if(Object.keys(ov).length)store.set('ovp:'+uid,ov);
  noPos=1;for(const o of[live,seen])for(const i in o)delete o[i];saveAtt();for(const k of['me','pos','p:ov','c:'+uid+':rec','c:'+uid+':ov',...(Object.keys(pend).length?[]:['pend:'+uid])])store.del(k);
  location.reload();
}

/* ───────── 單元與章節的個人標記、最近閱讀 ───────── */
const ub=id=>{const t=TOP[id]||SEC[id]||CHAP[id];return t?'ch-'+t.s:id[0]};
const um=id=>P.un[ub(id)]?.[id];
const setUm=(id,o)=>putB('un',ub(id),id,{s:0,f:0,t:'',...um(id),...o,at:Date.now()});   // s 收藏；f 1 待加強、2 熟了；t 筆記
const marks=()=>Object.values(P.un).flatMap(b=>Object.entries(b)).filter(([id,v])=>v&&(DIS[id]||TOP[id]||SEC[id]||CHAP[id]));
// 最近閱讀固定用 30 格輪替，同一頁只佔一格；x 是在那一頁停在哪個頁籤
const RN=30,visits=()=>Object.entries(P.rd.x||{}).filter(([k,v])=>k[0]==='r'&&v?.h).map(([k,v])=>({k,...v})).sort((a,b)=>b.at-a.at);
function visit(h,x){
  const a=visits(),same=a.find(v=>v.h===h);if(same&&same===a[0]&&same.x===(x||'')&&Date.now()-same.at<36e5)return;
  const used=new Set(a.map(v=>v.k)),k=same?.k??[...Array(RN)].map((_,i)=>'r'+i).find(k=>!used.has(k))??a.at(-1).k;
  putB('rd','x',k,{h,x:x||'',at:Date.now()});
}
/* ───────── 使用者修改的分類 ─────────
   每題一份，只記改過的部分，永遠蓋過校正版；沒改的部分日後仍會跟著校正版更新。
   r.b 保留校正版，隨時可還原。v4：t 章節、T／U 其他章節、r{單元:層級，''＝移除}、p 考點、an 動物、note 待確認；
   v3 是舊版「改分類」，只有主題與主角疾病，已校正的題目改用增減的方式套上去。
   MG 是使用者合併的單元（被併→併入），to(u) 取得合併後的單元 */
let OLD=null,WHY=null,CHG=null,MG={};const lz={};
const lazy=n=>lz[n]??=load(n).then(x=>{if(n==='old')OLD=x;else if(n==='why')WHY=x;else CHG=x;return x});
const to=u=>{for(let n=0;MG[u]&&n<9;n++)u=MG[u];return u};
// 單元→層級；同一單元只留最高的層級，合併的單元已換成併入的那個
const lvMap=o=>{const m={};for(const l of ALL)for(const u of o[l])m[to(u)]??=l;return m};
function setRel(r,m){for(const l of ALL)r[l]=[];for(const[u,l]of Object.entries(m))if(DIS[u]&&r[l])r[l].push(u)}
function apply1(r,o){
  Object.assign(r,r.b,{ed:0,fl:''});let m=lvMap(r);
  if(o&&!o.reset){
    if(o.t&&TOP[o.t]&&(o.v||0)>=(OVV[r.s]||0))r.t=o.t;
    if(o.v>=4){
      if(o.T)r.T=o.T.filter(x=>TOP[x]);if(o.U)r.U=o.U.filter(x=>TOP[x]);if('p'in o)r.p=o.p;if('an'in o)r.an=o.an;r.fl=o.note||'';
      for(const[u,l]of Object.entries(o.r||{})){delete m[to(u)];if(l)m[to(u)]=l}
      r.ed=['t','T','U','r','p','an'].some(k=>k in o)?1:0;
    }else{
      r.ed=1;
      if(Array.isArray(o.d)){
        const d=o.d.filter(x=>DIS[x]).map(to);
        if(!r.v){for(const u in m)if(m[u]==='P'||d.includes(u))delete m[u];for(const u of d)m[u]='P'}
        else if(!OLD)lazy('old').then(()=>{applyOv();softRefresh()});
        else{const was=(OLD[r.i]?.[0]||[]).map(to);for(const u of was)if(!d.includes(u))delete m[u];for(const u of d)if(!was.includes(u))m[u]='P'}
      }
    }
  }
  setRel(r,m);
}
let hadMG=false;
function applyOv(){
  if(!M)return;MG={};ver++;
  for(const[k,o]of Object.entries(P.ov))if(k.startsWith('unit~')){const u=k.slice(5);if(o.new&&!DIS[u])addUnit({id:u,...o.new,st:'user'});if(o.into&&DIS[u]&&DIS[o.into]&&o.into!==u)MG[u]=o.into}
  const mg=Object.keys(MG).length>0;if(mg||hadMG)family();
  for(const r of IDX)if(P.ov[r.i]||r.ed||r.fl||r.mg||mg&&[...ALL].some(l=>r.b[l].some(u=>MG[u]))){apply1(r,P.ov[r.i]);r.mg=mg}
  hadMG=mg;
  // 改過考點名稱的題目，與同名考點歸成一組
  for(const r of IDX)r.ck=r.ed&&r.p!==r.b.p?'':XI[r.i]||'';   // 自己改過考點的題目不再算進跨科共同知識
  for(const r of IDX)if(r.ed&&r.p!==r.b.p){const g=r.p&&IDX.find(x=>x!==r&&x.p===r.p);r.k=g?g.k??=g.i:r.i}
  if(EX.length)group();
}
const putOv=(id,v)=>{P.ov[id]=v;const l=store.get('p:ov',{});l[id]=v;store.set('p:ov',l);if(cloud!=='local'&&api)sendOv(id,v)};
const log=(id,c)=>[...(P.ov[id]?.h||[]),{at:Date.now(),c}].slice(-30);
// 存下這題和校正版不同的部分；c 是這次改了什麼
function saveOv(r,c){
  const b=r.b,o={v:4},was=lvMap(b),now=lvMap(r),rel={},same=(x,y)=>[...x].sort().join()===[...y].sort().join();
  for(const u of new Set([...Object.keys(was),...Object.keys(now)]))if(was[u]!==now[u])rel[u]=now[u]||'';
  if(r.t!==b.t)o.t=r.t;for(const k of'TU')if(!same(r[k],b[k]))o[k]=r[k];if(Object.keys(rel).length)o.r=rel;for(const k of['p','an'])if(r[k]!==b[k])o[k]=r[k];if(r.fl)o.note=r.fl;
  putOv(r.i,{...o,at:Date.now(),h:log(r.i,c)});applyOv();redraw(r.i);
}
const ovq={};
function sendOv(i,v){ovq[i]=(ovq[i]||Promise.resolve()).then(()=>api.saveOv(uid,i,v)).then(()=>{const l=store.get('p:ov',{});if(l[i]?.at===v.at){delete l[i];store.set('p:ov',l)}},()=>say('分類的修改目前只存在這台裝置，重新開啟頁面後會再試。'))}

/* ───────── 資料整理 ───────── */
let FAM={},ANC={},KID={},FULL={},DONE=false;   // FAM：單元＋所有下層；ANC：所有上層；KID：直接下層；FULL：整科都逐題校正過；DONE：六科都校正完
function family(){
  ANC={};FAM={};KID={};const f=u=>ANC[u]??=new Set((DIS[u].up||[]).map(to).filter(x=>DIS[x]&&x!==u).flatMap(x=>[x,...f(x)]));
  for(const d of DL)FAM[d.id]=new Set([d.id]);for(const d of DL)for(const a of f(d.id))FAM[a].add(d.id);for(const d of DL)d.kid=FAM[d.id].size-1;
  for(const d of DL)if(!MG[d.id])for(const u of new Set((d.up||[]).map(to)))if(DIS[u]&&u!==d.id)(KID[u]??=[]).push(d.id);
}
function unitText(d){d.lz=d.zh.toLowerCase();d.le=(d.en||'').toLowerCase();d.al=[d.ab,d.n_al,d.n_tw,d.n_old,d.n_sci,d.n_tr].flatMap(x=>x||[]).map(x=>x.toLowerCase());d.la=((d.a||'')+' '+(d.n_rl||[]).join(' ')).toLowerCase();d.lp=(d.c.find(x=>x[0]==='病原')?.[1]||'').toLowerCase();d.N=null;SYN=null}
function addUnit(d){DIS[d.id]=d;d.en??='';d.c??=[];unitText(d);if(!DL.includes(d))DL.push(d);family()}
function setup(meta,idx,dis){
  M=meta;M.exams.forEach((e,k)=>{e.k=k;EXI[e.id]=e});
  for(const t of M.topics){TOP[t.id]=t;(CHAP[t.c]??={id:t.c,s:t.s,name:t.cn,en:t.en,topics:[]}).topics.push(t);if(t.g)(SEC[t.g]??={id:t.g,s:t.s,c:t.c,name:t.gn,topics:[]}).topics.push(t)}
  for(const d of dis){DIS[d.id]=d;d.c??=[];unitText(d)}DL=dis;family();
  for(const r of idx){const p=r.i.split('-');r.n=+p.pop();r.s=p.pop();r.e=p.join('-');r.yy=EXI[r.e].y;if(!r.v){r.P=r.d;r.M=r.m;delete r.d;delete r.m}for(const l of ALL+'TU')r[l]??=[];r.p??='';r.an??='';BY[r.i]=r;const{t,T,U,P,S,D,C,O,M,k}=r;r.b={t,T,U,P,S,D,C,O,M,k,p:r.p,an:r.an};r.ck=XI[r.i]||''}
  IDX=idx;KPI={};KTP={};for(const r of idx)for(const c of r.kp||[])(KPI[c]??=[]).push(r.i);for(const c in KPI)(KTP[kpTop(c)]??=[]).push(c);KBS=SUB.map(s=>s[0]).filter(s=>idx.some(r=>r.s===s&&r.kv));
  for(const[s]of SUB)FULL[s]=idx.every(r=>r.s!==s||r.v);DONE=SUB.every(s=>FULL[s[0]]);Y=[...new Set(M.exams.map(e=>e.y))].sort((a,b)=>a-b);setY(S.yr?.[0],S.yr?.[1]);
  const l=S.learn;if(l.kch!=='tox'&&CHAP[l.kch]?.s!==l.sub)l.kch='';if(CHAP[l.cch]?.s!==l.sub)l.cch='';
  const f=S.bank;f.sim=KG.al[f.sim]||f.sim;if(f.topic&&!TOP[f.topic]&&!SEC[f.topic]&&!CHAP[f.topic])f.topic='';if(f.dis&&!DIS[f.dis])f.dis='';if(f.sim&&!BY[f.sim]&&!XK[f.sim]&&!IDX.some(r=>r.k===f.sim))f.sim='';
}
const byNew=(a,b)=>EXI[b.e].k-EXI[a.e].k||SI[a.s]-SI[b.s]||a.n-b.n;
const exName=id=>EXI[id]?.label??id;
// 題目列上的考次：很窄的時候改看短名（100-1），讀屏一律唸完整名稱
const exTwo=id=>`<span class="xl">${E(exName(id))}</span><span class="xs" aria-hidden="true">${E(EXI[id]?.short??id)}</span>`;
// 題目所屬的器官系統：由主要、也屬於、次要章節帶出，可以有好幾個
const orgs=r=>[...new Set([r.t,...r.T,...r.U].flatMap(t=>TOP[t]?.o?.split(' ')||[]))];
// 題目與一組單元的關聯：取最高的層級
const lvOf=(r,s)=>{for(const l of ALL)if(r[l].some(x=>s.has(x)))return l;return''};
const uname=u=>DIS[u]?.zh.replace(/（[^）]*）/g,'')??u;   // 簡稱：去掉括號裡的說明
const raw=r=>!r.v&&!r.ed;                                  // 還是舊標記、你也沒改過
const famOf=(u,own)=>own?new Set([u]):FAM[u]??new Set([u]);

/* ───────── 年度範圍 ─────────
   S.yr 為 null 表示全部，否則 [起年, 迄年]；所有統計與清單都只用範圍內的題目 */
function setY(a,b){
  const lo=Y[0],hi=Y.at(-1),c=y=>Math.min(hi,Math.max(lo,y));a=c(+a||lo);b=c(+b||hi);if(a>b)[a,b]=[b,a];S.yr=a===lo&&b===hi?null:[a,b];
  EX=M.exams.filter(e=>e.y>=a&&e.y<=b);const es=new Set(EX.map(e=>e.id));RX=S.yr?IDX.filter(r=>es.has(r.e)):IDX;group();
  if(S.bank.exam&&!es.has(S.bank.exam))S.bank.exam='';if(S.bank.y&&!EX.some(e=>e.y===+S.bank.y))S.bank.y='';
}
/* ───────── 統計範圍 ─────────
   z：{s 只計這一科的考卷、t 只計本科主要章節屬於這裡的題目}；不給就是六科、全部章節。年度由 RX 控制。
   一定先留下範圍內的題目，再算場次、題數、門檻與排序；不可以先用整組算完再只過濾畫面。RK 保留完整分組，這裡只讀不改。
   科目看題目實際出在哪一科的考卷，不看分組代碼、知識點代碼或關聯章節 */
const inSc=z=>{if(!z||!z.s&&!z.t)return null;const f=z.t&&inTopic(z.t);return r=>(!z.s||r.s===z.s)&&(!f||f(r)===1)};
const scK=z=>z?(z.s||'')+'/'+(z.t||''):'';
const scN=z=>!z||!z.s&&!z.t?'六科':z.t?(CHAP[z.t]?'本章':SEC[z.t]?'本節':'本細項'):SN[z.s][1];   // 範圍的名稱，寫在次數旁邊
const exN=L=>new Set(L.map(r=>r.e)).size;                    // 場次：不同的考試年度與梯次，同一場多題、多科都只算一場
// 在範圍內考過兩場以上的分組代碼；「反覆出題」一律用這一份。同主題的綜合題（KG.tp）不算
const repK=(s='')=>cached('rep'+s,()=>{const E={};for(const r of RX){const k=s?r.k:ek(r);if(k&&!KG.tp.has(k)&&(!s||r.s===s))(E[k]??=new Set).add(r.e)}return new Set(Object.keys(E).filter(k=>E[k].size>1))});
// 近五年：以目前年度範圍裡最晚的一年往前數；年度範圍不到五年，或不是到最新一年時，寫出實際的年份
const n5=()=>Math.min(5,EX.at(-1).y-EX[0].y+1),lb5=()=>{const hi=EX.at(-1).y,n=n5();return hi===Y.at(-1)?`近 ${n} 年`:n>1?`${hi-n+1}–${hi} 年`:`${hi} 年`};
function group(){RK={};UK={};for(const r of RX){if(r.k)(RK[r.k]??=[]).push(r);const k=ek(r);if(k)(UK[k]??=[]).push(r)}}
// 原本的分組代碼在六科合計時對應到哪幾條：全部併進同一條共同知識就是那一條；只有部分題目併進去時，剩下的仍是原來的代碼
const uKeys=k=>{const a=[...new Set((RK[k]||[]).map(ek))];return a.length?a:[k]};
const yl=()=>{const[a,b]=S.yr??[Y[0],Y.at(-1)];return a===b?a+' 年':`${a}–${b} 年`};
const yrs=()=>[...new Set(EX.map(e=>e.y))];

/* ───────── 章節名稱 ───────── */
const chapOf=t=>TOP[t]?.c,secOf=t=>TOP[t]?.g??TOP[t]?.c;   // 實診分章、節、項三層；第一章與附錄沒有節
const noNo=s=>s.replace(/^(Ch \d+ |第[一二三四五六七八九十]+[章節] |[一二三四五六七八九十]+、|附錄 [IVX]+ |原書目錄未列：)/,'');
const VAGUE=/^(引言|基本概念|實驗室診斷)$/,GEN=/^(本節總論|基本概念|基本觀念|概念|診斷|分類|判讀|特徵|腫瘤|組織|來源及功能|測定.*|評估項目|應用要點|臟器診斷|特殊試驗|疾病之種類|檢體.*|化學.*|物理學.*|細胞學.*|末梢血液抹片之.*|常規檢查法.*)$/;
const inSec=t=>t.g&&t.gn!==t.name;                         // 有些節不再分項，節本身就是一項
const area=(c,g)=>g&&!VAGUE.test(noNo(g))?noNo(g):noNo(c);   // 節名太籠統時改用章名
// 單獨出現時看得懂的名稱：實診的項補上節名
const tName=k=>{const t=TOP[k],g=SEC[k];return t?(t.s==='lab'?area(t.cn,inSec(t)&&t.gn)+'・'+noNo(t.name):t.name):g?(VAGUE.test(noNo(g.name))?noNo(CHAP[g.c].name)+'・':'')+noNo(g.name):noNo(CHAP[k]?.name??k)};
const topKey=t=>`${SN[t.s][1]}：${t.s==='lab'&&inSec(t)?noNo(t.gn)+'・':''}${t.name}`;
const path=t=>t.s==='lab'?[t.cn,...(inSec(t)?[t.gn]:[]),t.name].join(' › '):`${t.cn}：${t.name}`;   // 在書中的位置
const node=k=>CHAP[k]||SEC[k]||TOP[k];
// 由章到自己的各層；節本身就是一項時只列一次
const chain=k=>{const t=TOP[k],g=SEC[k];return CHAP[k]?[k]:g?[g.c,k]:t?[t.c,...(inSec(t)?[t.g]:[]),k]:[]};

/* ───────── 統計（結果快取，年度範圍或分類改變才重算） ───────── */
const mains=r=>r.T.length?[r.t,...r.T.filter(t=>TOP[t]?.s===r.s)]:[r.t];   // 一題在本科所屬的主要章節（可能不只一個）
const memo=new Map;let memoV=-1;
const cached=(k,f)=>{if(memoV!==ver||memo.size>60){memoV=ver;memo.clear()}const x=(S.yr||'')+'|'+k;if(!memo.has(x))memo.set(x,f());return memo.get(x)};
/* 每個單元的題數。own 是直接標到它的，all 含下層單元（同一題只算一次）；by／ba 是各考次的題數，sub／sa 是六科各自的題數。
   sc：計入的層級；g：只計某一科的考卷（六科各自的題數照樣列出） */
const counts=(sc='P',g='')=>cached('c'+sc+g,()=>{
  const C={};for(const d of DL)C[d.id]={own:0,all:0,by:{},ba:{},sub:{},sa:{}};
  const add=(c,r,ok,n,b,s)=>{c[s][r.s]=(c[s][r.s]||0)+1;if(ok){c[n]++;c[b][r.e]=(c[b][r.e]||0)+1}};
  for(const r of RX){const u=new Set;for(const l of sc)for(const x of r[l])if(DIS[x])u.add(x);if(!u.size)continue;const a=new Set(u);for(const x of u)for(const y of ANC[x])a.add(y);const ok=!g||r.s===g;
    for(const x of u)add(C[x],r,ok,'own','by','sub');for(const x of a)add(C[x],r,ok,'all','ba','sa')}
  return C});
const cn=u=>counts()[u]?.all||0;
/* 章、節、項的題數：以本科考卷的主要章節計，同一題在同一章只算一次；oth 是其他科考卷也屬於這裡的題數 */
const tcount=()=>cached('t',()=>{
  const C={},o=k=>C[k]??={n:0,by:{},oth:0},ks=(ts)=>new Set(ts.flatMap(t=>[t,secOf(t),chapOf(t)]).filter(Boolean));
  for(const r of RX){for(const k of ks(mains(r).filter(t=>TOP[t]))){const c=o(k);c.n++;c.by[r.e]=(c.by[r.e]||0)+1}for(const k of ks(r.T.filter(t=>TOP[t]&&TOP[t].s!==r.s)))o(k).oth++}
  return C});
const tc=k=>tcount()[k]||{n:0,by:{},oth:0};
const evers=()=>cached('ever',()=>new Set(IDX.flatMap(r=>mains(r).flatMap(t=>[t,secOf(t),chapOf(t)]))));   // 從 100 年起考過的章節
const nEx=by=>Object.keys(by).length;
// 每個單元的核心題最常落在哪些章：[[章, 題數]…]；g 只看某一科的考卷
const unitCh=g=>cached('uch'+g,()=>{const C={};for(const r of RX)if(!g||r.s===g){const cs=new Set(mains(r).map(chapOf).filter(Boolean));for(const u of r.P)if(DIS[u]){const o=C[u]??={};for(const c of cs)o[c]=(o[c]||0)+1}}for(const u in C)C[u]=Object.entries(C[u]).sort((a,b)=>b[1]-a[1]);return C});
// 逐年：同一年考兩次就取平均，不同年度才能直接比較
const yearly=by=>yrs().map(y=>{const e=EX.filter(x=>x.y===y),n=e.reduce((s,x)=>s+(by[x.id]||0),0);return{y,n,m:e.length,v:n/e.length,e}});
// 近 w 年與之前的每場平均；差距夠大才算變多或變少
function trend(by,w=5,min=.6,k=1.4){
  const hi=EX.at(-1)?.y,b=EX.filter(e=>e.y>hi-w),a=EX.filter(e=>e.y<=hi-w);if(b.length<3||a.length<3)return null;
  const av=x=>x.reduce((s,e)=>s+(by[e.id]||0),0)/x.length,p=av(a),q=av(b);return{p,q,d:q-p>=min&&q>=p*k?1:p-q>=min&&p>=q*k?-1:0};
}
// 個人作答：{章節或單元: [作答, 答對]}
const ansRows=()=>{const A=[],es=new Set(EX.map(e=>e.id));for(const[p,o]of Object.entries(P.ans))for(const[n,a]of Object.entries(o)){const r=BY[p+'-'+n.padStart(2,'0')];if(r&&a&&es.has(r.e))A.push([r,a])}return A};
function progress(kind){
  const R={};for(const[r,a]of ansRows()){const ks=kind==='u'?new Set(r.P.flatMap(u=>[u,...ANC[u]||[]])):new Set(mains(r).flatMap(t=>[t,secOf(t),chapOf(t)]).concat('s-'+r.s));for(const k of ks){const x=R[k]??=[0,0];x[0]++;if(a.k)x[1]++}}
  return R;
}

/* ───────── 篩選題目 ───────── */
// 校正對照頁點進來的題目清單
function inSet(v){
  if(!CHG)return null;const[k,t,u]=v.split(':'),tp=CHG.tp.find(x=>x.id===t),bt=CHG.bat.find(x=>x.s===t);
  if(k==='out')return{n:`「${tp.zh}」移出核心的題目`,s:new Set(tp.gone)};
  if(k==='bo')return{n:`${SN[t][1]}考卷中移出「${uname(u)}」核心的題目`,s:new Set(bt?.dz.find(x=>x[0]===u)?.[11])};
  if(k==='bb')return{n:`${SN[t][1]}盲式複核不一致的題目`,s:new Set(bt?.blind.rows.map(x=>x[0]))};
  if(k==='case')return{n:'規格指定的五題',s:new Set(CHG.cases)};
  if(k==='blind')return{n:'試行主題盲式複核不一致的題目',s:new Set(CHG.blind.rows.map(x=>x[0]))};
  if(k==='bx')return{n:'加抽題型盲式複核不一致的題目',s:new Set(CHG.extra?.rows.map(x=>x[0]))};
  if(k==='cons')return{n:'一致性檢查第一輪改過的題目',s:new Set([...(CHG.cons?.lv||[]),...(CHG.cons?.ct||[])])};
  if(k==='cons2')return{n:'一致性檢查第二輪改過的題目',s:new Set([...(CHG.cons?.lv2||[]),...(CHG.cons?.ct2||[])])};
  if(k==='cons3')return{n:'一致性檢查第三輪改過出題方向的題目',s:new Set(CHG.cons?.dr?.fd||[])};
  if(k==='cons4')return{n:'移除了一個加列章節的題目',s:new Set(CHG.cons?.tu?.gone||[])};
  if(k==='cons5')return{n:'單元章節複查後加列章節有變的題目',s:new Set(CHG.cons?.mp?.q||[])};
  if(k==='pdone')return{n:'已處理的待確認題目',s:new Set((CHG.pdone?.rows||[]).map(x=>x[0]))};
  if(k==='mine')return{n:'你改過分類的題目',s:new Set(IDX.filter(r=>r.ed).map(r=>r.i))};
  return{n:'待確認的題目',s:new Set([...CHG.pend.map(x=>x[0]),...IDX.filter(r=>r.fl).map(r=>r.i)])};
}
// 章節條件：1＝本科考卷裡主要章節相符，2＝其他科也屬於這裡，3＝次要章節。wide：''只看 1，'1' 全部，'o' 只看 2
function inTopic(v){
  const of=CHAP[v]?chapOf:SEC[v]?secOf:t=>t,s=node(v)?.s;
  return r=>r.s===s&&mains(r).some(t=>of(t)===v)?1:r.T.some(t=>of(t)===v)?2:r.U.some(t=>of(t)===v)?3:0;
}
const hash=(s,x)=>{let h=x*2654435761>>>0;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h};
function filtered(f){
  const xk=f.kw&&exOf(f.kw),kw=f.kw&&!xk?tk(f.kw).T:[],xs=xk&&new Set(xk.ids),tp=f.topic&&inTopic(f.topic),fam=f.dis&&famOf(f.dis,f.own),st=f.set?inSet(f.set)?.s:f.ids?new Set(f.ids.split(' ')):null;
  const L=(st||f.ay?IDX:RX).filter(r=>{
    if(st&&!st.has(r.i)||f.no===r.i||xs&&!xs.has(r.i))return false;
    if(tp){const k=tp(r);if(!k||(f.wide==='o'?k!==2:k>1&&!f.wide))return false}
    if(f.sub&&r.s!==f.sub&&!(tp&&f.wide))return false;if(f.exam&&r.e!==f.exam)return false;if(f.y&&r.yy!==+f.y)return false;
    if(fam){const l=lvOf(r,fam);if(!l||f.lv&&!f.lv.includes(l))return false}if(f.sim&&!(f.sim[0]==='X'?r.ck===f.sim:r.k===f.sim&&(f.sub||f.topic||!r.ck)))return false;if(f.rep){const s=f.sub||f.topic&&node(f.topic)?r.s:'';if(!repK(s).has(s?r.k:ek(r)))return false}
    if(f.ng&&(f.ng==='1')!==!!r.ng)return false;if(f.an&&!r.an.includes(f.an))return false;if(f.og&&!orgs(r).includes(f.og))return false;if(f.fc&&!f.fc.includes(r.f||'?'))return false;
    if(f.cs&&!(f.cs==='1'?r.v:f.cs==='0'?!r.v&&!r.ed:f.cs==='ed'?r.ed:r.fl||r.cf))return false;
    if(f.st){const a=get('ans',r.i),m=get('mk',r.i);if(f.st==='todo'&&a)return false;if(f.st==='wrong'&&!(a&&!a.k))return false;if(f.st==='star'&&!m?.s)return false;if(f.st==='note'&&!m?.t)return false}
    if(f.img){const q=TXT[r.i];if(!q||!(q.g?.length||q.oi))return false}
    if(kw.length){const q=TXT[r.i];if(!q||!hits(qN(q),kw))return false}
    return true});
  return order(L,f);
}
const order=(L,f)=>L.sort(f.sort==='rand'?(a,b)=>hash(a.i,f.seed||1)-hash(b.i,f.seed||1):f.sort==='old'?(a,b)=>EXI[a.e].k-EXI[b.e].k||byNew(a,b):byNew);
// 這組條件要先載入哪些科的題目文字才能篩
const needText=f=>(!f.kw.trim()||exOf(f.kw))&&!f.img?[]:(f.sub&&!f.wide?[f.sub]:SUB.map(s=>s[0])).filter(s=>!textDone[s]);

/* ───────── 反覆出題 ─────────
   已校正的題目依「考點」分組（可跨科），其餘依文字相近自動分組。
   一組內再分：基準題（拿來比對的那一題）、原題重複（題幹、選項、圖都相同）、小改（文字或選項順序略改）、換問法、正反互換；合計就是這一組的題數。
   正反互換只算 data/kg.json 的 fp 逐對確認過的題目，不可以拿正向題和反向題的數量去推算。
   換問法只用在逐題對照過同一句知識的分組（K 開頭，或 kg.json 的 vk）；其餘還沒有逐題確認，只寫「其他題目」 */
function kinds(a){
  const X=new Set,N=new Map,has=new Set(a.map(r=>r.i));for(const r of a){X.add(r.x??r.i);const y=r.y??r.i;(N.get(y)||N.set(y,[]).get(y)).push(r)}
  const used=new Set;let flip=0;
  for(const[y,L]of N)if(!used.has(y)){const z=L.flatMap(r=>KG.fp[r.i]||[]).filter(i=>has.has(i)).map(i=>BY[i].y??i).find(v=>v!==y&&!used.has(v));if(z!=null){used.add(y);used.add(z);flip++}}
  return{same:a.length-X.size,edit:X.size-N.size,ask:N.size-1-flip,flip};
}
// 「共 7 題｜基準題 1、原題重複 1、換問法 5」：零的不寫；只有一題時只寫題數。每一項不拆成兩行
const askN=a=>a[0]?.ck&&a.every(r=>r.ck===a[0].ck)||a[0]?.k&&(a[0].k[0]==='K'||KG.vk.has(a[0].k))?'換問法':'其他題目';
const kindText=a=>{const k=kinds(a);return a.length<2?'':[['base','基準題'],['same','原題重複'],['edit','小改'],['ask',askN(a)],['flip','正反互換']].map(([x,t])=>[t,x==='base'?1:k[x]]).filter(x=>x[1]).map(([t,n],j,L)=>keepw(`${t} ${n}${j<L.length-1?'、':''}`)).join('')};
const kindSum=a=>`${keepw(`共 ${a.length} 題${a.length>1?'｜':''}`)}${kindText(a)}`;
const plain=q=>(q?.q??'').replace(/\s+/g,' ');

/* ───────── 搜尋用的文字比對 ─────────
   比對前先統一寫法（norm）：大小寫、全形半形、連字號、希臘字母、簡體與異體字。只用在比對，畫面上的原文不動；數字、小數點、單位、正負號與受體亞型都保留。
   data/alias.json（由私人工作專案產生，每個名稱都有出處）：f 字的對照（前一字換成後一字）、u 單元的別名、w 一般詞彙的同義說法、no 單元資料裡不能當同義詞的名稱。
   別名只用來找東西，不影響考頻、知識點分組與分類。 */
let AL={f:'',u:{},w:[],no:[]},FM={},FR=null,SYN=null,TKC=new Map,DICT=null,TWD=null;
const alSet=d=>{if(d?.u)AL=d;FM={};for(let i=0;i<AL.f.length;i+=2)FM[AL.f[i]]=AL.f[i+1];FR=AL.f?new RegExp(`[${Object.keys(FM).join('')}]`,'g'):null;SYN=null};
const GRK={α:'alpha',β:'beta',γ:'gamma',δ:'delta',ε:'epsilon',κ:'kappa',λ:'lambda',μ:'mu',µ:'mu',ω:'omega'};
const HYX=/([a-z])-(?=[a-z0-9])|(\d)-(?=[a-z])/g,GDX=/(alpha|beta|gamma|delta|kappa|5ht) (?=\d)/g;   // 字母旁的連字號不算；兩個數字之間的（108-1、2-3）要留著
// 一個字換成比對用的寫法；連字號另外處理
const half=s=>s.toLowerCase().replace(/[\uff01-\uff5e]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[\u2080-\u2089]/g,c=>c.charCodeAt(0)-8320).replace(/[\u2010-\u2015\u2212]/g,'-').replace(/\u2019/g,"'");
const foldC=s=>{s=half(s);if(FR)s=s.replace(FR,c=>FM[c]);return s.replace(/[αβγδεκλμµω]/g,c=>GRK[c])};
const norm=s=>foldC(s).replace(/[\s\u2060]+/g,' ').replace(HYX,'$1$2').replace(GDX,'$1').trim();
// 同 norm，另外記住每個字原本在第幾個，標亮時用
function nmap(s){
  let t='',ix=[];for(let i=0;i<s.length;i++){const c=s[i];if(/[\s\u2060]/.test(c)){if(t&&t.at(-1)!==' '){t+=' ';ix.push(i)}continue}for(const x of foldC(c)){t+=x;ix.push(i)}}
  for(const[re,k]of[[HYX,1],[GDX,0]]){const rm=new Set;t.replace(re,(m,...a)=>{rm.add(a.find(x=>typeof x==='number')+m.length-1);return m});if(rm.size){ix=ix.filter((x,i)=>!rm.has(i));t=[...t].filter((x,i)=>!rm.has(i)).join('')}}
  return{t,ix};
}
const isD=c=>c>47&&c<58,isA=c=>c>96&&c<123;
/* 一個要找的字串。數字的前後不能再接數字（12 不會找到 120、1.2）；三個字母以內的英文只從字首找；w 是整個字都要相同 */
const mkA=(s,w)=>({s,p:isD(s.charCodeAt(0))?1:/^[a-z]{1,3}$/.test(s)||w?2:0,e:isD(s.charCodeAt(s.length-1))?1:w||s.length===1&&isA(s.charCodeAt(0))?2:0,n:s==='agonist'});
function at(t,a,k=0){
  for(let i=t.indexOf(a.s,k);i>=0;i=t.indexOf(a.s,i+1)){
    const b=t.charCodeAt(i-1),j=i+a.s.length,c=t.charCodeAt(j);
    if(a.p===1&&(isD(b)||b===46&&isD(t.charCodeAt(i-2)))||a.p===2&&isA(b)||a.n&&t.startsWith('ant',i-3))continue;   // antagonist 不是 agonist
    if(a.e===1&&(isD(c)||c===46&&isD(t.charCodeAt(j+1)))||a.e===2&&(isA(c)||isD(c)))continue;return i}
  return-1;
}
const hitT=(t,x)=>x.A.some(a=>at(t,a)>=0),hits=(t,T)=>T.every(x=>hitT(t,x));
const qN=q=>q.nt??=norm(q.q+' ¦ '+q.o.join(' ¦ '));
// 單元所有可以互相代表的名稱：中文、英文、縮寫、別名與舊名。學名有好幾個時只是它的一部分，不拿來代表整個單元
const nmOf=s=>norm(String(s).replace(/[（(][^）)]*[）)]?/g,' '));
function synM(){
  if(SYN)return SYN;SYN=new Map;const no=new Set(AL.no.map(norm)),W=new Map;
  for(const d of DL){if(MG[d.id])continue;
    const L=[d.zh,...(d.en||'').split(/[/／]/),...(d.en?.match(/[（(]([A-Za-z][A-Za-z' .-]{3,})[）)]/g)||[]).map(x=>x.slice(1,-1)),...[d.ab,d.n_al,d.n_tw,d.n_old,d.n_tr].flatMap(x=>x||[]),...d.n_sci?.length===1?d.n_sci:[],...AL.u[d.id]||[]];
    d.nm=[...new Set(L.map(nmOf))].filter(x=>x.length>1&&!no.has(x));for(const n of d.nm)SYN.get(n)?.push(d.id)??SYN.set(n,[d.id]);
  }
  for(const g of AL.w){const a=g.map(norm);for(const x of a)W.set(x,a)}SYN.W=W;SYN.Z=(AL.z||[]).flatMap(([a,b])=>{a=norm(a);b=norm(b);return[[a,b],[b,a]]});TKC=new Map;DICT=null;return SYN;
}
/* 一個詞和它的同義說法。同一個縮寫指好幾個單元時（例如 ADV），只用它們共同的名稱，不把不同的病或藥當成同一個 */
function expand(n,w){
  const S=synM(),z=S.Z.filter(([a])=>n!==a&&n.includes(a)).map(([a,b])=>n.replace(a,b)),ids=[...new Set([n,...z].flatMap(x=>S.get(x)||[]))],L=ids.map(i=>DIS[i].nm),g=S.W.get(n),A=[mkA(n,!!g&&/^[a-z]{1,3}$/.test(n))],sp=w&&w!==n&&/[a-z]{2,}-[a-z]{2,}/.test(w)?norm(w.replace(/-/g,' ')):n.replace(/^(alpha|beta)(\d?)([a-z]{4,})$/,'$1$2 $3');
  if(sp!==n)A.push(mkA(sp));
  for(const x of[...L.length?L[0].filter(x=>L.every(y=>y.includes(x))):[],...g||[],...z])if(!A.some(a=>a.s===x)&&!/^[a-z]{1,2}$/.test(x))A.push(mkA(x,/^[a-z]{3,4}$/.test(x)));
  return{t:n,A,ids};
}
// 把搜尋字串切成幾個詞：空白分開的詞都要符合，同一個詞的同義說法擇一；英文和中文相連時分開；幾個英文字合起來剛好是一個名稱時不拆
function tk(q){
  synM();let c=TKC.get(q);if(c)return c;
  const W=foldC(q).replace(/[、;「」『』"]|,(?!\d)/g,' ').split(/[\s\u2060]+/).filter(x=>/[^\-+./:,'()]/.test(x)),o=[];
  for(const w of W){const g=!SYN.has(norm(w))&&w.match(/^(alpha|beta|gamma|delta|kappa)(\d?)-([a-z]{4,})$/);if(g){o.push(g[1]+g[2],g[3]);continue}const P=w.match(/[\u3400-\u9fff]+|[^\u3400-\u9fff]+/g)||[];if(P.length>1&&!SYN.has(norm(w))&&P.every(x=>/[\u3400-\u9fff]/.test(x)||/[a-z].*[a-z]|[a-z]\d|\d[a-z]/.test(x)))o.push(...P);else o.push(w)}
  const T=[];for(let i=0;i<o.length;){let j=Math.min(o.length,i+6),n='';for(;j>i+1;j--){n=norm(o.slice(i,j).join(' '));if(/^[a-z0-9' .]+$/.test(n)&&(SYN.has(n)||/^(alpha|beta|gamma|delta|kappa)\d$/.test(n)))break}
    if(j<=i+1){j=i+1;n=norm(o[i]).replace(/^([a-z])\.$/,'$1.')}if(n&&!T.some(x=>x.t===n)&&T.length<8)T.push(/^[a-z]\.$/.test(n)?{t:n,A:[{s:n[0],p:2,e:0}],ids:[]}:expand(n,o[i]));i=j}
  c={q,n:norm(q),T};if(TKC.size>300)TKC=new Map;TKC.set(q,c);return c;
}
// 名稱或句子裡要標亮的字
function hiAt(s,q){
  const T=typeof q==='string'?q?tk(q).T:[]:q;if(!T?.length)return null;const{t,ix}=nmap(s);let m=null;
  for(const x of T)for(const a of x.A)for(let i=at(t,a);i>=0;i=at(t,a,i+1)){m??=[];for(let k=i;k<i+a.s.length;k++)m[ix[k]]=1}
  return m&&Array.from({length:s.length},(x,i)=>m[i]?1:0);
}
/* 拼字建議：只比對單元、藥名與別名裡的英文字，不碰題目。縮寫、含數字的詞、字典或題目裡本來就有的字都不建議；只列出來讓人點，不自動改字 */
function dist(a,b,mx){
  if(Math.abs(a.length-b.length)>mx)return mx+1;let p2=[],p=Array.from({length:b.length+1},(x,i)=>i);
  for(let i=1;i<=a.length;i++){const c=[i];let lo=i;for(let j=1;j<=b.length;j++){let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c.push(v);if(v<lo)lo=v}if(lo>mx)return mx+1;p2=p;p=c}
  return p[b.length];
}
function spell(T){
  const C=counts();if(!DICT){DICT=new Map;for(const d of DL)if(!MG[d.id])for(const n of d.nm)for(const w of n.match(/[a-z]{5,}/g)||[])DICT.set(w,Math.max(DICT.get(w)||0,C[d.id].all+1))}
  const o=[];for(const x of T){const w=x.t;if(!/^[a-z]{5,}$/.test(w)||DICT.has(w)||x.ids.length)continue;
    if(!TWD){if(!SUB.every(s=>textDone[s[0]]))continue;TWD=new Map;for(const i in TXT)for(const y of new Set(qN(TXT[i]).match(/[a-z]{5,}/g)||[]))TWD.set(y,(TWD.get(y)||0)+1)}if(TWD.get(w)>1)continue;
    const mx=w.length<8?1:2,L=[];for(const[y,n]of DICT){if(y[0]!==w[0]&&y[0]!==w[1])continue;const k=y.startsWith(w)&&y.length-w.length<3?.5:dist(w,y,mx);if(k<=mx)L.push([y,k,n])}
    for(const[y]of L.sort((a,b)=>a[1]-b[1]||b[2]-a[2]).slice(0,4))o.push([w,y])}
  return o.slice(0,5);
}
/* 用年度、科目、題號找題。整串文字都解析得出來才算，多一個字就當成一般搜尋，5-HT3、B12、1 型糖尿病才不會被當成題號。
   年度、梯次、題號存不存在都查題庫資料。回傳 {y 年,t 梯次,s 科目,n 題號,E 考卷代號,S 科目代號,ids 題目,bad 錯誤}；缺年度時是 {hint} */
const XSU=[['path',/獸醫病理學|病理學|病理/],['pharm',/獸醫藥理學|藥理學|藥理/],['lab',/獸醫實驗診斷學|實驗診斷學|實驗診斷|實診/],['med',/獸醫普通疾病學|普通疾病學|普通疾病|普疾/],['inf',/獸醫傳染病學|傳染病學|傳染病|傳染/],['ph',/獸醫公共衛生學|公共衛生學|公共衛生|公衛/]];
let XQC=['',null];
function findEx(q){
  let s=' '+foldC(q).replace(/\s+/g,' ').trim()+' ',sub='',t='',y=0,n=0;if(!/\d/.test(s))return null;
  for(const[k,re]of XSU){const m=s.match(re)||s.match(new RegExp(`[^a-z]${k}(?=[^a-z])`));if(m){sub=k;s=s.replace(m[0],/\d/.test(m[0][0])?m[0][0]+' ':' ');break}}
  let m=s.match(/([^\d.])(\d{2,3}) ?(?:年度?)? ?(?:- ?(\d)(?![\d.])|第? ?([一二三四1-4]) ?(?:梯次|梯|次|場|回))/),yr=0;
  if(m){y=+m[2];t=m[3]||String('一二三四'.indexOf(m[4])+1||m[4])}else if(m=s.match(/([^\d.])(\d{2,3}) ?年度?/)){y=+m[2];yr=1}else if(sub&&(m=s.match(/([^\d.])(1\d\d)(?![\d.%])/)))y=+m[2];
  if(m)s=s.replace(m[0],m[1]+' ');
  if(sub||y){const k=s.match(/([^\d.])第? ?0*(\d{1,3})(?![\d.%]) ?題?/);if(k){n=+k[2];s=s.replace(k[0],k[1]+' ')}}
  if(/[^\s\-第題年國考試卷獸醫科目的,]/.test(s))return null;
  if(!y)return sub&&n?{hint:1,s:sub,n}:null;if(!t&&!yr&&!sub||!sub&&(y<90||y>130))return null;
  const Ey=M.exams.filter(e=>e.y===y),En=t?Ey.filter(e=>String(e.s)===t):Ey,S0=sub?[sub]:SUB.map(x=>x[0]),x={y,t,s:sub,n,E:En.map(e=>e.id),S:S0,ids:[]};
  if(!Ey.length)x.bad='y';else if(!En.length){x.bad='t';x.alt=Ey.map(e=>e.id)}
  else{x.ids=n?x.E.flatMap(e=>S0.map(k=>`${e}-${k}-${String(n).padStart(2,'0')}`)).filter(i=>BY[i]):IDX.filter(r=>x.E.includes(r.e)&&S0.includes(r.s)).map(r=>r.i);if(n&&!x.ids.length)x.bad='n'}
  return x;
}
const exOf=q=>{if(XQC[0]!==q)XQC=[q,M?findEx(q):null];return XQC[1]?.hint?null:XQC[1]};

/* ───────── 找單元 ───────── */
// 輸入的名稱對到單元：全名、縮寫或別名相同優先，其次名稱含有
const findUnit=v=>{const t=v.trim(),q=t.toLowerCase();if(!t)return;return DL.find(x=>x.zh===t)||DL.find(x=>uname(x.id)===t||[...x.ab||[],...x.n_al||[]].some(a=>a.toLowerCase()===q)||x.le===q)||DL.find(x=>x.zh.includes(t)||x.le.includes(q))};
/* ───────── 共用元件 ───────── */
// 單選的分段按鈕；選項可給 [值, 名稱, 手機短名]
const seg=(a,l,o,v,c='')=>`<div class="seg ${c}" role="group" aria-label="${l}">${o.map(([k,t,s])=>`<button data-a="${a}" data-v="${k}" aria-pressed="${String(v)===String(k)}">${s?`<span class="lg">${t}</span><span class="sm">${s}</span>`:t}</button>`).join('')}</div>`;
const opt=(v,n,c)=>`<option value="${E(v)}"${String(v)===String(c)?' selected':''}>${E(n)}</option>`;
/* iPhone 點字級小於 16px 的欄位會把整頁放大。手機上原生選單用 16px 並設成透明，看到的是旁邊同步的文字 */
const selT=o=>((/<option[^>]* selected[^>]*>([^<]*)/.exec(o)||/<option[^>]*>([^<]*)/.exec(o)||[])[1]||'').trim();
const sel=(a,o)=>`<i class="sx"><select ${a}>${o}</select><i class="sv" aria-hidden="true">${selT(o)}</i></i>`;
const selS=t=>{const v=t.nextElementSibling;if(v?.className==='sv')v.textContent=(t.selectedOptions[0]?.text??'').trim()};
const ib=(a,i,l,v='',x='')=>`<button class="ib" data-a="${a}"${v!==''?` data-v="${E(v)}"`:''} aria-label="${l}" title="${l}"${x}>${ic(i)}</button>`;
const mt=(p,c='')=>`<i class="mt ${c}" style="--p:${Math.max(0,Math.min(1,p)).toFixed(3)}"></i>`;
const det=(k,t,b,c='')=>`<details class="fo ${c}" data-o="${k}"${pg.st.fo?.[k]?' open':''}><summary>${t}${ic('down','dn')}</summary><div class="fb">${b}</div></details>`;
const empty=(t,x='')=>`<div class="empty"><p>${t}</p>${S.yr?'<button class="btn" data-a="yr" data-v="all">改看全部年度</button>':''}${x}</div>`;
const wait=t=>`<p class="loading">${t}</p>`;
const how=a=>det('how','怎麼算的',`<ul class="dots">${a.filter(Boolean).map(x=>`<li>${x}</li>`).join('')}</ul>`,'how');
const star=(on,id)=>`<button class="ib star" data-a="ustar" data-v="${id}" aria-pressed="${!!on}" aria-label="${on?'取消收藏':'收藏'}" title="${on?'取消收藏':'收藏'}">${ic('mark')}</button>`;
// 逐年長條圖：看得到年份與題數，點長條看那一年的題目。q：點下去要用的篩選條件
function yearChart(by,q){
  const a=yearly(by),mx=Math.max(1,...a.map(x=>x.v)),pk=a.findIndex(x=>x.v===mx),w=a.length>10;   // 年份多時，手機只標最高與最近一年的數字、每五年一個年份
  return`<div class="yc" style="--n:${a.length}">${a.map((x,i)=>`<button data-a="yq" data-v="${x.y}" data-q="${E(JSON.stringify(q))}"${x.n?'':' disabled'} data-tip="${x.y} 年：${x.n} 題${x.m>1?`（${x.m} 場，平均 ${avg1(x.n,x.m)}）`:''}" aria-label="${x.y} 年 ${x.n} 題"><b${w&&i!==pk&&i!==a.length-1?' class="mn1"':''}>${x.v?+x.v.toFixed(1):''}</b><i style="--p:${(x.v/mx).toFixed(3)}"></i><small${w&&x.y%5?' class="mn1"':''}>${x.y}</small></button>`).join('')}</div>${a.some(x=>x.m>1)?'<p class="note">109 年以前一年考兩次，長條是兩次的平均。</p>':''}`;
}

/* ───────── 年度與閱讀設定 ───────── */
const YQ=[[3,'近 3 年'],[5,'近 5 年'],[10,'近 10 年'],['all','全部']];
const yrIs=k=>k==='all'?!S.yr:!!S.yr&&S.yr[1]===Y.at(-1)&&S.yr[0]===Y.at(-1)-k+1;
const yrBtn=()=>`<button class="cbtn yb${S.yr?' on':''}" data-a="yrs" aria-haspopup="dialog" aria-label="考試年度：${yl()}">${ic('cal')}<span>${yl()}</span>${ic('down','dn')}</button>`;
function yrPop(){
  const[a,b]=S.yr??[Y[0],Y.at(-1)],o=c=>[...Y].reverse().map(y=>opt(y,y+' 年',c)).join('');
  return`<div class="seg w">${YQ.map(([k,t])=>`<button data-a="yr" data-v="${k}" aria-pressed="${yrIs(k)}">${t}</button>`).join('')}</div>
  <div class="yrow"><label>從${sel('data-y="0"',o(a))}</label><label>到${sel('data-y="1"',o(b))}</label></div><p class="note">每一頁的題數與題目都只計這個範圍。</p>`;
}
// 外觀預設淺色，不跟裝置的深色設定走。選深色時 vet:dark 存 1（只在這台裝置），index.html 開頭會先套用
let dark=store.get('dark',0)===1;const thmT=()=>dark?'改用淺色':'改用深色',thmI=()=>ic(dark?'sun':'moon');
function look(){const d=document.documentElement;d.dataset.fs=S.fs;d.dataset.dn=S.dn;d.dataset.theme=dark?'dark':'light';const b=$('.thm');if(b)b.innerHTML=`${thmI()}<span>${thmT()}</span>`}
// 閱讀設定：題目只看題幹（練習時不提供）、字級與間距。答案由清單上方與每一題的按鈕控制，這裡不重複放
const aaPop=()=>mxIn()?mxAa():`${pg.run?'':`<div class="set"><span>題目</span>${seg('mode','題目',[['fast','完整題目'],['stem','只看題幹']],S.mode,'w')}</div>`}<div class="set"><span>題目字級</span>${seg('fs','題目字級',[[0,'小'],[1,'標準'],[2,'大'],[3,'特大']],S.fs,'w')}</div>
  <div class="set"><span>題目間距</span>${seg('dn','題目間距',[[0,'緊'],[1,'標準'],[2,'寬']],S.dn,'w')}</div>
  <p class="note">只影響這台裝置。</p>
  <div class="keys"><p><b>鍵盤</b></p><dl><dt><kbd>/</kbd></dt><dd>搜尋</dd><dt><kbd>J</kbd> <kbd>K</kbd></dt><dd>下一題、上一題</dd><dt><kbd>1</kbd>–<kbd>4</kbd></dt><dd>作答目前這一題</dd><dt><kbd>V</kbd></dt><dd>顯示或隱藏全部答案</dd><dt><kbd>M</kbd></dt><dd>切換完整題目與只看題幹</dd><dt><kbd>S</kbd></dt><dd>收藏目前這一題</dd></dl></div>`;

/* ───────── 彈出面板：桌機貼著按鈕，手機從下方滑出 ───────── */
let popA=null,popK='';
function openPop(a,k,label,html,cls=''){
  if(popK===k&&(popA===a||k==='note')){closePop();return}closePop();popA=a;popK=k;const p=$('#pop');
  p.className='pop '+cls;p.innerHTML=`<div class="ptop"><b>${label}</b>${ib('shut','x','關閉')}</div><div class="pbd">${html}</div>`;p.setAttribute('aria-label',label);p.hidden=false;$('#shade').hidden=!phone.matches;a?.setAttribute('aria-expanded','true');placePop();
  (k==='note'&&!phone.matches?p.querySelector('textarea'):p.querySelector('[aria-pressed=true],.mi,.tocl [aria-current]')||p.querySelector('.tocl button')||p).focus?.({preventScroll:true});
}
function placePop(){
  const p=$('#pop');p.style.left=p.style.top='';if(p.hidden||phone.matches||popK==='note'||!popA?.isConnected)return;   // 筆記面板固定在右下角，邊讀邊寫
  const r=popA.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight,up=r.bottom+h+12>innerHeight&&r.top-h-12>0;
  p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w>8&&r.left+w>innerWidth-8?r.right-w:r.left))+'px';p.style.top=(up?r.top-h-6:Math.max(8,Math.min(innerHeight-h-8,r.bottom+6)))+'px';
}
const popBody=h=>{const b=$('#pop .pbd');if(!b)return;const a=document.activeElement,k=b.contains(a)&&keyOf(a);b.innerHTML=h;if(k)$(k,b)?.focus({preventScroll:true});placePop()};
function closePop(focus){const p=$('#pop');if(p.hidden)return;if(popK==='toc'&&history.state?.toc)try{history.back()}catch{}p.hidden=true;p.innerHTML='';$('#shade').hidden=true;popA?.setAttribute('aria-expanded','false');if(focus&&popA?.isConnected)popA.focus({preventScroll:true});popA=null;popK=''}
let toT;function toast(t,ms=2200){const e=$('#toast');e.textContent=t;e.hidden=false;clearTimeout(toT);toT=setTimeout(()=>{e.hidden=true},ms)}
const sheetBtn=(k,t,n)=>`<button class="cbtn${n?' on':''}" data-a="flt" data-v="${k}" aria-haspopup="dialog">${ic('adj')}<span>${t}</span>${n?`<b class="cnt">${n}</b>`:''}</button>`;

/* ───────── 單元清單共用的列 ───────── */
const kindOf=d=>E(M.kinds?.[d.ty||'dis']??'疾病');
// 單元名稱旁的英文：英文名和顯示的名稱一樣時（多數藥物）不重複列；g 是「不分動物」時也不顯示動物別
const zhP=d=>[d.zh,...d.zh.split(/[（），、]/)].filter(Boolean);   // 標題和括號裡並列的名稱：Warfarin（殺鼠靈）、永存性動脈導管（開放性動脈導管，PDA）
const noDup=(d,v)=>{const h=new Set([...zhP(d),d.en||''].map(x=>x.trim().toLowerCase())),s=new Set;return(v||[]).filter(x=>{const k=String(x).trim().toLowerCase();return k&&!h.has(k)&&!s.has(k)&&s.add(k)})};   // 名稱清單去掉頁首已有的名稱與重複的
const sameEn=d=>!!d.en&&zhP(d).some(x=>x.trim().toLowerCase()===d.en.trim().toLowerCase()),spOf=d=>d.g&&d.g!=='不分動物'?d.g:'';
const enShort=d=>{const e=sameEn(d)?'':(d.en||'').split(/[,，;；(（]/)[0].trim(),a=(d.ab||[])[0];return a&&!(e||d.zh).toLowerCase().includes(a.toLowerCase())?(e?e+'，':'')+a:e};
// 搜尋標記：q 是搜尋字串或 tk() 切好的詞，每個詞（含同義詞）分別標亮。mk 用在句子；mkT 用在名稱，先照 cmpTx 切好詞，再標出符合的字
const mk=(s,q)=>{const m=hiAt(s,q);if(!m)return E(s);let o='',i=0;while(i<s.length){let j=i+1;while(j<s.length&&m[j]===m[i])j++;o+=m[i]?`<mark>${E(s.slice(i,j))}</mark>`:E(s.slice(i,j));i=j}return o};
const mkT=(s,q)=>{const m=hiAt(s,q);let n=0;return!m?cmpTx(s):cmpTx(s).replace(/<[^>]+>|[^<]+/g,t=>{if(t[0]==='<')return t;let o='',on=0;for(const c of t.match(/&#?\w+;|[^]/g)){const k=m[n++]?1:0;if(k!==on){o+=k?'<mark>':'</mark>';on=k}o+=c}return on?o+'</mark>':o})};
const link=(u,t='')=>`<a href="#disease-${u}">${cmpTx(uname(u))}</a>${t}`;
/* ───────── 題目元件 ─────────
   一題只有一種標記，完整題目、只看題幹、練習靠清單容器的 class 切換，不必重畫整份清單。
   容器：m-fast 完整題目、m-stem 只看題幹、m-prac 練習作答。
   題目：x 展開選項（只看題幹時）、dn 答案顯示中、hd 作答過但答案先收起來。
   答案看不看得到只由 shown(i) 決定：這一題自己按過的（op(i).sa）優先，其次是這次作答過，最後才是整份清單的開關（ansOn）。
   正解的顏色、勾叉、更正說明、前題答案都跟著 dn；標頭的兩顆按鈕與選項下方那一塊（footHTML）跟著 shown，由 footUp 一起更新。 */
const isOk=(q,c)=>!!q&&(q.a==='*'||q.a.includes(c));
const prevs=q=>{const a=[];for(let p=q.p;p&&TXT[p];p=TXT[p].p)a.unshift(TXT[p]);return a};   // 承上題、題組：往前追到第一題
const ansText=q=>q.a==='*'?'一律給分':q.a.split('').map(c=>c+' '+q.o[LET.indexOf(c)]).join(' 或 ');
const im=(x,alt)=>{const s=IMG[x];return`<button class="im" data-a="zoom" aria-label="放大${alt}"${s?` style="--w:${s[0]};--h:${s[1]}"`:''}><img src="${E(x)}" alt="${alt}" loading="${s?'lazy':'eager'}"></button>`};
const oim=(x,L)=>{const s=IMG[x];return`<img src="${E(x)}" alt="選項 ${L} 附圖" loading="${s?'lazy':'eager'}"${s?` style="aspect-ratio:${s[0]}/${s[1]}"`:''}>`};
const pics=g=>g?.length?`<div class="ims">${g.map(x=>im(x,'題目附圖')).join('')}</div>`:'';
const emW=s=>{let w=0;for(const c of s)w+=/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(c)?1:/[A-Z0-9%]/.test(c)?.66:.53;return w};
const op=i=>pg.op[i]??={};
const isNg=r=>!!r.ng;
/* 題目難易度：data/diff.json 的 d 是「考次-科目-」對到［簡單, 適中, 困難］的題號，以空白隔開。開啟時讀一次放進 DF，之後用完整題號查；查不到就不顯示，不推估 */
const DFN=['簡單','適中','困難'],DFT=['簡<i>單</i>','<i>適</i>中','<i>困</i>難'],DF=new Map;let dfAt='';
const dfSet=o=>{if(!o)return;dfAt=o.date;for(const p in o.d)o.d[p].forEach((t,k)=>{if(t)for(const n of t.split(' '))DF.set(p+n,k)})};
const dfTag=i=>{const k=DF.get(i);return k===undefined?'':`<span class="nt df d${k+1}" role="img" aria-label="難易度：${DFN[k]}">${DFT[k]}</span>`};
function stemHTML(r,q){const n=negAt(r,q.q);return(n?E(q.q.slice(0,n[0]))+'<em class="ng">'+E(q.q.slice(n[0],n[0]+n[1]))+'</em>'+E(q.q.slice(n[0]+n[1])):E(q.q)).replace(/^([^\n]*)\n([^\n]{2,8}：)$/,'$1$2')}
const sg=i=>{const a=get('ans',i),m=get('mk',i);return(a?a.c+(a.t||'')+(a.m||''):'')+'|'+(m?.s?1:0)+(m?.t?1:0)+(get('ex',i)?1:0)};
const LT={S:'次要',D:'鑑別',C:'病例背景',O:'只在選項',M:'舊標記'};
/* 檢討已交卷的模考時，清單帶著那一場的資料（cur.o.mx，見 mxView）：選了什麼看那一場的，不看也不改 live、seen 與作答紀錄 */
const mxIs=i=>!!cur.o.mx&&i in cur.o.mx.pk,lv0=i=>mxIs(i)?cur.o.mx.pk[i]:live[i];
const shown=i=>!!(pg.op[i]?.sa??(mxIs(i)?ansOn():live[i]||ansOn()));
const SEENT='已看答案，不計分';
const hasKx=r=>!!r.kv&&r.kv!=='n';   // 有沒有教材解析：看題目資料有沒有查證狀態，不寫死科目
// 寬的時候是文字、窄的時候是眼睛，兩種都放在按鈕裡，由 app.css 依題目區寬度決定看到哪一種。換狀態一律用 ansSet()，不可以對整顆按鈕寫 textContent，圖示會不見
const ansW=on=>on?'隱藏答案':'顯示答案';
const ansBtn=(a,on,x='')=>`<button class="kxqa kxey" data-a="${a}"${x} aria-pressed="${!!on}" aria-label="${ansW(on)}"><span>${ansW(on)}</span>${ic('ey','e1')}${ic('eyeo','e0')}</button>`;
const ansSet=(b,on)=>{b.setAttribute('aria-pressed',!!on);b.setAttribute('aria-label',ansW(on));b.firstElementChild.textContent=ansW(on)};
// 標頭右側的「顯示答案」「解析」：文字長度固定，切換時只換狀態，不會推動旁邊的按鈕
const kbBtn=on=>`<button class="kxqa kbb" data-a="kb" aria-expanded="${!!on}">解析${ic('down','dn')}</button>`;
/* 選項下方：看過答案的提示、重作與次要入口排在同一列，下面接熟悉度或答錯的摘要。沒有東西要顯示時是空的，不佔高度；
   只有次要入口時加上 ax，寬的時候整列不出現（那時在標頭）。練習作答還沒看答案時不放同考點 */
function footHTML(r){
  const i=r.i,on=shown(i),mx=mxIs(i),lv=lv0(i),sn=!mx&&seen[i],pk1=sn&&!(on&&ansOn()),re=!mx&&(live[i]||pk1),la=get('ans',i);   // 整份顯示答案時，不在每一題都加提示與重作
  const ex=on&&(lv||mx)&&(sample||get('ex',i)),b=sideBtns(r,!ex),c=pg.run&&!on?b.replace(/<button class="rp"[^]*?<\/button>/,''):b;
  const a=(sn&&re?`<span class="qsn">${SEENT}</span>`:'')+(re?'<button class="lk" data-a="redo">重作</button>':'')+(on&&(lv||mx)?'<button class="lk" data-a="pan" data-v="tg">考點與分類</button>'+(ex?'<button class="lk" data-a="pan" data-v="ex">Claude 解析</button>':''):'');
  return`<div class="qz">${a||c?`<p class="qa${a?'':' ax'}">${a}${c?`<span class="qc2">${c}</span>`:''}</p>`:''}${on&&lv&&!sn?(!mx||la?.t===cur.o.mx.te?rateRow(i,la):'')+wrongBox(r):''}</div>`;
}
// 次要入口：同考點、筆記、Claude 解析。寬的時候在標頭（.qc），窄的時候在選項下方（.qc2），看到哪一份由 app.css 依題目區寬度決定。沒有內容就是空的
const simBtn=(r,c=cur.o)=>{const n=!c.inl&&(!c.sim||c.sim!==r.k&&c.sim!==r.ck)?simN(r):0,t=simT(r);return n>1?`<button class="rp" data-a="sim" data-v="${E(ek(r))}" title="看${t}的全部題目，包含這一題" aria-label="${t} ${n} 題，包含這一題，看全部">${t} ${n} 題<small>（含本題）</small></button>`:''};
const sideBtns=(r,ex=1)=>{const i=r.i,o=pg.op[i]||{};return simBtn(r)+(get('mk',i)?.t?ib('pan','note','看筆記','note',` aria-expanded="${!!o.note}"`):'')+(ex&&get('ex',i)?ib('pan','bulb','看 Claude 解析','ex',` aria-expanded="${!!o.ex}"`):'')};
// 同一個考點在目前年度範圍內的題數（六科合計），包含這一題；和點下去打開的清單是同一份（UK），依題號去重
const simN=r=>new Set((UK[ek(r)]||[]).map(y=>y.i)).size,simT=r=>KG.tp.has(ek(r))?'同主題':'同考點';   // 綜合題只是同主題，不能說是同考點
// 作答紀錄的 x 是模考留下的說明（見 mxLearn）
const XN={u:'答對，但標了不確定',e:'延長作答才答對',c:'限時內答對，延長後改錯',f:'限時內答錯，延長後改對'};
const lastT=a=>(a.k?'上次答對':'上次答錯')+(a.x?`（模考：${XN[a.x]}）`:'');
function card(r,k){
  const i=r.i,q=TXT[i];if(!q)return'';
  const pk=lv0(i),mx=mxIs(i),on=shown(i),m=get('mk',i),x=get('ex',i),last=get('ans',i),o=pg.op[i]||{},c=cur.o,pv=prevs(q),here=c.fam?lvOf(r,c.fam):'';
  const qc=sideBtns(r);
  const w=q.oi?99:Math.max(...q.o.map(emW)),before=k>0&&cur.L[k-1]?.i===q.p;
  const os=q.o.map((t,j)=>{const L=LET[j],good=isOk(q,L)&&(q.a!=='*'||pk===L),bad=pk===L&&!good,g=q.oi?.[j];return`${g?'<div class="oi">':''}<button class="o${good?' ok':''}${bad?' no':''}${pk===L?' me':''}" data-a="pick" data-v="${L}"><b>${L}</b><span>${E(t)}${g?oim(g,L):''}</span>${good?`<em class="tk">${ic('check')}<span class="vh">${pk===L?'答對':'正確答案'}</span></em>`:bad?`<em class="tk">${ic('x')}<span class="vh">你選的，答錯</span></em>`:''}</button>${g?`<button class="ib zi" data-a="zoom" aria-label="放大選項 ${L} 附圖" title="放大">${ic('zin')}</button></div>`:''}`}).join('');
  return`<article class="q${o.x?' x':''}${on?' dn':''}${pk&&!on?' hd':''}" id="q-${i}" data-i="${i}" data-g="${sg(i)}"><div class="qh"><div class="qhl"><span class="qid"><span class="qm">${exTwo(r.e)}<b>${SN[r.s][1]}</b>第 ${r.n} 題</span>${isNg(r)?'<span class="nt">反向<i>題</i></span>':''}${dfTag(i)}</span>${c.hit?`<span class="lt${here==='P'?' kxhp':''}">${HIT[hitOf(here)]}</span>`:here&&here!=='P'?`<span class="lt" title="${LW[here]}">${LT[here]}</span>`:''}${mx?c.mx.tag(i):last&&!o.re?`<span class="la ${last.k?'k':'w'}" title="${lastT(last)}">${ic(last.k?'check':'x')}<span class="vh">${lastT(last)}</span></span>`:''}${qc?`<span class="qc">${qc}</span>`:''}</div><span class="qb">${ansBtn('ans1',on)}${hasKx(r)?kbBtn(o.kb):''}<button class="ib star" data-a="star" aria-pressed="${!!m?.s}" aria-label="${m?.s?'取消收藏這一題':'收藏這一題'}" title="${m?.s?'取消收藏':'收藏'}">${ic('mark')}</button>${ib('qmenu','more','更多操作','',' aria-haspopup="dialog"')}</span><button class="xp" data-a="xq" aria-expanded="${!!o.x}" aria-label="展開或收合選項">${ic('down')}</button></div>
  ${pv.length?`<details class="pv" data-p0="${before?0:1}"${o.pv??!before?' open':''}><summary>前題（第 ${pv.map(y=>num(y.i)).join('、')} 題）</summary>${pv.map(y=>`<p>${E(y.q)}<span class="rv">　答案：${E(ansText(y))}</span></p>${pics(y.g)}`).join('')}</details>`:''}
  <div class="qs">${stemHTML(r,q)}</div>${pics(q.g)}
  <div class="qx"><div class="qo${q.oi?' pic':w>13?' one':''}"${q.oi||w>13?'':` style="--w:${(w+3).toFixed(1)}em"`}>${os}</div>${q.x||q.a==='*'?`<p class="qn rv">${E(q.x||'官方公告一律給分。')}</p>`:''}${XNT[i]?`<p class="qn rv"><b>查證說明：</b>${E(XNT[i])}</p>`:''}${mx?c.mx.line(i):''}${footHTML(r)}</div>
  ${panels(r,q,o,m,x)}</article>`;
}
/* 題目下方的面板，要用到才出現 */
const box=(t,b,k)=>`<section class="pn" data-k="${k}"><header><h4>${t}</h4>${ib('pan','x','收起',k)}</header>${b}</section>`;
const chipU=(u,c='',pre='')=>`<a class="chip ${c}" href="#disease-${u}">${pre?`<small>${pre}</small>`:''}<span>${cmpTx(uname(u))}</span></a>`;
function relChips(r,full){
  const l=(k,c,pre)=>r[k].map(u=>chipU(u,c,pre)).join('');
  return l('P','dis','')+l('S','','次要')+l('D','','鑑別')+l('C','','背景')+(r.O.length+r.M.length?full?l('O','','僅選項')+l('M','','提及'):`<button class="chip" data-a="pan" data-v="op">只在選項出現的 ${r.O.length+r.M.length} 個</button>`:'');
}
const tChip=(t,pre='')=>TOP[t]?`<a class="chip" href="#ch-${t}">${pre?`<small>${pre}</small>`:''}<span>${cmpTx((pre&&TOP[t].s!=='lab'?SN[TOP[t].s][1]+' ':'')+path(TOP[t]))}</span></a>`:'';
const status=r=>r.ed?'分類是你改過的':!r.v?'分類是舊的關鍵字標記，待校正':r.cf?`分類信心：${r.cf}`:'';   // 六科都逐題校正過，不必每一題再說一次；只留看了有用的狀態
function panels(r,q,o,m,x){
  const i=r.i,h=[];
  if(o.note)h.push(box('筆記',`<textarea data-n="${i}" aria-label="這一題的筆記" placeholder="寫下重點或容易混淆的地方，會自動儲存">${E(m?.t||'')}</textarea>`,'note'));
  // 考點與分類：考點、主要與次要章節、分類修改。還沒作答也直接開。
  // 有教材解析的題目，相關單元列在解析裡的「相關考點、疾病與藥物」，這裡不重複；其他科沒有那一塊，單元仍列在這裡
  if(o.tg){const was=cur.o.set&&r.v&&OLD&&(OLD[i]||[[],[]]),st=[status(r),r.fl?`待確認：${E(r.fl)}`:''].filter(Boolean).join('；');
    h.push(box('考點與分類',`${r.p?`<p class="kp"><b>${nmTi(pNm(r))}</b>${r.f?`<span>${FN[r.f]}</span>`:''}</p>`:''}${r.kv?'':`<div class="chips">${relChips(r,o.op)}</div>`}<div class="chips">${tChip(r.t)}${r.T.map(t=>tChip(t,'也屬於')).join('')}${r.U.map(t=>tChip(t,'次要章節')).join('')}</div>${was?`<p class="note">校正前：主角 ${was[0].map(uname).map(E).join('、')||'無'}；提及 ${was[1].map(uname).map(E).join('、')||'無'}</p>`:''}<p class="note">${st?st+'。':''}<button class="lk" data-a="pan" data-v="ed">${o.ed?'收起分類說明':'分類說明與修改'}</button></p>${o.ed?editor(r):''}`,'tg'))}
  if(o.kb&&r.kv)h.push(kbPanel(r,q,o));   // 還沒作答也直接開，不再多問一次
  if(o.ex)h.push(box('Claude 解析',`<div class="txt" id="ex-${i}">${E(x||o.txt||'')}</div><p class="note">由 Claude 產生，未經查證，請核對課本。</p>`,'ex'));
  return h.join('');
}
function qMenu(i){
  const r=BY[i],m=get('mk',i),x=get('ex',i),n=mates(r,cur.o.z).length,it=(a,v,c,t,s='')=>`<button class="mi" data-a="${a}" data-v="${v}" data-i="${i}">${ic(c)}<span>${t}${s?`<small>${s}</small>`:''}</span></button>`;
  return it('pan','note','pen',m?.t?'看筆記':'寫筆記')+it('pan','tg','tag','考點與分類')+(n?it('same','','rep',`練習其餘 ${n} 題`,`${simT(r)}，${inSc(cur.o.z)?`只計${scN(cur.o.z)}，`:''}不含本題`):'')+(sample||x?it('pan','ex','bulb',x?'看 Claude 解析':'請 Claude 解析',x?'':'會用到你的 Claude 用量'):'')+(!mxIs(i)&&(live[i]||seen[i])?it('redo','','redo','重作這一題'):'');
}

/* ───────── 教材查證 ─────────
   已經對照課本的科目（KBS，由題目列上有沒有查證狀態決定，目前是病理、藥理）。資料分三份，用到才載入，網站本身不呼叫任何 AI：
   KB[科]　書目與章節頁碼、每題的查證狀態與引用頁、具體知識點、各主題的重點與比較表（data/kb-<科>.json）
   KX[題號]　逐題解析：這題考什麼、逐選項說明、教材依據（data/kx/<科>-<章>.json）
   RXD[單元]　藥物條目（data/drugs.json）
   題目列上的 kv 是查證狀態、kp 是具體知識點、nt 是反向題的類型、fa 表示官方答案經逐項判讀確實是錯誤敘述，不必載入上面的檔案就能用。
   教材頁碼只表示那一頁的內容支持答案，不表示題目出自那本書；畫面上的說明都照這個意思寫。 */
let KBS=[];const hasKB=s=>KBS.includes(s);
const KST={p:['教材頁碼已查證','a'],r:['部分支持','b'],c:['僅確認章節','b'],x:['外部資料','c'],v:['說法有出入','d'],e:['考題歸納','e'],n:['尚未查證','e']};
const KSW={p:'至少有一頁教材內容直接支持官方答案，頁碼經程式比對過',r:'教材只支持一部分，其餘依一般知識或外部資料',c:'確定教材這一節在談這個主題，但沒有找到直接對應的句子',x:'教材沒有涵蓋，依外部專業資料查證',v:'教材、現行資料或官方答案之間說法不一致，出入的地方寫在提醒裡',e:'只從題目與一般知識歸納，沒有找到出處',n:'還沒有查證'};
const VT={T:['成立','t'],F:['不成立','f'],R:['程度比較','r'],'?':['無法判斷','u']},VS={g:'未找到出處',u:'不確定'};   // 逐選項只標出沒有出處或不確定的判斷；有教材或外部來源的列在下面的依據裡
const KFN={機:'機轉與特性',治:'適應症與用法',副:'不良反應與禁忌',動:'藥物動力學',種:'動物種別差異',交:'交互作用',類:'分類與比較',概:'名詞與概念',法:'法規',毒:'中毒與解毒',他:'其他'};
const kfn=(kb,f)=>(kb?.fn||KFN)[f]||'';
const HIT={P:'核心考查',S:'次要相關',D:'鑑別或比較',x:'單純文字命中'},hitOf=l=>HIT[l]?l:'x';
const KB={},KX={},kbP={},kxP={};let RXD=null,rxP=null;
const loadKB=s=>kbP[s]??=load('kb-'+s).then(d=>{kbPrep(d);zhAdd(d);KB[s]=d;return d},e=>{delete kbP[s];throw e});
const kxOf=i=>{const r=BY[i];return r.s+'-'+(r.b||r).t.split('-')[1]};
const loadKX=i=>{const k=kxOf(i);return kxP[k]??=load('kx/'+k).then(d=>{Object.assign(KX,d)},e=>{delete kxP[k];throw e})};
const loadRx=()=>rxP??=load('drugs').then(d=>RXD=d,e=>{rxP=null;throw e});
const kbOr=(s,f)=>{if(KB[s])return true;loadKB(s).then(f,()=>toast('教材資料載入失敗，請檢查網路後再試'));return false};   // 還沒載入就先載，載完呼叫 f
const again=b=>()=>{if(pg.b===b&&!busyEdit())render(true)};
// 連續的頁碼寫成範圍
const rng=a=>{const o=[];for(const n of[...new Set(a)].sort((x,y)=>x-y)){const l=o.at(-1);if(l&&l[1]===n-1)l[1]=n;else o.push([n,n])}return o.map(([x,y])=>x===y?x:x+'–'+y).join('、')};
const bkPP=(b,p)=>{for(const[a,z,n]of b.pp)if(p>=a&&p<=z)return n+p-a;return b.px?.[p]??null};
// 畫面上只顯示印刷頁碼（books[].pg 為 dual 的筆記類教材例外，見下面的 dualPP）；PDF 頁只是資料裡的內部索引。對不到印刷頁碼時顯示章，不拿 PDF 頁碼充數。
// 例外是筆記類教材（資料裡 pg 是 dual，例如《流汗實診》）：原始頁碼不連續、插進去的補充頁沒有頁碼，所以同時寫出頁面上的原始頁碼與檔案頁序，
// 沒有原始頁碼的頁只寫檔案頁序。原始頁碼和檔案頁序都連續才併成範圍；不替沒有頁碼的頁推算頁碼，原始頁碼重複的頁各自保留檔案頁序。
// 會把檔案頁序顯示出來的程式只有標了 dualpg 的這幾行（發布前檢查會核對）。\u2060 是不換行的接合符號，讓「p.83（PDF 107）」不被拆開
const dualPP=(b,ps)=>{const R=[];for(const p of[...new Set(ps)].sort((x,y)=>x-y)){const n=bkPP(b,p),l=R.at(-1);if(l&&l.z===p-1&&(n==null?l.n==null:typeof n==='number'&&typeof l.n==='number'&&l.n+(p-l.a)===n))l.z=p;else R.push({a:p,z:p,n})}
  const rg=(x,y)=>x===y?x:`${x}–\u2060${y}`;return R.map(r=>{const f=`PDF\u00a0${rg(r.a,r.z)}`;/*dualpg*/return r.n==null?f:`${r.z>r.a?'pp.':'p.'}${typeof r.n==='number'?rg(r.n,r.n+r.z-r.a):r.n}\u2060（${f}）`}).join('、')};
const dualEx=['p.83\u2060（PDF\u00a0107）','PDF\u00a0108'];/*dualpg：資料來源頁說明用的示範寫法*/
const ppText=(b,ps)=>{if(b.pg==='dual')return dualPP(b,ps);const a=[...new Set(ps.map(p=>bkPP(b,p)).filter(x=>x!=null))],m=a.filter(x=>typeof x==='number'),e=a.filter(x=>typeof x!=='number');return a.length?(a.length>1?'pp.\u00a0':'p.\u00a0')+[...m.length?[rng(m)]:[],...e].join('、'):''};
const bkCh=(b,p)=>b.ch.find(c=>p>=c.a&&p<=c.b);
// 不叫「第 N 章」的章（導論、附錄）在資料裡有 l
const chNo=c=>c.l||`第 ${c.n} 章`,chTitle=c=>c.l?c.z||c.t:`第 ${c.n} 章 ${c.z||c.t}`;
// 頁碼按鈕用的短書名；完整書名與版次在詳細教材依據和資料來源頁
const BSN={zach7en:'原文7版',hung1zh:'家畜上',hung2zh:'家畜下',leezh:'李崇道',hsu1en:'英文手冊1版',hsu2zh:'藥理手冊',riv10en:'VPT 10版'},pgShort=(b,t)=>`${BSN[b.id]||E(b.s)} ${t.replace(/(^|、)(pp?\.)\u00a0/g,'$1$2')}`;
const pgText=(b,ps)=>ppText(b,ps)||(c=>c?chNo(c):'附錄')(bkCh(b,ps[0]));
const chPages=(b,c)=>{if(b.pg==='dual')return`PDF\u00a0${c.a}–\u2060${c.b}`;/*dualpg*/const x=bkPP(b,c.a),y=bkPP(b,c.b);return x!=null&&y!=null?`pp.\u00a0${x}–${y}`:''};
/* 每本書各自的對照表：cq 章→題、sq 章.節→題、pq 頁→題、lq 只能依主題歸章（還沒有頁碼）的題。
   一題在一本書裡只歸一章：有頁碼就看最直接的那筆引用落在哪一章，沒有就依主題對應的章。
   依主題歸章只用在藥理（每一題都查過主教材，沒有頁碼的題也要能從目錄找到）；病理有四本書，沒有引用到的書就不列這一題。
   same 是「網站的章 → 這本書的哪幾章」，一章可以對到好幾章。 */
function kbPrep(d){
  d.books.forEach((b,bi)=>{b.i=bi;b.cq={};b.sq={};b.pq={};b.lq={};b.u=(d.sub==='pharm'?'':d.sub+':')+bi;b.byN=Object.fromEntries(b.ch.map(c=>[c.n,c]));b.same={};for(const c of b.ch)for(const m of[].concat(c.same||[]))(b.same[m]??=[]).push(c.n)});
  for(const[i,v]of Object.entries(d.q)){
    const r=BY[i];if(!r)continue;
    d.books.forEach((b,bi)=>{
      let first=-1;v[2].forEach((x,k)=>{if(x[0]!==bi)return;if(first<0)first=k;for(const p of x.slice(1))(b.pq[p]??=[]).push(i)});
      let c=first>=0?bkCh(b,v[2][first][1]):null;const loose=!c;if(!c&&d.sub==='pharm')c=b.byN[b.same[+(r.b||r).t.split('-')[1]]?.[0]];if(!c)return;
      (b.cq[c.n]??=[]).push(i);if(loose)b.lq[i]=1;else{const s=v[3]?.[first]??-1;if(s>=0)(b.sq[c.n+'.'+s]??=[]).push(i)}
    });
  }
  d.tq={};for(const[k,v]of Object.entries(d.kp))for(const i of v[2])if(BY[i])(d.tq[(BY[i].b||BY[i]).t]??=new Set).add(k);   // 主題→知識點
}
// 一個小節連同底下各層的題目
const secQ=(b,c,j)=>{const L=[...(b.sq[c.n+'.'+j]||[])],lv=c.sec[j][0];for(let m=j+1;m<c.sec.length&&c.sec[m][0]>lv;m++)L.push(...(b.sq[c.n+'.'+m]||[]));return L};
const inYr=()=>{const es=new Set(EX.map(e=>e.id));return i=>!!BY[i]&&es.has(BY[i].e)};
const byEx=L=>{const o={};for(const i of L)o[BY[i].e]=(o[BY[i].e]||0)+1;return o};
const stRow=c=>Object.entries(KST).filter(([k])=>c[k]).map(([k,v])=>`<span class="kxst kxs-${v[1]}" title="${KSW[k]}">${v[0]} ${c[k]}</span>`).join('');
/* ── 個人掌握度 ──
   作答紀錄的 m 是答對後自己標的：1 真的懂、2 記得答案但不理解、3 猜對的。答錯一律算不熟。
   知識點的掌握度由同一個知識點的各題一起算，答對一次不算掌握：
   0 還沒做過；1 不熟（有題目上次答錯）；2 還不穩（答對但標了記得答案或猜對，或還沒有標過真的懂，或只答對一次）；
   3 掌握（沒有答錯，至少答對兩次，而且標過真的懂）。
   模考答對但標了不確定、延長才答對、延長後改錯的（a.x），還沒自己標過真的懂之前都算還不穩。 */
const RATE=[[1,'真的懂','真正理解，換個問法也答得出來'],[2,'記得答案','記得答案但不理解'],[3,'猜對的','猜測答對']];
const MLV=[['z','還沒做過'],['b','不熟'],['m','還不穩'],['k','掌握']];
function kpLevel(qs){
  let n=0,ok=0,sure=0,bad=0,soft=0,tries=0;
  for(const i of qs){const a=get('ans',i);if(!a)continue;n++;tries+=a.n||1;if(!a.k)bad++;else{ok++;if(a.m===1)sure++;else if(a.m===2||a.m===3||a.x)soft++}}
  return{n,ok,bad,lv:!n?0:bad?1:soft||!sure||(ok<2&&tries<2)?2:3};
}
const dot=lv=>`<i class="kxml kxm-${MLV[lv][0]}" title="${MLV[lv][1]}"></i>`;
const rateRow=(i,a)=>BY[i].kv&&a?.k?`<p class="kxsr" role="group" aria-label="這一題的掌握程度"><span>這題你</span>${RATE.map(([k,t,w])=>`<button data-a="rate" data-v="${k}" aria-pressed="${a.m===k}" title="${w}">${t}</button>`).join('')}</p>`:'';
const pgChips=(kb,refs)=>refs.map(x=>{const b=kb.books[x[0]];return`<span class="kxpg${b.pg?' dl':''}">${pgShort(b,pgText(b,x.slice(1)))}</span>`}).join('');
// 主要在考同一個知識點（或同一個考點）的其他題目，不含這一題；和「同考點共 N 題」是同一份分組
const mates=(r,z)=>{const ok=inSc(z);return((ok?RK[r.k]:UK[ek(r)])||[]).filter(y=>y.i!==r.i&&(!ok||ok(y)))};
/* 答錯，或答對但標了不穩時的摘要：選了什麼、正確答案、一條核心知識、主要頁碼、同考點的其他題。
   解析打開後核心知識與頁碼都在解析裡，這裡只留第一行與同考點練習。沒有教材解析的科目寫考點名稱，不代寫知識 */
function wrongBox(r){
  const i=r.i,la=get('ans',i),a=mxIs(i)&&la?.t!==cur.o.mx.te?null:la,q=TXT[i],lv=lv0(i),ok=isOk(q,lv);if(ok&&!(r.kv&&a?.m>=2))return'';
  const n=mates(r,cur.o.z).length,kb=KB[r.s],x=KX[i],open=pg.op[i]?.kb;let h='';
  if(!hasKx(r))h=r.p?`<p class="kxh2"><small>考點</small>${nmTi(pNm(r))}</p>`:'';
  else if(!open){
    if(!kb||!x)Promise.all([loadKB(r.s),loadKX(i)]).then(()=>{if(lv0(i))footUp(i)},()=>toast('教材資料載入失敗，請檢查網路後再試'));
    const kp=r.k?.[0]==='K'&&kb?.kp[kb.q[i]?.[1][0]],t=kp?.[0]||x?.t;h=`<p class="kxh1">這題要記住</p>${t?`<p class="kxh2">${E(t)}</p>`:'<p class="kxh2 mute">載入中</p>'}${kb&&x?mainPg(r,x,kb):''}`;
  }
  return`<aside class="kxh${open?' op':''}">${ok?'<p class="kxh0">這個知識點還不穩</p>':`<p class="kxh0"><span>你選 <b class="w">${lv}</b></span><span>正確答案 <b>${ansL(q)}</b></span></p>`}${h}${n?`<p class="kxh4"><button class="kxqa" data-a="same">練習其餘 ${n} 題（${inSc(cur.o.z)?scN(cur.o.z):''}${simT(r)}）</button></p>`:''}</aside>`;
}
const ansL=q=>q.a==='*'?'一律給分':[...q.a].join('、')+(q.a.length>1?'（任一個都給分）':'');
/* 主要教材頁碼：每本書只列最直接支持官方答案的那一筆，按了展開詳細教材依據並捲到那一筆（data-r 是引用的順序）。
   只用來排除其他選項的引用（第 6 欄是 1）不算；只有部分支持或僅確認章節的照樣標明；沒有直接支持時寫出外部資料或查證狀態。
   頁碼都經過 pgText 換成印刷頁碼 */
// 書的顯示順序：資料裡每本書的 pr（1 是核心主教材，由 kb/<科>_rules.json 決定）；沒有 pr 的科目照引用的順序
const bkPr=kb=>x=>kb.books[x[0]].pr??0;
function mainPg(r,x,kb){
  const R=x.r||[],X=x.x||[],rk={p:0,r:1,c:2},zh=bkPr(kb),G=new Map;R.forEach((v,n)=>{if(!v[5]&&!(rk[G.get(v[0])?.[0][3]]<=rk[v[3]]))G.set(v[0],[v,n])});
  const C=[...G.values()].sort((a,b)=>rk[a[0][3]]-rk[b[0][3]]||zh(a[0])-zh(b[0])),dir=C[0]?.[0][3]==='p',bt=(n,t,w='',c='')=>`<button class="kxpg${c}" data-a="kref" data-v="${n}" title="看這一筆的詳細依據">${t}${w?`<small>${w}</small>`:''}</button>`;
  const ch=C.map(([v,n])=>{const b=kb.books[v[0]],c=v[3]==='c'&&bkCh(b,v[1][0]);return bt(n,pgShort(b,c?chNo(c):pgText(b,v[1])),{r:'部分支持',c:'僅確認章節'}[v[3]],b.pg?' dl':'')}).join('')+(X.length&&!dir?bt('x','外部資料',X.length+' 筆'+(!R.length&&r.kv==='e'?'，部分支持':'')):'')+(!C.length&&!X.length&&R.length?bt('','詳細依據'):'');
  const w=C.length?'':R.length?'無直接教材依據':X.length?'無教材頁碼':'未找到可靠出處',st=/[ve]/.test(r.kv)?KST[r.kv][0]:'';
  return`<p class="kxm">${w?`<span>${w}</span>`:''}${ch}${st?`<span class="kxst kxs-${KST[r.kv][1]}" title="${KSW[r.kv]}">${st}</span>`:''}</p>`;
}
/* ── 題目下方的「解析」 ──
   直接看到：核心考點與解釋、主要教材頁碼、先備觀念、看圖重點、選項解析、易混淆觀念、答題與知識提醒。
   官方答案看原題選項的顏色與勾叉，這裡不再寫一次；選項解析裡的正解用底色與反白的字母標出來，「成立」「不成立」說的是敘述本身。
   複數給分、一律給分與更正說明寫在選項下方（.qn），答案一顯示就看得到。
   預設收合：詳細教材依據（含外部資料）、英文名詞、相關知識考題、相關考點與單元；開關記在 op(i)，互不影響。
   沒有資料的段落整段不出現；查證上的限制和提醒不收起來。
   資料欄位（data/kx）：t 考點、a 答案說明、b 先備觀念、ik 看圖重點（附圖題）、o 逐選項［成立與否, 依據, 說明］、c 易混淆、tm 英文名詞［英文, 中文解釋］、
   fl 答題提醒（官方答案有爭議、更正給分、題目瑕疵）、al 知識提醒（教材與可靠現行資料有重大出入）、r 教材引用、x 外部來源。
   例行的版本差異（新版補充、僅中文版…）不在公開資料裡，也不顯示。 */
/* 教材依據：同一本書的引用併成一個白框，不再一筆一張卡片。核心主教材（pr 最小）排前面。
   書名那一行的頁碼只收「支持答案」而且那一頁確實寫到的引用；僅確認章節的不列頁碼，改寫出章節。
   只用來判斷其他選項的引用（第 6 欄是 1）不另外加標籤：摘要照列在後面，頁碼跟在那一句後面，不併進書名那一行，才不會看起來像是支持官方答案。
   第 7 欄（病理）：f 圖表編號（頁碼和書名那一行相同就不再寫一次）、n 題目敘述與教材高度吻合（text 正文、table 表格、figure 圖說）、g 考題附圖與教材圖片的比對（s 同一張、m 相似）。
   「高度吻合」「相同圖片」只是比對結果，不表示題目出自這本書；手上的原文書版次也可能和命題當時不同。藥理照 pr 把《獸醫藥理學手冊》排前面，其他科照引用的順序。 */
const NRT={text:'正文高度吻合',table:'表格高度吻合',figure:'圖說高度吻合'},IMT={s:'相同圖片',m:'相似病變圖（非原圖）'},NKT={B:'手寫或貼上的補充',C:'補充筆記'};   // NKT：筆記類教材的引用（第 7 欄的 k）。B 是後來加在原頁上的手寫與貼上去的小圖（截圖、打字小圖），C 是後來插進去、沒有頁碼的補充頁
function refBooks(kb,refs){
  const G=new Map;for(const r of refs)(G.get(r[0])||G.set(r[0],[]).get(r[0])).push(r);
  const zh=bkPr(kb),at=X=>` data-r="${X.map(r=>refs.indexOf(r)).join(' ')}"`;
  return[...G].sort((x,y)=>zh(x)-zh(y)).map(([bi,L])=>{
    const b=kb.books[bi],A=L.filter(r=>!r[5]),O=L.filter(r=>r[5]),pp=X=>ppText(b,X.filter(r=>r[3]!=='c').flatMap(r=>r[1])),chs=[...new Set(L.map(r=>{const c=bkCh(b,r[1][0]);return c?chTitle(c):'附錄'}))];
    const rows=(X,own)=>{const M=new Map;for(const r of X)if(r[4])(M.get(r[4])||M.set(r[4],[]).get(r[4])).push(r);return[...M].map(([t,rs])=>{const r=rs[0],x=r[6]||{},p0=pp(rs),p=own||x.f&&p0!==pp(A)?p0:'';return`<li${own?' class="o"':''}${at(rs)}>${x.f?`<b class="kxfg" lang="en">${E(x.f)}</b>`:''}${E(t)}${r[3]==='r'?'<small class="keepw">部分支持</small>':r[3]==='c'?`<small>僅確認章節${r[2]?'：'+E(r[2]):''}</small>`:''}${NKT[x.k]?`<small class="keepw">${NKT[x.k]}</small>`:''}${p?`<small>${p}</small>`:''}${x.g||x.n?`<em class="kxnr">${[IMT[x.g],NRT[x.n]].filter(Boolean).join('；')}</em>`:''}</li>`}).join('')},li=rows(A)+rows(O,1);
    return`<div class="kxb"${at(L)}><p class="kxb1"><b lang="${b.lang==='en'?'en':'zh'}">${E(b.t)}</b><span>${E(b.ed||b.lb||'')}</span>${pp(A)?`<em>${pp(A)}</em>`:''}</p><p class="kxb2">${chs.map(cmpTx).join('、')}</p>${li?`<ul>${li}</ul>`:''}</div>`}).join('');
}
// 外部資料：來源名稱就是連結；只讀到摘要的另外標明
const extList=X=>`<ul class="kxe">${X.map(([n,y,u,s])=>{const ab=/^只讀摘要[:：]\s*/.test(s||'');return`<li><p><a href="${E(u)}" target="_blank" rel="noopener noreferrer">${E(n)}</a>${y&&!String(n).includes(String(y))?`<span>${E(y)}</span>`:''}${ab?'<em>僅讀摘要</em>':''}</p>${s?`<p>${E(ab?s.replace(/^只讀摘要[:：]\s*/,''):s)}</p>`:''}</li>`}).join('')}</ul>`;
const kfold=(k,t,b,o)=>`<section class="kxf${o[k]?' o':''}"><button class="kxfh" data-a="pan" data-v="${k}" aria-expanded="${!!o[k]}"><span>${t}</span>${ic('down')}</button>${o[k]?`<div class="kxfb">${b()}</div>`:''}</section>`;
/* 相關知識考題：展開後直接列出每一題的考次、完整題幹與全部選項。範圍是這一題用到的每一個知識點，所以比「同考點」廣，不可以都叫同考點。
   每個知識點底下再分三種（kinOf）：同考點（和題目列上的「同考點 N 題」同一份分組）、相關知識（主要考別的，但用得到這一條）、其他科關聯。
   不含正在看的這一題，也不含和它一字不差的原題；同一題掛在兩個知識點時只列一次；
   題幹、選項、答案都一樣的原題併成一筆，標題列出每一次考的考次。kbSame 回傳［知識點, ［併好的題號組…］］；題數（不同題號）與併好之後的組數分開寫。只列目前年度範圍內的題目。
   只有標題（考次與題號）會跳到那一題；題幹與選項不能點。答案預設不顯示，選項也不上色，按「顯示答案」才在原地出現，可以再收起來。
   顯示與否只記在這個面板（op(i).ka），不寫入作答或學習紀錄。 */
const KNR=['同考點','相關知識','其他科關聯'],kinOf=(r,j)=>ek(r)&&ek(BY[j])===ek(r)?KG.tp.has(ek(r))?1:0:BY[j].s===r.s?1:2;
const KSN=6;
const qSig=t=>t?[t.q,...t.o,t.a,...t.g||[],...t.oi||[],t.p||''].join('\u0001'):'';
function kbSame(r,kb){
  const mine=qSig(TXT[r.i]),seen=new Set([r.i]),G=[];
  for(const k of[...r.ck?[r.ck]:[],...r.kp||[]]){const p=XK[k]||kb.kp[k];if(!p)continue;const M=new Map;   // 跨科共同知識排在最前面
    for(const j of[...p[2],...!XK[k]&&p[3]||[]].filter(j=>BY[j]&&inY(BY[j])&&!seen.has(j)&&seen.add(j)).sort((a,b)=>byNew(BY[a],BY[b]))){const g=qSig(TXT[j]);if(g&&g===mine){G.dup=(G.dup||0)+1;continue}const key=g||j;(M.get(key)||M.set(key,[]).get(key)).push(j)}
    if(M.size)G.push([k,[...M.values()].map(a=>[Math.min(...a.map(j=>kinOf(r,j))),a]).sort((a,b)=>a[0]-b[0]).map(a=>a[1])])}   // 同考點在前；同一種裡面維持新的在前
  return G;
}
const qName=j=>{const y=BY[j];return`${exName(y.e)} ${SN[y.s][1]} 第 ${y.n} 題`};
function sameQ(js,sh){
  const j=js[0],y=BY[j],t=TXT[j],on=!!sh[j],ttl=js.map(z=>`<button class="lk" data-a="idl" data-v="${z}" data-t="${E(qName(z))}">${E(qName(z))}</button>${dfTag(z)}`).join('');
  if(!t)return`<li><p class="kxq1">${ttl}</p><p class="mute">題目文字載入中</p></li>`;
  const w=t.oi?99:Math.max(...t.o.map(emW)),pv=prevs(t),a=t.a==='*'?'一律給分':[...t.a].join('、')+(t.a.length>1?'，任一個都給分':'');
  return`<li><p class="kxq1">${ttl}${on?`<span class="kxqr">答案 <b>${a}</b></span>`:''}${ansBtn('kans',on,` data-v="${j}"`)}</p>
  ${pv.map(z=>`<p class="kxq0"><small>前題</small>${E(z.q)}</p>${pics(z.g)}`).join('')}<p class="kxq2">${stemHTML(y,t)}</p>${pics(t.g)}
  <ol class="kxq3${t.oi||w>22?' one':''}" style="--w:${(Math.min(w,22)+2).toFixed(1)}em">${t.o.map((x,n)=>{const g=t.oi?.[n];return`<li${on&&t.a!=='*'&&t.a.includes(LET[n])?' class="ok"':''}><b>${LET[n]}</b><span>${E(x)}${g?oim(g,LET[n]):''}</span></li>`}).join('')}</ol>${on&&t.x?`<p class="kxq4">${E(t.x)}</p>`:''}</li>`;
}
/* 相關考點、疾病與藥物：可以延伸去讀的單元。考點名稱與章節在「考點與分類」，這裡不重複。
   先列分類上的單元（核心、次要、鑑別、背景、僅選項、提及），再列解析另外提到、還沒出現過的藥物；同一個單元或同一個名稱只列一次。 */
function relLinks(r,dr){
  const seen=new Set,out=[];
  for(const[k,c,pre]of[['P','dis',''],['S','','次要'],['D','','鑑別'],['C','','背景'],['O','','僅選項'],['M','','提及']])for(const u of r[k])if(DIS[u]&&!seen.has(u)){seen.add(u);seen.add('n:'+uname(u).toLowerCase());out.push(chipU(u,c,pre))}
  for(const[n,l,u]of dr){const ok=u&&DIS[u],nk='n:'+String(n).toLowerCase();if(ok&&seen.has(u)||seen.has(nk))continue;if(ok)seen.add(u);seen.add(nk);const pre=l==='P'?'':`<small>${LN[l]||''}</small>`;out.push(ok?`<a class="chip${l==='P'?' dis':''}" href="#disease-${u}">${pre}${E(n)}</a>`:`<span class="chip kxnl">${pre}${E(n)}</span>`)}
  return out.join('');
}
function kbPanel(r,q,o){
  const i=r.i,x=KX[i],kb=KB[r.s],pn=h=>`<section class="pn kxpn" data-k="kb" aria-label="解析">${h}</section>`;
  if(!x||!kb){Promise.all([loadKX(i),loadKB(r.s)]).then(()=>{if(pg.op[i]?.kb&&!document.querySelector(`#q-${CSS.escape(i)} textarea:focus`))redraw(i)},()=>{const e=document.getElementById('kx-'+i);if(e)e.textContent='解析載入失敗，請檢查網路後再開一次。'});return pn(`<p class="loading" id="kx-${i}">解析載入中</p>`)}
  const ans=q.a==='*'?'':q.a,me=lv0(i),R=x.r||[],X=x.x||[];
  // 每個選項：先標這句敘述本身成不成立，再說明；沒有出處或不確定的判斷才加註
  const os=x.o.map(([v,s,w],j)=>{const L=LET[j],an=ans.includes(L);return`<li class="kxv-${VT[v][1]}${an?' an':''}"><b>${L}${an?'<span class="vh">（官方答案）</span>':''}</b><p><i>${VT[v][0]}</i>${me===L?`<u class="${isOk(q,me)?'':'w'}">你選的</u>`:''}${E(w)}${VS[s]?`<small>${VS[s]}</small>`:''}</p></li>`}).join('');
  const SG=kbSame(r,kb),ns=SG.reduce((n,g)=>n+g[1].length,0),nq=SG.reduce((n,g)=>n+g[1].flat().length,0);   // ns 併好後的組數、nq 題數
  const kpb=()=>{
    const need=[...new Set(SG.flatMap(g=>g[1].flat()).map(j=>BY[j].s))].filter(s=>!textDone[s]);if(need.length)Promise.all(need.map(loadText)).then(()=>{if(pg.op[i]?.ks)redraw(i)},()=>{});
    const sh=o.ka||{};let left=o.km?1e3:KSN,hid=0,said='';
    return SG.map(([k,it])=>{
      const show=it.slice(0,Math.max(0,left));left-=show.length;hid+=it.length-show.length;let was=-1;
      const say=XK[k]?XK[k][1]:kb.kp[k][0],rep=say===said;if(show.length)said=say;   // 兩個知識點寫的是同一句時只寫一次
      const kn=js=>Math.min(...js.map(j=>kinOf(r,j))),cnt=q=>it.filter(js=>kn(js)===q).flat().length;
      return show.length?`<div class="kxkp">${rep?'':`<p class="kxks">${dot(kpLevel((XK[k]||kb.kp[k])[2]).lv)}${E(say)}</p>`}<ul class="kxq">${show.map(js=>{const q=kn(js),h=q!==was?`<li class="kxkr"><b>${KNR[q]}</b>${cnt(q)} 題</li>`:'';was=q;return h+sameQ(js,sh)}).join('')}</ul></div>`:''}).join('')+(hid?`<button class="btn sm kxqm" data-a="kmore">再顯示 ${hid} 組</button>`:'')+(SG.dup?`<p class="note">另有 ${SG.dup} 題和這一題完全相同，沒有重複列出，也不計入上面的題數。</p>`:'')};
  const rel=relLinks(r,x.dr||[]);
  const nr=R.length+X.length,ln=(t,b)=>b?`<p><b>${t}：</b>${E(b)}</p>`:'',sec=(b,c='kxi')=>b?`<section class="${c}">${b}</section>`:'';   // 短段落：彩色標籤和內容排在同一行
  return pn(`<div class="kxp"><section class="kxa"><div class="kxc"><h5 class="kxt"><b>核心考點：</b>${cmpTx(x.t.replace(/。$/,''))}</h5><p class="kxa3">${E(x.a)}</p></div>${mainPg(r,x,kb)}</section>
  ${sec(ln('先備觀念',x.b))}${sec(ln('看圖重點',x.ik))}
  <section><h5>選項解析</h5><ul class="kxo">${os}</ul></section>
  ${sec(ln('易混淆觀念',x.c),'kxi kxmx')}${sec(ln('答題提醒',x.fl)+ln('知識提醒',x.al),'kxi kxw')}
  <div class="kxfs">${nr?kfold('kr',`詳細教材依據<small>${nr} 筆</small>`,()=>`${R.length?refBooks(kb,R):''}${X.length?`<div class="kxb" data-r="x"><p class="kxb1"><b>外部資料</b></p>${extList(X)}</div>`:''}`,o):''}${x.tm?kfold('ktm',`英文名詞<small>${x.tm.length} 個</small>`,()=>`<dl class="kxtm">${x.tm.map(([a,b])=>`<div><dt lang="en">${E(a)}</dt><dd>${E(b)}</dd></div>`).join('')}</dl>`,o):''}${ns?kfold('ks',`相關知識考題<small>${nq} 題，不含本題${nq>ns?`（相同的原題合併，顯示 ${ns} 組）`:''}</small>`,kpb,o):''}${rel?kfold('ku','相關考點、疾病與藥物',()=>`<div class="chips">${rel}</div>`,o):''}</div>
  <p class="kxz"><button class="kxqa" data-a="kb" data-v="end">收合解析</button></p></div>`);
}
/* ── 科目學習：教材目錄 ── */
/* 每一科可以切換的目錄：只列規則上要公開目錄的書（資料裡 toc 不是 0）。藥理只有《獸醫藥理學手冊》（代號 zh，排第一、也是預設）加統整目錄；
   VPT 第十版與英文第一版手冊只供查證與引用，不提供目錄。其他科用書碼。
   選擇記在 S.learn.bvs[科]；舊版各科共用的 S.learn.bv（u／en／zh／書碼）只當第一次的預設：藥理的 en 一律改成 zh，不適用的代號回到預設 */
const BKV={pharm:[['zh','獸醫藥理學手冊','藥理手冊'],['u','統整目錄','統整']],
  path:[['u','統整目錄','統整'],['zach7en','原文書第七版','原文書'],['hung1zh','家畜病理學上冊','家畜上'],['hung2zh','家畜病理學下冊','家畜下'],['leezh','李崇道','李崇道']],
  lab:[['u','統整目錄','統整'],['tiyao6zh','獸醫實驗診斷學提要','實診提要']]};
const bvOf=s=>{if(!hasKB(s)||!BKV[s])return'u';const ok=v=>BKV[s].some(x=>x[0]===v);let v=(S.learn.bvs||{})[s]??S.learn.bv;if(s==='pharm'&&v==='en')v='zh';if(!ok(v))v=s==='pharm'?'zh':'u';if(v!=='u'&&KB[s]&&!bkOf(s,v))v='u';return v};
const bkOf=(s,v)=>KB[s]?.books.find(b=>(b.id===v||b.lang===v)&&b.toc!==0);
const tocView=s=>{const v=bvOf(s);return v==='u'?tocHTML(s):bookToc(s,v)};
const topPg=(kb,b,L,n=5)=>{const c={};for(const i of L)for(const x of kb.q[i]?.[2]||[])if(x[0]===b.i)for(const p of x.slice(1))c[p]=(c[p]||0)+1;return Object.entries(c).sort((x,y)=>y[1]-x[1]||x[0]-y[0]).slice(0,n).map(([p,k])=>[+p,k])};
const topKp=(kb,L,n=4)=>{const c={};for(const i of L){const k=kb.q[i]?.[1][0];if(k)(c[k]??=[]).push(BY[i])}return Object.entries(c).map(([k,a])=>[k,a,exN(a)]).filter(x=>x[2]>1).sort((x,y)=>y[2]-x[2]||y[1].length-x[1].length).slice(0,n)};   // 這一章的題目裡考過兩場以上的知識點
function bookToc(s,lang){
  if(!kbOr(s,again('learn')))return wait('教材目錄載入中');
  const kb=KB[s],b=bkOf(s,lang),ok=inYr(),N=EX.length,done=L=>L.filter(i=>get('ans',i)).length,inb=new Set(Object.values(b.cq).flat());
  const row=c=>{
    const L=(b.cq[c.n]||[]).filter(ok),o=S.learn.op['b'+b.u+'-'+c.n],tr=trend(byEx(L)),loose=L.filter(i=>b.lq[i]).length,dn=done(L);
    let sub='';
    if(o){
      const pgs=topPg(kb,b,L),kps=topKp(kb,L),secs=c.sec.map((x,j)=>({x,j})).filter(y=>y.x[0]<=2).map(y=>({...y,n:secQ(b,c,y.j).filter(ok).length}));
      sub=`<div class="co kxbc"><p class="ca">${c.z?`<span class="en" lang="en">${E(c.t)}</span>`:''}<button class="btn sm" data-a="bkq" data-v="${b.u}-${c.n}">看這一章的 ${L.length} 題</button></p>
      ${pgs.length?`<p class="kxbp"><span>建議先讀</span>${pgs.map(([p,k])=>`<button class="kxpg" data-a="bkq" data-v="${b.u}-${c.n}-p${p}">${pgText(b,[p])}<small>${k} 題</small></button>`).join('')}</p>`:''}
      ${kps.length?`<p class="kxbp kxbl"><span>反覆考</span>${kps.map(([k,a])=>`<button class="lk" data-a="idl" data-v="${a.map(r=>r.i).join(' ')}" data-t="${E(kb.kp[k][0])}" data-kk="K${k}">${E(kb.kp[k][0])}<small class="kct"><b>${a.length}題</b></small></button>`).join('')}</p>`:''}
      ${secs.length?`<ul class="kxbs">${secs.map(({x,j,n})=>`<li class="s${x[0]}"><button data-a="bkq" data-v="${b.u}-${c.n}-${j}"${n?'':' disabled'}><span class="nm">${cmpTx(x[1])}</span><small>${x[2]?pgText(b,[x[2]]):''}</small><span class="n">${n||''}</span></button></li>`).join('')}</ul>`:''}
      ${loose?`<p class="zero">其中 ${loose} 題依主題歸章，沒有對應頁碼。</p>`:''}</div>`;
    }
    return`<li class="br l0${o?' o':''}"><div class="cr"><button class="cx" data-a="opc" data-v="b${b.u}-${c.n}" aria-expanded="${!!o}">${ic('right')}<span class="nm">${cmpTx(chTitle(c))}<small class="kxpp">${chPages(b,c)}</small></span><i class="ld"></i><span class="n"><b>${L.length}</b><small>每場 ${avg1(L.length,N)}${tr?.d>0?'，近年變多':tr?.d<0?'，近年變少':''}${dn?`，做過 ${dn}`:''}</small></span></button></div>${sub}</li>`;
  };
  const out=Object.keys(kb.q).filter(i=>ok(i)&&!inb.has(i)),left=RX.filter(r=>r.s===s&&!kb.q[r.i]).length;
  return`<ul class="tl">${b.ch.map(row).join('')}</ul>${out.length?`<p class="zero">${s==='pharm'?`另有 ${out.length} 題沒有對應的章（主要是中毒與解毒、維生素與礦物質），請看「統整目錄」最後兩章。`:`另有 ${out.length} 題沒有引用這本書，請看「統整目錄」。`}</p>`:''}${left?`<p class="zero">還有 ${left} 題尚未完成教材查證，沒有列在這裡。</p>`:''}`;
}
const bookNote=b=>b?`<b lang="${b.lang==='en'?'en':'zh'}">${E(b.t)}</b><span>${E([b.au,b.ed,b.yr,b.pub].filter(Boolean).join('，'))}</span>`:'';
// 統整目錄的章：每本書各在哪一章、哪幾頁（對到好幾章時只列章次）
const chBooks=id=>{const n=node(id),kb=n&&KB[n.s];if(!kb)return'';const m=+id.split('-')[1],bs=kb.books.filter(b=>b.toc!==0);return bs.map(b=>{const L=(b.same[m]||[]).map(x=>b.byN[x]);return L.length===1?`<span>${E(b.s)}　${chNo(L[0])}　${chPages(b,L[0])}</span>`:L.length?`<span>${E(b.s)}　第 ${rng(L.map(c=>c.n))} 章</span>`:bs.length>2?'':`<span>${E(b.s)}　沒有對應的章</span>`}).join('')};
/* ───────── 一條知識 ─────────
   鍵值和題目列的 r.k 相同：對照過教材的題目是「K＋知識點代碼」，其他科是考點分組的代碼。
   main　主要在考這一條的題目。一題只有一個主要知識點，和題號列的「同考點共 N 題」是同一份分組（RK）。
   rel　 也用得到這一條、但主要考別的。
   oth　 其他科的題目也用得到（只有對照過教材的知識點有，教材資料載入後才知道）。
   z　　 統計範圍（見 inSc）：main、rel、oth 都只留範圍內的題目，e 是 main 考過的場次。
   A　　 整組題目（六科、全部章節，仍受年度限制），只用來判斷主題與列出「不計入的還有幾題」；ao 是範圍外、也用得到這一條的題目。
   共同知識（代碼 X 開頭，data/xk.json）：逐題確認過、不同科其實在考同一句的題目。只在六科合計（z 沒有給）時使用，單科與章節照各科原本的分組；
   　　 cs 是它對應的各科教材知識點。在單科範圍裡，xs 是這一條的題目併進了哪幾條共同知識、U 是那些共同知識的其他題，只用來寫「不計入的還有幾題」。
   co　　六科合計時，原本在這個代碼底下、但已經併進共同知識的題目：算在那一條，這裡只列出來說明，不算題數，也不能說成「主要考別的」。
   次數與題數只看 main，rel、co 與 oth 另外列。同一條知識、同一個範圍，在哪一頁看數字都一樣。 */
const kpSub=c=>/^\d/.test(c)?'pharm':c.split('.')[0],kpTop=c=>{const a=c.split('.');return a.length>2?a[0]+'-'+a[1]:'pharm-'+a[0]};
const inY=r=>!S.yr||r.yy>=S.yr[0]&&r.yy<=S.yr[1];
function know(k,z){
  const ok=inSc(z);if(!ok&&!UK[k]&&RK[k])k=uKeys(k)[0];   // 六科合計時，整組都併進共同知識的就用那一條
  const X=XK[k],cs=X?xCodes(k):null,c=X?cs[0]||'':k[0]==='K'?k.slice(1):'',A=[...(X||!ok?UK:RK)[k]||[]].sort(byNew),has=new Set(A.map(r=>r.i)),more=a=>(a||[]).map(i=>BY[i]).filter(r=>r&&inY(r)&&!has.has(r.i)&&has.add(r.i)).sort(byNew),cut=a=>ok?a.filter(ok):a;
  // 只有部分題目併進來的知識點還考別的事，它的相關題不能算成這一條的相關題
  const src=X?cs.filter(c=>(RK['K'+c]||[]).every(r=>r.ck===k)):c?[c]:[],kq=c=>KB[kpSub(c)]?.kp[c],co=ok||X?[]:more((RK[k]||[]).filter(r=>r.ck).map(r=>r.i)),r0=more(src.flatMap(c=>KPI[c]||[]));
  const xs=ok&&!X?[...new Set(A.map(r=>r.ck).filter(Boolean))]:[],U=xs.flatMap(x=>(UK[x]||[]).filter(r=>!A.includes(r))),o0=more(src.flatMap(c=>kq(c)?.[3]||[])),main=cut(A),rel=cut(r0),oth=cut(o0);
  return{k,c,cs,kp:X?[X[1],'']:c?kq(c):null,z,A,main,rel,co,oth,xs,U,all:xs.length===1&&A.every(r=>r.ck),ao:ok?[...r0,...o0].filter(r=>!ok(r)&&!U.includes(r)):[],L:[...main,...rel,...co,...oth],e:exN(main)};
}
// 共同知識對應到的教材知識點（依科目順序）；沒有主要知識點的題目用它解析裡的第一個
const xCodes=k=>[...new Set(XK[k][2].map(i=>BY[i]).filter(Boolean).sort((a,b)=>SI[a.s]-SI[b.s]).map(r=>r.k?.[0]==='K'?r.k.slice(1):r.kp?.[0]).filter(Boolean))];
const kqs=x=>x.cs?x.c?XK[x.k][2]:[]:KPI[x.c]||[];   // 算掌握度用的題目
/* 清單上的名稱：先用逐條指定的標題（KG.tt），再用共同知識的名稱，其餘取這個代碼底下最多題目用的考點名稱。
   一律看全部年度、整組的題目（pRows），不看目前的範圍，同一條知識才不會換了年度、科目或排序就換名稱 */
let nmV=-1,nmQ={};
const pNm=r=>!r.ed&&KG.tt[r.k||r.i]||r.p;   // 單獨一題顯示的考點名稱：有指定標題就用標題；自己改過分類的題目用自己的名稱
const pRows=k=>{if(nmV!==ver){nmV=ver;nmQ={};for(const r of IDX)if(r.k&&r.p)(nmQ[r.k]??=[]).push(r);for(const q in nmQ)nmQ[q].sort(byNew)}return nmQ[k]||[]};
const topP=Q=>{const c={};for(const r of Q)if(r.p)c[r.p]=(c[r.p]||0)+1;return Object.entries(c).sort((a,b)=>b[1]-a[1])[0]?.[0]||''},anyName=x=>plain(TXT[x.L[0]?.i]).slice(0,60)||'同一題';
const knName=x=>{if(KG.tt[x.k])return KG.tt[x.k];if(XK[x.k])return XK[x.k][0];const Q=pRows(x.k);if(x.kp&&Q.some(r=>/綜合/.test(r.p)))return x.kp[0];return topP(Q.length?Q:x.rel)||anyName(x)};
// 判斷主題（小標題）用的文字：只看題目與教材內容，不用顯示標題，改標題才不會改變分組與順序
const kgTx=x=>x.kp?.[0]||(XK[x.k]?XK[x.k][0]:topP(x.main.length?x.main:x.rel)||anyName(x));
// 清單一律只寫題數（場次只用來排序，寫在詳細考頻）；w 是這個清單另外要說明的（近幾年、同一場跨科）。沒有主要考題的寫成相關題，不能寫成考過
const knCt=(n,w='')=>`<span class="kct"><b>${nf(n)}題</b>${w?`<small>${w}</small>`:''}</span>`;
const knN=x=>x.main.length?knCt(x.main.length):`<span class="kct">相關 <b>${x.L.length}題</b></span>`;
const knQ=x=>`<span>${x.e?'':'相關 '}${(x.e?x.main:x.L).length} 題</span>`;   // 國考必讀重點只寫題數；沒有主要考題的仍要寫成相關
/* 依序比：範圍內主要考過的場次、主要考查的題數、最近一次主要考查（同一場再依科目與題號），最後用代碼，結果才會固定。
   次要相關、其他科也用得到與範圍外的題目都不影響排名；沒有主要考題的排在最後，彼此才看相關題裡最近的一題 */
const knCmp=(a,b)=>b.e-a.e||b.main.length-a.main.length||(a.main.length?byNew(a.main[0],b.main[0]):a.L.length&&b.L.length?byNew(a.L[0],b.L[0]):b.L.length-a.L.length)||(a.k<b.k?-1:a.k>b.k?1:0);
const KNH='題數是主要考這一條的題目數量。清單的先後先看這些題目出現在幾場考試，再看題數：同一年的第一次、第二次分開算，同一場考好幾題或好幾科只算一場。也用得到這一條、但主要考別的題目，展開後另外列出，不算進去。只有記住同一句話就能作答的題目才算同一條，藥名、病名或題幹相似不算。';
const KGH='同一個主題的考點排在一起，主題的先後看其中考過最多場的那一條。';
/* 句子裡把主角（題目的核心單元）標粗，先看到是在講誰。英文要整個字相符，FIP 才不會對到 fipronil；
   中文病名也比對去掉「症、病」的寫法，「心絲蟲症」才對得到「心絲蟲」 */
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),wre=w=>(/^\w/.test(w)?'\\b':'')+esc(w)+(/\w$/.test(w)?'\\b':'');
const namesOf=d=>d.ns??=[...new Set([uname(d.id),d.zh,(d.en||'').split(/[,，;；(（]/)[0],...d.ab||[],...d.n_al||[],...d.n_tw||[],...d.n_sci||[]].map(x=>String(x).trim()).flatMap(x=>[x,x.replace(/(?:感染)?[症病]$/,'')]).filter((x,i)=>x.length>(i%2?2:1)))].sort((a,b)=>b.length-a.length);
const says=(d,t)=>(d.re??=new RegExp(namesOf(d).map(wre).join('|')||'^$','i')).test(t);
const reOf=us=>{const w=[...new Set(us.flatMap(u=>DIS[u]?namesOf(DIS[u]):[]))].sort((a,b)=>b.length-a.length);return w.length?new RegExp(w.map(wre).join('|'),'gi'):null};
function emph(t,re){
  if(!re)return E(t);const seen=new Set;let o='',p=0;
  for(const m of t.matchAll(re)){const k=m[0].toLowerCase();if(seen.has(k))continue;seen.add(k);o+=E(t.slice(p,m.index))+'<b>'+E(m[0])+'</b>';p=m.index+m[0].length}
  return o+E(t.slice(p));
}
// 這個知識點最直接的教材位置：每本書取考題最常引用的那一頁
function kpPages(kb,c){
  const n={},top={};for(const i of KPI[c]||[])for(const x of kb.q[i]?.[2]||[])n[x[0]+':'+x[1]]=(n[x[0]+':'+x[1]]||0)+1;
  for(const[y]of Object.entries(n).sort((a,b)=>b[1]-a[1]))top[y.split(':')[0]]??=y.split(':').map(Number);
  return Object.values(top);
}
const knSay=x=>emph(x.kp[0],reOf([...new Set(x.L.flatMap(r=>r.P))]));
const nmTi=(n,f=cmpTx)=>{const[a,...b]=n.split('｜');return f(a)+b.map(t=>`｜<span class="kch">${f(t)}</span>`).join('')};
const knTi=(x,full)=>full&&x.kp?knSay(x):nmTi(knName(x));   // ｜後面的限定詞放不下時整段換行
/* 展開中的知識點與同考點清單上方的那一塊：核心知識、教材位置、補充，下面直接接題目。
   o.full 標題已經寫出整句，不再重複；o.btn 帶清單的答案按鈕；o.add 補充 */
function knTop(x,o){
  if(x.cs){const by={};for(const c of x.cs){const s=kpSub(c),kb=KB[s];if(kb)(by[s]??=[]).push(...kpPages(kb,c))}
    const say=!o.full?`<p class="ks1">${knSay(x)}</p>`:'',m=SUB.filter(s=>by[s[0]]).map(([s,n])=>{const kb=KB[s],seen=new Set;return`<p class="kxph3"><span>${n}</span>${pgChips(kb,by[s].filter(p=>!seen.has(p.join())&&seen.add(p.join())).sort((a,b)=>bkPr(kb)(a)-bkPr(kb)(b)))}</p>`}).join(''),ad=o.add?.[x.k];
    return`<div class="knc">${say}${m||o.btn?`<div class="kn3">${m?`<div>${m}</div>`:''}${o.btn?iaBtn():''}</div>`:''}${ad?`<div class="ks2"><b>補充</b><ul class="dots kgs">${ad.map(t=>`<li>${E(t)}</li>`).join('')}</ul></div>`:''}</div>`}
  const kb=KB[kpSub(x.c)],f=kfn(kb,x.kp[1]),pp=kpPages(kb,x.c).sort((a,b)=>bkPr(kb)(a)-bkPr(kb)(b)),ad=o.add?.[x.k],say=!o.full&&knName(x)!==x.kp[0],m=(f?`<span>${f}</span>`:'')+pgChips(kb,pp);
  return say||m||ad||o.btn?`<div class="knc">${say?`<p class="ks1">${knSay(x)}</p>`:''}${m||o.btn?`<div class="kn3">${m?`<p class="kxh3">${m}</p>`:''}${o.btn?iaBtn():''}</div>`:''}${ad?`<div class="ks2"><b>補充</b><ul class="dots kgs">${ad.map(t=>`<li>${E(t)}</li>`).join('')}</ul></div>`:''}</div>`:'';
}
/* 一列知識。o.full 直接寫出整句（內容頁與待複習），否則先寫考點名稱（重點觀念清單）；
   o.sm 名稱下方的小字、o.n 取代右側的次數、o.x 收合時也要看得到的內容；
   o.cp 內容頁的國考必讀重點：文字用完整寬度，題數與箭頭另起一行靠右，只寫題數（樣式 .knq）。點開後題目在原地展開，一次只開一條 */
function knRow(x,o={},cl=''){
  const on=pg.st.kx===x.k,lv=x.c?kpLevel(kqs(x)).lv:0,v=E(x.k);
  return`<li class="kn${o.cp?' knq':o.full&&x.kp?' kf':''}${on?' o':''}${cl}" data-k="${v}"><div class="kn1" data-a="kx"><div class="kt"><p>${knTi(x,o.full)}</p>${o.sm?`<small>${o.sm}</small>`:''}</div><button class="kq" data-a="kx" data-v="${v}" aria-expanded="${on}">${lv?`<em>${dot(lv)}${MLV[lv][1]}</em>`:''}${o.cp?knQ(x):o.n||knN(x)}${ic('down')}</button></div>${o.x||''}${on?knBody(x,o):''}</li>`;
}
function knBody(x,o){
  const s=x.c?kpSub(x.c):'';if(x.cs?!kbNeed([...new Set(x.cs.map(kpSub))]):s&&!kbOr(s,again(pg.b)))return`<div class="kn2">${wait('教材資料載入中')}</div>`;
  if(s&&(x.cs||!x.kp))x=know(x.k,x.z);   // 一定要帶著原來的範圍
  const t=x.c?kpTop(x.c):'',hd={};let n=0;
  for(const[L,w]of[[x.main,x.rel.length+x.co.length+x.oth.length?'主要考這一條':'歷屆題'],[x.rel,'也用得到這一條，主要考別的'],[x.co,`算在跨科共同知識「${[...new Set(x.co.map(r=>XK[r.ck][0]))].map(E).join('」「')}」，不計入題數`],[x.oth,'其他科也用得到']])if(L.length){hd[n]=`${w}${x.z?`（只計${scN(x.z)}）`:''}<span>${L===x.main?kindSum(L):keepw(`共 ${L.length} 題`)}</span>`;n+=L.length}
  return`<div class="kn2">${x.kp?knTop(x,{full:o.full,add:o.add,btn:1}):`<div class="kn3">${iaBtn()}</div>`}
  ${qlist(x.L,{inl:1,sim:x.k,hd,z:x.z})}${knOut(x)}${kn9(x.k,!o.full&&t&&TOP[t]?`<a class="btn sm" href="#ch-${t}" data-tab="k"><span>讀「${cmpTx(TOP[t].name)}」</span></a>`:'')}</div>`;
}
/* 範圍外的題目：只寫有幾題，不混進上面的清單與題數。各科幾題照題目實際出在哪一科的考卷寫，
   同一科其他章節、同一科其他考點的題目不可以說成「其他科」 */
const bySub=L=>SUB.map(s=>[s[1],L.filter(r=>r.s===s[0]).length]).filter(x=>x[1]).map(([n,k])=>keepw(`${n} ${k} 題`)).join('、');
function knOut(x){
  if(!x.z)return'';const S=new Set(x.main),N=[...x.A.filter(r=>!S.has(r)),...x.all?x.U:[]],all=x.A.length+(x.all?x.U.length:0),W=scN(x.z);
  const part=x.all?[]:x.xs.map(k=>[k,x.main.filter(r=>r.ck===k).length,UK[k].filter(r=>!x.A.includes(r))]).filter(y=>y[1]&&y[2].length);if(!N.length&&!x.ao.length&&!part.length)return'';
  return`<p class="note">${N.length?`${W}以外另有 ${N.length} 題考這一條（${bySub(N)}），不計入上面的題數。<button class="lk" ${x.xs.length&&!x.all?`data-a="ids" data-v="${x.A.map(r=>r.i).join(' ')}"`:`data-a="sim" data-v="${E(x.all?x.xs[0]:x.k)}"`}>看全部 ${all} 題</button>`:''}${part.map(([k,m,L])=>`其中 ${m} 題也屬於跨科共同知識「${E(XK[k][0])}」，那一組另有 ${L.length} 題（${bySub(L)}），不計入。<button class="lk" data-a="sim" data-v="${k}">看那一組 ${UK[k].length} 題</button>`).join('')}${x.ao.length?`${W}以外另有 ${x.ao.length} 題也用得到這一條（${bySub(x.ao)}），同樣不計入。${x.c?`<button class="lk" data-a="kpq" data-v="${x.c}">一起看</button>`:''}`:''}</p>`;
}
const iaBtn=()=>allBtn('ia',pg.st.ia);
const kn9=(k,x='')=>`<p class="kn9">${x}<button class="btn sm" data-a="kx" data-v="${E(k)}">${ic('up')}收合題目</button></p>`;
/* 一段內容旁邊的「這方面的考題」：依出題方向列題，不是同一條知識，所以只寫題數 */
const dirQ=(k,L)=>{const on=pg.st.kx===k;return`<div class="kn dq${on?' o':''}" data-k="${k}"><button class="kq" data-a="kx" data-v="${k}" aria-expanded="${on}"><span>這方面的考題 ${L.length} 題</span>${ic('down')}</button>${on?`<div class="kn2"><div class="kn3">${iaBtn()}</div>${qlist(L,{inl:1})}${kn9(k)}</div>`:''}</div>`};

/* ───────── 內容頁 ─────────
   章節、細項、疾病、藥物與觀念共用同一個架構，只有兩個頁籤：知識重點、歷屆考題。
   知識重點固定依序是：國考必讀重點、完整觀念、易混淆比較、相關知識、教材閱讀位置、詳細考頻與跨科分析；沒有資料的段落不出現。 */
const tabs=(L,c)=>L.length>1?`<div class="tabs${c==='k'?' stk':''}"><div class="tbr" role="tablist" aria-label="內容">${L.map(([k,t,n])=>`<button role="tab" data-a="tab" data-v="${k}" aria-selected="${k===c}">${t}${n!=null&&n!==''?`<small>${n}</small>`:''}</button>`).join('')}</div>${c==='k'?`<button class="tocb" data-a="toc" aria-haspopup="dialog" hidden>${ic('toc')}目錄</button>`:''}</div>`:'<div class="tabs one"></div>';
const flagSeg=id=>seg('flag','熟悉程度',[[0,'未標'],[1,'待加強'],[2,'熟了']],um(id)?.f||0);
const fsel=(k,l,o,v)=>`<label class="fs${v!==''&&v!=null?' on':''}"><span class="vh">${l}</span>${sel(`data-p="${k}"`,o.map(x=>opt(x[0],x[1],v??'')).join(''))}</label>`;
const tog=(a,v,t,n,on,w='')=>`<button class="tg" data-a="${a}" data-v="${v}" aria-pressed="${!!on}"${w?` title="${E(w)}"`:''}>${ic(on?'check':'plus')}${t}<small>${n}</small></button>`;
const lost=t=>`<div class="in"><h1>${t}</h1><p><a class="btn" href="#home">回首頁</a></p></div>`;
const yq=o=>E(JSON.stringify(o));
const pracBtn=n=>n?`<button class="btn key" data-a="prac" aria-haspopup="dialog">${ic('prac')}練習作答</button>`:'';
const noteBtn=id=>`<button class="ib nb" data-a="note" data-v="${id}" aria-pressed="${!!um(id)?.t}" aria-label="我的筆記" title="我的筆記" aria-haspopup="dialog">${ic('pen')}</button>`;
// 頁首：位置、名稱與英文、題數與場次、收藏、筆記，和一個練習入口
const pageHead=o=>`<header class="dh"><div class="tt"><h1>${cmpTx(o.name)}</h1>${star(um(o.id)?.s,o.id)}${noteBtn(o.id)}</div>${o.en||o.tg?`<p class="tags">${o.en?`<span class="en" lang="en">${cmpTx(o.en)}</span>`:''}${o.tg||''}</p>`:''}<div class="hx"><p class="fx">${o.fx}${um(o.id)?.f?`<em class="ff f${um(o.id).f}">${ic(um(o.id).f===1?'flag':'check')}${um(o.id).f===1?'待加強':'熟了'}</em>`:''}${S.yr?yrBtn():''}</p>${pracBtn(o.n)}</div>${o.x||''}</header>`;
const ksec=(k,t,b)=>b?`<section class="ks" data-sec="${k}"><h2>${t}</h2>${b}</section>`:'';
const kgrid=(m,a,z)=>`<div class="kg">${m?`<div class="kgm">${m}</div>`:''}${a?`<aside class="kga">${a}</aside>`:''}${z?`<div class="kgz">${z}</div>`:''}</div>`;
// 收合的內容要打開才產生；LZ 記下每一塊怎麼畫
const LZ={},detL=(k,t,f,c='')=>{LZ[k]=f;return det(k,t,pg.st.fo?.[k]?f():'',c)};
const warn=t=>t?`<div class="kxw"><p><b>知識提醒：</b>${E(t)}</p></div>`:'';
const lks=(L,x='')=>`<p class="lks">${L.map(([h,t,n])=>`<a href="#${h}"${x}>${cmpTx(t)}${n?`\u2060<small>${n}</small>`:''}</a>`).join('')}</p>`;   // \u2060：題數不單獨掉到下一行
// 一批題目的核心單元與題數，多的在前
const unitsIn=L=>{const c={};for(const r of L)for(const u of r.P)if(DIS[u])c[u]=(c[u]||0)+1;return Object.entries(c).sort((a,b)=>b[1]-a[1]||cn(b[0])-cn(a[0]))};
/* 章節細項與知識條目的題目完全相同時（例如「抗病毒藥」），兩邊共用同一份內容；差一題就不算，各自保留。
   T2U 細項→單元、U2T 單元→細項 */
const twins=()=>cached('twin',()=>{
  const T={},U={},Q={},o={T2U:{},U2T:{}};for(const r of IDX){for(const t of new Set([...mains(r),...r.T]))(T[t]??=[]).push(r.i);const a=new Set;for(const u of r.P)if(DIS[u]){a.add(u);for(const y of ANC[u])a.add(y)}for(const u of a)(U[u]??=[]).push(r.i)}
  for(const t in T)if(TOP[t]&&T[t].length>2)Q[T[t].join()]=t;for(const u of Object.keys(U).sort((a,b)=>FAM[a].size-FAM[b].size)){const t=Q[U[u].join()];if(t&&!o.T2U[t]){o.T2U[t]=u;o.U2T[u]=t}}return o});

/* ── 一、國考必讀重點 ── */
// 這一頁的題目主要在考的知識，加上歸在這些細項底下的知識點；考過的場次多的在前
function knFor(L,ts,z){
  const K=new Set;for(const r of L)if(isKn(r)){const k=z?r.k||r.ck:ek(r);if(!KG.tp.has(k))K.add(k)}   // 同主題的綜合題由 tpFor 另外列
  for(const t of ts||[])for(const c of KTP[t]||[])for(const k of z?['K'+c]:uKeys('K'+c))K.add(k);
  return[...K].map(k=>know(k,z)).filter(x=>x.L.length||z&&x.A.length+x.ao.length).sort(knCmp);
}
// 這一頁的綜合題：同一個主題、每題關鍵不同，收在最後，次數不和具體知識混在一起
const tpFor=(L,z)=>[...new Set(L.filter(r=>KG.tp.has(r.k)).map(r=>r.k))].map(k=>know(k,z)).filter(x=>x.main.length>1).sort(knCmp);
const tpSec=A=>A.length?det('tp',`同主題的綜合題（${A.length} 組）`,`<p class="note">綜合敘述或辨識題，主題相同但每題考的細節不同。題數只表示這個主題常出綜合題，不是同一個知識反覆考。</p><ul class="kns">${knRows(A.map(x=>(x.g='',x)),A.length,x=>({cp:1,...subsOf(x).includes('、')?{sm:subsOf(x)}:{}}))}</ul>`):'';
// 這一頁的範圍內算不算數：對照過教材的知識有題目就列；其他科的考點要在範圍內考過兩場以上
const knIn=x=>x.cs?!x.z:x.c?x.L.length>0:x.e>1;
/* 排列順序：同一個主要考查對象（同一種藥、同一個病、同一個觀念）的知識排在一起，一次讀完再換下一個。
   A 已經依場次、題數由高到低排好，所以每一組第一次出現的那一條就是組內考最多的，拿它決定組的先後，組內維持原來的先後。
   只換閱讀順序，不合併知識、不改次數。要在分好段落（knList 切「再看幾條」）之前做，而且每一段各自做一次 */
function knGroup(A){const G=new Map;for(const x of A){x.g=kgOf(x);const g=x.g||'='+x.k;G.has(g)?G.get(g).push(x):G.set(g,[x])}return[...G.values()].flat()}
// 排好的清單裡，每一組從第幾條到第幾條（e 不含）
const knRuns=A=>{const R=[];A.forEach((x,i)=>{const r=R.at(-1);r&&x.g&&r.g===x.g?r.e=i+1:R.push({g:x.g,s:i,e:i+1})});return R};
/* 從第 p 條之後要列到第 n 條時，實際切在哪裡：切點落在一組中間，差幾條就整組列完，不然退到那一組之前；
   特別大的組（退了會剩不到一半）才照原來的條數切開，其餘按「再看幾條」 */
function knCut(A,n,p=0){
  if(n>=A.length)return A.length;const r=knRuns(A).find(r=>r.s<n&&n<r.e);if(!r)return n;
  return r.e-n<=Math.min(8,Math.max(3,n-p>>1))?r.e:r.s>p&&(r.s-p)*2>=n-p?r.s:n;
}
/* 小標題：兩條以上的組才寫，和這一頁的標題（me）相同就省略。單元用簡稱，太長或範圍寫法的用 data/kg.json 的 nm */
const kgName=g=>{const t=KG.nm[g]||uname(g),m=t.match(/^比較：(.+)$/);return(m?m[1]+' 比較':t).replace(/^[a-z](?=[a-z]{3})| [a-z]$/g,c=>c.toUpperCase())};
/* 小標題旁邊寫整組有幾個考點（目前篩選範圍內的整組，不是已經顯示的條數）。o 回傳的 ch 是這一條的章節名稱：
   整組都一樣時不逐列寫，和小標題不同才在小標題旁邊寫一次；組內不一樣、或自己一條的照樣逐列寫。只比對完全相同，不猜相似 */
function knRows(A,n,o,me=[]){
  const own=g=>me.includes(g)||me.includes(kgName(g).toLowerCase()),f=typeof o==='function'?o:()=>o,same=(a,b)=>a.replace(/\s/g,'')===b.replace(/\s/g,'');
  return knRuns(A).filter(r=>r.s<n).map(r=>{
    const h=r.g&&r.e-r.s>1&&!own(r.g),z=Math.min(r.e,n),t=h?kgName(r.g):'',C=h?new Set(A.slice(r.s,r.e).map(x=>f(x).ch||'')):null,c1=C?.size===1?[...C][0]:'';
    return(h?`<li class="kgh"><h4>${cmpTx(t)}</h4><small>${c1&&!same(c1,t)?`<span>${cmpTx(c1)}</span>`:''}<span>${r.e-r.s} 個考點</span></small></li>`:'')+A.slice(r.s,z).map((x,i)=>{const y=f(x),sm=[y.sm,!c1&&y.ch?`<span class="kch">${cmpTx(y.ch)}</span>`:''].filter(Boolean).join('　');return knRow(x,{...y,sm},h?i===z-r.s-1?' kgi kge':' kgi':'')}).join('')}).join('');
}
// 主要考查對象：對照過教材的知識點用 kb-*.json 的 kg（主題→知識點，鍵值是單元代碼或主題名稱）；
// 沒有的（還沒整理教材的科目、還沒標的新知識點）先看 data/kg.json 逐條指定的主題，再看題目的核心單元。認不出來就回空字串，自己一組
/* data/kg.json：ok 觀念、檢驗、法規類的單元裡，範圍夠細、可以直接當一組的；nm 小標題用的短名稱；
   kg 主題→考點（鍵值和 r.k 相同），核心單元不能代表真正在考的主題時才寫，「-」是確定自己一組的；
   fp 逐對確認過的正反互換［題號, 題號］；vk 逐題確認過都在考同一句知識的考點（鍵值和 r.k 相同）；
   tt 顯示標題（代碼→標題）：不同知識點的考點名稱一樣時用來分辨，由私人工作專案的 tools/kptitle.py 產生，不要手改；
   al 合併過的知識點（舊代碼→現在的代碼）：只用來讓舊的清單位置仍打得開，題目資料已經是新代碼；
   tp 只是同主題的綜合題（綜合敘述、辨識），各題的關鍵不同：不算同一個知識，不進「考過兩場以上的知識」、跨科知識與反覆出題，另外列 */
let KG={ok:new Set,nm:{},of:{},fp:{},vk:new Set,tp:new Set,tt:{},al:{}};
const kgSet=d=>{const fp={};for(const[a,b]of d.fp||[]){(fp[a]??=[]).push(b);(fp[b]??=[]).push(a)}KG={fp,tt:d.tt||{},al:d.al||{},vk:new Set(d.vk),tp:new Set(d.tp),ok:new Set(d.ok),nm:d.nm||{},of:Object.fromEntries(Object.entries(d.kg||{}).flatMap(([g,L])=>L.map(k=>[k,g])))}};
const kgMap=kb=>kb.gk??=Object.fromEntries(Object.entries(kb.kg||{}).flatMap(([g,L])=>L.map(c=>[c,g])));
const kgOf=x=>{if(x.cs)return XK[x.k][3]||kgUnit(x);const kb=x.c&&KB[kpSub(x.c)],g=kb&&kgMap(kb)[x.c]||KG.of[x.k];return g==='-'?'':g||kgUnit(x)};
/* 題目過半掛著同一個單元才算，底下還有單元的大類不算；檢驗、觀念、法規這類單元還要名稱裡真的提到它，或是它單獨一個而且列在 KG.ok。
   剩兩個以上時，名稱裡剛好只提到一個才用它；「甲、乙與丙的……」這種並列的不猜 */
function kgUnit(x){
  const Q=x.A.length?x.A:x.L,t=kgTx(x),n={};if(!x.kp&&/^[^的（]*、/.test(t))return'';for(const r of Q)for(const u of new Set(r.P))n[u]=(n[u]||0)+1;
  const U=Object.keys(n).filter(u=>n[u]*2>Q.length&&DIS[u]&&!KID[u]?.length&&(!DIS[u].ty||DIS[u].ty==='drg'||says(DIS[u],t))),W=U.length>1?U.filter(u=>says(DIS[u],t)):U;
  if(W.length===1)return W[0];const V=Object.keys(n).filter(u=>n[u]*2>Q.length);return V.length===1&&KG.ok.has(V[0])?V[0]:'';
}
// 先列幾條：考過兩場以上的最多 12 條，不滿 6 條就用考過一場的補滿，再對齊到整組；lim 是次要段落的上限
const kn0=(A,lim)=>knCut(A,lim||Math.min(A.length,Math.max(6,Math.min(12,A.filter(x=>x.e>1).length))));
function knList(A,key,o,me,tail='',lim){
  if(!A.length)return tail&&`<ul class="kns">${tail}</ul>`;let n=pg.st[key]||kn0(A,lim);const i=A.findIndex(x=>x.k===pg.st.kx)+1;if(i>n)n=knCut(A,i,i);
  const z=A.slice(n),t=z.length>40?knCut(A,n+30,n):A.length;
  return`<ul class="kns">${knRows(A,n,o,me)}${tail}</ul>${z.length?`<button class="lk mr" data-a="st" data-k="${key}" data-v="${t}">再看 ${t-n} 條${t<A.length?`（還有 ${z.length} 條）`:z.every(x=>x.e<2)?'（各考過一場）':''}</button>`:''}`;
}
/* 這條知識是不是在講這一頁：主要在考它的題目過半屬於這一頁；不到一半時，句子或考點名稱要提到這個單元（或它底下的單元）。
   藥物頁只看句子有沒有提到這個藥。其餘是同一批考題剛好考到的，另外列一組，不混在重點裡 */
function nearBy(d,all,ts){
  const S=new Set(all),re=d&&d.ty!=='drg'?reOf([...famOf(d.id)]):null;
  return x=>{
    const t=kgTx(x);if(d?.ty==='drg')return x.c?says(d,t):true;if(x.c&&ts.includes(kpTop(x.c)))return true;
    const n=x.A.filter(r=>S.has(r)).length/(x.A.length||1);if(n>.5||!x.A.length)return true;if(n<.3||!re)return false;re.lastIndex=0;return re.test(t)};
}
// 各科分別幾場、幾題。加起來可能比總場次多，因為同一場的不同科只算一場
const subCnt=x=>SUB.map(s=>[s[1],x.main.filter(r=>r.s===s[0])]).filter(y=>y[1].length).map(([n,L])=>keepw(`${n} ${exN(L)} 場 ${L.length} 題`)).join('、')||subsOf(x);
const srcOf=x=>new Set(x.main.map(r=>r.s)).size>1?bySub(x.main):subsOf(x.main.length?{L:x.main}:x);   // 清單小字：只有一科時只寫科名，題數看右邊
const subsOf=x=>SUB.filter(s=>x.L.some(r=>r.s===s[0])).map(s=>s[1]).join('、');
/* a 對照過教材的知識、b 還沒有教材整理的科目反覆考的考點、c 同一批考題還考到的、pl 藥物條目裡沒有對到知識點的重點；
   one 這一頁只有一科時的科名；add 各條知識展開後的補充；me 這一頁自己的名稱與單元，同名的組不寫小標題；
   z 這一頁的統計範圍；w 在這個範圍內不到門檻、要加上其他章節或其他科才算的，次數改用六科合計並另外標明 */
const ksLim=(top,b)=>[top?6:0,top||b.length?3:0,3];   // 次要三段先列幾條，0 是照 kn0 的一般規則
function keySec(a,b,c,pl,one='',add,me,z,w=[],tp=[]){
  const tail=pl.map(x=>`<li class="kn pl"><div class="kn1"><div class="kt"><p>${x}</p></div></div></li>`).join(''),top=a.length||pl.length;
  const bs=SUB.filter(s=>b.some(y=>y.main.some(r=>r.s===s[0]))).map(s=>s[1]),sm=y=>{const z=subsOf(y);return z===one||bs.length<2&&z===bs[0]?{cp:1}:{cp:1,sm:z}},row=y=>y.c?{cp:1,full:1}:sm(y);
  const[lb,lc,lw]=ksLim(top,b);
  const h=knList(a,'ka',{cp:1,full:1,add},me,tail)+(b.length?`${top?`<h3>${bs.length>3?'其他科':bs.join('、')}反覆考的考點</h3>`:''}${knList(b,'kb',sm,me,'',lb)}`:'')+(c.length?`${top||b.length?'<h3>同一批考題還考到</h3>':''}${knList(c,'kc',row,me,'',lc)}`:'')+(w.length?`<h3>其他章節或其他科也考過（題數是六科合計）</h3>${knList(w,'kw',y=>({...row(y),sm:subsOf(y.main.length?{L:y.main}:y)}),me,'',lw)}`:'');
  return ksec('key',top?'國考必讀重點':h?'反覆考的考點':'歷屆常考的主題',(h+tpSec(tp))&&h+tpSec(tp)+det('knh','題數怎麼算的',`<p class="note">${KNH}這一頁的題數${z?.t?`是${scN(z)}的題目，只計${SN[z.s][1]}考卷裡主要章節在這裡的`:z?`只計${SN[z.s][1]}考卷的題目，不限章節`:'是六科合計，不限章節'}。${KGH}${c.length?'「同一批考題還考到」是同時考了別的主題的知識。':''}題數是歷年統計，不代表下次一定會考。</p>`,'how'));
}
/* 上方已經寫出的句子，下面不再換句話說一次。比對時中文兩個字以上相連、英文整個字相同才算。每個分句都符合才省略：
   七成以上寫在同一句裡（講的是同一件事）、這一頁寫出的內容合起來涵蓋八成五以上，而且沒有多出英文、數字或「不是……」。
   少了任何一點就照樣列出，不讓細節消失 */
const toks=t=>t.toLowerCase().replace(/（[\d、\-– ]+）/g,'').match(/[a-z][a-z0-9-]+|\d+(?:\.\d+)?|[\u4e00-\u9fff]+/g)||[];
function cover(a,b,zh){
  const B=b.toLowerCase(),W=new Set(zh?[]:toks(b));let n=0,h=0;
  for(const w of toks(a))if(w>='\u4e00'){n+=w.length;for(let i=0;i<w.length;){let l=0;while(i+l<w.length&&B.includes(w.slice(i,i+l+1)))l++;if(l>1)h+=l;i+=Math.max(1,l)}}else if(!zh&&w.length>1){n+=3;if(W.has(w))h+=3}
  return n?h/n:1;
}
const wds=t=>t.toLowerCase().match(/[a-z][a-z0-9]*|\d+(?:\.\d+)?/g)||[],NEG=/不(?![動同足良全孕穩論])|非|無(?!論)|沒有|未|禁/;
// 考過的年份、次數和中文後面的英文對照不算多出來的內容；「教材沒有寫」「來自某手冊」這類出處要留著
const SRC=/教材|MSD|Merck|考題歸納|考點/,bare=t=>t.replace(/（[\d、\-– ]*(?:年|考過)[^（）]*）|（考過[^（）]*）/g,'').replace(/（([A-Za-z][A-Za-z .／/-]*)）/g,(m,x)=>SRC.test(x)?m:'');
// L 上方的句子、t 要不要省略的這一段、more 同一頁其他地方寫出的內容
function said(L,t,more=[]){
  const c=t.split(/[；。]/).filter(x=>x.trim().length>3).map(bare),A=[...L,...more],U=A.join('\n'),W=new Set(wds(U));
  return c.length>0&&c.every(x=>(!SRC.test(x)||A.some(y=>SRC.test(y)&&cover(x,y)>=.7))&&L.some(y=>cover(x,y)>=.7)&&cover(x,U,1)>=.85&&wds(x).every(w=>W.has(w))&&(!NEG.test(x)||A.some(y=>NEG.test(y)&&cover(x,y)>=.6)));
}
const kpT=A=>A.map(x=>x.kp?.[0]).filter(Boolean);
/* 知識 t 和藥物條目的一句重點 x 是不是講同一件事（1 以上就是；界線附近的 43 組逐一看過才定）。
   own：條目自己寫了同一件事的知識，就算句子只寫「thiazide 類」沒有提到藥名，也是這個藥的重點；條目多了「不是……」的是拿別的藥來對比，不算 */
const more1=(t,x)=>NEG.test(x)&&!NEG.test(t),alike=(t,x)=>Math.max(cover(t,x)/.7,cover(x,t)/(more1(t,x)?.65:.62));
const own=(k,rx)=>!!k.kp&&!!rx?.pearls?.some(x=>alike(k.kp[0],x)>=1&&(cover(k.kp[0],x)>=.7||!more1(k.kp[0],x)));

/* ── 二、完整觀念 ──
   只留必讀重點沒有寫的：原理、因果、條件、例外與教材差異。哪一句和哪幾條考點重複，由私人工作專案的 tools/concept.py 逐句複核後
   寫在教材資料裡，原句不刪：guide[].dd＝{第幾句:[[考點代碼或 @圖解],精簡後的句子,1]}、drugs.json 的 dd＝{欄位:[考點代碼]}。
   那些考點（或圖解）一打開頁面就看得到（vis，不含收在「再看幾條」裡的）才省略；換年度、換科目後考點不在了，原句就照樣列出來。
   第三格是 1 的只有零碎的單一事實，逐句看過，考點收著也可以省略（hv：這一頁有列就算）；基礎知識與因果一律不標 */
const ddSum=(g,vis,hv,sd)=>(g.sum||[]).flatMap((x,i)=>{if(sd(x))return[];const d=g.dd?.[i];return!d||!d[0].every(d[2]?hv:vis)?[x]:d[1]?[d[1]]:[]});
/* 圖解：資料在 data/kb-<科>.json 的 viz，由私人工作專案的 kb/viz.json 產生。at 放在哪些細項、u 哪些單元，同一張圖只有一份資料。
   兩種版型：st 步驟流程（含分流 f、匯合、循環 lp），tr 判讀樹；兩種都有時先流程、後判讀。節點 t 主文、s 小字、k 關鍵一步、e 箭頭上的說明、g 檢驗範圍、
   x 箭頭這一步的作用點 [-抑制或阻斷｜+促進或恢復｜0 無效, 名稱]、w 同樣格式但作用在這個節點（或分流）本身；n 讀圖後的結論；r 依據 [書, 頁]、ex 教材以外的來源 [名稱, 網址]。全部是文字，可以選取與搜尋。
   m 配色的語意，由資料指定，不從文字或箭頭猜：acid alk ok bad opp warn 與分類 c1–c4（顏色在 app.css 的 .m-*）。
   寫在節點、分流、判讀樹的分支，或檢驗範圍 g 的 [{t,m}]；分流寫了 m，底下的步驟跟著用，節點自己寫的優先 */
// 分支裡的欄位窄，先在頓號、逗號後面換行，一個短句放不下才在詞與詞之間換；動詞前面可以換行，落單的字跟著前面的「與」（Na⁺ 與水／進入細胞）
// cl 一個短句
const VZV=/(?=進入|流出|吸收|分泌|滯留|堆積|增加|減少|上升|下降)/;
const vzCut=s=>s.split(VZV).flatMap(x=>zhCut(x)).reduce((a,w)=>{const p=a[a.length-1];if(w.length<2&&p&&p.length<2&&ZHF.includes(p))a[a.length-1]+=w;else a.push(w);return a},[]);
// 一兩個字的短句（鈉、）和後面那一句放在一起；括號前面也可以換行；「細胞內 pH」不拆
const vzL=s=>s.replace(/([、，；：])(?![^（]*）)/g,'$1\n').replace(/([^\n])（/g,'$1\n（').split('\n').filter(Boolean).reduce((a,x)=>{const n=a.length-1;if(n>=0&&emW(a[n])<=2)a[n]+=x;else a.push(x);return a},[]).map(x=>x.replace(/(^|[^\u4e00-\u9fff])([\u4e00-\u9fff]{1,3}) (?=[A-Za-z]{1,2} )/g,'$1$2\u00a0'));
const vzC=(s,c)=>c?vzL(s).map(x=>`<span class="cl">${cmpTx(x,true)}</span>`).join(''):cmpTx(s);
const VZS={'-':['⊣','抑制','m'],'+':['＋','促進或恢復','p'],0:['×','','z']};
const vzX=(x,w)=>(x||[]).map(([k,t])=>`<span class="vx ${VZS[k][2]}"><i aria-hidden="true">${VZS[k][0]}</i>${VZS[k][1]?`<span class="vh">${VZS[k][1]}：</span>`:''}${vzC(t,w)}</span>`).join('');
const vzM=m=>m?' m-'+m:'';
const vzG=g=>[].concat(g||[]).map(x=>`<span class="vg${vzM(x.m)}">${cmpTx(x.t||x)}</span>`).join('');
const vzT=(t,w)=>`<span>${vzC(t,w)}</span>`;   // 外面多一層，排版的間距才不會切開詞
// 連線：同層的分支一律並排，n 格和分支同寬，線從每一格的正中央出來。vm 匯合（上一步是分流）、vd 分流（這一步是分流），中間是主線 va
// 所以資料裡 f 後面再接一步，就代表每個分支都匯入那一步；只有其中一支會接下去的，寫在那一支自己的 st 裡
const vzBus=(f,c)=>f?`<div class="vj ${c}" aria-hidden="true">${'<i><b></b></i>'.repeat(f.length)}</div>`:'';
// 最後一排、每支只有一個結果的分支（end）文字置中。--t 是最長那一支排成一行（標題＋作用點＋說明）要的寬度，欄位比它窄時整排一起分成上下行；
// --u 是標題和作用點排成一行要的寬度，用法相同。寬度用字數估算
const vzEnd=F=>{const em=(s,z)=>emW(s||'')*z,ch=(L,z)=>(L||[]).reduce((n,x)=>n+em(x[1]||x.t||x,z)+40,0),h=f=>em(f.h,13.5)+16+ch([].concat(f.g||[]),12.5)+ch(f.w,13),m=g=>Math.ceil(Math.max(...F.map(g)));
  return`--n:${F.length};--u:${m(f=>f.w||f.g?h(f):0)}px;--t:${m(f=>{const o=f.st[0];return h(f)+10+em(o.t,14)+ch([].concat(o.g||[]),12.5)+ch(o.w,13)+(o.s?em(o.s,13)+8:0)})}px`};
const vzSt=(L,w=0)=>`<ol class="vf">${L.map((n,i)=>{
  const t=(n.e?vzT(n.e,w):'')+vzX(n.x,w),a=i||t?vzBus(L[i-1]?.f,'vm')+`<div class="va${t?' vw':''}${n.f?' vs':''}">${t&&`<div>${t}</div>`}</div>`+vzBus(n.f,'vd'):'';
  if(n.lp)return`<li class="vl"><i aria-hidden="true">↺</i>${cmpTx(n.lp)}</li>`;
  const one=f=>f.st.length===1&&!f.st[0].e&&!f.st[0].x&&!f.st[0].f&&f.st[0],end=!w&&n.f?.every(one)&&L.slice(i+1).every(x=>x.lp);
  return`<li>${a}${n.f?`<div class="vk${n.f.length>2?' v3':''}${end?` end" style="${vzEnd(n.f)}`:''}">${n.f.map(f=>{const o=one(f);return`<section class="${o?'o':''}${vzM(f.m||o?.m)}"><h4>${vzT(f.h,1)}${end&&(f.g||f.w)?'<i class="br"></i>':''}${vzG(f.g)}${vzX(f.w,1)}</h4>${o?`<p>${vzT(o.t,1)}${vzG(o.g)}${vzX(o.w,1)}${o.s?`<small>${vzC(o.s,1)}</small>`:''}</p>`:vzSt(f.st,1)}</section>`}).join('')}</div>`:`<div class="vn${n.k?' k':''}${vzM(n.m)}"><b>${vzC(n.t,w)}</b>${vzG(n.g)}${vzX(n.w,w)}${n.s?`<small>${vzC(n.s,w)}</small>`:''}</div>`}</li>`}).join('')}</ol>`;
const vzTr=b=>`<ul class="vt">${b.map(x=>`<li><p class="${vzM(x.m)}"><span class="vc">${cmpTx(x.c)}</span>${x.t?`<b>${cmpTx(x.t)}</b>`:''}${x.s?`<small>${cmpTx(x.s)}</small>`:''}</p>${x.q?`<p class="vq">${vzT(x.q)}</p>`:''}${x.b?vzTr(x.b):''}</li>`).join('')}</ul>`;
const vizOf=(d,t)=>KBS.flatMap(s=>Object.entries(KB[s]?.viz||{}).filter(([,v])=>v.at.includes(t)||d&&v.u?.includes(d.id)).map(([k,v])=>({k,v,kb:KB[s]})));
const vizHTML=({k,v,kb})=>`<h3>${cmpTx(v.t)}</h3><figure class="vz" data-viz="${k}" aria-label="${E(v.t)}">${v.st?vzSt(v.st):''}${(v.tr||[]).map(x=>`<p class="vq">${cmpTx(x.q)}</p>${vzTr(x.b)}`).join('')}${v.n?`<p class="vp">${E(v.n)}</p>`:''}<figcaption>整理自${[...new Set(v.r.map(r=>r[0]))].map(b=>`${E(kb.books[b].s)} ${pgText(kb.books[b],[...new Set(v.r.filter(r=>r[0]===b).flatMap(r=>r[1]))].sort((x,y)=>x-y))}`).join('；')}${v.ex?`；教材以外：${v.ex.map(([t,u])=>`<a href="${E(u)}" target="_blank" rel="noopener">${E(t)}</a>`).join('、')}`:''}</figcaption></figure>`;
const vizTx=v=>{const o=[],w=x=>{if(typeof x==='string')o.push(x);else if(Array.isArray(x))x.forEach(w);else if(x)for(const k of'qcehtgwsxnf'.split('').concat('st','tr','b','lp'))if(x[k])k==='x'||k==='w'?x[k].forEach(y=>o.push(y[1])):w(x[k])};w({st:v.st,tr:v.tr,n:v.n});return o.join('；')};
const ORD='定義 分類 病原 病因 傳播 機轉 特性 病變 症狀 診斷 判讀 流程 治療 防治 比較 公衛 標準 規定 權責 計算 注意'.split(' ');
// 重點內容的段落對到哪個出題方向，用來找「這方面的考題」
const FACT={病原:'因',病因:'因',傳播:'傳',機轉:'機',特性:'機',症狀:'症',病變:'變',診斷:'診',判讀:'診',治療:'治',防治:'防治',比較:'鑑',公衛:'法',規定:'法',權責:'法',標準:'法',定義:'概',分類:'概'};
// 一段重點依句號與分號分行，括號裡的不拆；條列時只省略句尾標點
const lines=t=>{const a=[];let d=0,s='';for(const c of t){s+=c;if('（(「『['.includes(c))d++;else if('）)」』]'.includes(c))d=Math.max(0,d-1);else if(!d&&'。；'.includes(c)){a.push(s);s=''}}if(s.trim())a.push(s);return a};
const pts=a=>a.length>1?`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`:`<p>${a[0]}</p>`;
// up：上方已經寫出的句子，重複的不再列（沒有就整段照列）
function facts(d,all,own,up){
  const has=new Set(d.c.map(x=>x[0])),used=new Set;
  return`<div class="book">${[...d.c].sort((a,b)=>ORD.indexOf(a[0])-ORD.indexOf(b[0])).map(([k,v])=>{
    let f=own?[...FACT[k]||'']:[];if(k==='防治'&&has.has('治療'))f=['防'];f=f.filter(x=>!used.has(x));f.forEach(x=>used.add(x));
    const L=f.length?all.filter(r=>f.includes(r.f)):[],W=lines(v).filter(x=>!up||!said(up,x));if(!W.length&&!L.length)return'';
    return`<section class="sc"><h3>${E(k)}</h3><div>${W.length?pts(W.map(x=>E(x.replace(/[；。]$/,'')))):''}${L.length?dirQ('F'+f.join(''),L):''}</div></section>`}).join('')}</div>`;
}
const factNote=d=>`<p class="note">未逐條對照教科書，以課本與官方答案為準。${d.ty==='law'?'數值依歷年官方答案整理，條文可能已修正，考前請核對現行法規。':''}</p>`;
/* ── 藥物條目（一種藥只有一個條目，資料在 data/drugs.json） ── */
const RXF=[['class','分類'],['moa','作用機制'],['use','適應症與用法'],['adverse','不良反應'],['contra','禁忌與注意'],['species','動物種別差異'],['pk','藥物動力學'],['interact','交互作用']];
const rxHid=(x,k,vis)=>x.dd?.[k]&&x.dd[k].every(vis);   // 這一欄的內容全部寫在這一頁一打開就看得到的必讀重點裡
const rxBook=(x,vis)=>{const F=RXF.filter(([k])=>x[k]?.length&&!rxHid(x,k,vis));return(F.length?`<div class="book">${F.map(([k,t])=>`<section class="sc"><h3>${t.length>5?zhCut(t).map(w=>keepw(w)).join(''):t}</h3><div>${pts([].concat(x[k]).map(y=>E(y)))}</div></section>`).join('')}</div>`:'')+warn(x.update)};

/* ── 三、易混淆比較：科目學習的「易混淆比較」和這裡用同一份表格 ── */
// 換行：英文單字與括號不拆開（樣式見 .kxct），六個字以內的短句整句留在同一行；長句裡的中文詞、劑量（6 mg/kg）、
// 數字加單位（4–6 小時）、T 細胞、維生素 B12、COX-2、Na+–K+–2Cl−、P-醣蛋白、hydrocortisone＝1 也不拆。放不下時表格自己左右滑。
// cut＝true：欄位很窄時（圖解的分支）短句也可以在詞與詞之間換行
// 比較表的標題與小字（cmpList）、沒有表格的科目的比較標題（pairList）也用 cmpTx
const KEEPW=/(\d[\d.,–-]* [mμkc]?[gLm]\b(?:\/\w+)*|[A-Za-z]+＝\d[\d.]*|[A-Za-z]{2,} ?(?:等(?=）)|[屬科](?![\u4e00-\u9fff])|\d{1,2}(?=）)))|(\d[\d.,–-]* ?|[A-Za-zα-ω] |[\wα-ω]{1,3}[-–])?(?:([\u4e00-\u9fff]*(?:維生素|疱疹))( [A-Z]\d*(?![\wα-ω+–-])(?: ?等(?=）))?)|([\u4e00-\u9fff]+))|([\wα-ω+−⁺⁻]+(?:[-–][\wα-ω+−⁺⁻]+)+)|[A-Za-zα-ω][\wα-ω]*/gi,keepw=(h,c='')=>`<span class="keepw${c}">${h}</span>`;
const cmpTx=(s,cut)=>emW(s)<=6&&cut!==true?keepw(E(s)):E(s).replace(/第 (?=\d)/g,'第\u00a0').replace(KEEPW,(m,dose,pre='',vit,post='',run,hy)=>{
  const zh=vit||run;if(!zh)return dose||hy?.split(/[-–]/).some(x=>x.length<4)?keepw(m,dose&&/^[a-z]+[^＝]+$/i.test(m)?' etc':''):m;
  const u=/^\d/.test(pre)&&zh.match(ZHU)?.[0]||'',W=[...u?[u]:[],...u===zh?[]:(cut===true?vzCut:zhCut)(zh.slice(u.length))];
  W[0]=pre+W[0];W[W.length-1]+=post;return W.map(w=>w.length>1?keepw(w):w).join('')});
// 中文詞的切法：先認 ZHW 的詞（瀏覽器內建斷詞常切錯的專有名詞，看到新的切錯就加在這裡），其餘用內建斷詞，
// 切出來的幾段合起來如果是各科「英文名詞對照」裡的名詞（ZHN，載入教材資料時收集）就算一個詞。
// 內建斷詞不認得的名詞會散成單字：後綴與方位字併到前一個詞，相鄰的單字合成一個詞，剩下的單字併到後面的詞；虛字兩邊可以換行。
// 不支援斷詞的舊瀏覽器照原本的方式換行
const ZHW=`無氧醣解 內切酶 高膽固醇血症 實診提要 流汗實診 複習筆記 補充筆記 手寫補充 手寫或貼上的補充 原始頁碼 檔案頁序 腫瘤 腫塊 間質 間隔 中膜 內膜 外膜 內質網 細胞外液 層狀 管腔 賽托利 纖維素原 打了就跑 巨環內酯 頭孢菌素 糖皮質素 竇狀隙 紅球菌 牛乳突瘤 乳突瘤 梭狀桿菌 棒狀桿菌 放線桿菌 曼氏桿菌 巴氏桿菌 綠膿桿菌 分枝桿菌 嗜血桿菌 假單胞菌 麥角固醇 肥大細胞 中毒症 低蛋白血症 血紅素血症 第一世代 肛門囊 頂漿腺 泛白血球 分裂像 有絲分裂相 蛋白聚醣 亨利氏環 上行支 上升支 一個月 粒線體 球蟲 心絲蟲 微絲蟲 孢子絲菌 新孢子蟲症 新孢子蟲 組織漿菌病 有鉤絛蟲 無鉤絛蟲 有鉤囊蟲 無鉤囊蟲 團塊 乙醯膽鹼 蕈毒鹼 血漿素原 體循環 椎間盤 吻合枝 超氧歧化酶 髓過氧化酶 碳酸酐酶 到場 類上皮細胞 腦脊髓炎 腦脊髓膜 非化膿性 米格魯犬 北京犬 喜樂蒂 阿比西尼亞貓 神經膠 神經元 神經源性 神經纖維網 中隔 型別 蜘蛛膜下腔 室管膜 管膜細胞 腔室 啟動子 軟組織 組織學 永久齒 萌出 代用乳 生長豬 腺泡 食因性 副傷寒 白堊色 層板小體 巨細胞 產毒性 鼻中隔 心室中隔 三酸甘油脂 主動脈弓 主動脈 甲基紫 格拉氏病 愛迪生氏病 反芻獸 皮質醇 醛固酮 多系 共濟失調 缺水 關節面 骨軟骨症 肌質 肌凝蛋白 肌動蛋白 菸鹼酸 自由基 續發 繼發 副痘病毒屬 痘病毒 病毒屬 擴及 金絲桃素 附著處 精細胞 公羊 精子團 外包 鞘膜腔 眼瞼腺 瞼板腺 致效劑 超長效 睫狀肌 蹄葉炎 脂溶性 去極化 類鴉片 解充血 顱內壓 眼內壓 內臟痛 非選擇性 雄性激素 抗黴菌藥 第一代 第二代 第三代 第四代 對位 重症 四級銨 天門冬醯胺 病畜 葡萄糖醛酸 動物用 氯酸根 螯合 外陰陰道炎 內生真菌 牛毛草 癌前 自然孔 瘤胃 庫欣氏 有機磷(?!酸) 亨利環 抗球蟲藥 外用藥 卡里西病毒 塞內卡病毒 泰國蝦 曲狀桿菌 流行病學 皮膚學 血液學 細胞學(?!習) 診斷學 感受器 接受器(?!官) 前胃 第四胃 巨環內脂 抗血清素 抗溶纖維蛋白 抗病毒藥 抗膽素性 李斯特菌 李司特桿菌 細胞毒藥物 細胞毒抗生素 腸毒血症 腸毒症(?!候) 非典型 非感染性 副結核 內寄生蟲 外寄生蟲 接觸傳染性 腫頭症 局部用藥物 生物鹼 那加那病 拉克羅斯 尾動幼蟲 囊尾幼蟲 鉤介幼蟲 兒茶酚胺 異常產(?![生物]) 長期在胎 小葉中心性 趾皮炎 血小板數(?![目量]) 伏馬毒素 嗜中性球 嗜酸性球 嗜鹼性球 耳聽道 波多馬克 副流行性感冒 心律失常 檢驗局 檢驗室 食道溝 外分泌 胸膜腔 胺基丁酸 腦下垂體 前葉 後葉 蹄叉 鏡檢法 牛結節疹 副中腎管 血氧分壓 毛母細胞瘤 配醣體 烷化基 脂肪肝 內部膜囊 胞漿素原 單端孢黴 內醯胺 腎膨結線蟲 皮質酮 雄性素 奧耶斯基氏病 滑液囊 毛滴蟲 博德氏菌症 棒狀桿菌症 大腸桿菌症 葡萄酸鋅 鉤端螺旋體 小病毒 對症療法 核苷酸 附紅血球體 內源性 巨大細胞 上呼吸道 下泌尿道 敗血性 獸醫師法 封魏氏病 范康尼氏 血管環 外翻腿 腰麻痺 腦白質 注射部位 離子載體 豬水疱疹 血管擴張劑 馬立克病 咀嚼肌炎 小反芻獸疫 沙門氏菌屬 抗膽鹼素性 第[一二三四五六七八九十]+[章節級] 傳染病學 調劑學 藥效學 實驗鼠 碳青黴烯 氟乙酸鈉 氟甲磺氯黴素 甲狀腺胺酸 苯二甲烴銨 法蘭西斯菌 內外科 可傳播性 生物胺(?!基) 舟狀骨 血紅素尿症 肝脂沉積症 帶絛蟲 血變原蟲 華氏囊 赭麴毒素 住肉胞子蟲 腺病毒 里奧病毒 鼻肺炎 乳酸血症 半月板 組織漿菌症 有時(?!間)`,ZHN=new Set(),
  ZHS='性型化炎球腫體症瘤癌劑藥病物菌樣狀形態酶素膜期類系版式區層道蟲帶氏液管質率度量值力灶端面部的內外上下前後時中間側旁',ZHF='與或及和而但並且至於到在為以由從被使對有是呈',
  ZHU=/^(?:小時|分鐘|個月|[日週月]齡|[天週月年日歲個次倍隻種秒分])(?:[後內前時]|以[上下])?/;   // 數字後面的單位
let zhSeg,zhX,zhMemo={};
const zhAdd=d=>{for(const g of Object.values(d.guide||{}))for(const t of g.terms||[])for(const w of String(t[1]).match(/[\u4e00-\u9fff]+/g)||[])if(w.length>1&&w.length<5&&w[0]!=='氏')ZHN.add(w);zhMemo={}};
function zhCut(r){
  if(zhMemo[r])return[...zhMemo[r]];
  zhSeg??=typeof Intl==='object'&&Intl.Segmenter?new Intl.Segmenter('zh-Hant',{granularity:'word'}):0;
  if(!zhSeg)return[...r];
  zhX??=new RegExp(`(${ZHW.split(' ').sort((a,b)=>b.length-a.length).join('|')})`);
  const S=r.split(zhX).flatMap((x,i)=>i%2?[x]:x?[...zhSeg.segment(x)].flatMap(y=>y.segment==='性的'?['性','的']:[y.segment]):[]),O=[];
  let st='f';   // 最後一段的狀態：f 虛字、s 只有單字、w 已經成詞
  // 結尾落單的字併到前一個詞；前一個詞以「的」結尾時改成「的膿」一起換行
  const tail=end=>{const n=O.length-1,p=O[n-1]||'';if(n<1||O[n].length>1||!end&&st!=='s'||ZHF.includes(p))return;if(p.length>1&&p.endsWith('的'))O.splice(-2,2,p.slice(0,-1),'的'+O[n]);else if(p.length<4)O.push(O.splice(-2).join(''))};
  for(let i=0;i<S.length;i++){
    let w=S[i];
    for(let j=Math.min(S.length,i+4);j>i+1;j--){const t=S.slice(i,j).join('');if(ZHN.has(t)){w=t;i=j-1;break}}
    const n=O.length-1,one=w.length<2,len=n<0?0:O[n].length;
    if(one&&ZHF.includes(w)){tail();O.push(w);st='f'}
    else if(one&&st!=='f'&&len<('症病類量'.includes(w)?8:'性藥'.includes(w)?6:5)&&ZHS.includes(w)&&!O[n].endsWith('的')&&(!O[n].endsWith('性')||'的球菌期時型病症炎'.includes(w))){O[n]+=w;st='w'}
    else if(one&&st==='s'&&len<4)O[n]+=w;
    else if(!one&&st==='s'&&len<2&&w.length<5){O[n]+=w;st='w'}
    else{O.push(w);st=one&&w!=='型'?'s':'w'}
  }
  tail(1);zhMemo[r]=O;return[...O];
}
// 列標題是「名稱（English）」時，手機上括號裡的英文改放第二行小字、不顯示括號；寬螢幕照原樣
const cmpTh=s=>{const m=s.match(/^([^（）]+)（([^（）\u4e00-\u9fff]+)）$/);return m?`${cmpTx(m[1])}<small><i>（</i>${cmpTx(m[2])}<i>）</i></small>`:cmpTx(s)};
const cmpTable=(c,d)=>`<div class="scroll"><table class="tb kxct"><thead><tr>${c.c.map(h=>`<th scope="col"${d&&says(d,h)?' class="me"':''}>${cmpTx(h)}</th>`).join('')}</tr></thead><tbody>${c.r.map(row=>`<tr${d&&says(d,row[0])?' class="me"':''}>${row.map((v,j)=>j?`<td>${cmpTx(v)}</td>`:`<th scope="row">${cmpTh(v)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>${c.n?`<p class="note">${E(c.n)}</p>`:''}`;
// 手機上只差一點就放得下的比較表：字與欄距縮小一點（.fit）就不必左右滑；縮小後還是放不下的維持原樣
function fitT(){if(phone.matches)for(const t of $$('.kxct')){const b=t.parentElement,over=()=>b.scrollWidth>b.clientWidth;if(over()){t.classList.add('fit');if(over())t.classList.remove('fit')}}}
document.fonts?.addEventListener?.('loadingdone',fitT);   // 英文字型晚到時寬度會變
// w0：標題下方寫出自哪個主題（1 章＋細項、2 只寫細項）；me：目前就在這個主題，不必再寫。op：預設展開前幾張
const cmpList=(L,w0=1,d,op=0,me='')=>L.length?`<ul class="rep">${L.map((x,j)=>{const o=pg.st.x?.[x.k]??j<op,w=x.t===me?0:w0;return`<li${o?' class="o"':''}><button class="rh" data-a="rx" data-v="${x.k}" aria-expanded="${!!o}"><span class="tx"><b>${cmpTx(x.c.t)}</b>${w?`<small>${cmpTx((w===1?noNo(TOP[x.t].cn)+'・':'')+TOP[x.t].name)}</small>`:''}</span>${ic('down')}</button>${o?`<div class="rb">${cmpTable(x.c,d)}${w?`<a class="btn sm" href="#ch-${x.t}" data-tab="k"><span>讀「${cmpTx(TOP[x.t].name)}」</span></a>`:''}</div>`:''}</li>`}).join('')}</ul>`:'<p class="mute">沒有符合的比較表。</p>';
const cmpAll=(kb,ts)=>Object.entries(kb.guide).filter(([t])=>TOP[t]&&(!ts||ts.includes(t))).flatMap(([t,g])=>(g.conf||[]).map((c,j)=>({t,c,k:t+'.'+j})));
// 提到這個單元的比較表：只找它的考題所在的主題，名稱要寫在標題、欄名或第一欄
const cmpOf=(d,all)=>KBS.filter(s=>KB[s]).flatMap(s=>cmpAll(KB[s],[...new Set([...all.filter(r=>r.s===s).flatMap(mains),...d.tp||[]])])).filter(x=>says(d,[x.c.t,...x.c.c,...x.c.r.map(r=>r[0])].join('\n')));
// 單元之間整理過的「需要鑑別、名稱相近、病原相同」；沒有比較表的科目也用這一份
const KIN=new Set(['需要鑑別','名稱相近','病原相同']);
function pairs(ok){
  const seen=new Set,L=[];for(const d of DL)if(!MG[d.id])for(const[u,k,t]of d.rel||[]){const v=to(u),a=[d.id,v].sort().join();if(!KIN.has(k)||!DIS[v]||v===d.id||seen.has(a)||!ok(d.id,v))continue;seen.add(a);L.push({a:d.id,b:v,k,t})}
  return L.sort((x,y)=>cn(y.a)+cn(y.b)-cn(x.a)-cn(x.b));
}
const pairList=(L,me)=>{const nm=u=>`<a href="#disease-${u}">${cmpTx(uname(u))}</a>`;return`<dl class="rel">${L.map(x=>`<dt>${me?nm(x.a===me?x.b:x.a):`${nm(x.a)}<i>與</i>${nm(x.b)}`}<small>${cmpTx(x.k)}</small></dt><dd>${E(x.t||'')}</dd>`).join('')}</dl>`};

/* ── 四、相關知識：同一個條目只列一次，照關聯分組 ── */
// me 目前這一頁的細項；kids 底下的單元還沒在上面列過
function relSec(d,all,used,me='',kids=1){
  const seen=new Set([d.id,...used]),G=[],put=(t,L)=>{const a=L.filter(([u])=>DIS[u]&&!MG[u]&&!seen.has(u)&&seen.add(u));if(a.length)G.push([t,a]);return a};
  const ups=[...new Set((d.up||[]).map(to))].filter(u=>u!==d.id),rx=RXD?.[d.id],drug=['drg','dcl'].includes(d.ty),n=L=>L.map(u=>[u,cn(u)]).sort((a,b)=>b[1]-a[1]);
  put('上層',ups.map(u=>[u]));if(kids)put('底下的單元',n(KID[d.id]||[]).slice(0,14));else for(const u of KID[d.id]||[])seen.add(u);
  if(drug)put('同類藥物',n(ups.flatMap(u=>KID[u]||[]).filter(u=>drug&&['drg','dcl'].includes(DIS[u].ty))).slice(0,14));
  // 有寫明關聯原因的一條一列
  const why=[...(rx?.related||[]),...(d.rel||[]).filter(x=>!KIN.has(x[1])).map(([u,k,t])=>[u,t||k])].map(([u,w])=>[to(u),w]).filter(([u])=>DIS[u]&&!seen.has(u)&&seen.add(u));
  // 考題裡一起出現的單元：一起當核心或次要的算共同出題，只在選項或需要鑑別時出現的算常放在一起比較
  const fam=famOf(d.id),W={},co={};for(const r of all)for(const[l,w]of[['P',9],['S',3],['D',2],['O',1]])for(const u of r[l])if(DIS[u]&&!fam.has(u)&&!ANC[d.id].has(u)){W[u]=(W[u]||0)+w;if(l==='P'||l==='S')co[u]=(co[u]||0)+1}
  const top=(f,k)=>Object.keys(W).filter(f).sort((a,b)=>W[b]-W[a]||cn(b)-cn(a)).slice(0,k);
  put('常一起出題',top(u=>co[u]>1,8).map(u=>[u,co[u]]));put('常放在一起比較',top(u=>!co[u]&&W[u]>1&&okTy(DIS[u],okTy(d,'dis')?'dis':'all'),6).map(u=>[u]));
  const T={};for(const r of all)for(const t of new Set(mains(r)))if(TOP[t]&&t!==me)T[t]=(T[t]||0)+1;const ch=Object.entries(T).sort((a,b)=>b[1]-a[1]);
  const h=G.slice(0,drug?3:2).map(grp).join('')+(why.length?`<h3>${drug?'相關疾病與觀念':'相關條目'}</h3><dl class="rel">${why.slice(0,10).map(([u,w])=>`<dt>${link(u)}</dt><dd>${E(w||'')}</dd>`).join('')}</dl>`:'')+G.slice(drug?3:2).map(grp).join('')
    +(ch.length?`<h3>${me?'也出現在這些章節':'所屬章節'}</h3>${lks(ch.slice(0,pg.st.mc?40:5).map(([t,k])=>['ch-'+t,SN[TOP[t].s][1]+'　'+tName(t),k]),' data-tab="k"')}${ch.length>5&&!pg.st.mc?`<button class="lk mr" data-a="st" data-k="mc" data-v="1">看全部 ${ch.length} 個章節</button>`:''}`:'');
  return ksec('rel','相關知識',h);
}
const grp=([t,a])=>`<h3>${t}</h3>${lks(a.map(([u,n])=>['disease-'+u,uname(u),n]))}`;

/* ── 五、教材閱讀位置 ── */
const pgBtn=(b,p,k,x)=>`<button class="kxpg" ${x}>${pgText(b,[p])}<small>${k} 題</small></button>`;
// 一本書一段：書名版次、章節、考題最常引用的頁
const bookRow=(b,ch,pg1)=>`<div class="kxrb"><p class="kxb1"><b lang="${b.lang==='en'?'en':'zh'}">${E(b.t)}</b><span>${E([b.ed||b.lb,b.yr].filter(Boolean).join('，'))}</span></p>${ch?`<p class="kxb2">${ch}</p>`:''}${pg1?`<p class="kxbp">${pg1}</p>`:''}</div>`;
// 先列考題最常引用的三本，其他的收合；R 是 [引用這本書的題數, 內容]
function bookTop(R){const A=R.filter(x=>x[1]),k=new Set([...A].sort((a,b)=>b[0]-a[0]).slice(0,3)),z=A.filter(x=>!k.has(x));return A.filter(x=>k.has(x)).map(x=>x[1]).join('')+(z.length?detL('bko',`其他教材（${z.length} 本）`,()=>z.map(x=>x[1]).join('')):'')}
const cites=(kb,b,L)=>L.filter(i=>kb.q[i]?.[2]?.some(x=>x[0]===b.i)).length;
// 章節與細項：ts 涵蓋的細項、L 題號
function bookSec(s,id,ts,L){
  const kb=KB[s],one=ts.length===1&&!!TOP[id],m=+id.split('-')[1],G=ts.map(t=>kb.guide[t]).filter(Boolean);
  const rows=bookTop(kb.books.map(b=>{
    const rd=one?G.flatMap(g=>(g.read||[]).filter(x=>x[0]===b.i)):[],pgs=topPg(kb,b,L,one?4:5),c=(b.same[m]||[]).map(x=>b.byN[x]);if(!rd.length&&!pgs.length&&(kb.books.length>2||!c.length))return[0,''];
    return[cites(kb,b,L),bookRow(b,rd.length?`${[...new Set(rd.map(x=>bkCh(b,x[1][0])).filter(Boolean).map(chTitle))].map(cmpTx).join('、')}　<em>${pgText(b,[...new Set(rd.flatMap(x=>x[1]))])}</em>`:c.length===1?`${cmpTx(chTitle(c[0]))}　<em>${chPages(b,c[0])}</em>`:c.length?`第 ${rng(c.map(x=>x.n))} 章`:'',pgs.length?'<span>考題最常引用</span>'+pgs.map(([p,k])=>pgBtn(b,p,k,`data-a="bkq" data-v="${b.u}-0-p${p}" data-t="${id}"`)).join(''):'')]}));
  const more=()=>`${one?kb.books.map(b=>{const rd=G.flatMap(g=>(g.read||[]).filter(x=>x[0]===b.i));return rd.length?`<h3>${E(b.s)}</h3><ul class="kxrl">${rd.map(([,ps,w])=>{const c=bkCh(b,ps[0]);return`<li><b>${pgText(b,ps)}</b><span>${c?cmpTx(chTitle(c)):''}</span><p>${E(w)}</p></li>`}).join('')}</ul>`:''}).join(''):`<p class="kxcb">${chBooks(id)}</p>`}`;
  const figs=one?G.flatMap(g=>g.figs||[]):[];
  return ksec('book','教材閱讀位置',rows&&`${rows}${figs.length?detL('fg',`優先看的圖表（${figs.length}）`,()=>`<ul class="kxrl kxfl">${figs.map(([bi,f,ps,w])=>{const b=kb.books[bi];return`<li><b lang="en">${E(f)}</b><span>${E(b.s)}　${pgText(b,ps)}</span><p>${E(w)}</p></li>`}).join('')}</ul>`):''}${!one||G.some(g=>g.read?.length)?detL('bkm','詳細閱讀說明',more):''}`);
}
// 藥物：條目本身的引用，加上考題最常引用的頁；其他單元：核心題的解析最常引用的頁
const citePg=(kb,b,L,p)=>p.length?'<span>考題最常引用</span>'+p.map(([x,k])=>pgBtn(b,x,k,`data-a="idl" data-v="${[...new Set(b.pq[x]||[])].filter(i=>L.includes(i)).join(' ')}" data-t="${E(b.s+' '+pgText(b,[x]))}"`)).join(''):'';
function unitBooks(d,all,rx,sb){
  if(rx){const kb=KB.pharm,Q=all.filter(r=>r.s==='pharm').map(r=>r.i);if(!rx.refs.length&&!rx.x?.length)return'';
    const G=new Map;for(const r of rx.refs)(G.get(r[0])||G.set(r[0],[]).get(r[0])).push(r);
    const rows=[...G].sort((x,y)=>bkPr(kb)(x)-bkPr(kb)(y)).map(([bi,L])=>{const b=kb.books[bi],by={};for(const r of L){const c=bkCh(b,r[1][0]);(by[c?chTitle(c):'附錄']??=[]).push(...r[1])}return bookRow(b,Object.entries(by).map(([c,ps])=>`${cmpTx(c)}　<em>${pgText(b,ps)}</em>`).join('<br>'),citePg(kb,b,Q,topPg(kb,b,Q,4)))}).join('');
    return ksec('book','教材閱讀位置',`${rows||'<p class="mute">教材沒有這個藥的專屬段落。</p>'}${detL('bkm','詳細引用',()=>`${rx.st==='p'?'':`<p class="fx kxgt"><span class="kxst kxs-${KST[rx.st][1]}">${KST[rx.st][0]}</span></p>`}${rx.refs.length?refBooks(kb,rx.refs):''}${rx.x?.length?`<h3>外部資料</h3>${extList(rx.x)}`:''}`)}`)}
  const h=bookTop(KBS.filter(s=>KB[s]).flatMap(s=>{const L=all.filter(r=>r.s===s).map(r=>r.i),kb=KB[s];return kb.books.map(b=>{const p=topPg(kb,b,L,4);return p.length?[cites(kb,b,L)+(s===sb?1e6:0),bookRow(b,[...new Set(p.map(x=>bkCh(b,x[0])).filter(Boolean).map(chTitle))].map(cmpTx).join('、'),citePg(kb,b,L,p))]:[0,'']})}));
  return ksec('book','教材閱讀位置',h);
}

/* ── 六、詳細考頻與跨科分析：預設收合 ── */
const heat=(v,max)=>!v?0:Math.min(6,Math.max(1,Math.ceil(v/max*6)));
// 出題方向 × 科目；只有一科時沒有比較的意義，改列各方向的題數
function facets(all){
  const v=all.filter(r=>r.f),F={};for(const r of v){const o=F[r.f]??={n:0};o.n++;o[r.s]=(o[r.s]||0)+1}
  const L=Object.entries(F).sort((a,b)=>b[1].n-a[1].n),ss=SUB.filter(s=>v.some(r=>r.s===s[0])),max=Math.max(1,...L.flatMap(([,o])=>ss.map(s=>o[s[0]]||0)));if(!L.length)return'';
  if(ss.length<2)return`<ul class="bars">${L.map(([k,o])=>`<li><button data-a="facet" data-k="${k}"><span class="nm">${FN[k]}</span>${mt(o.n/L[0][1].n)}<span class="n">${o.n}</span></button></li>`).join('')}</ul>`;
  return`<table class="fx1"><thead><tr><th scope="col"><span class="vh">出題方向</span></th>${ss.map(s=>`<th scope="col">${s[1]}</th>`).join('')}<th scope="col">合計</th></tr></thead><tbody>${L.map(([k,o])=>`<tr><th scope="row">${FN[k]}</th>${ss.map(s=>{const n=o[s[0]]||0;return`<td>${n?`<button class="c h${heat(n,max)}" data-a="facet" data-k="${k}" data-s0="${s[0]}" data-tip="${s[1]}，${FN[k]}：${n} 題" aria-label="${s[1]} ${FN[k]} ${n} 題">${n}</button>`:'<span class="z" aria-hidden="true"></span>'}</td>`}).join('')}<td><button class="c t" data-a="facet" data-k="${k}">${o.n}</button></td></tr>`).join('')}</tbody></table>`;
}
// 近幾年與全部年度的題數，以實際考試場次為單位，不受年度範圍影響
function winTable(core){
  const hi=Y.at(-1);if(!core.length)return'';
  const w=[[3,'近 3 年'],[5,'近 5 年'],[10,'近 10 年'],[Y.length,`全部 ${Y.length} 年`]].map(([k,n])=>{const ex=M.exams.filter(e=>e.y>hi-k),es=new Set(ex.map(e=>e.id)),a=core.filter(r=>es.has(r.e));return[n,a.length,new Set(a.map(r=>r.e)).size,ex.length]});
  return`<table class="tb"><thead><tr><th>期間</th><th class="r">題數</th><th class="r">考過場次</th><th class="r">出題率</th><th class="r">每場平均</th></tr></thead><tbody>${w.map(([n,q,e,x])=>`<tr><td>${n}</td><td class="r">${q}</td><td class="r">${e}／${x}</td><td class="r">${pct(e,x)}</td><td class="r">${(q/x).toFixed(1)}</td></tr>`).join('')}</tbody></table>`;
}
// o：by 各考次題數、q 點長條要用的條件、all 範圍內的題目、core 全部年度的題目、how 說明
const freqSec=o=>o.core.length?`<div data-sec="freq">${detL('fq',o.q.sub&&o.q.dis?`詳細考頻（${SN[o.q.sub][1]}）`:'詳細考頻與跨科分析',()=>{const multi=SUB.filter(s=>o.all.some(r=>r.s===s[0])).length>1;return`<h3>逐年題數</h3>${yearChart(o.by,o.q)}<h3>不同期間的比較</h3>${winTable(o.core)}${o.all.some(r=>r.f)?`<h3>${multi?'各科怎麼出題':'出題方向'}</h3>${facets(o.all)}`:''}<ul class="dots">${o.how.filter(Boolean).map(x=>`<li>${x}</li>`).join('')}<li>出題率是考過的場次除以總場次；109 年以前一年考兩次。期間比較不受考試年度設定影響。</li><li>題數是歷年統計，不代表下次一定會考。</li></ul>`},'fq')}</div>`:'';
const doneRow=id=>`<div class="fin"><span>讀完了，這一頁你覺得</span>${flagSeg(id)}</div>`;

/* ── 搜尋：教材章節與知識點 ──
   每個詞都要符合，可以落在同一筆的不同欄位；至少一個詞要在這一筆自己的文字裡，其餘才可以落在所屬章節或主要單元的名稱 */
const ctxN=(r,t)=>norm([TOP[t]?.name,CHAP[TOP[t]?.c]?.name,...(r?.P||[]).map(u=>DIS[u]?.zh+' '+DIS[u]?.en)].filter(Boolean).join(' ¦ '));
/* 符合幾個詞：a 在自己的文字裡、b 只在章節或單元名稱裡。all 每個詞都符合；d 是「直接符合」：每個詞都寫在自己的文字裡。
   其餘靠章節或單元名稱才湊齊的是「相關」，另外收在相關結果。例外：FIP 貓的「貓」本來就是 FIP 名稱的一部分，寫了 FIP 就算兩個詞都符合 */
const inNm=(o,x)=>o.ids.length>0&&o.ids.length<4&&o.ids.every(u=>hitT(DIS[u].nm.join(' ¦ '),x));
const fit=(T,n,c)=>{const O=[],X=[];for(const x of T)if(hitT(n,x))O.push(x);else if(c&&hitT(c(),x))X.push(x);const all=O.length>0&&O.length+X.length===T.length;return{a:O.length,b:X.length,all,d:all&&X.every(x=>O.some(o=>inNm(o,x)))}};
const findBk=q=>{const{T}=tk(q);return KBS.flatMap(s=>(KB[s]?.books||[]).filter(b=>b.toc!==0).flatMap(b=>b.ch.flatMap(c=>{const ct=c.N??=norm(chTitle(c)+' '+c.t);return[[c,-1,ct],...c.sec.map((x,j)=>[c,j,(c.sN??=[])[j]??=norm(x[1])]).filter(y=>c.sec[y[1]][0]<=2)].flatMap(([c,j,n])=>{const f=fit(T,n,()=>ct);return f.all?[{b,c,j,f,n:(j<0?b.cq[c.n]||[]:secQ(b,c,j)).filter(inYr()).length}]:[]})}))).sort((a,b)=>b.n-a.n)};
// 知識點的比對文字算一次就留著。主要單元取這個知識點主要考題裡過半都有的單元
function kpIdx(s){
  const K=KB[s];return K.kpx??=Object.entries(K.kp).map(([k,v])=>{let c;const t=kpTop(k);return{k,v,s,n:norm(v[0]+(KG.tt['K'+k]?' ¦ '+KG.tt['K'+k]:'')),c:()=>c??=ctxN({P:[...new Set(v[2].flatMap(i=>BY[i]?.P||[]))].filter(u=>v[2].filter(i=>BY[i]?.P.includes(u)).length*2>=v[2].length)},t)}});
}
/* 搜尋列出的知識點和點進去的那一列用同一個範圍：它所屬的科目與章節，題數才會相同。
   這個範圍沒有題目時，章節頁把它列在「其他章節或其他科也考過」，用六科合計，這裡也一樣；年度範圍內完全沒有題目的不列 */
const kpKnow=k=>{const x=know('K'+k,{s:kpSub(k),t:kpTop(k)});return knIn(x)?x:know('K'+k)};
const findKp=q=>{const{T}=tk(q),m=T.length>1;return KBS.flatMap(s=>KB[s]?kpIdx(s).flatMap(y=>{const f=fit(T,y.n,m&&y.c);if(!f.all)return[];const x=kpKnow(y.k);return x.L.length?[{...y,f,x}]:[]}):[]).sort((a,b)=>b.f.a-a.f.a||knCmp(a.x,b.x)).filter((y,i,a)=>!y.x.cs||a.findIndex(z=>z.x.k===y.x.k)===i)};   // 併進同一條共同知識、又用六科合計的只列一次
const kpOf=k=>{for(const s of KBS){const x=KB[s]?.kp[k];if(x)return x}};   // 知識點代碼各科不重複（藥理以外的科目前面有科目代碼）

/* ───────── 題目清單 ─────────
   cur 是目前頁面上的清單：L 題目、n 已畫出的題數、o 選項
   o.fam 單元（標示層級）、o.sim 同考點、o.set 校正清單（一律顯示答案）、o.sv 排序、o.end 清單結尾的內容、o.md 工具列放「瀏覽／練習」
   o.inl 知識內文裡原地展開的清單：固定列完整題目、答案用自己的開關（pg.st.ia）、不自動往下載；o.hd 第幾題前面要放小標
   整份清單的答案開關記在這一頁（pg.st.sa；內文裡的清單是 pg.st.ia），不帶到別的清單；校正清單預設顯示，練習沒有這個開關 */
const PER=20;let cur={L:[],n:0,o:{}},io=null;
const per=()=>cur.o.inl?8:PER,ansOn=()=>!pg.run&&!!(cur.o.inl?pg.st.ia:pg.st.sa??(cur.o.set||!!cur.o.mx));   // 這份清單目前顯示全部答案
const qcls=()=>`ql m-${pg.run?'prac':cur.o.inl?'fast':S.mode}`;
function qlist(L,o={}){
  cur={L,o,n:0};cur.n=Math.min(L.length,Math.max(per(),pg.n||0));
  if(!L.length)return`<div class="${qcls()}" id="ql">${empty(o.none||'沒有符合的題目。')}</div>`;
  return`<div class="${qcls()}" id="ql">${batch(0,cur.n)}</div><div id="qend">${endHTML()}</div>`;
}
function batch(a,b){
  const s=cur.L.slice(a,b),miss=[...new Set(s.map(r=>r.s))].filter(x=>!textDone[x]);
  if(miss.length){const c=cur;Promise.all(miss.map(loadText)).then(()=>{if(cur!==c)return;const e=$('#ql');if(e){e.innerHTML=batch(0,cur.n);if(pg.run)runUI();gaze();pg.fix?.()}},()=>{const e=$('#ql');if(e&&cur===c)e.innerHTML=empty('題目文字載入失敗，請檢查網路。','<button class="btn" data-a="retry">再試一次</button>')});return'<div class="sk" aria-label="題目文字載入中">'+'<i></i>'.repeat(4)+'</div>'}
  return s.map((r,k)=>(cur.o.hd?.[a+k]?`<h4 class="qhd">${cur.o.hd[a+k]}</h4>`:'')+card(r,a+k)).join('');
}
const endHTML=()=>cur.n<cur.L.length?`<button class="btn" data-a="mq">再顯示 ${Math.min(per(),cur.L.length-cur.n)} 題（剩 ${nf(cur.L.length-cur.n)} 題）</button>`:cur.o.end||'';
function moreQ(){
  if(cur.n>=cur.L.length||!$('#ql .q'))return;const a=cur.n;cur.n=Math.min(cur.L.length,a+per());pg.n=cur.n;
  $('#ql').insertAdjacentHTML('beforeend',batch(a,cur.n));$('#qend').innerHTML=endHTML();gaze();
}
// 捲到接近清單結尾就接著畫下一批
function watch(){gaze();io?.disconnect();const e=$('#qend');if(!e||cur.o.inl||!('IntersectionObserver'in window))return;io=new IntersectionObserver(x=>{if(x[0].isIntersecting){moreQ();io.unobserve(e);if(cur.n<cur.L.length)io.observe(e)}},{rootMargin:'1400px 0px'});io.observe(e)}
const qEl=i=>document.getElementById('q-'+i);
// 次要入口在標頭和選項下方各有一份，同一時間只看得到一份：對位置、還原焦點都要找看得到的那一顆
const see1=(e,q)=>{const L=e?[...e.querySelectorAll(q)]:[];return L.find(x=>x.getClientRects().length)||L[0]};
const redraw=i=>{const e=qEl(i);if(!e||!BY[i])return;const pv=e.querySelector('.pv')?.open,kb=e.classList.contains('kb'),a=document.activeElement,f=e.contains(a)&&keyOf(a);e.outerHTML=card(BY[i],cur.L.indexOf(BY[i]));const n=qEl(i);if(pv!=null&&n?.querySelector('.pv'))n.querySelector('.pv').open=pv;if(kb)n?.classList.add('kb');if(f)see1(n,f)?.focus({preventScroll:true})};   // 重畫後焦點留在同一顆按鈕
// 只換答案的顯示狀態：沒有作答也沒有開著面板時不必重畫整張題卡，圖片不會閃
function syncQ(i){const e=qEl(i);if(!e)return;if(lv0(i)||e.querySelector('.pn'))return redraw(i);e.classList.toggle('dn',shown(i));e.classList.remove('hd');footUp(i)}
/* 作答之前看過答案：單題按了顯示答案、解析或 Claude 解析，或整份顯示答案時選項真的出現在畫面上。
   整份顯示時只算看得到的題目，還沒捲到的不算，別的清單也不受影響 */
function peek(i){
  if(live[i]||seen[i]||mxIs(i)||!BY[i])return;seen[i]=Date.now();keepAtt();
  if(pg.run){markRun(i,'v','v');runUI()}if(!ansOn())footUp(i);
}
// 前題的答案寫在這一題上方，這一題一顯示答案，前題也算看過
const spoil=i=>{if(shown(i)&&qEl(i)?.querySelector('.pv')?.open)for(const y of prevs(TXT[i]))peek(y.i)};
// 更新標頭兩顆按鈕的狀態（原地換，焦點不會掉），並重畫選項下方那一塊
function footUp(i){
  const e=qEl(i),z=e?.querySelector('.qz');if(!z)return;const on=shown(i),a=e.querySelector('.qh [data-a=ans1]');
  ansSet(a,on);e.querySelector('.qh [data-a=kb]')?.setAttribute('aria-expanded',!!pg.op[i]?.kb);
  const h=footHTML(BY[i]);if(!z.firstChild&&h==='<div class="qz"></div>')return;
  const f=z.contains(document.activeElement)?document.activeElement.dataset:null;z.outerHTML=h;if(f?.a)e.querySelector(`.qz [data-a="${f.a}"]${f.v!=null?`[data-v="${f.v}"]`:''}`)?.focus({preventScroll:true})
}
const eye='IntersectionObserver'in window?new IntersectionObserver(L=>{for(const x of L){const i=x.isIntersecting&&x.target.closest('.q')?.dataset.i;if(i&&shown(i)){peek(i);spoil(i);eye.unobserve(x.target)}}}):null;
function gaze(){eye?.disconnect();if(ansOn())for(const q of $$('#ql .q.dn')){const i=q.dataset.i;if(live[i]||seen[i]||mxIs(i))continue;if(eye)eye.observe(q.querySelector('.qo'));else peek(i)}}
// 收合會透露答案的面板；筆記留著
const shut=o=>{o.kb=o.ex=o.tg=0;o.ka={}};
// 操作題卡裡的東西時，按鈕（s）留在畫面上原來的高度，焦點也留著
function stay(i,s,f){const g=()=>see1(qEl(i),s),y=g()?.getBoundingClientRect().top;f();const e=g();if(!e)return;if(y!=null){const d=e.getBoundingClientRect().top-y;if(Math.abs(d)>1){lockDir();scrollBy(0,d)}}e.focus({preventScroll:true})}
// 回到這一題的開頭；題目開頭本來就看得到時不動
function toHead(i){const e=qEl(i);if(!e)return;const y=e.getBoundingClientRect().top,p=padTop();if(y<p||y>innerHeight*.7){lockDir();scrollTo(0,Math.max(0,y+scrollY-p-8))}}
// 雲端紀錄到齊後，只重畫有紀錄且不在操作中的題卡
function refreshCards(){for(const q of $$('.q'))if(q.dataset.g!==sg(q.dataset.i)&&!q.querySelector('textarea:focus,input:focus,select:focus'))redraw(q.dataset.i);tally()}
const doneText=L=>{const d=L.map(r=>get('ans',r.i)).filter(Boolean);return d.length?`做過 ${nf(d.length)} 題，答對 ${pct(d.filter(a=>a.k).length,d.length)}`:''};
const tally=()=>{const e=$('#done');if(e)e.textContent=doneText(cur.L)};
// 在知識內文裡作答後，只更新那一列的掌握度，不重畫整頁
function knMark(){const li=$('.kn.o[data-k^="K"],.kn.o[data-k^="X"]',view);if(!li)return;const k=li.dataset.k,lv=kpLevel(XK[k]?xCodes(k).length?XK[k][2]:[]:KPI[k.slice(1)]||[]).lv,q=$('.kn1 .kq',li);q.querySelector('em')?.remove();if(lv)q.insertAdjacentHTML('afterbegin',`<em>${dot(lv)}${MLV[lv][1]}</em>`)}

/* 清單上方的工具列。使用方式只有兩種：瀏覽題目（這份清單）、練習作答（選好題目後逐題做）。
   整份清單的答案用同一顆按鈕開關；只看題幹、字級、間距放在閱讀設定 */
const allBtn=(a,on)=>`<button class="cbtn an" data-a="${a}" aria-pressed="${!!on}">${ic(on?'eyeo':'ey')}<span>${on?'隱藏':'顯示'}全部答案</span></button>`;
const qtool=()=>`<div class="qt${cur.o.md?' m2':''}${S.mode==='stem'?' st':''}" id="qt">${cur.o.md&&cur.L.length?`<div class="seg md" role="group" aria-label="使用方式"><button data-a="shut" aria-pressed="true">瀏覽題目</button><button data-a="prac" aria-pressed="false" aria-haspopup="dialog">練習作答</button></div>`:''}${cur.o.kt?`<button class="cbtn tbk" data-a="tab" data-v="k" aria-label="切回知識重點">${ic('book')}<span>重點</span></button>`:''}${cur.L.length>1?allBtn('ans',ansOn()):''}${S.mode==='stem'?`<button class="cbtn" data-a="allx" aria-pressed="${!!pg.allx}">${pg.allx?'全部收合':'全部展開'}</button>`:''}<span class="gap"></span>${sortSel()}${ib('aa','aa','閱讀設定','',' aria-haspopup="dialog"')}</div>`;
// 排序：cur.o.sv 目前的排序、cur.o.srt 可選的項目。桌機是選單，手機只留圖示
const SRT=[['new','新到舊'],['old','舊到新'],['rand','隨機']];
const sortSel=()=>{const o=cur.o,a=o.srt||SRT;return o.sv&&cur.L.length>1?`<label class="fs srt${o.sv!==a[0][0]?' on':''}" title="排序"><span class="vh">排序</span>${ic('sort')}<select data-s="qsort">${a.map(x=>opt(x[0],x[1],o.sv)).join('')}</select></label>`:''};
const qblock=(L,o)=>{const q=qlist(L,o);return qtool()+q};
// 切換模式或答案時，畫面上的第一題留在原來的位置
const padTop=()=>{const e=$('#qt');if(!e)return(phone.matches&&!root.classList.contains('dw')?52:0)+($('.tabs.stk',view)?.offsetHeight||0);const r=e.getBoundingClientRect();return r.top<200&&!root.classList.contains('dw')?Math.max(0,r.bottom):0};
function anchor(){const t=padTop()+6,q=$$('#ql .q').find(e=>e.getBoundingClientRect().bottom>t+14);return q?{i:q.dataset.i,d:q.getBoundingClientRect().top}:null}
const hold=a=>{const e=a&&document.getElementById('q-'+a.i);if(e){lockDir();scrollTo(0,scrollY+e.getBoundingClientRect().top-a.d)}};
const still=()=>{const a=anchor(),s=!a&&scrollY>0?spot():null;return()=>{a?hold(a):s&&toSpot(s);tocTick()}};
function modeUI(){
  const e=$('#ql');if(!e)return;const a=anchor(),near=e.getBoundingClientRect().top<innerHeight*.5;e.className=qcls();const t=$('#qt');if(t)t.outerHTML=qtool();const r=$('#runbar');if(r&&pg.run)r.outerHTML=runBar();rePop();if(near)hold(a);gaze();
}

/* ───────── 分類說明與修改 ───────── */
// 為什麼這樣分：每個層級的意思＋這題的備註＋校正前的標記
function why(r){
  const w=WHY?.[r.i],was=OLD&&(OLD[r.i]||[[],[]]),l=LV.filter(([k])=>r[k].length).map(([k,n,t])=>`<dt>${n}</dt><dd>${r[k].map(u=>cmpTx(uname(u))+(r.rc?.[u]&&r.b[k].includes(u)?`（信心：${r.rc[u]}）`:'')).join('、')}<small>${t}</small></dd>`).join('');
  // 其他章節是怎麼來的：核心單元在那一科就屬於這一章，或逐題指定
  const by=(k,t)=>{const u=r.P.find(u=>DIS[u].tp?.includes(t));return!r.b[k].includes(t)?'你加的':u?`核心單元「${E(uname(u))}」在${SN[TOP[t].s][1]}屬於這一章`:'逐題指定'},c=[['T','也屬於'],['U','次要章節']].map(([k,n])=>r[k].map(t=>`<dt>${n}</dt><dd>${cmpTx(topKey(TOP[t]))}<small>${by(k,t)}</small></dd>`).join('')).join(''),og=orgs(r).map(k=>M.organs[k]).join('、');
  return`<dl class="why">${c}${og?`<dt>器官系統</dt><dd>${og}</dd>`:''}${l||'<dt>單元</dt><dd>沒有對應的單元</dd>'}${w?.X?`<dt>移除</dt><dd>${w.X.map(uname).map(cmpTx).join('、')}<small>舊標記是關鍵字誤判，題目沒有考到</small></dd>`:''}${w?.n?`<dt>備註</dt><dd>${E(w.n)}</dd>`:''}${r.v&&was?`<dt>校正前</dt><dd>主角 ${was[0].map(uname).map(cmpTx).join('、')||'無'}；提及 ${was[1].map(uname).map(cmpTx).join('、')||'無'}</dd>`:''}</dl>`;
}
function fillLists(){if($('#dislist').childElementCount)return;$('#dislist').innerHTML=DL.map(d=>`<option value="${E(d.zh)}">`).join('');$('#toplist').innerHTML=M.topics.map(t=>`<option value="${E(topKey(t))}">`).join('')}
function editor(r){
  fillLists();if(r.v&&!(WHY&&OLD))Promise.all([lazy('why'),lazy('old')]).then(()=>{if(pg.op[r.i]?.ed&&!busyEdit())redraw(r.i)});
  const G=[];for(const c of Object.values(CHAP))if(c.s===r.s)for(const t of c.topics){const n=inSec(t)?c.name+' › '+t.gn:c.name;if(G.at(-1)?.n!==n)G.push({n,t:[]});G.at(-1).t.push(t)}
  const i=r.i,ch=(k,n)=>r[k].map(t=>`<button class="chip rm" data-a="delc" data-k="${k}" data-v="${t}" aria-label="移除${n}：${E(topKey(TOP[t]))}"><small>${n}</small><span>${cmpTx(topKey(TOP[t]))}</span>${ic('x')}</button>`).join(''),lvs=(u,l)=>sel(`data-lv="${i}" data-u="${u}" aria-label="${E(uname(u))} 的關聯層級"`,LV.filter(x=>x[0]!=='M'||l==='M').map(x=>opt(x[0],x[1],l)).join('')+'<option value="">移除</option>');
  const rel=[...ALL].flatMap(l=>r[l].map(u=>`<li><span>${cmpTx(DIS[u].zh)}</span>${lvs(u,l)}</li>`)).join(''),h=P.ov[i]?.h||[];
  return`<div class="ed"><h5>為什麼這樣分</h5>${why(r)}
  <h5>修改分類</h5><p class="note">改了之後，章節和單元的題數會一起更新。你的修改優先，以後重新校正也不會蓋掉。</p>
  <label class="lb" for="et-${i}">主要章節</label>${sel(`id="et-${i}" data-et="${i}"`,G.map(g=>`<optgroup label="${E(g.n)}">${g.t.map(t=>opt(t.id,t.name,r.t)).join('')}</optgroup>`).join(''))}
  <div class="chips">${ch('T','也屬於')}${ch('U','次要章節')}</div>
  <div class="fld"><input type="text" list="toplist" id="ec-${i}" placeholder="輸入章節名稱，六科都可以" aria-label="加入章節">${sel(`id="ek-${i}" aria-label="章節的層級"`,'<option value="T">也屬於（主要）</option><option value="U">次要章節</option>')}<button class="btn sm" data-a="addc">加入章節</button></div>
  <p class="lb">單元與關聯層級</p><ul class="rl">${rel||'<li class="mute">沒有對應的單元</li>'}</ul>
  <div class="fld"><input type="text" list="dislist" id="ed-${i}" placeholder="疾病、病原、藥物或其他單元" aria-label="加入單元">${sel(`id="el-${i}" aria-label="關聯層級"`,LV.slice(0,5).map(x=>`<option value="${x[0]}">${x[1]}</option>`).join(''))}<button class="btn sm" data-a="addd">加入單元</button></div>
  <label class="lb" for="ep-${i}">考點名稱（同名的題目會歸成同一組）</label><input type="text" id="ep-${i}" data-ep="${i}" value="${E(r.p)}" placeholder="例如：FIP 的病變">
  <p class="lb">動物</p><div class="ans">${Object.entries(AN).map(([k,n])=>`<label class="chk"><input type="checkbox" data-an="${i}" value="${k}"${r.an.includes(k)?' checked':''}>${n}</label>`).join('')}</div>
  <label class="lb" for="ef-${i}">回報待確認（寫下疑問，會列進待確認清單；清空就取消）</label><input type="text" id="ef-${i}" data-ef="${i}" value="${E(r.fl)}" placeholder="例如：官方答案與課本不同">
  ${r.ed?`<p class="mo"><button class="btn sm" data-a="undo">還原成修改前的分類</button></p>`:''}
  ${h.length?`<details class="hist"><summary>修改紀錄（${h.length}）</summary><ul>${[...h].reverse().map(x=>`<li><span class="mute">${new Date(x.at).toLocaleString('zh-TW',{hour12:false})}</span>　${E(x.c)}</li>`).join('')}</ul></details>`:''}</div>`;
}

/* ───────── Claude 解析：只在使用者按下時才執行，做過就存起來 ───────── */
let sample=null;const running={};
async function explain(i){
  const r=BY[i],q=TXT[i],o=op(i);if(get('ex',i)||running[i])return;running[i]=1;
  const set=t=>{o.txt=t;const b=document.getElementById('ex-'+i);if(b)b.textContent=t};set('解析中');
  const ans=q.a==='*'?'官方公告一律給分':q.a.split('').join(' 或 ');
  const prompt=`你是臺灣獸醫師國考的解題老師。請用臺灣繁體中文解析下面這題，專有名詞附英文。\n科目：${SN[r.s][2]}\n${prevs(q).map(x=>`前題：${x.q}（答案：${ansText(x)}）\n`).join('')}題目：${q.q}\n${q.o.map((t,k)=>`(${LET[k]}) ${t||'（圖片）'}`).join('\n')}\n官方答案：${ans}\n${q.g?.length||q.oi||prevs(q).some(x=>x.g)?'（原題附圖，你看不到圖，請說明這一點並依文字解析。）\n':''}${isNg(r)?'這是反向題，要選的是錯誤或不符合的項目；請寫出錯誤敘述修正後的正確說法。\n':''}\n要求：先用一兩句說明正解的理由，再逐一說明其他選項錯在哪裡，最後用一句點出這題要記住的重點。總長 300 字以內，純文字，不用 Markdown 符號。若你認為官方答案有爭議或現行資料已改變，直接指出。`;
  try{const a=await sample(prompt,{onText:({text})=>set(text)});set(a.text);if(!a.truncated)put('ex',i,a.text)}
  catch(e){set(e?.code==='not_granted'?'你沒有允許這個頁面使用 Claude，因此無法產生解析。重新整理頁面後可再次允許。':e?.code==='rate_limited'?'目前使用量已達上限，稍後再試。':'解析沒有成功，請再按一次。')}
  delete running[i];
}

/* ───────── 練習 ─────────
   一次練習存成一筆，換裝置或關掉再開都能接著做：t 名稱、h 從哪一頁來、ids 題目、i 目前第幾題。
   a 是這次的答案，每題一個字、沒作答是 -；存成字串，雲端合併欄位時才不會混到上一次的答案。
   v 是作答前就看過答案的題目，寫法和 a 相同（v＝看過）；這些題不算進答對與題數。舊的練習沒有 v，當作都沒看過 */
const run=()=>P.rd.x?.p,saveRun=o=>putB('rd','x','p',{...run(),...o,at:Date.now()});
const runN=r=>[...r.a||''].filter(c=>c!=='-').length,runA=r=>Object.fromEntries((r.ids||[]).map((i,k)=>[i,r.a?.[k]]).filter(x=>x[1]&&x[1]!=='-'));
const runV=r=>(r.ids||[]).filter((i,k)=>r.v?.[k]==='v'&&!/[A-E]/.test(r.a?.[k]||'')).length,runSt=(r,k)=>/[A-E]/.test(r.a?.[k]||'')?'a':r.v?.[k]==='v'?'v':'';   // 每題的狀態：a 有效作答、v 已看答案、空字串 還沒作答
const markRun=(i,k,c,o={})=>{const r=run(),n=r?.ids?.indexOf(i)??-1;if(n<0)return;const s=(r[k]||'').padEnd(r.ids.length,'-');if(s[n]!==c||Object.keys(o).length)saveRun({[k]:s.slice(0,n)+c+s.slice(n+1),...o})};
const runLeft=()=>{const r=run();return r&&!r.done&&r.ids?.length&&runN(r)+runV(r)<r.ids.length?r:null};
function startRun(t,h,L){if(!L.length)return;const ids=L.slice(0,400).map(r=>r.i);for(const i of ids){delete live[i];delete seen[i]}keepAtt();putB('rd','x','p',{t,h,ids,i:0,a:'-'.repeat(ids.length),v:'-'.repeat(ids.length),done:0,at:Date.now()});if(pg.b==='practice'){pg.op={};render();scrollTo(0,0)}else nav('practice')}
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
// 打開練習時，把這次作答的狀態和練習紀錄對齊：有效作答以練習紀錄為準；離開練習時在別頁作答或看過答案的，補進還沒做的題目。
// 只補比練習紀錄新的（at），另一台裝置剛按過重作的題目才不會被這台舊的狀態蓋回去
function runSync(){
  const r=run(),n=r.ids.length,a=[...(r.a||'').padEnd(n,'-')],v=[...(r.v||'').padEnd(n,'-')];
  r.ids.forEach((i,k)=>{
    if(a[k]!=='-'){if(!r.done||!live[i]){live[i]=a[k];delete seen[i]}}
    else if(r.done)return;
    else if(live[i]&&!seen[i]&&get('ans',i)?.t>r.at)a[k]=live[i];
    else if(v[k]==='v')seen[i]??=1;
    else if(seen[i]>r.at)v[k]='v';
    else{delete live[i];delete seen[i]}
  });
  keepAtt();const A=a.join(''),V=v.join('');if(!r.done&&(A!==r.a||V!==(r.v||'-'.repeat(n))))saveRun({a:A,v:V});
}
function practice(){
  if(!run()?.ids?.length)return`<div class="in narrow pr"><h1 class="prt">練習</h1><div class="empty"><p>目前沒有進行中的練習。</p><a class="btn key" href="#learn">從科目學習開始</a></div></div>`;
  pg.run=1;runSync();const r=run(),L=r.ids.map(i=>BY[i]).filter(Boolean);
  return`<div class="in narrow pr"><h1 class="prt">${cmpTx(r.t)}</h1>${runBar()}<div id="runq">${runBody(L,r)}</div></div>`;
}
function runBar(){const r=run(),a=Object.entries(runA(r)),n=a.length,v=runV(r),k=a.filter(([i,v])=>TXT[i]?isOk(TXT[i],v):!!get('ans',i)?.k).length;return`<div class="runbar" id="runbar"><p><b>${n}</b>／${r.ids.length} 題${n||v?`<span class="mute">${[n?`答對 ${k}`:'',v?`已看答案 ${v}`:''].filter(Boolean).join('・')}</span>`:''}</p>${seg('one','作答方式',[[1,'逐題'],[0,'連續']],S.one?1:0)}${ib('aa','aa','閱讀設定','',' aria-haspopup="dialog"')}${mt((n+v)/r.ids.length,'w')}</div>`}
// 作答、看答案、重作之後，進度、答對數與下一題按鈕立即跟著改；結果頁也一樣
function runUI(){const r=run(),L=r?.ids?.map(i=>BY[i]).filter(Boolean),b=$('#runbar'),n=$('#rnav'),s=$('#rsum');if(!r)return;if(b)b.outerHTML=runBar();if(n)n.outerHTML=runNav(L,r,Math.min(r.i||0,L.length-1));if(s)s.outerHTML=runSum(L,r)}
function runBody(L,r){
  if(r.done)return runEnd(L,r);
  if(!S.one)return qlist(L)+`<p class="mo"><button class="btn key" data-a="rend">看結果</button></p>`;
  const i=Math.min(r.i||0,L.length-1),q=L[i];cur={L:[q],n:1,o:{}};
  return`<div class="${qcls()}" id="ql">${batch(0,1)}</div>${runNav(L,r,i)}`;
}
const runNav=(L,r,i)=>`<div class="rnav" id="rnav"><button class="btn" data-a="rgo" data-v="${i-1}"${i?'':' disabled'}>${ic('back')}上一題</button><span>${i+1}／${L.length}</span>${i<L.length-1?`<button class="btn${live[L[i].i]||seen[L[i].i]?' key':''}" data-a="rgo" data-v="${i+1}">下一題${ic('right')}</button>`:`<button class="btn key" data-a="rend">看結果</button>`}</div>`;
function runEnd(L,r){
  const a=runA(r),n=runN(r),need=[...new Set(L.map(x=>x.s))].filter(s=>!textDone[s]);if(need.length){Promise.all(need.map(loadText)).then(()=>render(true));return wait('題目文字載入中')}
  const bad=L.filter(x=>a[x.i]&&!isOk(TXT[x.i],a[x.i]));
  return`${runSum(L,r)}${bad.length?`<h2>答錯的題目</h2>${qlist(bad)}`:n?'<p class="mute">這次全部答對。</p>':''}`;
}
function runSum(L,r){
  const a=runA(r),n=runN(r),v=runV(r),bad=L.filter(x=>a[x.i]&&!isOk(TXT[x.i],a[x.i])),k=n-bad.length,left=L.length-n-v,back=pname(r.h);
  return`<section class="rend" id="rsum"><p class="big">答對 <b>${k}</b>／${n} 題${n?`<span>${pct(k,n)}</span>`:''}</p>${v?`<p class="mute">已看答案 ${v} 題，不列入成績與作答紀錄。</p>`:''}${left>0?`<p class="mute">還有 ${left} 題沒作答。<button class="lk" data-a="rback">接著做</button></p>`:''}<div class="acts">${bad.length?`<button class="btn key" data-a="ragain">再練答錯的 ${bad.length} 題</button>`:''}${r.h&&back?`<a class="btn" href="#${r.h}">回到${E(back)}</a>`:'<a class="btn" href="#home">回首頁</a>'}</div></section>`;
}

/* ───────── 主要功能：側邊欄、底部導覽共用；其他頁面收在次要導覽 ───────── */
const NAV=[['learn','科目學習','toc','科目'],['disease','知識庫','book','知識庫'],['bank','題庫練習','paper','題庫'],['mock','正式模考','watch','模考'],['review','我的複習','note','複習']];
const seekHTML=()=>`<a class="seek" href="#search">${ic('search')}<span>搜尋疾病、藥物、觀念或題號</span><kbd>/</kbd></a>`;
/* ───────── 首頁：繼續上次 → 今日建議 → 六科 → 待複習 ─────────
   一個畫面只有一個實心按鈕：有紀錄時是「繼續」，沒有紀錄時是今日建議的「閱讀」。 */
// 這一頁在哪一科哪一章，首頁與最近閱讀用
function whereOf(h){
  const c=h.startsWith('ch-'),id=h.slice(c?3:8);
  if(c)return node(id)?[SN[node(id).s][1],...chain(id).slice(0,-1).map(k=>noNo(node(k).name))].join(' › '):'';
  const w=unitCh('')[id]?.[0]?.[0];return DIS[id]?w?[SN[CHAP[w].s][1],noNo(CHAP[w].name)].join(' › '):kindOf(DIS[id]):'';
}
const hName=h=>h.startsWith('ch-')?node(h.slice(3))?tName(h.slice(3)):'':DIS[h.slice(8)]?uname(h.slice(8)):'';
// 上次學到哪裡：最近閱讀，加上還沒做完的練習，新的在前
function lastL(){
  const r=runLeft(),A=visits().map(v=>({h:v.h,t:hName(v.h),w:whereOf(v.h),x:v.x,at:v.at})).filter(x=>x.t);
  if(r)A.push({h:'practice',t:r.t,w:'練習作答',at:r.at});return A.sort((a,b)=>b.at-a.at);
}
// 上次停在哪個頁籤，或練習做到第幾題
const lastD=x=>{if(x.h==='practice'){const r=run();return`做了 ${runN(r)+runV(r)}／${r.ids.length} 題`}const id=x.h.slice(3);return x.x==='q'?'歷屆考題':x.h.startsWith('ch-')&&kName(id,filtered({...F0,topic:id}))||'知識重點'};
const contA=(x,c,t)=>`<a class="${c}" href="#${x.h}" data-c="1">${t}</a>`;
const unitH=h=>h?.startsWith('disease-')?h.slice(8):h?.startsWith('ch-')?twins().T2U[h.slice(3)]||'':'';
function home(){
  const L=lastL(),x=L[0],rec=suggest(unitH(x?.h)),A=recs('ans',()=>1),bad=A.filter(y=>!y[1].k).length,td=todoN(A);
  return`<div class="in home"><h1 class="vh">獸醫國考考點庫</h1>${seekHTML()}${mxCont()}
  ${x?`<section class="hc"><h2>繼續上次學習</h2><div class="hc1"><div class="tx"><p class="hw1">${cmpTx(x.w)}</p><p class="hn">${contA(x,'',cmpTx(x.t))}</p><p class="mute">${lastD(x)}・${ago(x.at)}</p></div>${contA(x,'btn key',x.h==='practice'?'繼續練習':'繼續')}</div>
  ${L.length>1?det('hist','其他最近閱讀',`<ul class="ix">${L.slice(1,6).map(y=>`<li><a href="#${y.h}" data-c="1"><span class="tx"><b>${cmpTx(y.t)}</b><small>${cmpTx(y.w)}</small></span><span class="ty">${ago(y.at)}</span></a></li>`).join('')}</ul><a class="lk mr" href="#review-recent">看完整紀錄</a>`):''}</section>`:''}
  ${rec?`<section class="rec" id="rec">${recHTML(rec,!x)}</section>`:''}
  <section><h2>六科學習</h2><nav class="s6" aria-label="六科">${SUB.map(s=>`<a href="#learn-${s[0]}" class="s-${s[0]}">${s[1]}</a>`).join('')}</nav></section>
  ${bad||td.k||td.u?`<section><h2>待複習</h2><ul class="menu">${td.k||td.u?`<li><a href="#review-kp">${ic('toc')}<span class="tx"><b>待複習知識</b><small>${td.d}</small></span><span class="n">${td.n}</span>${ic('right')}</a></li>`:''}${bad?`<li><a href="#review-wrong">${ic('wrong')}<span class="tx"><b>錯題本</b><small>上次答錯，再次答對就移出</small></span><span class="n"><b>${nf(bad)}</b> 題</span>${ic('right')}</a></li>`:''}</ul></section>`:''}</div>`;
}
/* 今日建議：只用現成的考頻、錯題與閱讀紀錄計算，不呼叫 AI。ex 是「繼續上次」那一個，不重複推薦。
   分數＝出題率＋近五年出題率，加上最近答錯、標了待加強、還沒讀過；三天內讀過或標「熟了」的往後排 */
let skip=0;
function suggest(ex){
  const C=counts(),pr=progress('u'),now=Date.now(),hi=EX.at(-1).y,e5=EX.filter(e=>e.y>hi-5),at={},bad={};
  for(const v of visits())if(v.h.startsWith('disease-'))at[v.h.slice(8)]=v.at;
  for(const[r,a]of ansRows())if(!a.k&&now-a.t<45*day)for(const u of r.P)bad[u]=(bad[u]||0)+1;
  const min=Math.min(6,EX.length),L=DL.filter(d=>d.id!==ex&&!MG[d.id]&&!['org','spc','law','pat'].includes(d.ty)&&C[d.id].own>=min&&d.c.length).map(d=>{
    const c=C[d.id],f=nEx(c.by)/EX.length,k5=e5.filter(e=>c.by[e.id]).length,m=um(d.id),p=pr[d.id]||[0,0],t=at[d.id],b=bad[d.id]||0,flag=m?.f===1;
    let s=f*60+k5/e5.length*40+Math.min(b,4)*16+(flag?40:0)+(t?0:12);if(m?.f===2)s-=200;if(t&&now-t<3*day)s-=70;if(p[0]>=c.own*.6&&p[1]>=p[0]*.8)s-=50;
    return{d,s,c,k5,b,t,flag,own:b>1||flag};
  }).sort((a,b)=>b.s-a.s);
  if(!L.length)return null;const pers=L[0].own,n=Math.min(pers?8:12,L.length),x=L[((pers?0:Math.floor(now/day))+skip)%n];
  x.why=x.flag?'你標了待加強':x.b>1?`最近答錯 ${x.b} 題`:x.t?`上次讀是${ago(x.t)}`:x.k5>=e5.length*.6?`近 ${e5.length} 場考了 ${x.k5} 場，還沒讀過`:'常考，還沒讀過';return x;
}
const recHTML=(x,k)=>{const u=`href="#disease-${x.d.id}" data-tab="k"${x.c.own<x.c.all?'':''}`;return`<h2>今日建議</h2><div class="hc1"><div class="tx"><p class="hn"><a ${u}>${cmpTx(uname(x.d.id))}</a></p><p class="mute">${x.why}</p></div><div class="acts"><a class="btn${k?' key':''}" ${u}>閱讀</a><button class="btn" data-a="run5" data-v="${x.d.id}">做 5 題</button><button class="btn pl" data-a="skip">換一個</button></div></div>`};

/* ───────── 全站搜尋 ─────────
   完整題號 → 原題；名稱 → 單元；好幾個詞 → 最符合的具體知識點；其餘依名稱、知識、內文、題目文字的順序。
   排序先看符合的程度，考頻只在程度相同時才用 */
// 單元比對用的名稱與欄位，第一次搜尋時才算；分類或名稱有變時 unitText 會清掉
const uN=d=>{if(d.N)return d.N;const f=x=>norm(x||'');synM();return d.N={b:f(uname(d.id)),z:f(d.zh),e:f(d.en),a:[...new Set([...d.al.map(f),...d.nm||[]])],r:f(d.la),p:f(d.lp)}};
// 名稱、縮寫、別名完全相同 > 名稱開頭 > 別名開頭 > 名稱含有 > 英文字首 > 別名含有 > 相關詞；同分看題數，疾病優先
function uScore(d,q){
  const N=uN(d),i=/^[a-z0-9]/.test(q);
  if(N.b===q||N.z===q||N.a.includes(q)||N.e===q)return 100;if(N.z.startsWith(q))return 86;if(N.a.some(a=>a.startsWith(q)))return i&&q.length<3?40:74;
  if(N.z.includes(q))return 66;if(i&&q.length<3)return 0;if((' '+N.e).includes(' '+q))return 60;if(N.a.some(a=>a.includes(q)))return 48;if(N.e.includes(q))return 40;
  if(N.r.includes(q))return 26;return N.p.includes(q)?20:0;
}
// 單元自己的物種與類型；uMeta 再加上所屬章節與上層單元，靠後面這些才符合的算相關
const uOwn=d=>d.N.o??=norm([d.g,d.k,M.kinds?.[d.ty||'dis']].filter(Boolean).join(' ¦ '));
const uMeta=d=>d.N.m??=norm([d.g,d.k,M.kinds?.[d.ty||'dis'],...(unitCh('')[d.id]||[]).slice(0,2).map(x=>CHAP[x[0]]?.name),...(d.up||[]).map(u=>DIS[u]?.zh)].filter(Boolean).join(' ¦ '));
const RXL={...Object.fromEntries(RXF),pearls:'重點',confuse:'易混淆比較'};
// 單元的內文，一段一筆；好幾個詞要落在同一段才算，不把同一單元裡互不相關的段落湊在一起
function uSec(d){
  if(d.N.s&&(d.N.s.rx||!RXD?.[d.id]))return d.N.s;const L=d.c.map(([l,x])=>[l,x]),x=RXD?.[d.id];
  if(x)for(const k in RXL)for(const t of[].concat(x[k]||[]))L.push([RXL[k],t]);
  if(x)for(const t of x.confuse||[])L.push([RXL.confuse,t.join('：')]);
  const o=L.filter(y=>typeof y[1]==='string'&&!(y[0]===RXL.confuse&&!y[1].includes('：'))).map(([l,t])=>({l,t,n:norm(l+' '+t)}));o.rx=!!x;return d.N.s=o;
}
// 一個詞和單元名稱的關係：詞本身照 uScore，同義說法要在名稱裡出現才算
const uTok=(d,x)=>{const v=uScore(d,x.t);if(v>=66||x.A.length<2)return v;const N=d.N,n=N.j??=[N.z,N.e,...N.a].join(' ¦ ');return x.A.some((a,i)=>i&&at(n,a)>=0)?Math.max(v,62):v};
function uMulti(d,T){
  uN(d);const nm=[],rest=[];for(const x of T){const v=uTok(d,x);if(v>=40)nm.push(v);else rest.push([x,v])}
  if(!nm.length)return null;const base=Math.min(...nm);if(!rest.length)return{s:base-8};
  const o=uOwn(d),m=uMeta(d),r1=rest.filter(([x])=>!hitT(o,x)).map(x=>x[0]),r2=rest.filter(([x,v])=>!v&&!hitT(m,x)).map(x=>x[0]),f=r2.length?0:Math.min(...nm,76)-12;   // f 名稱加上類型、章節就齊了
  if(!r1.length)return{s:f,f};const pick=R=>{const sc=uSec(d).filter(y=>R.every(x=>hitT(y.n,x)));return sc.length?{s:Math.max(...nm)/4+10,sec:sc.map(y=>[y,rest.filter(([x])=>hitT(y.n,x)).length]).sort((a,b)=>b[1]-a[1])[0][0],more:sc.length-1,f}:null};
  return pick(r1)||(f?{s:f,f,cx:1}:r2.length<r1.length&&(a=>a&&{...a,cx:1})(pick(r2))||null);   // 同一段內文寫到的是直接符合，靠章節或上層單元才齊的是 cx
}
function findUnits(q){
  const C=counts(),{n,T}=tk(q),bonus={dis:7,syn:6,les:3,sgn:3};if(!n||!T.length)return[];
  return DL.filter(d=>!MG[d.id]).map(d=>{let s=uScore(d,n),m=null;if(T.length>1){if(s<60&&(m=uMulti(d,T)))s=Math.max(s,m.s);else m=null}else if(s<60)s=Math.max(s,uTok(d,T[0]));const p=(bonus[d.ty||'dis']||0)+Math.min(6,C[d.id].all/12);return{d,sec:m?.sec,more:m?.more,cx:m?.cx,f:m?m.f&&m.f+p:s&&s+p,s:s?s+p:0}}).filter(x=>x.s).sort((a,b)=>b.s-a.s||C[b.d.id].all-C[a.d.id].all||a.d.zh.length-b.d.zh.length);
}
// 英文名只有「章」是自己的；節與細項的 en 是上一層的，不拿來比對
const findCh=q=>{const c=tcount(),A=[],{n:w,T}=tk(q);for(const o of[CHAP,SEC,TOP])for(const k in o){const n=o[k];if(o===TOP&&n.g&&!inSec(n))continue;const z=n.N??=norm(n.name),b=n.Nb??=norm(noNo(n.name)),e=o===CHAP?norm(n.en||''):'';let f;
  const s=b===w?5:b.startsWith(w)?4:z.includes(w)?3:e.includes(w)&&w.length>2?2:(f=fit(T,z+' ¦ '+e,()=>norm(chain(k).slice(0,-1).map(y=>node(y).name).join(' ¦ ')))).all?1:0;if(s)A.push({k,s,cx:!!f&&!f.d,n:c[k]?.n||0})}return A.sort((a,b)=>b.s-a.s||b.n-a.n)};
const pN=r=>{const n=pNm(r),t=n===r.p?n:r.p+' ¦ '+n;return r.pN?.[0]===t?r.pN[1]:(r.pN=[t,norm(t)])[1]};
// 題數是整組的（六科合計，和點開的清單相同），不是只算名稱符合的那幾題
const findK=q=>{const G={},{T}=tk(q),m=T.length>1;for(const r of RX)if(r.p&&(!r.kp||r.ed&&r.p!==r.b.p)){const f=fit(T,pN(r),m&&(()=>r.pc??=ctxN(r,r.t)));if(f.all){const g=G[ek(r)||r.i]??={a:[],d:0};g.a.push(r);if(f.d)g.d=1}}return Object.entries(G).map(([k,{a,d}])=>{a=(UK[k]?[...UK[k]]:a).sort(byNew);return{k,a,d,e:exN(a)}}).sort((a,b)=>b.e-a.e||b.a.length-a.a.length)};
// 完整觀念與比較表：只在輸入好幾個詞時找，詞要落在同一段（或這個主題的名稱）
function findGd(T){
  const o=[];for(const s of KBS)for(const[id,g]of Object.entries(KB[s]?.guide||{})){if(!TOP[id])continue;
    g.N??=[...(g.sum||[]).map(t=>({t})),...Object.values(KB[s].viz||{}).filter(v=>v.at.includes(id)).map(v=>({l:v.t,t:vizTx(v),z:1})),...(g.conf||[]).flatMap(c=>(c.r||[]).map(r=>({l:c.t,t:r.map((x,i)=>i&&c.c?.[i]?`${c.c[i]}：${x}`:x).join('；')})))].map(x=>({...x,n:norm((x.l||'')+' '+x.t)}));
    let b=null;for(const y of g.N){const f=fit(T,y.n,()=>ctxN(null,id));if(f.all&&(!b||f.d-b.f.d||f.a>b.f.a)&&(!b||f.d>=b.f.d))b={y,f}}if(b)o.push({id,s,...b})}
  return o.sort((a,b)=>b.f.a-a.f.a);
}
function searchPage(){return`<div class="in srch"><h1 class="vh">搜尋</h1><div class="sbar"><label class="sbox">${ic('search')}<input type="search" id="sq" value="${E(pg.st.q||'')}" placeholder="搜尋疾病、藥物、觀念或題號" aria-label="全站搜尋" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label>${yrBtn()}</div><div id="sres">${sres()}</div></div>`}
const urow=(d,q,n)=>`<li><a href="#disease-${d.id}" data-tab="k"><span class="tx"><b>${mkT(d.zh,q)}</b><small lang="en">${mkT(enShort(d),q)}</small></span><span class="ty">${kindOf(d)}</span><span class="n">${nf(n)}題</span></a></li>`;
/* 名稱下面那一行：科目與章節、題數接在同一行。放不下時只縮短章節名稱（x 是不縮短的部分，例如頁碼），題數不拆開、也不另起一行；
   完整名稱在 title，點進去的頁面也看得到 */
const slN=(h,n,x='')=>`<span class="ksl"><span class="ksp" title="${E(h.replace(/<[^>]+>|\u2060/g,''))}">${h}</span>${x?`<span class="ksx">${x}</span>`:''}${n}</span>`;
// 摘錄：取符合最多詞的那一段，盡量從句子開頭起
const snip=(t,T,w=64)=>{
  const s=plain0(t),m=hiAt(s,T);let a=0,k=-1;
  if(m&&s.length>w)for(let i=0;i<m.length;i++)if(m[i]&&!m[i-1]){const c=Math.max(0,...['。','；','？'].map(x=>s.lastIndexOf(x,i)+1)),b=i-c<=w*.5?c:i-18,n=fit(T,norm(s.slice(b,b+w))).a;if(n>k){k=n;a=b}}
  return mk((a&&!'。；？'.includes(s[a-1])?'…':'')+s.slice(a,a+w)+(s.length>a+w?'…':''),T)};
/* 題號查詢：唯一的一題直接放完整題目，答案預設收起來，和題庫同一張題卡；缺梯次或科目時列出可以選的，不替使用者猜。
   年度範圍外的題目照樣列出並標示，不改全站的年度設定 */
const exOut=e=>!EX.some(x=>x.id===e)?'<span class="ty">目前年度範圍外</span>':'',papBtn=(e,k,t)=>`<button class="lk" data-a="pap" data-v="${e}|${k}">${t}</button>`;
function exHTML(x){
  const nm=SN[x.s]?.[2]||'',Ys=`${Y[0]}–${Y.at(-1)}`,h=t=>`<section class="xq"><h2>題號查詢</h2><p>${t}</p>`,prow=([e,k])=>`<li><button data-a="pap" data-v="${e}|${k}"><span class="tx"><b>${E(exName(e))}　${SN[k][2]}</b><small>整份試卷</small></span>${exOut(e)}<span class="n">${IDX.filter(r=>r.e===e&&r.s===k).length}<em> 題</em></span></button></li>`;
  const pairs=E=>E.flatMap(e=>x.S.map(k=>[e,k]));
  if(x.bad==='y')return h(`題庫沒有 ${x.y} 年的考題。收錄的年度是 ${Ys} 年。`)+'</section>';
  if(x.bad==='t')return h(`${x.y} 年沒有第 ${E(x.t)} 次考試。${x.y} 年的考卷是：`)+`<ul class="ul">${pairs(x.alt).map(prow).join('')}</ul></section>`;
  if(x.bad==='n')return h(`${E(x.E.map(exName).join('、'))}${nm}沒有第 ${x.n} 題。這份考卷只有 ${Math.max(...pairs(x.E).map(([e,k])=>IDX.filter(r=>r.e===e&&r.s===k).length))} 題。`)+`<ul class="ul">${pairs(x.E).map(prow).join('')}</ul></section>`;
  if(!x.n)return`<section class="xq"><h2>試卷<span>${pairs(x.E).length}</span></h2><ul class="ul">${pairs(x.E).map(prow).join('')}</ul></section>`;
  if(x.ids.length===1){const r=BY[x.ids[0]];return`<section class="xq one"><div class="xqh"><h2>題號查詢</h2>${papBtn(r.e,r.s,'查看同份試卷')}</div>${exOut(r.e)?`<p class="note">此題在目前年度範圍外（目前是${yl()}），這裡只是查詢，沒有改動年度設定。</p>`:''}${qlist([r])}</section>`}
  const miss=[...new Set(x.ids.map(i=>BY[i].s))].filter(k=>!textDone[k]);if(miss.length)Promise.all(miss.map(loadText)).then(srRe,srErr);
  return`<section class="xq"><h2>符合的題目<span>${x.ids.length}</span></h2><p class="note">${x.s?`${x.y} 年有 ${x.E.length} 次考試，加上梯次就能直接看到原題，例如 ${x.E[0]} ${SN[x.s][1]} ${x.n}。`:`加上科目就能直接看到原題，例如 ${x.E[0]} 藥理 ${x.n}。`}</p><ul class="ul">${x.ids.map(i=>{const r=BY[i];return`<li><button data-a="ids" data-v="${i}"><span class="tx"><b>${E(exName(r.e))}　${SN[r.s][2]}　第 ${r.n} 題${dfTag(i)}</b><small>${TXT[i]?E(plain0(TXT[i].q).slice(0,60)):'題目載入中'}</small></span>${exOut(r.e)}</button></li>`}).join('')}</ul></section>`;
}
/* 換掉搜尋結果。教材、藥物或題目文字比較晚載完時會再畫一次，照的是當下輸入框的字，舊的結果不會蓋掉新的；正在看的那一列留在原來的高度 */
let srBad=0;
const srPut=keep=>{const e=$('#sres');if(!e)return;const y=scrollY,p=keep&&y>0?spot():null,f=keep?focusKey():'';e.innerHTML=sres();watch();if(p){if(!toSpot(p)){lockDir();scrollTo(0,y)}}if(f&&f!=='#sq')refocus(f);pg.fix?.()};
let srT;const srRe=()=>{clearTimeout(srT);srT=setTimeout(()=>{if(pg.b==='search')srPut(1)},20)},srErr=()=>{if(!srBad){srBad=1;srRe()}};
const ROW1=100;   // 「看全部」每次多列幾筆
function sres(){
  const q=(pg.st.q||'').trim(),all=pg.st.all||{};cur={L:[],n:0,o:{}};
  if(!q){const v=visits().filter(x=>hName(x.h)).slice(0,8);return`<p class="note">例如 xylazine 貓、FIP、108-1 藥理 64</p>${S.sq.length?`<section><h2>最近搜尋</h2><div class="chips">${S.sq.map(x=>`<button class="chip" data-a="sqs" data-v="${E(x)}">${E(x)}</button>`).join('')}<button class="lk" data-a="sqc">清除</button></div></section>`:''}${v.length?`<section><h2>最近閱讀</h2>${lks(v.map(x=>[x.h,hName(x.h)]))}</section>`:''}`}
  const X=exOf(q);if(X)return exHTML(X);
  const{T}=tk(q),multi=T.length>1,lq=q.toLowerCase();if(!T.length)return'<p class="mute">請輸入文字或數字。</p>';
  const C=counts(),U0=findUnits(q),U=U0.filter(x=>!x.sec&&!x.cx),best=U[0]&&U[0].s>=60?U[0].d:null,rest=U.filter(x=>x.d!==best),A=rest.filter(x=>okTy(x.d,'dis')),B=rest.filter(x=>!okTy(x.d,'dis')),Ch0=findCh(q),K0=findK(q),sj=SUB.filter(s=>s[2].includes(lq)||s[1]===lq),KP0=findKp(q),BK0=findBk(q).filter(x=>x.n),Gd=multi?findGd(T):[];
  // 直接符合的照原來的分類列出；靠章節或單元名稱才湊齊的放在最後的「相關結果」，不算進上面的數量
  const Ch=Ch0.filter(x=>!x.cx),K=K0.filter(x=>x.d),KP=KP0.filter(x=>x.f.d),BK=BK0.filter(x=>x.f.d);
  const IN=[...U0.filter(x=>x.sec&&!x.cx).map(x=>({u:x})),...Gd.filter(x=>x.f.d).map(x=>({g:x}))],need=[...KBS.filter(s=>!KB[s]).map(loadKB),...multi&&!RXD?[loadRx()]:[]];
  if(need.length&&!srBad)for(const p of need)p.then(srRe,srErr);
  const sec=(k,t,L,f,lim,cls='ul')=>{const n=all[k]||lim;return L.length?`<section data-k="${k}"><h2>${t}<span>${nf(L.length)}</span></h2><ul class="${cls}">${L.slice(0,n).map(f).join('')}</ul>${L.length>n?`<button class="lk mr" data-a="sall" data-v="${k}" data-e="${n}">${all[k]?`再顯示 ${Math.min(ROW1,L.length-n)} 個（剩 ${nf(L.length-n)} 個）`:`看全部 ${nf(L.length)} 個`}</button>`:''}</section>`:''};
  const su=best?'其他疾病與病症':'疾病與病症',P={},chRow=x=>x.j?`<li><a href="#learn-${x.j[0]}"><span class="tx"><b>${x.j[2]}</b><small>科目學習</small></span></a></li>`:`<li><a href="#ch-${x.k}" data-tab="k"><span class="tx"><b>${mkT(node(x.k).name,T)}</b>${slN(cmpTx([SN[node(x.k).s][1],...chain(x.k).slice(0,-1).map(y=>noNo(node(y).name))].join(' › ')),knCt(x.n))}</span></a></li>`,
    inRow=x=>x.u?`<li><a href="#disease-${x.u.d.id}" data-tab="k" data-go="${E(x.u.sec.l===RXL.pearls?'#key':x.u.sec.l)}"><span class="tx"><b>${mkT(uname(x.u.d.id),T)}<i>${E(x.u.sec.l)}</i></b><small>${snip(x.u.sec.t,T,90)}</small></span><span class="ty">${kindOf(x.u.d)}</span></a></li>`:`<li><a href="#ch-${x.g.id}" data-tab="k" data-go="#${x.g.y.l&&!x.g.y.z?'conf':'full'}"><span class="tx"><b>${mkT(TOP[x.g.id].name,T)}<i>${x.g.y.l?cmpTx(x.g.y.l):'完整觀念'}</i></b><small>${snip(x.g.y.t,T,90)}</small></span><span class="ty">${SN[x.g.s][1]}</span></a></li>`,
    bkR=x=>`<li><button data-a="bkq" data-v="${x.b.u}-${x.c.n}${x.j<0?'':'-'+x.j}"><span class="tx"><b>${mkT(x.j<0?chTitle(x.c):x.c.sec[x.j][1],T)}</b>${slN(E(x.b.s)+(x.j<0?'':' › '+cmpTx(chTitle(x.c))),knCt(x.n),x.j<0?chPages(x.b,x.c):pgText(x.b,[x.c.sec[x.j][2]]))}</span></button></li>`,
    kT=(L,a)=>(L.some(x=>XK[x.k])?'其他科與跨科的考點':a?'其他科的考點':'考點');
  P.a=sec('a',su,A,x=>urow(x.d,T,C[x.d.id].all),5)+sec('b','藥物、病原、檢驗與觀念',B,x=>urow(x.d,T,C[x.d.id].all),5);
  P.c=sec('c','科目與章節',[...sj.map(s=>({j:s})),...Ch],chRow,4);
  // 對照過教材的知識點直接開到所屬章節的那一條；其他科的考點列出題目
  P.k=sec('kp','考過的知識',KP,x=>kpRow(x,T),multi?6:4,'ul kpl')+sec('k',kT(K,KP.length),K,x=>kRow(x,T),4);
  P.i=sec('in','重點、說明與比較',IN,inRow,4,'ul inl');
  P.b=sec('bk','教材章節',BK,bkR,4);
  const no=x=>!x.d,R=[[KP0.filter(x=>!x.f.d),'rkp','考過的知識',x=>kpRow(x,T),'ul kpl'],[K0.filter(no),'rk','',x=>kRow(x,T)],[[...U0.filter(x=>x.sec&&x.cx).map(x=>({u:x})),...Gd.filter(x=>!x.f.d).map(x=>({g:x}))],'rin','重點、說明與比較',inRow,'ul inl'],[U0.filter(x=>!x.sec&&x.cx),'ru','疾病、藥物與其他單元',x=>urow(x.d,T,C[x.d.id].all)],[Ch0.filter(x=>x.cx),'rc','科目與章節',chRow],[BK0.filter(x=>!x.f.d),'rbk','教材章節',bkR]],rn=R.reduce((n,x)=>n+x[0].length,0);
  const dir=U.length+KP.length+K.length+IN.length+Ch.length+sj.length+BK.length;
  // 平常收合；沒有直接符合的結果時先展開。開合記在這一頁，換了關鍵字就重來
  P.r=rn?`<details class="fo srl" data-o="srl"${pg.st.fo?.srl??!dir?' open':''}><summary>相關結果（${nf(rn)}）${ic('down','dn')}</summary><div class="fb"><p class="note">內容只寫到部分關鍵字，其餘的詞出現在所屬章節或單元的名稱裡。</p>${R.map(([L,k,h,f,cls])=>sec(k,h||kT(L,1),L,f,4,cls)).join('')}</div></details>`:'';
  const ch1=Ch[0]?.s===5&&!(U[0]?.s>=100),none=!dir&&!rn,wt=need.length&&!srBad;
  return hintHTML(q,T)+(best?bestHTML(best,T):'')+(ch1?P.c:'')+(multi?P.k+P.i+P.a:P.a)+(ch1?'':P.c)+(multi?'':P.k)+P.b+(wt?wait('教材知識載入中'):'')+(srBad?'<p class="note">部分資料載入失敗，結果可能不完整。<button class="lk" data-a="srt">重新載入</button></p>':'')
   +`<section id="qhit">${qhit(q)}</section>`+P.r+(none&&!wt?partHTML(q,T):'');
}
// 知識句已經寫出來了，另外指定的標題只有在關鍵字寫在標題裡時才補上。no 是部分符合時沒有提到的詞
const kpRow=(x,T,no='')=>{const t=kpTop(x.k),tt=KG.tt['K'+x.k],c=x.x.cs,s=c?[...new Set(x.x.main.map(r=>SN[r.s][1]))].join('、'):'';return`<li><a href="#ch-${t}" data-tab="k" data-kx="${E(x.x.k)}"><span class="tx"><b>${mk(x.v[0],T)}</b>${tt&&T.some(y=>!hitT(norm(x.v[0]),y)&&hitT(norm(tt),y))?`<small>${nmTi(tt,t=>mkT(t,T))}</small>`:''}${slN(`${SN[x.s][1]}　${mkT(TOP[t]?.name||'',T)}${s?`　跨科合計：${s}`:''}`,knN(x.x))}${no}</span></a></li>`};
const kRow=(x,T)=>`<li><button data-a="kgo" data-v="${E(x.k)}" data-ids="${x.a.length>1?'':x.a[0].i}"><span class="tx"><b>${nmTi(pNm(x.a.find(r=>r.p&&fit(T,pN(r)).a===T.length)||x.a.find(r=>r.p&&fit(T,pN(r)).a)||x.a[0]),t=>mkT(t,T))}</b>${slN((XK[x.k]?'跨科　':'')+[...new Set(x.a.map(r=>SN[r.s][1]))].join('、')+(KG.tp.has(x.k)?'　同主題的綜合題':''),knCt(x.a.length))}</span></button></li>`;
// 結果上方的提示：拼字建議、缺年度的題號。都只是提示，不改輸入的字。同義名稱照樣一起找，但不列出來
function hintHTML(q,T){
  const X=XQC[0]===q&&XQC[1]?.hint?XQC[1]:null,sp=spell(T);
  return(sp.length?`<p class="note sug">你要找的可能是：${sp.map(([w,y])=>`<button class="chip" data-a="sqs" data-v="${E(q.replace(new RegExp(w,'i'),y))}">${E(y)}</button>`).join('')}</p>`:'')
   +(X?`<p class="note">要找指定的題目，請加上年度與梯次，例如「${M.exams.at(-1).id} ${SN[X.s][1]} ${X.n}」。</p>`:'');
}
// 沒有完整符合時：少一個詞可以找到多少、哪些知識只符合一部分。和完整符合的結果分開，不算進題數
function partHTML(q,T){
  const m=T.length>1,L=[];let o='';
  if(m&&SUB.every(s=>textDone[s[0]])){const B=T.map((x,i)=>{const R=T.filter((y,j)=>j!==i);return[R,RX.filter(r=>TXT[r.i]&&hits(qN(TXT[r.i]),R)).length]}).filter(x=>x[1]);if(!B.length)for(const x of T){const n=RX.filter(r=>TXT[r.i]&&hitT(qN(TXT[r.i]),x)).length;if(n)B.push([[x],n])}if(B.length)o+=`<section><h2>減少關鍵字</h2><div class="chips">${B.map(([R,n])=>{const v=R.map(x=>x.t).join(' ');return`<button class="chip" data-a="sqs" data-v="${E(v)}">${E(v)}<small>${nf(n)} 題</small></button>`}).join('')}</div></section>`}
  if(m)for(const s of KBS)if(KB[s])for(const y of kpIdx(s)){const f=fit(T,y.n,y.c);if(f.a)L.push({...y,f})}
  const R=L.sort((a,b)=>b.f.a+b.f.b-a.f.a-a.f.b||b.f.a-a.f.a).slice(0,40).map(y=>({...y,x:kpKnow(y.k)})).filter(y=>y.x.L.length).sort((a,b)=>b.f.a-a.f.a||knCmp(a.x,b.x)).slice(0,5);
  if(R.length)o+=`<section><h2>部分符合</h2><p class="note">下面沒有同時符合所有的詞。</p><ul class="ul kpl">${R.map(y=>{const no=T.filter(x=>!hitT(y.n,x)&&!hitT(y.c(),x)).map(x=>x.t);return kpRow(y,T,`<small>沒有提到「${E(no.join('、'))}」</small>`)}).join('')}</ul></section>`;
  return o;
}
// 題目內容：文字檔還沒載完就先載，載完補上
function qhit(q){
  const f={...F0,kw:q},need=needText(f),{T}=tk(q);
  if(need.length){if(srBad)return'<h2>題目內容</h2><p class="mute">題目文字還沒有載入。</p>';Promise.all(need.map(loadText)).then(()=>{const e=$('#qhit');if(e&&pg.b==='search'&&(pg.st.q||'').trim()===q)srRe()},srErr);return'<h2>題目內容</h2>'+wait('題目文字載入中')}
  const L0=filtered(f);if(!L0.length){const n=S.yr?filtered({...f,ay:1}).length:0;return`<h2>題目內容</h2><p class="mute">${yl()==='全部年度'||!S.yr?'':yl()}沒有題幹或選項${T.length>1?'同時':''}寫到「${E(q)}」。</p>${n?`<button class="btn" data-a="kwall" data-v="${E(q)}" data-e="1">其他年度有 ${nf(n)} 題</button>`:''}`}
  const hf=kwFam(q),lab=r=>hitOf(lvOf(r,hf)),hc={},L=hf?[...L0].sort((a,b)=>HO.indexOf(lab(a))-HO.indexOf(lab(b))):L0;if(hf)for(const r of L)hc[lab(r)]=(hc[lab(r)]||0)+1;
  const pick=t=>{let b=null,k=-1;for(const y of[t.q,...t.o]){const n=fit(T,norm(y)).a;if(n>k){k=n;b=y}}return b};
  return`<h2>題目內容<span>${nf(L.length)}</span></h2>${hf?`<p class="note">${hitSum(hc)}。</p>`:''}<ul class="ul">${L.slice(0,hf?5:3).map(r=>`<li><button data-a="ids" data-v="${r.i}"><span class="tx"><span>${snip(pick(TXT[r.i]),T)}</span><small>${E(exName(r.e))}${SN[r.s][1]}第 ${r.n} 題${dfTag(r.i)}</small></span>${hf?`<span class="ty">${HIT[lab(r)]}</span>`:''}</button></li>`).join('')}</ul><button class="btn" data-a="kwall" data-v="${E(q)}">看全部 ${nf(L.length)} 題</button>`;
}
/* 文字搜尋命中的題目，依它和搜尋詞所指單元的關係分成四種：核心考查、次要相關、鑑別或比較、單純文字命中。
   搜尋詞對不到任何單元時不分類。好幾個詞時先找出主要對象（藥物、疾病、病原優先，其次症候群）；同一級有兩個以上就不猜，維持一般文字結果。
   病例背景、只在選項出現這兩層也算單純文字命中。 */
const HO='PSDx',MAIN1=new Set(['dis','drg','pat']);
function kwFam(q){
  const{T}=tk(q);let U=findUnits(q).filter(x=>x.f>=60).sort((a,b)=>b.f-a.f).slice(0,6).map(x=>x.d.id);
  if(T.length>1){
    const g=SYN.W,N=T.filter(x=>x.ids.length&&!g.has(x.t)).map(x=>x.ids),r1=N.filter(a=>a.some(u=>MAIN1.has(DIS[u].ty||'dis'))),r2=N.filter(a=>a.some(u=>DIS[u].ty==='syn')),r=r1.length?r1:r2.length?r2:N;
    if(r.length===1)U=r[0];else if(r.length>1&&!U.length||r.length>1&&!r.every(a=>a.some(u=>U.includes(u))))return null;
  }
  if(!U.length)return null;const s=new Set;for(const u of U)for(const x of famOf(u))s.add(x);return s;
}
const hitSum=c=>[...HO].filter(k=>c[k]).map(k=>`${HIT[k]} ${nf(c[k])} 題`).join('、');
const plain0=s=>s.replace(/\s+/g,' ');
function bestHTML(d,q){
  const c=counts()[d.id],kids=KID[d.id]||[],ups=[...new Set((d.up||[]).map(to))].filter(u=>DIS[u]&&u!==d.id),n=c.all,rel=(d.rel||[]).filter(x=>DIS[x[0]]).slice(0,4);
  return`<section class="best"><h2>最符合</h2><div class="bh"><p class="bn"><a href="#disease-${d.id}" data-tab="k">${mkT(d.zh,q)}</a></p>${star(um(d.id)?.s,d.id)}</div>${sameEn(d)||!d.en?'':`<p class="en" lang="en">${mk(d.en,q)}</p>`}<p class="fx"><span>${kindOf(d)}</span>${n?`<span>核心題 <span class="kct"><b>${nf(n)}題</b></span></span>`:`<span>${yl()}沒有以它為核心的考題</span>`}</p>
  <div class="acts"><a class="btn key" href="#disease-${d.id}" data-tab="k">讀重點</a>${n?`<a class="btn" href="#disease-${d.id}" data-tab="q">看 ${n} 題考題</a>`:''}</div>
  ${ups.length?`<p class="mute">屬於 ${ups.map(u=>link(u)).join('、')}</p>`:''}${kids.length?`<h3>底下的單元</h3>${tree(kids,0)}`:''}${rel.length?`<p class="rl1"><span class="mute">相關但不同：</span>${rel.map(([u,k])=>`${link(u)}<small>（${E(k)}）</small>`).join('、')}</p>`:''}</section>`;
}
// 上下層單元的目錄
const tree=(ids,lv)=>`<ul class="tree">${ids.map(u=>[u,cn(u)]).sort((a,b)=>b[1]-a[1]).map(([u,n])=>`<li><a href="#disease-${u}" data-tab="k"><span>${cmpTx(uname(u))}</span><i class="ld"></i><span class="n">${n}</span></a>${KID[u]&&lv<3?tree(KID[u],lv+1):''}</li>`).join('')}</ul>`;

/* ───────── 科目學習 ─────────
   六科共用一個頁面：章節目錄、重點觀念、易混淆比較，考頻分析是次要的第四種看法。換看法時留在同一科。
   科目 → 章 →（實診多一層節）→ 細項。目錄與左側清單共用同一份展開狀態 S.learn.op */
const LVW=[['toc','章節目錄','目錄'],['kp','重點觀念','重點'],['cmp','易混淆比較','比較']];
const lnH=()=>{const L=S.learn;return'learn-'+(L.vw==='kp'&&L.sc||L.sub)+(L.vw==='toc'?'':'-'+L.vw)};
const chapsOf=s=>Object.values(CHAP).filter(c=>c.s===s);
const kidsOf=k=>CHAP[k]?[...new Set(CHAP[k].topics.map(t=>inSec(t)?t.g:t.id))]:SEC[k]?SEC[k].topics.filter(inSec).map(t=>t.id):[];
// 排序：課本目錄、歷年考頻、近年變化（近五年每場減之前每場）、尚未熟悉（答對題數÷總題數，低的在前）
const known=(pr,k)=>{const n=tc(k).n;return n?(pr[k]?.[1]||0)/n:9},grew=k=>{const t=trend(tc(k).by,5,0,1);return t?t.q-t.p:0};
const sortK=(a,so,pr)=>so==='toc'?a:[...a].sort((x,y)=>(so==='weak'?known(pr,x)-known(pr,y):so==='up'?grew(y)-grew(x):0)||tc(y).n-tc(x).n);
const subTabs=cur=>`<nav class="stabs" aria-label="科目">${SUB.map(([k,t])=>`<button data-a="subt" data-v="${k}" aria-pressed="${k===cur}">${t}</button>`).join('')}</nav>`;
const fselL=(k,l,o,v,on)=>`<label class="fs${on?' on':''}"><span class="vh">${l}</span>${sel(`data-l="${k}"`,o.map(x=>opt(x[0],x[1],v)).join(''))}</label>`;
function learn(){
  const L=S.learn,v=L.vw;
  return`<div class="in ln${v==='stat'&&S.stat.vw==='raw'?' full':''}"><header class="ph"><h1>科目學習</h1></header>${subTabs(v==='kp'&&L.sc?'':L.sub)}
  <div class="fr lnv">${seg('lvw','檢視方式',LVW,v,'f1')}<button class="lk" data-a="lvw" data-v="stat"${v==='stat'?' aria-current="true"':''}>進階考頻分析</button></div>
  <div id="res">${learnRes()}</div></div>`;
}
const learnRes=()=>({toc:vToc,kp:vKp,cmp:vCmp,stat:vStat}[S.learn.vw]||vToc)(S.learn.sub);
/* ── 章節目錄 ── */
function vToc(s){
  const b=BOOK[s],kbv=hasKB(s),bv=bvOf(s),u=bv==='u',bk=u?null:bkOf(s,bv);
  return`<div class="fr">${u?fselL('so','排序',[['toc','依課本目錄'],['n','依歷年考頻'],['up','依近年變化'],['weak','尚未熟悉優先']],S.learn.so,S.learn.so!=='toc'):''}${kbv&&BKV[s]?fselL('bv','教材目錄',BKV[s].map(x=>[x[0],x[1]]),bv,!u):''}${yrBtn()}</div>
  <div class="toch">${u?`<button class="lk" data-a="openall">${chapsOf(s).some(c=>S.learn.op[c.id])?'全部收合':'全部展開'}</button>`:'<span></span>'}<span>題數</span></div>
  <div class="toc" id="toc">${tocView(s)}</div>
  <p class="note tail"><button class="lk" data-a="bq" data-q="${yq({sub:s})}">看${SN[s][1]}全部 ${nf(RX.filter(r=>r.s===s).length)} 題</button></p>
  ${det('bk','目錄依據與題數怎麼算',`<div class="bk">${u?`<p>${b[0]?`<b lang="${s==='lab'?'zh':'en'}">${E(b[0])}</b><span>${b[1]}</span>`:`<b>${SN[s][2]}</b>`}</p><p class="note">${b[2]}</p>`:`<p>${bookNote(bk)}</p><p class="note">${s!=='pharm'?'這本書的章節與印刷頁碼。'+E(bk?.note||''):'這本書的章節與印刷頁碼。它是藥理解析優先引用的主要教材；章次和統整目錄不同，不是逐頁對應的翻譯。掃描檔缺少大部分章末自我測驗與附錄。'}</p>`}
  <p class="note">${u?'題數是這一科考卷裡以該章為主要章節的題目，同一題在同一章只算一次。「近年變化」比較近五年與之前的每場平均；「尚未熟悉」依答對過的題數占比排。':'題數是解析引用到這一章頁碼的題目，一題只算在最直接引用的那一章。'}</p></div>`,'how')}`;
}
const tocHTML=(s,mini)=>{const pr=progress('t');return`<ul class="tl">${sortK(chapsOf(s).map(c=>c.id),S.learn.so,pr).map(k=>crow(k,0,pr,mini)).join('')}</ul>`};
const fmk=x=>x?.f===1?`<i class="fg" title="待加強">${ic('flag')}</i>`:x?.f===2?`<i class="fg k" title="熟了">${ic('check')}</i>`:x?.s?`<i class="fg y" title="已收藏">${ic('mark')}</i>`:'';
// 一列：可展開的章節，或直接連到內容的細項。mini 是左側窄欄
function crow(k,lv,pr,mini){
  const n=node(k),c=tc(k),kids=kidsOf(k),p=pr[k],on=pg.b==='ch'&&pg.a===k,nm=cmpTx(n.name),fl=fmk(um(k)),tr=!mini&&S.learn.so==='up'?trend(c.by):null;
  const x=mini?'':tr?.d>0?`<small class="u">近年變多</small>`:tr?.d<0?'<small>近年變少</small>':p?`<small>做過 ${p[0]}，答對 ${pct(p[1],p[0])}</small>`:'',v=`<span class="n"><b>${c.n}</b>${x}</span>`;
  if(!kids.length)return`<li class="lf l${lv}"><a href="#ch-${k}" data-tab="k"${on?' aria-current="page"':''}><span class="nm">${nm}${fl}</span><i class="ld"></i>${v}</a></li>`;
  const o=!!S.learn.op[k],T=evers();let sub='';
  if(o){const a=kids.filter(x=>T.has(x)),z=kids.filter(x=>!T.has(x)&&TOP[x]);
    sub=`<div class="co">${mini?'':`<p class="ca">${CHAP[k]&&n.en?`<span class="en" lang="en">${E(n.en)}</span>`:''}<a class="lk" href="#ch-${k}" data-tab="k">讀整${SEC[k]?'節':'章'}</a><a class="lk" href="#ch-${k}" data-tab="q">整${SEC[k]?'節':'章'}考題</a></p>`}<ul>${sortK(a,S.learn.so,pr).map(x=>crow(x,lv+1,pr,mini)).join('')}</ul>${z.length&&!mini?`<p class="zero">${Y[0]} 年起沒考過：${z.map(x=>cmpTx(TOP[x].name)).join('、')}</p>`:''}${!mini&&CHAP[k]?.topics.some(t=>t.tx)?toxMore(n.s):''}</div>`}
  return`<li class="br l${lv}${o?' o':''}"><div class="cr">${mini?`<button class="cx" data-a="opc" data-v="${k}" aria-expanded="${o}" aria-label="展開或收合">${ic('right')}</button><a href="#ch-${k}" data-tab="k"${on?' aria-current="page"':''}><span class="nm">${nm}</span>${v}</a>`:`<button class="cx" data-a="opc" data-v="${k}" aria-expanded="${o}">${ic('right')}<span class="nm">${nm}${fl}</span><i class="ld"></i>${v}</button>`}</div>${sub}</li>`;
}
/* ── 重點觀念：考過兩場以上的知識 ──
   六科綜合與跨科也用同一份清單；「中毒與解毒」是跨章節的分類，從章節選單進去。 */
const KSO=()=>[['e','考過最多場優先'],['up',lb5()+'常考優先'],['weak','尚未熟悉優先'],['toc','依章節順序']];
const r5of=x=>{const hi=EX.at(-1).y;return x.main.filter(r=>r.yy>hi-5)},e5of=x=>exN(r5of(x)),n5of=x=>r5of(x).length;   // 排序看場次，畫面寫題數
const topIx=t=>M.topics.indexOf(TOP[t]);
/* 範圍：只看某科（章節選了就再縮到那一章）只計那一科考卷的題目；六科綜合與跨科計六科。
   門檻在範圍內算：至少兩場；跨科知識是至少兩科主要考過，同一場的兩科也算，另外標明。中毒與解毒照分類收錄，不套兩場的門檻 */
const poolZ=()=>{const{sub:s,sc,kch}=S.learn;return sc?undefined:{s,t:kch==='tox'?'':kch}};
function knPool(){
  const{sub:s,sc,kch}=S.learn,z=poolZ();
  if(!sc&&kch==='tox')return Object.entries(KB[s]?.tox?.kp||{}).filter(([,g])=>!pg.st.tg||g===pg.st.tg).map(([c])=>know('K'+c,z)).filter(x=>x.L.length);
  const G=z?RK:UK;
  return cached('kn'+(sc||scK(z))+Object.keys(KB).length,()=>Object.keys(G).filter(k=>G[k].length>1&&!KG.tp.has(k)&&(!z||G[k].some(r=>r.s===s))).map(k=>know(k,z)).filter(x=>sc==='cross'?new Set(x.main.map(r=>r.s)).size>1:x.e>1));
}
const kScore=x=>x.c?[2,0,1,3][kpLevel(kqs(x)).lv]:x.main.some(r=>get('ans',r.i)?.k===false)?0:x.main.every(r=>get('ans',r.i))?3:2;   // 尚未熟悉：答錯、還不穩、沒做過、掌握
function vKp(s){
  const L=S.learn,sc=L.sc,tox=!sc&&L.kch==='tox',so=L.kso,kbv=hasKB(s);if(tox&&!kbOr(s,again('learn')))return wait('重點觀念載入中');if(!tox&&!kbNeed(sc?SUB.map(x=>x[0]).filter(hasKB):kbv?[s]:[]))return wait('重點觀念載入中');   // 主題寫在教材資料裡，先載好才不會排了又換
  const P=knPool(),V=new Map(P.map(x=>[x,so==='up'?-e5of(x):so==='weak'?kScore(x):so==='toc'?topIx(x.L[0].t):0])),A0=[...P].sort((a,b)=>V.get(a)-V.get(b)||knCmp(a,b)),gr=so==='e'||so==='up',A=gr?knGroup(A0):A0.map(x=>(x.g='',x)),lim=pg.st.n||knCut(A,30),nx=knCut(A,lim+60,lim),z=poolZ(),one=sc==='cross'?A.filter(x=>x.e<2).length:0;
  const chs=chapsOf(s).filter(c=>tc(c.id).n),tc1=toxCh(s);
  return`<div class="fr">${sc?'':fselL('kch','章節',[['','全部章節'],...chs.map(c=>[c.id,c.name]),...tc1&&kbv?[['tox',noNo(tc1.name)+'（含其他章節）']]:[]],L.kch,!!L.kch)}${fselL('kso','排序',KSO(),so)}${fselL('sc','範圍',[['','只看'+SN[s][1]],['all','六科綜合'],['cross','跨科知識']],sc,!!sc)}</div>
  ${tox?toxHead(s,A.length):`<div class="fr"><p class="cnt"><b>${nf(A.length)}</b> 條${sc==='cross'?`兩科以上都考過的知識${one?`（${one} 條只在同一場出現）`:''}`:`${scN(z)}考過兩場以上的知識`}</p><span class="gap"></span>${yrBtn()}</div>`}
  ${A.length?`<ul class="kns">${knRows(A,lim,x=>({n:x.e?knCt(x.main.length,[sc==='cross'&&x.e<2?'同一場跨科':'',so==='up'&&n5of(x)?`${lb5()} ${n5of(x)}題`:''].filter(Boolean).join('，')):knN(x),sm:sc?srcOf(x):'',ch:TOP[x.L[0].t].name}))}</ul>${A.length>lim?`<button class="btn wide" data-a="st" data-k="n" data-v="${nx}">再顯示 ${nx-lim} 條</button>`:''}`:empty('這個範圍沒有考過兩場以上的知識。')}
  ${how([(sc==='cross'?'跨科知識：至少兩科的考卷主要考過同一條。名稱下方分開列出各科的題數，右邊是合計。同一場就有兩科考到的也列，標「同一場跨科」，不表示重複考過兩場。教材上的跨科關聯不算在內。':sc?'六科綜合：六科的題目合起來算，至少兩場才列；同一場的不同科只算一場，題數分開算。':`只計${SN[s][1]}考卷的題目${z.t?'，而且主要章節在選定的這一章':''}，在這個範圍考過兩場以上才列。其他科${z.t?'或其他章節':''}也考過的，展開後在題目下方寫出還有幾題，不算進題數。`)+(so==='up'?`${lb5()}是從目前年度範圍最晚的一年往前數，共 ${EX.filter(e=>e.y>EX.at(-1).y-5).length} 場，不是最近五場。`:''),KNH+(gr?KGH:''),'基準題：同一個考點裡拿來比對的那一題；原題重複：題幹、選項和圖都相同；小改：只動了少量文字或選項順序；換問法：逐題對照過是同一個知識，只是問法不同；正反互換：逐對確認過，同一件事一題問對的、一題問錯的；其他題目：同一個考點裡還沒有逐題確認屬於哪一種的。',kbv||sc?'圓點是你的掌握度，用全部年度的作答紀錄計算，不受這裡的範圍影響：不熟＝有題目上次答錯；還不穩＝答對了，但還沒標過「真的懂」或只答對一次；掌握＝至少答對兩次、沒有答錯，而且標過「真的懂」。目前只有對照過教材的科目有掌握度。':'','題數是歷年統計，不代表下次一定會考。'])}`;
}
/* ── 中毒與解毒：跨章的分類 ──
   題目列上的 tx 是它在這個分類的組別（組名在 data/kb-<科>.json 的 tox.g）。成員是毒理那一章的題目，加上其他章節實際在考中毒、
   藥物過量或解毒劑的題目；沿用既有的題目與知識點，一題只算一次。章節頁、重點觀念與知識庫用同一批題目，數字才會一致。 */
const toxCh=s=>Object.values(CHAP).find(c=>c.s===s&&c.topics.some(t=>t.tx));
const toxSet=s=>{const c=toxCh(s),ts=new Set(c.topics.map(t=>t.id)),inc=r=>mains(r).some(t=>ts.has(t)),A=RX.filter(r=>r.s===s&&(r.tx||inc(r)));return{c,A,I:A.filter(inc),X:A.filter(r=>!inc(r))}};
// 毒理章底下多一行：其他章節還有幾題也考中毒與解毒（題數仍算在原本的章節）
const toxMore=s=>{const{X}=toxSet(s);return X.length?`<p class="zero kxtz">其他章節還有 <b>${X.length}</b> 題考中毒、藥物過量與解毒劑。<button class="lk" data-a="toxq" data-v="x" data-s="${s}">列出這 ${X.length} 題</button><button class="lk" data-a="toxv" data-s="${s}">依觀念整理</button></p>`:''};
function toxHead(s,n){
  const{c,A,I,X}=toxSet(s),tx=KB[s].tox,g=pg.st.tg||'',gc={};for(const r of A)gc[r.tx]=(gc[r.tx]||0)+1;
  return`<p class="note">「${E(noNo(c.name))}」一章 <a href="#ch-${c.id}" data-tab="k">${I.length} 題</a>，加上其他章節考中毒、藥物過量與解毒劑的 ${X.length} 題；一題只算一次，只屬於一組。</p>
  <div class="chips kxhf" role="group" aria-label="觀念分組"><button class="chip" data-a="txg" data-v="" aria-pressed="${!g}">全部<small>${A.length}</small></button>${tx.g.filter(([k])=>gc[k]).map(([k,t])=>`<button class="chip" data-a="txg" data-v="${k}" aria-pressed="${g===k}">${E(t)}<small>${gc[k]}</small></button>`).join('')}</div>
  <div class="fr"><p class="cnt"><b>${n}</b> 條知識</p><button class="lk" data-a="toxq" data-v="${g||'a'}" data-s="${s}">看這${g?'一組':'裡全部'}的 ${g?gc[g]||0:A.length} 題</button></div>`;
}
/* ── 易混淆比較：對照過教材的科目有比較表；其他科列出整理過的「需要鑑別、名稱相近、病原相同」 ── */
const pairCh=(x,s)=>(unitCh(s)[x.a]||unitCh(s)[x.b])?.[0]?.[0]||'';
function cmpFind(s){
  const q=(pg.st.cq||'').trim().toLowerCase(),ch=S.learn.cch,C=counts();
  if(hasKB(s))return cmpAll(KB[s],ch?CHAP[ch]?.topics.map(t=>t.id):null).filter(x=>!q||(x.c.t+' '+x.c.c.join(' ')+' '+x.c.r.flat().join(' ')).toLowerCase().includes(q));
  return pairs((a,b)=>C[a].sa[s]||C[b].sa[s]).filter(x=>(!ch||pairCh(x,s)===ch)&&(!q||[DIS[x.a].lz,DIS[x.a].le,...DIS[x.a].al,DIS[x.b].lz,DIS[x.b].le,...DIS[x.b].al,(x.t||'').toLowerCase()].some(y=>y.includes(q))));
}
const cmpOut=(s,L)=>`<p class="cnt kc"><b>${L.length}</b> ${hasKB(s)?'張比較表':'組比較'}</p>`+(hasKB(s)?cmpList(L,1):L.length?pairList(L):'<p class="mute">沒有符合的比較。</p>');
function vCmp(s){
  const kbv=hasKB(s);if(kbv&&!kbOr(s,again('learn')))return wait('比較表載入中');
  const sv=S.learn.cch;S.learn.cch='';const q0=pg.st.cq;pg.st.cq='';const all=cmpFind(s);S.learn.cch=sv;pg.st.cq=q0;const hs=new Set(all.map(x=>kbv?TOP[x.t].c:pairCh(x,s)));
  if(!all.length)return empty('這一科還沒有整理易混淆比較。');
  return`<div class="sbar"><label class="sbox">${ic('search')}<input type="search" id="cq" value="${E(q0||'')}" placeholder="篩選藥名、疾病或觀念" aria-label="篩選易混淆比較" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></label></div>
  <div class="fr">${fselL('cch','章節',[['','全部章節'],...chapsOf(s).filter(c=>hs.has(c.id)).map(c=>[c.id,c.name])],sv,!!sv)}</div><div id="kxcl">${cmpOut(s,cmpFind(s))}</div>
  <p class="note tail">${kbv?'只整理歷屆考題真的拿來互相混淆的內容，並對照教材。':'這一科還沒有對照教材的比較表，先列出考題裡需要分辨、名稱相近或病原相同的單元。'}</p>`;
}
/* ── 進階考頻分析 ── */
const SV=[['bar','章節比較','章節'],['heat','年度熱圖','熱圖'],['subj','科目比較','科目']];
function vStat(s){
  const t=S.stat;t.sub=s;
  return`<div class="fr">${seg('sv','分析方式',SV,t.vw)}${yrBtn()}<button class="lk" data-a="sv" data-v="raw"${t.vw==='raw'?' aria-current="true"':''}>原始數據</button></div>${t.vw==='heat'?stHeat(s):t.vw==='subj'?stSubj():t.vw==='raw'?stRaw(s):stBar(s)}`;
}

/* ───────── 知識庫 ─────────
   疾病、藥物、病原、檢驗、觀念與法規都在這裡，內容和科目學習共用。
   器官系統由單元所屬章節帶出，加上單元本身就歸在該系統的；動物與知識分類沿用既有欄位 */
const ORG={心血管:'cv',呼吸系統:'rs',消化系統:'gi',泌尿系統:'ur',內分泌:'en',代謝與營養:'en',血液免疫:'hm',神經系統:'nv',骨骼肌肉:'ms',皮膚:'sk',產科生殖:'rp',眼科:'ey'};
const GSP=['犬貓','反芻獸','豬','馬','禽','水產','兔與實驗動物','野生與特寵','多種動物','不分動物'];
const dorg=d=>d.og??=new Set([...(d.tp||[]).flatMap(t=>TOP[t]?.o?.split(' ')||[]),...ORG[d.k]?[ORG[d.k]]:[]]);
const CAT=[['all','全部'],['dis','疾病與病症','dis syn sgn les'],['rx','藥物','drg dcl'],['pat','病原','pat'],['lab','檢驗','lab dxm'],['con','基礎觀念','mec epi org spc'],['prc','處置與手術','prc'],['law','法規','law']];
const catOf=d=>CAT.find(c=>c[2]?.split(' ').includes(d.ty||'dis'))||CAT[0],inCat=(d,k)=>k==='all'||catOf(d)[0]===k;
const WSO=[['n','依考頻'],['up','近年變多'],['dn','近年變少'],['a','依名稱']];
const WF={sub:v=>SN[v][2],g:v=>v,o:v=>M.organs[v],k:v=>v,x:()=>'跨科',xs:v=>'計入'+XS.find(x=>x[0]===v)[1],xl:()=>'不含下層單元'},wfOn=()=>Object.keys(WF).filter(k=>S.dis[k]&&S.dis[k]!==D0.dis[k]);
const wn=d=>{const s=S.dis,c=counts(s.xs,s.sub)[d.id];return s.xl==='own'?c.own:c.all};
function wikiPage(){
  const s=S.dis;
  return`<div class="in wk"><header class="ph"><h1>知識庫</h1></header>
  <div class="sbar"><label class="sbox">${ic('search')}<input type="search" id="dq" value="${E(s.q)}" placeholder="疾病、藥物、病原、觀念或縮寫" aria-label="搜尋知識庫" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></label></div>
  <nav class="stabs" aria-label="類型">${CAT.map(([k,t])=>`<button data-a="cat" data-v="${k}" aria-pressed="${k===s.cat}">${t}</button>`).join('')}</nav>
  <div id="res">${wikiRes()}</div></div>`;
}
const dselW=(k,l,o)=>`<label class="sl"><span>${l}</span>${sel(`data-d="${k}"`,o.map(x=>opt(x[0],x[1],S.dis[k])).join(''))}</label>`;
// 進階篩選只列出這個類型用得到的條件
function wikiFlt(){
  const s=S.dis,B=DL.filter(d=>!MG[d.id]&&inCat(d,s.cat)),gs=GSP.filter(g=>B.some(d=>d.g===g)),os=Object.entries(M.organs).filter(([k])=>B.some(d=>dorg(d).has(k))),ks=[...new Set(B.map(d=>d.k))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'zh-Hant-TW'));
  return`<div class="flt">${dselW('sub','科目',[['','六科'],...SUB.map(x=>[x[0],x[2]])])}${gs.length>1?dselW('g','動物種類',[['','全部'],...gs.map(g=>[g,g])]):''}${os.length>1?dselW('o','器官系統',[['','全部'],...os]):''}${ks.length>1?dselW('k','知識分類',[['','全部'],...ks.map(k=>[k,k])]):''}${dselW('x','跨科',[['','全部'],['1','只看考過兩科以上的']])}${dselW('xs','題數計入',XS)}${dselW('xl','下層單元',[['up','題數含下層單元'],['own','只計直接考到的題目']])}</div>
  ${os.length>1?det('wfh','器官系統怎麼分','<p class="note">器官系統由單元所屬的章節帶出。傳染科與公衛科的章節不分器官系統，那些單元請用動物種類或知識分類找。</p>','how'):''}<p class="acts"><button class="btn" data-a="disclr">重設</button><button class="btn key" data-a="shut">看結果</button></p>`;
}
// 目前條件下的單元，左側清單也用這一份
function wikiList(){
  const s=S.dis,q=s.q.trim(),C=counts(s.xs,s.sub),own=s.xl==='own',by=d=>own?C[d.id].by:C[d.id].ba,tr=['up','dn'].includes(s.so),A=q?findUnits(q).map(x=>x.d):DL.filter(d=>!MG[d.id]);
  const L=A.filter(d=>inCat(d,s.cat)&&(!s.g||d.g===s.g)&&(!s.o||dorg(d).has(s.o))&&(!s.k||d.k===s.k)&&(!(s.sub||own||tr)||wn(d))&&(!s.x||Object.keys(own?C[d.id].sub:C[d.id].sa).length>1));
  // 近年變化：題數 5 題以上、每場平均差距夠大的才列
  if(tr){const T=new Map(L.map(d=>[d,wn(d)<5?null:trend(by(d),5,s.sub?.4:.5,1.5)])),k=s.so==='up'?1:-1;return L.filter(d=>T.get(d)?.d===k).map(d=>{d.tr=T.get(d);return d}).sort((a,b)=>k*((b.tr.q-b.tr.p)-(a.tr.q-a.tr.p)))}
  if(s.so==='a')return L.sort((a,b)=>a.zh.localeCompare(b.zh,'zh-Hant-TW'));
  return q?L:L.sort((a,b)=>wn(b)-wn(a)||nEx(by(b))-nEx(by(a)));
}
function wikiRes(){
  const s=S.dis,q=s.q.trim(),L=wikiList(),lim=pg.st.n||60,on=wfOn(),tr=['up','dn'].includes(s.so);
  // 中毒與解毒是跨章節的分類，不是單元；依科目看考頻時和其他單元一起排
  const tx=s.sub&&s.cat==='all'&&!q&&s.so==='n'&&!s.g&&!s.o&&!s.k&&!s.x&&s.xs==='P'&&hasKB(s.sub)&&toxCh(s.sub)?toxSet(s.sub):null,at=tx?L.findIndex(d=>wn(d)<tx.A.length):-1;
  const row=d=>`<li><a href="#disease-${d.id}" data-tab="k"${s.xl==='own'&&d.kid?'':''}><span class="tx"><b>${mkT(d.zh,q)}${fmk(um(d.id))}</b><small>${enShort(d)?`<span lang="en">${mkT(enShort(d),q)}</span>`:''}<i>${kindOf(d)}</i></small></span><span class="n">${tr?`${d.tr.p.toFixed(1)} → <b>${d.tr.q.toFixed(1)}</b>`:`${wn(d)}<em> 題</em>`}</span></a></li>`,R=L.slice(0,lim).map(row);
  if(tx&&at>=0&&at<lim)R.splice(at,0,`<li><a href="#ch-${tx.c.id}" data-tab="k"><span class="tx"><b>${cmpTx(noNo(tx.c.name))}</b><small>含其他章節的題目<i>跨章節分類</i></small></span><span class="n">${tx.A.length}<em> 題</em></span></a></li>`);
  return`<div class="fr wkf"><p class="cnt"><b>${nf(L.length)}</b> 個</p><label class="fs"><span class="vh">排序</span>${sel('data-d="so"',WSO.map(x=>opt(x[0],x[1],s.so)).join(''))}</label>${sheetBtn('dis','進階篩選',on.length)}${yrBtn()}</div>
  ${on.length?`<p class="chips fon">${on.map(k=>`<button class="chip rm" data-a="disrm" data-v="${k}" aria-label="移除條件：${E(WF[k](s[k]))}">${E(WF[k](s[k]))}${ic('x')}</button>`).join('')}<button class="lk" data-a="disclr">全部清除</button></p>`:''}
  ${tr?`<p class="note">數字是每場平均題數：更早 → 近 5 年。只列 5 題以上、差距夠大的單元；近年考得多不代表下次一定會考。</p>`:''}
  ${R.length?`<ul class="ix">${R.join('')}</ul>${L.length>lim?`<button class="btn wide" data-a="st" data-k="n" data-v="${lim+120}">再顯示 ${Math.min(120,L.length-lim)} 個</button>`:''}`:empty(tr?'沒有明顯變化的單元。年度範圍至少要包含近五年和更早的三場考試。':'找不到符合的單元。試試英文名、縮寫，或換一個類型。')}`;
}

/* ───────── 知識重點 ─────────
   c：id 這一頁、ts 涵蓋的細項、d 單元（單元頁自己，或題目和這個細項完全相同的單元）、all 題目、own 只看總論、by 各考次題數、q 長條圖點下去要用的條件、core 全部年度的題目 */
let kbBad={};
// 需要的教材資料都到齊才回傳 true；載入失敗就先列出其他內容，不讓整頁卡住
const kbNeed=(ss,rx)=>{const L=ss.filter(s=>!KB[s]&&!kbBad[s]).map(s=>loadKB(s).catch(()=>{kbBad[s]=1}));if(rx&&!RXD&&!kbBad.rx)L.push(loadRx().catch(()=>{kbBad.rx=1}));if(!L.length)return true;const p=pg;Promise.all(L).then(()=>{if(pg===p&&!busyEdit())render(true)});return false};
function kTab(c){
  const{id,d,ts,all,sb}=c,ev=c.every||all,one=ts.length===1,s=ts.length?TOP[ts[0]].s:'',kb0=!!s&&hasKB(s),ss=new Set(ev.filter(r=>r.kp).map(r=>r.s)),us=SUB.filter(x=>all.some(r=>r.s===x[0]));if(kb0)ss.add(s);if(d?.kb)ss.add('pharm');
  if(!kbNeed([...ss],d?.kb))return wait('重點內容載入中');
  const kb=kb0?KB[s]:null,rx=d?.kb?RXD?.[d.id]:null,ch=ts.length&&id!==d?.id,z=ch?{s,t:id}:sb?{s:sb}:undefined,A1=knFor(all,kb0&&(!sb||s===sb)?ts:[],z),A=ch?A1.filter(knIn):sb?A1.filter(x=>x.L.length):A1,W=ch?A1.filter(x=>!knIn(x)).flatMap(x=>uKeys(x.k)).filter((k,i,a)=>a.indexOf(k)===i).map(k=>know(k)).sort(knCmp):[],near=nearBy(d,ev,ts),N0=A.filter(x=>near(x)||own(x,rx)),gs=new Set(N0.map(kgOf)),N=A.filter(x=>N0.includes(x)||gs.has(kgOf(x)||0)),K=A.filter(x=>x.c),a0=N.filter(x=>x.c),a=knGroup(a0),top=kpT(a.slice(0,kn0(a)));
  // 選了一科時，只有其他科考過的知識另外收在一區，次數是六科合計，不算進這一科
  const kA=new Set(sb?A.flatMap(x=>[x.k,...uKeys(x.k)]):[]),O=sb?knFor(ev,kb0?ts:[]).filter(x=>x.main.length&&!kA.has(x.k)&&!x.main.some(r=>r.s===sb)&&(x.c||x.e>1)&&near(x)):[];
  const VZ=vizOf(d,one?ts[0]:''),on=new Set([...[...A,...W].flatMap(x=>[x.c,...x.cs||[]]),...VZ.map(x=>'@'+x.k)]),hv=c=>on.has(c);   // 這一頁的必讀重點列出了哪些考點、有哪些圖解
  const b=knGroup(N.filter(x=>!x.c)),c2=knGroup(A.filter(x=>!N.includes(x))),w=knGroup(W),[lb,lc,lw]=ksLim(a.length||rx?.pearls?.length,b),von=new Set([...[[a],[b,lb],[c2,lc],[w,lw]].flatMap(([L,n])=>L.slice(0,kn0(L,n))).flatMap(x=>[x.c,...x.cs||[]]),...VZ.map(x=>'@'+x.k)]),vis=c=>von.has(c);   // 其中不用按「再看幾條」就看得到的；按開之後不變，免得內容跳動
  const G=one&&kb?.guide[ts[0]],sum=(G?ddSum(G,vis,hv,x=>said(top,x)):[]).filter(x=>!said(top,x)),pl=[],add={};
  // 藥物條目的重點：和某一條知識講同一件事、只多一點細節的，放進那一條展開後的「補充」，不另外列一次；「同樣的……」跟著上一句走
  if(rx){const T=kpT(K),bk=RXF.flatMap(([k])=>rxHid(rx,k,vis)?[]:rx[k]||[]),re=reOf([d.id]);let y;for(const x of rx.pearls||[])if(!said(T,x,bk)){
    if(!/^同樣的/.test(x)){let m=1;y=null;for(const k of a0)if(k.kp){const n=alike(k.kp[0],x);if(n>=m&&(!y||n>m)){y=k;m=n}}}
    if(y)(add[y.k]??=[]).push(x);else pl.push(emph(x,re))}else y=null}
  // 二、完整觀念
  const src=d&&!rx?d.c.length?d:(d.up||[]).map(u=>DIS[to(u)]).find(x=>x?.c.length):null;
  const full=VZ.map(vizHTML).join('')+(rx?rxBook(rx,vis):'')+(sum.length?`${src||VZ.length?'<h3>教材整理</h3>':''}<ul class="dots kgs">${sum.map(x=>`<li>${E(x)}</li>`).join('')}</ul>`:'')+(G?warn(G.al):'')
    +(src?`${sum.length?'<h3>分項重點</h3>':''}${src!==d?`<p class="tipb">這個單元還沒有專屬的重點內容，先列上層「${E(src.zh)}」的重點。</p>`:''}${facts(src,all,src===d,G?[...top,...G.sum]:null)}${factNote(d)}`:'')+(one?'':kidNav(id,all,d))
    +(G?.terms?.length?detL('tm',`英文名詞對照（${G.terms.length}）`,()=>`<div class="scroll"><table class="tb kxtt"><tbody>${G.terms.map(([x,y,z])=>`<tr><th scope="row" lang="en">${cmpTx(x)}</th><td>${cmpTx(y)}</td><td>${cmpTx(z||'')}</td></tr>`).join('')}</tbody></table></div>`):'');
  // 三、易混淆比較
  let T=kb&&ts.length?cmpAll(kb,ts):[];if(d)for(const x of cmpOf(d,ev))if(!T.some(y=>y.k===x.k))T.push(x);
  T=T.filter(x=>!VZ.some(y=>y.v.cf?.includes(x.c.t)));   // 圖解已經畫出同一張表的全部內容
  const P=d?pairs((x,y)=>x===d.id||y===d.id):[],cf=(rx?.confuse||[]).map(([n,w])=>{const l=n.toLowerCase(),u=DL.find(x=>x.zh===n||uname(x.id).toLowerCase()===l)||DL.find(x=>x.ty==='drg'&&(x.n_al||[]).some(a=>a.toLowerCase()===l));return`<dt>${u&&u!==d?link(u.id):cmpTx(n)}</dt><dd>${E(w)}</dd>`}).join('');
  const conf=(T.length?cmpList(ts.length>1&&!pg.st.mt?T.slice(0,6):T,ts.length>1?2:1,d,ts.length>1?0:one?3:1,one?ts[0]:'')+(ts.length>1&&T.length>6&&!pg.st.mt?`<button class="lk mr" data-a="st" data-k="mt" data-v="1">看全部 ${T.length} 張比較表</button>`:''):'')+(cf?`<dl class="rel">${cf}</dl>`:'')+(P.length?pairList(P,d.id):'');
  const nx=ts.length&&id!==d?.id?nextCh(id):'',bad=[...ss].some(x=>kbBad[x])||d?.kb&&kbBad.rx;
  return(bad?'<p class="tipb">教材資料沒有載入成功，先列出其他內容。<button class="lk" data-a="retry">再試一次</button></p>':'')+kgrid(
    keySec(a,b,c2,pl,us.length===1?us[0][1]:'',add,[...d?[d.id,uname(d.id).toLowerCase()]:[],...ts.length&&node(id)?[noNo(node(id).name).toLowerCase()]:[]],z,w,tpFor(all,z))+(O.length?`<div data-sec="oth">${detL('ko',`其他科考過的知識（${O.length} 條，不計入${SN[sb][1]}考頻）`,()=>knList(knGroup(O),'kq',y=>({...(y.c?{full:1}:{}),sm:srcOf(y)}),[uname(d.id).toLowerCase(),d.id]),'fq')}</div>`:'')+ksec('full',one||d?'完整觀念':'單元導覽',full)+ksec('conf','易混淆比較',conf),
    (d?relSec(d,ev,P.flatMap(x=>[x.a,x.b]),id===d.id?'':ts[0],one):topRel(id,all))+(kb?bookSec(s,one?ts[0]:id,ts,Object.keys(kb.q).filter(i=>BY[i]&&inY(BY[i])&&ts.includes((BY[i].b||BY[i]).t))):d?unitBooks(d,ev,rx,sb):'')+(d&&id===d.id?nameSec(d):''),
    freqSec({by:c.by,q:c.q,all,core:c.core,how:c.how||[]})+(d&&id===d.id?unitTools(d):'')+doneRow(id)+nx);
}
// 章：底下的細項與主要單元；灰字是同一個單元在其他科考過的題數
function kidNav(id,all,d){
  if(d&&!node(id)){const k=KID[d.id]||[];return k.length?`<h3>底下的單元</h3>${tree(k,0)}`:''}
  const kids=kidsOf(id).filter(k=>tc(k).n),A=unitsIn(all),N=new Map(A),dup=new Set,C=counts(),s=node(id).s,mk=Math.max(1,...kids.map(k=>tc(k).n));
  for(const k of new Set([...kids,...topsOf(id)])){const f=inTopic(k),Q=all.filter(r=>f(r)===1);for(const[u,n]of unitsIn(Q))if(n/(N.get(u)+Q.length-n)>=.8)dup.add(u)}
  const U=A.filter(x=>!dup.has(x[0])),mx=U[0]?.[1]||1,lim=pg.st.mu?200:10;
  return(kids.length>1?`<h3>${CHAP[id]&&SEC[kids[0]]?'節與細項':'細項'}</h3><ul class="bars">${kids.map(k=>`<li><a href="#ch-${k}" data-tab="k"><span class="nm">${cmpTx(node(k).name)}${um(k)?.f===2?`<i class="fg k">${ic('check')}</i>`:um(k)?.f===1?`<i class="fg">${ic('flag')}</i>`:''}</span>${mt(tc(k).n/mk)}<span class="n">${tc(k).n}</span></a></li>`).join('')}</ul>`:'')
    +(U.length?`<h3>${kids.length>1&&dup.size?'其他常考單元':'主要單元'}</h3><ul class="bars">${U.slice(0,lim).map(([u,n])=>{const o=SUB.filter(x=>x[0]!==s&&C[u].sub[x[0]]).map(x=>keepw(`${x[1]} ${C[u].sub[x[0]]}`)).join('、');return`<li><a href="#disease-${u}" data-tab="k"${C[u].own<C[u].all?'':''}><span class="nm">${cmpTx(uname(u))}${o?`<small>${o}</small>`:''}</span>${mt(n/mx)}<span class="n">${n}</span></a></li>`}).join('')}</ul>${U.length>lim?`<button class="lk mr" data-a="st" data-k="mu" data-v="1">看全部 ${U.length} 個</button>`:''}<p class="note">右側是核心題數，灰字是其他科的題數。</p>`:'');
}
// 細項：這裡考到的單元、同一章的其他細項
function topRel(id,all){
  const U=TOP[id]?unitsIn(all).slice(0,12):[],p=chain(id).at(-2),sib=p?kidsOf(p).filter(k=>k!==id&&tc(k).n):[];
  return ksec('rel','相關知識',(U.length?`<h3>這裡考到的單元</h3>${lks(U.map(([u,n])=>['disease-'+u,uname(u),n]))}`:'')+(sib.length?`<h3>同一${SEC[p]?'節':'章'}的其他內容</h3>${lks(sib.map(k=>['ch-'+k,noNo(node(k).name),tc(k).n]),' data-tab="k"')}`:''));
}
// 名稱：縮寫、別名、舊稱與學名
function nameSec(d){
  const nm=[['縮寫',d.ab],['別名',d.n_al],['舊稱',d.n_old],['其他譯名',d.n_tr],['台灣常見寫法',d.n_tw],['學名',d.n_sci],[d.kb?'商品名':'相關詞',d.n_rl]].map(([k,v])=>[k,noDup(d,v)]).filter(x=>x[1].length);
  return nm.length?ksec('name','名稱',`<dl class="names">${nm.map(([k,v])=>`<dt>${k}</dt><dd>${cmpTx(v.join('、'))}</dd>`).join('')}${(d.abx||[]).map(([a,us])=>`<dt>${E(a)} 也指</dt><dd>${us.filter(u=>DIS[u]).map(u=>link(u)).join('、')}</dd>`).join('')}</dl>${nm.some(x=>x[0]==='相關詞')?'<p class="note">相關詞只供搜尋，不是同義詞。</p>':''}${d.nq?'<p class="note">這份名稱是從舊的關鍵字表自動拆分的，還沒有逐項核對。</p>':''}`):'';
}
const unitTools=d=>{const mg=Object.keys(MG).filter(u=>MG[u]===d.id);return det('unit','整理這個單元',`<div class="box"><p class="note">合併後題目與考頻會加在一起，隨時可以取消。要拆分時先新增下層單元，再到題目的「考點與分類」把題目改過去。</p>${mg.map(u=>`<div class="chips"><button class="chip rm" data-a="unmerge" data-v="${u}"><span>已併入：${cmpTx(DIS[u].zh)}，取消合併</span></button></div>`).join('')}
  <div class="fld"><input type="text" list="dislist" id="mg-in" placeholder="輸入要併入的單元名稱" aria-label="併入哪個單元"><button class="btn sm" data-a="merge">併入該單元</button></div>
  <div class="fld"><input type="text" id="nu-in" placeholder="新的下層單元名稱" aria-label="新的下層單元名稱"><button class="btn sm" data-a="newunit">新增下層單元</button></div></div>`,'uo')};
/* 筆記面板：閱讀和作答時都能開著寫，輸入就存。桌機停在畫面右下角，點其他地方不會關 */
function notePop(id){
  const N=(DIS[id]?byLv(id,pg.st.own).P:node(id)?filtered({...F0,topic:id}):[]).map(r=>[r,get('mk',r.i)?.t]).filter(x=>x[1]);
  return`<textarea class="big" data-un="${id}" aria-label="筆記" placeholder="寫下自己的整理、口訣或容易混淆的地方，會自動儲存">${E(um(id)?.t||'')}</textarea><div class="set"><span>熟悉程度</span>${flagSeg(id)}</div>
  ${N.length?`<p class="lb">寫在題目上的筆記</p><ul class="ul">${N.map(([r,t])=>`<li><button data-a="ids" data-v="${r.i}"><span class="tx"><span>${E(t)}</span><small>${E(exName(r.e))}${SN[r.s][1]}第 ${r.n} 題${dfTag(r.i)}</small></span></button></li>`).join('')}</ul>`:''}`;
}

/* ───────── 章節與細項 ───────── */
const topsOf=id=>TOP[id]?[id]:(CHAP[id]||SEC[id]).topics.map(t=>t.id);
const nz=s=>noNo(s).replace(/（[^）]*）/g,'').trim();
// 資料裡只有「章」有自己的英文名。細項借用同名單元的英文，沒有就不顯示，不拿上一層的代替
const topEn=id=>{if(CHAP[id])return CHAP[id].en||'';const n=nz(node(id).name),d=DL.find(d=>!MG[d.id]&&nz(d.zh)===n)||DL.find(d=>!MG[d.id]&&(d.n_al||[]).some(x=>nz(x)===n));return d&&nz(d.en||'')!==n?d.en||'':''};
const chF=id=>{const t=pg.st;return{...F0,topic:t.t||id,wide:t.w||'',dis:t.u||'',own:t.u&&!t.uf?'1':'',lv:t.u?'P':'',fc:t.fc||'',sort:t.so||'new',seed:t.seed}};
const fxN=(n,by,core,m)=>`<span>${core?'核心題':'題目'} <b>${nf(n)}</b></span><span>考過 <b>${nEx(by)}</b>／${m||EX.length} 場</span>`;
// 考過兩場以上、或對照過教材的考點
const isKn=r=>r.k?.[0]==='K'||repK().has(ek(r));
/* 第一個頁籤的名稱：有教材整理或單元內容的是「知識重點」；沒有的科目列出底下的細項與反覆考的考點，不假裝有重點；兩樣都沒有就不出現，直接看考題 */
function kName(id,all){
  const n=node(id),u=twins().T2U[id];if(hasKB(n.s)&&topsOf(id).some(t=>KTP[t])||u&&(DIS[u].c.length||DIS[u].kb))return'知識重點';
  return kidsOf(id).filter(k=>tc(k).n).length>1||all.some(isKn)?'單元與考點':'';
}
// 目前的頁籤；舊版的閱讀指南、考點與單元、常考觀念、我的筆記都併進第一個
const tabOf=k=>!k?'q':pg.st.tab==='q'?'q':'k';
function chapPage(){
  const id=pg.a,n=node(id);if(!n)return lost('沒有這個章節');
  const s=n.s,c=tc(id),all=filtered({...F0,topic:id}),kn=kName(id,all),tb=tabOf(kn),u=twins().T2U[id];visit('ch-'+id,tb);
  return`<div class="in dt">${pageHead({id,name:pgName(id),en:topEn(id),fx:fxN(c.n,c.by),n:c.n,x:(n.nt?`<p class="note">收錄：${E(n.nt)}</p>`:'')+(CHAP[id]?.topics.some(t=>t.tx)?toxMore(s):'')})}
  ${tabs([...kn?[['k',kn]]:[],['q','歷屆考題',c.n]],tb)}
  <div id="tabc">${tb==='q'?chapQ(id):kTab({id,ts:topsOf(id),d:u?DIS[u]:null,all,own:0,by:c.by,q:{sub:s,topic:id},core:IDX.filter((f=>r=>f(r)===1)(inTopic(id))),how:['題數以這一科考卷的主要章節計，同一題在同一章只算一次。']})}</div></div>`;
}
function chapQ(id){
  const t=pg.st,kids=kidsOf(id).filter(k=>tc(k).n||tc(k).oth),f=chF(id),L=filtered(f),U=unitsIn(filtered({...f,dis:'',lv:''})).filter(x=>x[1]>1||x[0]===t.u).slice(0,60),more=filtered({...f,wide:'1'}).length-filtered({...f,wide:''}).length;
  return`<div class="qw"><div class="fr"><p class="cnt"><b>${nf(L.length)}</b> 題</p>${kids.length>1?fsel('t','細項',[['',SEC[id]?'整節':'整章'],...kids.map(k=>[k,`${noNo(node(k).name)}（${tc(k).n}）`])],t.t||''):''}${U.length>1?fsel('u','單元',[['','全部單元'],...U.map(([u,k])=>[u,`${uname(u)}（${k}）`])],t.u||''):''}${more||t.w?tog('wide','','其他科與次要章節',more,t.w,'其他科考卷也屬於這裡的題目，以及以這裡為次要章節的題目'):''}${fcChip()}<span class="mute dn1" id="done">${doneText(L)}</span></div>
  ${qblock(L,{kt:!!kName(id,filtered({...F0,topic:id})),none:'這個範圍沒有題目。',sv:f.sort,end:nextCh(id)})}</div>`;
}
const fcChip=()=>pg.st.fc?`<button class="chip rm" data-a="facet" data-k="" aria-label="移除條件">${[...pg.st.fc].map(k=>FN[k]).join('、')}${ic('x')}</button>`:'';
// 細項的名稱太籠統（基本觀念、測定法…）時補上節名
const pgName=id=>TOP[id]&&(VAGUE.test(noNo(node(id).name))||GEN.test(noNo(node(id).name)))?tName(id):node(id).name;
// 目錄上的下一個
function nextCh(id){
  const a=TOP[id]?chapsOf(node(id).s).flatMap(c=>c.topics.map(t=>t.id)):SEC[id]?Object.values(SEC).filter(g=>g.s===node(id).s).map(g=>g.id):chapsOf(node(id).s).map(c=>c.id),i=a.indexOf(id),n=a.slice(i+1).find(k=>tc(k).n);
  return n?`<a class="next" href="#ch-${n}" data-tab="${pg.st.tab==='q'?'q':'k'}"><small>下一${CHAP[n]?'章':SEC[n]?'節':'項'}</small><span>${cmpTx(pgName(n))}</span>${ic('right')}</a>`:'';
}

/* ───────── 疾病、藥物與觀念 ───────── */
// 這個單元的題目依層級分好；own＝只看直接標到它的題目
const byLv=(id,own)=>cached('lv'+(own?'o':'')+id,()=>{const f=famOf(id,own),b=Object.fromEntries([...ALL].map(l=>[l,[]]));for(const r of RX){const l=lvOf(r,f);if(l)b[l].push(r)}for(const l of ALL)b[l].sort(byNew);return b});
/* 科目篩選（pg.st.sub）：知識重點與歷屆考題共用，頁首題數、場次、清單與練習都從這裡取題目，不各算各的。
   s 實際套用的科目（''＝全部）、by 各層級的題目、all 不分科目的、L 有題目的科目、lost 選了但這個範圍沒有題目的科目（改列全部，並在頁首說明） */
function subF(id,own){
  const all=byLv(id,own),on=pg.st.lv||'P',w=SN[pg.st.sub]?pg.st.sub:'',has=k=>[...ALL].some(l=>(l==='P'||on.includes(l))&&all[l].some(r=>r.s===k)),s=w&&has(w)?w:'';
  return{s,all,lost:w&&!s?w:'',L:SUB.filter(x=>has(x[0])),by:s?Object.fromEntries([...ALL].map(l=>[l,all[l].filter(r=>r.s===s)])):all};
}
const subPick=(F,n=k=>F.all.P.filter(r=>!k||r.s===k).length)=>F.L.length>1?fsel('sub','科目',[['',`全部科目（${n('')}）`],...F.L.map(x=>[x[0],`${x[1]}（${n(x[0])}）`])],F.s):'';
// 這一科有考卷的場次
const exS=s=>cached('exs'+s,()=>exN(RX.filter(r=>r.s===s)));
// 從別的頁面點進知識單元時，先看哪一科：題目→那一題的科目；單科的章節、科目學習、知識庫清單→同一科；麵包屑→那一頁上次的設定；其餘看全部
function subFrom(a,h){
  if(!h.startsWith('disease-')||h===pg.h)return;const q=a.closest('.q')?.dataset.i;if(q&&BY[q])return BY[q].s;
  if(a.closest('#bar'))for(let i=trail.length-1;i>=0;i--){const p=PGS.get(trail[i]);if(p?.h===h)return p.st.sub||''}
  if(a.closest('#pane')&&pg.b==='disease')return S.dis.sub||'';
  return pg.b==='ch'?node(pg.a)?.s:pg.b==='learn'?S.learn.sc?'':S.learn.sub:pg.b==='disease'?pg.a?subF(pg.a,pg.st.own&&DIS[pg.a]?.kid).s:S.dis.sub:'';
}
function diseasePage(){
  const id=pg.a,d=DIS[id];if(!d)return lost('沒有這個單元');
  if(MG[id])return`<div class="in dt"><header class="dh"><h1>${cmpTx(d.zh)}</h1><p>你把它併入了「${E(DIS[MG[id]].zh)}」。</p><div class="acts"><a class="btn key" href="#disease-${MG[id]}">看合併後的單元</a><button class="btn" data-a="unmerge" data-v="${id}">取消合併</button></div></header></div>`;
  const t=pg.st,own=!!t.own&&!!d.kid,F=subF(id,own),by=F.by,all=by.P,sb=F.s,nS=o=>byLv(id,o).P.filter(r=>!sb||r.s===sb).length,ex={},tp=own?'':twins().U2T[id],tb=tabOf(1),fam=famOf(id,own);for(const r of all)ex[r.e]=(ex[r.e]||0)+1;
  const ownN=d.kid?nS(1):0,allN=d.kid?nS():all.length,sg=d.kid&&(ownN&&ownN<allN||own)?seg('own','題目範圍',[[0,`含下層單元 ${allN}`],[1,`只看總論 ${ownN}`]],own?1:0):'',ss=subPick(F),en=sameEn(d)?enShort(d):(d.en||'')+(d.ab?.[0]&&!(d.en||'').includes(d.ab[0])?`（${d.ab[0]}）`:'');visit('disease-'+id,tb);
  return`<div class="in dt">${pageHead({id,name:d.zh,en,tg:spOf(d)?`<span>${E(spOf(d))}</span>`:'',fx:all.length?fxN(all.length,ex,1,sb&&exS(sb)):`<span>${yl()}${sb?SN[sb][1]+'考卷':''}沒有以它為核心的考題</span>`,n:tb==='q'?disL(d,by).length:all.length,
    x:(sg||ss?`<div class="dhf">${ss}${sg}</div>`:'')+(F.lost?`<p class="tipb">${yl()}的${SN[F.lost][1]}考卷沒有以它為核心的考題，已改列全部科目。</p>`:'')})}
  ${tabs([['k','知識重點'],['q','歷屆考題',all.length]],tb)}
  <div id="tabc">${tb==='q'?tabQ(d,by,sb):kTab({id,ts:tp?[tp]:[],d,all,every:F.all.P,sb,own,by:ex,q:{dis:id,own:own?'1':'',lv:'P',sub:sb},core:IDX.filter(r=>(!sb||r.s===sb)&&r.P.some(u=>fam.has(u))),how:[sb?`只計${SN[sb][1]}考卷的題目。`:'','題數是核心題數，也就是不懂這個單元就答不出來的題目；只在選項或病例背景出現的不算。',d.kid?'含下層單元時，同一題只算一次。':'']})}</div></div>`;
}
/* 歷屆考題：預設只列核心題，題數與知識庫、搜尋結果一致；次要與鑑別可以加進來，其他層級收在「其他」 */
const disL=(d,by)=>{const t=pg.st,on=t.lv||'P';return[...ALL].filter(l=>on.includes(l)).flatMap(l=>by[l]).filter(r=>!t.fc||r.f&&t.fc.includes(r.f))};
function tabQ(d,by,sb){
  const t=pg.st,on=t.lv||'P',pool=disL(d,by);
  const f={sort:t.so||'new',seed:t.seed},L=order(pool,f),nP=new Set(by.P.map(r=>r.i)),co=on==='P'?0:L.filter(r=>nP.has(r.i)).length,lvs=[...ALL].filter(l=>by[l].length);
  return`<div class="qw"><div class="fr"><p class="cnt"><b>${nf(L.length)}</b> 題${co&&co<L.length?`<small>　其中核心 ${co}</small>`:''}</p>${lvs.length>1?`<button class="cbtn${on==='P'?'':' on'}" data-a="flt" data-v="lv" aria-haspopup="dialog"><span>${on==='P'?'只列核心題':[...ALL].filter(l=>on.includes(l)).map(l=>LN[l]).join('＋')}</span>${ic('down','dn')}</button>`:''}${fcChip()}<span class="mute dn1" id="done">${doneText(L)}</span></div>
  ${qblock(L,{kt:1,fam:famOf(d.id,t.own),sv:f.sort,none:'沒有符合的題目，試試加上其他層級或改年度。'})}${d.kb?`<div class="wm" id="kxro">${rxOther(d,sb)}</div>`:''}</div>`;
}
// 層級面板：每一層附上意思與題數
function lvPop(){const{by}=subF(pg.a,pg.st.own),on=pg.st.lv||'P';return`${[...ALL].filter(l=>by[l].length).map(l=>`<button class="mi" data-a="lv" data-v="${l}" aria-pressed="${on.includes(l)}"><span class="ckb">${on.includes(l)?ic('check'):''}</span><span>${l==='M'?'舊標記':LN[l]} ${by[l].length} 題<small>${LW[l]}</small></span></button>`).join('')}<p class="acts"><button class="btn key" data-a="shut">看結果</button></p>`}
// 其他題目只做文字比對，沒有逐題判讀是不是在考它，所以另外列、不計入核心題數
function rxOther(d,sb){
  if(!SUB.every(s=>textDone[s[0]])){allText().then(()=>{const e=$('#kxro');if(e&&pg.a===d.id)e.innerHTML=rxOther(d,sb)},()=>{});return''}
  const ws=[d.le,...d.al].filter(w=>w&&w.length>3&&/^[a-z]/.test(w)),fam=famOf(d.id),L=ws.length?RX.filter(r=>(!sb||r.s===sb)&&!lvOf(r,fam)&&(t=>t&&ws.some(w=>(t.q+' '+t.o.join(' ')).toLowerCase().includes(w)))(TXT[r.i])).sort(byNew):[];
  if(!L.length)return'';const c={};for(const r of L)c[r.s]=(c[r.s]||0)+1;
  return`<p>另有 ${L.length} 題只是文字提到 ${E(uname(d.id))}（${SUB.filter(s=>c[s[0]]).map(s=>`${s[1]} ${c[s[0]]}`).join('、')}），不計入核心題。<button class="lk" data-a="idl" data-v="${L.map(r=>r.i).join(' ')}" data-t="僅文字提及 ${E(uname(d.id))}">看這 ${L.length} 題</button></p>`;
}

/* ───────── 題庫練習 ─────────
   常用的篩選直接放在畫面上；少用的收在「進階篩選」，套用後以標籤列出，可以逐一移除 */
const ADV=['rep','ng','fc','an','og','img'];
const OPT=k=>({st:[['','全部作答狀態'],['todo','還沒作答'],['wrong','上次答錯'],['star','已收藏'],['note','有筆記']],rep:[['','全部'],['1','只看反覆出題']],ng:[['','全部'],['1','只看反向題'],['0','不看反向題']],fc:[['','全部'],...Object.entries(FN)],an:[['','全部'],...Object.entries(AN)],og:[['','全部'],...Object.entries(M.organs)],img:[['','全部'],['1','只看有圖片的題目']]}[k]);
const ALB={rep:'反覆出題',ng:'正向或反向題',fc:'出題方向',an:'動物種類',og:'器官系統',img:'圖片'};
const advN=f=>ADV.filter(k=>f[k]).length;
/* 章節分兩層選：「章節」只列大章，選了才出現「子單元」。兩個選單共用 f.topic 一個值：選整章時是章的代碼，選子單元時是節或細項的代碼，
   所以舊的存檔、返回時的還原和整章考題都照原來的方式運作 */
const chOf=t=>chain(t)[0]||'';
function chapOpts(f){
  const T=tcount(),v=chOf(f.topic),o=s=>chapsOf(s).map(c=>opt(c.id,`${c.name}（${T[c.id]?.n||0}）`,v)).join('');
  return opt('','全部章節',v)+(f.sub?o(f.sub):SUB.map(x=>`<optgroup label="${x[2]}">${o(x[0])}</optgroup>`).join(''));
}
// 子單元：選到的那一章底下的細項，實診再分節
function topicOpts(f){
  const c=CHAP[chOf(f.topic)],ev=evers();let g;
  return opt(c.id,'全部子單元',f.topic)+c.topics.filter(t=>ev.has(t.id)||t.id===f.topic).map(t=>{const h=inSec(t)&&t.g!==g?opt(t.g,'整節：'+t.gn,f.topic):'';g=t.g;return h+opt(t.id,(inSec(t)?'　':'')+t.name,f.topic)}).join('');
}
const bankFlt=f=>`<div class="flt">${ADV.map(k=>`<label class="sl"><span>${ALB[k]}</span>${sel(`data-f="${k}"`,OPT(k).map(x=>opt(x[0],x[1],f[k])).join(''))}</label>`).join('')}</div>${det('bfh','動物與器官系統怎麼分','<p class="note">動物以題幹寫到的為準，題幹沒寫就用核心疾病的宿主。器官系統由章節帶出；傳染與公衛的章節不分系統，也連到其他科章節的題目才查得到。</p>','how')}`;
const bankAct=()=>`<p class="acts"><button class="btn" data-a="advclr">清除進階條件</button><button class="btn key" data-a="shut">看 <span class="fnum">${nf(cur.L.length)}</span> 題</button></p>`;
/* 年度與梯次選單。值：空白＝全部年度，r3、r5、r10＝快速範圍，r＝目前的自訂範圍，y115＝一整年（兩次合計），其餘＝單一梯次。
   前三種改的是全站共用的年度範圍（S.yr），和「考試年度」面板是同一個設定；個別年度與梯次只篩題庫。
   快速範圍從題庫最新的年度往回算，題庫加入新的一年後會自動跟著變 */
const EYR=[[3,'近三年'],[5,'近五年'],[10,'近十年']];
const eyV=f=>f.y?'y'+f.y:f.exam||(S.yr?'r'+(EYR.find(x=>yrIs(x[0]))?.[0]??''):'');
function exOpts(f){
  const v=eyV(f),hi=Y.at(-1);
  return opt('','全部年度',v)+EYR.map(([k,t])=>`<option value="r${k}" label="${t}（${Math.max(Y[0],hi-k+1)}–${hi} 年）"${v==='r'+k?' selected':''}>${t}</option>`).join('')+(S.yr&&!EYR.some(x=>yrIs(x[0]))?opt('r',yl(),v):'')
   +[...Y].reverse().map(y=>{const e=M.exams.filter(x=>x.y===y);return opt('y'+y,y+' 年',v)+(e.length>1?[...e].reverse().map(x=>opt(x.id,'　'+x.label,v)).join(''):'')}).join('')+opt('set','自訂年度範圍…','');
}
// 套用選到的年度；選的年度不在目前範圍內時，範圍改回全部才找得到題目。回傳範圍有沒有變
function pickEy(v){
  const f=S.bank,hi=Y.at(-1),was=String(S.yr),k=v[0]==='r'?+v.slice(1):0;f.y=v[0]==='y'?v.slice(1):'';f.exam=/^\d/.test(v)?v:'';
  if(!v)setY();else if(k)setY(hi-k+1,hi);else if(v!=='r'){const y=+f.y||M.exams.find(e=>e.id===v)?.y;if(!inY({yy:y}))setY()}
  return String(S.yr)!==was;
}
// 在題庫頁改年度範圍時，原本選的單一年度或梯次就不再套用（同一個選單只能有一個值）
const yrB=()=>{if(pg.b==='bank')S.bank.y=S.bank.exam=''};
// 題庫篩選列每個選單的值，以及要不要標成「已套用」
const bankV=k=>{const f=S.bank;return k==='ey'?eyV(f):k==='ch'?chOf(f.topic):f[k]},bankOn=k=>k==='topic'?!!S.bank.topic&&!CHAP[S.bank.topic]:!!bankV(k);
const bankSel=(k,l,o)=>`<label class="fs${bankOn(k)?' on':''}"><span class="vh">${l}</span>${sel(`data-f="${k}"`,o)}</label>`,subSel=f=>f.topic?bankSel('topic','子單元',topicOpts(f)):'';
function bank(){
  const f=S.bank;
  return`<div class="in bkp"><header class="ph"><h1>題庫練習</h1></header>
  <div class="sbar"><label class="sbox">${ic('search')}<input type="search" id="kw" value="${E(f.kw)}" placeholder="題幹或選項裡的字、題號" aria-label="搜尋題目文字，可用空白分隔多個詞" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></label></div>
  <div class="fr bfr">${bankSel('sub','科目',opt('','全部科目',f.sub)+SUB.map(x=>opt(x[0],x[2],f.sub)).join(''))}${bankSel('ey','年度與梯次',exOpts(f))}${bankSel('ch','章節',chapOpts(f))}<span class="fst" data-c="${chOf(f.topic)}">${subSel(f)}</span>${bankSel('st','作答狀態',OPT('st').map(x=>opt(x[0],x[1],f.st)).join(''))}<span class="fbt">${sheetBtn('bank','進階篩選',advN(f))}</span></div>
  <div id="res">${bankRes(f)}</div></div>`;
}
const redoRes=()=>{const r=$('#res');if(r)r.innerHTML=pageRes();pg.fix?.();watch()};
/* 題庫依作答狀態篩選時，剛作答完的題目會不再符合條件。離開前記下這些題目（pg.kq，見 leave），返回時仍留在清單裡，才回得到原來那一題；
   條件一改（kf 不同）就不再保留 */
const bankK=f=>JSON.stringify([f,S.yr]);
const bankL=f=>{const L=filtered(f),h=new Set(L.map(r=>r.i)),K=f.st&&pg.kf===bankK(f)?(pg.kq||[]).filter(i=>BY[i]&&!h.has(i)).map(i=>BY[i]):[];return K.length?order([...L,...K],f):L};
// 在題庫搜尋框輸入題號：照樣受上面的篩選限制。被篩掉時說明原因並給入口，不替使用者清除條件
function bankEx(x){
  if(x.bad)return empty(x.bad==='y'?`題庫沒有 ${x.y} 年的考題。`:x.bad==='t'?`${x.y} 年沒有第 ${E(x.t)} 次考試。`:`這份考卷沒有第 ${x.n} 題。`).replace(/<button.*<\/button>/,'');
  const[e,k]=[x.E[0],x.S[0]],one=x.ids.length===1,p=x.E.length===1&&x.S.length===1;
  return`<div class="empty"><p>${one?'找得到這一題':'找得到這些題目'}，但不在目前的篩選條件裡。</p>${one?`<button class="btn" data-a="ids" data-v="${x.ids[0]}">直接看這一題</button>`:p?`<button class="btn" data-a="pap" data-v="${e}|${k}">直接看這份試卷</button>`:''}</div>`;
}
function bankRes(f){
  const need=needText(f);if(need.length){Promise.all(need.map(loadText)).then(redoRes,()=>{const r=$('#res');if(r)r.innerHTML=empty('題目文字載入失敗，請檢查網路。','<button class="btn" data-a="retry">再試一次</button>')});return wait('題目文字載入中')}
  const L=bankL(f),x=f.kw&&exOf(f.kw);if(x&&!L.length)return sumbar(L,f)+bankEx(x);return sumbar(L,f)+qblock(L,{none:'沒有符合條件的題目。試著減少一個條件。',sim:f.sim,sv:f.sort,md:1});
}
// 題數、已套用的條件、清除。常用條件在上面的選單就看得到，這裡只列看不到的
const FL={sub:v=>SN[v][2],y:v=>v+' 年',exam:exName,topic:v=>tName(v),dis:v=>DIS[v]?.zh,kw:v=>`「${v}」`,st:v=>OPT('st').find(x=>x[0]===v)?.[1],rep:()=>'反覆出題',ng:v=>v==='1'?'只看反向題':'不看反向題',fc:v=>[...v].map(k=>FN[k]).join('、'),an:v=>AN[v],og:v=>M.organs[v],img:()=>'有圖片',cs:v=>({1:'已逐題校正',0:'待校正',ed:'我改過的',chk:'待確認'})[v]};
function sumbar(L,f){
  const top=['sub','y','exam','kw','topic','st'],on=Object.keys(FL).filter(k=>f[k]&&!(k==='dis'&&!DIS[f.dis])),more=f.topic&&!f.set&&f.wide!=='o'?filtered({...f,wide:'1'}).length-filtered({...f,wide:''}).length:0;
  return`<div class="fr sm1"><p class="cnt"><b>${nf(L.length)}</b> 題</p><span class="mute dn1" id="done">${doneText(L)}</span>${on.filter(k=>!top.includes(k)).map(k=>`<button class="chip rm" data-a="clr" data-k="${k}" aria-label="移除條件：${E(FL[k](f[k]))}">${E(FL[k](f[k]))}${ic('x')}</button>`).join('')}${more||f.wide==='1'?tog('clrw','','含次要章節與其他科',more,f.wide==='1'):''}${on.length||S.yr?'<button class="lk" data-a="reset">全部清除</button>':''}</div>`;
}

/* ───────── 單一條件的題目清單（從統計、頁碼、同考點等地方點進來） ───────── */
function listTitle(f){
  if(f.set)return inSet(f.set)?.n??'校正對照的題目';if(f.sim){if(XK[f.sim])return XK[f.sim][1];const kp=f.sim[0]==='K'&&kpOf(f.sim.slice(1)),r=RX.find(r=>r.k===f.sim&&r.p)||BY[f.sim];return kp?.[0]||KG.tt[f.sim]||r?.p||'同一個考點的題目'}
  if(f.ids&&!f.ids.includes(' ')){const r=BY[f.ids];return r?`${exName(r.e)}${SN[r.s][1]}第 ${r.n} 題`:'題目'}
  const a=[f.dis&&uname(f.dis),f.topic&&(f.wide==='o'?`其他科考卷中屬於「${tName(f.topic)}」`:tName(f.topic)),f.fc&&[...f.fc].map(k=>FN[k]).join('、'),f.kw&&`「${f.kw}」`,f.sub&&!f.topic&&SN[f.sub][1],f.y&&f.y+' 年',f.exam&&exName(f.exam)].filter(Boolean);return pg.st.t||a.join('，')||'題目';
}
const listK=f=>f.sim?.[0]==='K'||XK[f.sim]?f.sim:pg.st.kk||'';
function listPage(){
  const f=pg.st.f;if(!f)return lost('這份清單已經失效');
  // 同一個考點的清單：對照過教材的，標題是核心知識，下面列教材位置
  const k=listK(f),x=k&&(XK[k]?know(k):know(k,f.sub||f.topic?{s:f.sub,t:f.topic}:undefined));if(k)for(const s of new Set((x.cs||[k.slice(1)]).map(kpSub)))if(hasKB(s)&&!KB[s])loadKB(s).then(again('list'),()=>{});
  return`<div class="in dt"><header class="dh lh"><h1>${cmpTx(listTitle(f))}</h1></header>${x?.kp?`<div class="qw">${knTop(x,{full:1})}</div>`:f.sim&&KG.tp.has(f.sim)?'<p class="note qw">同一個主題的綜合題，每題考的細節不同，不算同一個知識反覆考。</p>':''}<div id="res" class="qw">${listRes(f)}</div></div>`;
}
function listRes(f){
  if(f.set&&!(CHG&&OLD)){Promise.all([lazy('change'),lazy('old'),lazy('why')]).then(()=>render(true));return wait('校正紀錄載入中')}
  const need=needText(f);if(need.length){Promise.all(need.map(loadText)).then(redoRes,()=>{});return wait('題目文字載入中')}
  const L0=filtered(f),hf=f.kw&&!f.dis&&!f.sim&&!f.set&&!f.ids?kwFam(f.kw):null,lab=r=>hitOf(lvOf(r,hf)),hc={};if(hf)for(const r of L0)hc[lab(r)]=(hc[lab(r)]||0)+1;
  const hl=hf&&hc[pg.st.hl]?pg.st.hl:'',L=hl?L0.filter(r=>lab(r)===hl):L0,Z=f.sim&&(f.sub||f.topic)?{s:f.sub,t:f.topic}:undefined,x=f.sim?know(f.sim,Z):null,G=f.sim?x.main.length?x.main:L:[],k=kindText(G),ss=f.sim&&new Set(G.map(r=>r.s)).size>1?`（${subCnt(x)}）`:'';
  return`<div class="fr"><p class="cnt">${f.sim&&!f.no?'共 ':''}<b>${nf(L.length)}</b> 題</p>${f.lv&&f.lv!=='P'?`<span class="mute">計入：${[...f.lv].map(l=>LN[l]).join('、')}</span>`:f.dis?'<span class="mute">核心題</span>':''}${f.sim?`${k?`<span class="mute">${f.no?keepw(`這個${KG.tp.has(f.sim)?'主題':'考點'}${Z?scN(Z):''}共 ${G.length} 題｜`):''}${k}${keepw(`・考過 ${exN(G)} 場`)}${ss}</span>`:`<span class="mute">考過 ${exN(G)} 場${ss}</span>`}`:''}${f.kw?`<span class="mute">題幹或選項有「${E(f.kw)}」</span>`:''}${f.ay&&S.yr?`<span class="mute">${f.exam&&EX.some(e=>e.id===f.exam)?'':'含目前年度範圍外的題目'}</span>`:''}<span class="mute dn1" id="done">${doneText(L)}</span></div>${hf?`<div class="chips kxhf" role="group" aria-label="和搜尋詞的關係">${[['',`全部 ${nf(L0.length)}`],...[...HO].filter(k=>hc[k]).map(k=>[k,`${HIT[k]} ${nf(hc[k])}`])].map(([k,t])=>`<button class="chip" data-a="st" data-k="hl" data-v="${k}" aria-pressed="${k===hl}">${t}</button>`).join('')}</div>`:''}${qblock(L,{sv:f.sort,sim:f.sim,z:Z,set:f.set,md:L.length>1,fam:f.dis&&f.lv!=='P'?famOf(f.dis,f.own):hf,hit:hf?1:0,none:'沒有符合的題目。'})}`;
}
const pageRes=()=>pg.b==='bank'?bankRes(S.bank):pg.b==='list'?listRes(pg.st.f):pg.b==='learn'?learnRes():pg.b==='disease'?wikiRes():'';
// 目前頁面清單所用的篩選條件（可修改的那一份）
const curF=()=>pg.b==='bank'?S.bank:pg.b==='list'?pg.st.f:pg.b==='review'?pg.st:null;

/* ───────── 我的複習 ─────────
   個人紀錄一律列出全部年度，不受考試年度設定影響，免得以為紀錄不見了 */
const recs=(k,ok)=>{const A=[];for(const[p,o]of Object.entries(P[k]))for(const[n,v]of Object.entries(o)){const r=BY[p+'-'+n.padStart(2,'0')];if(r&&v&&ok(v))A.push([r,v])}return A};
const RV=[['kp','待複習知識','toc','答錯、還不穩，或你標了待加強'],['wrong','錯題本','wrong','上次答錯的題目，再次答對就移出'],['fav','我的收藏','mark','題目、疾病、藥物、知識與章節'],['note','我的筆記','pen','寫在題目、單元與章節上的筆記']],RVX=[...RV,['recent','最近閱讀','hist','']];
/* 還沒掌握的知識點：只看做過的題目。lv 1＝有題目上次答錯，2＝還不穩；錯得多、題目多的在前 */
const todoK=()=>{const s=new Set;for(const[r]of recs('ans',()=>1))for(const c of r.kp||[])s.add(c);return[...s].map(c=>({c,m:kpLevel(KPI[c])})).filter(x=>x.m.lv===1||x.m.lv===2).map(x=>({...x,x:know('K'+x.c,{s:kpSub(x.c)})})).sort((a,b)=>a.m.lv-b.m.lv||b.m.bad-a.m.bad||knCmp(a.x,b.x))};
/* 待複習的數量。知識點和章節、單元是不同層級，分開算：有知識點就以「條」為主，其他的寫在說明裡 */
function todoN(A){const k=todoK().length,u=new Set([...marks().filter(x=>x[1].f===1).map(x=>x[0]),...weakT(A).map(w=>w.t)]).size;return{k,u,n:k||!u?`<b>${nf(k)}</b> 條`:`<b>${nf(u)}</b> 個`,d:k&&u?`答錯或還不穩，另有 ${u} 個單元`:u?'你標了待加強，或答錯率高的章節與單元':'答錯、還不穩，或你標了待加強'}}
// 答錯率高的章節：作答滿 3 題，依「歷年題數 × 答錯率」排
function weakT(A){
  const T={},tot={};for(const r of IDX)tot[r.t]=(tot[r.t]||0)+1;for(const[r,a]of A){const t=T[r.t]??={t:r.t,n:0,k:0};t.n++;if(a.k)t.k++}
  return Object.values(T).filter(t=>t.n>=3&&t.k<t.n&&TOP[t.t]).map(t=>({...t,w:(1-t.k/t.n)*tot[t.t],tot:tot[t.t]})).sort((a,b)=>b.w-a.w).slice(0,20);
}
function review(){
  const a=pg.a;if(a&&RVX.some(x=>x[0]===a))return reviewSub(a);
  if(!ready)return`<div class="in rvp"><header class="ph"><h1>我的複習</h1></header>${wait('紀錄載入中')}</div>`;
  const A=recs('ans',()=>1),bad=A.filter(x=>!x[1].k).length,mk1=marks(),r=runLeft(),td=todoN(A),N={wrong:[bad,'題'],fav:[recs('mk',v=>v.s).length+mk1.filter(x=>x[1].s).length,'項'],note:[recs('mk',v=>v.t).length+mk1.filter(x=>x[1].t).length,'則']};
  const sub=SUB.map(s=>{const x=A.filter(y=>y[0].s===s[0]);return[s,x.length,x.filter(y=>y[1].k).length,IDX.filter(r=>r.s===s[0]).length]});
  return`<div class="in rvp"><header class="ph"><h1>我的複習</h1></header>
  ${r?`<a class="contb" href="#practice">${ic('prac')}<span class="tx"><b>接著練習：${cmpTx(r.t)}</b><small>做了 ${runN(r)+runV(r)}／${r.ids.length} 題</small></span>${ic('right')}</a>`:''}
  <ul class="menu">${RV.map(([k,t,i,d])=>`<li><a href="#review-${k}">${ic(i)}<span class="tx"><b>${t}</b><small>${k==='kp'?td.d:d}</small></span><span class="n">${k==='kp'?td.n:`<b>${nf(N[k][0])}</b> ${N[k][1]}`}</span>${ic('right')}</a></li>`).join('')}</ul>
  ${A.length?'':'<p class="note">在任何題目點選項就會開始記錄；只看答案不會記錄。</p>'}
  ${det('prog','各科進度',`${A.length?`<p class="mute">共做過 ${nf(A.length)} 題，答對 ${pct(A.length-bad,A.length)}。</p>`:''}<ul class="prog">${sub.map(([s,n,k,all])=>`<li><b>${s[2]}</b>${mt(n/all)}<span class="n">${nf(n)}<em>／${nf(all)} 題</em></span><span class="n">${n?`答對 ${pct(k,n)}`:'<em>還沒作答</em>'}</span></li>`).join('')}</ul>`)}
  <p class="note tail"><a class="lk" href="#review-recent">最近閱讀紀錄</a>　${me?syncT()+'。':'紀錄只存在這台裝置，登入後換裝置也看得到。'} <button class="lk" data-a="acct" aria-haspopup="dialog">${me?'我的帳號':'登入'}</button></p></div>`;
}
const subSeg=(L,cur)=>{const c={};for(const r of L)c[r.s]=(c[r.s]||0)+1;const ss=SUB.filter(s=>c[s[0]]);return ss.length>1?fsel('sub','科目',[['','全部科目'],...ss.map(s=>[s[0],`${s[1]}（${c[s[0]]}）`])],cur||''):''};
const none1=x=>`<div class="empty"><p>${x}</p></div>`;
const favTy=id=>node(id)&&!DIS[id]?'ch':catOf(DIS[id])[0]==='dis'?'dis':catOf(DIS[id])[0]==='rx'?'rx':'con';
function reviewSub(a){
  const t=pg.st;let b='';
  if(!ready)b=wait('紀錄載入中');
  else if(a==='kp')b=todoPage();
  else if(a==='wrong'){
    const A=stayQ(recs('ans',v=>!v.k).sort((x,y)=>y[1].t-x[1].t).map(x=>x[0]));
    // 剛練習時答錯的題目，重新進來時回到還沒作答的樣子，可以直接再做一次（只影響畫面，不動紀錄）
    if(!t.wr){t.wr=1;for(const r of A)delete live[r.i];keepAtt()}b=A.length?qRec(A,'最近答錯'):none1('目前沒有答錯的題目。答錯的題目會自動收進來，再次答對就移出。');
  }
  else if(a==='fav'){
    const U=marks().filter(x=>x[1].s).sort((x,y)=>y[1].at-x[1].at).map(x=>x[0]),Q=stayQ(recs('mk',v=>v.s).sort((x,y)=>(y[1].at||0)-(x[1].at||0)).map(x=>x[0])),c={q:Q.length};for(const id of U)c[favTy(id)]=(c[favTy(id)]||0)+1;
    const T=[['q','題目'],['dis','疾病'],['rx','藥物'],['con','知識'],['ch','章節']].filter(x=>c[x[0]]),ty=c[t.ty]?t.ty:T.length>1?'':T[0]?.[0],u=U.filter(id=>!ty||favTy(id)===ty);
    b=!T.length?none1('還沒有收藏。點題目右上角，或內容頁名稱旁的書籤，就會收進來。'):(T.length>1?`<div class="fr">${seg('fty','類型',[['','全部'],...T.map(([k,n])=>[k,`${n} ${c[k]}`])],ty||'','wr')}</div>`:'')+(u.length?`<ul class="ix">${u.map(id=>unitRow(id)).join('')}</ul>`:'')+(Q.length&&(!ty||ty==='q')?(u.length?'<h2>題目</h2>':'')+qRec(Q,'最近收藏'):'');
  }
  else if(a==='note'){
    const U=marks().filter(x=>x[1].t).sort((x,y)=>y[1].at-x[1].at),Q=recs('mk',v=>v.t).sort((x,y)=>(y[1].at||0)-(x[1].at||0));
    b=(U.length?`<section><h2>單元與章節</h2><ul class="nts">${U.map(([id,v])=>`<li><a href="#${DIS[id]?'disease-':'ch-'}${id}" data-tab="k" data-nt="1"><b>${cmpTx(DIS[id]?uname(id):tName(id))}</b><p>${E(v.t)}</p></a></li>`).join('')}</ul></section>`:'')+(Q.length?`<section><h2>題目</h2><ul class="nts">${Q.map(([r,v])=>`<li><button data-a="ids" data-v="${r.i}"><b>${E(exName(r.e))}${SN[r.s][1]}第 ${r.n} 題${dfTag(r.i)}</b><p>${E(v.t)}</p></button></li>`).join('')}</ul></section>`:'')||none1('還沒有筆記。內容頁名稱旁的筆記按鈕，和題目右上角的選單都可以寫。');
  }
  else{const V=visits().filter(v=>hName(v.h));b=V.length?`<ul class="ix">${V.map(v=>`<li><a href="#${v.h}" data-c="1"><span class="tx"><b>${cmpTx(hName(v.h))}</b><small>${cmpTx(whereOf(v.h))}</small></span><span class="ty">${ago(v.at)}</span></a></li>`).join('')}</ul>`:none1('還沒有閱讀紀錄。看過的單元和章節會列在這裡。')}
  return`<div class="in dt rs"><header class="dh lh"><h1>${RVX.find(x=>x[0]===a)[1]}</h1></header>${b}</div>`;
}
// 紀錄裡的題目清單。進來這一頁後才答對或取消收藏的題目先留在原位，重新進來才移出
// 返回時照離開前的順序（pg.od），在這一頁處理掉的（pg.kq）也留著；在別頁新增的放最前面，在別頁移除的就不再列出
function stayQ(A){
  if(!pg.od)return A;const h=new Set(A.map(r=>r.i)),k=new Set(pg.kq),o=pg.od.filter(i=>BY[i]&&(h.has(i)||k.has(i))),s=new Set(o);return[...A.filter(r=>!s.has(r.i)),...o.map(i=>BY[i])];
}
function qRec(all,nm){
  const t=pg.st,f={sort:t.so||'t',seed:t.seed},L0=all.filter(r=>!t.sub||r.s===t.sub),L=f.sort==='t'?L0:order([...L0],f);
  return`<div class="qw"><div class="fr"><p class="cnt"><b>${nf(L.length)}</b> 題</p>${subSeg(all,t.sub)}</div>${qblock(L,{sv:f.sort,md:1,srt:[['t',nm],['new','新到舊'],['rand','隨機']]})}</div>`;
}
/* 待複習知識：來源分成你自己標的、答錯、還不穩、答錯率高的章節。知識點和章節、單元分開列，數量不混著算；
   同一章如果自己標過又答錯率高，只列一次，兩個原因都寫。 */
const TSR=[['','全部來源'],['bad','答錯'],['soft','還不穩'],['me','你標的'],['rate','答錯率高的章節']];
function todoL(){
  const t=pg.st,s=t.sub||'',ch=t.tch||'',src=t.src||'',inS=x=>!s||x===s,K=todoK().filter(x=>(!src||src===(x.m.lv===1?'bad':'soft'))&&inS(kpSub(x.c))&&(!ch||chapOf(kpTop(x.c))===ch)),G=new Map;
  if(!src||src==='me')for(const[id,v]of marks().filter(x=>x[1].f===1).sort((x,y)=>y[1].at-x[1].at))G.set(id,['你標了待加強']);
  if(!src||src==='rate')for(const w of weakT(recs('ans',()=>1)))(G.get(w.t)||G.set(w.t,[]).get(w.t)).push(`做過 ${w.n} 題，答對 ${w.k} 題`);
  const cOf=id=>DIS[id]?unitCh('')[id]?.[0]?.[0]:CHAP[id]?id:(TOP[id]||SEC[id]).c,U=[...G].filter(([id])=>{const c=cOf(id);return(!s||(DIS[id]?counts()[id].sa[s]:CHAP[c]?.s===s))&&(!ch||c===ch)});
  return{K,U};
}
// 針對待複習的內容出題：知識點底下的題目，加上標了待加強的單元與章節；還沒答對的排前面
function todoQ(){const{K,U}=todoL(),s=new Set;for(const x of K)for(const i of KPI[x.c])s.add(BY[i]);for(const[id]of U)for(const r of DIS[id]?byLv(id).P:filtered({...F0,topic:id}))s.add(r);const w=r=>{const a=get('ans',r.i);return!a?1:a.k?2:0};return[...s].sort((a,b)=>w(a)-w(b)||byNew(a,b))}
function todoPage(){
  const t=pg.st,all=todoK(),{K,U}=todoL();if(!all.length&&!U.length&&!t.src&&!t.sub)return none1('目前沒有待複習的知識。作答後，答錯或還不穩的知識點會列在這裡；內容頁也可以自己標「待加強」。');
  if(!kbNeed([...new Set(K.map(x=>kpSub(x.c)))]))return wait('知識點載入中');
  const chs=t.sub?chapsOf(t.sub).filter(c=>all.some(x=>chapOf(kpTop(x.c))===c.id)||c.id===t.tch):[],lim=t.n||12,n=K.length+U.length;
  return`<div class="fr">${fsel('src','來源',TSR,t.src||'')}${fsel('sub','科目',[['','全部科目'],...SUB.map(s=>[s[0],s[1]])],t.sub||'')}${chs.length>1?fsel('tch','章節',[['','全部章節'],...chs.map(c=>[c.id,c.name])],t.tch||''):''}<span class="gap"></span>${n?pracBtn(1):''}</div>
  ${K.length?`<section><h2>知識點<span>${K.length}</span></h2><ul class="kns">${K.slice(0,lim).map(({c,m})=>knRow(know('K'+c,{s:kpSub(c)}),{full:1,sm:`${SN[kpSub(c)][1]}　${cmpTx(TOP[kpTop(c)]?.name||'')}　${keepw(`做過 ${m.n}／${KPI[c].length} 題`)}，${keepw(`答對 ${m.ok} 題`)}`})).join('')}</ul>${K.length>lim?`<button class="btn wide" data-a="st" data-k="n" data-v="${lim+30}">再顯示 ${Math.min(30,K.length-lim)} 條</button>`:''}</section>`:''}
  ${U.length?`<section><h2>章節與單元<span>${U.length}</span></h2><ul class="ix">${U.map(([id,w])=>unitRow(id,'',w.join('；'))).join('')}</ul></section>`:''}
  ${n?'':none1('這個條件沒有待複習的項目。')}
  ${how(['答錯：這個知識點有題目上次答錯。還不穩：答對了，但標的是記得答案或猜對、還沒標過「真的懂」，或只答對過一次。',`知識點只有對照過教材的科目才有（目前是${KBS.map(s=>SN[s][1]).join('、')}）；其他科請看答錯率高的章節與錯題本。`,'答錯率高的章節：作答滿 3 題才列，依歷年題數和答錯率排。','沒有另外排複習日期。'])}`;
}
const unitRow=(id,x='',w='')=>DIS[id]?`<li><a href="#disease-${id}" data-tab="k"><span class="tx"><b>${cmpTx(uname(id))}</b><small${w?'':' lang="en"'}>${cmpTx(w||enShort(DIS[id]))}</small></span><span class="ty">${x||kindOf(DIS[id])}</span><span class="n">${cn(id)}<em> 題</em></span></a></li>`:`<li><a href="#ch-${id}" data-tab="k"><span class="tx"><b>${cmpTx(tName(id))}</b><small>${cmpTx(w||whereOf('ch-'+id))}</small></span><span class="ty">${x||(SN[node(id).s][1]+(CHAP[id]?'章節':'細項'))}</span><span class="n">${tc(id).n}<em> 題</em></span></a></li>`;

/* ── 進階考頻分析的圖表 ── */
const lvKeys=(s,lv)=>{const k=lv==='chap'?t=>t.c:lv==='sec'?t=>t.g||t.c:t=>t.id,e=evers();return[...new Set(chapsOf(s).flatMap(c=>c.topics.map(k)))].filter(x=>e.has(x))};
const lvOpt=s=>s==='lab'?[['chap','章'],['sec','節'],['topic','項']]:[['chap','章節'],['topic','細項']];
const lvFix=(s,l)=>l==='sec'&&s!=='lab'?'chap':l;
// 節與項標出所屬的章：有編號的寫「第九章第二節」「Ch 9」，沒有編號的科目回傳空字串
const noOf=k=>{const c=chain(k);if(c.length<2)return'';const a=/^(Ch \d+|第[一二三四五六七八九十]+章)/.exec(CHAP[c[0]].name),b=c.length>2&&/^第[一二三四五六七八九十]+節/.exec(SEC[c[1]].name);return(a?a[0]:'')+(b?b[0]:'')};
const inCh=k=>{const c=chain(k);return c.length<2?'':noOf(k)||CHAP[c[0]].name},preN=k=>{const n=noOf(k);return n?`<small class="cno${n.length>5?' l':''}">${E(n)}</small>`:''};
// 每場平均題數的色階：固定級距，不同科目與年度可以直接對照
const bin=v=>v<=0?0:v<=1?1:v<=2?2:v<=4?3:v<=7?4:v<=12?5:6;
const legend=()=>`<div class="legend"><span>每場平均題數</span><span class="lgc">${['0','≤1','1–2','2–4','4–7','7–12','>12'].map((t,i)=>`<i class="h${i}">${t}</i>`).join('')}</span></div>`;
const stSort=(K,so,f)=>so==='toc'?K:[...K].sort((a,b)=>(so==='d'&&f?f(b)-f(a):0)||tc(b).n-tc(a).n);
const lvSeg=s=>seg('slv','層級',lvOpt(s),lvFix(s,S.stat.lv));
/* 章節比較：長條是目前年度範圍的每場平均，直線標記是拿來比較的期間（預設近五年） */
const sselT=(k,l,o,v)=>`<label class="fs"><span class="vh">${l}</span>${sel(`data-st="${k}"`,o.map(x=>opt(x[0],x[1],v)).join(''))}</label>`;
function winEx(){const w=String(S.stat.win),hi=EX.at(-1).y;if(w[0]==='y')return[EX.filter(e=>e.y===+w.slice(1)),w.slice(1)+' 年'];if(EXI[w])return[EX.filter(e=>e.id===w),EXI[w].label];return[EX.filter(e=>e.y>hi-+w),`近 ${w} 年`]}
function stBar(s){
  const t=S.stat,lv=lvFix(s,t.lv);let[W,wn]=winEx();if(!W.length){t.win=5;[W,wn]=winEx()}
  const K=lvKeys(s,lv),av=(by,X)=>X.reduce((n,e)=>n+(by[e.id]||0),0)/X.length,D={};for(const k of K){const b=tc(k).by;D[k]={p:av(b,EX),q:av(b,W),e:nEx(b)}}
  const L=stSort(K,t.so,k=>D[k].q-D[k].p),mx=Math.max(.1,...K.flatMap(k=>[D[k].p,D[k].q])),lim=pg.st.n||(lv==='chap'?99:40),same=W.length===EX.length,fl=k=>{const d=D[k],g=W.length>=3&&!same?d.q-d.p:0;return g>=.6&&d.q>=d.p*1.25?1:g<=-.6&&d.p>=d.q*1.25?-1:0},R=L.slice(0,lim),opts=[...[3,5,10].filter(n=>EX.some(e=>e.y<=EX.at(-1).y-n)).map(n=>[n,`對照近 ${n} 年`]),...[...yrs()].reverse().flatMap(y=>{const e=EX.filter(x=>x.y===y);return[['y'+y,`對照 ${y} 年`],...e.length>1?[...e].reverse().map(x=>[x.id,'　'+x.label]):[]]})];
  return`<div class="fr">${lvSeg(s)}${sselT('so','排列',[['n','依題數'],['d','依近年差距'],['toc','依目錄']],t.so)}${sselT('win','比較期間',opts,t.win)}</div>
  <p class="leg2"><span>每場平均題數</span><span><i class="now"></i>${yl()}</span>${same?'':`<span><i class="tk1"></i>${wn}</span>`}${R.some(k=>fl(k)>0)?`<span class="os">${ic('au')}變多</span>`:''}${R.some(k=>fl(k)<0)?`<span class="os">${ic('ad')}變少</span>`:''}</p>
  <ul class="cmp st1">${R.map(k=>{const d=D[k],up=fl(k)>0,dn=fl(k)<0;return`<li><a href="#ch-${k}"><span class="nm"><span>${cmpTx(node(k).name)}</span><small>${inCh(k)?E(inCh(k))+'，':''}${d.e===EX.length?'每場都考過':`${EX.length} 場考過 ${d.e} 場`}</small></span><span class="bt1">${mt(d.p/mx)}${same?'':`<i class="tk1" style="--p:${(d.q/mx).toFixed(3)}"></i>`}</span><span class="n"><b>${d.p.toFixed(1)}</b><small>${same?'':d.q.toFixed(1)}</small></span><span class="dl${up?' u':dn?' d':''}">${up?ic('au')+'<em>變多</em>':dn?ic('ad')+'<em>變少</em>':''}</span></a></li>`}).join('')}</ul>
  ${L.length>lim?`<button class="btn wide" data-a="st" data-k="n" data-v="999">顯示全部 ${L.length} 個</button>`:''}
  ${how([`每場考試 80 題。同一題可以屬於幾個主要章節，各章平均加起來會超過 80。`,W.length>=3&&!same?'差距在 0.6 題以上、而且差 25% 以上，才標變多或變少。':'','點章節看考題。題數是歷年統計，不代表下次一定會考。'])}`;
}
/* 年度熱圖：預設每年一格、同年兩場取平均；可切換成各梯次的原始題數。
   手機不畫大表，改成每章一條小色帶，點開看數字 */
function stHeat(s){
  const t=S.stat,lv=lvFix(s,t.lv),K=stSort(lvKeys(s,lv),t.so==='d'?'n':t.so),raw1=!!t.raw,lim=pg.st.n||(lv==='chap'?99:40),L=K.slice(0,lim);
  const cols=raw1?EX.map(e=>({k:e.id,y:e.y,t:e.short.split('-')[1]||'',l:e.label,v:b=>b[e.id]||0,n:b=>b[e.id]||0})):yrs().map(y=>{const e=EX.filter(x=>x.y===y),n=b=>e.reduce((s,x)=>s+(b[x.id]||0),0);return{k:'y'+y,y,t:y,l:y+' 年'+(e.length>1?`（${e.length} 場）`:''),v:b=>n(b)/e.length,n}});
  const tip=(k,c,b)=>`${tName(k)}，${c.l}：${c.n(b)} 題${!raw1&&c.l.includes('場')?`，平均 ${(+c.v(b).toFixed(1))}`:''}`;
  const top=`<div class="fr">${lvSeg(s)}${sselT('so','排列',[['n','依題數'],['toc','依目錄']],t.so==='toc'?'toc':'n')}${seg('sraw','格子',[[0,'每年平均','年平均'],[1,'各梯次題數','各梯次']],raw1?1:0)}</div>${legend()}`;
  const more=K.length>lim?`<button class="btn wide" data-a="st" data-k="n" data-v="999">顯示全部 ${K.length} 個</button>`:'',tail=`${more}<p class="note">${raw1?'格子是那一場考試的題數。':'格子是那一年每場的平均題數；109 年以前一年考兩次。'}點格子看那些題目。題數是歷年統計，不代表下次一定會考。</p>`;
  const yax=`<p class="yax" aria-hidden="true">${cols.map((c,i)=>`<span>${(!raw1||c.t!=='2')&&(c.y%5===0||i===cols.length-1)&&!(i&&i<cols.length-1&&cols.length-i<(raw1?3:2))?c.y:''}</span>`).join('')}</p>`;
  if(phone.matches)return`${top}${yax}<ul class="hs1">${L.map(k=>{const b=tc(k).by,o=pg.st.hx===k;return`<li${o?' class="o"':''}><button data-a="hx" data-v="${k}" aria-expanded="${o}"><span class="nm">${preN(k)}${cmpTx(node(k).name)}</span><span class="n">每場 ${avg1(tc(k).n,EX.length)}</span><span class="band" style="--n:${cols.length}">${cols.map(c=>`<i class="h${bin(c.v(b))}"></i>`).join('')}</span></button>${o?`${yearChart(b,{sub:s,topic:k})}<p class="acts"><a class="btn sm" href="#ch-${k}" data-tab="q">看 ${tc(k).n} 題考題</a></p>`:''}</li>`}).join('')}</ul>${tail}`;
  const ys=[];if(raw1)for(const c of cols){const l=ys.at(-1);if(l?.y===c.y)l.n++;else ys.push({y:c.y,n:1})}
  return`${top}<div class="hw" id="hw"><table class="ht${raw1?' raw':''}"><thead>${raw1?`<tr><th rowspan="2" scope="col" class="nm">章節</th><th rowspan="2" scope="col" class="sm2">每場</th>${ys.map(x=>`<th colspan="${x.n}" scope="colgroup"${x.n>1?'':' rowspan="2"'}>${x.y}</th>`).join('')}</tr><tr>${cols.filter(c=>c.t).map(c=>`<th scope="col" aria-label="${E(c.l)}">${c.t}</th>`).join('')}</tr>`:`<tr><th scope="col" class="nm">章節</th><th scope="col" class="sm2">每場</th>${cols.map(c=>`<th scope="col">${c.t}</th>`).join('')}</tr>`}</thead><tbody>${L.map(k=>{const b=tc(k).by,n=node(k);return`<tr><th scope="row" class="nm"><a href="#ch-${k}"${CHAP[k]&&n.en||inCh(k)?` title="${E(CHAP[k]&&n.en||inCh(k))}"`:''}>${preN(k)}${cmpTx(n.name)}</a></th><td class="sm2">${avg1(tc(k).n,EX.length)}</td>${cols.map(c=>{const v=c.v(b);return`<td>${v?`<button class="c h${bin(v)}" data-a="hc" data-v="${k}" data-e="${c.k}" data-tip="${E(tip(k,c,b))}" aria-label="${E(tip(k,c,b))}">${+v.toFixed(1)}</button>`:'<i class="c h0"></i>'}</td>`}).join('')}</tr>`}).join('')}</tbody></table></div>${tail}`;
}
/* 科目比較 */
function stSubj(){
  const R=cached('subj',()=>SUB.map(([s])=>{const L=RX.filter(r=>r.s===s),n=L.length||1,ch=chapsOf(s).map(c=>tc(c.id).n).sort((a,b)=>b-a),f={};for(const r of L)if(r.f)f[r.f]=(f[r.f]||0)+1;const sum=ch.reduce((a,b)=>a+b,0)||1;return{s,n:L.length,ng:L.filter(r=>r.ng).length/n,rp:L.filter(r=>repK(s).has(r.k)).length/n,t5:ch.slice(0,5).reduce((a,b)=>a+b,0)/sum,x:L.filter(r=>r.T.some(t=>TOP[t]&&TOP[t].s!==s)).length/n,f,n1:n}}));
  const P1=v=>Math.round(v*100)+'%',ks=Object.keys(FN).sort((a,b)=>R.reduce((s,r)=>s+(r.f[b]||0),0)-R.reduce((s,r)=>s+(r.f[a]||0),0)),mx=Math.max(...R.flatMap(r=>ks.map(k=>(r.f[k]||0)/r.n1)));
  const M1=[['反向題','要選不正確或不符合的題目',r=>r.ng],['反覆出題','同一個考點在本科其他場次也考過',r=>r.rp],['前 5 章集中度','題數最多的五章占全科的比例',r=>r.t5],['跨科題','內容也屬於其他科章節',r=>r.x]];
  return`<section><h2>六科的出題特性</h2><p class="note">每科每場固定 80 題，題數不必比；這裡比的是占比。</p><div class="sc1"><table class="tb cp"><thead><tr><th></th>${SUB.map(s=>`<th class="r">${s[1]}</th>`).join('')}</tr></thead><tbody>${M1.map(([n,d,f])=>`<tr><th scope="row">${n}<small>${d}</small></th>${R.map(r=>`<td class="r"><b>${P1(f(r))}</b>${mt(f(r))}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
  <section><h2>出題方向的占比</h2><p class="note">顏色愈深，那一科愈常這樣考。點格子看題目。</p><table class="fx1 pc"><thead><tr><th></th>${SUB.map(s=>`<th scope="col">${s[1]}</th>`).join('')}</tr></thead><tbody>${ks.map(k=>`<tr><th scope="row">${FN[k]}</th>${R.map(r=>{const v=(r.f[k]||0)/r.n1;return`<td>${v>=.005?`<button class="c h${heat(v,mx)}" data-a="bq" data-q="${yq({sub:r.s,fc:k})}" data-tip="${SN[r.s][1]}，${FN[k]}：${r.f[k]} 題，占 ${P1(v)}" aria-label="${SN[r.s][1]} ${FN[k]} ${P1(v)}">${Math.round(v*100)}</button>`:'<span class="z"></span>'}</td>`}).join('')}</tr>`).join('')}</tbody></table><p class="note">數字是百分比。每題只標一個主要的出題方向。</p></section>`;
}
/* 原始數據：完整表格，可以複製到試算表 */
function rawRows(s){
  const lv=lvFix(s,S.stat.lv),K=stSort(lvKeys(s,lv),S.stat.so==='toc'?'toc':'n'),tot=RX.filter(r=>r.s===s).length||1,hi=EX.at(-1).y,W=EX.filter(e=>e.y>hi-5);
  return[['章節',...lv==='chap'?[]:['所屬章'],'題數','占比','考過場次','出題率','每場平均',lb5()+'每場','其他科也屬於',...EX.map(e=>e.short)],...K.map(k=>{const c=tc(k),n=node(k);return[n.name,...lv==='chap'?[]:[CHAP[n.c||n.id].name],c.n,pct(c.n,tot),`${nEx(c.by)}`,pct(nEx(c.by),EX.length),(c.n/EX.length).toFixed(2),(W.reduce((a,e)=>a+(c.by[e.id]||0),0)/W.length).toFixed(2),c.oth,...EX.map(e=>c.by[e.id]||0)]})];
}
function stRaw(s){
  const R=rawRows(s),h=R[0],k0=lvFix(s,S.stat.lv)==='chap'?1:2,K=stSort(lvKeys(s,lvFix(s,S.stat.lv)),S.stat.so==='toc'?'toc':'n');
  return`<div class="fr">${lvSeg(s)}${sselT('so','排列',[['n','依題數'],['toc','依目錄']],S.stat.so==='toc'?'toc':'n')}<span class="gap"></span><button class="cbtn" data-a="copy">${ic('copy')}<span>複製表格</span></button></div>
  <div class="hw"><table class="tb rw"><thead><tr>${h.map((x,i)=>`<th scope="col" class="${i<k0?i?'':'nm':'r'}">${E(x)}</th>`).join('')}</tr></thead><tbody>${R.slice(1).map((r,j)=>`<tr>${r.map((x,i)=>i?`<td class="${i<k0?'':'r'}${x===0||x==='0%'?' z':''}">${i<k0?cmpTx(x):E(x)}</td>`:`<th scope="row" class="nm"><a href="#ch-${K[j]}">${cmpTx(x)}</a></th>`).join('')}</tr>`).join('')}</tbody></table></div>
  <p class="note">${yl()}共 ${EX.length} 場，每場 80 題。題數以這一科考卷的主要章節計，同一題在同一章只算一次；一題可以屬於幾章，占比加總會超過 100%。欄位 100-1 是 100 年第一次考試。</p>`;
}
const rawTSV=()=>rawRows(S.stat.sub).map(r=>r.join('\t')).join('\n');
/* ───────── 校正對照 ─────────
   數字都來自 data/change.json，由校正前備份與逐題判斷直接算出（tools/change.py） */
const NEXT=['inf','ph','path','med','pharm','lab'],NUM='零一二三四五六七八九十';   // 各科校正的順序
const FLOW=[['P','仍是核心'],['p','改列下層單元的核心'],['S','改為次要'],['D','改為鑑別'],['C','改為病例背景'],['O','改為僅選項'],['X','誤標，已移除']];
// 題號寫成「113 年普疾第 40 題」
const qn=i=>{const r=BY[i];return r?`${exName(r.e)}${SN[r.s][1]}第 ${r.n} 題`:i};
const goSet=(v,t)=>`<button class="btn sm" data-a="set" data-v="${v}">${t}</button>`;
function topicBox(t){
  const c=CHG,dep=u=>[...(ANC[u]||[])].filter(a=>t.units.includes(a)).length,sum=(a,b)=>a===b?`${b} 題，沒有增減`:`${a} → ${b} 題`;
  return`<details class="tp" id="tp-${t.id}"><summary><b>${E(t.zh)}</b><span>${t.n0?`核心 ${sum(t.n0,t.n1)}`:`新建，核心 ${t.n1} 題`}${t.n0?`（移出 ${t.gone.length}、補上 ${t.add}）`:''}</span></summary>
  <p>${t.g[0]==='B'?'單一疾病，不拆細。':''}相關題目 ${t.nrel} 題，核心題考過 ${t.s1}/${c.ex} 次：${SUB.filter(s=>t.by[s[0]]).map(s=>`${s[1]} ${t.by[s[0]]}`).join('、')}。${t.n0?`移出是指整題不再以這個主題為核心${t.add?'，補上是以前沒標成主角、實際要考它的題目':''}。`:'以前只是公衛的一個細項，沒有跨科的單元，也不能再往下細分。'}${t.un.length>1?'每題在合計裡只算一次，所以各單元相加會超過合計。':''}${t.ntop&&t.ntop!==t.n1?`合計是表中所有單元的聯集，方便前後對照；「${E(uname(t.top))}」單元本身（含下層）是 ${t.ntop} 題。`:''}</p>
  <div class="scroll"><table class="weak cg"><thead><tr><th>單元</th><th class="r">校正前<br>主角／提及</th><th class="r">核心</th><th class="r">次要</th><th class="r">鑑別</th><th class="r">背景</th><th class="r">僅選項</th><th class="r">核心考過<br>幾次</th></tr></thead><tbody>
  ${t.un.map(([u,n,s])=>`<tr><td style="padding-left:${dep(u)*18}px">${link(u)}${t.ext.includes(u)?`<small>${cmpTx(`（另立，不在「${uname(t.top)}」之下）`)}</small>`:''}</td><td class="r n">${t.oldn[u]?`${t.oldn[u][0]}／${t.oldn[u][1]}`:'—'}</td>${n.map((v,k)=>`<td class="r n${k?'':' b'}">${v||'<span class="mute">0</span>'}</td>`).join('')}<td class="r n">${s}/${c.ex}</td></tr>`).join('')}</tbody></table></div>
  ${t.old.length?`<h3>舊的主角標記改到哪裡</h3><ul class="fw">${t.old.map(e=>`<li><b>${cmpTx(uname(e))}</b> ${t.oldn[e][0]} 題：${FLOW.filter(([k])=>t.flow[e][k]).map(([k,n])=>`${n} ${t.flow[e][k]}`).join('、')}</li>`).join('')}</ul>`:''}
  <h3>為什麼這樣拆、併</h3><dl class="why">${t.acts.map(([a,u,w])=>`<dt>${E(a)}</dt><dd>${u.map(uname).map(E).join('、')}<small>${E(w)}</small></dd>`).join('')}</dl>
  ${t.gone.length?`<div class="row" style="margin-top:10px">${goSet('out:'+t.id,`看移出核心的 ${t.gone.length} 題`)}</div>`:''}</details>`;
}
// 一科全部校正完的對照。dz 每列：單元、校正前、校正後、只屬於它、次要、鑑別、背景、僅選項、校正前場次、校正後場次、補上、移出的題號、移出後的層級
function batBox(b){
  const c=CHG,nm=SN[b.s][1],mv=k=>b.mv[k]?.[0]||0,GL={S:'次要',D:'鑑別',C:'病例背景',O:'僅選項',X:'誤標移除'},to_=o=>Object.keys(GL).filter(k=>o[k]).map(k=>`${GL[k]} ${o[k]}`).join('、');
  const Z=b.dz.filter(x=>DIS[x[0]]),df=x=>Math.abs(x[2]-x[1]),cz=pg.st.cz?.[b.s]||'n',L=cz==='d'?Z.filter(x=>x[1]!==null&&(x[11].length||x[10])).sort((x,y)=>df(y)-df(x)||y[11].length+y[10]-x[11].length-x[10]):Z,show=L.slice(0,pg.st.cm?.[b.s]?999:20);
  return`<section class="bt" id="bt-${b.s}"><h2>${E(SN[b.s][2])}：${nf(b.n)} 題全部校正完</h2>
  <p>這一批新看 ${nf(b.nb)} 題，加上試行時看過的 ${nf(b.n-b.nb)} 題。校正前有 ${nf(b.od)} 筆主角標記，${nf(mv('P'))} 筆（${pct(mv('P'),b.od)}）仍是核心或改列下層單元，${nf(b.od-mv('P'))} 筆移出核心：${to_(Object.fromEntries(Object.keys(GL).map(k=>[k,mv(k)])))}。</p>
  <p>${nf(b.chg)} 題的核心單元和以前不同，其中 ${nf(b.out)} 題有舊主角移出核心，其餘 ${nf(b.chg-b.out)} 題是改列下層單元，或補上以前沒有的核心單元。課本章節補了 ${nf(b.nT)} 個主要、${nf(b.nU)} 個次要。</p>
  <h3>最常考的${b.s==='inf'?'疾病':'單元'}，校正前後</h3><div class="scroll"><table class="weak tt"><thead><tr><th class="r">名次</th><th>校正前</th><th class="r">題數</th><th>校正後</th><th class="r">題數</th></tr></thead><tbody>${b.t1.slice(0,15).map((x,k)=>{const o=b.t0[k];return`<tr><td class="r n">${k+1}</td><td>${o?cmpTx(uname(o[0])):''}</td><td class="r n">${o?o[1]:''}</td><td>${link(x[0])}</td><td class="r n b">${x[1]}</td></tr>`}).join('')}</tbody></table></div>
  <p class="note">這張表每個單元只算自己的核心題。沙門氏菌、大腸桿菌、球蟲這類已拆成不同動物的單元，合計看下一張表，或在知識庫查上層主題。</p>
  <div class="row" style="margin-top:26px"><h3 style="margin:0">各單元的考頻差異</h3><span class="sp"></span><div class="seg" role="group" aria-label="排列順序">${[['n','依校正後題數'],['d','依變動大小']].map(([k,n])=>`<button data-a="cz" data-v="${b.s}:${k}" aria-pressed="${cz===k}">${n}</button>`).join('')}</div></div>
  <div class="scroll" style="margin-top:8px"><table class="weak cg dz"><thead><tr><th>單元</th><th class="r">校正前<br>主角</th><th class="r">校正後<br>核心</th><th class="r">移出</th><th class="r">補上</th><th class="r">核心考過<br>幾次</th><th class="r">次要</th><th class="r">鑑別</th><th class="r">背景</th><th class="r">僅選項</th></tr></thead><tbody>
  ${show.map(([u,o,n,,s,d,k,op,,e1,add,gone,gl])=>{const t=[o===null?'新單元':'',FAM[u].size>1?'含下層單元':''].filter(Boolean).join('，'),w=b.note[u]||(gone.length?`移出的題目改列${to_(gl)}。`:'');return`<tr><td>${link(u)}${t?`<small>${cmpTx(`（${t}）`)}</small>`:''}${w?`<small class="w">${cmpTx(w)}</small>`:''}</td><td class="r n">${o??'—'}</td><td class="r n b">${n}</td><td class="r n">${gone.length?`<button class="lk" data-a="set" data-v="bo:${b.s}:${u}" aria-label="看移出「${E(uname(u))}」的 ${gone.length} 題">${gone.length}</button>`:'<span class="mute">0</span>'}</td><td class="r n">${add||'<span class="mute">0</span>'}</td><td class="r n">${e1}/${c.ex}</td>${[s,d,k,op].map(v=>`<td class="r n">${v||'<span class="mute">0</span>'}</td>`).join('')}</tr>`}).join('')}</tbody></table></div>
  ${L.length>show.length?`<p style="margin-top:12px"><button class="btn" data-a="cmore" data-v="${b.s}">顯示全部 ${nf(L.length)} 個單元</button></p>`:''}
  <p class="note">只算${nm}的考卷。同一題在一個單元（含下層）只算一次，一題可以有好幾個核心單元，所以各列不能相加。點「移出」的題數可以看是哪些題目、校正前後各標了什麼。</p>
  <details class="tp" id="gp-${b.s}"><summary><b>單元怎麼拆、怎麼併</b><span>${b.g.length} 組，附理由與題數</span></summary><dl class="why">${b.g.map(([z,a,o,n0,us,w])=>`<dt>${cmpTx(z)}<small>${cmpTx(a)}</small></dt><dd>${o?`舊單元 ${n0} 題 → `:''}${us.map(([u,n])=>`${link(u)}\u00a0${n}`).join('、')}<small>${E(w)}</small></dd>`).join('')}</dl><p class="note">數字是${nm}考卷的核心題數，含下層。</p></details></section>`;
}
function consBox(x){
  const b=x.before,an=x.an,r=o=>`${o[1]}／${o[0]} 題`,row=(n,o)=>`<tr><td>${n}</td><td class="r n">${o[0]} 題</td><td class="r n b">${o[1]}（${pct(o[1],o[0])}）</td></tr>`,nq=new Set([...x.lv,...x.ct]).size,l2=x.lv2||[],nq2=new Set([...l2,...(x.ct2||[])]).size,sj=SUB.map(s=>[s[1],l2.filter(i=>i.split('-').at(-2)===s[0]).length]).filter(v=>v[1]).sort((p,q)=>q[1]-p[1]),dr=x.dr,tu=x.tu,mp=x.mp,trow=(n,o)=>`<tr><td>${n}</td><td class="r n">${o[0]} 筆</td><td class="r n b">${o[1]}（${pct(o[1],o[0])}）</td><td class="r n">${o[2]}</td><td class="r n">${o[3]}</td></tr>`;
  return`<section><h2>校正完之後的一致性檢查</h2><p>六科都校正完之後，把考點文字相同的題目放在一起比，共 ${nf(b.g)} 群、${nf(b.q)} 題。其中 ${nf(b.diff)} 群的核心單元不完全相同。${b.none} 群沒有共同的核心，逐群看過，多半是正解不同，考的單元本來就不同。另外 ${b.some} 群有共同的核心、只是多寡不同，${x.seen<b.some?`目前逐群看了 ${x.seen} 群，還有 ${b.some-x.seen} 群沒看`:'也都逐群看過'}。同一個單元在同一群裡有的列核心、有的列次要，這種情形有 ${nf(b.ps)} 組，全部看過。同一科、同一考點卻放在不同細項的有 ${nf(b.ch)} 群，逐群看過後搬了 ${x.ct.length} 題，其餘是正解不同，或已經加列另一個細項。</p>
  <p style="margin-top:12px">檢查分${dr?'三':'兩'}輪。第一輪（2.8 版）看的是核心對次要的各組、沒有共同核心的各群和小改題，${x.lv.length} 題改成和同考點的題目同一個層級。${l2.length?`第二輪（2.9 版）把有共同核心、多寡不同的其餘各群看完，再照原有的判法掃過全題庫幾種容易漏列的題目：問疾病用什麼藥卻沒有連到藥物單元、給食物問寄生蟲卻沒有連到「生食與飲水感染的寄生蟲」、用培養特性分辨病原卻沒有連到病原單元、正解相同而核心不同。這一輪改了 ${l2.length} 題（${sj.map(v=>`${v[0]} ${v[1]}`).join('、')}），多數是補上漏列的單元。`:''}</p><div class="row" style="margin-top:12px">${goSet('cons',`看第一輪改過的 ${nq} 題`)}${nq2?goSet('cons2',`看第二輪改過的 ${nq2} 題`):''}</div>
  ${dr?`<p style="margin-top:12px">第三輪（2.10 版）看出題方向。同一個考點、出題方向卻不一樣的有 ${dr.n} 群，逐群看過。問法不同，方向本來就可以不同，這種不動；同一群裡問法相同卻標得不同的，以及明顯不合定義的，改了 ${dr.fd.length} 題。全題庫的出題方向沒有統一：「下列何者會引起某某病變」這種問法多數列病因與病原，少數列臨床症狀或病變，這一輪只把同一群裡的對齊。</p><div class="row" style="margin-top:12px">${goSet('cons3',`看改過方向的 ${dr.fd.length} 題`)}</div>`:''}
  ${tu?`<h3 style="margin-top:26px">加列的章節</h3><p>一題除了原本的章節，還會依核心單元加列其他章節，分成主要（算進那一章的題數）和次要。這些章節多數是推定的，2.10 版第一次抽樣：從 ${nf(tu.pop.T)} 筆主要、${nf(tu.pop.U)} 筆次要裡，依章節的科目分層抽出 ${tu.s.T[0]+tu.s.U[0]} 筆，逐筆判斷。</p><div class="scroll"><table class="weak nw bl"><thead><tr><th>抽樣層</th><th class="r">抽樣</th><th class="r">合理</th><th class="r">勉強</th><th class="r">不合理</th></tr></thead><tbody>${trow('主要章節：念這一章會不會學到這題考的知識',tu.s.T)}${trow('次要章節：這一章講的是不是這題的病或概念',tu.s.U)}</tbody></table></div>
  <p style="margin-top:12px">不合理的 ${tu.s.T[3]+tu.s.U[3]} 筆已改正。其中一筆是犬的題目被加到馬的章節，所以掃過全題庫：題目的動物別和加列章節指定的動物不同，共 ${tu.sp} 筆，逐筆看過。傳染科的章節照疾病分，題目換了宿主或拿來比較仍然合理，不動。普疾科照動物分的章節才是掛錯，例如牛的蹄葉炎算進馬病、豬的胃潰瘍算進小動物的胃病；現在題目的動物別和這類章節不同就不加。另外，「肌肉損傷的酵素檢查」原本對應到普疾的馬跛行那一章，實診的檢驗題因此被算進去，這個對應已拿掉。合計 ${tu.ng} 題各少一個加列章節，原本的章節、核心單元和考頻都沒有變。</p><p class="note">判斷都由 Claude 完成。「勉強」是有關聯、但考的知識主要不在那一章，這 ${tu.s.T[2]+tu.s.U[2]} 筆當時沒有改${mp?'，其中犬小病毒心肌炎算進病毒性腸炎的那一筆在 2.11 版改了':''}。沒抽到的加列章節沒有逐筆看。</p><div class="row" style="margin-top:12px">${goSet('cons4',`看少了加列章節的 ${tu.gone.length} 題`)}</div>`:''}
  ${mp?`<p style="margin-top:12px">2.11 版換一個方向再看一次。加列哪一章，看的是「這個單元在那一科屬於哪一章」的對應，2.10 版的資料裡有 ${nf(mp.n)} 個。依影響的題數排序：最前面的 ${mp.seen[0]} 個（各影響 ${mp.imp[0][0]} 題以上）對照題目的考點逐一看，接下來的 ${mp.seen[1]} 個看題號清單，其餘 ${mp.seen[2]} 個各只影響 ${mp.imp[2][0]} 到 ${mp.imp[2][1]} 題，只看單元和章節的名稱。看完後移除 ${mp.ng} 筆加列章節（主要 ${mp.ngT}、次要 ${mp.ng-mp.ngT}），另外新加 ${mp.nn} 筆逐題指定的，共 ${mp.q.length} 題。</p><ul class="fw"><li>維生素 E／硒缺乏症原本整個對應到病理的「營養性與中毒性肌病」，桑椹心、雞腦軟化症、黃脂病的題目都被算進肌肉那一章。現在只有考肌肉型的題目才加，逐題指定。</li><li>公衛題沒有寫動物、考的是人的症狀或病例，不再加到普疾照動物分的章節。</li><li>牛的創傷性心包炎不再算進小動物的「心包疾病與高血壓」，考犬小病毒心肌炎的題目不再算進「病毒性腸炎」。</li><li>犬艾利希體症和動物的產氣莢膜梭菌感染症不再對應到公衛的章節，內分泌細胞的通論題不再算進「腎上腺」。巨環內酯類在藥理跨三章，改成逐題指定考的是抗線蟲、心絲蟲還是外寄生蟲。</li></ul><p style="margin-top:12px">普疾的「肩、肘關節與成長期骨病」改名為「關節構造與關節炎、肩肘與成長期骨病」。這一節有一半以上的題目在考關節構造、關節液和關節炎，原來的名稱看不出來；裡面的題目沒有變。</p><p class="note">對應合不合理由 Claude 判斷。只看名稱的 ${mp.seen[2]} 個對應沒有對照題目。這一輪只動加列的章節，原本的章節、核心單元、出題方向和單元的考頻都沒有變；受影響章節的題數會少，因為不該算進去的題目拿掉了。</p><div class="row" style="margin-top:12px">${goSet('cons5',`看加列章節有變的 ${mp.q.length} 題`)}</div>`:''}
  <h3 style="margin-top:26px">動物別</h3><p>題庫的動物篩選用的是程式判定的動物別。2.8 版抽 240 題，不看標記重新判斷一次，再和 2.7 版的標記比對：</p><div class="scroll"><table class="weak nw bl"><thead><tr><th>標記的來源</th><th class="r">抽樣</th><th class="r">和重新判斷相符</th></tr></thead><tbody>${row('題幹寫到動物',an.s1['題幹'])}${row('題幹沒寫，由核心單元推定',an.s1['宿主'])}${row('沒有動物別',an.s1['無'])}</tbody></table></div>
  <p style="margin-top:12px">由核心單元推定的那一類錯得多，主要是把糖尿病、急性腎損傷、骨髓性白血病這類不限動物的題目標成犬貓。規則因此改成：</p><ul class="fw"><li>題幹寫到動物就用題幹的。鬥牛犬、牧羊犬、羊齒植物、鵝口瘡、犬坐姿勢這類字面上帶動物的詞不算。</li><li>承上題和題組沿用前面題幹寫到的動物。</li><li>題目問的是哪一種動物，或選項幾乎都是動物名，就用正解的動物。</li><li>其餘才看核心單元的宿主。小動物臨床的單元名稱沒寫犬或貓的不推定，題幹問的是人也不推定。</li></ul>
  <p style="margin-top:12px">改完之後另外抽 130 題：承上題 ${r([an.fu[0],an.fu[1]])}相符，用正解判定的 ${r(an.s2['正解'])}，由單元推定的 ${r(an.s2['宿主'])}，改成不標的 ${r(an.s2['改為無'])}。2.8 版和 2.7 版相比，${nf(an.chg)} 題的動物別有變；現在 ${nf(an.n)} 題有動物別，2.7 版是 ${nf(an.n0)} 題。</p><p class="note">兩批都由 Claude 判斷，「相符」包括主要判斷相同，以及另一種說得通的答案。第二批抽完後又補了兩條小規則（選項幾乎都是動物名、題幹問的是人），受影響的題目逐題看過，沒有另外抽樣。你在題目上手動改過的動物別不受影響。</p></section>`;
}
// 待確認題目的處理結果：依結論分組，每題的結論就是「為什麼這樣分」的備註
const PDG=[['c','分類有調整'],['a','題目或官方答案要留意'],['g','官方更正過給分'],['n','沒有合適的單元，不設核心'],['k','維持原分類']];
function pdoneBox(c){
  const R=c.pdone?.rows;if(!R)return'';
  return`<p>${E(c.pdone.date)} 已把 ${R.length} 題全部定案。題目與官方答案都沒有改；每題的結論也寫在那一題的「考點與分類」→「分類說明與修改」。判斷由 Claude 完成，沒有經過獸醫師審閱。</p>${PDG.map(([k,n])=>{const L=R.filter(x=>x[1]===k);return L.length?`<h3 class="gh">${n}（${L.length} 題）</h3><ul class="fw">${L.map(([i])=>`<li><b>${E(qn(i))}</b>　${E(WHY[i]?.n||'')}</li>`).join('')}</ul>`:''}).join('')}`;
}
function changePage(){
  if(!(CHG&&OLD&&WHY)){Promise.all([lazy('change'),lazy('old'),lazy('why')]).then(()=>{if(pg.b==='change')render(true)});return wait('校正紀錄載入中')}
  const c=CHG,sb=SUB.map(s=>[s,c.sub[s[0]]]),t=k=>sb.reduce((n,x)=>n+x[1][k],0),mine=IDX.filter(r=>r.ed).length,fl=IDX.filter(r=>r.fl),gs=[...new Set(c.tp.map(x=>x.g[0]))],od=c.old[0],full=c.bat.map(b=>SN[b.s]),left=sb.filter(x=>x[1].all>x[1].n).sort((a,b)=>NEXT.indexOf(a[0][0])-NEXT.indexOf(b[0][0])),pil=c.n-c.bat.reduce((n,b)=>n+b.nb,0);
  const bl=[['試行主題',c.blind,'blind'],...c.bat.map(b=>[SN[b.s][1],b.blind,'bb:'+b.s]),...(c.extra?[['加抽六種題型',c.extra,'bx']]:[])],sw=bl.reduce((n,x)=>n+(x[1].swap||0),0),xk=c.extra;
  const cur=i=>{const r=BY[i];return relChips(r,true)},lab={A:'廣泛主題：適度細分',B:'單一疾病：維持完整',C:'疾病、併發症與不同宿主'};
  return`<div class="head"><h2 class="big1">${left.length?`已逐題校正 ${nf(c.n)} 題，還有 ${nf(c.total-c.n)} 題是舊標記`:`六科 ${nf(c.n)} 題已全部逐題校正`}</h2><p>版本 ${E(c.ver.replace('-','（'))}），${E(c.date)}。${left.length?`${full.map(s=>s[2]).join('、')} ${nf(c.bat.reduce((n,b)=>n+b.n,0))} 題已全部逐題校正；其餘${NUM[left.length].replace('二','兩')}科目前只校正了和 13 個試行主題有關的題目，${left.length>1?'會一科一科做完':'下一批就是這一科'}。`:`每一題都重看題幹、選項、官方答案和附圖，再決定考的是哪個單元。`}題目文字、官方答案、圖片和題號都沒有動，你的作答、收藏和筆記也照舊。這一頁一律以全部年度計算，不受考試年度設定影響。</p></div>
  <div class="stats"><div><b>${nf(t('chg'))}</b>核心單元有變動</div><div><b>${nf(t('out'))}</b>有舊主角移出核心</div><div><b>${nf(c.nT)}</b>新增主要章節</div><div><b>${nf(c.nU)}</b>新增次要章節</div></div>
  <div class="scroll"><table class="weak nw"><thead><tr><th>科目</th><th class="r">已校正</th><th class="r">核心單元<br>有變動</th><th class="r">有舊主角<br>移出核心</th><th class="r">多了<br>主要章節</th><th class="r">多了<br>次要章節</th>${left.length?'<th class="r">待校正</th>':''}</tr></thead><tbody>${sb.map(([s,x])=>`<tr><td>${s[1]}</td>${['n','chg','out','mt','mu'].map(k=>`<td class="r n">${nf(x[k])}</td>`).join('')}${left.length?`<td class="r n">${nf(x.all-x.n)}</td>`:''}</tr>`).join('')}<tr><td><b>合計</b></td>${['n','chg','out','mt','mu'].map(k=>`<td class="r n">${nf(t(k))}</td>`).join('')}${left.length?`<td class="r n">${nf(c.total-c.n)}</td>`:''}</tr></tbody></table></div>
  ${c.bat.map(batBox).join('')}
  <section><h2>校正前的標記錯在哪裡</h2><p>校正前的 ${nf(od)} 筆主角標記是用關鍵字比對的，題幹或正解提到就算。例如問牛左心衰竭的聽診位置，正解寫到「二尖瓣」，就標成二尖瓣退化；問胰島素受體，就標成糖尿病；馬的 Theiler's disease 是肝病，卻標成泰勒焦蟲症。六科${left.length?'已校正的':''} ${nf(c.n)} 題合計：</p><div class="scroll"><table class="weak"><tbody>${[['P','仍是核心，或改列它的下層單元'],['S','題目有涉及，但主要考別的，改為次要'],['C','只是病例或計算題的情境，改為病例背景'],['D','要比較才能排除的選項，改為鑑別'],['O','只在選項出現，改為僅選項'],['X','關鍵字誤判，題目沒有考到，移除']].map(([k,n])=>`<tr><td>${n}</td><td class="r n">${nf(c.mv[k][0])} 筆</td><td class="r n">${pct(c.mv[k][0],od)}</td></tr>`).join('')}</tbody></table></div></section>
  <section><h2>13 個試行主題</h2><p>這些主題六科一起校正，題數是六科合計。為了和後來整科校正的分法一致，試行時交付過的 ${nf(pil)} 題裡，有 ${nf(c.re[0])} 題調整了關聯層級（其中 ${nf(c.re[1])} 題動到核心單元），另有 ${nf(c.re[2])} 題只改了課本章節。</p>${gs.map(g=>`<h3 class="gh">${E(lab[g])}</h3>${c.tp.filter(x=>x.g[0]===g).map(topicBox).join('')}`).join('')}</section>
  <section><h2>規格指定的五題</h2><div class="scroll"><table class="weak cs"><thead><tr><th>題號</th><th>校正前的主角</th><th>校正後</th><th>理由</th></tr></thead><tbody>${c.cases.map(i=>`<tr><td>${cmpTx(qn(i))}</td><td>${OLD[i]?.[0].map(uname).map(cmpTx).join('、')||'無'}</td><td><div class="chips" style="margin:0">${cur(i)}</div></td><td>${cmpTx(WHY[i]?.n||'')}</td></tr>`).join('')}</tbody></table></div><div class="row" style="margin-top:12px">${goSet('case','打開這五題')}</div></section>
  <section><h2>待確認的題目</h2>${pdoneBox(c)}${c.pend.length+fl.length?`<p class="mute small">還沒處理的題目，先保留候選分類，不硬歸。</p><ul class="fw">${c.pend.map(([i,f,n])=>`<li><b>${E(qn(i))}</b>（信心：${E(f)}）${E(n.replace(/\d{3}(-\d)?-(path|pharm|lab|med|inf|ph)-\d+ ?/g,x=>qn(x.trim())))}</li>`).join('')}${fl.map(r=>`<li><b>${E(qn(r.i))}</b>（你回報的）${E(r.fl)}</li>`).join('')}</ul>`:''}<div class="row" style="margin-top:12px">${c.pend.length+fl.length?goSet('pend',`打開還沒處理的 ${c.pend.length+fl.length} 題`):''}${c.pdone?goSet('pdone',`打開已處理的 ${c.pdone.rows.length} 題`):''}${mine?goSet('mine',`看你改過分類的 ${mine} 題`):''}</div></section>
  <section><h2>AI 盲式複核一致率</h2><p>每一批校正完，從已校正的題目隨機抽樣，不看原本的分類重新判斷一次，再比對核心單元。</p><div class="scroll"><table class="weak nw bl"><thead><tr><th>範圍</th><th class="r">抽樣</th><th class="r">完全相同</th><th class="r">部分相同</th><th class="r">上下層</th><th class="r">不同</th><th class="r">確認原判斷<br>有誤</th></tr></thead><tbody>${bl.map(([n,b])=>`<tr><td>${n}</td><td class="r n">${b.n} 題</td><td class="r n b">${b.exact}（${pct(b.exact,b.n)}）</td><td class="r n">${b.part}</td><td class="r n">${b.kin||0}</td><td class="r n">${b.diff}</td><td class="r n">${b.fixed}</td></tr>`).join('')}</tbody></table></div><p style="margin-top:12px">不一致的題目都逐題檢討過，確認原本判斷有誤的已改正，其餘是兩種判斷都說得通。${sw?`把病例背景或僅選項當成核心的情形，${NUM[bl.length]}次抽樣共找到 ${sw} 題，已改正。`:`${NUM[bl.length]}次抽樣都沒有把病例背景或僅選項當成核心的情形。`}</p><p class="note">兩次判斷都由 Claude 完成，只能看出判斷穩不穩定，不等於專家驗證${left.length?'，也不能推論到還沒校正的題目':''}。整科校正的抽樣不含附圖題，也不含核對同類題時回頭看過的題目；附圖題另外全部對著圖核對過。</p><div class="row" style="margin-top:12px">${bl.map(([n,b,v])=>goSet(v,`看${n}不一致的 ${b.rows.length} 題`)).join('')}</div>
  ${xk?`<h3 style="margin-top:26px">加抽的六種題型</h3><p>六科都校正完之後，再從各科沒抽過的題目裡，照容易分錯的題型各抽 ${xk.kinds[0].n} 題，共 ${xk.n} 題。這一次連出題方向和課本章節也一起比對。</p><div class="scroll"><table class="weak nw bl"><thead><tr><th>題型</th><th class="r">符合的<br>題數</th><th class="r">抽樣</th><th class="r">核心<br>完全相同</th><th class="r">部分相同</th><th class="r">上下層</th><th class="r">不同</th><th class="r">方向相同</th><th class="r">章節一致</th><th class="r">核心確認<br>有誤</th><th class="r">方向改正</th></tr></thead><tbody>${xk.kinds.map(k=>`<tr><td>${cmpTx(k.name)}</td><td class="r n">${nf(k.pool)}</td><td class="r n">${k.n}</td><td class="r n b">${k.exact}</td><td class="r n">${k.part}</td><td class="r n">${k.kin}</td><td class="r n">${k.diff}</td><td class="r n">${k.facet}</td><td class="r n">${k.chap}</td><td class="r n">${k.fixed}</td><td class="r n">${k.ffix}</td></tr>`).join('')}<tr><td><b>合計</b></td><td></td><td class="r n">${xk.n}</td><td class="r n b">${xk.exact}（${pct(xk.exact,xk.n)}）</td><td class="r n">${xk.part}</td><td class="r n">${xk.kin}</td><td class="r n">${xk.diff}</td><td class="r n">${xk.facet}（${pct(xk.facet,xk.n)}）</td><td class="r n">${xk.chap['相同']+xk.chap['另一主要章節']}（${pct(xk.chap['相同']+xk.chap['另一主要章節'],xk.n)}）</td><td class="r n">${xk.fixed}</td><td class="r n">${xk.ffix}</td></tr></tbody></table></div><p class="note">病例題指題幹有年齡、動物和就診經過的題目；跨科題指核心單元在別科另有專章；多疾病比較題指題目和選項一共牽涉四個以上的疾病。一題可能同時符合幾種題型，只算在抽到它的那一種。章節一致包括複核選到這一題的另一個主要章節（${xk.chap['另一主要章節']} 題）；另有 ${xk.chap['同章不同細項']} 題同章不同細項、${xk.chap['不同']} 題不同，逐題檢討後改正 ${xk.chfix} 題。確認有誤的 ${xk.fixed} 題改正後，又照同樣的錯誤型態掃過全題庫，樣本以外另改正 ${xk.also} 題。</p>`:''}</section>
  ${c.cons?consBox(c.cons):''}
  <section><h2>分類規則</h2><div class="scroll"><table class="weak nw"><thead><tr><th>關聯層級</th><th>什麼時候用</th><th>怎麼算</th></tr></thead><tbody>${LV.slice(0,5).map(([k,n,w])=>`<tr><td><b>${n}</b></td><td>${cmpTx(w)}</td><td>${cmpTx({P:'計入主要考頻，一題可以有好幾個核心',S:'另外統計，可選擇納入',D:'另外統計；題目明確要求比較時列核心',C:'不計入考頻',O:'不計入考頻，預設收起'}[k])}</td></tr>`).join('')}</tbody></table></div>
  <ul class="fw" style="margin-top:14px"><li>單元的大小以「一次複習得完的完整範圍」為準。貧血、肺炎這類範圍大的主題拆開；心絲蟲症、犬瘟熱這類單一疾病不拆，病原、病變、診斷、治療都算在一起。</li><li>疾病、病原、藥物、病變、症候群分開建立。有關係但不是同一件事的單元列在「容易混淆或相關的單元」，題數不合併。</li><li>一種病原只造成一種病時，病原直接連到那個病。大腸桿菌、葡萄球菌、多殺性巴氏桿菌、支氣管敗血博德氏桿菌、貓冠狀病毒會造成好幾種病，另立病原單元；題目只寫菌名或病毒名時連到病原，不連到疾病。</li><li>要跨疾病比較才答得出來的題目，例如病毒分類、法定傳染病分類、傳播途徑、包涵體，核心包括那個觀念單元；正解的疾病列核心或次要，其他選項列鑑別或僅選項。只問單一疾病的病原分類時，核心就是那個病。</li><li>問「某個病用什麼藥」，疾病和藥物類別都列核心；只問藥物的機轉、分類、副作用時，核心是藥物，適應症列次要。</li><li>麻醉、手術和檢查方法各有自己的單元。病例題問的是麻醉監控、縫合或檢查判讀時，核心是那個單元，病人原本的病列病例背景。</li><li>選項只寫藥名、檢驗名、染色法、血球形態、解剖位置、媒介或犬種時，不連到它讓人聯想到的疾病。</li><li>一題可以屬於幾個章節和單元，題目只存一份。同一章節、同一上層裡，同一題只算一次。</li><li>反覆出題分成原題、小改、換問法、正反互換。同一個病但考不同知識的題目，不算重複。</li></ul></section>
  <section><h2>${left.length?'限制與下一批':'限制'}</h2><ul class="fw">${left.length?`<li>還有 ${nf(c.total-c.n)} 題沒有逐題校正：${left.map(([s,x])=>`${s[1]} ${nf(x.all-x.n)}`).join('、')}。這些題目用的是舊標記，題數通常偏高，六科合計的排行還不能當成定論；已全部校正的科目可以單獨看。</li><li>已拆開的單元，其他科還沒校正的題目仍掛在上層，所以下層單元的六科題數會再增加。</li>`:'<li>逐題校正和複核都由 Claude 完成，沒有獸醫師逐題審過。</li>'}<li>有 ${nf(IDX.filter(r=>r.v&&!r.b.P.length).length)} 題考的知識沒有合適的單元，只連到章節。</li><li>多章節關聯除了少數逐題指定，其餘是由核心單元對應的課本章節推定，沒有逐頁核對教科書。</li><li>每個單元的別名、舊稱、學名和相關詞都分開列，是 Claude 依一般獸醫學知識整理的，沒有逐條查教科書。</li><li>${DL.some(d=>!d.c.length)?`還有 ${nf(DL.filter(d=>!d.c.length).length)} 個單元沒有重點內容，先列上層單元的重點。`:'每個單元都有重點內容。'}重點內容由 Claude 依一般獸醫學知識與歷年官方答案整理，未逐條對照教科書。</li><li>反向題只標示作答方向與官方答案，理由和正確敘述沒有代為編寫。</li><li>題目的正解以考選部公告為準，沒有逐題查證公告答案是否正確。</li>${left.length?`<li>下一批是${left[0][0][2]} ${nf(left[0][1].all-left[0][1].n)} 題${left.length>1?`，接著${left.slice(1).map(x=>x[0][1]).join('、')}`:''}。</li>`:''}</ul></section>`;
}

// 每一節收成一列標題，點開才看；展開的狀態跟著這一頁保留
const acc=h=>{let n=0;return h.replace(/<section([^>]*)><h2>(.*?)<\/h2>/g,(m,a,t)=>{const k='c'+n++;return`<details class="ac"${a} data-o="${k}"${pg.st.fo?.[k]?' open':''}><summary><h2>${t}</h2>${ic('down','dn')}</summary>`}).replace(/<\/section>/g,'</details>')};
function changeWrap(){return`<div class="in chg"><header class="ph sh1"><h1>校正對照</h1></header>${acc(changePage())}</div>`}
// 手機把欄位多的表格改成直排：欄名寫在每個數字上面
function stackT(){if(phone.matches)for(const t of $$('.chg .scroll>table')){const h=$$('thead tr:last-child th',t).map(x=>x.innerHTML.replace(/<br>/g,'').replace(/<[^>]*>/g,''));if(h.length<7&&!t.matches('.cs,.bl'))continue;t.classList.add('stk');t.style.setProperty('--c',t.matches('.cs')?1:h.length>8?5:h.length>7?4:3);for(const r of $$('tbody tr',t))[...r.children].forEach((c,i)=>{if(i&&h[i]&&c.textContent)c.dataset.l=h[i]})}}

/* ───────── 資料來源與管理 ───────── */
function sourcePage(){
  const p=(M.note||'').match(/[^。]+。?/g)||[],v=String(M.ver||''),of=s=>IDX.filter(r=>r.s===s),kc=s=>{const c={};for(const r of of(s))c[r.kv||'n']=(c[r.kv||'n']||0)+1;return c},ph=kc('pharm'),pa=kc('path'),la=kc('lab'),ed=IDX.filter(r=>r.ed).length,chk=IDX.filter(r=>r.fl||r.cf).length;
  const row=(h,i,t,d,n='')=>`<li>${h}${ic(i)}<span class="tx"><b>${t}</b><small>${d}</small></span>${n?`<span class="n"><b>${nf(n)}</b> 題</span>`:''}${ic('right')}${h[1]==='a'?'</a>':'</button>'}</li>`;
  return`<div class="in src"><header class="ph sh1"><h1>資料來源與管理</h1></header>
  <h2>資料管理</h2><ul class="menu">${row('<a href="#change">','diff','校正對照','分類改了哪些、為什麼')}${ed?row(`<button data-a="bq" data-q="${yq({cs:'ed'})}">`,'pen','我改過的分類','在題目的「考點與分類」裡改過的',ed):''}${chk?row(`<button data-a="bq" data-q="${yq({cs:'chk'})}">`,'flag','待確認','分類還有疑問，或你回報過的',chk):''}${row('<button data-a="acct" aria-haspopup="dialog">','user','帳號與同步',me?syncT():'登入後，換裝置也看得到紀錄')}</ul>
  <h2>資料來源</h2><article class="read">${acc(`<section><h2>試題與答案</h2><p>${E(M.source||'')}</p></section>
  ${DF.size?`<section><h2>題目難易度</h2><p>題號後面的「簡單」「適中」「困難」取自阿摩線上測驗的逐題難易度，不是考選部的評定，也不是這個網站判斷的。阿摩原本分五級，這裡把「非常簡單」併入簡單、「非常困難」併入困難。資料日期 ${E(dfAt)}，共 ${nf(DF.size)} 題${IDX.length>DF.size?`；另外 ${nf(IDX.length-DF.size)} 題當時還沒有難易度，不顯示標籤`:''}。</p></section>`:''}
  <section><h2>各科章節的依據</h2><dl class="why">${SUB.map(s=>`<dt>${s[2]}</dt><dd>${BOOK[s[0]][0]?`${E(BOOK[s[0]][0])}，${BOOK[s[0]][1]}<small>${BOOK[s[0]][2]}</small>`:BOOK[s[0]][2]}</dd>`).join('')}</dl></section>
  <section><h2>分類方式</h2>${p.map(x=>`<p>${E(x)}</p>`).join('')}</section>
  <section><h2>考過幾場、幾題</h2><p>${KNH}科目與章節的頁面只計那一科、那一章的題目；搜尋列出的知識點也照它所屬的科目與章節計算，點進去看到的題數相同。疾病、藥物與觀念的頁面、題目上的「同考點」，以及搜尋裡標示「跨科」的考點是六科合計。</p><p>各科的章節題數、考試年度範圍和歷年出題率的算法，寫在科目學習的「進階考頻分析」與各頁的「詳細考頻與跨科分析」。題數是歷年統計，不代表下次一定會考。</p></section>
  <section><h2>藥理學的教材查證</h2><p>藥理學 ${nf(of('pharm').length)} 題逐題對照三本教材，查找與引用有固定的優先順序。主要教材是《獸醫藥理學手冊》第二版（Walter H. Hsu 原著，王渭賢等編譯，藝軒圖書出版社，2016，中文）：每一題都先查它，它寫得夠就只引用它，科目學習的「教材目錄」也只提供這本書的章節與頁碼。它沒有寫到或寫得不夠的地方，以 Veterinary Pharmacology and Therapeutics 第十版（Jim E. Riviere、Mark G. Papich 主編，Wiley-Blackwell，2018，英文）補充。Handbook of Veterinary Pharmacology 第一版（Walter H. Hsu 編，Wiley-Blackwell，2008，英文）是中文手冊的前一版原文，主要用來核對辨識文字、原文名稱與版本差異，只有前兩本都不足、或兩版說法不同而影響作答時才列為依據。三本書各自保留章節與頁碼，沒有當成逐頁對應的翻譯；畫面上的頁碼都是印刷頁碼。同一個知識點只列最直接的一筆來源，不逐本重複。教材之間例行的增修不另外標示；教材與可靠的現行資料有重大出入、會影響解題、觀念或用藥安全時，解析會加一句「知識提醒」並附來源。官方答案有爭議、考選部更正給分或題目有瑕疵時，另以「答題提醒」說明，官方答案不變。</p>
  <p class="fx kxgt">${stRow(ph)}</p></section>
  <section><h2>病理學的教材查證</h2><p>病理學 ${nf(of('path').length)} 題逐題對照四本教材：Pathologic Basis of Veterinary Disease 第七版（James F. Zachary 主編，Elsevier，2022，英文，以下稱原文書）、《家畜病理學》上、下冊（洪春彬等，家畜衛生試驗所，2019 電子書）與《獸醫病理學》（李崇道編著，國立編譯館主編、黎明文化印行；手上的掃描檔沒有版權頁，版次不詳，全書沒有附圖）。四本書各自保留章節與印刷頁碼；原文書線上內容的頁碼帶有 e（例如 720.e1），圖表編號照書上的寫法（Figure、Table、Box、E-Figure）。</p>
  <p>查找的先後依出題年代調整：108 年起的題目先查原文書的正文、表格、圖片與圖說，107 年以前的題目先查兩套中文教材，再互相補充。這只是查找順序，不是命題來源的判定，實際引用哪一本看哪一本的內容支持答案。解析裡的「高度吻合」是指題目的敘述和教材那一處的文字、表格或圖說很接近；「相同圖片」是指實際比對過考題附圖與教材圖片。這兩種標示都不表示題目出自那本書，而且歷年命題用的原文書版次可能不同，頁碼與圖號只能以第七版為準。教材之間說法不同時照各自的內容說明，不一律認定較舊的教材有誤；官方答案不變。</p>
  <p class="fx kxgt">${stRow(pa)}</p></section>
  ${hasKB('lab')?`<section><h2>實驗診斷學的教材查證</h2><p>實驗診斷學 ${nf(of('lab').length)} 題逐題對照三份教材，三份是不同的書，不是同一本書的三個版本。《獸醫實驗診斷學提要》修增第六版（中文，畫面上稱實診提要）是核心主教材：網站的章節架構和它相同，每一題都先查它，科目學習的「教材目錄」也只提供這本書的章節與印刷頁碼。作者是沈永紹（編著），華香園出版社出版。手上的掃描檔是第 (1)、(2) 冊合訂本，沒有版權頁：作者與出版社是對照公開書目確認的，修增第六版的出版年還無法確認；掃描缺印刷頁 120–121 與 690–691。《流汗實診》是考生整理的複習筆記，不是正式出版品，章的順序和提要相同，內容是打字整理加上手寫註記，另外穿插補充頁。BSAVA Manual of Canine and Feline Clinical Pathology 第三版（Elizabeth Villiers、Jelena Ristić 主編，British Small Animal Veterinary Association，2016，英文）是輔助的原文書，只談犬貓：中文教材沒有寫到、寫得不夠、兩份說法不同，或需要確認名詞、原理與數值時才引用。這個先後是查找與複習的順序，不代表哪一份比較正確，也不表示題目出自哪一本；兩份中文教材都有實質內容時會一起列出。</p>
  <p>流汗實診的頁碼寫法和其他教材不同。筆記頁面上的原始頁碼不連續，補充頁又沒有頁碼，所以引用同時寫出原始頁碼與檔案的頁序，例如 ${dualEx[0]}；沒有原始頁碼、或頁碼被遮住而無法確認的頁只寫檔案頁序，例如 ${dualEx[1]}，不用前後頁推算。檔案頁序以這次查證用的那一份檔案為準，檔案換過或重排後就對不上。其他教材照舊只顯示印刷頁碼。</p>
  <p>筆記不是權威來源。引用它是為了讓你翻到整理、比較表與口訣所在的那一頁；內容都另外對照過提要或原文書，只有筆記提到而無法交叉確認的，會在摘要裡說明。後來加在原頁上的手寫與貼上去的小圖（截圖、打字小圖）只引用看過原圖、清楚可辨的部分，標示「手寫或貼上的補充」；後來插入的補充頁標示「補充筆記」。看不清楚的手寫不引用，也不依上下文補字。網站沒有收錄筆記的原文、圖片或手寫內容。</p>
  <p class="fx kxgt">${stRow(la)}</p></section>`:''}
  <section><h2>教材頁碼與重點怎麼整理的</h2><p>逐題解析、逐選項說明、對照過教材的重點與藥物條目由 Claude 讀過教材頁面後整理，引用的每一筆頁碼都由程式比對過該頁確實有對應的文字（引用圖片本身時，比對的是圖表編號與所在頁）。畫面上的摘要是整理後的文字，不是課本原文；網站沒有收錄課本內文。教材沒有涵蓋的內容另查外部專業資料，附來源名稱與連結。這些內容都未經獸醫師審閱。</p>
  <p>藥物條目與解析是為了準備國考整理的，不是臨床用藥指引；劑量與用法請以課本及仿單為準。</p>
  <p>教材頁碼表示那一頁的內容支持官方答案，不表示題目出自那本書；各書版次不同，頁碼不能互相對應。目前對照過教材的是${KBS.map(s=>SN[s][2]).join('與')}，其他科還沒有。</p>
  <p>選項解析的「成立」「不成立」說的是敘述本身。反向題的官方答案常是「不成立」的那一句，正解另外用底色標出來。</p>
  <h3>查證狀態的意思</h3><dl class="why">${Object.entries(KST).filter(([k])=>ph[k]||pa[k]||la[k]).map(([k,x])=>`<dt>${x[0]}</dt><dd>${KSW[k]}。</dd>`).join('')}</dl></section>
  <section><h2>知識庫的重點內容</h2><p>疾病、病原、檢驗與觀念的重點內容由 Claude 依一般獸醫學知識整理，未逐條對照教科書（標示教材查證狀態的藥物條目，以及對照過教材的重點除外）。題目的 Claude 解析也未經查證。與官方答案或課本不同時，以後者為準。</p></section>
  <section><h2>版本</h2><p>分類資料 ${E(v.replace('-','（')+(v.includes('-')?'）':''))}，${E(M.date||'')}。歷次修改列在<a href="#change">校正對照</a>。</p></section>`)}</article></div>`;
}

/* ───────── 正式模考 ─────────
   照原卷完整作答、限時、交卷後才看得到答案。和題庫練習分開：作答中用自己的題目畫面（mxQ），不碰 live、seen、pg.run。
   考卷代碼 p 是「考次-科目」（例 114-path），題目就是這一卷的題號 1 到 n，照原卷順序，所以紀錄裡的字串第 k 個字就是第 k+1 題。
   進行中（P.mr[p][場次]，交卷後改成 null）：st 階段（r 正式作答、w 時間到等待選擇、x 延長作答）；t0 開始、dl 截止；i 目前第幾題；
     a 答案（一題一個字，沒作答是 -）；u 不確定（u 或 -）；x 排除的選項（每題一個 32 進位的字，第 1 位是 A）；
     f、fu 截止當下的答案與不確定，只在時間到時寫一次，之後不再改；ec 延長要不要計分（1 計分、2 不計分）；tx 延長開始；rv 改過幾次。
   已交卷（P.mx[p][場次]）：te 交卷；k 交卷當時的官方答案（逗號分隔）；s [正式成績, 完整成績]；其餘同上。寫入後不再改，題庫日後更正答案也不重算。
   時間一律用截止時間和現在比，不靠計時器遞減；每次改答案前都先核對有沒有到期。 */
const MXX={};   // 官方題數、時間或滿分和一般不同的考卷：{'考次-科目':{n,min,full}}。目前收錄的 156 份都是 80 題
const mxSpec=p=>({n:80,min:60,full:100,...MXX[p]});
const mxEx=p=>p.slice(0,p.lastIndexOf('-')),mxSub=p=>p.slice(p.lastIndexOf('-')+1);
const mxNm=p=>`${exName(mxEx(p))} ${SN[mxSub(p)][2]}`,mxNs=p=>`${EXI[mxEx(p)].short} ${SN[mxSub(p)][1]}`;
let MXQ=null;const mxL=p=>{if(!MXQ){MXQ={};for(const r of IDX)(MXQ[r.e+'-'+r.s]??=[]).push(r);for(const k in MXQ)MXQ[k].sort((a,b)=>a.n-b.n)}return MXQ[p]||[]};
// 網址帶的參數：k 哪一種頁面、p 考卷、id 場次
function mxArg(){const m=/^(run|h|r)-(.+?)(?:~(\w+))?$/.exec(pg.b==='mock'?pg.a:'');return m&&EXI[mxEx(m[2])]&&SN[mxSub(m[2])]?{k:m[1],p:m[2],id:m[3]||''}:null}
const mxRun=p=>Object.entries(P.mr[p]||{}).filter(([id,s])=>s&&!P.mx[p]?.[id]).map(x=>x[1]).sort((a,b)=>b.t0-a.t0)[0]||null;   // 進行中的那一場
const mxDone=p=>Object.entries(P.mx[p]||{}).filter(x=>x[1]?.te).map(([id,v])=>({...v,id,p})).sort((a,b)=>a.te-b.te||(a.id<b.id?-1:1));   // 已交卷的，照交卷時間
const mxIn=()=>{const a=M&&mxArg();return a?.k==='run'&&mxRun(a.p)?a.p:''};   // 正在作答畫面時是考卷代碼
const mxSt=s=>s.st==='r'&&Date.now()>=s.dl?'w':s.st;
/* 首次、最近、最高：最高看正式成績，同分取最近一次。正式與完整成績一定來自同一場 */
const mxSel=(p,md)=>{const D=mxDone(p);return md==='f'?D[0]:md==='h'?D.reduce((m,v)=>!m||v.s[0]>=m.s[0]?v:m,null):D.at(-1)};
const mxPt=x=>x==null?'—':x.toFixed(2);
const mmss=ms=>{const s=Math.max(0,Math.floor(ms/1000));return s>=36000?`${Math.floor(s/3600)} 小時 ${Math.floor(s%3600/60)} 分`:`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
const mxLeftT=s=>mmss(Math.ceil((s.dl-Date.now())/1000)*1000);
const mxT1=v=>Math.min(v.te,v.dl)-v.t0,mxT2=v=>v.ec?v.te-v.tx:0;   // 正式作答時間、延長時間
const mxDay=t=>{const d=new Date(t),n=new Date;return(d.getFullYear()===n.getFullYear()?'':d.getFullYear()+'/')+(d.getMonth()+1)+'/'+d.getDate()};
const mxCnt=(a,c)=>[...a].filter(x=>x===c).length;
const mxNum=(a,u)=>{const no=mxCnt(a,'-');return`${keepw(`已作答 <b>${a.length-no}</b> 題`)}｜${keepw(`未作答 <b>${no}</b> 題`)}｜${keepw(`不確定 <b>${mxCnt(u,'u')}</b> 題`)}`};
const mxAt=(s,k,c)=>s.slice(0,k)+c+s.slice(k+1);

/* 開始前檢查：題數、題號連續、重複、題幹、選項與官方答案。題目文字還沒載入時只檢查題號。回傳問題清單，有問題就不能開始 */
function mxBad(p){
  const L=mxL(p),n=mxSpec(p).n,N=L.map(r=>r.n),o=[],li=a=>a.length>8?a.slice(0,8).join('、')+' 等 '+a.length:a.join('、'),add=(a,f)=>{if(a.length)o.push(f(li(a)))};
  add([...Array(n)].map((_,k)=>k+1).filter(k=>!N.includes(k)),x=>`缺第 ${x} 題`);add([...new Set(N.filter((x,k)=>N.indexOf(x)!==k))],x=>`第 ${x} 題重複`);add(N.filter(k=>!(k>=1&&k<=n)),x=>`多出第 ${x} 題`);
  if(textDone[mxSub(p)]){
    const T=L.map(r=>[r.n,TXT[r.i]]);add(T.filter(([,q])=>!q?.q?.trim()||!(q.o?.length>1)||q.o.some((t,j)=>!t?.trim()&&!q.oi?.[j]&&!q.g?.length)).map(x=>x[0]),x=>`第 ${x} 題的題目或選項不完整`);
    add(T.filter(([,q])=>q&&!(q.a==='*'||/^[A-E]+$/.test(q.a||'')&&[...q.a].every(c=>LET.indexOf(c)<q.o.length))).map(x=>x[0]),x=>`第 ${x} 題沒有可用的官方答案`);
  }
  return o;
}
// 必要的試題與附圖都載好才能開始。圖片留在記憶體，考試中斷線也看得到
const mxP={},mxImg=[];
const mxPrep=p=>mxP[p]??=loadText(mxSub(p)).then(()=>Promise.all([...new Set(mxL(p).flatMap(r=>{const q=TXT[r.i]||{};return[...q.g||[],...q.oi||[]].filter(Boolean)}))].map(src=>new Promise((ok,no)=>{const e=new Image;mxImg.push(e);e.onload=ok;e.onerror=()=>no(new Error(src));e.src=src})))).catch(e=>{delete mxP[p];throw e});

/* 寫入進行中的那一場。o 是要換掉的欄位；now 表示階段有變，雲端也盡快送出 */
let mxW=0;
function mxSet(s,o,now){
  const v={...(P.mr[s.p]?.[s.id]||s),...o};v.rv=(v.rv||0)+1;v.at=Date.now();
  const ok=putB('mr',s.p,s.id,v,!now);if(!ok){mxW=1;say('這台裝置的儲存空間不足，剛才的作答可能沒有存到。請先不要關閉這個分頁。')}else if(mxW){mxW=0;say('')}
  return P.mr[s.p][s.id];
}
// 核對截止時間：到期就把當下的答案存成正式答案，進入等待選擇。之後任何操作都不會改到 f、fu
function mxDue(p){const s=mxRun(p);return s&&s.st==='r'&&Date.now()>=s.dl?mxSet(s,{st:'w',f:s.a,fu:s.u},1):s}

/* ── 選年度與科目 ── */
const mxCur=()=>EXI[S.mx.ex]?S.mx.ex:M.exams.at(-1).id;
// 還沒交卷的模考，網站首頁和模考首頁共用。ex 這個考次已經列在下面的表格裡，不重複
const mxCont=ex=>Object.keys(P.mr).filter(p=>EXI[mxEx(p)]&&SN[mxSub(p)]&&mxEx(p)!==ex&&mxRun(p)).map(p=>[p,mxRun(p)]).sort((a,b)=>b[1].t0-a[1].t0).map(([p,s])=>`<a class="contb" href="#mock-run-${p}">${ic('watch')}<span class="tx"><b>繼續模考：${cmpTx(mxNm(p))}</b><small>${mxStT(p,s)}</small></span>${ic('right')}</a>`).join('');
function mxHome(){
  const ex=mxCur(),o=[...M.exams].reverse().map(e=>opt(e.id,e.label,ex)).join('');
  return`<div class="in mxhm"><header class="ph"><h1>正式模考</h1></header>
  ${mxCont(ex)}
  <div class="fr mxf"><label class="fs"><span class="vh">年度與梯次</span>${sel('data-s="mxex"',o)}</label>${seg('mxm','成績顯示方式',[['f','首次成績'],['l','最近成績'],['h','最高成績']],S.mx.md)}</div>
  <div id="mxres">${mxRes(ex)}</div></div>`;
}
const mxStT=(p,s)=>({r:`正式作答中，剩餘 <span data-mxl="${p}">${mxLeftT(s)}</span>`,w:'考試時間已結束，等待你選擇',x:'延長作答中'})[mxSt(s)];
function mxRes(ex){
  const md=S.mx.md,R=SUB.map(x=>{const p=ex+'-'+x[0];return{p,s:x,v:mxSel(p,md),n:mxDone(p).length,r:mxRun(p),bad:mxBad(p)}}),A=R.filter(x=>x.v),n=A.length,av=k=>n?A.reduce((t,x)=>t+x.v.s[k],0)/n:null;
  const pt=x=>x==null?'—':mxPt(x)+' 分',avg=n&&n<R.length?[`目前平均　正式 <b>${pt(av(0))}</b>`,`完整作答 <b>${pt(av(1))}</b>`]:[`正式平均 <b>${pt(av(0))}</b>`,`完整作答平均 <b>${pt(av(1))}</b>`];
  return`<p class="mxav" role="status">${[...avg,`完成 <b>${n}/${R.length}</b> 科`].map(t=>keepw(t)).join('<i>｜</i>')}</p>
  <table class="mxt" role="table"><thead role="rowgroup"><tr role="row">${['考試科目','正式','完整','次數','操作'].map(t=>`<th role="columnheader" scope="col">${t}</th>`).join('')}</tr></thead><tbody role="rowgroup">${R.map(({p,s,v,n,r,bad})=>{
    const c=(k,t,b)=>`<td role="cell" class="${k}"><span class="mxl1" aria-hidden="true">${t}</span>${b}</td>`,b=(a,t,k='',x='')=>`<button class="btn sm${k}" data-a="${a}" data-v="${p}"${x}>${t}</button>`;
    return`<tr role="row"><th role="rowheader" scope="row">${keepw(s[2])}${r?`<small>${mxStT(p,r)}</small>`:bad.length?`<small class="w">試卷資料不完整：${E(bad.join('；'))}</small>`:''}</th>${c('xa','正式',mxPt(v?.s[0]))}${c('xb','完整',mxPt(v?.s[1]))}${c('xc','次數',n?`<a href="#mock-h-${p}" aria-label="${s[2]}歷次紀錄，共 ${n} 次">${n} 次</a>`:'0 次')}
    <td role="cell" class="xd">${r?`<a class="btn sm key" href="#mock-run-${p}">繼續模考</a>`:v?`<a class="btn sm" href="#mock-r-${p}~${v.id}">檢討</a>${b('mxs','重新模考',' mxre')}`:bad.length?'<span class="mute">暫停開放</span>':b('mxs','開始模考')}${n?ib('mxmn','more',`${s[2]}的更多操作`,p,' aria-haspopup="dialog"'):''}</td></tr>`}).join('')}</tbody></table>`;
}

/* ── 確認視窗：開始、交卷、離開 ── */
function openDlg(k,html){
  closePop();let d=$('#mxd');
  if(!d){d=document.createElement('dialog');d.id='mxd';d.className='dlg';d.setAttribute('aria-labelledby','mxdt');d.addEventListener('click',e=>{if(e.target===d)d.close()});document.body.append(d)}
  d.dataset.k=k;d.innerHTML=html;if(!d.open)d.showModal();d.querySelector('[autofocus]')?.focus();
}
const closeDlg=()=>{const d=$('#mxd');if(d?.open)d.close()};
function mxStart(p,st=''){
  const sp=mxSpec(p),bad=st==='ok'?mxBad(p):[],row=(a,b)=>`<div><dt>${a}</dt><dd>${b}</dd></div>`;
  return`<h2 id="mxdt">${cmpTx(mxNm(p))}</h2><dl class="mxdl">${row('題數',mxL(p).length+' 題')}${row('考試時間',sp.min+' 分鐘')}${row('滿分',sp.full+' 分')}</dl>
  ${bad.length?`<p class="w">這份試卷的資料不完整，不能當作正式模考：${E(bad.join('；'))}。</p>`:st==='err'?'<p class="w">試題或附圖沒有載入成功，計時還沒開始。請檢查網路後再試一次。</p>':'<ul class="dots"><li>交卷後才公布答案與解析。</li><li>時間結束後可以選擇延長作答，要不要計分由你決定。</li><li>開始後不能暫停，離開或關閉頁面，時間仍會繼續。</li></ul>'}
  <div class="acts"><button class="btn" data-a="mxno">取消</button>${bad.length?'':st==='err'?`<button class="btn key" data-a="mxs" data-v="${p}">再試一次</button>`:`<button class="btn key" data-a="mxgo" data-v="${p}"${st==='ok'?' autofocus':' disabled'}>${st==='ok'?'開始模考':'試題準備中'}</button>`}</div>`;
}
// 離開作答畫面（按返回或其他連結）之後，說明計時還在走
let mxBye=0;
function mxLeft(p){
  const s=p&&p!==mxIn()&&mxRun(p),bye=mxBye;mxBye=0;if(!s||bye)return;
  openDlg('left',`<h2 id="mxdt">模考還沒交卷</h2><p>${mxByeT(s)}</p><div class="acts"><button class="btn" data-a="mxno">先離開</button><button class="btn key" data-a="mxbk" data-v="${p}">回到模考</button></div>`);
}
const mxByeT=s=>({r:`正式計時仍會繼續，剩餘 ${mxLeftT(s)}。`,w:'考試時間已結束，截止時的答案已經存好。',x:'延長作答的時間仍會繼續計算。'})[mxSt(s)]+'作答都已儲存，可以從「正式模考」回來繼續。';

/* ── 作答畫面 ── */
const mxWide=matchMedia('(min-width:1100px)'),mxCOn=()=>!!(pg.st.card??mxWide.matches);   // 答案卡：寬螢幕預設打開，其他寬度按了才滑出
let mxRv=0,mxIx=-1;
function mxExam(p){
  const s=mxDue(p);
  if(!s){const v=pg.st.sid&&P.mx[p]?.[pg.st.sid]?pg.st.sid:'';return`<div class="in narrow"><div class="empty"><p>${v?'這場模考已經交卷。':'這份試卷沒有進行中的模考。'}</p>${v?`<a class="btn key" href="#mock-r-${p}~${v}">看成績與檢討</a>`:''}<a class="btn" href="#mock">回到正式模考</a></div></div>`}
  pg.st.sid=s.id;mxRv=s.rv;mxIx=s.i;
  if(s.st==='w')return`${mxBar(s)}${mxWait(s)}`;
  if(!textDone[mxSub(p)]){const k=pg.k;loadText(mxSub(p)).then(()=>{if(pg.k===k)render()},()=>{if(pg.k===k)$('#mxm').innerHTML=empty('試題載入失敗，計時仍在進行。請檢查網路。','<button class="btn" data-a="retry">再試一次</button>')});return`${mxBar(s)}<div class="mxg"><section class="mxm" id="mxm">${wait('試題載入中')}</section></div>`}
  mxPrep(p).catch(()=>{});
  return`${mxBar(s)}<div class="mxg${mxCOn()?' on':''}"><section class="mxm" id="mxm">${mxQ(s)}</section><div class="mxbk" data-a="mxc"></div><aside class="mxc" id="mxc" aria-label="答案卡">${mxCard(s)}</aside></div>`;
}
const mxTm=s=>s.st==='x'?'+'+mmss(Date.now()-s.tx):mxLeftT(s);
const mxLv=s=>{const l=s.dl-Date.now();return s.st!=='r'?'':l<=3e5?' w5':l<=6e5?' w10':''};
function mxBar(s){
  const p=s.p,w=s.st==='w',x=s.st==='x';
  return`<header class="mxbar"><button class="ib" data-a="mxout" aria-label="離開模考" title="離開模考">${ic('back')}</button><b class="mxt0"><span class="lg">${mxNm(p)}</span><span class="sm">${mxNs(p)}</span></b><span class="gap"></span>
  <span class="mxtm${x?' x':mxLv(s)}" id="mxtm" role="timer" aria-label="${x?'延長作答時間':'剩餘時間'}">${x?'<small>延長作答中</small>':''}<b>${mxTm(s)}</b></span>${w?'':`<span class="mxct" id="mxct">${mxCt(s)}</span><button class="cbtn" data-a="mxc" aria-expanded="${mxCOn()}" aria-controls="mxc" aria-label="答案卡">${ic('grid')}<span class="lg">答案卡</span></button><button class="btn sm key" data-a="mxend">交卷</button>`}</header>`;
}
const mxCt=s=>{const n=s.n-mxCnt(s.a,'-');return`<span aria-hidden="true">${n}／${s.n}</span><span class="vh">已作答 ${n} 題，共 ${s.n} 題</span>`};
/* 題目。只放原卷有的內容：題號、題幹、附圖、選項，承上題時附前題題幹。不可以加上考點、反向題標示、作答紀錄、筆記或任何會提示答案的東西 */
const mxStem=q=>E(q.q).replace(/^([^\n]*)\n([^\n]{2,8}：)$/,'$1$2');
function mxQ(s){
  const L=mxL(s.p),k=Math.min(s.i,L.length-1),r=L[k],q=TXT[r.i],pv=prevs(q);
  return`<div class="ql m-prac mxq"><div class="mxh"><h1>第 ${r.n} 題</h1><span class="gap"></span><button class="cbtn mxu" data-a="mxu" aria-pressed="${s.u[k]==='u'}">${ic('help')}<span>不確定</span></button>${ib('aa','aa','字級設定','',' aria-haspopup="dialog"')}</div>
  ${pv.length?`<details class="pv" open><summary>前題（第 ${pv.map(y=>num(y.i)).join('、')} 題）</summary>${pv.map(y=>`<p>${mxStem(y)}</p>${pics(y.g)}`).join('')}</details>`:''}
  <div class="qs">${mxStem(q)}</div>${pics(q.g)}${mxO(s)}
  <nav class="mxv" aria-label="換題"><button class="btn" data-a="mxgt" data-v="${k-1}"${k?'':' disabled'}>${ic('back')}上一題</button><span>${r.n}／${s.n}</span><button class="btn" data-a="mxgt" data-v="${k+1}"${k<L.length-1?'':' disabled'}>下一題${ic('right')}</button></nav></div>`;
}
function mxO(s){
  const k=s.i,q=TXT[mxL(s.p)[k].i],c=s.a[k],x=parseInt(s.x[k],32);
  return`<div class="mxo" id="mxo"><div class="qo one" role="group" aria-label="選項">${q.o.map((t,j)=>{const N=LET[j],g=q.oi?.[j],me=c===N,out=x>>j&1;return`<div class="mxr${out?' out':''}"><button class="o" data-a="mxp" data-v="${N}" aria-pressed="${me}"><b>${N}</b><span>${E(t)}${g?oim(g,N):''}${out?'<span class="vh">（已排除）</span>':''}</span></button>${g?`<button class="ib" data-a="zoom" aria-label="放大選項 ${N} 附圖" title="放大">${ic('zin')}</button>`:''}<button class="ib mxs" data-a="mxe" data-v="${N}" aria-pressed="${!!out}" aria-label="${out?'取消排除':'排除'}選項 ${N}" title="${out?'取消排除':'排除這個選項'}"${me?' aria-disabled="true"':''}>${ic('strike')}</button></div>`}).join('')}</div>
  <p class="mxa"><button class="lk" data-a="mxclr"${c==='-'?' hidden':''}>清除答案</button></p></div>`;
}
/* 答案卡。只表示作答狀態：已答寫出選的字母，不確定有問號，都不分對錯 */
const MCF=[['','全部題目'],['n','只看未答'],['u','只看不確定']];
function mxCard(s){
  const f=pg.st.cf||'',L=mxL(s.p),no=mxCnt(s.a,'-'),us=mxCnt(s.u,'u'),cell=L.map((r,k)=>{const c=s.a[k],a=c!=='-',u=s.u[k]==='u';return f==='n'&&a||f==='u'&&!u?'':`<button class="mxk${a?' a':''}${u?' u':''}" data-a="mxgt" data-v="${k}" data-k="c"${k===s.i?' aria-current="true"':''} aria-label="第 ${r.n} 題，${a?'已答 '+c:'未答'}${u?'，不確定':''}">${r.n}<small>${a?c:''}</small></button>`}).join('');
  return`<div class="mxch"><b>答案卡</b>${ib('mxc','x','收合答案卡')}</div><div class="mxcb">${seg('mxcf','顯示哪些題目',MCF,f,'w')}
  <p class="mxlg"><span><i class="a"></i>已答 <b>${s.n-no}</b></span><span><i></i>未答 <b>${no}</b></span><span><i class="u"></i>不確定 <b>${us}</b></span><span><i class="c"></i>目前</span></p>
  <div class="mxgd">${cell||`<p class="mute">沒有${f==='n'?'未答':'標記不確定'}的題目。</p>`}</div></div><button class="btn mxnn" data-a="mxnn"${no?'':' disabled'}>${no?'下一道未答題':'全部題目都已作答'}</button>`;
}
// 作答後只更新有變的部分；q：換了題目，整題重畫並回到題目開頭
function mxUI(q){
  const p=mxIn(),s=p&&mxRun(p),m=$('#mxm');if(!s||s.st==='w'||!m||!$('#mxo')){render();return}
  const k=focusKey(),y=scrollY,b=$('.mxcb'),by=b?.scrollTop||0;q||=s.i!==mxIx;mxRv=s.rv;mxIx=s.i;
  if(q)m.innerHTML=mxQ(s);else{$('#mxo').outerHTML=mxO(s);$('.mxu',m).setAttribute('aria-pressed',s.u[s.i]==='u')}
  $('#mxct').innerHTML=mxCt(s);$('#mxc').innerHTML=mxCard(s);
  const nb=$('.mxcb'),c=$('.mxk[aria-current]',nb);nb.scrollTop=by;if(q&&c){const r=c.getBoundingClientRect(),z=nb.getBoundingClientRect();if(z.height&&(r.top<z.top||r.bottom>z.bottom))nb.scrollTop+=r.top-z.top-z.height*.4}
  refocus(k);rePop();lockDir();const to=q?0:y;if(scrollY!==to)scrollTo(0,to);
}
// 別的分頁或裝置更新了這一場：換成比較新的那一份
function mxSync(){
  if(pg.b!=='mock')return;const a=mxArg();
  if(!a)render(true);else if(a.k==='run'){const s=mxRun(a.p);if(!s||s.rv!==mxRv||s.id!==pg.st.sid){if(!s||s.st==='w'||!$('#mxo')||$('.mxtm.x')&&s.st!=='x'||!$('.mxtm.x')&&s.st==='x'){closeDlg();render()}else mxUI()}}else if(a.k==='h')render(true);
}
// 所有作答操作都從這裡改：先核對截止時間，到期後不再接受。f 回傳要換掉的欄位，沒有要改就回傳空的
function mxEdit(f,q){const s=mxDue(mxIn());if(!s)return render();if(s.st==='w'){mxTick();return}const o=f(s,s.i);if(!o)return;mxSet(s,o);mxUI(q)}
const mxGo=k=>{const p=mxIn(),n=mxRun(p)?.n;if(k>=0&&k<n){if(!mxWide.matches&&pg.st.card){pg.st.card=0;mxCUp()}mxEdit(()=>({i:k}),1)}};
const mxCUp=()=>{const on=mxCOn();$('.mxg')?.classList.toggle('on',on);$('.mxbar [data-a=mxc]')?.setAttribute('aria-expanded',on)};
function mxKey(k,e){
  const s=mxRun(mxIn());if(!s||s.st==='w'||!$('#mxo'))return;const d=/^Digit([1-5])$/.exec(e.code||'')?.[1],c=d?LET[d-1]:/^[a-e]$/.test(k)?k.toUpperCase():'',has=c&&$(`#mxo [data-a=mxp][data-v="${c}"]`);
  if(has){e.preventDefault();act[e.shiftKey?'mxe':'mxp'](c)}
  else if(k==='arrowright'||k==='arrowleft'){e.preventDefault();mxGo(s.i+(k==='arrowright'?1:-1))}
  else if(k==='u')act.mxu();else if(k==='n')act.mxnn();else if(k==='g')act.mxc();else if(k==='0')act.mxclr();
}
const mxAa=()=>`<div class="set"><span>題目字級</span>${seg('fs','題目字級',[[0,'小'],[1,'標準'],[2,'大'],[3,'特大']],S.fs,'w')}</div><div class="keys"><p><b>鍵盤</b></p><dl><dt><kbd>1</kbd>–<kbd>4</kbd></dt><dd>選答案</dd><dt><kbd>Shift</kbd>＋<kbd>1</kbd>–<kbd>4</kbd></dt><dd>排除選項</dd><dt><kbd>0</kbd></dt><dd>清除答案</dd><dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>上一題、下一題</dd><dt><kbd>U</kbd></dt><dd>標記不確定</dd><dt><kbd>N</kbd></dt><dd>下一道未答題</dd><dt><kbd>G</kbd></dt><dd>打開或收合答案卡</dd></dl></div>`;

/* ── 時間結束：先選要不要繼續，再選計不計分。這段期間不放題目，也不算進延長時間 ── */
function mxWait(s){
  const n=mxNum(s.f,s.fu),t=pg.st;
  return`<section class="mxw" role="alertdialog" aria-labelledby="mxwt" tabindex="-1"><h1 id="mxwt">考試時間已結束</h1><p class="mxwn">${n}</p>
  ${t.ws?`<fieldset><legend>時間結束後作答的題目是否計分？</legend>${[[1,'計分','同時保留正式成績與完整作答成績。'],[2,'不計分','只計算正式時間內的成績，延長期間當作額外練習。']].map(([v,a,b])=>`<label><input type="radio" name="mxec" value="${v}"${(t.ec||1)===v?' checked':''}><span><b>${a}</b><small>${b}</small></span></label>`).join('')}</fieldset><div class="acts"><button class="btn" data-a="mxw" data-v="0">返回</button><button class="btn key" data-a="mxx">開始延長作答</button></div>`
  :'<p>是否繼續作答？</p><div class="acts"><button class="btn key" data-a="mxw" data-v="1">繼續作答</button><button class="btn" data-a="mxsub">立即交卷</button></div>'}</section>`;
}
/* 每半秒核對一次時間；切回分頁、解除鎖定時也立刻核對。mxOff 是畫面剛換成「時間已結束」的時間，避免正在點選項的手誤按到交卷 */
let mxOff=0;const mxRem={};
function mxTick(){
  if(!M||pg.b!=='mock'&&pg.b!=='home')return;const p=mxIn();
  if(!p){for(const e of $$('[data-mxl]',view)){const s=mxRun(e.dataset.mxl);if(!s||mxSt(s)!=='r'){if($('#pop').hidden)render(true);return}e.textContent=mxLeftT(s)}return}
  const s=mxDue(p);if(s.st==='w'){if(!$('.mxw')){closeDlg();closePop();zoomOff();$('#toast').hidden=true;mxOff=Date.now();render();scrollTo(0,0);$('.mxw')?.focus({preventScroll:true})}return}
  const e=$('#mxtm');if(!e)return;e.lastElementChild.textContent=mxTm(s);if(s.st!=='r')return;
  e.className='mxtm'+mxLv(s);const l=s.dl-Date.now(),w=mxRem[s.id];mxRem[s.id]=l;for(const m of[5,10])if(w>m*6e4&&l<=m*6e4){toast(`剩下不到 ${m} 分鐘`,5000);break}
}
setInterval(mxTick,500);for(const e of['focus','pageshow'])addEventListener(e,mxTick);document.addEventListener('visibilitychange',mxTick);
mxWide.addEventListener?.('change',()=>{if(mxIn())mxCUp()});
// 其他分頁存了模考紀錄：併進來，同一場的畫面跟著更新
addEventListener('storage',e=>{
  const k=/^vet:p:(m[rx])$/.exec(e.key||'')?.[1],pd=uid&&e.key==='vet:pend:'+uid;if(!e.newValue||!(k&&cloud==='local')&&!pd)return;
  let o;try{o=JSON.parse(e.newValue)}catch{return}
  if(k)for(const p in o)P[k][p]=over(k,P[k][p],o[p]);else for(const id in o){const[j,p]=id.split('~');if(isM(j)&&p)P[j][p]=over(j,P[j][p],o[id])}
  if(M)mxSync();
});

/* ── 交卷與計分 ── */
const mxOk=(key,c)=>isOk({a:key},c);   // 官方答案可以是一個、多個（任一個都給分）或 *（一律給分，沒作答也給分）
const mxScore=(p,a,K)=>[...a].filter((c,k)=>mxOk(K[k],c)).length*mxSpec(p).full/K.length;
let mxBusy=0;
function mxSubmit(p){
  if(mxBusy||!mxRun(p))return;mxBusy=1;const sub=mxSub(p);
  loadText(sub).then(()=>{
    mxBusy=0;const s=mxDue(p),here=mxIn()===p;if(!s)return render();
    const K=mxL(p).map(r=>TXT[r.i].a),f=s.f??s.a,ec=s.st==='x'?s.ec:0,s0=mxScore(p,f,K);
    const v={v:1,t0:s.t0,dl:s.dl,te:Date.now(),n:s.n,a:s.a,u:s.u,x:s.x,k:K.join(','),s:[s0,ec===1?mxScore(p,s.a,K):s0],...(ec?{ec,tx:s.tx,f,fu:s.fu}:{})};
    const L=mxLearn(p,v);if(Object.keys(L).length)putAll('ans',p,L);
    const ok=putB('mx',p,s.id,v);putB('mr',p,s.id,null);closeDlg();if(!ok)say('這台裝置的儲存空間不足，這次的成績可能沒有存到。請先不要關閉這個分頁。');
    if(!here)return;swap(`mock-r-${p}~${s.id}`);[pg.b,pg.a]=parse(pg.h);pg.st={};pg.op={};pg.n=0;render();lockDir();scrollTo(0,0);view.focus({preventScroll:true});
  },()=>{mxBusy=0;closeDlg();toast('試題還沒載入成功，請檢查網路後再交卷。作答都還在。',5000)});
}
/* 交卷後才寫進作答紀錄，每題一場最多一筆。有限時內的答案就記那一個，限時未答才記延長後的答案：
   兩次都沒作答的不寫（沒作答不等於不熟），官方一律給分的也不寫（得分不等於會）。
   x 說明這一筆的情況（XN）：u 答對但不確定、e 延長才答對、c 限時內答對但延長後改錯、f 限時內答錯但延長後改對。
   答錯照舊進錯題本；帶 x 的答對只算還不穩。穩定答對時保留你原本標的掌握程度 */
function mxLearn(p,v){
  const K=v.k.split(','),o={};
  mxL(p).forEach((r,k)=>{
    const key=K[k],a=v.a[k],f=(v.f??v.a)[k],c=f!=='-'?f:a;if(key==='*'||c==='-')return;
    const l=get('ans',r.i),ok=mxOk(key,c),fin=mxOk(key,a),x=ok?f==='-'?'e':!fin?'c':v.u[k]==='u'?'u':'':fin?'f':'';
    o[num(r.i)]={c,k:ok,t:v.te,n:(l?.n||0)+1,...(x?{x}:{}),...(ok&&!x&&l?.k&&l.m?{m:l.m}:{})};
  });
  return o;
}

/* ── 成績與檢討 ──
   每題的結果依交卷當時的官方答案（v.k）：g 一律給分、k 答對、b 答錯、n 未作答。fr 是限時內的，ar 是最後的。
   main 是計入完整成績的那一次：延長且計分看最後的答案，其他看限時內的答案；題目上標的「你選的」和答案卡的顏色都用它 */
const mxC=new Map;
function mxView(v){
  if(mxC.has(v.id)&&mxC.get(v.id).v.te===v.te)return mxC.get(v.id);
  const K=v.k.split(','),f=v.f??v.a,rs=(c,key)=>key==='*'?'g':c==='-'?'n':mxOk(key,c)?'k':'b';
  const R=mxL(v.p).map((r,k)=>{const F=f[k],a=v.a[k],fr=rs(F,K[k]),ar=rs(a,K[k]),fin=v.ec===1;return{r,k,key:K[k],f:F,a,fr,ar,main:fin?ar:fr,c:fin?a:F,u:v.u[k]==='u',ch:a!==F}}),by=Object.fromEntries(R.map(x=>[x.r.i,x]));
  const T={bad:x=>x.fr==='b'||x.ar==='b',no:x=>x.fr==='n'||x.ar==='n',u:x=>x.u,ext:x=>x.ch};T.todo=x=>T.bad(x)||T.no(x)||T.u(x);
  const o={v,R,by,T,pk:Object.fromEntries(R.map(x=>[x.r.i,x.c==='-'?'':x.c])),te:v.te,tag:i=>mxTag(by[i]),line:i=>v.ec&&by[i].ch?mxLine(by[i],v.ec):''};mxC.set(v.id,o);return o;
}
const MR={k:['答對','check'],b:['答錯','x'],n:['未作答','minus'],g:['一律給分','check']};
const mxTag=x=>`<span class="mxr1 ${x.main}">${ic(MR[x.main][1])}${MR[x.main][0]}</span>${x.u?`<span class="mxr1 u">${ic('help')}不確定</span>`:''}`;
function mxLine(x,ec){
  const n=c=>c==='-'?'未作答':c,t=x.key==='*'?'一律給分':x.a==='-'?'延長後清除答案':x.fr==='n'?x.ar==='k'?'延長後答對':'延長後答錯':x.fr==='k'?x.ar==='k'?'延長後改選，仍答對':'延長後改錯':x.ar==='k'?'延長後改對':'延長後改選，仍答錯';
  return`<p class="mxln">${keepw(`限時內 <b>${n(x.f)}</b>`)}${ic('right')}${keepw(`最後 <b>${n(x.a)}</b>`)}<span>${t}${ec===2?'，不計分':''}</span></p>`;
}
function mxReview(p,id){
  const D=mxDone(p),no=D.findIndex(x=>x.id===id),v=D[no];if(!v)return lost('找不到這場模考的紀錄');
  const V=mxView(v),{R,T}=V,c=(k,f)=>R.filter(x=>x[k]===f).length,g=R.filter(x=>x.key==='*'),ec=v.ec||0,ans=v.n-mxCnt(v.f??v.a,'-'),df=v.s[1]-v.s[0];
  const row=(t,k,s)=>`<tr><th scope="row">${t}</th><td class="s">${s}</td><td>${c(k,'k')+c(k,'g')}</td><td>${c(k,'b')}</td><td>${c(k,'n')}</td></tr>`;
  const upd=textDone[mxSub(p)]?R.filter(x=>TXT[x.r.i]&&TXT[x.r.i].a!==x.key).map(x=>x.r.n):[];
  const f=T[pg.st.mf]?pg.st.mf:'',L=R.filter(x=>!f||T[f](x)).map(x=>x.r),F=[['','全部'],['bad','答錯'],['no','未答'],['u','不確定'],['todo','待檢討'],...(ec?[['ext','延長作答']]:[])];
  const meta=[`不確定 <b>${c('u',true)}</b> 題`,`正式作答時間 <b>${mmss(mxT1(v))}</b>`,ec&&`延長時間 <b>${mmss(mxT2(v))}</b>`,`限時內完成率 <b>${pct(ans,v.n)}</b>`,df&&`完整比正式${df>0?'多':'少'} <b>${mxPt(Math.abs(df))}</b> 分`].filter(Boolean);
  return`<div class="in dt mxv1"><header class="dh lh"><h1>${cmpTx(mxNm(p))}</h1><p class="mute">第 ${no+1} 次模考，${mxDay(v.te)} 交卷</p></header>
  <div class="qw"><table class="mxsm"><thead><tr><td></td><th scope="col">成績</th><th scope="col">答對</th><th scope="col">答錯</th><th scope="col">未答</th></tr></thead><tbody>${row(keepw('正式'),'fr',mxPt(v.s[0]))}${ec?row(keepw(ec===1?'完整作答':'延長後'),'ar',ec===1?mxPt(v.s[1]):'<small>不計分</small>'):''}</tbody></table>
  <p class="mxmt">${meta.map(t=>keepw(t)).join('<i>｜</i>')}</p>
  ${ec===1?'':`<p class="note">${ec?'延長期間不計分':'沒有延長作答'}，完整作答成績同正式成績 ${mxPt(v.s[1])} 分。</p>`}${g.length?`<p class="note">第 ${g.map(x=>x.r.n).join('、')} 題官方一律給分，算在答對。</p>`:''}${upd.length?`<p class="note w">第 ${upd.join('、')} 題的官方答案在你交卷後有更正。成績維持交卷當時的計分，題目顯示的是目前的答案。</p>`:''}
  <div class="acts mxac"><button class="btn sm" data-a="mxs" data-v="${p}">重新模考</button><a class="btn sm" href="#mock-h-${p}">歷次紀錄</a></div>
  <details class="fo mxcd" data-o="mxcd"${pg.st.fo?.mxcd===false?'':' open'}><summary>答案卡${ic('down','dn')}</summary><div class="fb"><p class="mxlg r">${[['k','答對'],['b','答錯'],['n','未答'],...(g.length?[['g','一律給分']]:[])].map(([k,t])=>`<span><i class="${k}">${ic(MR[k][1])}</i>${t}</span>`).join('')}<span><i class="u"></i>不確定</span>${ec?'<span><i class="e">延</i>延長期間作答或修改</span>':''}</p><div class="mxgd">${R.map(x=>`<button class="mxk ${x.main}${x.u?' u':''}${ec&&x.ch?' e':''}" data-a="mxj" data-v="${x.r.i}" aria-label="第 ${x.r.n} 題，${MR[x.main][0]}${x.u?'，不確定':''}${ec&&x.ch?'，延長期間作答或修改':''}">${x.r.n}${ic(MR[x.main][1])}</button>`).join('')}</div>${ec?`<p class="note">顏色依${ec===1?'完整作答':'正式作答'}的結果。</p>`:''}</div></details>
  <div class="chips mxfl" role="group" aria-label="檢討哪些題目">${F.map(([k,t])=>`<button class="chip" data-a="mxmf" data-v="${k}" aria-pressed="${k===f}">${t} ${k?R.filter(T[k]).length:R.length}</button>`).join('')}</div>${ec?'<p class="note">答錯與未答包含限時內和最後的作答，任一次符合就會列出。</p>':''}
  <div id="res">${qblock(L,{mx:V,md:1,none:'沒有符合的題目。'})}</div></div></div>`;
}
/* ── 歷次紀錄 ── */
function mxHist(p){
  const D=mxDone(p),r=mxRun(p);
  return`<div class="in dt"><header class="dh lh"><h1>${cmpTx(mxNm(p))}</h1><p class="mute">歷次模考紀錄</p></header><div class="qw">
  ${r?`<a class="contb" href="#mock-run-${p}">${ic('watch')}<span class="tx"><b>繼續模考</b><small>${mxStT(p,r)}</small></span>${ic('right')}</a>`:''}
  ${D.length?`<table class="mxhs"><thead><tr>${['作答日期','正式成績','完整成績','作答時間','操作'].map((t,k)=>`<th scope="col">${keepw(k&&k<4?t.slice(0,2)+'<i>'+t.slice(2)+'</i>':t)}</th>`).join('')}</tr></thead><tbody>${D.map((v,k)=>`<tr><th scope="row">${keepw(mxDay(v.te))} ${keepw(`第 ${k+1} 次`)}</th><td>${mxPt(v.s[0])}</td><td>${mxPt(v.s[1])}${v.ec===2?'<small>延長不計分</small>':''}</td><td>${mmss(mxT1(v)+mxT2(v))}${v.ec?'<small>含延長</small>':''}</td><td><a class="btn sm" href="#mock-r-${p}~${v.id}" aria-label="檢討第 ${k+1} 次模考">檢討</a></td></tr>`).join('')}</tbody></table>`:'<div class="empty"><p>這份試卷還沒有完成的模考。</p></div>'}
  ${r?'':`<p class="acts"><button class="btn" data-a="mxs" data-v="${p}">${D.length?'重新模考':'開始模考'}</button></p>`}</div></div>`;
}
function mockPage(){
  if(!pg.a)return mxHome();const a=mxArg();if(!a||!mxL(a.p).length)return lost('找不到這份試卷');
  return a.k==='run'?mxExam(a.p):a.k==='h'?mxHist(a.p):mxReview(a.p,a.id);
}

/* ───────── 頁面與返回 ─────────
   每一筆瀏覽紀錄都有自己的狀態 pg，用紀錄的編號 k 找（寫在 history.state），不用網址找，同一個網址開兩次不會互相蓋掉：
   b 頁面、a 參數、st 這一頁的篩選與展開、op 各題開著的面板、n 已畫的題數；
   sv 列表頁當時的篩選與展開（S 裡的那一份是全站共用的，離開後可能被別頁改掉）、cx 從哪個上層單元進來；
   y 捲動位置、sp 閱讀位置（畫面上方附近的項目與它的高度，內容長度變了也對得回來）、an 畫面上的第一題、fk 離開時的焦點、dw 頂列是否收起。
   左上角的箭頭回到實際的前一頁（goBack），麵包屑回到分類的上一層（crumbsOf），兩者不混用。
   返回時照原樣還原；六個主要頁面從導覽列再點回來時，也接著上次的位置。考試年度（S.yr）是全站共用的設定，不跟著紀錄還原。
   狀態只存在這個分頁（sessionStorage 的 vet:nav），離開頁面時才寫，不是每次捲動都寫。
   章節與單元頁離開時另外把位置存在這台裝置（vet:pos），首頁的「繼續上次學習」用它回到原處。 */
const root=document.documentElement,PAGES={home,learn,disease:()=>pg.a?diseasePage():wikiPage(),ch:chapPage,bank,list:listPage,practice,mock:mockPage,review,search:searchPage,change:changeWrap,source:sourcePage};
const MAINS=['home','learn','disease','bank','mock','review'];
let pg={k:0,h:'',b:'home',a:'',st:{},op:{},sec:'home'},PGS=new Map,trail=[],mem={},seq=0,ln=0,nx=null,ny=null,bk=0,quiet=0;
try{history.scrollRestoration='manual'}catch{}
const blank=(h,st)=>({k:++seq,h,st:st||{},op:{},n:0,y:0,sec:''});
/* 網址。科目學習：learn-<科>（章節目錄）、learn-<科>-kp 重點觀念、-cmp 比較、-stat 進階考頻分析；learn-all-kp 六科綜合、learn-cross-kp 跨科。
   正式模考：mock（選年度與科目）、mock-run-<考卷> 作答、mock-h-<考卷> 歷次紀錄、mock-r-<考卷>~<場次> 成績與檢討。
   舊網址照樣能開：top…、analysis-all 是重點觀念，stats…、analysis-<科> 是進階考頻分析，cat-… 是知識庫的篩選 */
function parse(h){
  let x=h;try{x=decodeURIComponent(x)}catch{}
  const i=x.indexOf('-'),b=i<0?x:x.slice(0,i),a=i<0?'':x.slice(i+1),L=S.learn;
  const see=(s,v)=>{const sc=s==='all'||s==='cross'?s:'';if(SN[s]&&L.sub!==s){L.sub=s;L.kch=L.cch=''}L.vw=sc?'kp':v;L.sc=sc;return['learn','']};
  if(b==='learn'){const[s,v]=a.split('-');return a?see(s,['kp','cmp','stat'].includes(v)?v:'toc'):['learn','']}
  if(b==='top')return see(a||S.top?.sc||'all','kp');
  if(b==='stats')return see(a||S.stat.sub,'stat');
  if(b==='analysis')return see(a,a==='all'?'kp':'stat');
  if(b==='cat'&&/^[ogkt]-./.test(a)){const v=a.slice(2);S.dis={...D0.dis,...a[0]==='t'?{cat:CAT.some(c=>c[0]===v)?v:'all'}:{[a[0]]:v}};return['disease','']}
  if(['disease','ch','review','list','mock'].includes(b))return[b,b==='review'?({unit:'fav',star:'fav',weak:'kp'})[a]??a:a];
  return[['bank','practice','search','change','source'].includes(b)?b:b==='cat'?'disease':'home',''];
}
const cleanH=h=>h==='home'?'':h;
// 換成現在的網址：舊網址先套用它帶的條件，再改寫網址列，重新整理時才不會又套用一次
function canon(h){
  if(pg.k>0&&h==='cat-t-'+S.dis.cat)h='disease';   // 麵包屑點到的類型就是知識庫現在的類型：回到原來的清單，不清掉篩選
  else if(!/^(learn$|(top|stats|analysis|cat)(-|$))/.test(h))return h;else{parse(h);h=h.startsWith('cat')?'disease':lnH()}
  const to=h;try{history.replaceState(history.state,'','#'+to);return to}catch{return h}
}
// 前往一頁；st 是那一頁的初始狀態
function nav(h,st){
  nx=st||null;h=cleanH(h==='learn'?lnH():h);
  if(location.hash.slice(1)===h||!h&&!location.hash){if(st&&pg.h===h){Object.assign(pg.st,st);render();lockDir();scrollTo(0,0)}else{lockDir();scrollTo({top:0,behavior:calm.matches?'auto':'smooth'})}nx=ny=null;return}
  location.hash=h||'home';onHash();
}
// 換掉目前網址的參數（例如切換科目），不增加瀏覽紀錄
function swap(h){if(location.hash.slice(1)===h)return;quiet=h;try{location.replace('#'+h)}catch{quiet=0;return}if(location.hash.slice(1)===h){pg.h=h;tagK();quiet=0}}
const tagK=()=>{try{history.replaceState({k:pg.k},'')}catch{}};
// 有些外框在頁面關閉前會先把捲動歸零，所以離開網站時（out）改用最近一次捲動的位置
let pos=[0,0];
const dup=o=>JSON.parse(JSON.stringify(o)),SVK={learn:['learn','stat'],disease:['dis'],bank:['bank']},svK=p=>!p.a&&SVK[p.b]||[];
const snap=p=>{const k=svK(p);p.sv=k.length?dup(Object.fromEntries(k.map(x=>[x,S[x]]))):null};
function unsnap(p){
  if(!p.sv)return;Object.assign(S,dup(p.sv));const b=S.bank;
  if(p.b==='bank'&&(b.y&&!EX.some(e=>e.y===+b.y)||b.exam&&!EX.some(e=>e.id===b.exam)))setY();   // 題庫選的年度不在目前的範圍內，範圍改回全部才找得到題目
  if(p.b==='learn'&&lnH()!==p.h)parse(p.h);
}
/* 閱讀位置：在畫面上方附近挑幾個認得出來的項目（題目、知識、連結、按鈕），記下它是哪一個、離畫面頂端多高。
   e：q 題號、s 選擇器、n 同樣的第幾個。nb 是前後幾題，原來那一題不見時改到最近的一題 */
const SPQ='.kn[data-k],.sc>h3,.ks>h3,a[href^="#"],[data-a],details[data-o],section[data-sec]';
function spKey(e){
  const q=e.closest('.q'),i=q?.dataset.i||'';if(e===q)return{q:i,s:'',n:0};
  const s=e.matches('.kn')?`.kn[data-k="${CSS.escape(e.dataset.k)}"]`:e.dataset.a?keyOf(e):e.matches('a')?`a[href="${CSS.escape(e.getAttribute('href'))}"]`:e.dataset.o?`[data-o="${CSS.escape(e.dataset.o)}"]`:e.dataset.sec?`[data-sec="${CSS.escape(e.dataset.sec)}"]`:e.matches('.sc>h3')?'.sc>h3':e.matches('.ks>h3')?'.ks>h3':'';
  return!s||s.length>200?null:{q:i,s,n:$$(s,q||view).indexOf(e)};
}
const spEl=c=>{const r=c.q?qEl(c.q):view;return r&&(c.s?$$(c.s,r)[c.n]:r)};
function spot(){
  const t=padTop()+6,kg=$('.kg',view),side=kg&&getComputedStyle(kg).display==='grid',a=anchor(),q=a&&a.d<innerHeight*.6?qEl(a.i):null,C=[...$$(SPQ,q||view),...q?[q]:[]].filter(e=>!e.closest(side?'#qt,.tabs,.pgt,.kga':'#qt,.tabs,.pgt')&&e.getClientRects().length).map(e=>[e,e.getBoundingClientRect().top]);
  const e=C.sort((x,y)=>Math.abs(x[1]-t)-Math.abs(y[1]-t)).slice(0,4).map(([e,d])=>{const k=spKey(e);return k&&k.n>=0?{...k,d}:null}).filter(Boolean),L=q?cur.L.map(r=>r.i):[],i=L.indexOf(a?.i);
  return e.length?{e,nb:i<0?[]:[L[i+1],L[i-1],L[i+2],L[i-2]].filter(Boolean)}:null;
}
function toSpot(s){
  const go=y=>{lockDir();scrollTo(0,Math.max(0,scrollY+y));return true};
  for(const c of s.e){const e=spEl(c);if(e?.getClientRects().length)return go(e.getBoundingClientRect().top-c.d)}
  for(const i of s.nb){const e=qEl(i);if(e)return go(e.getBoundingClientRect().top-padTop()-8)}
}
function leave(out){
  if(!(pg.k>0))return;const gone=out&&!scrollY&&pos[0]===pg.k&&pos[1]>0;pg.y=gone?pos[1]:scrollY;pg.dw=root.classList.contains('dw');snap(pg);
  if(!gone){pg.an=scrollY>120?anchor():null;pg.sp=scrollY>0?spot():null}
  const f=document.activeElement;pg.fk=f&&f!==view&&view.contains(f)&&f.matches('a,button')?spKey(f):null;
  // 搜尋框打完字馬上點結果時，字還沒存進狀態
  if(!out){clearTimeout(kt);pg.fix=null;const q=$('#sq');if(q&&pg.b==='search')pg.st.q=q.value}
  if($('#ql')&&(pg.b==='bank'&&S.bank.st||pg.b==='review'&&['wrong','fav'].includes(pg.a))){
    const w=pg.a==='wrong',bk=pg.b==='bank',h=bk?new Set(filtered(S.bank).map(r=>r.i)):null;pg.kf=bk?bankK(S.bank):'';
    pg.kq=cur.L.map(r=>r.i).filter(i=>bk?!h.has(i):w?get('ans',i)?.k!==false:!get('mk',i)?.s);
    if(!bk&&(pg.st.so||'t')==='t'&&!pg.st.sub)pg.od=cur.L.map(r=>r.i);
  }
  PGS.set(pg.k,pg);if(MAINS.includes(pg.b)&&!pg.a)mem[pg.b]=pg;
  if(M&&!noPos&&pg.a&&['ch','disease'].includes(pg.b)){const o=store.get('pos',{});o[pg.h]={st:pg.st,y:pg.y,n:pg.n,an:pg.an,sp:pg.sp,...pg.tb?{tb:tbS(pg.tb)}:{},at:Date.now()};store.set('pos',Object.fromEntries(Object.entries(o).sort((a,b)=>b[1].at-a[1].at).slice(0,12)))}keepNav();
}
const opS=o=>Object.fromEntries(Object.entries(o||{}).map(([i,o])=>{const{txt,ed,ex,...x}=o||{};return[i,x]}).filter(x=>Object.keys(x[1]).length)),tbS=t=>Object.fromEntries(Object.entries(t||{}).map(([k,v])=>[k,{...v,op:opS(v.op)}]));
function keepNav(){try{if(noPos){sessionStorage.removeItem('vet:nav');return}const o=[...PGS.values()].slice(-40);sessionStorage.setItem('vet:nav',JSON.stringify({seq,ln,trail:trail.slice(-40),k:pg.k,at:Date.now(),pgs:o.map(p=>({...p,op:opS(p.op),...p.tb?{tb:tbS(p.tb)}:{},fix:undefined}))}))}catch{}}
function onHash(){
  // 題庫還沒載完：只換網址、先不登記這一頁，載完後 start() 會再呼叫一次，照最後的網址畫出來
  if(!M){render();return}
  bkw=0;let h=cleanH(location.hash.slice(1));if(quiet){pg.h=h;quiet=0;tagK();return}
  let k=0;try{k=history.state?.k||0}catch{}if(bk){k=bk;bk=0}
  if(pg.k&&h===pg.h&&(k===pg.k||!k))return;
  const mi=mxIn();leave();h=canon(h);const old=PGS.get(k),was=pg;let back=false;
  if(old&&old.h===h){back=true;const i=trail.lastIndexOf(k);if(i>=0)trail.length=i+1;else trail=[...trail.filter(x=>x<k),k];pg=old;tagK()}
  else{
    const[b,a]=parse(h),m0=!a&&MAINS.includes(b)&&!nx&&(b!==was.b||was.a)?mem[b]:null,m=m0&&(b!=='learn'||m0.h===h)?m0:ny;
    pg=blank(h,nx);if(b==='disease'&&a)pg.cx=ctxOf(a,was);
    // 複製一份，不和舊的那一筆共用；知識庫的條件已經不同時，舊的捲動位置沒有意義，從頭開始
    if(m){const same=!(m===m0&&b==='disease'&&m.sv&&JSON.stringify(m.sv.dis)!==JSON.stringify(S.dis));if(m!==ny)pg.st=same?dup(m.st):{};if(same){pg.n=m.n||0;pg.y=m.y||0;pg.an=m.an;pg.sp=m.sp;pg.op=dup(m.op||{});if(m.tb)pg.tb=dup(m.tb);back=true}}
    const i=k?trail.lastIndexOf(k):-1;if(i>=0)trail.length=i;trail.push(pg.k);tagK();
  }
  nx=ny=null;[pg.b,pg.a]=parse(h);if(old===pg)unsnap(pg);
  pg.sec||=secOfPage(was);PGS.set(pg.k,pg);if(PGS.size>80)PGS.delete(PGS.keys().next().value);
  show(back);mxLeft(mi);
}
// 這一頁算在哪個主要功能底下：從科目學習一路點進來的單元仍算科目學習，導覽列依此顯示
function secOfPage(was){
  if(!pg.a&&MAINS.includes(pg.b))return pg.b;if(pg.b==='review'||pg.b==='mock')return pg.b;if(pg.b==='ch')return'learn';
  if(pg.b==='disease')return was?.sec==='learn'?'learn':'disease';return['search','change','source'].includes(pg.b)?'':was?.sec||'';
}
/* 對位：內容晚到（題目、解析、教材、圖片）時頁面高度會變，pg.fix 再把畫面移回同一個地方。
   高度沒變、位置卻變了，就是使用者自己捲的，從此不再搬動；滑鼠、觸控、鍵盤一有動作也會取消 */
const keepAt=(p,go)=>{let y=-1,h=0;return p.fix=()=>{if(pg!==p)return;if(y>=0&&Math.abs(scrollY-y)>2&&root.scrollHeight===h){p.fix=null;return}if(go()===false)return;y=scrollY;h=root.scrollHeight}};
const putAt=(p,{y,sp,an})=>keepAt(p,()=>{if(!(y>0&&sp&&toSpot(sp))){if(an&&qEl(an.i))hold(an);else{lockDir();scrollTo(0,y)}}});
function show(back){
  root.classList.remove('po');root.classList.toggle('dw',!!(back&&pg.dw));closePop();zoomOff();const p=pg,an=back&&p.an,sp=back&&p.sp,y=back&&p.y||0,kx=!back&&p.st.kx;
  // 題目文字或教材資料還沒載完時畫面不夠長，載完再呼叫一次 fix；使用者自己動了就不再搬動畫面
  const go=!back&&p.st.go;delete p.st.go;p.fix=null;
  if(kx)keepAt(p,()=>{const e=$(`.kn[data-k="${CSS.escape(kx)}"]`,view);if(!e)return false;lockDir();scrollTo(0,Math.max(0,e.getBoundingClientRect().top+scrollY-padTop()-12))});
  else if(go)keepAt(p,()=>!!tocAt(go));else if(y)putAt(p,{y,sp,an});
  render();lockDir();if(!p.fix)scrollTo(0,0);else{if(kx||go)scrollTo(0,0);p.fix()}
  const f=back&&p.fk&&(document.activeElement===document.body||$('#bar').contains(document.activeElement))&&spEl(p.fk);if(f)f.focus({preventScroll:true});
}
const upOf=()=>pg.b==='ch'&&node(pg.a)?(ch=>ch.length?'ch-'+ch.at(-1):'learn-'+node(pg.a).s)(chain(pg.a).slice(0,-1)):pg.b==='disease'&&pg.a?'disease':(pg.b==='review'||pg.b==='mock')&&pg.a?pg.b:pg.b==='practice'?run()?.h||'home':pg.b==='list'?'bank':pg.b==='change'?'source':'home';
// 回到實際的前一頁。上一次還沒換完頁就先不理，連按才不會多退一頁而離開網站；沒有前一頁時換成上一層，不增加瀏覽紀錄，免得兩頁來回繞
let bkw=0;
function goBack(){
  if(bkw)return;const k=trail.at(-2),p=PGS.get(k);if(k==null){const h=upOf();trail.pop();location.replace('#'+h);onHash();return}
  const at=pg.k;bkw=1;try{history.back()}catch{}
  setTimeout(()=>{bkw=0;if(pg.k===at&&p){bk=k;if(location.hash.slice(1)===(p.h||'home')){onHash()}else{location.hash=p.h||'home';onHash()}}},500);
}
/* ───────── 頁內目錄 ─────────
   照畫面上真的有的段落產生，最多兩層：大段落，以及必讀重點、完整觀念底下的小標題。不列每條知識、每題。
   段落少或頁面短就不顯示。寬螢幕放在右欄最上面；右欄其他內容捲過去之後移到右欄尾端並固定，不會蓋住相關知識與教材位置。
   看不到右欄的目錄時（手機、平板、還沒捲到尾端），分頁列上有「目錄」按鈕。跳轉不寫進瀏覽紀錄 */
let TOCL=[],tocR=0,tocC=-1;
function tocScan(){
  const kg=$('#tabc>.kg',view);if(!kg)return[];const L=[],cut=e=>e.textContent.replace(/（.*$/,'').trim();
  for(const e of $$('.kgm>[data-sec],.kga>[data-sec],.kgz>[data-sec]',kg)){
    const g=e.dataset.sec,a=!!e.closest('.kga'),h=$('h2',e),d=$('details',e);
    if(!e.matches('.ks')){if(d)L.push({t:cut($('summary',d)),g,e:d,l:1,a});continue}
    L.push({t:cut(h),g,e:h,l:1,a});
    if(['key','full'].includes(g))for(const s of $$(':scope>h3,:scope>.book>.sc>h3,:scope>details[data-o=tp]',e))L.push({t:cut($('summary',s)||s),g,e:s,l:2,a});
  }
  return L;
}
const tocOn=()=>TOCL.length>3&&TOCL.filter(x=>x.l===1).length>1&&$('#tabc').offsetHeight>innerHeight*1.4;
const tocLi=()=>`<ul class="tocl">${TOCL.map((x,i)=>`<li class="t${x.l}"><button data-a="tocgo" data-v="${i}"${i===tocNow()?' aria-current="true"':''}>${cmpTx(x.t)}</button></li>`).join('')}</ul>`;
// 目前讀到哪一段：標題已經到達頂端的最後一段；右欄的段落和主文並排時不算
function tocNow(){const t=padTop()+24,s=!!$('.kga>.tocs',view);let n=-1;TOCL.forEach((x,i)=>{if(!(s&&x.a)&&x.e.getBoundingClientRect().top<=t)n=i});return n}
function tocUI(){
  $$('.tocs,.tocz',view).forEach(e=>e.remove());TOCL=tocScan();tocC=-1;const b=$('.tocb',view);if(!b)return;const on=tocOn(),kg=$('#tabc>.kg',view);b.hidden=!on;if(!on)return;
  if(getComputedStyle(kg).display==='grid'&&innerHeight>=560){
    let a=$('.kga',kg);if(!a){a=document.createElement('aside');a.className='kga';kg.append(a)}
    a.insertAdjacentHTML('afterbegin',`<div class="tocs"><nav class="pgt" aria-label="本頁目錄"><h2>本頁目錄</h2>${tocLi()}</nav></div>`);a.insertAdjacentHTML('beforeend','<div class="tocz"></div>');
  }
  tocTick();
}
const tocQ=()=>{if(!tocR)tocR=requestAnimationFrame(()=>{tocR=0;tocTick()})};
function tocTick(){
  const c=$('#tabc',view);root.classList.toggle('tp',!!c&&c.getBoundingClientRect().top<(phone.matches?46:0));
  const b=$('.tocb',view);if(!b||b.hidden&&!$('.pgt',view))return;const n=$('.pgt',view),top=padTop();
  if(n){
    const p=$('.tocs',view),z=$('.tocz',view),r=z.previousElementSibling,past=r===p||r.getBoundingClientRect().bottom<top+8,at=n.parentElement===z;
    if(past!==at){const f=n.contains(document.activeElement)&&document.activeElement,y=$('.tocl',n).scrollTop;if(past)p.style.minHeight=r===p?'':p.offsetHeight+'px';(past?z:p).append(n);if(!past)p.style.minHeight='';$('.tocl',n).scrollTop=y;f&&f.focus({preventScroll:true})}
    const v=n.getBoundingClientRect();b.hidden=v.bottom>top+40&&v.top<innerHeight;
  }
  const i=tocNow();if(i===tocC&&n)return;tocC=i;
  if(n){const L=$$('.tocl button',n);L.forEach((x,k)=>k===i?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));const e=L[i],u=$('.tocl',n);if(e&&(e.offsetTop<u.scrollTop||e.offsetTop+e.offsetHeight>u.scrollTop+u.clientHeight))u.scrollTop=e.offsetTop-u.clientHeight/2}
}
// 捲到某一段：g 是段落代碼或標題；收合的段落先展開。資料晚到、高度改變時，pg.fix 會再對一次，使用者自己捲動後就不再搬動
function tocAt(h,g){
  const x=TOCL.find(x=>x.t===h&&(!g||x.g===g))||(h[0]==='#'?TOCL.find(x=>x.g===h.slice(1)):null);if(!x)return false;
  for(let d=x.e.closest('details');d&&view.contains(d);d=d.parentElement.closest('details'))if(!d.open){d.open=true;const k=d.dataset.o,b=$('.fb',d);if(k){(pg.st.fo??={})[k]=true;if(LZ[k]&&b&&!b.innerHTML.trim())b.innerHTML=LZ[k]()}}
  lockDir();scrollTo(0,Math.max(0,x.e.getBoundingClientRect().top+scrollY-padTop()-10));tocTick();return x;
}
function tocTo(h,g){const x=tocAt(h,g);if(!x)return;keepAt(pg,()=>!!tocAt(h,g))();const f=x.e.matches('details')?$('summary',x.e):x.e;if(!f.matches('summary'))f.tabIndex=-1;f.focus({preventScroll:true})}

/* ── 麵包屑：分類的上一層，不含目前這一頁 ──
   單元的上層只用資料裡的 up，不拿「相關知識」或比較表來湊。有好幾個上層時，沿用進來的那一個（cx），直接開網址就用資料裡的第一個。
   類型依最上層的單元決定，路徑上每一層才真的包含下一層 */
const upsOf=u=>[...new Set((DIS[u]?.up||[]).map(to))].filter(x=>DIS[x]&&x!==u);
function ctxOf(id,was){const U=upsOf(id),w=was?.b==='disease'?[was.a,was.cx]:was?.b==='ch'&&node(was.a)?[twins().T2U[was.a]]:[];return w.find(x=>U.includes(x))||''}
function unitUp(id,cx){const A=[];for(let u=id;;){const U=upsOf(u),n=u===id&&U.includes(cx)?cx:U[0];if(!n||n===id||A.includes(n))return A;A.unshift(n);u=n}}
function crumbsOf(){
  const{b,a}=pg;
  if(b==='ch'&&node(a)){const s=node(a).s;return[['learn','科目學習'],['learn-'+s,SN[s][1]],...chain(a).slice(0,-1).map(k=>['ch-'+k,node(k).name])]}
  if(b==='disease'&&DIS[a]){const U=unitUp(a,pg.cx),c=catOf(DIS[U[0]||a]);return[['cat-t-all','知識庫'],['cat-t-'+c[0],c[1]],...U.map(u=>['disease-'+u,uname(u)])]}
  if(b==='list')return pg.st.cr?[['learn','科目學習'],['learn-'+pg.st.cr,SN[pg.st.cr][1]]]:[['bank','題庫練習']];
  if(b==='review'&&a)return[['review','我的複習']];
  if(b==='mock'&&a&&mxArg()?.k!=='run')return[['mock','正式模考'],...mxArg()?.k==='r'?[['mock-h-'+mxArg().p,'歷次紀錄']]:[]];
  return b==='change'?[['source','資料來源']]:[];
}
const crumbHTML=C=>`<nav class="crumb" aria-label="麵包屑導覽"><ol><li class="cm" hidden><button data-a="crm" aria-haspopup="dialog" aria-expanded="false" aria-label="顯示上層頁面">…</button></li>${C.map(([h,t],i)=>`<li data-c>${i?ic('right'):''}<a href="#${h}">${E(t)}</a></li>`).join('')}</ol></nav>`;
// 一行放不下時，從最上層開始收進「…」，離目前頁面最近的一層一定留著；還是太長才在尾端截斷
function fitCr(){
  const n=$('#bar .crumb');if(!n)return;const o=n.firstChild,m=o.firstChild,L=$$('[data-c]',o);m.hidden=true;for(const l of L)l.hidden=false;n.classList.add('ms');
  for(let i=0;i<L.length-1&&o.scrollWidth>o.clientWidth+1;i++){L[i].hidden=true;m.hidden=false}n.classList.remove('ms');
}
if('ResizeObserver'in window)new ResizeObserver(fitCr).observe($('#bar'));else addEventListener('resize',fitCr);document.fonts?.ready.then(fitCr);
// 頁面的名稱：返回按鈕與手機頂列用。舊的練習紀錄可能存著舊網址，一起對到現在的名稱
function pname(h,p){
  if(h==null)return'';const i=h.indexOf('-'),b=i<0?h:h.slice(0,i),a=i<0?'':h.slice(i+1);
  if(b==='disease'&&a)return DIS[a]?uname(a):'知識庫';if(b==='ch')return node(a)?tName(a):'科目學習';if(b==='list')return p?.t||'題目清單';if(b==='mock'&&a)return{run:'模考作答',h:'歷次模考紀錄',r:'模考檢討'}[a.split('-')[0]]||'正式模考';if(b==='review'&&a)return RVX.find(x=>x[0]===a)?.[1]||'我的複習';
  return{'':'首頁',home:'首頁',practice:'練習',search:'搜尋',change:'校正對照',source:'資料來源',top:'科目學習',stats:'科目學習',analysis:'科目學習',cat:'知識庫'}[b]??NAV.find(x=>x[0]===b)?.[1]??'首頁';
}

/* ───────── 外框：側邊欄、頂列、底部導覽、左側清單 ───────── */
let barH='';
function chrome(){
  $$('[data-n]').forEach(a=>a.dataset.n===pg.sec?a.setAttribute('aria-current',pg.b===pg.sec&&!pg.a?'page':'true'):a.removeAttribute('aria-current'));
  pg.t=pg.b==='list'&&pg.st.f?listTitle(pg.st.f):pname(pg.h);
  const p=PGS.get(trail.at(-2)),main=!pg.a&&MAINS.includes(pg.b),to=p?p.t||pname(p.h,p):pname(upOf()),kp=paneKind(),C=main?[]:crumbsOf(),bk=trail.length>1||!C.length;
  // 有麵包屑時返回只留箭頭；沒有前一頁可以回時，箭頭和麵包屑的作用相同，就不放
  const h=`${main?`<b class="tt0">${pg.b==='home'?'獸醫國考考點庫':E(pname(pg.h))}</b>`:bk?`<button class="back${C.length?' a1':''}" data-a="back"${C.length?` aria-label="返回${E(to)}" title="返回${E(to)}"`:''}>${ic('back')}${C.length?'':`<span>${E(to)}</span>`}</button>`:''}${C.length?crumbHTML(C):'<span class="gap"></span>'}${kp?`<button class="cbtn pbt" data-a="pane" aria-controls="pane">${ic('pane')}<span>${kp==='toc'?'目錄':'清單'}</span></button>`:''}${pg.b==='search'||pg.b==='home'?'':`<a class="ib ph1" href="#search" aria-label="搜尋">${ic('search')}</a>`}<button class="ib ph1" data-a="more" aria-label="更多" aria-haspopup="dialog">${ic('dots')}</button>`;
  if(h!==barH){$('#bar').innerHTML=barH=h;fitCr()}
  root.dataset.b=pg.b+(pg.a?'1':'');root.classList.toggle('exam',!!mxIn());root.classList.toggle('nobar',main);
  drawPane(kp);
}
/* 左側清單：章節頁是這一科的目錄，單元頁是知識庫目前的清單。預設收合，開或關會記住（S.pn）；
   打開時全站導覽縮成圖示，不讓兩個大側欄同時佔位置 */
const paneKind=()=>pg.b==='ch'&&node(pg.a)?'toc':pg.b==='disease'&&pg.a&&DIS[pg.a]?'wiki':'';
let paneK='';const paneKey=(k,s='')=>[k,ver,S.yr||'',k==='toc'?s+S.learn.so+JSON.stringify(S.learn.op):JSON.stringify(S.dis)].join('|');
function drawPane(k,force){
  const e=$('#pane');root.classList.toggle('hasp',!!k);root.classList.toggle('nop',!S.pn);root.classList.toggle('rail',!!store.get('rail',0)||!!k&&!!S.pn);
  if(!k){e.innerHTML='';paneK='';return}
  const s=k==='toc'?node(pg.a).s:'';if(k==='toc'){if(S.learn.sub!==s){S.learn.sub=s;S.learn.kch=S.learn.cch=''}for(const x of chain(pg.a).slice(0,-1))S.learn.op[x]=1}
  const key=paneKey(k,s);
  if(key!==paneK||force){
    paneK=key;const y=$('.pl',e)?.scrollTop||0;
    e.innerHTML=`<div class="ph2"><a href="#${k==='toc'?'learn-'+s:'disease'}">${ic('back')}<b>${k==='toc'?SN[s][1]+'目錄':'知識庫'}</b></a>${ib('pane0','x','收合清單')}</div>${k==='wiki'?`<label class="sbox sm3">${ic('search')}<input type="search" id="pq" value="${E(S.dis.q)}" placeholder="篩選名稱" aria-label="篩選清單" autocomplete="off" spellcheck="false"></label>`:''}<div class="pl">${k==='toc'?tocHTML(s,1):paneRows()}</div>`;
    $('.pl',e).scrollTop=y;
  }
  $$('[aria-current]',e).forEach(a=>a.removeAttribute('aria-current'));const c=$(`.pl a[href="#${CSS.escape(pg.b+'-'+pg.a)}"]`,e);
  if(c){c.setAttribute('aria-current','page');const l=$('.pl',e),r=c.getBoundingClientRect(),q=l.getBoundingClientRect();if(q.height&&(r.top<q.top+30||r.bottom>q.bottom-30))l.scrollTop+=r.top-q.top-q.height*.35}
}
const paneRows=()=>{const L=wikiList();return`<ul class="pr1">${L.slice(0,200).map(d=>`<li><a href="#disease-${d.id}" data-tab="k"${d.id===pg.a?' aria-current="page"':''}><span class="nm">${cmpTx(uname(d.id))}</span><span class="n">${wn(d)}</span></a></li>`).join('')}</ul>${L.length>200?'<p class="note">只列前 200 個，用上面的欄位縮小範圍。</p>':''}`};
function foot(){$('#foot').innerHTML='<p>試題與答案取自考選部考畢試題查詢平臺。題數是歷年統計，不代表下次一定會考。<a href="#source">資料來源</a></p>'}

// 重畫前記下焦點在哪個控制項，畫完還原，鍵盤操作才不會跳回開頭
const keyOf=a=>{if(a.id)return'#'+CSS.escape(a.id);const d=a.dataset;for(const k of['f','p','l','d','st','s','y'])if(k in d&&a.matches('select'))return`select[data-${k}="${CSS.escape(d[k])}"]`;return d.a?`[data-a="${d.a}"]`+['v','k','t','e','s0'].filter(k=>k in d).map(k=>`[data-${k}="${CSS.escape(d[k])}"]`).join(''):''};
const focusKey=()=>{const a=document.activeElement;return a&&view.contains(a)?keyOf(a):''},refocus=k=>{if(k)$(k,view)?.focus({preventScroll:true})};
// 開著面板時整頁重畫，原本的按鈕換了一個；重新對上，面板的位置和關閉後的焦點才不會跑掉
function rePop(){if(!popA||popA.isConnected)return;const k=keyOf(popA),e=k&&($(k,view)||$(k));if(e){popA=e;e.setAttribute('aria-expanded','true')}}
function render(keep){
  if(!M){view.innerHTML=wait('題庫載入中　<span id="bytes"></span>');return}
  const y=scrollY,k=keep?focusKey():'';cur={L:[],n:0,o:{}};io?.disconnect();view.innerHTML=PAGES[pg.b]();if(pg.b==='change')stackT();else fitT();chrome();watch();tocUI();$('#tip').hidden=true;
  if(keep){refocus(k);lockDir();scrollTo(0,y);pg.fix?.()}rePop();saveUI();
}
const busyEdit=()=>{const a=document.activeElement;return!!(a&&a.matches('input,textarea,select')&&(view.contains(a)||$('#pane').contains(a))||$('.ed',view))};
// 雲端的筆記比畫面上的新、而且還沒動手改，就換成新的
function noteSync(){const t=$('#pop [data-un]');if(!t||t.value!==t.defaultValue)return;const v=um(t.dataset.un)?.t||'';if(v!==t.value)t.value=t.defaultValue=v}
let sr=0;function softRefresh(){if(!M)return;clearTimeout(sr);sr=setTimeout(()=>{if(mxIn()){mxSync();return}noteSync();if(busyEdit()||!$('#pop').hidden&&popK!=='note')return;if($('.q',view))refreshCards();else if(pg.b!=='change'&&pg.b!=='source'&&pg.b!=='search')render(true)},80)}

/* 練習設定：從哪些題目、做幾題、什麼順序。選擇會記住，下次直接按開始 */
const PSET={all:L=>L,todo:L=>L.filter(r=>!get('ans',r.i)),bad:L=>L.filter(r=>get('ans',r.i)&&!get('ans',r.i).k)},PSN=[['all','全部'],['todo','沒做過'],['bad','上次答錯']];
function pracSet(){
  const L=pageL(),p=S.pr,c=Object.fromEntries(PSN.map(([k])=>[k,PSET[k](L).length])),k=c[p.set]?p.set:'all',mx=Math.min(400,c[k]);return{L,c,k,mx,n:p.n&&p.n<mx?p.n:mx};
}
function pracPop(){
  const{c,k,mx,n}=pracSet(),q=[5,10,20].filter(x=>x<mx);
  return`<div class="set"><span>題目</span>${seg('prs','題目',PSN.filter(([x])=>x==='all'||c[x]).map(([x,t])=>[x,`${t} ${nf(c[x])}`]),k,'w')}</div>
  <div class="set"><span>題數</span>${seg('prn','題數',[...q.map(x=>[x,x+' 題']),[0,c[k]>400?'400 題':`全部 ${mx}`]],n===mx?0:q.includes(n)?n:-1,'w')}${mx>5?`<label class="pnn">自訂題數<input type="number" id="prn" inputmode="numeric" min="1" max="${mx}" value="${n===mx||q.includes(n)?'':n}" placeholder="1–${mx}"></label>`:''}</div>
  <div class="set"><span>順序</span>${seg('pro','順序',[['r','隨機'],['s','照清單順序']],S.pr.ord,'w')}</div>${c[k]>400?'<p class="note">一次最多 400 題。</p>':''}
  <button class="btn key wide" data-a="go" id="prgo">開始練習 ${n} 題</button>`;
}
// 目前頁面可以練習的題目：在「知識重點」時是整頁的題目，在「歷屆考題」時照上面的篩選
const pageL=()=>{
  const t=pg.st,q=t.tab==='q';
  if(pg.b==='disease'&&pg.a){const{by}=subF(pg.a,t.own&&DIS[pg.a].kid);return q?order(disL(DIS[pg.a],by),{sort:t.so||'new',seed:t.seed}):[...by.P]}
  if(pg.b==='ch')return filtered(q||!kName(pg.a,filtered({...F0,topic:pg.a}))?chF(pg.a):{...F0,topic:pg.a});
  return pg.b==='review'&&pg.a==='kp'?todoQ():cur.L;
};
const pageT=()=>pg.b==='bank'?'題庫練習':pg.b==='review'?RVX.find(x=>x[0]===pg.a)?.[1]??'練習':pg.t;

/* ───────── 操作 ───────── */
const openList=(f,t,x)=>nav('list-'+(++ln),{f:{...F0,...f},t,...x});
const setSort=v=>{const f=curF(),seed=Date.now()%1e6;if(pg.b==='bank'||pg.b==='list'){f.sort=v;if(v==='rand')f.seed=seed}else{pg.st.so=v;if(v==='rand')pg.st.seed=seed}relist()};
// 條件改變：從清單開頭重新畫。still：畫面停在原處，篩選列不會因為清單換掉而移動（Safari 會把捲動位置拉回頂端）
function relist(still){const y=scrollY;pg.n=0;pg.op={};pg.an=null;if($('#res')){const k=focusKey();redoRes();const n=$('.fbt');if(n&&pg.b==='bank')n.innerHTML=sheetBtn('bank','進階篩選',advN(S.bank));refocus(k);rePop();const c=$('#pop .fnum');if(c)c.textContent=nf(cur.L.length);if(still&&scrollY!==y){lockDir();scrollTo(0,y)}saveUI()}else render(true)}
function syncF(){
  const z=$('.fst',view),c=chOf(S.bank.topic);if(z&&z.dataset.c!==c){z.dataset.c=c;z.innerHTML=subSel(S.bank)}   // 換了一章，子單元跟著換
  for(const e of $$('[data-f]')){const k=e.dataset.f,v=bankV(k);if(e.value!==String(v))e.value=v;selS(e);e.closest('.fs')?.classList.toggle('on',bankOn(k))}
}
const bad=(e,t)=>{e.setCustomValidity(t);e.reportValidity();e.setCustomValidity('')};
const FLT={dis:['進階篩選',wikiFlt],bank:['進階篩選',()=>bankFlt(S.bank)+bankAct()],lv:['要列出哪些題目',()=>lvPop()]};
const reFlt=k=>{if(popK==='f'+k)popBody(FLT[k][1]())};
// 版面寬度改變時，畫面最上方的那一段留在原位
const keepTop=f=>{const t=padTop()+4,e=scrollY>0&&$$('h2,h3,p,li,tr,.q',view).find(x=>x.getBoundingClientRect().bottom>t),y=e&&e.getBoundingClientRect().top;f();if(e){lockDir();scrollBy(0,e.getBoundingClientRect().top-y)}};
const tabKeep=c=>{(pg.tb??={})[c]={y:scrollY,an:scrollY>120?anchor():null,sp:scrollY>0?spot():null,n:pg.n,op:pg.op,dw:root.classList.contains('dw')}};
const tabTop=()=>$('#tabc').getBoundingClientRect().top+scrollY-$('.tabs').offsetHeight-(phone.matches?52:0);
const act={
  back:goBack,
  crm(v,b){openPop(b,'crm','上層頁面',$$('#bar [data-c][hidden] a').map(a=>`<a class="mi" href="${a.getAttribute('href')}">${a.innerHTML}</a>`).join(''),'mn')},
  more(v,b){openPop(b,'more','更多',`<button class="mi" data-a="yrs">${ic('cal')}<span>考試年度<small>${yl()}</small></span></button><button class="mi" data-a="aa">${ic('aa')}<span>閱讀設定<small>字級、間距、只看題幹</small></span></button><button class="mi" data-a="theme">${thmI()}<span>${thmT()}<small>目前是${dark?'深色':'淺色'}</small></span></button><button class="mi" data-a="acct">${ic('user')}<span>${me?'我的帳號':'登入'}<small>${me?E(me.mail):'換裝置也能接著用'}</small></span></button><a class="mi" href="#source">${ic('info')}<span>資料來源<small>出處、校正對照與資料管理</small></span></a>`,'mn')},
  acct,login,logout,
  shut(){closePop(1)},shade(){closePop();root.classList.remove('po')},
  yrs(v,b){const a=b.closest('#pop')?popA:b;if(b.closest('#pop'))closePop();openPop(a,'yr','考試年度',yrPop())},
  yr(v){const hi=Y.at(-1);yrB();v==='all'?setY():setY(hi-v+1,hi);pg.n=0;render(true);if(popK==='yr')popBody(yrPop())},
  theme(v,b){dark=!dark;store.set('dark',+dark);if(b.closest('#pop'))closePop();look()},
  aa(v,b){const a=b.closest('#pop')?popA:b;if(b.closest('#pop'))closePop();openPop(a,'aa','閱讀設定',aaPop())},
  fs(v){const k=still();S.fs=+v;look();k();saveUI();popBody(aaPop())},dn(v){const k=still();S.dn=+v;look();k();saveUI();popBody(aaPop())},
  flt(v,b){openPop(b,'f'+v,FLT[v][0],FLT[v][1](),'fp')},
  // 全站導覽和左側清單不同時展開：清單開著時按展開，就換成導覽
  fold(){keepTop(()=>{const v=root.classList.contains('rail')?0:1;store.set('rail',v);if(!v&&paneKind())S.pn=0;saveUI();drawPane(paneKind())})},
  pane(){if(innerWidth>=960)keepTop(()=>{S.pn=1;saveUI();drawPane(paneKind(),1)});else root.classList.add('po')},pane0(){if(innerWidth>=960)keepTop(()=>{S.pn=0;saveUI();drawPane(paneKind())});else root.classList.remove('po')},
  /* 科目學習 */
  subt(v){const L=S.learn;if(v===L.sub&&!L.sc)return;Object.assign(L,{sub:v,sc:'',kch:'',cch:''});pg.st={};pg.n=0;swap(lnH());render(true)},
  lvw(v){const L=S.learn;if(v===L.vw)return;L.vw=v;if(v!=='kp')L.sc='';pg.st={};pg.n=0;swap(lnH());render(true)},
  /* 展開或收合一章：只加上或拿掉這一列底下的內容，其他列和按鈕都不重畫，捲動位置與焦點就不會動。
     不要改回整份目錄一起換：#view 有容器查詢，Safari 換掉整份內容時會先把頁面當成空的排一次版，捲動位置會被拉回頂端 */
  opc(v,b){
    const L=S.learn,li=b.closest('.br'),pl=b.closest('#pane .pl'),y=b.getBoundingClientRect().top,on=L.op[v]=L.op[v]?0:1;lockDir();
    if(on){const t=document.createElement('template');t.innerHTML=pl?tocHTML(L.sub,1):tocView(L.sub);const c=t.content.querySelector(`[data-a="opc"][data-v="${CSS.escape(v)}"]`)?.closest('.br').querySelector(':scope>.co');if(c)li.append(c)}else li.querySelector(':scope>.co')?.remove();
    li.classList.toggle('o',!!on);b.setAttribute('aria-expanded',!!on);
    if(pl)paneK=paneKey('toc',L.sub);else{const e=$('[data-a="openall"]',view);if(e)e.textContent=chapsOf(L.sub).some(c=>L.op[c.id])?'全部收合':'全部展開'}
    const d=b.getBoundingClientRect().top-y;if(Math.abs(d)>1){if(pl)pl.scrollTop+=d;else scrollBy(0,d)}saveUI();
  },
  openall(){const L=chapsOf(S.learn.sub),on=L.some(c=>S.learn.op[c.id]);for(const c of L){S.learn.op[c.id]=on?0:1;if(on)for(const t of c.topics)if(t.g)S.learn.op[t.g]=0}render(true)},
  sv(v){S.stat.vw=v;pg.st={};render(true)},slv(v){S.stat.lv=v;pg.st={};render(true)},sraw(v){S.stat.raw=+v;render(true)},hx(v){pg.st.hx=pg.st.hx===v?'':v;render(true)},
  hc(v,b){const e=b.dataset.e;openList({sub:S.stat.sub,topic:v,...e[0]==='y'?{y:e.slice(1)}:{exam:e}})},
  copy(){const t=rawTSV();navigator.clipboard?.writeText(t).then(()=>toast('已複製，可以貼到試算表'),()=>toast('瀏覽器不允許複製'))},
  /* 知識庫 */
  cat(v){const s=S.dis,B=DL.filter(d=>!MG[d.id]&&inCat(d,v));s.cat=v;if(!B.some(d=>d.g===s.g))s.g='';if(!B.some(d=>dorg(d).has(s.o)))s.o='';if(!B.some(d=>d.k===s.k))s.k='';pg.st.n=0;render(true)},
  disrm(v){S.dis[v]=D0.dis[v];pg.st.n=0;render(true);reFlt('dis')},disclr(){for(const k in WF)S.dis[k]=D0.dis[k];pg.st.n=0;render(true);reFlt('dis')},
  /* 內容頁 */
  st(v,b){pg.st[b.dataset.k]=/^\d+$/.test(v)?+v:v;render(true)},
  // 兩個分頁各自記住讀到哪裡（pg.tb）：位置、已畫的題數、各題展開的面板。切回來照原樣還原
  tab(v){
    const c=$('.tabs [aria-selected=true]')?.dataset.v;if(!c||v===c)return;const past=scrollY>tabTop()+2;tabKeep(c);const o=pg.tb[v];
    pg.st.tab=v;pg.n=o?.n||0;pg.op=o?.op||{};render(true);
    if(o){root.classList.toggle('dw',!!o.dw);putAt(pg,o)()}else if(past){lockDir();scrollTo(0,Math.max(0,tabTop()))}
    tocTick();$('.tabs [aria-selected=true]')?.focus({preventScroll:true});
  },
  toc(v,b){openPop(b,'toc','目錄',tocLi(),'mn tc');const p=$('#pop');if(p.hidden||popK!=='toc')return;p.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
    // 手機上按「返回」先關目錄，不離開這一頁；關掉時這一筆暫時的紀錄也一起收掉
    if(phone.matches)try{history.pushState({k:pg.k,toc:1},'')}catch{}},
  tocgo(v){const x=TOCL[+v];if(!x)return;const h=x.t,g=x.g;closePop();tocTo(h,g)},
  rx(v,b){(pg.st.x??={})[v]=b.getAttribute('aria-expanded')!=='true';render(true)},
  /* 在原地展開或收合一條知識底下的題目。一次只開一條；被點的那一列留在原來的高度，收合時回到那一列 */
  kx(v,b){
    if(b.matches('.kn1')&&getSelection()?.toString())return;
    const li=b.closest('.kn'),k=li.dataset.k,on=pg.st.kx===k,y=li.getBoundingClientRect().top;pg.st.kx=on?'':k;pg.st.ia=0;pg.n=0;pg.op={};render(true);
    const e=$(`.kn[data-k="${CSS.escape(k)}"]`,view);if(!e)return;lockDir();scrollBy(0,e.getBoundingClientRect().top-Math.max(y,padTop()+8));e.querySelector('.kq')?.focus({preventScroll:true});
  },
  ia(v,b){act.ans(v,b)},
  note(v,b){openPop(b,'note','我的筆記',notePop(v),'np')},
  own(v){pg.st.own=+v?'1':'';pg.n=0;pg.tb=null;render(true)},lv(v){const o=pg.st.lv||'P',n=o.includes(v)?o.replace(v,''):o+v;pg.st.lv=n||'P';pg.n=0;render(true);reFlt('lv')},wide(){pg.st.w=pg.st.w?'':'1';pg.n=0;render(true)},
  // 出題方向：從考頻分析點進來時換到「歷屆考題」，標籤上的 × 只移除條件
  facet(v,b){const k=b.dataset.k,s=pg.st;if(k){tabKeep('k');delete pg.tb.q;Object.assign(s,{fc:k,sub:b.dataset.s0||s.sub||'',t:'',u:'',w:'',tab:'q',lv:'P'})}else s.fc='';pg.n=0;pg.op={};render(true);if(k){const t=tabTop();lockDir();scrollTo(0,Math.max(0,t))}},
  ustar(v,b){const on=!um(v)?.s;setUm(v,{s:on?1:0});b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'取消收藏':'收藏');toast(on?'已收藏':'已取消收藏')},
  flag(v){setUm(pg.a,{f:+v});render(true);if(popK==='note')popBody(notePop(pg.a))},
  /* 清單 */
  bq(v,b){openList(JSON.parse(b.dataset.q))},yq(v,b){openList({...JSON.parse(b.dataset.q),y:v})},sim(v){closePop();openList({sim:UK[v]||!RK[v]?v:uKeys(v)[0]})},ids(v){sqAdd();openList({ids:v})},set(v){openList({set:v})},
  kgo(v,b){sqAdd();openList(b.dataset.ids?{ids:b.dataset.ids}:{sim:v})},kwall(v,b){sqAdd();openList({kw:v,ay:b.dataset.e||''})},idl(v,b){openList({ids:v},b.dataset.t,b.dataset.kk?{kk:b.dataset.kk}:undefined)},
  clr(v,b){const k=b.dataset.k,f=curF();f[k]='';if(k==='dis')f.lv=f.own='';if(k==='topic')f.wide='';syncF();relist(1)},reset(){S.bank={...F0,sort:S.bank.sort};setY();pg.n=0;render(true);reFlt('bank')},clrw(){const f=curF();f.wide=f.wide==='1'?'':'1';relist(1)},
  advclr(){for(const k of ADV)S.bank[k]='';relist(1);reFlt('bank')},
  mq(){moreQ()},retry(){kbBad={};render(true)},
  /* 題目 */
  mode(v){v||=S.mode==='stem'?'fast':'stem';if(v===S.mode)return;S.mode=v;pg.allx=0;for(const i in pg.op)delete pg.op[i].x;modeUI();$$('#ql .q.x').forEach(q=>q.classList.remove('x'));saveUI();if(popK==='aa')popBody(aaPop())},
  // 整份清單的答案。單題自己按過的狀態一起歸零；隱藏時這次作答過的也收起來，會透露答案的面板一併收合
  ans(v,b){if(pg.run||!$('#ql .q'))return;const on=!ansOn(),a=anchor(),near=$('#ql')?.getBoundingClientRect().top<innerHeight*.5,f=!!b;pg.st[cur.o.inl?'ia':'sa']=on?1:0;
    for(const i in pg.op){const o=pg.op[i];delete o.sa;if(!on)shut(o)}if(!on)for(const i in live)op(i).sa=0;
    for(const q of $$('#ql .q'))syncQ(q.dataset.i);const s=cur.o.inl?'.kn.o .an':'#qt .an',e=$(s,view);if(e){e.outerHTML=allBtn(cur.o.inl?'ia':'ans',on);if(f)$(s,view).focus({preventScroll:true})}if(near)hold(a);gaze()},
  // 單題的答案：只影響這一題，不必先作答。隱藏時解析一起收合，作答紀錄不動
  ans1(v,b,i){const o=op(i),on=!shown(i);if(on)peek(i);o.sa=on?1:0;if(!on)shut(o);stay(i,'.qh [data-a=ans1]',()=>syncQ(i));spoil(i)},
  // 教材解析：打開時一起顯示答案；收合只收解析。從解析最下方收合時回到這一題的開頭
  kb(v,b,i){const o=op(i),on=!o.kb;if(on){peek(i);o.sa=1;o.x=1}o.kb=on?1:0;stay(i,'.qh [data-a=kb]',()=>redraw(i));spoil(i);if(!on&&v==='end')toHead(i)},
  xq(v,b,i){const q=b.closest('.q'),o=op(i);o.x=o.x?0:1;q.classList.toggle('x',!!o.x);q.querySelector('.xp').setAttribute('aria-expanded',!!o.x)},
  allx(){const a=anchor();pg.allx=pg.allx?0:1;for(const r of cur.L)op(r.i).x=pg.allx;$$('#ql .q').forEach(q=>{q.classList.toggle('x',!!pg.allx);q.querySelector('.xp').setAttribute('aria-expanded',!!pg.allx)});$('#qt').outerHTML=qtool();hold(a)},
  pick(v,b,i){
    if(mxIs(i)){toast('這場模考已經交卷，答案不能再改');return}
    if(live[i]){if(!shown(i))toast('這題作答過了，要再做一次請按「重作」');return}
    if(shown(i)){peek(i);toast(SEENT);return}
    delete op(i).sa;delete op(i).re;live[i]=v;keepAtt();
    // 先看過答案：給對錯，但不寫作答紀錄、不算進練習成績
    if(seen[i]){redraw(i);if(pg.run){markRun(i,'v','v',S.one?{}:{i:run().ids.indexOf(i)});runUI()}qEl(i)?.querySelector('.o.me')?.focus({preventScroll:true});return}
    const k=isOk(TXT[i],v),l=get('ans',i);put('ans',i,{c:v,k,t:Date.now(),n:(l?.n||0)+1});
    if(pg.run){const r=run(),n=r.ids.indexOf(i);if(n>=0)saveRun({a:r.a.slice(0,n)+v+r.a.slice(n+1),i:S.one?r.i:n})}
    redraw(i);tally();if(cur.o.inl)knMark();if(pg.run)runUI();spoil(i);
    document.getElementById('q-'+i)?.querySelector('.o.me')?.focus({preventScroll:true});
  },
  // 重作：清掉這次選的選項、看過答案的狀態與所有會透露答案的畫面，回到題幹。以前的作答紀錄不動，重新作答後才更新
  redo(v,b,i){
    closePop();i=i||b.dataset.i;if(mxIs(i))return;delete live[i];delete seen[i];keepAtt();const n=op(i).note;pg.op[i]={x:1,sa:0,re:1,note:n};
    if(pg.run){markRun(i,'a','-');markRun(i,'v','-');runUI()}redraw(i);tally();if(cur.o.inl)knMark();toHead(i);qEl(i)?.querySelector('.o')?.focus({preventScroll:true});
  },
  star(v,b,i){const m=get('mk',i)||{};const on=!m.s;put('mk',i,{...m,s:on,at:Date.now()});const e=qEl(i),x=e?.querySelector('.star');if(!x)return;x.setAttribute('aria-pressed',on);x.setAttribute('aria-label',on?'取消收藏這一題':'收藏這一題');x.title=on?'取消收藏':'收藏';e.dataset.g=sg(i)},
  qmenu(v,b,i){openPop(b,'q'+i,`${exName(BY[i].e)}${SN[BY[i].s][1]}第 ${BY[i].n} 題`,qMenu(i),'mn')},
  pan(v,b,i){const fromPop=b.closest('#pop');i=i||b.dataset.i;if(fromPop)closePop();const o=op(i);if(v==='kb')return act.kb('',b,i);o[v]=v==='op'||v==='ed'?!o[v]:fromPop?1:!o[v];if(v==='tg'||v==='note'||v==='ex')o.x=1;if(v==='ex'&&o.ex){peek(i);o.sa=1}
    if(fromPop)redraw(i);else stay(i,`[data-a="${b.dataset.a}"][data-v="${v}"]`,()=>redraw(i));if(o[v]&&v==='ex')explain(i);const e=document.getElementById('q-'+i);if(v==='note'&&o.note)e?.querySelector('textarea')?.focus({preventScroll:true});if(fromPop){const p=e?.querySelector('.pn:last-of-type')?.getBoundingClientRect();if(p&&p.bottom>innerHeight-60){lockDir();scrollBy({top:Math.min(p.bottom-innerHeight+80,e.getBoundingClientRect().top-70),behavior:calm.matches?'auto':'smooth'})}}},
  kans(v,b,i){const m=(i?op(i):pg.st).ka??={};m[v]=!m[v];if(m[v]){const g=qSig(TXT[v]);peek(v);for(const y of RK[BY[v].k]||[])if(qSig(TXT[y.i])===g)peek(y.i)}if(i)redraw(i);else render(true);document.querySelector(`${i?`#q-${CSS.escape(i)} `:''}[data-a="kans"][data-v="${CSS.escape(v)}"]`)?.focus({preventScroll:true})},   // 只記在面板上，不算作答
  kmore(v,b,i){if(i){op(i).km=1;redraw(i)}else{(pg.st.km??={})[v]=1;render(true)}},
  // 主要頁碼：打開解析與詳細教材依據，捲到那一筆引用
  kref(v,b,i){const o=op(i);peek(i);Object.assign(o,{sa:1,x:1,kb:1,kr:1});redraw(i);spoil(i);const q=qEl(i),e=v===''?q.querySelector('[data-v="kr"]'):q.querySelector(`.kxb li[data-r~="${v}"]`)||q.querySelector(`.kxb[data-r~="${v}"]`);if(!e)return;e.classList.add('hit');lockDir();scrollBy(0,e.getBoundingClientRect().top-Math.max(padTop()+16,innerHeight*.3));e.tabIndex=v===''?0:-1;e.focus({preventScroll:true})},
  /* 教材查證 */
  rate(v,b,i){const a=get('ans',i);if(!a)return;put('ans',i,{...a,m:a.m===+v?0:+v,t:Date.now()});redraw(i);if(cur.o.inl)knMark();document.querySelector(`#q-${CSS.escape(i)} .kxsr [data-v="${v}"]`)?.focus({preventScroll:true})},
  kpq(v){closePop();const k=kpOf(v);if(k)openList({ids:[...k[2],...k[3]||[]].filter(i=>BY[i]&&inY(BY[i])).join(' ')},k[0],{kk:'K'+v})},
  same(v,b,i){closePop();i=i||b.dataset.i;const z=cur.o.z;openList({sim:z?.s||z?.t?BY[i].k:ek(BY[i]),no:i,sub:z?.s||'',topic:z?.t||''})},
  bkq(v,b){const[bu,n,x]=v.split('-'),[bs,bi]=bu.includes(':')?bu.split(':'):['pharm',bu],bk=KB[bs]?.books[+bi];if(!bk)return;const c=bk.byN[n],pp=x?.[0]==='p'?+x.slice(1):0,t=b.dataset.t,ts=t&&(TOP[t]?[t]:node(t)?.topics.map(y=>y.id));
    const L=[...new Set(pp?bk.pq[pp]||[]:x?secQ(bk,c,+x):bk.cq[n]||[])].filter(i=>BY[i]&&(!ts||ts.includes((BY[i].b||BY[i]).t)));
    if(L.length)openList({ids:L.join(' ')},pp?`${bk.s} ${pgText(bk,[pp])}`:`${bk.s} ${chTitle(c)}${x?' › '+c.sec[+x][1]:''}`,{cr:bs})},
  txg(v){pg.st.tg=v;pg.st.n=0;pg.st.kx='';render(true)},
  toxq(v,b){closePop();const s=b.dataset.s,{c,A,X}=toxSet(s),g=KB[s]?.tox?.g.find(y=>y[0]===v);openList({ids:(v==='x'?X:g?A.filter(r=>r.tx===v):A).map(r=>r.i).join(' ')},noNo(c.name)+(v==='x'?'：其他章節的題目':g?'：'+g[1]:''))},
  toxv(v,b){nav('learn-'+b.dataset.s+'-kp',{});S.learn.kch='tox';render(true);lockDir();scrollTo(0,0)},   // 先換頁再改條件，離開的那一頁才記得住原來的樣子
  zoom(v,b){const z=$('#zoom');z.innerHTML=`<button data-a="zoomx" aria-label="關閉圖片">${ic('x')}</button><img src="${E((b.querySelector('img')||b.parentElement.querySelector('img')).src)}" alt="放大的圖片">`;z.hidden=false},zoomx(){zoomOff()},
  /* 練習：題目很少就直接開始，否則先選範圍、題數與順序 */
  prac(v,b){const L=pageL();if(!L.length)return;if(L.length<=5)return startRun(pageT(),pg.h,L);openPop(b,'prac','練習設定',pracPop(),'fp')},
  prs(v){S.pr.set=v;saveUI();popBody(pracPop())},prn(v){S.pr.n=+v;saveUI();popBody(pracPop())},pro(v){S.pr.ord=v;saveUI();popBody(pracPop())},
  go(){const{L,k,n}=pracSet(),A=PSET[k](L);closePop();startRun(pageT(),pg.h,(S.pr.ord==='r'?shuffle(A):A).slice(0,n))},
  run5(v,b){startRun(uname(v),'disease-'+v,shuffle(byLv(v,DIS[v].kid&&!b.dataset.all).P).slice(0,5))},
  one(v){S.one=v==='1';pg.n=0;render(true);lockDir();scrollTo(0,0)},rgo(v){saveRun({i:+v});rdraw()},rend(){saveRun({done:1});render();scrollTo(0,0)},rback(){const r=run();saveRun({done:0,i:Math.max(0,r.ids.findIndex((x,k)=>!runSt(r,k)))});render();scrollTo(0,0)},
  ragain(){const r=run(),a=runA(r);startRun(r.t.replace(/，重做錯題$/,'')+'，重做錯題',r.h,r.ids.map(i=>BY[i]).filter(x=>x&&a[x.i]&&!isOk(TXT[x.i],a[x.i])))},
  /* 正式模考 */
  mxm(v){S.mx.md=v;render(true)},
  mxmn(v,b){const n=mxDone(v).length;openPop(b,'mx'+v,SN[mxSub(v)][2],`${mxRun(v)?'':`<button class="mi" data-a="mxs" data-v="${v}">${ic('redo')}<span>重新模考<small>以前的紀錄都會保留</small></span></button>`}<a class="mi" href="#mock-h-${v}">${ic('hist')}<span>歷次紀錄<small>共 ${n} 次</small></span></a>`,'mn')},
  // 開始：有還沒交卷的就接著做，不會重新開始。試題與附圖載好才能按開始，按了才起算時間
  mxs(v){
    closePop();if(mxRun(v)){closeDlg();nav('mock-run-'+v,{});return}
    openDlg('start:'+v,mxStart(v));const at=()=>{const d=$('#mxd');return d.open&&d.dataset.k==='start:'+v};
    mxPrep(v).then(()=>{if(at())openDlg('start:'+v,mxStart(v,'ok'))},()=>{if(at())openDlg('start:'+v,mxStart(v,'err'))});
  },
  mxno(){closeDlg()},
  mxgo(v){
    closeDlg();if(!mxRun(v)){
      if(!textDone[mxSub(v)]||mxBad(v).length)return;const t=Date.now(),n=mxL(v).length,id='m'+t.toString(36)+Math.random().toString(36).slice(2,5);
      const s={v:1,p:v,id,n,t0:t,dl:t+mxSpec(v).min*6e4,st:'r',i:0,a:'-'.repeat(n),u:'-'.repeat(n),x:'0'.repeat(n)};mxSet(s,{},1);
    }nav('mock-run-'+v,{});
  },
  mxp(v){mxEdit((s,k)=>s.a[k]===v?null:{a:mxAt(s.a,k,v),x:mxAt(s.x,k,(parseInt(s.x[k],32)&~(1<<LET.indexOf(v))).toString(32))})},   // 選了已排除的選項，就取消排除
  mxe(v){mxEdit((s,k)=>{if(s.a[k]===v){toast('這是你選的答案，要先改選或清除答案才能排除');return null}return{x:mxAt(s.x,k,(parseInt(s.x[k],32)^1<<LET.indexOf(v)).toString(32))}})},
  mxclr(){mxEdit((s,k)=>s.a[k]==='-'?null:{a:mxAt(s.a,k,'-')});if(document.activeElement===document.body)$('#mxo .o')?.focus({preventScroll:true})},
  mxu(){mxEdit((s,k)=>({u:mxAt(s.u,k,s.u[k]==='u'?'-':'u')}))},
  mxgt(v){mxGo(+v)},
  mxnn(){const s=mxRun(mxIn());if(!s)return;const k=[...Array(s.n)].map((_,j)=>(s.i+1+j)%s.n).find(j=>s.a[j]==='-');if(k==null)toast('全部題目都已作答');else mxGo(k)},
  mxc(){pg.st.card=mxCOn()?0:1;mxCUp()},mxcf(v){pg.st.cf=v;mxUI()},
  mxend(){const s=mxDue(mxIn());if(!s||s.st==='w'){mxTick();return}openDlg('end',`<h2 id="mxdt">確定交卷？</h2><p class="mxwn">${mxNum(s.a,s.u)}</p><p class="note">交卷後無法修改答案。</p><div class="acts"><button class="btn" data-a="mxno" autofocus>繼續檢查</button><button class="btn key" data-a="mxsub">確認交卷</button></div>`)},
  // 視窗開著時剛好到期：先進入時間結束的畫面，不直接交卷
  mxsub(){const p=mxIn(),was=p&&mxRun(p)?.st,s=p&&mxDue(p);if(!s||Date.now()-mxOff<700)return;if(was==='r'&&s.st==='w'){mxTick();return}mxSubmit(p)},
  mxw(v){if(Date.now()-mxOff<700)return;pg.st.ws=+v;render();$('.mxw')?.focus({preventScroll:true})},
  mxx(){const s=mxDue(mxIn());if(s?.st!=='w')return;const k=s.a.indexOf('-');mxSet(s,{st:'x',ec:pg.st.ec===2?2:1,tx:Date.now(),i:k<0?s.i:k},1);pg.st.ws=0;render();lockDir();scrollTo(0,0)},
  mxout(){const s=mxRun(mxIn());if(s)openDlg('out',`<h2 id="mxdt">離開這場模考？</h2><p>${mxByeT(s)}</p><div class="acts"><button class="btn" data-a="mxno" autofocus>留在這裡</button><button class="btn key" data-a="mxgone">離開</button></div>`)},
  mxgone(){closeDlg();mxBye=1;if(PGS.get(trail.at(-2))?.h==='mock')goBack();else nav('mock')},
  mxbk(v){closeDlg();nav('mock-run-'+v,{})},
  // 檢討：換篩選、從答案卡跳到某一題（不在目前的篩選裡就換回全部）
  mxmf(v){pg.st.mf=v;pg.n=0;pg.op={};render(true)},
  mxj(v){
    if(!cur.L.some(r=>r.i===v))pg.st.mf='';const L=pg.st.mf?cur.L:cur.o.mx.R.map(x=>x.r);pg.n=Math.max(pg.n||0,Math.min(L.length,L.findIndex(r=>r.i===v)+10));   // 多排幾題，最後一題也捲得到畫面上方
    if(!qEl(v)||cur.n<pg.n)render(true);const e=qEl(v);if(e){toQ(e);toQ(e)}   // 第一次捲過去後工具列才固定在上方，再對一次才不會被它遮住
  },
  /* 首頁、複習與搜尋 */
  skip(){skip++;const x=lastL()[0];$('#rec').innerHTML=recHTML(suggest(unitH(x?.h)),!x);$('#rec [data-a=skip]')?.focus({preventScroll:true})},
  fty(v){pg.st.ty=v;pg.n=0;render(true)},
  sqs(v){const e=$('#sq');e.value=v;pg.st.q=v;pg.st.all={};pg.st.fo={};pg.op={};srPut();e.focus({preventScroll:true})},sqc(){S.sq=[];saveUI();srPut()},sall(v,b){const y=scrollY;(pg.st.all??={})[v]=(pg.st.all[v]||0)+ROW1;srPut();lockDir();scrollTo(0,y);$$(`[data-k="${v}"] li>*`,view)[+b.dataset.e]?.focus({preventScroll:true})},
  // 搜尋：重新載入失敗的資料、整份試卷（不受年度範圍限制，也不改年度設定）
  srt(){srBad=0;srPut(1)},pap(v){const[e,k]=v.split('|');sqAdd();openList({exam:e,sub:k,ay:1,sort:'new'},`${exName(e)}　${SN[k][2]}`)},
  /* 校正對照 */
  cz(v){const[s,k]=v.split(':');pg.st.cz={...pg.st.cz,[s]:k};pg.st.cm={...pg.st.cm,[s]:0};render(true)},cmore(v){pg.st.cm={...pg.st.cm,[v]:1};render(true)},
  /* 分類修改 */
  delc(v,b,i){const r=BY[i],k=b.dataset.k;r[k]=r[k].filter(x=>x!==v);saveOv(r,`移除${k==='T'?'主要':'次要'}章節「${topKey(TOP[v])}」`)},
  addc(v,b,i){const e=document.getElementById('ec-'+i),k=document.getElementById('ek-'+i).value,t=e.value.trim(),x=M.topics.find(y=>topKey(y)===t)||M.topics.find(y=>t&&y.name===t)||M.topics.find(y=>t&&topKey(y).includes(t)),r=BY[i];if(!x)return bad(e,'找不到這個章節');if(x.id===r.t)return bad(e,'這已經是主要章節');r.T=r.T.filter(y=>y!==x.id);r.U=r.U.filter(y=>y!==x.id);r[k]=[...r[k],x.id];saveOv(r,`加入${k==='T'?'主要':'次要'}章節「${topKey(x)}」`)},
  addd(v,b,i){const e=document.getElementById('ed-'+i),l=document.getElementById('el-'+i).value,d=findUnit(e.value),r=BY[i];if(!d)return bad(e,'找不到這個單元');for(const x of ALL)r[x]=r[x].filter(u=>u!==d.id);r[l]=[...r[l],d.id];saveOv(r,`加入「${uname(d.id)}」為${LN[l]}`)},
  undo(v,b,i){putOv(i,{v:4,reset:1,at:Date.now(),h:log(i,'還原成修改前的分類')});applyOv();redraw(i)},
  merge(){const e=$('#mg-in'),d=findUnit(e.value),u=pg.a;if(!d)return bad(e,'找不到這個單元');if(d.id===u||FAM[u].has(d.id)||MG[d.id])return bad(e,'不能併入自己、下層或已被合併的單元');const o=P.ov['unit~'+u]||{};putOv('unit~'+u,{...o,v:4,into:d.id,at:Date.now(),h:log('unit~'+u,`併入「${uname(d.id)}」`)});applyOv();render()},
  unmerge(v){const{into,...o}=P.ov['unit~'+v]||{};putOv('unit~'+v,{...o,v:4,at:Date.now(),h:log('unit~'+v,'取消合併')});applyOv();render(true)},
  newunit(){const e=$('#nu-in'),zh=e.value.trim(),d=DIS[pg.a];if(!zh)return bad(e,'請輸入名稱');if(DL.some(x=>x.zh===zh))return bad(e,'已經有同名的單元');const u='u-'+Date.now().toString(36);putOv('unit~'+u,{v:4,new:{zh,ty:d.ty||'dis',up:[d.id],g:d.g,k:d.k},at:Date.now(),h:log('unit~'+u,`新增在「${uname(d.id)}」之下`)});applyOv();render(true)},
};
const zoomOff=()=>{const z=$('#zoom');if(z&&!z.hidden){z.hidden=true;z.innerHTML=''}};
// 練習翻到另一題：只換題目，捲回題目開頭
function rdraw(){const r=run(),L=r.ids.map(i=>BY[i]).filter(Boolean);pg.op={};$('#runq').innerHTML=runBody(L,r);$('#runbar').outerHTML=runBar();lockDir();const y=$('#runbar').getBoundingClientRect().top+scrollY-(phone.matches?52:0);if(scrollY>y)scrollTo(0,Math.max(0,y))}
const sqAdd=()=>{const q=(pg.st.q||'').trim();if(pg.b==='search'&&q){S.sq=[q,...S.sq.filter(x=>x!==q)].slice(0,8);saveUI()}};

/* ───────── 事件 ───────── */
/* 連結上的標記：data-tab 指定頁籤、data-own 只看總論、data-u 篩選單元、data-kx 展開哪一條知識、data-nt 打開筆記、data-c 回到上次離開的位置。
   沒有指定頁籤時，從題庫與題目清單點進內容頁先看歷屆考題，其他地方先看知識重點 */
function openA(a){
  const d=a.dataset,h=a.getAttribute('href').slice(1),st={},o=d.c&&store.get('pos',{})[h];
  if(o){ny=o;Object.assign(st,o.st,{ia:0,kc:0});delete st.sa}else if(d.c&&visits().find(v=>v.h===h)?.x==='q')st.tab='q';
  if(d.tab)st.tab=d.tab;if(d.own)st.own='1';if(d.kx)st.kx=d.kx;if(KG.al[st.kx])st.kx=KG.al[st.kx];if(d.u){st.u=d.u;st.tab??='q'}
  if(!o){const v=d.sub??subFrom(a,h);if(v)st.sub=v}if(d.go)st.go=d.go;
  if(!st.tab&&/^(ch|disease)-/.test(h)&&(pg.b==='bank'||pg.b==='list'))st.tab='q';
  closePop();root.classList.remove('po');nav(h,Object.keys(st).length?st:null);if(pg.b==='search')$('#sq')?.focus();if(d.nt){const b=$('.nb',view);if(b)act.note(b.dataset.v,b)}
}
/* 連點兩下時，第一下可能已經讓畫面換了內容，第二下會落在同一個位置的另一種操作上（例如按重作後又選到選項）。
   只擋 0.35 秒內、同一個位置、換了操作種類的那一下；連按同一顆按鈕、鍵盤操作與正式模考都不受影響 */
let tapAt=null;
function ghost(e,b){
  if(!e.isTrusted||!e.detail||root.classList.contains('exam'))return false;
  const p=tapAt,n={t:e.timeStamp,x:e.clientX,y:e.clientY,a:b.dataset.a};if(p&&n.t-p.t<350&&p.a!==n.a&&Math.abs(n.x-p.x)<24&&Math.abs(n.y-p.y)<24)return true;
  tapAt=n;return false;
}
document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey&&e.button===0){e.preventDefault();if(view.contains(a))sqAdd();openA(a);return}
  // 桌機點面板以外的地方就關掉；筆記面板例外，邊看邊寫時要一直開著
  const b=e.target.closest('[data-a]'),off=!e.target.closest('#pop')&&!phone.matches&&popK!=='note';if(!b){if(e.target.id==='zoom')zoomOff();else if(off)closePop();return}
  if(ghost(e,b))return;
  if(off&&b!==popA)closePop();act[b.dataset.a]?.(b.dataset.v,b,b.closest('.q')?.dataset.i);
});
// 只看題幹時，點題幹任何地方都能展開
view.addEventListener('click',e=>{if(S.mode!=='stem'||pg.run||cur.o.inl||e.target.closest('button,a,summary,input,textarea,select,.qx,.pn'))return;const q=e.target.closest('.q');if(q&&!getSelection()?.toString())act.xq('',q.querySelector('.xp'),q.dataset.i)});
// 收合的區塊：記住開關；內容第一次打開才產生
document.addEventListener('toggle',e=>{const t=e.target,k=t.dataset?.o,q=t.dataset?.p0&&t.closest('.q')?.dataset.i;if(q){if(t.open!==(t.dataset.p0==='1'))op(q).pv=t.open;else if(pg.op[q])delete pg.op[q].pv}if(!k)return;(pg.st.fo??={})[k]=t.open;const b=t.open&&LZ[k]&&t.querySelector('.fb');if(b&&!b.innerHTML.trim())b.innerHTML=LZ[k]()},true);
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(t.tagName==='SELECT')selS(t);
  if('y'in d){const p=t.closest('.yrow');let a=+$('[data-y="0"]',p).value,b=+$('[data-y="1"]',p).value;if(a>b)d.y==='0'?b=a:a=b;yrB();setY(a,b);pg.n=0;render(true);if(popK==='yr')popBody(yrPop())}
  else if(d.f){const f=S.bank,k=d.f;if(t.value==='set'){syncF();openPop(t,'yr','考試年度',yrPop());return}let all=k==='sub';if(k==='ey')all=pickEy(t.value);else f[k==='ch'?'topic':k]=t.value;if(k==='sub'&&f.topic&&node(f.topic)?.s!==f.sub&&f.sub)f.topic='';if(k==='topic'||k==='ch')f.wide='';pg.n=0;if(all)render(true);else{relist(1);syncF()}saveUI()}
  else if(d.p){const s=pg.st;s[d.p]=t.value;if(d.p==='t')s.u='';if(d.p==='sub'){s.tch='';pg.tb=null;pg.op={}}s.n=0;pg.n=0;render(true)}
  else if(d.l){const L=S.learn;if(d.l==='bv')(L.bvs??={})[L.sub]=t.value;else L[d.l]=t.value;Object.assign(pg.st,{n:0,kx:''});pg.n=0;if(d.l==='sc'){L.kch='';swap(lnH())}if(d.l==='kch')pg.st.tg='';render(true)}
  else if(d.d){S.dis[d.d]=t.value;pg.st.n=0;render(true)}
  else if(d.st){S.stat[d.st]=t.value;render(true)}
  else if(d.s==='qsort')setSort(t.value);
  else if(d.s==='mxex'){S.mx.ex=t.value;render(true)}
  else if(t.name==='mxec')pg.st.ec=+t.value;
  else if(d.et){const r=BY[d.et];r.t=t.value;r.T=r.T.filter(x=>x!==r.t);r.U=r.U.filter(x=>x!==r.t);saveOv(r,`主要章節改為「${topKey(TOP[r.t])}」`)}
  else if(d.lv){const r=BY[d.lv],u=d.u,l=[...ALL].find(x=>r[x].includes(u));for(const x of ALL)r[x]=r[x].filter(y=>y!==u);if(t.value)r[t.value]=[...r[t.value],u];saveOv(r,`「${uname(u)}」由${LN[l]}改為${t.value?LN[t.value]:'移除'}`)}
  else if(d.an){const r=BY[d.an];r.an=Object.keys(AN).filter(k=>$(`[data-an="${r.i}"][value="${k}"]`)?.checked).join('');saveOv(r,`動物改為${[...r.an].map(k=>AN[k]).join('、')||'無'}`)}
  else if(d.ep){const r=BY[d.ep];r.p=t.value.trim();saveOv(r,`考點改為「${r.p||'無'}」`)}
  else if(d.ef){const r=BY[d.ef];r.fl=t.value.trim();saveOv(r,r.fl?`回報待確認：${r.fl}`:'取消待確認')}});
// 輸入的字變了才重找，捲動位置與展開的筆數從頭算
const sqGo=t=>{clearTimeout(kt);if(pg.b!=='search'||(pg.st.q||'')===t.value)return;pg.st.q=t.value;pg.st.all={};pg.st.fo={};pg.op={};srPut()};
let kt;const typed=t=>{const go=(ms,f)=>{clearTimeout(kt);kt=setTimeout(f,ms)};
  if(t.id==='kw')go(220,()=>{S.bank.kw=t.value;relist(1)});
  else if(t.id==='sq')go(110,()=>sqGo(t));
  else if(t.id==='dq')go(130,()=>{S.dis.q=t.value;pg.st.n=0;const r=$('#res');if(r)r.innerHTML=wikiRes();saveUI()});
  else if(t.id==='cq')go(130,()=>{pg.st.cq=t.value;const s=S.learn.sub,l=$('#kxcl');if(l){l.innerHTML=cmpOut(s,cmpFind(s));fitT()}});
  else if(t.id==='pq')go(130,()=>{S.dis.q=t.value;const l=$('#pane .pl');if(l){l.innerHTML=paneRows();paneK=paneKey('wiki')}saveUI()});
  else if(t.id==='prn'){S.pr.n=Math.max(0,parseInt(t.value)||0);const p=pracSet();$('#prgo').textContent=`開始練習 ${p.n} 題`;for(const b of $$('#pop [data-a=prn]'))b.setAttribute('aria-pressed',+b.dataset.v===(p.n===p.mx?0:p.n));saveUI()}
  else if(t.dataset.n){const i=t.dataset.n,m=get('mk',i)||{};put('mk',i,{...m,t:t.value,at:Date.now()});const q=t.closest('.q');if(q)q.dataset.g=sg(i)}
  else if(t.dataset.un){setUm(t.dataset.un,{t:t.value});$('.nb',view)?.setAttribute('aria-pressed',!!t.value.trim())}};
// 注音、拼音選字途中先不搜尋，選完再更新
document.addEventListener('input',e=>{if(!e.isComposing||e.target.dataset.n||e.target.dataset.un)typed(e.target)});
document.addEventListener('compositionend',e=>typed(e.target));
// 鍵盤：目前這一題是畫面上的第一題，或最近用 J／K 移到的那一題
let kq='';const qs=()=>$$('#ql .q'),curQ=()=>{const L=qs(),t=padTop()+4,k=L.find(q=>q.dataset.i===kq);if(k){const r=k.getBoundingClientRect();if(r.bottom>t+20&&r.top<innerHeight*.8)return k}return L.find(q=>q.getBoundingClientRect().bottom>t+30)};
function toQ(q){if(!q)return;$$('.q.kb').forEach(x=>x.classList.remove('kb'));kq=q.dataset.i;q.classList.add('kb');lockDir();scrollTo(0,q.getBoundingClientRect().top+scrollY-padTop()-8)}
document.addEventListener('keydown',e=>{
  const t=e.target,typing=t.matches?.('input,textarea,select');
  if(e.key==='Escape'){if(!$('#zoom').hidden)zoomOff();else if(!$('#pop').hidden)closePop(1);else if(root.classList.contains('po'))root.classList.remove('po');else if(typing)t.blur();return}
  // Enter：先把還沒處理的字找完，再開排在最上面的結果；題號對到唯一一題時原題已經在畫面上，只收起鍵盤
  if(e.key==='Enter'&&t.id==='sq'){if(e.isComposing||e.keyCode===229)return;e.preventDefault();sqGo(t);if($('#sres .xq.one')){sqAdd();t.blur();return}const a=$('#sres .best .bn a,#sres .ul a,#sres .ul button');if(a)a.click();return}
  if(e.key==='Enter'&&typing){const k={ed:'addd',ec:'addc',mg:'merge',nu:'newunit'}[t.id?.slice(0,2)],bx=t.closest('.fld');if(k&&bx&&t.matches('input')){e.preventDefault();bx.querySelector(`[data-a=${k}]`).click()}else if(t.id==='prn')$('#prgo').click();else if(['kw','dq','cq'].includes(t.id)&&!e.isComposing)t.blur();return}
  if(typing||e.metaKey||e.ctrlKey||e.altKey||!M||$('#mxd')?.open)return;const k=e.key.toLowerCase();
  if(mxIn()){if($('#pop').hidden&&$('#zoom').hidden)mxKey(k,e);return}   // 模考作答中只認得模考自己的按鍵，搜尋、顯示答案、收藏都停用
  if(k==='/'){e.preventDefault();if(pg.b==='search')$('#sq').focus();else if(pg.b==='bank')$('#kw').focus();else if(pg.b==='disease'&&!pg.a)$('#dq').focus();else{nav('search');$('#sq')?.focus()}return}
  if(!$('#pop').hidden&&popK!=='note')return;const L=qs();
  if(pg.run&&S.one&&(k==='arrowright'||k==='arrowleft')){const b=$$('#rnav [data-a=rgo]')[k==='arrowright'?$$('#rnav [data-a=rgo]').length-1:0];if(b&&!b.disabled&&(k==='arrowleft'?+b.dataset.v<run().i:+b.dataset.v>run().i)){e.preventDefault();b.click()}return}
  if(!L.length)return;const q=curQ(),i=q?L.indexOf(q):-1;
  if(k==='j'||k==='k'){e.preventDefault();const on=kq&&q?.dataset.i===kq;toQ(k==='j'?on?L[i+1]||q:q:L[Math.max(0,i-1)])}
  else if(k==='v'&&!pg.run)act.ans();
  else if(k==='m'&&!pg.run&&!cur.o.inl)act.mode();
  else if(k==='s'&&q)act.star('',null,q.dataset.i);
  else if(/^[1-5a-e]$/.test(k)&&q){const c=/\d/.test(k)?LET[+k-1]:k.toUpperCase();if(q.querySelector(`.o[data-v="${c}"]`)&&(S.mode!=='stem'||pg.run||cur.o.inl||q.classList.contains('x')))act.pick(c,null,q.dataset.i)}
});
const tip=$('#tip');
document.addEventListener('pointerover',e=>{const b=e.target.closest?.('[data-tip]');if(!b||e.pointerType==='touch'){tip.hidden=true;return}showTip(b)});
document.addEventListener('focusin',e=>{const b=e.target.closest?.('[data-tip]');if(b&&b.matches(':focus-visible'))showTip(b);else tip.hidden=true});
function showTip(b){tip.textContent=b.dataset.tip;tip.hidden=false;const r=b.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';tip.style.top=(r.top-h-8<8?r.bottom+8:r.top-h-8)+'px'}
/* 手機：往下捲收起頂列、工具列與底部導覽，往上捲再出現。程式自己的捲動不算 */
let ly=0,lk=0;function lockDir(){lk=Date.now()+250;ly=scrollY}
addEventListener('scroll',()=>{tip.hidden=true;const y=Math.max(0,scrollY);pos=[pg.k,y];tocQ();if(Date.now()<lk){ly=y;return}const d=y-ly;if(Math.abs(d)<8)return;ly=y;root.classList.toggle('dw',d>0&&y>80&&y+innerHeight<root.scrollHeight-40)},{passive:true});
for(const e of['wheel','touchmove','pointerdown','keydown','click'])addEventListener(e,()=>{pg.fix=null},{passive:true,capture:true});
if('ResizeObserver'in window)new ResizeObserver(()=>pg.fix?.()).observe(view);
addEventListener('popstate',()=>{if(popK==='toc'&&!history.state?.toc)closePop()});
addEventListener('hashchange',onHash);addEventListener('resize',()=>{tocUI();if(!$('#pop').hidden)placePop()});
phone.addEventListener?.('change',()=>{closePop();render(true)});
addEventListener('pagehide',()=>{leave(1);store.set('ui3',S)});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){leave(1);store.set('ui3',S);for(const id in pend)if(id.startsWith('mr~'))flush(id)}});

/* ───────── 啟動 ───────── */
look();root.classList.toggle('rail',!!store.get('rail',0)||!!S.pn&&/^#(ch|disease)-/.test(location.hash));if(cleanH(location.hash.slice(1)))view.innerHTML=wait('題庫載入中　<span id="bytes"></span>');
window.claude?.hot?.snapshot?.(()=>({S,live,y:scrollY}));
async function start(d){
  if(d?.S?.v===S.v)S={...S,...d.S};if(d)Object.assign(live,d.live||{});
  try{
    const[m,i,x,g,w,y,al,df]=await Promise.all([load('meta'),load('index'),load('diseases'),load('img').catch(()=>({})),load('kg').catch(()=>({})),load('xk').catch(()=>({})),load('alias').catch(()=>null),load('diff').catch(()=>null)]);IMG=g;dfSet(df);store.del('df');kgSet(w);xkSet(y);alSet(al);setup(m,i,x);applyOv();
    // 重新整理後回到原來的位置，前面幾頁的狀態也接回來；網址列換成別的網址時，舊的紀錄仍留給瀏覽器的上一頁用
    try{
      const o=JSON.parse(sessionStorage.getItem('vet:nav')||'null'),h=cleanH(location.hash.slice(1)),hk=history.state?.k||0;
      seq=hk;   // 編號接著用，登出清掉紀錄後，瀏覽器的上一頁才不會對到別筆
      if(o&&Date.now()-o.at<432e5){
        seq=Math.max(o.seq,hk);ln=o.ln;for(const q of o.pgs){const t=q.st||{},f=t.f;if(f?.sim)f.sim=KG.al[f.sim]||f.sim;for(const x of['kx','kk'])if(KG.al[t[x]])t[x]=KG.al[t[x]];PGS.set(q.k,/^(top|stats)$/.test(q.sec)?{...q,sec:'learn'}:q)}   // 知識點合併前的舊代碼換成現在的
        const p=[PGS.get(hk),PGS.get(o.k)].find(p=>p&&p.h===h),i=p&&p.k===hk?(o.trail||[]).lastIndexOf(hk):-1;
        if(p){trail=i<0?[p.k]:o.trail.slice(0,i+1);try{history.replaceState({k:p.k},'')}catch{}pg={k:-1,h:null,st:{},op:{}}}
      }
    }catch{}
    foot();onHash();if(d?.y)scrollTo(0,d.y);
    window.claude?.use?.('sample').then(s=>{sample=s;if(s&&!busyEdit()&&$('#ql .q')){const c=cur,a=anchor();$('#ql').innerHTML=batch(0,c.n);hold(a)}}).catch(()=>{});
    // 閒下來再先載各科題目，之後開清單與搜尋就不用等
    const idle=window.requestIdleCallback||(f=>setTimeout(f,1200)),q=[...SUB.map(s=>s[0])],nxt=()=>{const s=q.shift();if(s)loadText(s).then(()=>idle(nxt),()=>{})};setTimeout(()=>idle(()=>{tcount();evers();counts()}),250);if(!navigator.connection?.saveData)setTimeout(()=>idle(nxt),900);
  }catch(err){view.innerHTML='<div class="empty"><p>題庫載入失敗，請檢查網路後重新開啟頁面。</p></div>';console.error(err)}
}
connect();
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
}
