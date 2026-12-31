var WW=1600,WH=960;
var ownShot=false,petFlag=false;const BOSS_DMG=10/7;
function atkOf(e){return e.atkMul*(e.boss?BOSS_DMG:1)}
const GEAR_SLOTS={head:['Mũ','🪖'],body:['Giáp','🦺'],hand:['Găng','🧤'],feet:['Giày','👢']};
const GEAR_STAT={def:['Defend','%'],heal:['Healing',''],hp:['HP','%'],atk:['ATK','%'],melee:['Melee','%'],skill:['Skill','%'],speed:['Speed','%'],aspd:['Tốc đánh','%'],vamp:['Vampire','%']};
var GEAR=[ // id, ô, bậc, tên, icon, chỉ số, nội tại
 ['h1','head','Common','Mũ Da Thú','🧢',{def:2}],['h5','head','Common','Nón Rơm','👒',{heal:2,speed:2}],
 ['h2','head','Rare','Mũ Sắt','🪖',{def:3,hp:3}],['h6','head','Rare','Mặt Nạ Sói','🐺',{atk:5,vamp:2}],
 ['h3','head','Epic','Mũ Kỵ Sĩ','⛑️',{def:5,hp:6}],['h7','head','Epic','Mũ Phù Thủy','🧙',{atk:9},'Dùng skill thì Speed +8% trong 3s'],
 ['h4','head','Legendary','Vương Miện Băng','👑',{def:7,hp:10,heal:8}],
 ['hd','head','Legendary','Mũ Sừng Rồng','🐲',{def:12,heal:7,hp:10,atk:15},'Mỗi lần bị stun: Speed và ATK +5% trong 5s, cộng dồn tối đa 30%'],
 ['hv','head','Mythic','Mũ Valkyrie','🪽',{aspd:15,melee:25,skill:10,speed:5},'Giết địch bằng melee hồi 7% HP (hồi 2s). Đòn cận chiến thứ 5 gây stun 1s'],
 ['b1','body','Common','Áo Vải Thô','👕',{def:3}],['b5','body','Common','Áo Da Mỏng','🎽',{def:2,hp:2}],
 ['b2','body','Rare','Giáp Xích','🦺',{def:4,hp:5}],['b6','body','Rare','Áo Thợ Rừng','🧥',{hp:7,heal:3}],
 ['b3','body','Epic','Giáp Hiệp Sĩ','🛡️',{def:6,hp:10}],['b7','body','Epic','Giáp Gai','🌵',{def:5,hp:8},'Bị đánh thì phản 20% Melee ATK (hồi 3s)'],
 ['b4','body','Legendary','Giáp Vảy Rồng','🐉',{def:9,hp:18,heal:6}],
 ['bv','body','Legendary','Giáp Ma Cà Rồng','🧛',{def:5,melee:17,speed:20,vamp:15},'HP dưới 30%: Vampire lên 30% trong 2s (hồi 10s)'],
 ['bi','body','Mythic','Áo Choàng Băng Thần','🧊',{speed:12,atk:15},'Mọi đòn làm chậm 10% trong 2s. HP dưới 10%: đóng băng vùng 7×7m 1,5s trừ boss (hồi 25s)'],
 ['g1','hand','Common','Găng Vải','🧤',{melee:3}],['g5','hand','Common','Băng Tay Vải','🎗️',{melee:2,speed:2}],
 ['g2','hand','Rare','Găng Da Cứng','🥊',{melee:6,def:1}],['g6','hand','Rare','Găng Móng Vuốt','🐾',{melee:7,vamp:2}],
 ['g3','hand','Epic','Găng Thép','✊',{melee:10,def:2}],['g7','hand','Epic','Găng Lôi Điện','🌩️',{melee:9},'Mỗi đòn đánh thứ 5 giật lan 3 quái, 60% Melee ATK'],
 ['gs','hand','Epic','Găng Đá Hắc Thạch','🪨',{melee:10,def:5,vamp:5},'Mỗi đòn trúng +1 stack (tối đa 30, giữ 2s), mỗi stack +0,2% Max HP'],
 ['g4','hand','Legendary','Găng Diệt Quỷ','👹',{melee:16,def:4,heal:5}],
 ['gt','hand','Legendary','Thương Hoàn Mệnh Tứ','🔱',{atk:15,speed:10,vamp:3},'Bị stun: giảm sát thương nhận lên 50% trong 2s (hồi 30s)'],
 ['gv','hand','Legendary','Vòng Tay Cổ Đại','📿',{hp:15,heal:10},'HP dưới 5%: hồi nhanh 50% HP + giáp ảo 10% Max HP (hồi 100s)'],
 ['f1','feet','Common','Dép Rơm','🩴',{speed:3}],['f5','feet','Common','Giày Vải','👟',{speed:4}],
 ['f2','feet','Rare','Giày Thợ Săn','🥾',{speed:5,heal:3}],['f6','feet','Rare','Giày Da Báo','🐆',{speed:7,atk:3}],
 ['f3','feet','Epic','Bốt Gió','👢',{speed:8,heal:6}],['f7','feet','Epic','Giày Bóng Đêm','🌑',{speed:9,def:2},'Dash xong đòn kế tiếp +30% sát thương'],
 ['f4','feet','Legendary','Giày Phong Thần','⚡',{speed:12,heal:14,def:3}]];
function gearById(id){return GEAR&&GEAR.find(g=>g[0]===id)}
var gState={};
function gearWorn(id){return Object.values((typeof S!=='undefined'&&S?.worn)||{}).includes(id)}
function gearSum(k){if(!GEAR||!gState)return 0;let v=Object.values(S?.worn||{}).reduce((a,id)=>a+((id&&gearById(id)?.[5][k])||0),0),now=performance.now();
 if((k==='atk'||k==='speed')&&gearWorn('hd')&&gState.rageUntil>now)v+=gState.rage||0;
 if(k==='speed'&&gearWorn('h7')&&gState.witchUntil>now)v+=8;
 if(k==='hp'&&gearWorn('gs')&&gState.stoneUntil>now)v+=(gState.stone||0)*.2;
 return v}
// ===== ĐỒNG HỒ GAME (đứng lại khi tạm dừng) =====
const realNow=performance.now.bind(performance);let pausedTotal=0,pausedAt=0,userPaused=false,askOpen=false;
performance.now=()=>(pausedAt||realNow())-pausedTotal;
const isFrozen=()=>userPaused||askOpen;
function syncClock(){if(isFrozen()){if(!pausedAt)pausedAt=realNow()}else if(pausedAt){pausedTotal+=realNow()-pausedAt;pausedAt=0}}
function gameTimeout(fn,ms){const due=performance.now()+ms;(function tick(){if(isFrozen())return setTimeout(tick,200);const left=due-performance.now();if(left>4)setTimeout(tick,left);else fn()})()}
'use strict';
const $=s=>document.querySelector(s);const fmt=n=>Math.floor(n).toLocaleString('vi-VN');
// ===== BUFF SLOT CARD/PET: quay ra lá nào thì lá đó tự kèm buff =====
var BUFF_GRADES=['Common','Rare','Epic','Legend','Mythic','Divine','Secret'];
var BUFF_TYPES={ // [tên, dấu, % theo bậc Common→Secret]
 speed:['Speed','+',[0.3,0.5,0.8,1,1.5,2,3]],hp:['Max HP','+',[0.5,1,1.5,2,3,4,6]],dash:['Hồi Dash','-',[0.3,0.5,0.8,1,1.5,2,3]],melee:['Melee ATK','+',[0.5,1,1.5,2,3,4,6]],
 vamp:['Vampirism','+',[0.1,0.2,0.3,0.5,0.8,1,1.5]],regen:['HP Regen /2s','+',[0.02,0.03,0.05,0.08,0.1,0.15,0.2]],team:['ATK team','+',[0.3,0.5,1,1.5,2,3,4]],cd:['Hồi chiêu','-',[0.3,0.5,0.8,1,1.5,2,3]]};
var BUFF_SLOTS={Common:2,Rare:2,Epic:3,Legendary:3,Mythic:4,Divine:5,Secret:6};
var BUFF_RATES={Common:[70,20,10],Rare:[50,30,19,1],Epic:[20,50,25,5],Legendary:[0,30,50,19,0.75,0.25],Mythic:[0,0,10,70,19.5,0.499,0.001],Divine:[0,0,0,60,30,9.5,0.5],Secret:[0,0,0,10,60,25,5]};
function makeBuffs(rarity){const r=BUFF_RATES[rarity]||BUFF_RATES.Common,ts=Object.keys(BUFF_TYPES);return Array.from({length:BUFF_SLOTS[rarity]||2},()=>{let x=Math.random()*100,g=r.length-1;for(let i=0;i<r.length;i++){x-=r[i];if(x<0){g=i;break}}return [ts[Math.floor(Math.random()*ts.length)],g]})}
// ===== NÂNG SAO =====
var STAR_MAX=5;
var STAR_BONUS={atk:[0,3,6,10,16,25],melee:[0,3,6,10,16,25],hp:[0,5,10,16,25,40]}; // % theo số sao, tính cho mỗi món đang mặc
// tỉ lệ ra sẵn sao khi quay card/pet (%), phần còn lại là 0⭐
var PULL_STARS=[[5,0.01],[4,0.09],[3,0.9],[2,3],[1,5]];
function rollStar(x=Math.random()*100){for(const [star,p] of PULL_STARS){x-=p;if(x<0)return star}return 0}
function pullCard(n){S.cards.push(n);S.cstars=S.cstars||{};const l=S.cstars[n]=S.cstars[n]||[],i=ownedCardCount(n)-1;while(l.length<i)l.push(0);const star=rollStar();l[i]=star;return star}
function starNeed(kind,star){return kind==='card'&&star===0?5:3}
function starTag(n){return n?'⭐'.repeat(n):'0⭐'}
function cardStar(n,copy){return S.cstars?.[n]?.[copy]||0}
function weaponStar(n){return Math.max(0,...(S.wstars?.[n]||[0]))}
function syncStars(){S.cstars=S.cstars||{};S.wstars=S.wstars||{};let changed=false;const fit=(box,arr,keepLen)=>{const count={};for(const n of arr)count[n]=(count[n]||0)+1;for(const n in count){const l=box[n]=box[n]||[];while(l.length<count[n]){l.push(0);changed=true}if(!keepLen){l.sort((a,b)=>b-a);if(l.length>count[n]){l.length=count[n];changed=true}}}for(const n in box)if(!count[n]){delete box[n];changed=true}};fit(S.cstars,S.cards||[],true);fit(S.wstars,S.weapons||[],false);return changed}
function starSum(type){let v=equippedSlotsStars().reduce((a,n)=>a+STAR_BONUS[type][n],0);if(S.equippedWeapon)v+=STAR_BONUS[type][weaponStar(S.equippedWeapon)];return v}
function equippedSlotsStars(){return (S.equippedCards||[]).map((n,i)=>n?cardStar(n,S.equippedCopy?.[i]):0)}
function starText(n){return n?`<div class="star-tag">${starTag(n)} ATK +${STAR_BONUS.atk[n]}% • Melee +${STAR_BONUS.melee[n]}% • HP +${STAR_BONUS.hp[n]}%</div>`:''}
function starGroups(kind){const list=kind==='card'?S.cards:S.weapons,box=kind==='card'?S.cstars:S.wstars,out=[];for(const n of [...new Set(list)]){const c={};for(const st of box[n]||[])c[st]=(c[st]||0)+1;for(const st in c)out.push({n,star:+st,have:c[st]})}
 const ready=g=>g.star<STAR_MAX&&g.have>=starNeed(kind,g.star);return out.sort((a,b)=>ready(b)-ready(a)||b.star-a.star||b.have-a.have)}
function mergeStar(kind,n,star){syncBuffs();const need=starNeed(kind,star);if(star>=STAR_MAX)return;if(S.locks[(kind==='card'?'c:':'w:')+n])return toast(n+' đang khóa, mở khóa trong kho đồ đã.');
 const list=kind==='card'?S.cards:S.weapons,stars=(kind==='card'?S.cstars:S.wstars)[n]||[],idx=stars.map((v,i)=>v===star?i:-1).filter(i=>i>=0);if(idx.length<need)return toast('Chưa đủ '+need+' bản '+star+'⭐.');
 const lost=kind==='card'&&S.traits['card:'+n];
 if(!confirm(`Ghép ${need} ${n} ${star}⭐ thành 1 cái ${star+1}⭐?`+(lost?`\n⚠️ Sẽ MẤT Trait: ${lost}`:'')))return;
 if(lost){delete S.traits['card:'+n];delete S.evo?.['card:'+n];delete S.pending?.['card:'+n]}
 if(kind==='card'){const buffs=S.buffs[n],worn=i=>copyEquipped(n,i);
  // lá đang mặc được lên sao (giữ buff của nó); không mặc thì giữ bộ buff mạnh nhất
  const keep=[...idx].sort((a,b)=>worn(b)-worn(a)||buffScore(buffs[b])-buffScore(buffs[a]))[0];
  const burn=idx.filter(i=>i!==keep).sort((a,b)=>worn(a)-worn(b)||buffScore(buffs[a])-buffScore(buffs[b])).slice(0,need-1);
  stars[keep]=star+1;
  for(const i of burn.sort((a,b)=>b-a)){buffs.splice(i,1);stars.splice(i,1);list.splice(list.indexOf(n),1);S.equippedCards.forEach((x,j)=>{if(x!==n)return;if(S.equippedCopy[j]===i){S.equippedCards[j]=null;S.equippedCopy[j]=null}else if(S.equippedCopy[j]>i)S.equippedCopy[j]--})}
  S.equippedCard=S.equippedCards.find(Boolean)||null}
 else{stars.sort((a,b)=>b-a);stars.splice(stars.indexOf(star),need);stars.push(star+1);stars.sort((a,b)=>b-a);for(let i=1;i<need;i++)list.splice(list.indexOf(n),1)}
 normalizeCardSlots();applyAccHp();save();toast(`${n} lên ${star+1}⭐!`);render()}
let starKind='card';
function starTab(k){starKind=k;render()}
function starPage(){syncBuffs();const k=starKind,g=starGroups(k),table=[1,2,3,4,5].map(n=>`<div class="stat row between"><span>${n}⭐</span><span class="small">ATK +${STAR_BONUS.atk[n]}% • Melee +${STAR_BONUS.melee[n]}% • HP +${STAR_BONUS.hp[n]}%</span></div>`).join('');
 return `<h2>⭐ Nâng sao</h2><div class="panel"><p class="small muted">Card/Pet: 5 lá 0⭐ → 1⭐, sau đó 3 lá cùng sao → lên 1 sao. Vũ khí: luôn 3 cái. Buff tính khi đang mặc, các món cộng dồn. ⚠️ Card/Pet lên sao sẽ mất Trait.</p>${table}</div><div class="tabs"><button class="${k==='card'?'active':''}" onclick="starTab('card')">🐾 Cards & Pets</button><button class="${k==='weapon'?'active':''}" onclick="starTab('weapon')">⚔️ Weapons</button></div><div class="grid">${g.map(x=>{const row=(k==='card'?DB.cards:DB.weapons).find(y=>y[0]===x.n),need=starNeed(k,x.star),max=x.star>=STAR_MAX;return `<article class="item"><div class="row between"><span class="emoji">${row[2]}</span><span class="rarity">${row[1]}</span></div><h3>${x.n}</h3><div>${starTag(x.star)}</div><div class="small muted">${max?'Đã tối đa':`Có ${x.have}/${need}`}</div>${max?'':`<button class="${x.have>=need?'primary':''}" ${x.have>=need?'':'disabled'} onclick="mergeStar('${k}','${x.n}',${x.star})">Lên ${x.star+1}⭐</button>`}</article>`}).join('')||'<div class="empty">Chưa có vật phẩm. Vào Roll để nhận.</div>'}</div>`}
function buffScore(set){return set.reduce((a,[t,g])=>a+g+1,0)}
// mỗi bản sao giữ 1 bộ buff riêng; thiếu thì tạo, thừa (đã xóa) thì bỏ bộ yếu nhất không mặc
function syncBuffs(){if(!BUFF_TYPES||!S||!S.cards)return false;const starChanged=syncStars();S.buffs=S.buffs||{};S.equippedCopy=S.equippedCopy||[null,null,null,null];const count={};for(const n of S.cards)count[n]=(count[n]||0)+1;let changed=starChanged;
 const power=(n,i)=>cardStar(n,i)*1000+buffScore(S.buffs[n][i]);
 for(const n in count){const row=DB.cards.find(x=>x[0]===n);if(!row)continue;const list=S.buffs[n]=S.buffs[n]||[];while(list.length<count[n]){list.push(makeBuffs(row[1]));changed=true}
  while(list.length>count[n]){const used=(S.equippedCards||[]).map((x,i)=>x===n?S.equippedCopy[i]:null);let w=-1;list.forEach((b,i)=>{if(!used.includes(i)&&(w<0||power(n,i)<power(n,w)))w=i});if(w<0)w=list.length-1;list.splice(w,1);S.cstars[n].splice(w,1);(S.equippedCards||[]).forEach((x,i)=>{if(x===n&&S.equippedCopy[i]>w)S.equippedCopy[i]--});changed=true}}
 for(const n in S.buffs)if(!count[n]){delete S.buffs[n];changed=true}
 for(const n in count){const l=S.cstars[n];if(l&&l.length>count[n]){l.length=count[n];changed=true}}
 // gán bản sao cho từng slot đang mặc (ưu tiên bộ mạnh nhất còn trống)
 const taken={};(S.equippedCards||[]).forEach((n,i)=>{if(!n){S.equippedCopy[i]=null;return}const list=S.buffs[n]||[],t=taken[n]=taken[n]||[];let c=S.equippedCopy[i];if(c==null||c>=list.length||t.includes(c)){c=null;list.forEach((b,j)=>{if(!t.includes(j)&&(c==null||power(n,j)>power(n,c)))c=j});if(S.equippedCopy[i]!==c)changed=true;S.equippedCopy[i]=c}t.push(c)});
 return changed}
function equippedBuffSets(){return (S.equippedCards||[]).map((n,i)=>n&&S.buffs?.[n]?.[S.equippedCopy?.[i]]).filter(Boolean)}
function buffSum(type){return Math.round(equippedBuffSets().reduce((a,set)=>a+set.reduce((s,[t,g])=>s+(t===type?BUFF_TYPES[t][2][g]:0),0),0)*100)/100}
function buffText(t,g){const b=BUFF_TYPES[t];return `${b[1]}${b[2][g]}% ${b[0]}`}
function buffLines(n,copy){const set=S.buffs?.[n]?.[copy];return set?`<div class="buffs">${set.map(([t,g])=>`<div class="b${g}">✨ ${buffText(t,g)} <small>${BUFF_GRADES[g]}</small></div>`).join('')}</div>`:''}
function copyEquipped(n,copy){return (S.equippedCards||[]).some((x,i)=>x===n&&S.equippedCopy?.[i]===copy)}
function buffPanel(){const rows=Object.entries(BUFF_TYPES).map(([t,b])=>[b[0],b[1],buffSum(t)]).filter(r=>r[2]);return `<div class="panel"><h3>✨ Tổng buff từ Card/Pet đang mặc</h3>${rows.length?rows.map(([a,sg,v])=>`<div class="stat row between"><span>${a}</span><b>${sg}${v}%</b></div>`).join(''):'<p class="muted">Chưa mặc Card/Pet nào.</p>'}</div>`}
const DB={cards:[
['IRON SKIN','Common','🛡️','Giảm sát thương nhận 10% trong 2 giây.','Active • CD 10s'],['WIND','Common','🌪️','Tăng tốc chạy 30% trong 2 giây; nội tại +5% tốc chạy.','Active • CD 7s'],['ETERNAL','Rare','🔥','Sóng lửa trong 3m, gây 12% Melee ATK mỗi giây trong 3 giây.','Active • CD 10s'],['QUAKE','Rare','🪨','Đẩy lùi 2m, choáng cơ bản 0,3 giây; 20% cơ hội choáng 1 giây.','Active • CD 15s'],['GAIA','Epic','🌿','Hồi 5% HP mỗi giây trong 5 giây.','Active • CD 15s'],['SHINY','Epic','☄️','Thiên thạch nổ vùng 3×3m, choáng 1 giây, gây 30% Skill ATK.','Active • CD 25s'],['CONTROL','Legendary','🌀','Quét 30m, làm chậm 10%, lộ vị trí và mục tiêu nhận thêm 7,5% sát thương trong 3 giây.','Active • CD 20s'],['DIVINAL LIGHT','Legendary','✨','Hồi 4% HP/s trong 5 giây, Vampirism +20%; 30% miễn choáng khi bị đánh.','Active • CD 10s'],['PHOENIX','Mythic','🐦‍🔥','Lốc lửa 4×4m đi 15m trong 5 giây, gây 75% Melee ATK mỗi 0,5s; nội tại tăng tốc và bắn cầu lửa.','Active • CD 17s'],['FROSTBOUND','Epic','❄️','Trụ băng 3×3m, đóng băng 1,5s rồi làm chậm 20% trong 2s; gây 30% Skill ATK.','Active • CD 15s'],['GHOUL','Legendary','👻','Vòng tối 5×5m; tăng Melee ATK, Vampirism và tốc chạy trong 7 giây.','Active • CD 30s'],['ROOTBIND','Rare','🌱','Quét vùng 7×7m, choáng 0,3s, gây 15% Skill ATK và hồi 2% HP mỗi mục tiêu (tối đa 3).','Active • CD 20s'],['AELORIA','Divine','🦋','Tiên bướm nối mục tiêu bằng vệt xanh, làm chậm và gây sát thương; nội tại hồi máu và tăng phòng thủ.','Active • CD 15s'],['ELOVIA','Divine','🧚','Tạo khiên cho đồng minh bằng 25% HP cơ bản của chủ, hồi máu và tăng chỉ số.','Active • CD 13s'],['OVERTIME','Legendary','⏳','Tạo vòng 5×5m; sau 1,5s, mục tiêu còn trong vùng bị dừng thời gian 2s.','Active • CD 23s'],['SOLYA','Legendary','🔫','Cứ 1,25s bắn 2 viên, mỗi viên gây 50% Melee ATK và làm chậm.','Passive'],['ORRIN','Secret','🧚','Tiên nữ thiên hà: cực quang 27×27m slow 50%, sau 1s thiên hà giáng 27×27m gây 500% Skill ATK, stun 1s, ấn sao 3s (-70% HP tối đa, hết ấn hồi lại 20%; boss chỉ bị slow). Passive: mỗi 5s chòm sao liên kết 3s; đòn melee 25% gọi mưa sao; còn 10% HP bật khiên bất tử 2s.','Active • CD 27s + Passive'],['VERYALIA','Secret','😈','Đinh ba nổ vùng rộng, gây sát thương, thiêu đốt và hồi máu theo số mục tiêu.','Active • CD 13s'],['BÓNG BÓNG','Rare','🐸','Bong bóng gây 25% Skill ATK và làm chậm.','Active • CD 12s'],['NẤM LÙN','Common','🍄','Bào tử vùng 3×3m gây sát thương theo giây và làm chậm.','Active • CD 15s'],['CÚ ĐÊM','Rare','🦉','Quét 15m, lộ địch; mục tiêu bị lộ nhận thêm 5% sát thương.','Active • CD 18s'],['HỒ LY LỬA','Epic','🦊','Bắn 3 cầu lửa tự tìm mục tiêu, gây sát thương và thiêu đốt.','Active • CD 18s'],['THỦY LINH','Epic','💧','Tạo vũng nước hồi máu đồng minh, làm chậm địch và định kỳ giải hiệu ứng.','Active • CD 20s'],['LÔI ƯNG','Epic','🦅','Sét vùng 4×4m gây 45% Skill ATK và choáng 0,5s.','Active • CD 16s'],['ĐÁ CUỘI','Common','🪨','Lao vào một địch, gây 20% Melee ATK và đẩy lùi 1m.','Active • CD 12s'],['AKIO','Mythic','🪚','Cưa xuyên nhiều mục tiêu, làm chậm và có cơ hội gom địch rồi phát nổ.','Passive'],['SHION','Secret','⛩️','Trảm kích diện rộng; PvE gây 475% Skill ATK, PvP gây sát thương chuẩn theo HP cơ bản. Passive: mỗi 0,9s vung kiếm khí xa 20m, 150% Melee ATK, xuyên 3 địch, Slow 20% (0,5s), Confused 0,3s.','Active • CD 28s + Passive'],['ZEROS','Secret','⚜️','Thánh kiếm trận: ấn vàng phóng 10 kiếm ghim mục tiêu, bay 25m xuyên không giới hạn, mỗi kiếm 125% Skill ATK. Passive: mỗi 1,5s phóng kiếm 20m xuyên không giới hạn 125% Melee ATK; trúng địch 30% gọi đại kiếm nổ 7×7m 150% Melee ATK.','Active • CD 15s + Passive'],['YOGOME','Secret','🌸','Skill 25s: biến bản đồ thành hồ tiên 10s; trong hồ đòn đánh là rồng nước lao lên mỗi 2s, 200% Skill ATK (vùng 7×7m). Đánh: mỗi 5s ném giọt nước vỡ thành mảnh gây 100% Melee ATK, mảnh ghép thành khung tranh 7×7m tồn tại 3s làm chậm 30%; 30% gọi rồng nước từ tranh gây 150% Skill ATK.','Active • CD 25s + Passive'],['YIEN QANG','Secret','🎏','Skill 20s: trận cá chép 30×30m trong 10s; nhận khiên 50% HP tổng 7s, đứng trong trận hồi 1% HP/0,5s. Địch trong trận bị đốt 30% Skill ATK/s, ăn sát thương thì chậm 30% 1s, ở quá 3s bị hoá cá koi 5s (boss miễn). Đánh: mỗi 1,7s ném vòng lửa 7×7m bay tối đa 15m, nổ 90% Melee ATK, chậm 50% 2s; mỗi kẻ trúng nổ có 30% gọi Lân Hoả 150% Melee ATK.','Active • CD 20s + Passive'],['LIVAE','Secret','🎧','Skill 20s: 3 quả cầu lao từ trời xuống, mỗi quả nổ 7×7m 175% Skill ATK và gắn vòng nhạc 5s. Kẻ địch có vòng bị gây sát thương tiếp: khối cầu holo giáng xuống nổ 7×7m 75% Skill ATK (mỗi vòng 1 lần). Đánh: mỗi 1,7s quét sóng âm 360° bán kính 5m 125% Melee ATK, rồi bắn khối holo nổ 5×5m 75% Melee ATK.','Active • CD 20s + Passive'],['ATHEMY','Secret','🏹','Cung cyber: đạn quang 27m kéo địch theo, 150% Skill ATK, cuối đường nổ 10×10m 300%. Passive: mỗi 1,7s bắn 3 tên 20m xuyên tối đa 3, mục tiêu đầu 175% Melee ATK, phía sau 100%.','Active • CD 17s + Passive'],['SEN','Secret','🪭','Ba tháp rơi trong trận đồ, gây sát thương và tạo hồ tiên hồi máu. Passive: mỗi 5s quạt gió 10×10m gây 50% Melee ATK, choáng 0,5s, tạo khiên 10%.','Active • CD 17s + Passive'],['SANDER','Epic','🏜️','Lốc cát hút nhẹ, gây sát thương, làm mù và chậm.','Active • CD 17s'],['VENOM SPIDER','Epic','🕷️','Trói một mục tiêu trong 1,2s, gây sát thương và độc.','Active • CD 16s'],['MAGMA GOLEM','Epic','🌋','Đập vùng 4×4m, gây sát thương, đẩy lùi và choáng.','Active • CD 18s'],['ZEPHYR FAIRY','Epic','🍃','Đẩy chủ về phía trước 4m và tăng tốc; gió hất địch.','Active • CD 15s'],['SPARK DRONE','Epic','🤖','Laser ngang 5×2m; nội tại tăng Melee ATK và tốc chạy.','Active • CD 14s'],['PYRMA','Legendary','🔺','Bốn trụ đá nhốt địch trong vùng; đứng yên 2s tạo khiên.','Active • CD 22s'],['SNAKER','Legendary','🐍','Sương độc diện rộng, gây độc theo thời gian và giảm hồi máu.','Active • CD 20s'],['VALKYRIE','Legendary','🪽','Ném thương sáng gây sát thương và choáng; buff ATK đồng minh.','Active • CD 24s'],['KITSUNE SHADOW','Legendary','🦊','Ba phân thân chém trong vùng, khóa skill địch; tăng tốc và né.','Active • CD 21s'],['ASTRAL NOVA','Legendary','🌌','Hố đen hút địch rồi phát nổ, đẩy lùi.','Active • CD 25s'],['DRAXIS','Mythic','🐉','Hỏa long xanh bắn lửa, nổ vùng và để lại vùng cháy.','Active • CD 28s'],['VEXOR-09','Mythic','🛰️','Vòng ngắm di chuyển, vệ tinh bắn mục tiêu; radar định kỳ làm lộ địch.','Active • CD 20s'],['SOLARIS RAY','Mythic','☀️','Laser rộng 2m xuyên 50m, choáng và khiến địch nhận thêm sát thương.','Active • CD 25s'],['CRIMSON VOLT','Mythic','🔴','Cầu năng lượng nổ 15×15m, choáng và gây điện theo thời gian.','Active • CD 35s'],['AURELIA','Mythic','🌟','Quét ánh sáng 15×15m, đạn sáng đánh mọi mục tiêu; nội tại tạo vùng làm chậm.','Active • CD 18s'],['AZURE SWORD DOMAIN','Divine','⚔️','Trận đồ 30×30m triệu hồi 50 kiếm rơi trong 5 giây.','Active • CD 50s'],['SCARLET','Divine','🟥','Khối tinh thể sét nổ rồi vỡ thành 5 mảnh; nội tại sét chuyền tối đa 3 mục tiêu.','Active • CD 15s'],['YOSI (PET)','Secret','❄️','PET SECRET hệ Băng. Active CD 45s: gồng 3s, chém 360° bán kính 25m, gai băng 550% Skill ATK, choáng 1s, hất 4m, Slow 75%; sàn băng 10s khiến địch Slow 40% và nhận thêm 20% sát thương; Yosi +30% Melee ATK. Passive: đòn thường 15% Frozen 1s (25%/1.5s trên sàn); sóng băng mỗi 1.5s 150% Melee ATK. Đủ 75 hit thức tỉnh, sóng băng thành 175% mỗi 1.3s.','Active • CD 45s + Passive'],['YOSI (CARD)','Secret','🧊','CARD SECRET hệ Băng. CD 25s: bóng Yosi chém dọc, gai băng hình quạt 40° tầm 20m, 250% Skill ATK, Frozen 2s và Slow 50% trong 5s tính từ lúc trúng Frozen.','Active • CD 25s'],['SUHENG LIAO (PET)','Divine','🎆','Skill 15s: pháo lớn nổ 17×17m 170% Skill ATK, thêm 3 vụ nổ nhỏ 6,8×6,8m 75%, chậm 40% 1s. Đánh: mỗi 2s bắn pháo nhỏ (50% 1 viên, 25% 2 viên, 25% 3 viên) nổ 4×4m 75% Melee ATK mỗi viên, trúng thì skill giảm 2s. Nội tại: mỗi lần cô đánh, pet/card khác giảm 5% tổng hồi chiêu.','Active • CD 15s'],['GEING WEN (PET)','Secret','🐲','Skill 23s: thương vàng lao xuống nổ 17×17m 500% Skill ATK, choáng 1,5s, điện xanh 50% Melee ATK mỗi 0,5s trong 2s. Đánh: mỗi 1,5s vung thương 140° xa 2,5m 145% Melee ATK, hồi 1% HP. Nội tại: mỗi 5 đòn +1 cấp (tối đa 6), mỗi cấp +3% tốc đánh và +10% tầm; ngưng đánh 5s thì mất.','Active • CD 23s'],['SQOLI XIEN (PET)','Secret','🐉','Skill 25s: rồng cam vàng lao xuống nổ 20×20m, choáng 1s, 400% Skill ATK; để lại nền lửa 10×10m 5s (30% Melee ATK/s). Địch trúng bị xích vàng: chậm 50% 2s và nhận thêm 30% sát thương trực tiếp (hồi 50s). Đánh: mỗi 4,5s đặt ấn vàng 3×3m nổ 3 lần, mỗi lần 80% Melee ATK. Nội tại: x1,2 coin và fragment khi farm/trial.','Active • CD 25s'],['LY SONG (PET)','Divine','🏮','Skill 17s: hai đèn bắn tia vào 2 mục tiêu gần nhất, nổ 5×5m 175% mỗi tia, choáng 0,5s; để lại vùng đèn 3×3m 3s: chậm 30%, nhận thêm 10% sát thương. Đánh: mỗi 3s bắn 6 viên đuổi mục tiêu (35% Melee ATK), viên thứ 6 nổ 3×3m 50% và chậm 30% 1s.','Active • CD 17s'],['HOYOMI (PET)','Secret','🎄','PET SECRET hệ Lôi/Công nghệ. CD 15s: lao xuống tạo gai LED 15×15m, 200% Skill ATK, stun/hất tung 2.5s; Red Thread Mark 7s, đủ 4 hit của Hoyomi kích nổ Candy Cane 100% Skill ATK. Passive: mỗi hit hồi người chơi 0.5% HP; đại đao mỗi 1.7s gây 190% Melee ATK AoE, knockback 2m, stun 0.5s, điện rút 0.5% Max HP mỗi 0.5s trong 1s, lan điện; +3% Melee ATK mỗi mục tiêu điện trúng, tối đa 30%.','Active • CD 15s + Passive']
],weapons:[['Iron Broadsword','Rare','🗡️',180,'Melee • 2,0s','Không có nội tại đặc biệt.'],['Gậy Rồng Hỏa','Legendary','🔥',1700,'Melee • 1,8s • AoE 3,5m','Đồ Tết. Vung trúng bao nhiêu mục tiêu thì đòn vung sau +3% mỗi mục tiêu (không cộng dồn, tính lại mỗi đòn).'],['Rookie Twin Daggers','Rare','⚔️',115,'Melee • 1,0s','Khi cầm +3% tốc chạy.'],['Heavy Stone Hammer','Rare','🔨',290,'Melee • 5,5s','15% cơ hội đẩy lùi 1m.'],['Hunter’s Wooden Bow','Rare','🏹',160,'Ranged • 2,2s • 18m','Không có nội tại đặc biệt.'],['Flintlock Pistol','Rare','🔫',220,'Ranged • 3,2s • 15m','+10% sát thương chí mạng nhẹ.'],['Apprentice Wooden Staff','Rare','🪄',195,'Magic • 2,5s • 16m','Chủ nhân +5% Skill ATK.'],['Cloudy Crystal Orb','Rare','🔮',265,'Magic • 4,8s • AoE 2×2m','Làm chậm 5% trong 1s.'],['Crimson Flame Blade','Epic','🔥',680,'Melee • 2,0s','Thiêu đốt 15 DMG/s trong 2s.'],['Frostbite Spear','Epic','🔱',620,'Melee • 1,7s • 3,5m','20% làm chậm 15% trong 1,5s.'],['Obsidian Greatsword','Epic','⚔️',960,'Melee • 5,0s • cung 120°','Đòn rộng làm choáng quái thường 0,2s.'],['Zephyr Wind Bow','Epic','🏹',560,'Ranged • 1,5s • 25m','+6% tốc chạy, -5% Dash CD.'],['Steam Mini-Cannon','Epic','💥',980,'Ranged • 6,5s • 20m','AoE 3×3m, đẩy lùi 1,5m.'],['Volt Spark Staff','Epic','⚡',720,'Magic • 2,4s • 20m','Sét chuyền 1 địch kề bên gây 40% sát thương; +8% Skill ATK.'],['Shadow Feather Fan','Epic','🪶',540,'Magic • 1,4s • 10m','+10% Skill ATK, giảm sát thương nhận 5%.'],['Divine Frost Bow','Legendary','❄️',1200,'Event Noel • Ranged • 1,7s • 10m','Xuyên mục tiêu, làm chậm 20%; 10% đóng băng cứng.'],['Crimson Eclipse Katana','Mythic','🩸',4500,'Event Noel • Melee • 1,2s • AoE 145°','Combo tăng sát thương nhận 10%, chảy máu; +10% Vampirism.'],['Hoyomi Weapon','Mythic','🌀',6500,'Event Noel • Melee • 2,7s • AoE 230°','Gây điện theo thời gian; mỗi địch trúng đòn tạo khiên, tối đa 5%.'],['Crimson Fang Spear','Legendary','🔱',1550,'Melee • 1,5s • 3,8m','Hồi 0,3% HP cơ bản mỗi hit; giảm hồi máu địch 15%.'],['Arc-Bolt Rifle','Legendary','🔋',1380,'Ranged • 1,4s • 28m','Mỗi phát thứ 4 choáng và sét chuyền 2 mục tiêu.'],['Void Nebula Staff','Legendary','🌌',1850,'Magic • 3,2s • 22m • AoE 4×4m','Hút 1m, làm chậm 15%; +12% Skill ATK.']]};
const defaultState={res:{'Silver Coin':250000,'Gold Coin':5000,'Platinum Coin':1000,'Royal Coin':0,'Red Fragment':250,'Blue Fragment':250,'Purple Fragment':0,'Yellow Fragment':0,'Green Crystal':1,'Divinal Fragment':0,'Part of Divinal':0,'Trait Stone: Fire Jade':0,'Trait Stone: Green Jade':0,'Trait Stone: Darkened':0,'Lucky Card Ticket':0,'Snowflake':0,'Ice Headband & Sash':0,'Yosi Christmas Skin':0,'Hoyomi Christmas Hat & Antlers':0},cards:[],weapons:[],resources:[],traits:{},stars:{},pity:{card:0,luckyCard:0,weapon:0,luckyWeapon:0,superWeapon:0,winter:0,hoyomi:0,weaponWinter:0},history:[],equippedCard:null,equippedCards:[null,null,null,null],equippedWeapon:null,locks:{},player:{x:350,y:250,hp:2000,maxHp:2000,level:1,xp:0,atk:100},activePage:'home'};
const SANDBOX=localStorage.getItem('fr-sandbox')==='1',SAVE_KEY=SANDBOX?'fr-save-sandbox':'fr-save';let trialWaves=0,waveNumber=0,gameOver=false;let S;try{S={...defaultState,...JSON.parse(localStorage.getItem(SAVE_KEY)||localStorage.getItem('fr-save')||'{}')};S.res={...defaultState.res,...S.res};S.pity={...defaultState.pity,...S.pity};S.player={...defaultState.player,...S.player};if(S.player.maxHp===100){S.player.maxHp=200;S.player.hp=Math.min(200,Math.max(1,S.player.hp*2));}S.equippedCards=Array.isArray(S.equippedCards)?S.equippedCards.slice(0,4):[S.equippedCard||null,null,null,null];while(S.equippedCards.length<4)S.equippedCards.push(null);if(!S.equippedCards.some(Boolean)&&S.equippedCard)S.equippedCards[0]=S.equippedCard;S.equippedCard=S.equippedCards.find(Boolean)||null;}catch{S=structuredClone(defaultState)}
// Migrate the old overly generous starter grant only when values still exactly match the old defaults.
const oldStarter={'Silver Coin':250000,'Gold Coin':50000,'Platinum Coin':10000,'Royal Coin':20,'Red Fragment':10000,'Blue Fragment':10000,'Purple Fragment':1000,'Yellow Fragment':1000,'Green Crystal':20,'Divinal Fragment':10,'Part of Divinal':20,'Trait Stone: Fire Jade':5,'Trait Stone: Green Jade':3,'Trait Stone: Darkened':1};
for(const [k,v] of Object.entries(oldStarter)){if(S.res[k]===v)S.res[k]=defaultState.res[k]}
S.flags=S.flags||{};if(!S.flags.winterStarterTicketsGranted){S.flags.winterStarterTicketsGranted=true;}S.res['Lucky Card Ticket']=S.res['Lucky Card Ticket']||0;S.res['Snowflake']=S.res['Snowflake']||0;S.pity.winter=S.pity.winter||0;
function save(){syncBuffs();localStorage.setItem(SAVE_KEY,JSON.stringify(S));renderResources()}function unlockedCardSlots(){return Math.min(4,2+(S.player.level>=15?1:0)+(S.player.level>=30?1:0))}function ownedCardCount(n){return S.cards.filter(x=>x===n).length}function normalizeCardSlots(){const max=unlockedCardSlots();S.equippedCards=(S.equippedCards||[S.equippedCard,null,null,null]).slice(0,4);while(S.equippedCards.length<4)S.equippedCards.push(null);for(let i=0;i<4;i++){if(i>=max)S.equippedCards[i]=null;}const counts={};S.equippedCards=S.equippedCards.map((n,i)=>{if(!n||i>=max)return null;counts[n]=(counts[n]||0)+1;return counts[n]<=ownedCardCount(n)?n:null});S.equippedCard=S.equippedCards.find(Boolean)||null;if(syncBuffs())save()}function toast(t){let e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.style.display='none',2300)}function renderResources(){const icons={'Silver Coin':'🪙','Gold Coin':'🟡','Platinum Coin':'💿','Royal Coin':'👑','Red Fragment':'🔴','Blue Fragment':'🔵','Purple Fragment':'🟣','Yellow Fragment':'🟡','Green Crystal':'💚','Divinal Fragment':'💠','Part of Divinal':'✨','Trait Stone: Fire Jade':'🔥','Trait Stone: Green Jade':'🟢','Trait Stone: Darkened':'⚫','Lucky Card Ticket':'🎟️','Snowflake':'❄️','NewYear Token':'🧧','Tết Roll Ticket':'🎟️','Event Roll Ticket':'🎟️','Ice Headband & Sash':'🧣','Yosi Christmas Skin':'🎄','Hoyomi Christmas Hat & Antlers':'🦌'};const bar=$('#resourcebar');if(!bar)return;bar.innerHTML=Object.entries(S.res).map(([k,v])=>`<span class="reschip" title="${k}">${icons[k]||'◆'} ${k}: ${fmt(v)}</span>`).join('');bar.setAttribute('aria-label','Tài nguyên hiện có; số lượng cập nhật sau mỗi giao dịch')}
const pages=[['home','⌂ Menu'],['game','🎮 Chơi game'],['trial','🏝️ Trial'],['boss','👑 Raid Boss'],['inventory','🎒 Inventory'],['roll','🎲 Roll'],['trait','💎 Trait'],['star','⭐ Nâng sao'],['index','📚 Index'],['equipment','⚔️ Trang bị'],['chest','📦 Mở Chest'],['gear','🛡️ Giáp'],['shop','🛒 Shop'],['winter','❄️ Winter Event'],['tet','🧧 Tết']];function go(p){if(p!=='game'&&battleLive()&&!userPaused)return askQuit(()=>{endBattle();go(p)});if(p!=='game'&&!userPaused)runInfo=null;if(S.activePage==='game'&&p!=='game'&&!userPaused){if(gameTimer)cancelAnimationFrame(gameTimer);gameTimer=null;enemies=[];fx=[];floaters=[];modeName='Island';waveNumber=0;gameOver=false;}S.activePage=p;save();render()}function nav(){ $('#nav').innerHTML=pages.map(([p,l])=>`<button class="${S.activePage===p?'primary':''}" onclick="go('${p}')">${l}</button>`).join('')}
function home(){return `<section class="panel hero home-hero"><button class="settings-gear" onclick="openSettings()" aria-label="Cài đặt" title="Cài đặt">⚙️</button><div class="rarity">ACTION RPG • BUILD v101</div><h1>Fantasy Realm</h1><p class="muted">Một thế giới 2D để khám phá, chiến đấu và phát triển nhân vật.</p><div class="row"><button class="primary" onclick="go('game')">▶ Vào bản đồ chiến đấu</button><button onclick="go('trial')">Thử thách Trial</button><button onclick="go('boss')">Đến Raid Boss</button></div></section><div class="grid"><div class="panel"><h3>🎒 Túi đồ</h3><p class="muted">Tách riêng vũ khí, tài nguyên và Card/Pet.</p><button onclick="go('inventory')">Mở Inventory</button></div><div class="panel"><h3>🎲 Roll</h3><p class="muted">Roll có trừ tài nguyên, lưu kết quả và pity.</p><button onclick="go('roll')">Mở Roll</button></div><div class="panel"><h3>💎 Trait</h3><p class="muted">Tẩy Trait, nhận kết quả và gắn vào vật phẩm.</p><button onclick="go('trait')">Mở Trait</button></div><div class="panel"><h3>📚 Index</h3><p class="muted">Chọn từng vật phẩm để xem chỉ số và kỹ năng.</p><button onclick="go('index')">Mở Index</button></div></div>`}
function allCards(){return S.cards.map(n=>DB.cards.find(x=>x[0]===n)).filter(Boolean)}function allWeapons(){return S.weapons.map(n=>DB.weapons.find(x=>x[0]===n)).filter(Boolean)}function inv(){return `<h2>🎒 Inventory</h2><div class="tabs"><button id="itab-cards" onclick="invTab('cards')">🐾 Cards & Pets (${S.cards.length})</button><button id="itab-weapons" onclick="invTab('weapons')">⚔️ Weapons (${S.weapons.length})</button><button id="itab-resources" onclick="invTab('resources')">💠 Resources (${Object.keys(S.res).length})</button></div><div id="invcontent"></div>`}
let invCurrent='cards';function invTab(t){invCurrent=t;const root=$('#invcontent');if(!root)return;document.querySelectorAll('[id^="itab-"]').forEach(b=>b.classList.toggle('active',b.id==='itab-'+t));if(t==='cards')root.innerHTML=`<div class="grid">${(()=>{const k={};return allCards().map(c=>{k[c[0]]=(k[c[0]]??-1)+1;return cardItem(c,true,k[c[0]])}).join('')})()||'<div class="empty">Chưa có Card/Pet. Vào Roll để nhận.</div>'}</div>`;if(t==='weapons')root.innerHTML=`<div class="grid">${(()=>{const k={};return allWeapons().map(w=>{k[w[0]]=(k[w[0]]??-1)+1;return weaponItem(w,true,k[w[0]])}).join('')})()||'<div class="empty">Chưa có vũ khí. Vào Roll để nhận.</div>'}</div>`;if(t==='resources')root.innerHTML=`<div class="grid">${Object.entries(S.res).map(([n,v])=>`<div class="item"><div class="emoji">💠</div><h3>${n}</h3><b>${fmt(v)}</b></div>`).join('')}</div>`}
function cardItem(c,owned=false,copy=0){let lock=S.locks['c:'+c[0]];return `<article class="item" onclick="details('card','${c[0]}')"><div class="row between"><span class="emoji">${c[2]}</span><span class="rarity">${c[1]}</span></div><h3>${c[0]}</h3><div class="small muted">${owned?'Sở hữu':'Index'} ${(owned?copyEquipped(c[0],copy):(S.equippedCards||[]).includes(c[0]))?' • Đang dùng':''} ${lock?'🔒':''}</div>${owned?starText(cardStar(c[0],copy))+traitTag('card',c[0])+buffLines(c[0],copy):''}${owned?`<div class="row">${copyEquipped(c[0],copy)?`<button class="primary" onclick="event.stopPropagation();unequipCard('${c[0]}',${copy})">Gỡ</button>`:`<button onclick="event.stopPropagation();equipCard('${c[0]}',null,${copy})">Trang bị</button>`}<button onclick="event.stopPropagation();lockItem('c','${c[0]}')">${lock?'Mở khóa':'Khóa'}</button><button class="danger" onclick="event.stopPropagation();deleteItem('c','${c[0]}')">Xóa 1</button></div>`:''}</article>`}
function weaponItem(w,owned=false,copy=0){let lock=S.locks['w:'+w[0]];return `<article class="item" onclick="details('weapon','${w[0]}')"><div class="row between"><span class="emoji">${w[2]}</span><span class="rarity">${w[1]}</span></div><h3>${w[0]}</h3><div class="small muted">ATK ${fmt(w[3])} • ${owned?'Sở hữu':'Index'} ${S.equippedWeapon===w[0]?' • Đang dùng':''}</div>${owned?starText(S.wstars?.[w[0]]?.[copy]||0)+traitTag('weapon',w[0]):''}${owned?`<div class="row">${S.equippedWeapon===w[0]?`<button class="primary" onclick="event.stopPropagation();unequipWeapon()">Gỡ</button>`:`<button onclick="event.stopPropagation();equipWeapon('${w[0]}')">Trang bị</button>`}<button onclick="event.stopPropagation();lockItem('w','${w[0]}')">${lock?'Mở khóa':'Khóa'}</button><button class="danger" onclick="event.stopPropagation();deleteItem('w','${w[0]}')">Xóa 1</button></div>`:''}</article>`}
function traitTag(kind,name){if(kind==='weapon')return weaponTag(name);const t=S.traits[kind+':'+name];return t?`<div class="trait-tag g-${t.split(' ')[0].toLowerCase()}">💎 ${t}</div>`:''}
function equippedCount(n){return (S.equippedCards||[]).filter(x=>x===n).length}
function unequipCard(n,copy){const i=S.equippedCards.findIndex((x,j)=>x===n&&S.equippedCopy[j]===copy);if(i<0)return;S.equippedCards[i]=null;S.equippedCard=S.equippedCards.find(Boolean)||null;save();toast('Đã gỡ '+n);render()}
function unequipWeapon(){const n=S.equippedWeapon;S.equippedWeapon=null;save();toast('Đã gỡ '+n);render()}
function equipCard(n,slot=null,copy=null){normalizeCardSlots();if(ownedCardCount(n)<=0)return toast('Ông chưa sở hữu '+n+'! Roll hoặc nhận vật phẩm trước nhé.');let idx=slot===null?S.equippedCards.findIndex(x=>!x):slot;if(idx<0){toast('Các slot đã mở đều kín. Gỡ một slot trước nhé.');return}if(idx>=unlockedCardSlots())return toast('Slot '+(idx+1)+' mở ở Lv.'+(idx===2?15:30)+'.');const already=S.equippedCards.filter((x,i)=>x===n&&i!==idx).length;if(already>=ownedCardCount(n))return toast('Không đủ bản sao '+n+' để trang bị nhiều slot.');S.equippedCards[idx]=n;S.equippedCopy[idx]=copy;S.equippedCard=S.equippedCards.find(Boolean)||null;save();toast('Đã trang bị '+n+' vào slot '+(idx+1));render()}function equipWeapon(n){S.equippedWeapon=n;save();toast('Đã trang bị '+n);render()}function setCardSlot(i,n){normalizeCardSlots();if(i>=unlockedCardSlots())return toast('Slot '+(i+1)+' mở ở Lv.'+(i===2?15:30)+'.');if(n){if(ownedCardCount(n)<=0)return toast('Chỉ trang bị được Card/Pet đã sở hữu.');if(S.equippedCards.filter((x,j)=>x===n&&j!==i).length>=ownedCardCount(n))return toast('Không đủ bản sao để trang bị lặp.')}S.equippedCards[i]=n||null;if(S.equippedCopy)S.equippedCopy[i]=null;S.equippedCard=S.equippedCards.find(Boolean)||null;save();render()}function lockItem(t,n){let k=(t==='c'?'c:':'w:')+n;S.locks[k]=!S.locks[k];save();invTab(invCurrent)}function deleteItem(t,n){let k=(t==='c'?'c:':'w:')+n;if(S.locks[k])return toast('Vật phẩm đang khóa!');if(!confirm('Xóa 1 bản sao '+n+'?'))return;let arr=t==='c'?S.cards:S.weapons;let i=arr.indexOf(n);if(i>=0)arr.splice(i,1);if(t==='c'){S.equippedCards=(S.equippedCards||[]).map(x=>x===n?null:x);S.equippedCard=S.equippedCards.find(Boolean)||null;}if(t==='w'&&S.equippedWeapon===n)S.equippedWeapon=null;save();invTab(invCurrent);toast('Đã xóa 1 '+n)}
function rollPage(){return `<h2>🎲 Summon Gate</h2><div class="panel"><p class="muted">Chọn banner. Kết quả được thêm vào Inventory; tài nguyên và pity sẽ được lưu.</p><div class="tabs"><button id="rb-card" onclick="rollTab('card')">Card / Pet</button><button id="rb-lucky" onclick="rollTab('lucky')">Lucky Card</button><button id="rb-weapon" onclick="rollTab('weapon')">Weapon</button><button id="rb-lweapon" onclick="rollTab('lweapon')">Lucky Weapon</button><button id="rb-sweapon" onclick="rollTab('sweapon')">Super Weapon</button></div><div id="rollcontent"></div></div>${autoDelPanel()}<div class="panel"><h3>📜 Lịch sử roll gần đây</h3><div id="rollhistory"></div></div>`}
let rollCurrent='card';const rates={card:[['Common',59],['Rare',20],['Epic',16],['Legendary',4.9],['Mythic',.09],['Divine',.009],['Secret',.001]],lucky:[['Rare',10],['Epic',60],['Legendary',20],['Mythic',9],['Divine',.9],['Secret',.1]],weapon:[['Rare',70],['Epic',29],['Legendary',.9],['Mythic',.1]],lweapon:[['Rare',60],['Epic',38],['Legendary',1.75],['Mythic',.25]],sweapon:[['Rare',10],['Epic',70],['Legendary',19],['Mythic',1]]};const costs={card:[['Red Fragment',250],['Blue Fragment',250],['Silver Coin',25000],['Gold Coin',5000],['Platinum Coin',1000],['Green Crystal',1]],lucky:[['Lucky Card Ticket',1],['Red Fragment',5000],['Blue Fragment',5000],['Purple Fragment',250],['Yellow Fragment',250],['Gold Coin',30000],['Platinum Coin',6000],['Royal Coin',100],['Part of Divinal',10],['Divinal Fragment',1]],weapon:[['Red Fragment',150],['Blue Fragment',150],['Silver Coin',10000],['Gold Coin',1000]],lweapon:[['Purple Fragment',200],['Yellow Fragment',200],['Gold Coin',20000],['Platinum Coin',3000]],sweapon:[['Royal Coin',3]]};function rollTab(t){rollCurrent=t;document.querySelectorAll('[id^="rb-"]').forEach(b=>b.classList.toggle('active',b.id==='rb-'+t));let c=costs[t];$('#rollcontent').innerHTML=`<div class="row"><label>Thanh toán bằng <select id="rollcost">${c.map(([n,v])=>`<option value="${n}">${n} — ${fmt(v)} (có ${fmt(S.res[n]||0)})</option>`).join('')}</select></label><button class="primary" onclick="doRoll(1)">Roll ×1</button><button class="primary" onclick="doRoll(10)">Roll ×10</button><button class="primary" onclick="doRoll(100)">Roll ×100</button><button onclick="openAutoRoll()">🔁 Auto Roll</button></div><p class="small muted">Tỷ lệ: ${rates[t].map(([n,v])=>`${n} ${v}%`).join(' · ')}</p><p class="small muted">Pity hiện tại: ${S.pity[t==='card'?'card':t==='lucky'?'luckyCard':t==='weapon'?'weapon':t==='lweapon'?'luckyWeapon':'superWeapon']||0}</p>${t==='lucky'?'<p class="small">🎟️ Ông có thể chọn Lucky Card Ticket để quay miễn phí</p>':''}<div id="rollresults"></div>`;$('#rollhistory').innerHTML=S.history.slice(0,12).map(x=>`<div class="row between stat"><span>${x.name}</span><span class="muted small">${x.type} • ${x.rarity}</span></div>`).join('')||'<p class="muted">Chưa có lịch sử.</p>'}
function chooseRate(t){let r=rates[t],x=Math.random()*100;for(let [n,p] of r){x-=p;if(x<0)return n}return r[0][0]}function chooseEntity(t,rarity){let arr=t==='weapon'||t==='lweapon'||t==='sweapon'?DB.weapons.filter(w=>w[1]===rarity&&!w[0].includes('Divine Frost')&&!w[0].includes('Crimson Eclipse')&&!w[0].includes('Hoyomi')&&w[0]!=='Gậy Rồng Hỏa'):DB.cards.filter(c=>c[1]===rarity&&!/YOSI|HOYOMI|SQOLI|LY SONG|SUHENG|GEING|YOGOME/.test(c[0]));if(!arr.length)arr=DB.weapons.filter(w=>w[1]==='Legendary'&&!/Divine Frost|Crimson Eclipse|Hoyomi|Gậy Rồng/.test(w[0]));return arr[Math.floor(Math.random()*arr.length)]}
function doRoll(count){let t=rollCurrent,coin=$('#rollcost')?.value||costs[t][0][0],cost=costs[t].find(x=>x[0]===coin)[1]*count;if((S.res[coin]||0)<cost)return toast('Không đủ '+coin+'!');S.res[coin]-=cost;let out=[],gone=0;let key=t==='card'?'card':t==='lucky'?'luckyCard':t==='weapon'?'weapon':t==='lweapon'?'luckyWeapon':'superWeapon';for(let i=0;i<count;i++){S.pity[key]++;let rarity=chooseRate(t);if(t==='card'&&S.pity[key]%700===0)rarity=Math.random()<.5?'Divine':'Legendary';else if(t==='card'&&S.pity[key]%500===0)rarity='Mythic';else if(t==='card'&&S.pity[key]%100===0)rarity='Legendary';if(t==='lucky'&&S.pity[key]%500===0)rarity=Math.random()<.5?'Secret':'Divine';if(t==='weapon'&&S.pity[key]%100===0){let z=Math.random()*100;rarity=z<50?'Legendary':z<70.9?'Rare':z<99.9?'Epic':'Mythic'}else if(t==='weapon'&&S.pity[key]%10===0){let z=Math.random()*100;rarity=z<40?'Epic':z<99?'Rare':z<99.9?'Legendary':'Mythic'}if(t==='lweapon'&&S.pity[key]%300===0)rarity=Math.random()<.25?'Mythic':'Legendary';if(t==='sweapon'&&S.pity[key]%50===0)rarity=Math.random()<.2?'Mythic':'Legendary';let e=chooseEntity(t,rarity);if(!e)continue;rarity=e[1];let isW=['weapon','lweapon','sweapon'].includes(t);let star=0,drop=autoDrop(e[0],rarity);if(isW){if(!drop)S.weapons.push(e[0])}else{star=pullCard(e[0]);if(drop&&star)drop=false;else if(drop)dropLastCard(e[0])}S.history.unshift({name:e[0],rarity,type:t});if(drop){gone++;continue}out.push({star,copy:isW?0:ownedCardCount(e[0])-1,name:e[0],rarity,emoji:e[2],type:isW?'Weapon':'Card/Pet'});}S.history=S.history.slice(0,100);save();$('#rollresults').innerHTML=`<div class="grid ${count>10?'compact':''}">${out.map(x=>`<div class="item">${x.type==='Weapon'?'':(x.star?`<div class="star-tag">${starTag(x.star)}</div>`:'')+buffLines(x.name,x.copy)}<div class="emoji">${x.emoji}</div><div class="rarity">${x.rarity}</div><h3>${x.name}</h3><small class="muted">${x.type}</small></div>`).join('')}</div>`;$('#rollhistory').innerHTML=S.history.slice(0,12).map(x=>`<div class="row between stat"><span>${x.name}</span><span class="muted small">${x.type} • ${x.rarity}</span></div>`).join('');if(gone)$('#rollresults').insertAdjacentHTML('afterbegin',`<p class="small muted">🗑️ Đã tự xoá ${gone} món</p>`);toast(`Roll x${count}: nhận ${out.length} vật phẩm${gone?`, xoá ${gone}`:''}`);return {out,gone}}
function winterPage(){
 const snow=S.res['Snowflake']||0;
 return `<section class="panel hero winter-hero"><div class="rarity">❄️ CHRISTMAS EVENT • BANNER 1 & 2</div><h1>Christmas Event — Trùm Băng Kiếm Yosi</h1><p>Ice Trial • Yosi Event Spin • Hoyomi Cyberpunk Christmas • Weapon Spin • Snowflake Shop</p><div class="row between"><b>❄️ Snowflake Tokens: ${fmt(snow)}</b><b>Yosi Pity: ${S.pity.winter||0}/500</b></div><div class="row"><button onclick="openSettings()">🎁 Nhập code trong Cài đặt</button></div></section>
 <div class="panel"><h2>🏔️ Ice Trial — Boss Yosi</h2><p>Khu 1: Lv.10–100 (Boss giảm sức mạnh) • Khu 2: Lv.100+ (Boss chuẩn).</p><div class="row"><button class="primary" onclick="startIceTrial(1)">Vào Ice Trial • Khu 1</button><button class="primary" onclick="startIceTrial(2)">Vào Ice Trial • Khu 2</button></div><p class="small muted">Thưởng hoàn thành: 50–90 Snowflake Tokens mỗi lượt.</p></div>
 <div class="panel"><h2>🎁 Banner 1 — Yosi Event Spin</h2><p>150 Snowflake / roll • Pity 500: 30% Yosi Card, 20% Yosi Pet, 50% Mythic Card/Pet ngẫu nhiên.</p><div class="row"><button class="primary" onclick="christmasRoll('yosi')">Roll Yosi ×1 (150)</button><button onclick="christmasRoll('yosi',10)">Roll ×10 (1.500)</button><button onclick="christmasRoll('yosi',100)">Roll ×100 (15.000)</button><button onclick="openAutoRoll('yosi')">🔁 Auto</button></div><p class="small">79% vật phẩm thường • 17% vật phẩm khá • 2,5% Băng Đô Đai Băng • 1,25% Yosi Card • 0,25% Yosi Pet.</p></div>
 <div class="panel"><h2>⚡ Banner 2 — Hoyomi Event Spin</h2><p>250 Snowflake / roll • 69% thường • 19% nguyên liệu/mảnh hiếm • 11% Mũ Noel & Sừng Nai • 0,85% Hoyomi Weapon • 0,15% Hoyomi Pet.</p><div class="row"><button class="primary" onclick="christmasRoll('hoyomi')">Roll Hoyomi ×1 (250)</button><button onclick="christmasRoll('hoyomi',10)">Roll ×10 (2.500)</button><button onclick="christmasRoll('hoyomi',100)">Roll ×100 (25.000)</button><button onclick="openAutoRoll('hoyomi')">🔁 Auto</button></div></div>
 <div class="panel"><h2>⚔️ Christmas Weapon Spin</h2><p>100 Snowflake / roll. Không đổi Fragment ở banner này.</p><p class="small">79% vũ khí Rare/Epic • 15% nguyên liệu hiếm • 5% Divine Frost Bow • 0,5% Yosi Skin • 0,5% Crimson Eclipse Katana.</p><div class="row"><button class="primary" onclick="christmasRoll('weapon')">Weapon Roll ×1 (100)</button><button onclick="christmasRoll('weapon',10)">Roll ×10 (1.000)</button><button onclick="christmasRoll('weapon',100)">Roll ×100 (10.000)</button><button onclick="openAutoRoll('weapon')">🔁 Auto</button></div></div>
 <div class="panel"><h2>🔁 Fragment Swap</h2><p>500 Yellow hoặc 500 Purple Fragments đổi 1 Event Roll; tối đa 50 lần mỗi 12 giờ.</p><div class="row"><button onclick="swapEvent('Yellow Fragment')">Đổi 1 vé bằng 500 Yellow</button><button onclick="swapEvent('Purple Fragment')">Đổi 1 vé bằng 500 Purple</button></div><p class="small muted">Vé đổi dùng cho Yosi/Hoyomi Event Spin, không dùng cho Weapon Spin. Đổi theo lựa chọn ở nút bên dưới.</p><div class="row"><button onclick="swapMode='yosi';toast('Vé Fragment sẽ dùng cho banner Yosi')">Chọn Yosi</button><button onclick="swapMode='hoyomi';toast('Vé Fragment sẽ dùng cho banner Hoyomi')">Chọn Hoyomi</button><b>Đã đổi: ${(S.flags?.swapCount||0)}/50</b></div></div>
 <div class="panel"><h2>🛍️ Snowflake Token Shop</h2><div class="grid"><article class="item"><div class="emoji">🧣</div><h3>Băng Đô Đai Băng</h3><p>+50% Melee ATK • +75% Skill ATK • Melee Slow 10%/0,5s.</p><b>40.000 Tokens</b><button onclick="buyWinterShop('Ice Headband & Sash',40000)">Mua</button></article><article class="item"><div class="emoji">❄️</div><h3>Yosi Card — Secret</h3><p>Yosi Card có Active CD 25s.</p><b>75.000 Tokens</b><button onclick="buyWinterCard('YOSI (CARD)',75000)">Mua</button></article><article class="item"><div class="emoji">🎄</div><h3>Mũ Noel & Sừng Nai</h3><p>+30% Speed • +50% Melee ATK • +25% Max HP.</p><b>Giá chưa chỉ định</b><button onclick="toast('Giá vật phẩm này chưa được quy định trong bản thiết kế')">Chưa mở bán</button></article><article class="item"><div class="emoji">🌀</div><h3>Hoyomi Weapon</h3><p>Vũ khí Mythic Event.</p><b>90.000 Tokens</b><button onclick="buyWinterWeapon('Hoyomi Weapon',90000)">Mua</button></article><article class="item"><div class="emoji">🎁</div><h3>Hoyomi — Secret Pet</h3><p>Chỉ số và skill theo thiết kế event.</p><b>175.000 Tokens</b><button onclick="buyWinterCard('HOYOMI (PET)',175000)">Mua</button></article><article class="item"><div class="emoji">🎲</div><h3>Rương tài nguyên</h3><p>Ngẫu nhiên Coins / nguyên liệu.</p><b>1.000 Tokens</b><button onclick="buyWinterChest()">Mua rương</button></article></div><p class="small muted">Yosi Pet không bán trong Shop; chỉ nhận từ Yosi Event Spin. Hoyomi shop price is 175.000 as specified.</p></div>${autoDelPanel()}<div id="winterresult"></div>`
}
let swapMode='yosi';
function winterClaimCode(code){S.flags=S.flags||{};S.flags.codes=S.flags.codes||{};if(!['Y0s1sk1n','Bladeofthemoonshape'].includes(code))return toast('Code không hợp lệ');if(S.flags.codes[code])return toast('Code đã được dùng');S.flags.codes[code]=true;S.res['Snowflake']=(S.res['Snowflake']||0)+1000;save();render();toast('Redeem thành công: +1.000 Snowflake Tokens');}
function swapEvent(fragment){S.flags=S.flags||{};let now=Date.now(),last=S.flags.swapResetAt||now;if(now-last>=12*60*60*1000){S.flags.swapCount=0;S.flags.swapResetAt=now;}if((S.flags.swapCount||0)>=50)return toast('Đã đạt giới hạn 50 lần đổi trong 12 giờ');if((S.res[fragment]||0)<500)return toast('Cần 500 '+fragment);S.res[fragment]-=500;S.flags.swapCount=(S.flags.swapCount||0)+1;S.flags.swapResetAt=S.flags.swapResetAt||now;S.res['Event Roll Ticket']=(S.res['Event Roll Ticket']||0)+1;save();toast('Đã đổi 1 Event Roll Ticket. Chọn banner Yosi/Hoyomi rồi dùng vé.');}
function christmasRoll(banner,count=1){count=Math.max(1,Math.min(100,count));let cost=banner==='yosi'?150:banner==='hoyomi'?250:100;let total=cost*count;let ticket=S.res['Event Roll Ticket']||0;let need=count;if(banner!=='weapon'&&ticket>=need){S.res['Event Roll Ticket']-=need;}else{if((S.res['Snowflake']||0)<total)return toast('Không đủ Snowflake Tokens');S.res['Snowflake']-=total;}
 let results=[];for(let i=0;i<count;i++){let r=Math.random()*100,name='',type='resource',rarity='Event',star=0;if(banner==='yosi'){S.pity.winter=(S.pity.winter||0)+1;if(S.pity.winter%500===0){let p=Math.random()*100;if(p<30)name='YOSI (CARD)';else if(p<50)name='YOSI (PET)';else{name=DB.cards.filter(c=>c[1]==='Mythic')[Math.floor(Math.random()*DB.cards.filter(c=>c[1]==='Mythic').length)][0]};type='card';star=pullCard(name);}else if(r<79){let pool=['Silver Coin','Gold Coin','Red Fragment','Blue Fragment','Green Crystal'];name=pool[Math.floor(Math.random()*pool.length)];S.res[name]=(S.res[name]||0)+(name.includes('Coin')?5000:25);type='resource';}else if(r<96){let pool=['Yellow Fragment','Purple Fragment','Trait Stone: Green Jade'];name=pool[Math.floor(Math.random()*pool.length)];S.res[name]=(S.res[name]||0)+(name.includes('Fragment')?5+Math.floor(Math.random()*11):1);type='resource';}else if(r<98.5){name='Ice Headband & Sash';S.res[name]=(S.res[name]||0)+1;type='item';}else if(r<99.75){name='YOSI (CARD)';star=pullCard(name);type='card';}else{name='YOSI (PET)';star=pullCard(name);type='card';}}
 else if(banner==='hoyomi'){S.pity.hoyomi=(S.pity.hoyomi||0)+1;if(r<69){let pool=['Silver Coin','Gold Coin','Red Fragment','Blue Fragment'];name=pool[Math.floor(Math.random()*pool.length)];S.res[name]=(S.res[name]||0)+(name.includes('Coin')?5000:25);type='resource';}else if(r<88){let pool=['Yellow Fragment','Purple Fragment','Trait Stone: Green Jade'];name=pool[Math.floor(Math.random()*pool.length)];S.res[name]=(S.res[name]||0)+(name.includes('Fragment')?5+Math.floor(Math.random()*11):1);type='resource';}else if(r<99){name='Hoyomi Christmas Hat & Antlers';S.res[name]=(S.res[name]||0)+1;type='item';}else if(r<99.85){name='Hoyomi Weapon';S.weapons.push(name);type='weapon';}else{name='HOYOMI (PET)';star=pullCard(name);type='card';}}
 else {if(r<79){let pool=DB.weapons.filter(w=>['Rare','Epic'].includes(w[1])&&!/Divine Frost|Crimson Eclipse|Hoyomi Weapon/.test(w[0]));let w=pool[Math.floor(Math.random()*pool.length)];name=w[0];S.weapons.push(name);type='weapon';rarity=w[1];}else if(r<94){name='Rare Upgrade Material';S.res['Trait Stone: Green Jade']=(S.res['Trait Stone: Green Jade']||0)+1;type='resource';}else if(r<99){name='Divine Frost Bow';S.weapons.push(name);type='weapon';rarity='Legendary';}else if(r<99.5){name='Yosi Christmas Skin';S.res[name]=(S.res[name]||0)+1;type='item';}else{name='Crimson Eclipse Katana';S.weapons.push(name);type='weapon';rarity='Mythic';}}
 let gone=false;if(type==='weapon'){if(autoDrop(name,rarity)){S.weapons.splice(S.weapons.lastIndexOf(name),1);gone=true}}else if(type==='card'&&!star){const c=DB.cards.find(x=>x[0]===name);if(c&&autoDrop(name,c[1])){dropLastCard(name);gone=true}}results.push({name,type,rarity,star,gone});S.history.unshift({name,rarity,type:'Christmas '+banner});}
 S.history=S.history.slice(0,100);save();let root=$('#winterresult');if(root)root.innerHTML=`<div class="rollresult"><div class="rarity">CHRISTMAS EVENT RESULT</div>${results.map(x=>`<p><b>${x.name}</b> ${x.star?starTag(x.star):''} <span class="muted small">${x.rarity}${x.gone?' • 🗑️ đã xoá':''}</span></p>`).join('')}<p>Snowflake còn: ${fmt(S.res['Snowflake']||0)}</p></div>`;renderResources();toast('Christmas Roll ×'+count+' hoàn tất');return results}
function buyWinterShop(item,price){if((S.res['Snowflake']||0)<price)return toast('Không đủ Snowflake Tokens');S.res['Snowflake']-=price;S.res[item]=(S.res[item]||0)+1;save();toast('Đã mua '+item);}
function buyWinterCard(name,price){if((S.res['Snowflake']||0)<price)return toast('Không đủ Snowflake Tokens');if(name==='YOSI (PET)')return toast('Yosi Pet không bán trong Shop');S.res['Snowflake']-=price;S.cards.push(name);save();toast('Đã mua '+name);}
function buyWinterWeapon(name,price){if((S.res['Snowflake']||0)<price)return toast('Không đủ Snowflake Tokens');S.res['Snowflake']-=price;S.weapons.push(name);save();toast('Đã mua '+name);}
function buyWinterChest(){if((S.res['Snowflake']||0)<1000)return toast('Cần 1.000 Snowflake');S.res['Snowflake']-=1000;let n=['Silver Coin','Gold Coin','Red Fragment','Blue Fragment','Trait Stone: Green Jade'][Math.floor(Math.random()*5)];S.res[n]=(S.res[n]||0)+(n.includes('Coin')?10000:25);save();toast('Rương nhận được: '+n);}
function startIceTrial(area){if(S.player.level<10)return toast('Ice Trial yêu cầu Lv.10+');if(area===2&&S.player.level<100)return toast('Khu 2 yêu cầu Lv.100+');startCombat('Ice Trial Boss Yosi Khu '+area);setTimeout(()=>{if(S.activePage==='game'&&enemies.length){let b=enemies[0];b.name='BOSS YOSI';b.boss=true;b.hp=area===1?(Math.max(1200,S.player.level*250))*10:(Math.max(10000,S.player.level*900))*10;b.max=b.maxHp=b.hp;b.damage=area===1?Math.max(25,S.player.level*2):Math.max(100,S.player.level*8);b.emoji='❄️';}},50);}
function traitPage(){return `<h2>💎 Trait Forge</h2><div class="panel" id="traitinfo"></div><div class="tabs"><button id="ttab-card" onclick="traitTab('card')">🐾 Cards & Pets</button><button id="ttab-weapon" onclick="traitTab('weapon')">⚔️ Weapons</button></div><div id="traitgrid"></div>`}
let traitSel={kind:'card',name:null,stone:null,last:''};
function traitTab(k){traitSel.kind=k;traitSel.name=null;traitSel.last='';traitSelects()}
function traitPick(i){const x=traitItems()[i];if(!x)return;traitSel.name=x[0];traitSel.last='';traitSelects();$('#traitinfo')?.scrollIntoView({behavior:'smooth',block:'start'})}
function traitItems(){const arr=traitSel.kind==='card'?allCards():allWeapons();return [...new Map(arr.map(x=>[x[0],x])).values()]}
const stones={'Trait Stone: Fire Jade':{label:'Thạch Hoả Bích',rates:[['Common',65],['Rare',25],['Epic',9],['Legendary',1]]},'Trait Stone: Green Jade':{label:'Thạch Ngọc Lục',rates:[['Common',15],['Rare',45],['Epic',30],['Legendary',9.5],['Unique',.5]]},'Trait Stone: Darkened':{label:'Thạch Hắc Hoá',rates:[['Rare',10],['Epic',40],['Legendary',42],['Unique',8]]}};const traitDefs={Common:['ATK +3%','Melee ATK +4%','Max HP +5%','Skill CD -1.5%'],Rare:['ATK +7%','Melee ATK +9%','Max HP +10%','Skill CD -3%'],Epic:['ATK +15%','Melee ATK +18%','Max HP +20%','Skill CD -5%'],Legendary:['ATK +30%','Melee ATK +35%','Max HP +40%','Skill CD -8%'],Unique:['God Divinal: ATK +45%, HP +45%, Skill CD -10%, Luck +0.5%','Abyssal Slayer: Melee ATK +55%, Vampirism +10%, +20% true damage vs bosses','Chrono Overlord: Skill CD -12%, Dash CD -20%, Speed +25%, 15% reset skill','Monarch of Wealth: Team ATK +30%, Coin +35%, fragment drop +15%']};function traitSelects(){const root=$('#traitgrid');if(!root)return;const k=traitSel.kind,arr=traitItems();if(!arr.some(x=>x[0]===traitSel.name))traitSel.name=arr[0]?.[0]||null;
 document.querySelectorAll('[id^="ttab-"]').forEach(b=>b.classList.toggle('active',b.id==='ttab-'+k));
 root.innerHTML=`<div class="grid">${arr.map((x,i)=>{const on=k==='card'?equippedCount(x[0]):S.equippedWeapon===x[0];return `<article class="item ${x[0]===traitSel.name?'picked':''}" onclick="traitPick(${i})"><div class="row between"><span class="emoji">${x[2]}</span><span class="rarity">${x[1]}</span></div><h3>${x[0]}</h3><div class="small muted">${on?'Đang dùng':''}</div>${traitTag(k,x[0])||'<div class="small muted">Chưa có Trait</div>'}</article>`}).join('')||'<div class="empty">Chưa có vật phẩm. Vào Roll để nhận.</div>'}</div>`;showTraitInfo()}
function showTraitInfo(){const box=$('#traitinfo');if(!box)return;const n=traitSel.name;if(!n){box.innerHTML='<b>Chưa có vật phẩm trong nhóm này.</b>';return}
 if(!traitSel.stone||!(S.res[traitSel.stone]>0))traitSel.stone=Object.keys(stones).find(k=>S.res[k]>0)||Object.keys(stones)[0];
 const t=S.traits[traitSel.kind+':'+n];
 box.innerHTML=`<h3>Đang chọn: ${n}</h3>${t?`<div class="trait-live">${t.split(' — ')[0]} • ${traitEffectText(t)}</div>`:'<p class="muted">Chưa có Trait</p>'}<div class="row wrap" style="margin-top:8px"><select id="traitstone" onchange="traitSel.stone=this.value">${Object.entries(stones).map(([key,v])=>`<option value="${key}" ${key===traitSel.stone?'selected':''}>${v.label} — còn ${S.res[key]||0}</option>`).join('')}</select><button class="primary" onclick="rollTrait()">Tẩy Trait</button></div>${traitSel.last}<p class="small muted">Trait lưu riêng từng món. ATK, HP, hồi chiêu của mọi món đang mặc đều cộng dồn.</p>`}
function traitEffectText(trait){if(!trait)return 'Chưa có hiệu ứng';let t=trait.toLowerCase();if(t.includes('god divinal'))return 'Hiệu lực: ATK +45%, HP +45%, hồi chiêu skill -10%, Luck +0.5%';if(t.includes('abyssal slayer'))return 'Hiệu lực: Melee ATK +55%, Vampirism +10%, +20% sát thương chuẩn với boss';if(t.includes('chrono overlord'))return 'Hiệu lực: Skill CD -12%, Dash CD -20%, tốc chạy +25%, 15% cơ hội reset skill';if(t.includes('monarch of wealth'))return 'Hiệu lực: Team ATK +30%, Coin +35%, tỉ lệ rơi fragment/Part of Divinal +15%';return 'Hiệu lực: '+trait.split('—').slice(1).join('—').trim();}
function evoK(key){return S.evo?.[key]&&/^(Legendary|Unique)/.test(S.traits[key]||'')?1.25:1} function traitMultiplier(kind,name,stat){const r=traitMultiplierRaw(kind,name,stat);return 1+(r-1)*evoK(kind+':'+name)} function traitMultiplierRaw(kind,name,stat){let tr=S.traits[kind+':'+name]||'',m=tr.match(/(ATK|Melee ATK) \+(\d+(?:\.\d+)?)%/i);if(stat==='atk'&&m&&(!/Melee ATK/i.test(m[1])))return 1+Number(m[2])/100;if(stat==='melee'&&m&&/Melee ATK/i.test(m[1]))return 1+Number(m[2])/100;if(stat==='atk'&&/god divinal/i.test(tr))return 1.45;if(stat==='melee'&&/abyssal slayer/i.test(tr))return 1.55;return 1;}
function rollTrait(){const k=traitSel.kind,n=traitSel.name,stone=$('#traitstone')?.value;if(!n)return toast('Chưa có vật phẩm để tẩy!');if((S.res[stone]||0)<1)return toast('Không đủ '+stones[stone].label+'!');traitSel.stone=stone;S.res[stone]--;let r=stones[stone].rates,x=Math.random()*100,grade=r[r.length-1][0];for(let [g,p] of r){x-=p;if(x<0){grade=g;break}}let opts=traitDefs[grade],trait=opts[Math.floor(Math.random()*opts.length)];S.traits[k+':'+n]=grade+' — '+trait;applyAccHp();save();traitSel.last=`<div class="rollresult trait-result"><div class="rarity">KẾT QUẢ TẨY TRAIT</div><h3>${grade}</h3><p>${trait}</p></div>`;traitSelects();toast('Đã lưu Trait '+grade+' cho '+n)}
function indexPage(){return `<h2>📚 Index / Encyclopedia</h2><div class="row"><input id="indexsearch" placeholder="Tìm Card, Pet, Weapon..." oninput="renderIndex()"><select id="indexfilter" onchange="renderIndex()"><option>All</option><option>Common</option><option>Rare</option><option>Epic</option><option>Legendary</option><option>Mythic</option><option>Divine</option><option>Secret</option></select><select id="indextype" onchange="renderIndex()"><option value="all">Tất cả</option><option value="card">Card/Pet</option><option value="weapon">Weapon</option></select></div><div id="indexcontent" class="grid" style="margin-top:12px"></div>`}function renderIndex(){let q=($('#indexsearch')?.value||'').toLowerCase(),f=$('#indexfilter')?.value||'All',t=$('#indextype')?.value||'all',html='';if(t!=='weapon')html+=DB.cards.filter(c=>(f==='All'||c[1]===f)&&c[0].toLowerCase().includes(q)).map(c=>cardItem(c,false)).join('');if(t!=='card')html+=DB.weapons.filter(w=>(f==='All'||w[1]===f)&&w[0].toLowerCase().includes(q)).map(w=>weaponItem(w,false)).join('');$('#indexcontent').innerHTML=html||'<div class="empty">Không tìm thấy vật phẩm.</div>'}
function details(t,n){let e=t==='card'?DB.cards.find(x=>x[0]===n):DB.weapons.find(x=>x[0]===n);if(!e)return;$('#modalbody').innerHTML=t==='card'?`<div class="emoji">${e[2]}</div><h2>${e[0]}</h2><div class="rarity">${e[1]}</div><p>${e[3]}</p><p class="muted">${e[4]}</p><p>Đang sở hữu: ${S[t==='card'?'cards':'weapons'].filter(x=>x===n).length}</p><p class="small muted">Đây là trang tra cứu. Muốn nhận vật phẩm, hãy dùng hệ thống Roll.</p>`:`<div class="emoji">${e[2]}</div><h2>${e[0]}</h2><div class="rarity">${e[1]}</div><p><b>ATK: ${fmt(e[3])}</b></p><p>${e[4]}</p><p>${e[5]}</p><p>Đang sở hữu: ${S.weapons.filter(x=>x===n).length}</p><p class="small muted">Đây là trang tra cứu. Muốn nhận vật phẩm, hãy dùng hệ thống Roll.</p>`;$('#modal').showModal()}function closeModal(){$('#modal').close()}
function openSettings(){
  $('#modalbody').innerHTML=`<div class="settings-modal"><div class="settings-icon">⚙️</div><h2>Cài đặt</h2><p class="muted">Quản lý dữ liệu trò chơi trên thiết bị này.</p><div class="settings-action"><div><b>Reset All</b><p class="small muted">Xóa toàn bộ tiến trình, vật phẩm, tài nguyên, pity và cài đặt lưu; đưa game về lúc mới bắt đầu.</p></div><button class="danger" onclick="confirmResetAll()">Reset All</button></div></div>`;
  $('#modal').showModal();
}
function confirmResetAll(){
  $('#modalbody').innerHTML=`<div class="settings-modal"><div class="settings-icon">⚠️</div><h2>Reset toàn bộ game?</h2><p>Thao tác này sẽ xóa <b>toàn bộ save hiện tại</b> trên thiết bị và không thể hoàn tác.</p><p class="small muted">Sau khi xác nhận, game sẽ tải lại từ đầu với dữ liệu mặc định.</p><div class="row settings-buttons"><button onclick="openSettings()">Hủy</button><button class="danger" onclick="resetAllGame()">Xóa save & chơi lại</button></div></div>`;
}
function resetAllGame(){
  try{['fr-save','fr-save-sandbox','fr-sandbox'].forEach(k=>localStorage.removeItem(k));}catch(e){toast('Không thể xóa save trên trình duyệt này.');return;}
  if(gameTimer){cancelAnimationFrame(gameTimer);gameTimer=null;}
  location.reload();
}
function addItem(t,n){(t==='card'?S.cards:S.weapons).push(n);save();toast('Đã thêm '+n);render()}
let gameTimer=null,keys={},enemies=[],lastFrame=0,ctx,canvas,modeName='Island',combatLog=[],lastAutoAttack=0,lastAutoSkill=0,lastDash=0,lastSkill=0,lastAttack=0;
let fx=[],floaters=[],facing={x:1,y:0},joy={active:false,x:0,y:0,pid:null},playerAnim={swing:0,dash:0,hit:0},waveKills=0,lastNaturalRegen=0;
function gamePage(){normalizeCardSlots();let slots=(S.equippedCards||[S.equippedCard]).slice(0,unlockedCardSlots());return `<h2>🎮 ${modeName} • Action Combat</h2><div class="panel combat-hud"><div class="combat-toggles"><label><input type="checkbox" id="autoattack"> Auto Attack</label><label><input type="checkbox" id="autoskill"> Auto Skill</label><label><input type="checkbox" id="automove"> Auto Move</label><label><input type="checkbox" id="autolock" checked> Auto Lock</label></div><div id="statusfx" class="status-fx"><span class="muted small">Trạng thái sẽ hiện tại đây</span></div></div><div class="combat-stage"><canvas id="world" width="900" height="520"></canvas><button class="hud-exit" onclick="askExit()">🚪 Thoát</button>${modeName==='Island'?`<button class="hud-pause" id="pausebtn" onclick="togglePause()">${userPaused?'▶ Chơi tiếp':'⏸ Tạm dừng'}</button><div class="pause-veil" id="pauseveil" style="display:${userPaused?'flex':'none'}">⏸ ĐANG TẠM DỪNG</div>`:''}<div class="stage-label"><span>⚔ ${modeName}</span><span id="enemycount">Địch: ${enemies.length}</span></div><div class="player-corner-hud" id="playercornerhp"><b>Lv.${S.player.level} • HP</b><div class="bar hpbar"><span id="hpbar" style="width:${S.player.hp/S.player.maxHp*100}%"></span></div><small id="hptext">${Math.ceil(S.player.hp)}/${S.player.maxHp}</small><div class="bar shieldbar" id="shieldwrap"><span id="shieldbar"></span></div><small id="shieldtext">Khiên ảo 0</small></div><div class="combat-cd-corner-hud" id="combatcornercd">${slots.map((n,i)=>{let c=DB.cards.find(x=>x[0]===n);return c&&c[4]!=='Passive'&&!['SOLYA','AKIO'].includes(n)?`<span class="corner-cd" title="${n}" id="cornerpetcd-${i}"><span>${c[2]}</span><b>0</b></span>`:''}).join('')}</div><div class="gameover-overlay" id="gameoveroverlay" style="display:none"><div class="gameover-card"><h2>💫 Bạn đã bị hạ</h2><p id="checkpointtext">Chọn điểm bắt đầu lại.</p><button class="primary" onclick="restartAtCheckpoint()">↻ Chơi lại từ checkpoint</button><button onclick="exitCombat()">Thoát về Menu</button></div></div></div><div class="combat-controls"><div class="joystick-wrap"><div class="joystick" id="joystick" aria-label="Joystick di chuyển"><div class="joy-ring"></div><div class="joy-thumb" id="joythumb"></div></div><small>GIỮ & KÉO ĐỂ DI CHUYỂN</small></div><div class="combat-actions"><button class="action-btn attack-btn" onclick="attack()"><span>⚔️</span><b>Đánh thường</b><small id="attackhint">Weapon • CD</small></button><button class="action-btn skill-btn" onclick="useSkill()"><span>✦</span><b>Skill nhanh</b><small id="skillhint">Active sẵn sàng • tự chọn slot</small></button><button class="action-btn dash-btn" onclick="dash()"><span>➤</span><b>Dash</b><small id="dashhint">CD 3,5s</small></button></div></div><div class="row between combat-bottom"><button onclick="spawnWave()" ${modeName.includes('Trial')||modeName.includes('Raid Boss')?'disabled':''}>＋ Gọi wave</button><button onclick="askExit()">🚪 Thoát combat</button><span class="muted small">WASD / phím mũi tên / joystick</span></div><div id="combatlog" class="combat-log small">${combatLog.slice(-4).join('<br>')}</div></div>`}
function moveKey(k,v){keys[k]=!!v}
function pressAction(e,kind){if(e&&e.currentTarget)e.currentTarget.classList.add('pressed');setTimeout(()=>document.querySelectorAll('.action-btn.pressed').forEach(b=>b.classList.remove('pressed')),120);}
function setupJoystick(){const j=$('#joystick'),thumb=$('#joythumb');if(!j||!thumb)return;j.style.touchAction='none';j.style.userSelect='none';j.onpointerdown=e=>{e.preventDefault();joy.active=true;joy.pid=e.pointerId;try{j.setPointerCapture(e.pointerId)}catch(_){}updateJoy(e)};j.onpointermove=e=>{if(joy.active&&e.pointerId===joy.pid){e.preventDefault();updateJoy(e)}};const end=e=>{if(!joy.active||e.pointerId!==joy.pid)return;joy.active=false;joy.x=joy.y=0;thumb.style.transform='translate(-50%,-50%)';};j.onpointerup=end;j.onpointercancel=end;j.onlostpointercapture=()=>{joy.active=false;joy.pid=null;joy.x=joy.y=0;thumb.style.transform='translate(-50%,-50%)'};j.ontouchmove=e=>e.preventDefault();}
function updateJoy(e){const j=$('#joystick'),r=j.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,max=r.width*.31;let dx=e.clientX-cx,dy=e.clientY-cy,l=Math.hypot(dx,dy);if(l>max){dx=dx/l*max;dy=dy/l*max}joy.x=dx/max;joy.y=dy/max;$('#joythumb').style.transform=`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))`;if(Math.hypot(joy.x,joy.y)>.16){facing.x=joy.x/Math.hypot(joy.x,joy.y);facing.y=joy.y/Math.hypot(joy.x,joy.y)}}
function logCombat(t){combatLog.push(t);combatLog=combatLog.slice(-10);let e=$('#combatlog');if(e)e.innerHTML=combatLog.slice(-4).join('<br>')}
function exitCombat(){runInfo=null;gameOver=false;enemies=[];fx=[];floaters=[];waveNumber=0;trialWaves=0;modeName='Island';if(gameTimer)cancelAnimationFrame(gameTimer);gameTimer=null;joy.active=false;S.activePage='home';save();render()}
function handlePlayerDeath(){if(gameOver)return;if(runInfo)return runDeath();gameOver=true;enemies=[];joy.active=false;const checkpoint=Math.floor(Math.max(0,waveNumber)/10)*10;if(modeName==='Island'){S.islandWave=Math.max(1,checkpoint);save()}const box=$('#gameoveroverlay'),txt=$('#checkpointtext');if(txt)txt.textContent=`Đã tới wave ${waveNumber}. Chơi lại từ wave ${checkpoint} (mốc 0 / 10 / 20 / 30...).`;if(box)box.style.display='flex';logCombat('Bạn bị hạ. Chọn restart để tiếp tục từ checkpoint.');}
function restartAtCheckpoint(){const checkpoint=Math.floor(Math.max(0,waveNumber)/10)*10;lastNaturalRegen=0;gameOver=false;waveNumber=Math.max(0,checkpoint-1);trialWaves=checkpoint;S.player.hp=S.player.maxHp;S.player.shield=0;S.player.burnUntil=0;S.player.poisonUntil=0;S.player.slowUntil=0;S.player.stunUntil=0;S.player.x=WW/2;S.player.y=WH/2;resetEvent();clearHazards();enemies=[];fx=[];floaters=[];const box=$('#gameoveroverlay');if(box)box.style.display='none';spawnWave();if(gameTimer)cancelAnimationFrame(gameTimer);lastFrame=performance.now();gameTimer=requestAnimationFrame(loop);toast(`Bắt đầu lại từ wave ${waveNumber}`)}
function closestEnemy(max=Infinity){let p=S.player;return enemies.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<=max).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]||null}
function addFx(o){fx.push({...o,age:0});if(fx.length>180)fx=fx.slice(-180)}function floatText(x,y,text,color='#fff2a6'){floaters.push({x,y,text,color,age:0});if(floaters.length>50)floaters.shift()}
function damageEnemy(e,d,color='#ffd36a',knock=0){if(!e||!enemies.includes(e)||e.air)return;const now=performance.now();if(e.vulnUntil>now)d*=1+(e.vulnBonus||.05);if(e.lanternUntil>now)d*=1.1;if(e.goldUntil>now&&!dotting&&!chaining)d*=1.3;if(e.boss&&hasTrait(/abyssal slayer/i))d*=1.2;{const b=wb();d*=1+b.pen;if(e.hp<(e.max||e.maxHp||0)*.4)d*=1+b.exec}const vamp=vampireStat()/100*(dotting||chaining?0:petFlag?.1:ownHit||ownShot?1:0); if(vamp>0){const heal=Math.min(S.player.maxHp-S.player.hp,Math.min(d,Math.max(0,e.hp))*vamp);S.player.hp+=heal;if(heal>0)floatText(S.player.x,S.player.y-25,'+'+fmt(heal),'#ff9ab6')}e.hp-=d;e.hit=.16;floatText(e.x,e.y-(e.boss?35:20),`-${fmt(d)}`,color);addFx({type:'burst',x:e.x,y:e.y,color,r:8});if(knock){let dx=e.x-S.player.x,dy=e.y-S.player.y,l=Math.hypot(dx,dy)||1;e.x+=dx/l*knock;e.y+=dy/l*knock}if(e.hp<=0)killEnemy(e)}
let weaponShotCount=0;const weaponShotCounts=Object.create(null);
function attack(){
 const now=performance.now(),w=DB.weapons.find(x=>x[0]===S.equippedWeapon),speed=w?parseFloat((w[4].match(/[0-9]+(?:[.,][0-9]+)?/)||['1.5'])[0].replace(',','.')):1.5;
 if(now-lastAttack<Math.max(260,speed*1000*(1-wb().spd)*(1-gearSum('aspd')/100)))return;lastAttack=now;playerAnim.swing=.32;
 const p=S.player,name=w?.[0]||'Unarmed',desc=w?.[4]||'Melee',melee=!w||/Melee/.test(desc),magic=/Magic/.test(desc),ranged=/Ranged/.test(desc);weaponShotCount++;weaponShotCounts[name]=(weaponShotCounts[name]||0)+1;
 const range=melee?((/Twin Daggers/.test(name)?66:/Hammer/.test(name)?105:/Greatsword/.test(name)?120:/Katana/.test(name)?105:/Hoyomi/.test(name)?112:/Spear/.test(name)?145:90)):(ranged?((/Steam Mini-Cannon/.test(name)?360:/Arc-Bolt Rifle/.test(name)?504:/Flintlock Pistol/.test(name)?270:/Divine Frost Bow/.test(name)?180:/Zephyr Wind Bow/.test(name)?450:/Hunter’s Wooden Bow/.test(name)?324:240)):(/Void Nebula Staff/.test(name)?396:/Volt Spark Staff/.test(name)?360:/Apprentice Wooden Staff/.test(name)?288:/Shadow Feather Fan/.test(name)?180:260));
 let target=closestEnemy(range);if(target&&($('#autolock')?.checked||Math.hypot(target.x-p.x,target.y-p.y)<range)){let dx=target.x-p.x,dy=target.y-p.y,l=Math.hypot(dx,dy)||1;facing={x:dx/l,y:dy/l}}
 if(name==='Crimson Eclipse Katana'){p.vampUntil=Math.max(p.vampUntil||0,now+1300);p.vampRate=.10;}const d=meleeAtk(null)*(w?1:1.25),ang=Math.atan2(facing.y,facing.x);
 if(melee){
  let arc=.9,reach=range,hit=[];let color='#fff0a3';
  if(name==='Gậy Rồng Hỏa'){arc=Math.PI;reach=3.5*M+14;color='#ff8b2e';addFx({type:'ring',x:p.x,y:p.y,color,r:reach,life:.4});}
  else if(/Twin Daggers/.test(name)){arc=1.15;color='#b9f7ff';for(let j of [-1,1])addFx({type:'slash',x:p.x+facing.x*10,y:p.y+facing.y*10,dir:ang+j*.16,r:reach*.7,color:j<0?'#b9f7ff':'#ffffff',life:.22});}
  else if(/Hammer/.test(name)){arc=1.35;color='#e2c28b';addFx({type:'slam',x:p.x+facing.x*48,y:p.y+facing.y*48,dir:ang,r:reach,life:.45});}
  else if(/Greatsword/.test(name)){arc=1.05;color='#d4d7e8';}
  else if(/Katana/.test(name)){arc=1.27;color='#ff6178';}
  else if(/Hoyomi/.test(name)){arc=2.0;color='#ff475e';addFx({type:'slash',x:p.x+facing.x*18,y:p.y+facing.y*18,dir:ang,r:reach,color:'#42f4b5',life:.34});}
  else if(/Spear/.test(name)){arc=.24;reach=Math.max(reach,145);color='#a6e5ff';addFx({type:'thrust',x:p.x,y:p.y,tx:p.x+facing.x*reach,ty:p.y+facing.y*reach,color,life:.24,r:10});}
  else if(/Flame Blade/.test(name)){arc=.8;color='#ff8c4b';}
  else if(/Frostbite Spear/.test(name)){arc=.28;color='#8cecff';}
  if(!/Twin Daggers|Hammer|Hoyomi|Spear/.test(name))addFx({type:'slash',x:p.x,y:p.y,dir:ang,r:reach*.72,color,life:.3});
  hit=enemies.filter(e=>{let vx=e.x-p.x,vy=e.y-p.y,l=Math.hypot(vx,vy),a=Math.atan2(vy,vx)-ang;while(a>Math.PI)a-=Math.PI*2;while(a< -Math.PI)a+=Math.PI*2;return l<reach+wb().slash*8&&(Math.abs(a)<arc+wb().slash*.05)});
  hit.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));if(/Spear/.test(name))hit=hit.slice(0,3+wb().slash);
  if(/Hoyomi/.test(name))hit=hit.slice(0,10+wb().slash);else if(/Katana/.test(name))hit=hit.slice(0,5+wb().slash);else if(/Twin Daggers/.test(name))hit=hit.slice(0,2+wb().slash);
  const staffUp=name==='Gậy Rồng Hỏa'?1+.03*(ev.staff||0):1;if(name==='Gậy Rồng Hỏa')ev.staff=hit.length;
  gearSwing(hit);for(const e of hit){damageEnemy(e,d*staffUp*(1+wb().swing),color,/Hammer|Greatsword|Hoyomi/.test(name)?18:8);gearKill(e);if(S.acc?.band){e.slow=Math.max(e.slow||0,.5);e.slowPct=Math.max(.1,e.slowPct||0);}if((S.equippedCards||[]).includes('SNAKER')&&Math.random()<.15){e.poison=Math.max(e.poison||0,2);e.poisonPct=.005;}if(/Flame Blade/.test(name)){e.burn=Math.max(e.burn||0,2);e.burnDamage=7.5;addFx({type:'wind',x:e.x,y:e.y,color:'#ff8b45',r:24,life:.35})}if(/Frostbite Spear/.test(name)&&Math.random()<.2){e.slow=Math.max(e.slow||0,1.5);e.slowPct=.15;}if(/Hammer|Greatsword/.test(name))e.stun=Math.max(e.stun||0,.2);if(/Crimson Eclipse Katana/.test(name)){e.vuln=Math.max(e.vuln||0,2);e.vulnUntil=now+2000;e.vulnBonus=.10;e.bleed=Math.max(e.bleed||0,2);}}
  if(/Hoyomi/.test(name)){if(hit.length&&(p.shield||0)<p.maxHp*.05)p.shield=Math.min(p.maxHp*.05,(p.shield||0)+p.maxHp*.005*hit.length);for(const e of hit){e.electricUntil=now+2000;e.electricPct=.0015;}}
  if(/Crimson Fang Spear/.test(name))healPlayer(p.maxHp*.003*hit.length,'Crimson Fang Spear');
  if(/Heavy Stone Hammer/.test(name)&&hit.length&&Math.random()<.15)hit.forEach(e=>{e.x+=facing.x*25;e.y+=facing.y*25});
  logCombat(`${name}: chém ${hit.length} mục tiêu.`);
 }else{
  let color=magic?'#a99aff':(/Cannon/.test(name)?'#ff9a65':/Rifle/.test(name)?'#7eeaff':/Pistol/.test(name)?'#ffd36a':'#9be9ff');
  if(/Steam Mini-Cannon/.test(name)){addFx({type:'projectile',x:p.x+facing.x*20,y:p.y+facing.y*20,ox:p.x+facing.x*20,oy:p.y+facing.y*20,tx:target?target.x:p.x+facing.x*range,ty:target?target.y:p.y+facing.y*range,color,dmg:d,target,age:0,life:1,explosion:64,knock:35,cannon:true});logCombat('Mini-Cannon khai hỏa đạn nổ!');}
  else if(/Cloudy Crystal Orb|Void Nebula Staff/.test(name)){addFx({type:'projectile',x:p.x+facing.x*20,y:p.y+facing.y*20,ox:p.x+facing.x*20,oy:p.y+facing.y*20,tx:target?target.x:p.x+facing.x*range,ty:target?target.y:p.y+facing.y*range,color,dmg:d,target,age:0,life:1,explosion:/Void/.test(name)?70:35,slow:/Void/.test(name)?1.5:1,pull:/Void/.test(name),magicShot:true});logCombat(`${name}: phóng cầu phép.`);}
  else if(/Volt Spark Staff/.test(name)){addFx({type:'projectile',x:p.x+facing.x*18,y:p.y+facing.y*18,ox:p.x+facing.x*18,oy:p.y+facing.y*18,tx:target?target.x:p.x+facing.x*range,ty:target?target.y:p.y+facing.y*range,color,dmg:d,target,age:0,life:.8,chain:true});logCombat('Volt Spark Staff phóng tia sét.');}
  else if(/Arc-Bolt Rifle/.test(name)&&weaponShotCounts[name]%4===0){addFx({type:'projectile',x:p.x+facing.x*20,y:p.y+facing.y*20,ox:p.x+facing.x*20,oy:p.y+facing.y*20,tx:target?target.x:p.x+facing.x*range,ty:target?target.y:p.y+facing.y*range,color:'#78f4ff',dmg:d,target,age:0,life:.8,chain:true,stun:.4});logCombat('Arc-Bolt Rifle: phát điện thứ tư!');}
  else {let shot={type:'projectile',x:p.x+facing.x*20,y:p.y+facing.y*20,ox:p.x+facing.x*20,oy:p.y+facing.y*20,tx:target?target.x:p.x+facing.x*range,ty:target?target.y:p.y+facing.y*range,color,dmg:d,target,age:0,life:1,slow:/Zephyr/.test(name)?0.5:0};if(/Divine Frost Bow/.test(name)){shot.pierce=true;shot.freezeChance=.1;shot.slow=1;shot.slowPct=.2;shot.freeze=true;shot.reach=180}if(/Flintlock Pistol/.test(name)){shot.critChance=p.critChance||0;shot.critBonus=.10}if(/Hunter’s Wooden Bow|Zephyr Wind Bow|Divine Frost Bow/.test(name))shot.arrow=true; if(/Flintlock Pistol/.test(name))shot.pistol=true; if(/Rifle/.test(name))shot.rifle=true; if(/Apprentice Wooden Staff|Shadow Feather Fan/.test(name))shot.magicShot=true; addFx(shot);logCombat(`${name}: ${/Bow/.test(name)?'bắn tên':/Pistol/.test(name)?'bắn đạn súng':/Rifle/.test(name)?'bắn đạn trường điện':'phóng đạn'}!`)}
 }
 drawWorld();
}
const petRuntime={lastPassive:0,lastPhoenix:0,cd:{},active:[]};let manualSkillCursor=0;const activeSkillReadyAt=Object.create(null);function skillRemainMs(name,now=performance.now()){return Math.max(0,(activeSkillReadyAt[name]||0)-now)}
function skillCD(name){const row=DB.cards.find(c=>c[0]===name);const m=row&&row[4].match(/CD\s*(\d+(?:\.\d+)?)/i);return m?Number(m[1]):15}
function healPlayer(amount,label='Hồi máu'){const p=S.player,real=Math.min(amount,p.maxHp-p.hp);p.hp+=real;if(real>0){floatText(p.x,p.y-30,`+${fmt(real)} HP`,'#7fffc1');addFx({type:'heal',x:p.x,y:p.y,color:'#6affc1',r:42,age:0});logCombat(`${label}: +${fmt(real)} HP`)}}function startHealOverTime(rate,duration,label){const p=S.player,now=performance.now();p.healTickRate=rate;p.healTickUntil=now+duration;p.healTickNext=now+1000;p.healTickLabel=label;}
function hitArea(x,y,r,dmg,color,opts={}){let hit=enemies.filter(e=>Math.hypot(e.x-x,e.y-y)<=r+(e.boss?15:0));for(const e of hit){damageEnemy(e,dmg,color,opts.knock||0);if(opts.stun)e.stun=Math.max(e.stun||0,opts.stun);if(opts.slow){e.slow=Math.max(e.slow||0,opts.slow);e.slowPct=opts.slowPct??e.slowPct??.45;}if(opts.burn)e.burn=Math.max(e.burn||0,opts.burn);if(opts.poison)e.poison=Math.max(e.poison||0,opts.poison);if(opts.poisonPct)e.poisonPct=opts.poisonPct;if(opts.burnPct)e.burnPct=opts.burnPct;if(opts.vuln){e.vuln=Math.max(e.vuln||0,opts.vuln);e.vulnUntil=performance.now()+opts.vuln*1000;e.vulnBonus=opts.vulnBonus||.05}}return hit}
function firePetProjectile(target,dmg,color,opts={}){if(!target)return;addFx({type:'petshot',melee:!!opts.melee,x:S.player.x,y:S.player.y,tx:target.x,ty:target.y,color,dmg,target,age:0,life:.8,onHit:opts.onHit,slow:opts.slow||0,burn:opts.burn||0,burnDamage:opts.burnDamage||0})}
function equippedTraits(){return [...new Set((S.equippedCards||[]).filter(Boolean))].map(n=>S.traits['card:'+n]).concat(S.equippedWeapon?S.traits['weapon:'+S.equippedWeapon]:null).filter(Boolean)}
function hasTrait(re){return equippedTraits().some(t=>re.test(t))}
function traitHpPct(){return [...new Set((S.equippedCards||[]).filter(Boolean))].reduce((a,n)=>{const m=(S.traits['card:'+n]||'').match(/(?:Max HP|HP) \+(\d+)%/i);return a+(m?Number(m[1])/100*evoK('card:'+n):0)},0)}
function monarch(k){return hasTrait(/monarch of wealth/i)?k:1}
// cộng dồn trait ATK của cả 4 card + vũ khí đang mặc
function allTraitMult(stat){const keys=[...new Set((S.equippedCards||[]).filter(Boolean))].map(n=>['card',n]);if(S.equippedWeapon)keys.push(['weapon',S.equippedWeapon]);return 1+keys.reduce((a,[k,n])=>a+traitMultiplier(k,n,stat)-1,0)}
function passiveCardTrait(stat){return [...new Set((S.equippedCards||[]).filter(Boolean))].reduce((m,n)=>{const row=DB.cards.find(x=>x[0]===n);return row&&row[4]==='Passive'?m*traitMultiplier('card',n,stat):m},1)}
function traitCooldownReduction(){return Math.min(.5,buffSum('cd')/100+equippedTraits().reduce((a,t)=>{const m=t.match(/Skill CD -(\d+(?:\.\d+)?)%/i);return a+Math.max(m?Number(m[1])/100:0,/chrono overlord/i.test(t)?.12:0)},0))}
function useSkill(auto=false,slotName=null){
 const now=performance.now(),p=S.player;
 const equipped=[...new Set((S.equippedCards||[S.equippedCard]).filter(Boolean))];
 const active=equipped.filter(n=>{const row=DB.cards.find(x=>x[0]===n);return row&& row[4]!=='Passive' && !['SOLYA','AKIO'].includes(n)});
 let name=slotName||null;
 if(name && !active.includes(name)){if(!auto)toast(name+' không có Active Skill.');return false}
 if(!name){
  if(!active.length){if(!auto)toast(equipped.length?'Các Companion đang trang bị chỉ có Passive.':'Hãy trang bị Card/Pet có Active Skill trước nhé!');return false}
  let ready=null;
  for(let step=0;step<active.length;step++){
   const idx=(manualSkillCursor+step)%active.length,n=active[idx];
   if(skillRemainMs(n,now)<=0){ready=n;manualSkillCursor=(idx+1)%active.length;break}
  }
  if(!ready){const next=active.map(n=>({n,remain:skillRemainMs(n,now)})).sort((a,b)=>a.remain-b.remain)[0];if(!auto)toast(`${next.n} hồi chiêu còn ${Math.ceil(next.remain/1000)}s`);return false}
  name=ready;
 }
 const c=DB.cards.find(x=>x[0]===name);
 if(!c||c[4]==='Passive'||['SOLYA','AKIO'].includes(name)){if(!auto)toast((name||'Companion')+' không có Active Skill.');return false}
 const remain=skillRemainMs(name,now);if(remain>0){if(!auto)toast(`${name} hồi chiêu còn ${Math.ceil(remain/1000)}s`);return false}
 const cd=skillCD(name)*1000*(1-traitCooldownReduction(name));
 activeSkillReadyAt[name]=now+Math.max(250,cd);if(hasTrait(/chrono overlord/i)&&Math.random()<.15){activeSkillReadyAt[name]=now+250;floatText(p.x,p.y-45,'RESET SKILL!','#7ee8ff')}
 const target=closestEnemy(320),dir={...facing};
if(target){const dx=target.x-p.x,dy=target.y-p.y,l=Math.hypot(dx,dy)||1;dir.x=dx/l;dir.y=dy/l}
SKILLS[name]?.({p,target,dir,x:target?target.x:p.x+dir.x*130,y:target?target.y:p.y+dir.y*130,get mel(){return meleeAtk(name)},get sk(){return skillAtk(name)}});
logCombat(`${name}: kích hoạt kỹ năng.`);save();drawWorld();return true}

function drawCompanion(ts){if(!ctx)return;drawHazards();drawShots();const names=[...new Set((S.equippedCards||[S.equippedCard]).filter(Boolean))];if(!names.length)return;let p=S.player;names.forEach((name,i)=>{let c=DB.cards.find(x=>x[0]===name);if(!c)return;let angle=ts/800+i*Math.PI*2/names.length,r=42+(i%2)*13;ctx.save();ctx.translate(p.x+Math.cos(angle)*r,p.y+Math.sin(angle)*r*.7-10);ctx.shadowColor='#8cecff';ctx.shadowBlur=13;ctx.fillStyle='#20384c';ctx.beginPath();ctx.arc(0,0,13,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.font='18px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';drawPetIcon(name,c,ts);ctx.restore()})}
function dash(){const now=performance.now(),p=S.player;let reduction=0;{const wt=S.traits['weapon:'+S.equippedWeapon]||'',wm=wt.match(/Dash CD -(\d+(?:\.\d+)?)%/i);if(wm)reduction=Math.max(reduction,Number(wm[1])/100);if(/chrono overlord/i.test(wt))reduction=Math.max(reduction,.2)}for(const n of (S.equippedCards||[S.equippedCard]).filter(Boolean)){const tr=S.traits['card:'+n]||'';let m=tr.match(/Dash CD -(\d+(?:\.\d+)?)%/i);if(m)reduction=Math.max(reduction,Number(m[1])/100);if(/chrono overlord/i.test(tr))reduction=Math.max(reduction,.2);if(n==='PHOENIX')reduction=Math.max(reduction,.17);if(n==='ZEPHYR FAIRY')reduction=Math.max(reduction,.06)}if(p.dashBuffUntil>now)reduction=Math.max(reduction,.3);if(S.equippedWeapon==='Zephyr Wind Bow')reduction=Math.max(reduction,.05);reduction=Math.min(.6,reduction+buffSum('dash')/100);const cd=3500*(1-reduction);if(now-lastDash<cd){toast(`Dash hồi ${Math.ceil((cd-(now-lastDash))/1000)}s`);return false}lastDash=now;let dx=joy.active?joy.x:((keys.ArrowRight||keys.d||keys.D?1:0)-(keys.ArrowLeft||keys.a||keys.A?1:0)),dy=joy.active?joy.y:((keys.ArrowDown||keys.s||keys.S?1:0)-(keys.ArrowUp||keys.w||keys.W?1:0));if(Math.hypot(dx,dy)<.1){dx=facing.x;dy=facing.y}let l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;facing={x:dx,y:dy};let ox=p.x,oy=p.y;p.x=Math.max(20,Math.min(WW-20,p.x+dx*115));p.y=Math.max(20,Math.min(WH-20,p.y+dy*115));playerAnim.dash=.28;addFx({type:'dash',x:ox,y:oy,tx:p.x,ty:p.y,color:'#6ee7ff',r:20,life:.35});addFx({type:'ring',x:p.x,y:p.y,color:'#b7f4ff',r:30,life:.35});logCombat('Dash!');return true}
function damagePlayer(amount){if(SANDBOX&&S.flags.god)return 0;const p=S.player,now=performance.now();amount*=ENEMY_DMG*lvDmg()*(1-defendStat()/100);if(p.invulnUntil>now)return 0;if(eq('KITSUNE SHADOW')&&Math.random()<.1){floatText(p.x,p.y-30,'NÉ','#b68cff');return 0}if(has('ORRIN')&&p.hp+(p.shield||0)-amount<=p.maxHp*.1&&now-(p.orrinAt??-5e4)>=5e4){p.orrinAt=now;p.invulnUntil=now+2000;p.hp=p.maxHp*.1;orState().save=now+2000;floatText(p.x,p.y-45,'✦ KHIÊN THIÊN HÀ','#f3dcff');for(let i=1;i<=4;i++)later(i*.5,()=>healPlayer(p.maxHp*.1,'Orrin'));return 0}let sh=Math.max(0,p.shield||0),absorbed=Math.min(sh,amount);p.shield=sh-absorbed;amount-=absorbed;if(amount>0)p.hp=Math.max(0,p.hp-amount);if(amount>0){playerAnim.hit=.16;addFx({type:'burst',x:p.x,y:p.y,color:'#ff6c82',r:15,life:.35})}return amount}
function activeStatuses(){const p=S.player,now=performance.now(),a=[];if(p.guardUntil>now)a.push(['🛡','Giảm sát thương']);if(p.speedUntil>now)a.push(['💨','Tăng tốc']);if(p.vampUntil>now)a.push(['🩸',`Hút máu ${Math.round((p.vampRate||.15)*100)}%`]);if(p.healTickUntil>now)a.push(['💚','Hồi máu theo thời gian']);if(p.puddleUntil>now)a.push(['💧','Thủy Linh hồi phục']);if(p.defenseBuffUntil>now)a.push(['🛡️','Phòng thủ ↑']);if(p.meleeBuffUntil>now)a.push(['⚔️','Melee ATK ↑']);if(p.atkBuffUntil>now)a.push(['✨','ATK ↑']);if((p.shield||0)>0)a.push(['🔷','Khiên ảo']);if(p.burnUntil>now)a.push(['🔥','Thiêu đốt']);if(p.poisonUntil>now)a.push(['☠️','Độc']);if(p.slowUntil>now)a.push(['❄️','Chậm']);if(p.stunUntil>now)a.push(['💫','Choáng']);if(p.stunResistUntil>now)a.push(['✨','Kháng choáng']);return a}
function updateCombatHud(ts){const p=S.player,now=performance.now();const skillHint=$('#skillhint');if(skillHint){const active=[...new Set((S.equippedCards||[S.equippedCard]).filter(Boolean))].filter(n=>{const row=DB.cards.find(x=>x[0]===n);return row&&row[4]!=='Passive'&&!['SOLYA','AKIO'].includes(n)});const ready=active.find(n=>skillRemainMs(n,now)<=0);const next=active.map(n=>({n,remain:skillRemainMs(n,now)})).sort((a,b)=>a.remain-b.remain)[0];skillHint.textContent=ready?`${ready} • Sẵn sàng`:next?`${next.n} • ${Math.ceil(next.remain/1000)}s`:'Không có Active Skill';}let hp=$('#hpbar');if(hp)hp.style.width=Math.max(0,p.hp/p.maxHp*100)+'%';let ht=$('#hptext');if(ht)ht.textContent=`${Math.ceil(p.hp)}/${p.maxHp}`;let shield=Math.max(0,p.shield||0),sb=$('#shieldbar'),sw=$('#shieldwrap');if(sb)sb.style.width=Math.min(100,shield/Math.max(1,p.maxHp)*100)+'%';if(sw)sw.style.display=shield>0?'block':'none';let st=$('#shieldtext');if(st)st.textContent=shield>0?`+${Math.ceil(shield)}`:'';let sf=$('#statusfx');if(sf){let a=activeStatuses();sf.innerHTML=a.length?a.map(([i,n])=>`<span class="status-pill">${i} ${n}</span>`).join(''):'<span class="muted small">Không có trạng thái buff/debuff</span>'}let ac=$('#attackcd');if(ac){let w=DB.weapons.find(x=>x[0]===S.equippedWeapon),sec=w?parseFloat((w[4].match(/[0-9]+(?:\.[0-9]+)?/)||['1.5'])[0]):1.5;ac.style.width=(100*(1-Math.min(1,Math.max(0,Math.max(260,sec*1000)-(now-lastAttack))/Math.max(260,sec*1000))))+'%';let h=$('#attackhint');if(h)h.textContent=now-lastAttack<Math.max(260,sec*1000)?`Cooldown ${Math.ceil((Math.max(260,sec*1000)-(now-lastAttack))/100)/10}s`:'Sẵn sàng'}let dc=$('#dashcd');if(dc){let reduction=0;{const wt=S.traits['weapon:'+S.equippedWeapon]||'',wm=wt.match(/Dash CD -(\d+(?:\.\d+)?)%/i);if(wm)reduction=Math.max(reduction,Number(wm[1])/100);if(/chrono overlord/i.test(wt))reduction=Math.max(reduction,.2)}for(const n of (S.equippedCards||[S.equippedCard]).filter(Boolean)){let tr=S.traits['card:'+n]||'',m=tr.match(/Dash CD -(\d+(?:\.\d+)?)%/i);if(m)reduction=Math.max(reduction,Number(m[1])/100);if(/chrono overlord/i.test(tr))reduction=Math.max(reduction,.2);if(n==='PHOENIX')reduction=Math.max(reduction,.17);if(n==='ZEPHYR FAIRY')reduction=Math.max(reduction,.06)}if(p.dashBuffUntil>now)reduction=Math.max(reduction,.3);if(S.equippedWeapon==='Zephyr Wind Bow')reduction=Math.max(reduction,.05);let dur=3500*(1-reduction);dc.style.width=(100*(1-Math.min(1,Math.max(0,dur-(now-lastDash))/dur)))+'%';let dh=$('#dashhint');if(dh)dh.textContent=now-lastDash<dur?`Cooldown ${Math.ceil((dur-(now-lastDash))/1000)}s`:'Sẵn sàng'}for(let i=0;i<4;i++){let n=(S.equippedCards||[])[i],c=$('#petcd-'+i),bar=$('#petcdbar-'+i),t=$('#petcdtext-'+i);if(!c)continue;if(!n){c.textContent='';if(bar)bar.style.width='0%';if(t)t.textContent='Chưa trang bị';continue}let data=DB.cards.find(x=>x[0]===n),passiveOnly=data&&(data[4]==='Passive'||['SOLYA','AKIO'].includes(n));if(passiveOnly){c.textContent='PASSIVE';c.classList.add('passive-chip');continue}let cd=skillCD(n)*1000*(1-traitCooldownReduction(n)),remain=skillRemainMs(n,now);c.textContent=remain>0?`${Math.ceil(remain/1000)}s`:'0s';if(bar)bar.style.width=(100*(1-remain/cd))+'%';if(t)t.textContent=remain>0?`Hồi ${Math.ceil(remain/1000)}s`:'Sẵn sàng';let corner=$(`#cornerpetcd-${i}`);if(corner){corner.querySelector('b').textContent=remain>0?`${Math.ceil(remain/1000)}`:'0';corner.style.opacity=remain>0?'.72':'1';corner.title=`${n} • ${remain>0?'hồi '+Math.ceil(remain/1000)+' giây':'sẵn sàng'}`}}}

function drawPlayerAuras(ts){if(!ctx)return;const p=S.player,n=performance.now();ctx.save();if(p.shield>0||p.shieldUntil>n){ctx.strokeStyle='#78dfff';ctx.lineWidth=3;ctx.globalAlpha=.72;ctx.beginPath();ctx.ellipse(p.x,p.y,27+Math.sin(ts/160)*3,31+Math.cos(ts/170)*3,0,0,Math.PI*2);ctx.stroke()}if(p.guardUntil>n){ctx.strokeStyle='#b8e8ff';ctx.lineWidth=2;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(p.x,p.y,36,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])}if(p.speedUntil>n){ctx.strokeStyle='#9affd7';ctx.lineWidth=3;for(let i=0;i<3;i++){ctx.globalAlpha=.55;ctx.beginPath();ctx.moveTo(p.x-20-facing.x*18-i*5,p.y-10-facing.y*18);ctx.lineTo(p.x-38-facing.x*18-i*7,p.y-10-facing.y*18);ctx.stroke()}}if(p.burnUntil>n){ctx.fillStyle='#ff874e';for(let i=0;i<3;i++){ctx.globalAlpha=.65;ctx.beginPath();ctx.arc(p.x-10+i*10,p.y-23-Math.abs(Math.sin(ts/100+i))*7,3,0,Math.PI*2);ctx.fill()}}if(p.poisonUntil>n){ctx.fillStyle='#b5ff70';ctx.globalAlpha=.75;ctx.beginPath();ctx.arc(p.x+20,p.y-22,4,0,Math.PI*2);ctx.fill()}ctx.restore()}
function drawWorld(dt=0){if(!canvas||!ctx||!canvas.isConnected)return;if(!ctx.noBlur){ctx.noBlur=true;Object.defineProperty(ctx,'shadowBlur',{configurable:true,get:()=>0,set(){}})}ctx.setTransform(1,0,0,1,0,0);let w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);let g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#172d3b');g.addColorStop(1,'#0b1524');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);const cam=camPos();ctx.setTransform(1,0,0,1,-cam.x,-cam.y);w=WW;h=WH;ctx.strokeStyle='#4f8298';ctx.lineWidth=6;ctx.strokeRect(3,3,WW-6,WH-6);ctx.strokeStyle='#294554';ctx.lineWidth=1;for(let x=0;x<w;x+=42){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}for(let y=0;y<h;y+=42){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}for(let i=0;i<90;i++){let x=(i*397+51)%w,y=(i*229+27)%h;ctx.fillStyle='#25463e';ctx.beginPath();ctx.arc(x,y,4+(i%4),0,Math.PI*2);ctx.fill();ctx.fillStyle='#376052';ctx.beginPath();ctx.arc(x-2,y-2,2,0,Math.PI*2);ctx.fill()}
drawFloorFx();
// Telegraph / slash / skill effects
for(let f of fx){let a=Math.max(0,1-f.age/(f.life||.6));ctx.save();ctx.globalAlpha=a;if(f.type==='slash'){ctx.translate(f.x,f.y);ctx.rotate(f.dir);ctx.strokeStyle=f.color;ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,f.r,-.9,.9);ctx.stroke();ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,f.r-8,-.75,.75);ctx.stroke()}else if(f.type==='skill'){ctx.strokeStyle=f.color;ctx.fillStyle=f.color;ctx.lineWidth=4;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(.45+.8*f.age/(f.life||.65)),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=a*.18;ctx.beginPath();ctx.arc(f.x,f.y,f.r*.65,0,Math.PI*2);ctx.fill()}else if(f.type==='beam'){ctx.strokeStyle=f.color;ctx.lineWidth=5;ctx.shadowColor=f.color;ctx.shadowBlur=15;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.tx,f.ty);ctx.stroke()}else if(f.type==='dash'){ctx.strokeStyle=f.color;ctx.lineWidth=18*a;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.tx,f.ty);ctx.stroke()}else if(f.type==='ring'||f.type==='heal'){ctx.strokeStyle=f.color;ctx.lineWidth=4;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(.5+f.age*2),0,Math.PI*2);ctx.stroke()}else if(f.type==='burst'){ctx.strokeStyle=f.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(f.x,f.y,8+f.age*75,0,Math.PI*2);ctx.stroke()}else if(f.type==='projectile'){ctx.fillStyle=f.color;ctx.strokeStyle=f.color;ctx.shadowColor=f.color;ctx.shadowBlur=14;if(f.arrow){let dx=f.tx-(f.ox??f.x),dy=f.ty-(f.oy??f.y),l=Math.hypot(dx,dy)||1;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(f.x-dx/l*12,f.y-dy/l*12);ctx.lineTo(f.x+dx/l*9,f.y+dy/l*9);ctx.stroke();ctx.beginPath();ctx.moveTo(f.x+dx/l*9,f.y+dy/l*9);ctx.lineTo(f.x+dx/l*3-dy/l*4,f.y+dy/l*3+dx/l*4);ctx.lineTo(f.x+dx/l*3+dy/l*4,f.y+dy/l*3-dx/l*4);ctx.closePath();ctx.fill()}else if(f.rifle){ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.x-(f.tx-(f.ox??f.x))*.035,f.y-(f.ty-(f.oy??f.y))*.035);ctx.stroke();ctx.beginPath();ctx.arc(f.x,f.y,4,0,Math.PI*2);ctx.fill()}else if(f.cannon){ctx.beginPath();ctx.arc(f.x,f.y,9,0,Math.PI*2);ctx.fill();ctx.globalAlpha*=.35;ctx.beginPath();ctx.arc(f.x,f.y,15,0,Math.PI*2);ctx.fill()}else if(f.magicShot){ctx.beginPath();ctx.arc(f.x,f.y,8+Math.sin(f.age*30)*2,0,Math.PI*2);ctx.fill();ctx.globalAlpha*=.4;ctx.beginPath();ctx.arc(f.x,f.y,14,0,Math.PI*2);ctx.fill()}else{ctx.beginPath();ctx.arc(f.x,f.y,f.pistol?4.5:6,0,Math.PI*2);ctx.fill()}}else if(f.type==='enemyShot'){ctx.fillStyle=f.color;ctx.strokeStyle='#fff4cf';ctx.shadowColor=f.color;ctx.shadowBlur=14;ctx.beginPath();ctx.arc(f.x,f.y,f.radius||8,0,Math.PI*2);ctx.fill();ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(f.x-(f.tx-f.ox)*.025,f.y-(f.ty-f.oy)*.025);ctx.lineTo(f.x,f.y);ctx.stroke()}else if(f.type==='petshot'){ctx.fillStyle=f.color;ctx.shadowColor=f.color;ctx.shadowBlur=18;if(f.bullet){let dx=f.tx-f.x,dy=f.ty-f.y,l=Math.hypot(dx,dy)||1;ctx.strokeStyle=f.color;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(f.x-dx/l*13,f.y-dy/l*13);ctx.lineTo(f.x+dx/l*3,f.y+dy/l*3);ctx.stroke()}ctx.beginPath();ctx.arc(f.x,f.y,f.bullet?3.5:6+Math.sin(f.age*30)*2,0,Math.PI*2);ctx.fill()}else if(f.type==='thrust'){ctx.strokeStyle=f.color;ctx.lineWidth=9;ctx.shadowColor=f.color;ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.tx,f.ty);ctx.stroke();ctx.beginPath();ctx.arc(f.tx,f.ty,13,0,Math.PI*2);ctx.stroke()}else if(['tornado','blackhole','ice','sand','roots','spores','web','poison','clock','scan','darkring','bubbles','pillars','pagoda','meteor','lightning','crystal','trident','clones','laser','sunburst','drone','saw','swords','swordfall','spear','thrust','slam','puddle','wind','shield','vexorRing','fireField'].includes(f.type)){ctx.translate(f.x,f.y);ctx.strokeStyle=f.color;ctx.fillStyle=f.color;ctx.lineWidth=f.type==='laser'?18:4;ctx.shadowColor=f.color;ctx.shadowBlur=15;let rr=f.r||45;if(f.type==='fireField'){ctx.globalAlpha*=.25;ctx.beginPath();ctx.arc(0,0,rr,0,Math.PI*2);ctx.fill();ctx.globalAlpha=a;for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(Math.sin(f.age*3+i)*rr*.55,Math.cos(f.age*2+i)*rr*.45,4+i%3,0,Math.PI*2);ctx.fill()}}else if(f.type==='vexorRing'){ctx.beginPath();ctx.arc(0,0,rr,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(-rr,0);ctx.lineTo(rr,0);ctx.moveTo(0,-rr);ctx.lineTo(0,rr);ctx.stroke()}else if(f.type==='tornado'){ctx.rotate(f.age*10);for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(0,0,rr*(.4+i*.2),rr*(.2+i*.15),i,0,Math.PI*1.7);ctx.stroke()}}else if(f.type==='swordfall'){ctx.rotate(.7);ctx.beginPath();ctx.moveTo(0,-rr);ctx.lineTo(0,rr);ctx.stroke();ctx.beginPath();ctx.moveTo(-7,0);ctx.lineTo(7,0);ctx.stroke()}else if(f.type==='laser'){ctx.restore();ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=f.color;ctx.shadowColor=f.color;ctx.shadowBlur=20;ctx.lineWidth=18;ctx.beginPath();ctx.moveTo(f.x,f.y);ctx.lineTo(f.tx,f.ty);ctx.stroke();ctx.restore();continue}else if(f.type==='saw'){ctx.rotate(f.age*18);for(let i=0;i<10;i++){ctx.rotate(Math.PI/5);ctx.beginPath();ctx.moveTo(rr*.5,0);ctx.lineTo(rr,0);ctx.stroke()}ctx.beginPath();ctx.arc(0,0,rr*.55,0,Math.PI*2);ctx.stroke()}else if(f.type==='pillars'||f.type==='pagoda'){for(let i=0;i<4;i++){ctx.save();ctx.rotate(i*Math.PI/2);ctx.fillRect(-8,-rr,16,30);ctx.restore()}}else if(f.type==='roots'||f.type==='web'||f.type==='swords'){for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*Math.PI/4);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-rr);ctx.stroke();ctx.restore()}ctx.beginPath();ctx.arc(0,0,rr*(.4+.6*f.age/(f.life||1)),0,Math.PI*2);ctx.stroke()}else if(f.type==='meteor'||f.type==='lightning'||f.type==='crystal'||f.type==='trident'||f.type==='spear'){ctx.beginPath();ctx.moveTo(-rr*.4,-rr);ctx.lineTo(rr*.25,-rr*.2);ctx.lineTo(-rr*.2,rr*.15);ctx.lineTo(rr*.3,rr);ctx.stroke();ctx.beginPath();ctx.arc(0,0,rr*(.2+.8*f.age/(f.life||1)),0,Math.PI*2);ctx.stroke()}else if(f.type==='wind'){for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(0,0,rr*(.35+i*.13),rr*(.15+i*.1),f.age*2+i,0,Math.PI*1.6);ctx.stroke()}}else{ctx.beginPath();ctx.arc(0,0,rr*(.35+.8*f.age/(f.life||1)),0,Math.PI*2);ctx.stroke();if(['blackhole','darkring','puddle','poison','spores','ice','shield','sunburst'].includes(f.type)){ctx.globalAlpha*=.18;ctx.beginPath();ctx.arc(0,0,rr*.75,0,Math.PI*2);ctx.fill()}}}ctx.restore()}
for(let e of enemies){if(e.air)continue;let r=e.r||14;ctx.save();ctx.translate(e.x,e.y);if(e.stun>0){ctx.strokeStyle='#ffe97a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r+8,0,Math.PI*2);ctx.stroke()}ctx.fillStyle=e.color||(e.boss?'#8e59d9':e.kind==='ranged'?'#e8a35d':'#e95c7c');ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=e.hit>0?20:7;const art=BOSS_ART[e.typeId];if(art){ctx.shadowBlur=0;ctx.save();ctx.scale(1.2,1.2);art(e,performance.now());ctx.restore()}else{ctx.beginPath();enemyPath(e,r);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#101827';ctx.beginPath();ctx.arc(-5,-2,2.5,0,Math.PI*2);ctx.arc(5,-2,2.5,0,Math.PI*2);ctx.fill()}ctx.restore();let bw=e.boss?100:r>18?48:30,by=Math.max(14,e.y-(BOSS_ART[e.typeId]?68:r)-13);ctx.fillStyle='#10121c';ctx.fillRect(e.x-bw/2,by,bw,5);ctx.fillStyle=e.boss?'#c99aff':e.hp/e.max<.3?'#ff556d':(e.color||'#ff7e9b');ctx.fillRect(e.x-bw/2,by,bw*Math.max(0,e.hp/e.max),5);ctx.fillStyle='#d9e5f3';ctx.font=e.boss?'bold 13px system-ui':'10px system-ui';let lbl=e.label||(e.boss?'BOSS':'Quái');ctx.fillText(lbl,e.x-ctx.measureText(lbl).width/2,by-4);if(e.windup>performance.now()){ctx.strokeStyle='#ffdb75';ctx.lineWidth=3;ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(e.x,e.y,r+13,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])}}
let p=S.player;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(facing.y,facing.x));if(playerAnim.dash>0){ctx.globalAlpha=.4;ctx.fillStyle='#73e7ff';ctx.beginPath();ctx.ellipse(-22,0,23,12,0,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1}ctx.fillStyle='#0a1622';ctx.beginPath();ctx.arc(0,3,18,0,Math.PI*2);ctx.fill();ctx.fillStyle='#62dfff';ctx.shadowColor='#62dfff';ctx.shadowBlur=playerAnim.hit>0?20:12;ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#e9fbff';ctx.beginPath();ctx.arc(5,-4,3,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#e4f8ff';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(8,3);ctx.lineTo(24,0);ctx.stroke();ctx.restore();ctx.fillStyle='#ffd36a';ctx.font='bold 12px system-ui';ctx.fillText('YOU',p.x-14,p.y+31);ctx.restore();ctx.setTransform(1,0,0,1,-cam.x,-cam.y);drawCompanion(performance.now());drawPlayerAuras(performance.now());ctx.save();
for(let t of floaters){ctx.globalAlpha=Math.max(0,1-t.age/.8);ctx.fillStyle=t.color;ctx.font='bold 14px system-ui';ctx.fillText(t.text,t.x,t.y-t.age*34);ctx.globalAlpha=1}
$('#hpbar')?.style.setProperty('width',`${S.player.hp/S.player.maxHp*100}%`);if($('#hptext'))$('#hptext').textContent=`${Math.ceil(S.player.hp)}/${S.player.maxHp}`;if($('#enemycount'))$('#enemycount').textContent=`Địch: ${enemies.length}`;drawOffscreen(cam);ctx.setTransform(1,0,0,1,0,0)}
function loop(ts){if(S.activePage!=='game'){gameTimer=null;return}ts=performance.now();if(isFrozen()){lastFrame=ts;gameTimer=requestAnimationFrame(loop);return}if(gameOver){drawWorld();return}let dt=Math.min(.05,(ts-lastFrame)/1000||0);lastFrame=ts;let p=S.player,dx=(keys.ArrowRight||keys.d||keys.D?1:0)-(keys.ArrowLeft||keys.a||keys.A?1:0)+joy.x,dy=(keys.ArrowDown||keys.s||keys.S?1:0)-(keys.ArrowUp||keys.w||keys.W?1:0)+joy.y;if($('#automove')?.checked&&Math.hypot(dx,dy)<.12){let t=closestEnemy(400);if(t){dx=t.x-p.x;dy=t.y-p.y;if(Math.hypot(dx,dy)>70){dx/=Math.hypot(dx,dy);dy/=Math.hypot(dx,dy)}else{dx=0;dy=0}}else{dx=Math.cos(ts/1100);dy=Math.sin(ts/1100)}}let len=Math.hypot(dx,dy);if(len>.08){dx/=Math.max(1,len);dy/=Math.max(1,len);facing={x:dx,y:dy};const timedSpeed=p.speedUntil>ts?(p.speedMultiplier||1.3):1;const moveSpeed=190*(S.acc?.hat?1.3:1)*timedSpeed*passiveSpeed()*(p.slowUntil>ts?1-(p.slowAmt||.45):1)*(p.stunUntil>ts?0:1);p.x=Math.max(20,Math.min(WW-20,p.x+dx*moveSpeed*dt));p.y=Math.max(20,Math.min(WH-20,p.y+dy*moveSpeed*dt))}
for(let e of enemies){e.hit=Math.max(0,(e.hit||0)-dt);e.stun=Math.max(0,(e.stun||0)-dt);e.slow=Math.max(0,(e.slow||0)-dt);e.burn=Math.max(0,(e.burn||0)-dt);if(e.burn>0&&Math.random()<dt*2)dotDamage(e,e.burnPct?pctDmg(e,e.hp*e.burnPct*.5):(e.burnDamage||p.atk*.06),'#ff946b');if(e.bleed>0){e.bleed-=dt;e.bleedTick=(e.bleedTick||0)+dt;if(e.bleedTick>=.5){e.bleedTick-=.5;dotDamage(e,pctDmg(e,(e.max||e.hp)*.001),'#ff526f')}}if(e.electricUntil>ts){e.electricTick=(e.electricTick||0)+dt;if(e.electricTick>=.5){e.electricTick-=.5;dotDamage(e,pctDmg(e,e.hp*(e.electricPct||.0015)),'#ff626d')}}if(e.poison>0){e.poison-=dt;if(e.poisonPct){e.poisonTick=(e.poisonTick||0)+dt;if(e.poisonTick>=.5){e.poisonTick-=.5;dotDamage(e,pctDmg(e,e.hp*e.poisonPct*.5),'#b4ff71')}}else if(Math.random()<dt*2)dotDamage(e,p.atk*.04,'#b4ff71')}if(e.vuln>0)e.vuln=Math.max(0,e.vuln-dt);if(e.boss){e.stun=0;e.silenceUntil=0;e.confuseUntil=0}if(e.stun<=0)updateEnemyBehavior(e,p,ts,dt);if(gameOver)return;}
if(!lastNaturalRegen)lastNaturalRegen=ts;if(ts-lastNaturalRegen>=2000){const ticks=Math.floor((ts-lastNaturalRegen)/2000);lastNaturalRegen+=ticks*2000;healPlayer(S.player.maxHp*(.01+healingStat()*.001)*ticks,'Tự hồi phục')}if(S.player.burnUntil>ts){S.player.hp=Math.max(0,S.player.hp-50*dt);if(Math.random()<dt*2)floatText(S.player.x,S.player.y-24,'-50 🔥','#ff874e')}if(S.player.poisonUntil>ts){S.player.hp=Math.max(0,S.player.hp-30*dt)}if(S.player.healTickUntil>ts&&ts>=(S.player.healTickNext||0)){S.player.healTickNext=ts+1000;healPlayer(S.player.maxHp*(S.player.healTickRate||0),S.player.healTickLabel||'Hồi theo thời gian')}if(S.player.puddleUntil>ts&&ts-(S.player.puddleLast||0)>=1000){S.player.puddleLast=ts;healPlayer(S.player.maxHp*(S.player.puddleHealRate||.02),'Thủy Linh')}if(S.player.hp<=0){S.player.burnUntil=0;S.player.poisonUntil=0;handlePlayerDeath();return}updateCompanionPassives(ts,dt);eventPassives(ts,dt);if($('#autoattack')?.checked&&ts-lastAutoAttack>=500){lastAutoAttack=ts;attack()}if($('#autoskill')?.checked&&ts-lastAutoSkill>=220){lastAutoSkill=ts;useSkill(true)}for(let f of fx){f.age+=dt;ownShot=!!f.own;petFlag=!!f.melee;if(f.type==='enemyShot'){const dx=f.tx-f.x,dy=f.ty-f.y,l=Math.hypot(dx,dy)||1,step=(f.speed||245)*dt;f.x+=dx/l*step;f.y+=dy/l*step;const hitRadius=f.radius||9;if(Math.hypot(S.player.x-f.x,S.player.y-f.y)<hitRadius+13){damagePlayer(f.dmg||10);floatText(S.player.x,S.player.y-28,'-'+Math.round((f.dmg||10)*ENEMY_DMG*lvDmg()),f.color);if(f.status==='burn'){S.player.burnUntil=ts+3000;floatText(S.player.x,S.player.y-42,'THIÊU ĐỐT','#ff784b')}if(f.status==='poison'){S.player.poisonUntil=ts+3000;S.player.slowUntil=ts+1000;floatText(S.player.x,S.player.y-42,'TRÚNG ĐỘC','#a7df69')}if(f.status==='stun'){S.player.stunUntil=ts+650;floatText(S.player.x,S.player.y-42,'CHOÁNG','#b58aff')}if(f.knock){const k=Math.hypot(S.player.x-f.ox,S.player.y-f.oy)||1;S.player.x=Math.max(20,Math.min(WW-20,S.player.x+(S.player.x-f.ox)/k*f.knock));S.player.y=Math.max(20,Math.min(WH-20,S.player.y+(S.player.y-f.oy)/k*f.knock))}if(f.explosion){addFx({type:'burst',x:f.x,y:f.y,r:f.explosion,color:f.color,life:.5});if(Math.hypot(S.player.x-f.x,S.player.y-f.y)<f.explosion)damagePlayer((f.dmg||10)*.45)}f.age=f.life||2.5;}else if(Math.hypot(f.x-f.tx,f.y-f.ty)<step+3){if(f.explosion){addFx({type:'burst',x:f.tx,y:f.ty,r:f.explosion,color:f.color,life:.5});if(Math.hypot(S.player.x-f.tx,S.player.y-f.ty)<f.explosion){damagePlayer((f.dmg||10)*.7);if(f.status==='burn')S.player.burnUntil=ts+2500;}}f.age=f.life||2.5;}}if(f.type==='petshot'){let dx=f.tx-f.x,dy=f.ty-f.y,l=Math.hypot(dx,dy)||1,step=390*dt;if(l<=step+8){if(f.target&&enemies.includes(f.target)){damageEnemy(f.target,f.dmg,f.color,0);if(f.slow)f.target.slow=Math.max(f.target.slow||0,f.slow);if(f.burn){f.target.burn=Math.max(f.target.burn||0,f.burn);if(f.burnDamage)f.target.burnDamage=f.burnDamage}}if(f.onHit&&enemies.includes(f.target))f.onHit(f.target);f.age=f.life||.4}else{f.x+=dx/l*step;f.y+=dy/l*step}}if(f.type==='fireField'&&(!f.tick||ts-f.tick>=1000)){f.tick=ts;for(const e of enemies){if(Math.hypot(e.x-f.x,e.y-f.y)<=f.r)damageEnemy(e,(p.meleeAtk||p.atk)*.05,'#39aaff')}}if(f.type==='vexorRing'){f.x+=(f.tx-f.x)*Math.min(1,dt*.8);f.y+=(f.ty-f.y)*Math.min(1,dt*.8);if(!f.tick||ts-f.tick>=1000){f.tick=ts;for(const e of enemies){if(Math.hypot(e.x-f.x,e.y-f.y)<=f.r){damageEnemy(e,p.atk*.55,'#67eaff');addFx({type:'beam',x:f.x,y:f.y,tx:e.x,ty:e.y,color:'#67eaff',life:.16})}}}}if(f.type==='tornado'){let q=Math.min(1,f.age/(f.life||1));f.x+=(f.tx-f.x)*Math.min(1,dt*1.7);f.y+=(f.ty-f.y)*Math.min(1,dt*1.7);if(!f.tick||ts-f.tick>500){f.tick=ts;for(let e of enemies){if(Math.hypot(e.x-f.x,e.y-f.y)<f.r){damageEnemy(e,f.dmg,f.color,3);if(f.phoenix){let dx=f.x-e.x,dy=f.y-e.y,l=Math.hypot(dx,dy)||1;e.x+=dx/l*9;e.y+=dy/l*9}}}}}if(f.type==='projectile'){let dx=f.tx-f.x,dy=f.ty-f.y,l=Math.hypot(dx,dy)||1,step=430*dt;if(l<=step+8){let hitTarget=f.target&&enemies.includes(f.target)?f.target:closestEnemy(42);if(hitTarget){let shotDamage=f.dmg;if(f.critChance&&Math.random()<f.critChance){shotDamage*=1+(f.critBonus||.1);floatText(hitTarget.x,hitTarget.y-35,'CRIT!','#ffe27a')}damageEnemy(hitTarget,shotDamage,f.color,f.knock||0);if(f.slow){hitTarget.slow=Math.max(hitTarget.slow||0,f.slow);hitTarget.slowPct=f.slowPct??hitTarget.slowPct??.45;}if(f.stun)hitTarget.stun=Math.max(hitTarget.stun||0,f.stun);if(f.freezeChance&&Math.random()<f.freezeChance){hitTarget.stun=Math.max(hitTarget.stun||0,1);addFx({type:'ice',x:hitTarget.x,y:hitTarget.y,color:'#a8f3ff',r:34,life:.7});floatText(hitTarget.x,hitTarget.y-28,'FROZEN','#a8f3ff')}if(f.pierce&&f.ox!==undefined){let vx=f.tx-f.ox,vy=f.ty-f.oy,ll=vx*vx+vy*vy||1;let extraHits=0;for(const extra of [...enemies]){if(extra===hitTarget)continue;if(f.maxExtra&&extraHits>=f.maxExtra)break;let t=((extra.x-f.ox)*vx+(extra.y-f.oy)*vy)/ll;if(t<0||t*Math.sqrt(ll)>(f.reach||Math.sqrt(ll)))continue;let qx=f.ox+vx*t,qy=f.oy+vy*t;if(Math.hypot(extra.x-qx,extra.y-qy)<18){extraHits++;damageEnemy(extra,shotDamage,f.color,f.knock||0);if(f.slow){extra.slow=Math.max(extra.slow||0,f.slow);extra.slowPct=f.slowPct??extra.slowPct??.45;}if(f.freezeChance&&Math.random()<f.freezeChance)extra.stun=Math.max(extra.stun||0,1)}}}if(f.explosion){addFx({type:'burst',x:hitTarget.x,y:hitTarget.y,color:f.color,r:f.explosion,life:.5});hitArea(hitTarget.x,hitTarget.y,f.explosion,f.dmg*.45,f.color,{knock:f.knock||0,slow:f.slow||0});}if(f.chain){let extra=enemies.filter(e=>e!==hitTarget&&Math.hypot(e.x-hitTarget.x,e.y-hitTarget.y)<115).slice(0,2);for(const e of extra){addFx({type:'beam',x:hitTarget.x,y:hitTarget.y,tx:e.x,ty:e.y,color:f.color,life:.22});damageEnemy(e,f.dmg*.5,f.color);if(f.stun)e.stun=Math.max(e.stun||0,f.stun)}}if(f.pull){for(const e of enemies){let vx=hitTarget.x-e.x,vy=hitTarget.y-e.y,dd=Math.hypot(vx,vy)||1;if(dd<90){e.x+=vx/dd*12;e.y+=vy/dd*12}}}}f.age=f.life||.4}else{f.x+=dx/l*step;f.y+=dy/l*step}}};ownShot=false;petFlag=false;if(S.player.hp<=0){handlePlayerDeath();return}fx=fx.filter(f=>f.age<(f.life||.65));for(let t of floaters)t.age+=dt;floaters=floaters.filter(t=>t.age<.8);playerAnim.swing=Math.max(0,playerAnim.swing-dt);playerAnim.dash=Math.max(0,playerAnim.dash-dt);playerAnim.hit=Math.max(0,playerAnim.hit-dt);drawWorld(dt);updateCombatHud(ts);gameTimer=requestAnimationFrame(loop)}
function startGame(mode='Island'){startCombat(mode)}function startCombat(mode){modeName=mode;initRun(mode);trialWaves=0;waveNumber=0;lastNaturalRegen=0;gameOver=false;S.activePage='game';enemies=[];fx=[];floaters=[];joy.active=false;lastDash=0;lastAttack=0;resetEvent();clearHazards();applyAccHp();for(const n of (S.equippedCards||[]).filter(Boolean)){delete petRuntime.cd['passive:'+n];delete activeSkillReadyAt[n]} S.player.x=WW/2;S.player.y=WH/2;facing={x:1,y:0};render();canvas=$('#world');ctx=canvas.getContext('2d');setupJoystick();if(!enemies.length)spawnWave();if(gameTimer)cancelAnimationFrame(gameTimer);lastFrame=performance.now();gameTimer=requestAnimationFrame(loop)}
function trialPage(){return `<h2>🏝️ Trial Island</h2><div class="panel"><p>📦 ${chestText()}</p><p>Yêu cầu Lv.10+. Chọn độ khó, sau đó vào một màn chiến đấu riêng.</p><div class="grid">${[['Normal','6 wave · 5 mạng','Fragments ×1'],['Hard','10 wave · 3 mạng','Fragments ×1.5'],['Extremely','25 wave · 3 mạng','Fragments ×3'],['One Live','15 wave · 1 mạng','Fragments ×2']].map(([n,l,r])=>`<div class="item"><div class="emoji">🏝️</div><h3>${n}</h3><p class="muted">${l} • ${r}</p><button onclick="enterTrial('${n}')">Chọn mode</button></div>`).join('')}</div><div id="trialchosen"></div></div>`}function enterTrial(n){if(S.player.level<10)return toast('Cần Lv.10 để vào Trial.');$('#trialchosen').innerHTML=`<div class="rollresult">Trial • ${n}<p class="small">Chọn cổng để tải bản đồ combat riêng.</p><button class="primary" onclick="startCombat('Trial ${n}')">Vào Trial Combat</button></div>`}function bossPage(){return `<h2>👑 Raid Island / Boss</h2><div class="panel"><p>3 đợt lính (đợt 3 có tiểu boss) rồi tới boss chính · 3 mạng<br>📦 ${chestText()}</p><p>Chọn khu vực Raid. Boss có lượng HP lớn hơn quái thường; thắng trận nhận phần thưởng thử nghiệm.</p><div class="grid">${[['Burning Sand Desert','Lv.30–120','🏜️'],['Dark Deep Forest & Frost','Lv.30–120','🌲'],['Underground Cyberpunk City','Lv.120–220','🌆'],['Volcanic Island & Thunder','Lv.120–220','🌋'],['Dark Japanese Temple','Lv.220–300','⛩️'],['Nebula Star Sea & Hell','Lv.220–300','🌌']].map(([n,l,e])=>`<div class="item"><div class="emoji">${e}</div><h3>${n}</h3><p class="muted">${l}</p><button onclick="enterBoss('${n}')">Chọn Raid</button></div>`).join('')}</div><div id="bosschosen"></div></div>`}function enterBoss(n){let req=n.includes('Cyberpunk')||n.includes('Volcanic')?120:n.includes('Japanese')||n.includes('Nebula')?220:30;if(S.player.level<req)return toast('Khu vực này yêu cầu Lv.'+req+'!');$('#bosschosen').innerHTML=`<div class="rollresult">Raid Boss • ${n}<p class="small">Boss combat tách riêng khỏi menu chính.</p><button class="primary" onclick="startCombat('Raid Boss: ${n}')">Vào Boss Fight</button></div>`}function equipmentPageBase(){normalizeCardSlots();let slots=S.equippedCards,max=unlockedCardSlots(),owned=[...new Set(S.cards)];return `<h2>⚔️ Equipment</h2><div class="split"><div class="panel"><h3>Vũ khí đang dùng</h3>${S.equippedWeapon?S.equippedWeapon+traitTag('weapon',S.equippedWeapon):'Chưa trang bị'}<p>${S.equippedWeapon?'<button onclick="unequipWeapon()">Gỡ</button> ':''}<button onclick="go('inventory');invTab('weapons')">Chọn từ Inventory</button></p></div><div class="panel"><h3>🐾 Companion Slots (${slots.filter(Boolean).length}/${max})</h3><p class="small muted">Lv.1: 2 slot · Lv.15: mở slot 3 · Lv.30: mở slot 4. Chỉ Card/Pet đã sở hữu mới trang bị được; cần bản sao riêng cho mỗi slot.</p>${[0,1,2,3].map(i=>`<div class="stat row between"><label>Slot ${i+1} ${i<max?'':'🔒 Lv.'+(i===2?15:30)} <select ${i>=max?'disabled':''} onchange="setCardSlot(${i},this.value)"><option value="">— ${i<max?'Trống':'Chưa mở'} —</option>${owned.map(n=>{let c=DB.cards.find(x=>x[0]===n);return `<option value="${n}" ${slots[i]===n?'selected':''}>${c?c[2]+' '+n:n}</option>`}).join('')}</select></label><button ${i>=max?'disabled':''} onclick="setCardSlot(${i},'')">Gỡ</button></div>`).join('')}<p class="small muted">Pet/Card bay quanh nhân vật; Active tự dùng theo cooldown khi bật Auto Skill, Passive chạy tự động.</p></div></div>`}
function render(){normalizeCardSlots();applyAccHp();nav();renderResources();let p=S.activePage;$('#subtitle').textContent=p==='game'?'REAL-TIME COMBAT':p.toUpperCase()+' • FANTASY REALM';$('#screen').innerHTML=p==='home'?home():p==='inventory'?inv():p==='roll'?rollPage():p==='trait'?traitPage():p==='star'?starPage():p==='index'?indexPage():p==='game'?gamePage():p==='trial'?trialPage():p==='boss'?bossPage():p==='equipment'?equipmentPage():p==='gear'?gearPage():p==='chest'?chestPage():p==='shop'?shopPage():p==='winter'?winterPage():home();if(p==='inventory')invTab(invCurrent);if(p==='roll')rollTab(rollCurrent);if(p==='trait'){traitSelects()}if(p==='index')renderIndex();if(p==='game'){canvas=$('#world');ctx=canvas.getContext('2d');setupJoystick();if(!enemies.length)spawnWave();drawWorld();if(gameTimer)cancelAnimationFrame(gameTimer);lastFrame=performance.now();gameTimer=requestAnimationFrame(loop)}}document.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'].includes(e.key)){keys[e.key]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault()}if(e.key===' '){attack();e.preventDefault()}if(e.key==='Shift')dash()});document.addEventListener('keyup',e=>{keys[e.key]=false});document.addEventListener('pointerup',()=>{for(const k of Object.keys(keys))keys[k]=false});
// ===== PHỤ KIỆN BUFF =====
const ACC={band:['Ice Headband & Sash','🎗️ Băng Đô Đai Băng','+50% Melee ATK · +75% Skill ATK · đòn cận chiến Slow 10% 0,5s'],
 hat:['Hoyomi Christmas Hat & Antlers','🦌 Mũ Noel & Sừng Nai','+30% Speed · +50% Melee ATK · +25% Max HP'],
 skin:['Yosi Christmas Skin','👘 Yosi Skin (cho Yosi Pet)','+75% Skill ATK · +25% Melee ATK cho Yosi'],
 blade:['Crimson Eclipse Katana','🗡️ Katana cho Yosi Pet','Mỗi đòn của Yosi hồi 0,2% HP cho chủ']};
function ownsAcc(k){return k==='blade'?S.weapons.includes(ACC[k][0]):(S.res[ACC[k][0]]||0)>0}
function accMelee(){return 1+(S.acc?.band?.5:0)+(S.acc?.hat?.5:0)}
function applyAccHp(){const p=S.player,full=p.hp>=p.maxHp;p.maxHp-=S.accHp||0;S.accHp=Math.round(p.maxHp*((S.acc?.hat?.25:0)+((S.equippedCards||[]).includes('MAGMA GOLEM')?.08:0)+traitHpPct()+buffSum('hp')/100+starSum('hp')/100+gearSum('hp')/100));p.maxHp+=S.accHp;p.hp=S.activePage!=='game'&&full?p.maxHp:Math.min(p.hp,p.maxHp)}
function toggleAcc(k){S.acc=S.acc||{};if(!S.acc[k]&&!ownsAcc(k))return toast('Ông chưa có '+ACC[k][1]);S.acc[k]=!S.acc[k];applyAccHp();save();render()}
const LOADOUT_COST=[null,['Silver Coin',100000],['Gold Coin',20000]];
function loadoutState(){S.loadouts=S.loadouts||[null,null,null];S.loadoutOpen=S.loadoutOpen||1;return S.loadouts}
function saveLoadout(i){loadoutState();if(i>=S.loadoutOpen)return;if(S.loadouts[i]&&!confirm('Ghi đè bộ '+(i+1)+'?'))return;S.loadouts[i]={weapon:S.equippedWeapon||null,cards:[...S.equippedCards],copy:[...(S.equippedCopy||[])],acc:{...(S.acc||{})}};save();toast('Đã lưu bộ '+(i+1));render()}
function useLoadout(i){const l=loadoutState()[i];if(!l||i>=S.loadoutOpen)return;S.equippedWeapon=l.weapon&&S.weapons.includes(l.weapon)?l.weapon:null;S.equippedCards=[...l.cards];S.equippedCopy=[...(l.copy||[])];S.acc={};for(const k in l.acc)if(l.acc[k]&&ownsAcc(k))S.acc[k]=true;normalizeCardSlots();applyAccHp();save();toast('Đã mặc bộ '+(i+1));render()}
function openLoadout(i){loadoutState();if(i!==S.loadoutOpen)return toast('Mở ô trước đó đã nhé.');const [k,n]=LOADOUT_COST[i];if((S.res[k]||0)<n)return toast('Không đủ '+fmt(n)+' '+k+'!');if(!confirm('Mở ô '+(i+1)+' với '+fmt(n)+' '+k+'?'))return;S.res[k]-=n;S.loadoutOpen=i+1;save();render()}
function loadoutPanel(){const l=loadoutState();return `<div class="panel"><h3>💾 Kho bộ trang bị</h3>${[0,1,2].map(i=>{if(i>=S.loadoutOpen){const [k,n]=LOADOUT_COST[i];return `<div class="stat row between"><span>🔒 Bộ ${i+1}</span><button onclick="openLoadout(${i})">Mở: ${fmt(n)} ${k}</button></div>`}const x=l[i];return `<div class="stat"><b>Bộ ${i+1}</b><div class="small muted">${x?[x.weapon,...x.cards].filter(Boolean).join(' • ')||'Bộ trống':'Chưa lưu'}</div><div class="row wrap"><button onclick="saveLoadout(${i})">Lưu đồ đang mặc</button>${x?`<button class="primary" onclick="useLoadout(${i})">Mặc bộ này</button>`:''}</div></div>`}).join('')}</div>`}
function equipmentPage(){return equipmentPageBase()+buffPanel()+loadoutPanel()+statsPanel()+`<div class="panel"><h3>🎄 Phụ kiện Buff</h3>${Object.entries(ACC).map(([k,a])=>`<div class="stat row between"><div><b>${a[1]}</b><div class="small muted">${a[2]}</div></div><button class="${S.acc?.[k]?'primary':''}" onclick="toggleAcc('${k}')">${S.acc?.[k]?'Đang đeo ✔':ownsAcc(k)?'Đeo':'Chưa có'}</button></div>`).join('')}</div>`}

// ===== PET SỰ KIỆN (% tính theo Melee ATK nhân vật) =====
const M=18; // 1m = 18px
let ev={};
function resetEvent(){ev={hits:0,woke:false,wave:0,slash:0,floor:null,stack:0,zones:[],shots:[],stored:0,stunSeen:0}}
resetEvent();
const has=n=>(S.equippedCards||[]).includes(n);
function baseMelee(n='YOSI (PET)'){return meleeAtk(n)}
function yosiMelee(){const on=ev.floor&&performance.now()<ev.floor.until;return baseMelee()*(1+(S.acc?.skin?.25:0)+(on?.3:0))}
const near=(x,y,r)=>enemies.filter(e=>Math.hypot(e.x-x,e.y-y)<=r+(e.boss?15:0));
function push(e,m){const p=S.player,dx=e.x-p.x,dy=e.y-p.y,l=Math.hypot(dx,dy)||1;e.x=Math.max(18,Math.min(WW-18,e.x+dx/l*m*M));e.y=Math.max(18,Math.min(WH-18,e.y+dy/l*m*M))}
function slow(e,t,pct){if(!(e.slow>0)||pct>=(e.slowPct||0))e.slowPct=pct;e.slow=Math.max(e.slow||0,t)}
function yosiHit(list,dmg,color){for(const e of list){petHit(e,dmg,color);ev.hits++}
 if(list.length&&S.acc?.blade)healPlayer(S.player.maxHp*.002,'Katana Yosi');
 if(!ev.woke&&ev.hits>=75){ev.woke=true;floatText(S.player.x,S.player.y-60,'KHẮC BĂNG!','#4db8ff');toast('Yosi thức tỉnh Băng Thần!')}}
function yosiSkill(){const p=S.player,run=gameTimer;floatText(p.x,p.y-48,'Yosi gồng 3s...','#bfefff');addFx({type:'shield',x:p.x,y:p.y,color:'#8cecff',r:60,life:3});
 const yrun=ev;gameTimeout(()=>{if(yrun!==ev||!canvas?.isConnected||S.activePage!=='game'||gameOver)return;const x=p.x,y=p.y,r=25*M;
  ev.floor={x,y,r,until:performance.now()+10000};
  const list=near(x,y,r);for(const e of list){e.stun=Math.max(e.stun||0,1);slow(e,1,.75);push(e,4)}
  yosiHit(list,yosiMelee()*5.5*skillMult()*(1+(S.acc?.skin?.75:0)),'#8cecff')},3000)}
function yosiCardSkill(dir){const p=S.player,a0=Math.atan2(dir.y,dir.x);
 addFx({type:'slash',x:p.x,y:p.y,dir:a0,r:140,color:'#bfefff',life:.7});
 const list=enemies.filter(e=>{let a=Math.atan2(e.y-p.y,e.x-p.x)-a0;a=Math.atan2(Math.sin(a),Math.cos(a));return Math.hypot(e.x-p.x,e.y-p.y)<=20*M&&Math.abs(a)<=20*Math.PI/180});
 for(const e of list){addFx({type:'ice',x:e.x,y:e.y,color:'#bfefff',r:30,life:.8});e.stun=Math.max(e.stun||0,2);slow(e,5,.5);petHit(e,meleeAtk('YOSI (CARD)')*skillMult()*2.5,'#bfefff')}}
function candy(e){ev.stack=0;if(!e.mark)return;if(performance.now()>e.mark.until){e.mark=null;return}
 if(++e.mark.n>=4){e.mark=null;addFx({type:'sunburst',x:e.x,y:e.y,color:'#ff5566',r:55,life:.7});floatText(e.x,e.y-45,'🍬 CANDY CANE','#ff8899');petHit(e,meleeAtk('HOYOMI (PET)')*skillMult(),'#ff5566')}}
function hoyomiSkill(x,y){const half=7.5*M;addFx({type:'sunburst',x,y,color:'#5dffb0',r:half,life:1});
 for(const e of enemies.filter(e=>Math.abs(e.x-x)<=half&&Math.abs(e.y-y)<=half)){e.stun=Math.max(e.stun||0,2.5);e.mark={until:performance.now()+7000,n:0};petHit(e,meleeAtk('HOYOMI (PET)')*skillMult()*2,'#5dffb0')}
 healPlayer(S.player.maxHp*.005,'Hoyomi')}
function eventPassives(ts,dt){const p=S.player;
 moveShots(dt);tickDots();updateHazards(ts,dt);if(gameOver)return;if(p.shield>0&&p.shieldUntil&&p.shieldUntil<ts)p.shield=0;
 for(const z of [...ev.zones]){const now=performance.now();if(now>=z.next&&z.next<=z.until+60){z.next+=z.every;z.fn()}if(z.next>z.until+60)ev.zones.splice(ev.zones.indexOf(z),1)}
 if(p.stunUntil>ts&&p.stunUntil!==ev.stunSeen){if(p.stunResistUntil>ts&&Math.random()<.3)p.stunUntil=0;else if(eq('VALKYRIE'))p.stunUntil=ts+(p.stunUntil-ts)*.9;ev.stunSeen=p.stunUntil}
 if(ev.floor&&ts<ev.floor.until){for(const e of near(ev.floor.x,ev.floor.y,ev.floor.r)){if(!(e.slow>0)||(e.slowPct||0)<.4){e.slow=.2;e.slowPct=.4}e.vuln=.2;e.vulnUntil=ts+200;e.vulnBonus=.2}}
 if(has('YOSI (PET)')&&ts-ev.wave>=(ev.woke?1300:1500)){const t=closestEnemy(170);if(t){ev.wave=ts;const r=ev.woke?120:90,list=near(t.x,t.y,r),on=ev.floor&&ts<ev.floor.until;
   addFx({type:'ring',x:t.x,y:t.y,color:ev.woke?'#2f7bff':'#8cecff',r:r*.6,life:.4});
   for(const e of list){push(e,.5);slow(e,.5,.2);if(Math.random()<(on?.25:.15))e.stun=Math.max(e.stun||0,on?1.5:1)}
   yosiHit(list,yosiMelee()*(ev.woke?1.75:1.5),'#8cecff')}}
 if(has('HOYOMI (PET)')&&ts-ev.slash>=1700){const t=closestEnemy(190);if(t){ev.slash=ts;const list=near(t.x,t.y,100);
   hoyoSwing(t,list);
   const chain=enemies.filter(e=>list.includes(e)||list.some(o=>Math.hypot(o.x-e.x,o.y-e.y)<80));
   const bonus=1+Math.min(.3,.03*chain.length);
   for(const e of chain){e.electricUntil=ts+1100;e.electricTick=0;e.electricPct=.005}
   for(const e of list){e.stun=Math.max(e.stun||0,.5);push(e,2);petHit(e,baseMelee('HOYOMI (PET)')*1.9*bonus,'#ff475e');candy(e)}
   healPlayer(p.maxHp*.005,'Hoyomi')}}
}

// ===== CHỈ SỐ & SKILL CARD/PET (mọi % tính theo Melee ATK hiện tại) =====
const eq=n=>(S.equippedCards||[]).includes(n);
function meleeAtk(name){const p=S.player,now=performance.now(),w=DB.weapons.find(x=>x[0]===S.equippedWeapon);
 let m=accMelee()*(1+(eq('SPARK DRONE')?.06:0)+(eq('VALKYRIE')?.10:0)+0);
 if(p.meleeBuffUntil>now)m*=1+(p.meleeBuffPct||.3);if(p.atkBuffUntil>now)m*=1+(p.atkBuffPct||.1);
 m*=allTraitMult('atk')*allTraitMult('melee')*monarch(1.3)*(1+buffSum('melee')/100)*(1+gearSum('melee')/100)*(1+gearSum('atk')/100)*(1+buffSum('team')/100)*(1+starSum('atk')/100)*(1+starSum('melee')/100);
 return (p.atk+MELEE_BONUS+(w?w[3]*(1+wb().atk):0))*m}
const MELEE_BONUS=400;
// HP sàn của boss tính theo dame chưa cộng bonus, để tăng dame gốc không làm boss trâu theo
function bossAtkRef(){const p=S.player,w=DB.weapons.find(x=>x[0]===S.equippedWeapon),b=p.atk+(w?w[3]:0);return meleeAtk(null)*b/(b+MELEE_BONUS)}
// ===== CHỈ SỐ NHÂN VẬT =====
const BASE_SKILL_ATK=300,SKILL_BONUS=700;
function skillMult(){const b={'Apprentice Wooden Staff':.05,'Volt Spark Staff':.08,'Shadow Feather Fan':.10,'Void Nebula Staff':.12}[S.equippedWeapon]||0;
 return (1+b+(eq('VENOM SPIDER')?.08:0)+(eq('ASTRAL NOVA')?.12:0)+(eq('DRAXIS')?.10:0))*(S.acc?.band?1.75:1)}
// Skill ATK = (300 + ATK vũ khí) x buff "mọi ATK" x buff Skill (buff chỉ dành cho Melee không tính)
function skillAtk(name){const p=S.player,now=performance.now(),w=DB.weapons.find(x=>x[0]===S.equippedWeapon);
 let m=(p.atkBuffUntil>now?1+(p.atkBuffPct||.1):1)*allTraitMult('atk')*monarch(1.3)*(1+buffSum('team')/100)*(1+starSum('atk')/100);
 return (BASE_SKILL_ATK*(1+.04*(p.level-1))+SKILL_BONUS+(w?w[3]*(1+wb().atk):0))*m*skillMult()*(1+wb().skill)*(1+(gearSum('atk')+gearSum('skill'))/100)}
// Defend: cộng điểm %, giảm sát thương nhận vào (tối đa 60)
function defendStat(){const p=S.player,now=performance.now();let d=0;
 if(p.guardUntil>now)d+=10;if(p.defenseBuffUntil>now)d+=15;if(p.defense2Until>now)d+=(p.defense2Pct||.2)*100;
 if(S.equippedWeapon==='Shadow Feather Fan')d+=5;if(eq('SANDER'))d+=6;if(eq('PYRMA'))d+=12;if(eq('AELORIA'))d+=15;if(eq('VERYALIA'))d+=15;
 if(playerAnim.dash>0&&eq('KITSUNE SHADOW'))d+=10;d+=gearSum('def');if(gearWorn('gt')&&gState.wardUntil>performance.now())d=Math.max(d,50);return Math.min(60,Math.round(d))}
// Vampire: 1 điểm = hút 1% sát thương gây ra (0-100)
function vampireStat(){const p=S.player;let v=(p.vampUntil>performance.now()?(p.vampRate||.15)*100:0)+wb().vamp+gearSum('vamp');if(gearWorn('bv')&&gState.bloodUntil>performance.now())v=Math.max(v,30);if(eq('VERYALIA'))v+=12;
 const keys=[...(S.equippedCards||[]).filter(Boolean).map(n=>'card:'+n),'weapon:'+S.equippedWeapon];if(keys.some(k=>/abyssal slayer/i.test(S.traits[k]||'')))v+=10;
 return Math.min(100,Math.round((v+buffSum('vamp'))*10)/10)}
// Healing: 1 điểm = +0,1% Max HP cho mỗi nhịp hồi 2s (0-100)
function healingStat(){return Math.min(100,Math.round(((eq('AELORIA')?10:0)+buffSum('regen')*10+gearSum('heal'))*10)/10)}
function speedStat(){const p=S.player;return Math.round(100*(S.acc?.hat?1.3:1)*(p.speedUntil>performance.now()?(p.speedMultiplier||1.3):1)*passiveSpeed())}
function statsPanel(){return `<div class="panel"><h3>📊 Chỉ số nhân vật</h3>${[['❤️ HP',fmt(S.player.maxHp),'hồi 1% mỗi 2s'],['👟 Speed',speedStat(),''],['⚔️ Melee ATK',fmt(Math.round(meleeAtk(null))),''],['✨ Skill ATK',fmt(Math.round(skillAtk(null))),''],['🛡️ Defend',defendStat()+'%','giảm sát thương nhận'],['🩸 Vampire',vampireStat()+'/100','chỉ đòn Melee ATK: bản thân 1%, card/pet 0,1%'],['💚 Healing',healingStat()+'/100','1 = +0,1% HP mỗi 2s']].map(([a,v,n])=>`<div class="stat row between"><span>${a} <span class="small muted">${n}</span></span><b>${v}</b></div>`).join('')}</div>`}
function passiveSpeed(){const now=performance.now();return (1+buffSum('speed')/100)*(1+gearSum('speed')/100)*(hasTrait(/chrono overlord/i)?1.25:1)*(1+(eq('PHOENIX')?.15:0)+(eq('WIND')?.05:0)+(eq('CÚ ĐÊM')?.05:0)+(eq('SPARK DRONE')?.04:0)+(eq('KITSUNE SHADOW')?.12:0)+(S.equippedWeapon==='Rookie Twin Daggers'?.03:S.equippedWeapon==='Zephyr Wind Bow'?.06:0)+(S.player.hasteUntil>now?.15:0))}

const sec=s=>performance.now()+s*1000;
function later(s,fn){const run=ev;gameTimeout(()=>{if(run===ev&&canvas?.isConnected&&S.activePage==='game'&&!gameOver)fn()},s*1000)}
function zone(dur,every,fn,end){ev.zones.push({until:sec(dur),every:every*1000,next:performance.now()+every*1000,fn,end})}
const box=(x,y,side)=>enemies.filter(e=>Math.abs(e.x-x)<=side*M/2+14&&Math.abs(e.y-y)<=side*M/2+14);
const cone=(dir,range,deg)=>{const p=S.player,a0=Math.atan2(dir.y,dir.x);return enemies.filter(e=>{let a=Math.atan2(e.y-p.y,e.x-p.x)-a0;a=Math.atan2(Math.sin(a),Math.cos(a));return Math.hypot(e.x-p.x,e.y-p.y)<=range*M+14&&Math.abs(a)<=deg*Math.PI/360})};
const line=(x,y,dir,len,wid)=>enemies.filter(e=>{const vx=e.x-x,vy=e.y-y,along=vx*dir.x+vy*dir.y;return along>=0&&along<=len*M&&Math.abs(vx*dir.y-vy*dir.x)<=wid*M/2+14});
const stun=(e,t)=>e.stun=Math.max(e.stun||0,t);
function weak(e,t,pct){const on=e.vulnUntil>performance.now();e.vulnBonus=on?Math.max(e.vulnBonus||0,pct):pct;e.vulnUntil=Math.max(on?e.vulnUntil:0,sec(t));e.vuln=Math.max(e.vuln||0,t)}
function confuse(e,t){if(!(e.confuseUntil>performance.now()))e.confuseA=Math.random()*6.28;e.confuseUntil=Math.max(e.confuseUntil||0,sec(t))}
function silence(e,t){e.silenceUntil=Math.max(e.silenceUntil||0,sec(t))}
function noHeal(e,t,pct){e.antiHealUntil=sec(t);e.antiHeal=pct}
function dot(e,key,o){e.dots=e.dots||{};e.dots[key]={every:1,...o,until:sec(o.t)+60,next:sec(o.every||1)}}
function tickDots(){const now=performance.now();for(const e of [...enemies])for(const k in e.dots||{}){const d=e.dots[k];if(now>=d.next&&d.next<=d.until){d.next+=d.every*1000;damageEnemy(e,(d.flat||0)+pctDmg(e,(d.cur||0)*e.hp+(d.max||0)*(e.max||e.hp)),d.color)}if(d.next>d.until)delete e.dots[k]}}
const burnAmp=()=>eq('DRAXIS')?1.1:1;
function movePlayer(dir,m){const p=S.player;p.x=Math.max(20,Math.min(WW-20,p.x+dir.x*m*M));p.y=Math.max(20,Math.min(WH-20,p.y+dir.y*m*M))}
function pull(e,x,y,part){e.x+=(x-e.x)*part;e.y+=(y-e.y)*part}
function addShield(pct,cap,dur){const p=S.player,cur=p.shield||0;p.shield=Math.max(cur,Math.min(p.maxHp*cap,cur+p.maxHp*pct));p.shieldUntil=Math.max(p.shieldUntil||0,sec(dur))}
function buff(key,pct,t){const p=S.player,on=p[key+'Until']>performance.now();p[key+'Pct']=on?Math.max(p[key+'Pct']||0,pct):pct;p[key+'Until']=Math.max(on?p[key+'Until']:0,sec(t))}
function speed(mult,t){const p=S.player;p.speedUntil=sec(t);p.speedMultiplier=mult}
const fx2=(type,x,y,r,color,life=1)=>addFx({type,x,y,r,color,life});
const beam=(x,y,tx,ty,color,life=.25)=>addFx({type:'beam',x,y,tx,ty,color,life});

// Vật thể bay: pierce = xuyên, target = tự đuổi, end = gọi khi tới nơi
function shoot(o){const m={x:S.player.x,y:S.player.y,speed:720,r:10,color:'#fff',kind:'orb',pierce:false,n:0,age:0,hit:new Set(),...o};
 const tx=m.target?m.target.x:m.tx,ty=m.target?m.target.y:m.ty,dx=tx!=null?tx-m.x:m.dir.x,dy=tx!=null?ty-m.y:m.dir.y,l=Math.hypot(dx,dy)||1;
 m.dir={x:dx/l,y:dy/l};m.left=m.range??l;m.tx=tx;m.ty=ty;ev.shots.push(m);return m}
function moveShots(dt){for(const m of [...ev.shots]){m.age+=dt;
 if(m.target){if(enemies.includes(m.target)){m.tx=m.target.x;m.ty=m.target.y}const dx=m.tx-m.x,dy=m.ty-m.y,l=Math.hypot(dx,dy);if(l>1){m.dir={x:dx/l,y:dy/l};m.left=l}else m.left=0}
 const step=Math.min(m.speed*dt,m.left),ox=m.x,oy=m.y;m.x+=m.dir.x*step;m.y+=m.dir.y*step;m.left-=step;let done=m.left<=.5;
 if(m.pierce){for(const e of [...enemies]){if(m.hit.has(e))continue;const t=Math.max(0,Math.min(step,(e.x-ox)*m.dir.x+(e.y-oy)*m.dir.y));if(Math.hypot(e.x-ox-m.dir.x*t,e.y-oy-m.dir.y*t)<=m.r+14+(e.boss?15:0)){m.hit.add(e);m.onHit?.(e,m.n++);if(m.max&&m.n>=m.max){done=true;break}}}}
 if(done){ev.shots.splice(ev.shots.indexOf(m),1);if(m.target&&enemies.includes(m.target))m.onHit?.(m.target,0);m.end?.(m.tx??m.x,m.ty??m.y)}}}
function drawShots(){if(!ctx)return;for(const m of ev.shots){if(m.kind==='shion'||m.kind==='suheng')continue;ctx.save();ctx.translate(m.x,m.y);const a=Math.atan2(m.dir.y,m.dir.x),k=m.kind,r=m.r;ctx.fillStyle=ctx.strokeStyle=m.color;ctx.shadowColor=m.color;ctx.shadowBlur=14;
 if(k==='saw'){ctx.rotate(m.age*28);ctx.beginPath();for(let i=0;i<20;i++){const q=i*Math.PI/10,d=i%2?r*.7:r*1.15;ctx[i?'lineTo':'moveTo'](Math.cos(q)*d,Math.sin(q)*d)}ctx.closePath();ctx.fill();ctx.fillStyle='#2a1830';ctx.beginPath();ctx.arc(0,0,r*.3,0,Math.PI*2);ctx.fill()}
 else{ctx.rotate(a);
  if(k==='wave'){ctx.lineCap='round';ctx.lineWidth=6;ctx.beginPath();ctx.arc(-r*.7,0,r,-1.1,1.1);ctx.stroke();ctx.globalAlpha=.4;ctx.lineWidth=12;ctx.beginPath();ctx.arc(-r,0,r*.9,-.9,.9);ctx.stroke()}
  else{const tail=k==='spear'?34:k==='beam'?70:18,w=k==='beam'?r*.8:Math.min(r,7);
   ctx.globalAlpha=.35;ctx.beginPath();ctx.moveTo(-tail,0);ctx.lineTo(0,-w);ctx.lineTo(0,w);ctx.fill();ctx.globalAlpha=1;ctx.beginPath();ctx.ellipse(0,0,k==='spear'?16:w+2,k==='spear'?4:w,0,0,Math.PI*2);ctx.fill()}}
 ctx.restore()}}

// c: {p,mel(),sk(),x,y (mục tiêu),target,dir}
const SKILLS={
'IRON SKIN':c=>{c.p.guardUntil=sec(2);fx2('shield',c.p.x,c.p.y,42,'#b8e8ff',1.1)},
'WIND':c=>{speed(1.3,2);fx2('wind',c.p.x,c.p.y,60,'#9affd7',.8)},
'ETERNAL':c=>{const d=c.mel*.12;zone(3,1,()=>{fx2('ring',c.p.x,c.p.y,3*M,'#ff744d',.5);for(const e of near(c.p.x,c.p.y,3*M))damageEnemy(e,d*burnAmp(),'#ff744d')})},
'QUAKE':c=>{fx2('slam',c.x,c.y,75,'#e4c28a',.65);const t=Math.random()<.2?1:.3;for(const e of box(c.x,c.y,6)){stun(e,t);push(e,2);damageEnemy(e,c.sk*.15,'#e4c28a')}},
'GAIA':c=>{startHealOverTime(.05,5000,'Gaia');fx2('heal',c.p.x,c.p.y,85,'#7affb7',1.2)},
'DIVINAL LIGHT':c=>{startHealOverTime(.04,5000,'Divinal Light');c.p.vampUntil=sec(5);c.p.vampRate=.2;c.p.stunResistUntil=sec(5);fx2('heal',c.p.x,c.p.y,85,'#fff3a1',1.2)},
'SHINY':c=>{fx2('meteor',c.x,c.y,40,'#ff765f');const d=c.sk*.3;later(.3,()=>{for(const e of box(c.x,c.y,3)){stun(e,1);damageEnemy(e,d,'#ffb36a')}})},
'CONTROL':c=>{fx2('scan',c.p.x,c.p.y,30*M,'#b99aff',.8);for(const e of near(c.p.x,c.p.y,30*M)){slow(e,3,.1);weak(e,3,.075)}},
'PHOENIX':c=>{const d=c.mel*.75,dir=c.dir;let x=c.p.x,y=c.p.y;const v=addFx({type:'tornado',x,y,tx:x,ty:y,r:40,color:'#ff744d',age:0,life:5,dmg:0,tick:Infinity});
  zone(5,.5,()=>{x+=dir.x*1.5*M;y+=dir.y*1.5*M;if(v){v.x=v.tx=x;v.y=v.ty=y}for(const e of box(x,y,4)){damageEnemy(e,d,'#ff744d');pull(e,x,y,.2)}})},
'FROSTBOUND':c=>{fx2('ice',c.x,c.y,36,'#8cecff',1.5);for(const e of box(c.x,c.y,3)){stun(e,1.5);slow(e,3.5,.2);damageEnemy(e,c.sk*.3,'#8cecff')}},
'GHOUL':c=>{const x=c.p.x,y=c.p.y;buff('meleeBuff',.3,7);speed(1.55,7);c.p.vampUntil=sec(7);c.p.vampRate=.15;c.p.dashBuffUntil=sec(7);fx2('darkring',x,y,45,'#b99aff',7);
  zone(7,.5,()=>{for(const e of box(x,y,5)){slow(e,.7,.1);weak(e,.7,.04);silence(e,.5)}});floatText(x,y-40,'MELEE ↑ • SPEED ↑','#c9a4ff')},
'ROOTBIND':c=>{fx2('roots',c.x,c.y,63,'#8fe388');const l=box(c.x,c.y,7);for(const e of l){stun(e,.3);damageEnemy(e,c.sk*.15,'#8fe388')}if(l.length)healPlayer(c.p.maxHp*.02*Math.min(3,l.length),'Rootbind')},
'AELORIA':c=>{fx2('sunburst',c.x,c.y,90,'#8feaff');const d=c.sk*.95;for(const e of box(c.x,c.y,10))shoot({color:'#8feaff',r:7,speed:620,target:e,onHit:o=>{slow(o,3,.2);weak(o,5,.1);stun(o,1.2);damageEnemy(o,d,'#8feaff')}})},
'ELOVIA':c=>{addShield(.25,.35,3);buff('defense2',.2,3);startHealOverTime(.003,3000,'Elovia');fx2('shield',c.p.x,c.p.y,65,'#b8a0ff',1.3);for(const e of box(c.p.x,c.p.y,10)){weak(e,1.5,.2);slow(e,1.5,.05)}},
'OVERTIME':c=>{fx2('clock',c.x,c.y,45,'#ffe18c',1.5);later(1.5,()=>{for(const e of box(c.x,c.y,5)){stun(e,2);weak(e,5,.15);floatText(e.x,e.y-30,'⏳','#ffe18c')}})},
'ORRIN':c=>{fx2('blackhole',c.x,c.y,108,'#b18cff',1.5);const d=c.sk*2;zone(1.5,.1,()=>{for(const e of box(c.x,c.y,12))pull(e,c.x,c.y,.12)});later(1.5,()=>{fx2('burst',c.x,c.y,108,'#b18cff',.6);for(const e of box(c.x,c.y,12)){stun(e,1);damageEnemy(e,d,'#b18cff')}})},
'VERYALIA':c=>{fx2('trident',c.x,c.y,63,'#ff526f');const l=box(c.x,c.y,7);for(const e of l){damageEnemy(e,c.sk*1.5,'#ff526f');dot(e,'hellfire',{t:3,max:.02*burnAmp(),color:'#ff526f'})}if(l.length)healPlayer(c.p.maxHp*.01*l.length,'Veryalia');
  zone(3,.75,()=>{fx2('ring',c.x,c.y,63,'#ff526f',.4);for(const e of box(c.x,c.y,7)){slow(e,1,.3);weak(e,1,.15);stun(e,.3)}})},
'BÓNG BÓNG':c=>{fx2('bubbles',c.x,c.y,27,'#8cecff');for(const e of box(c.x,c.y,3)){slow(e,2,.3);damageEnemy(e,c.sk*.25,'#8cecff')}},
'NẤM LÙN':c=>{fx2('spores',c.x,c.y,27,'#c8a2ff',4);const d=c.sk*.2;zone(4,1,()=>{for(const e of box(c.x,c.y,3)){slow(e,1.2,.3);damageEnemy(e,d,'#c8a2ff')}})},
'CÚ ĐÊM':c=>{fx2('scan',c.p.x,c.p.y,15*M,'#d7c6ff',.65);for(const e of near(c.p.x,c.p.y,15*M))weak(e,3,.05);floatText(c.p.x,c.p.y-35,'CÚ ĐÊM • SCAN','#d7c6ff')},
'HỒ LY LỬA':c=>{const d=c.sk*.3,b=c.mel*.05*burnAmp();for(let i=0;i<3&&enemies.length;i++){const t=enemies[i%enemies.length];later(i*.12,()=>firePetProjectile(t,d,'#ff8d66',{onHit:e=>dot(e,'foxfire',{t:3,flat:b,color:'#ff8d66'})}))}},
'THỦY LINH':c=>{const x=c.p.x,y=c.p.y,d=c.sk*.2;fx2('puddle',x,y,88,'#65dfff',4);c.p.puddleUntil=sec(4);c.p.puddleHealRate=.02;for(const e of near(x,y,88))damageEnemy(e,d,'#65dfff');
  zone(4,.5,()=>{for(const e of near(x,y,88))slow(e,.7,.35);c.p.burnUntil=0;c.p.poisonUntil=0})},
'LÔI ƯNG':c=>{fx2('lightning',c.x,c.y,36,'#ffe86a');const d=c.sk*.45;later(.25,()=>{for(const e of box(c.x,c.y,4)){stun(e,.5);damageEnemy(e,d,'#ffe86a')}})},
'ĐÁ CUỘI':c=>{const t=c.target;if(t){c.p.x=t.x-c.dir.x*24;c.p.y=t.y-c.dir.y*24;movePlayer(c.dir,0);fx2('slam',t.x,t.y,40,'#e4c28a',.5);push(t,1);damageEnemy(t,c.mel*.2,'#e4c28a')}},
'SHION':c=>{const d=c.sk*3.5,dir=c.dir;floatText(c.p.x,c.p.y-45,'Shion tụ kiếm 2s...','#c9a0ff');fx2('shield',c.p.x,c.p.y,50,'#c9a0ff',2);
  later(2,()=>{const hit=new Set(),a=Math.atan2(dir.y,dir.x);for(let i=-4;i<=4;i++){const q=a+i*12*Math.PI/180;shoot({kind:'wave',color:'#c9a0ff',r:30,speed:800,pierce:true,dir:{x:Math.cos(q),y:Math.sin(q)},range:16*M,onHit:e=>{if(hit.has(e))return;hit.add(e);slow(e,3,.3);weak(e,3,.2);stun(e,1);silence(e,3);noHeal(e,3,.25);push(e,3);damageEnemy(e,d,'#c9a0ff')}})}})},
'SEN':c=>{const x=c.p.x,y=c.p.y,d=c.sk*2.75;fx2('darkring',x,y,15*M,'#f6d98b',2.5);
  later(2.5,()=>{for(let i=0;i<3;i++){const a=-Math.PI/2+i*Math.PI*2/3,px=c.x+Math.cos(a)*5*M,py=c.y+Math.sin(a)*5*M;fx2('pagoda',px,py,60,'#f6d98b');for(const e of box(px,py,10)){stun(e,2);damageEnemy(e,d,'#f6d98b')}
    fx2('puddle',px,py,70,'#ffd76a',5);zone(5,1,()=>{for(const e of box(px,py,10)){slow(e,1.2,.2);weak(e,1.2,.1)}if(Math.abs(c.p.x-px)<=5*M&&Math.abs(c.p.y-py)<=5*M)healPlayer(c.p.maxHp*.005,'Hồ tiên')})}})},
'SANDER':c=>{fx2('sand',c.x,c.y,36,'#e4c28a');zone(1,.1,()=>{for(const e of box(c.x,c.y,4))pull(e,c.x,c.y,.08)});for(const e of box(c.x,c.y,4)){slow(e,2,.15);silence(e,1);damageEnemy(e,c.sk*.35,'#e4c28a')}},
'VENOM SPIDER':c=>{const t=closestEnemy(12*M);if(!t)return;const d=c.sk*.3;shoot({color:'#c48cff',r:8,speed:700,target:t,onHit:e=>{fx2('web',e.x,e.y,25,'#c48cff',1.2);stun(e,1.2);dot(e,'venom',{t:3,max:.015,color:'#b4ff71'});damageEnemy(e,d,'#c48cff')}})},
'MAGMA GOLEM':c=>{fx2('slam',c.x,c.y,36,'#ff8a50',.65);for(const e of box(c.x,c.y,4)){stun(e,.4);push(e,1.5);damageEnemy(e,c.mel*.4,'#ff8a50')}},
'ZEPHYR FAIRY':c=>{const x=c.p.x,y=c.p.y,l=line(x,y,c.dir,4,3);movePlayer(c.dir,4);speed(1.2,3);fx2('wind',c.p.x,c.p.y,50,'#9affd7',.8);for(const e of l){push(e,1);damageEnemy(e,c.sk*.25,'#9affd7')}},
'SPARK DRONE':c=>{const d=c.sk*.45;shoot({kind:'beam',color:'#67eaff',r:13,speed:800,pierce:true,dir:c.dir,range:5*M,onHit:e=>damageEnemy(e,d,'#67eaff')})},
'PYRMA':c=>{fx2('pillars',c.x,c.y,54,'#d7c59a',2.5);const l=box(c.x,c.y,6);for(const e of l){slow(e,2.5,.25);weak(e,2.5,.1);damageEnemy(e,c.sk*.85,'#d7c59a')}
  zone(2.5,.05,()=>{for(const e of l){e.x=Math.max(c.x-3*M,Math.min(c.x+3*M,e.x));e.y=Math.max(c.y-3*M,Math.min(c.y+3*M,e.y))}})},
'SNAKER':c=>{fx2('poison',c.x,c.y,63,'#a9ff71',4);const d=c.sk*.25;let n=0;zone(4,.5,()=>{n++;for(const e of box(c.x,c.y,7)){noHeal(e,1,.25);damageEnemy(e,d+(n%2?0:pctDmg(e,e.hp*.01)),'#a9ff71')}})},
'VALKYRIE':c=>{const tx=Math.max(20,Math.min(WW-20,c.target?c.x:c.p.x+c.dir.x*15*M)),ty=Math.max(20,Math.min(WH-20,c.target?c.y:c.p.y+c.dir.y*15*M)),d=c.sk*1.1;shoot({kind:'spear',color:'#fff0a0',r:12,speed:900,tx,ty,end:()=>{fx2('burst',tx,ty,45,'#fff0a0',.6);for(const e of box(tx,ty,5)){stun(e,1);damageEnemy(e,d,'#fff0a0')}}});buff('atkBuff',.15,4)},
'KITSUNE SHADOW':c=>{fx2('clones',c.x,c.y,54,'#b68cff',.8);for(const e of box(c.x,c.y,6)){silence(e,1.5);damageEnemy(e,c.sk*.95,'#b68cff')}},
'ASTRAL NOVA':c=>{fx2('blackhole',c.x,c.y,5*M,'#b99aff',2);const d=c.sk*1.2;zone(2,.1,()=>{for(const e of near(c.x,c.y,5*M)){pull(e,c.x,c.y,.05);slow(e,.3,.5)}});later(2,()=>{fx2('burst',c.x,c.y,95,'#b99aff',.7);for(const e of near(c.x,c.y,5*M)){const dx=e.x-c.x,dy=e.y-c.y,l=Math.hypot(dx,dy)||1;e.x+=dx/l*2*M;e.y+=dy/l*2*M;damageEnemy(e,d,'#b99aff')}})},
'DRAXIS':c=>{const t=closestEnemy(10*M),tx=t?t.x:c.p.x+c.dir.x*10*M,ty=t?t.y:c.p.y+c.dir.y*10*M,hit=c.sk*.45,boom=c.sk*.95,floor=c.mel*.05*burnAmp();
  shoot({color:'#38aaff',r:11,speed:700,target:t,tx,ty,end:(x,y)=>{if(t&&enemies.includes(t))damageEnemy(t,hit,'#38aaff');fx2('burst',x,y,35,'#38aaff',.5);for(const e of box(x,y,3)){stun(e,.7);dot(e,'bluefire',{t:3,max:.01*burnAmp(),color:'#38aaff'});damageEnemy(e,boom,'#38aaff')}
   fx2('fireField',x,y,45,'#38aaff',10);const f=fx[fx.length-1];if(f)f.tick=Infinity;zone(10,1,()=>{for(const e of box(x,y,5))damageEnemy(e,floor,'#39aaff')})}})},
'VEXOR-09':c=>{const d=c.mel*.55,dir=c.dir;let x=c.p.x,y=c.p.y;const v=addFx({type:'scan',x,y,r:2.5*M,color:'#67eaff',age:0,life:12});const ring=addFx({type:'ring',x,y,r:2.5*M,color:'#67eaff',life:12});
  zone(12,1,()=>{x+=dir.x*7*M/12;y+=dir.y*7*M/12;for(const f of fx.slice(-60))if(f.color==='#67eaff'&&f.life===12){f.x=x;f.y=y}for(const e of near(x,y,2.5*M)){shoot({x:e.x,y:e.y-80,color:'#67eaff',r:6,speed:520,target:e,onHit:o=>damageEnemy(o,d,'#67eaff')})}})},
'SOLARIS RAY':c=>{const d=c.sk*1.25;shoot({kind:'beam',color:'#fff3a1',r:18,speed:1400,pierce:true,dir:c.dir,range:50*M,onHit:e=>{stun(e,.5);weak(e,5,.1);damageEnemy(e,d,'#fff3a1')}})},
'CRIMSON VOLT':c=>{const d=c.sk*1.5,z=c.mel*.05;fx2('shield',c.x,c.y-60,30,'#ff364f',3);floatText(c.p.x,c.p.y-45,'Tụ lôi 3s...','#ff526f');
  later(3,()=>{fx2('lightning',c.x,c.y,7.5*M,'#ff364f');for(const e of box(c.x,c.y,15)){stun(e,1);weak(e,3,.1);dot(e,'volt',{t:3,flat:z,color:'#ff626d'});damageEnemy(e,d,'#ff364f')}})},
'AURELIA':c=>{fx2('sunburst',c.p.x,c.p.y,7.5*M,'#ffe88a',.7);const d=c.mel*.65;for(const e of box(c.p.x,c.p.y,15))shoot({color:'#ffe88a',r:7,speed:700,target:e,onHit:o=>damageEnemy(o,d,'#ffe88a')})},
'AZURE SWORD DOMAIN':c=>{const x=c.x,y=c.y,d=c.mel*.75;fx2('swords',x,y,15*M,'#7ce8ff',8.5);
  for(let i=0;i<50;i++)later(3.5+i*.1,()=>{const l=box(x,y,30),t=l.length?l[Math.floor(Math.random()*l.length)]:null,sx=t?t.x:x+(Math.random()-.5)*30*M,sy=t?t.y:y+(Math.random()-.5)*30*M;fx2('swordfall',sx,sy,24,'#8cecff',.45);for(const e of near(sx,sy,M))damageEnemy(e,d,'#8cecff')})},
'SCARLET':c=>{const x=c.x,y=c.y,d=c.sk*1.45,sh=c.sk*.75;fx2('crystal',x,y,50,'#ff364f');later(.3,()=>{for(const e of box(x,y,10)){stun(e,1);dot(e,'scarlet',{t:3,max:.015,color:'#ff626d'});damageEnemy(e,d,'#ff364f')}
  later(.2,()=>{for(let i=0;i<5;i++){const a=i*Math.PI*2/5,sx=x+Math.cos(a)*3*M,sy=y+Math.sin(a)*3*M;fx2('crystal',sx,sy,27,'#ff364f',.5);for(const e of box(sx,sy,3))damageEnemy(e,sh,'#ff364f')}})})},
'YOSI (PET)':()=>yosiSkill(),
'YOSI (CARD)':c=>yosiCardSkill(c.dir),
'HOYOMI (PET)':c=>hoyomiSkill(c.x,c.y)
};

function updateCompanionPassives(ts,dt){
 const p=S.player;
 const every=(key,ms,range,fn)=>{if(!petRuntime.cd[key])petRuntime.cd[key]=ts;if(ts-petRuntime.cd[key]<ms)return;const t=range?closestEnemy(range):null;if(range&&!t)return;petRuntime.cd[key]=ts;fn(t)};
 for(const name of [...new Set((S.equippedCards||[S.equippedCard]).filter(Boolean))]){
  const key='passive:'+name,m=()=>meleeAtk(name);
  if(name==='SOLYA')every(key,1250,350,t=>{const d=m()*.5,dx=t.x-p.x,dy=t.y-p.y,l=Math.hypot(dx,dy)||1;for(const s of [-1,1])addFx({type:'petshot',x:p.x-dy/l*s*9,y:p.y+dx/l*s*9,tx:t.x,ty:t.y,color:s<0?'#ffe79b':'#ffbd48',melee:true,dmg:d,target:t,age:0,life:.8,bullet:true,onHit:e=>slow(e,1,.1)})});
  if(name==='PHOENIX')every(key,2500,300,t=>firePetProjectile(t,m()*1.5,'#ff744d',{melee:true,onHit:e=>dot(e,'phoenix',{t:3,flat:m()*.3*burnAmp(),color:'#ff946b'})}));
  if(name==='AURELIA')every(key,3000,400,t=>{const d=m()*.35;shoot({color:'#ffe88a',r:8,speed:650,target:t,end:(x,y)=>{for(const e of near(x,y,4))petHit(e,d,'#ffe88a');fx2('puddle',x,y,27,'#ffe88a',2);zone(2,.25,()=>{for(const e of box(x,y,3))slow(e,.4,.2)})}})});
  if(name==='AKIO')every(key,2000,320,t=>{const base=m(),x0=t.x,y0=t.y,boom=Math.random()<.15;
    shoot({kind:'saw',color:'#ff87d9',r:17,speed:850,pierce:true,tx:t.x,ty:t.y,range:Math.max(12*M,Math.hypot(t.x-p.x,t.y-p.y)+5*M),
     onHit:(e,n)=>{slow(e,1,.1);weak(e,3,.2);push(e,.5);e.sawHits=(e.sawHits||0)+1;if(e.sawHits>=5)dot(e,'bleed',{t:3,max:.01,color:'#ff526f'});
      petHit(e,base*.65*(1+Math.min(.5,.05*n)),'#ff87d9');
      if(boom&&n===0){fx2('burst',x0,y0,27,'#ff87d9',.5);for(const o of box(x0,y0,3)){pull(o,x0,y0,.7);stun(o,.5);petHit(o,base*.9,'#ff87d9')}}}})});
  if(name==='AELORIA'){every(key,3000,400,t=>firePetProjectile(t,m()*.75,'#8feaff',{melee:true,onHit:e=>stun(e,.2)}))}
  if(name==='CÚ ĐÊM')every(key,5000,0,()=>{for(const e of enemies)weak(e,2,.05)});
  if(name==='VEXOR-09')every(key,5000,0,()=>{for(const e of box(p.x,p.y,35))slow(e,2,.1);fx2('scan',p.x,p.y,260,'#67eaff',.6)});
  if(name==='SEN')every(key,5000,0,()=>{senFan();const d=m()*.5;for(const e of box(p.x,p.y,10)){stun(e,.5);petHit(e,d,'#f6d98b')}addShield(.1,.3,3)});
  if(name==='SCARLET')every(key,2000,320,()=>{const list=[...enemies].sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<320).slice(0,3),base=m();
    const hop=(i,x,y)=>{const e=list[i];if(!e)return;shoot({x,y,color:'#ff526f',r:7,speed:900,target:e,end:(a,b)=>{petHit(e,base*[.5,.25,.15][i],'#ff526f');hop(i+1,a,b)}})};hop(0,p.x,p.y)});
  if(name==='ELOVIA')every(key,5000,0,()=>{addShield(.1,.1,2);p.hasteUntil=sec(2);buff('atkBuff',.1,2);fx2('shield',p.x,p.y,55,'#b8a0ff',.8)});
  if(name==='YOGOME'&&!ygActive())every(key,5000,15*M+14,t=>ygMelee(t,m()));
  if(name==='YIEN QANG')every(key,1700,15*M+14,t=>yqMelee(t,m()));
  if(name==='LIVAE')every(key,1700,15*M+14,t=>lvMelee(t,m()));
  if(name==='ATHEMY')every(key,1700,20*M+14,t=>atMelee(t,m()));
  if(name==='ZEROS')every(key,1500,20*M+14,t=>zerosMelee(t,m()));
  if(name==='VERYALIA')every(key,4000,3*M+14,t=>{const dx=t.x-p.x,dy=t.y-p.y,l=Math.hypot(dx,dy)||1,dir={x:dx/l,y:dy/l},list=cone(dir,3,180),d=m()*2;
    verySwing(dir);for(const e of list){noHeal(e,.7,.4);slow(e,.7,.5);petHit(e,d,'#ff526f')}if(list.length)addShield(Math.min(.09,.03*list.length),.09,1.5)});
  if(name==='SHION')every(key,900,20*M+14,t=>{const d=m()*1.5;shionMelee(t);shoot({kind:'shion',color:'#c9a0ff',r:26,speed:640,pierce:true,tx:t.x,ty:t.y,range:20*M,onHit:(e,n)=>{if(n>=3)return;shionCut(e);confuse(e,.3);slow(e,.5,.2);petHit(e,d,'#c9a0ff')}})});
  if(name==='ORRIN')every(key,5000,15*M,t=>orMelee(t,m()));
  if(name==='PYRMA'){if(Math.hypot(p.x-(p.pyrmaX??p.x),p.y-(p.pyrmaY??p.y))>2||p.pyrmaX==null){p.pyrmaX=p.x;p.pyrmaY=p.y;p.pyrmaStillSince=ts}else if(ts-p.pyrmaStillSince>=2000&&ts-(p.pyrmaShieldAt||0)>=15000){p.pyrmaShieldAt=ts;addShield(.08,.08,5);fx2('shield',p.x,p.y,45,'#d7c59a',.7)}}
 }
}

// ===== QUÁI, BOSS & WAVE =====
// mỗi chiêu: k (kiểu), atk, cd, cast (ms gồng), range (tầm bắt đầu ra chiêu) + thông số riêng
const MV=(k,atk,cd,o={})=>({k,atk,cd,cast:250,...o});
const MOB=(id,label,hp,speed,color,shape,moves,o={})=>({id,label,hp,speed,color,shape,moves,r:14,...o});
const MOBS=Object.fromEntries([
// --- 12 con theo hình vẽ ---
MOB('slasher','Kiếm Binh',1300,80,'#e98a6b','circle',[MV('cone',25,500,{range:48,len:58,deg:100,cast:220})]),
MOB('bulwark','Pháo Đài Cổ',8200,50,'#d1b58c','square',[MV('cone',20,1000,{range:52,len:64,deg:150})],{r:22,keep:true}),
MOB('lightning','Lôi Bộ',1150,170,'#ffe36d','bolt',[MV('cone',45,500,{range:40,len:48,deg:90,cast:180})]),
MOB('exploder','Tự Bạo',1250,90,'#ff9d50','spike',[MV('nova',150,3500,{range:50,r:95,cast:800,die:true})]),
MOB('archer','Xạ Thủ',1200,70,'#9fd3ff','triangle',[MV('shot',25,1500,{range:300,spd:260})],{keep:true}),
MOB('lancer','Thương Thủ Gồng',1300,70,'#c7a6ff','diamond',[MV('wave',25,2000,{range:230,len:260,wid:34,cast:1000})],{keep:true}),
MOB('tripleShot','Xạ Thủ Tán Xạ',1200,60,'#e6a5ff','triangle',[MV('shot',15,2000,{range:280,n:3,spread:.22,spd:250})],{keep:true}),
MOB('meteor','Pháo Thạch',1500,70,'#ff6d8b','circle',[MV('lob',120,3500,{range:270,r:68,cast:700})],{r:17,keep:true}),
MOB('flame','Hỏa Châm',1300,70,'#ff784b','circle',[MV('shot',30,4000,{range:300,n:3,spread:.3,spd:230,st:'burn'})],{keep:true}),
MOB('shieldDash','Thiết Thuẫn Xung Phong',4550,90,'#91a8b9','shield',[MV('dash',70,5000,{range:200,len:190,wid:36,cast:500}),MV('cone',50,1200,{range:52,len:64,deg:80})],{r:17}),
MOB('poison','Độc Vụ',4500,80,'#a7df69','circle',[MV('cone',45,1500,{range:55,len:72,deg:180,st:'poison'})],{r:16}),
MOB('shockwave','Pháp Sư Chấn Động',1400,70,'#b58aff','diamond',[MV('wave',60,2500,{range:250,len:300,wid:56,cast:2000,st:'stun'})],{keep:true}),
MOB('vampire','Huyết Bầy',825,120,'#e64d75','circle',[MV('touch',20,1000,{range:30,leech:.2})],{r:11}),
MOB('pulse','Cầu Xung Kích',1700,90,'#4fc8ff','circle',[MV('lob',75,1500,{range:200,r:62,cast:500})],{r:16,keep:true}),
MOB('thunder','Thuật Sĩ Lôi Trận',2000,90,'#8fb8ff','bolt',[MV('blast',125,3000,{range:290,r:70,cast:1100,st:'stun'})],{r:17,keep:true}),
MOB('alchemist','Kẻ Ném Độc Dược',3000,70,'#7fe0b0','square',[MV('lob',50,2000,{range:260,r:66,cast:500,pool:5,dps:.2})],{keep:true}),
// --- 8 con theo tờ vẽ mới (atk trong MV ~ 45% số ghi trên giấy vì còn nhân ENEMY_DMG) ---
MOB('zapper','Cầu Điện',600,90,'#ffe14d','bolt',[MV('nova',56,3000,{range:75,r:92,cast:800,st:'stun'})],{r:16}),
MOB('venomorb','Độc Cầu',900,70,'#8ee36b','circle',[MV('lob',80,2000,{range:290,r:72,cast:500,pool:5,dps:.2})],{r:16,keep:true}),
MOB('necro','Chiêu Hồn Sư',1500,70,'#c9c3e6','skull',[MV('summon',0,5000,{range:999,ids:['skeleton'],n:3,cast:800,hpMul:1})],{r:18,keep:true}),
MOB('skeleton','Bộ Xương',450,90,'#e8e4d4','skull',[MV('touch',32,900,{range:28})],{r:10}),
MOB('medic','Vòng Hồi Sinh',1800,100,'#7dffb0','cross',[MV('heal',0,2000,{range:999,r:140,pct:.3,cast:500})],{r:16,keep:true}),
MOB('charger','Xuyên Kích',700,100,'#ff9ab0','spike',[MV('dash',56,3000,{range:250,len:260,wid:36,cast:700,burst:{n:6,atk:40}})],{r:15}),
MOB('frostshot','Phóng Băng',900,80,'#9fe8ff','triangle',[MV('shot',32,2500,{range:300,n:3,curve:.6,spd:250,st:'slow',cast:500,ice:true})],{r:15,keep:true}),
MOB('elecball','Lôi Cầu',1200,80,'#8fb8ff','diamond',[MV('lob',40,4000,{range:300,r:85,cast:600,cross:{len:85,arms:4,spin:2.4,left:3,wid:14}})],{r:16,keep:true}),
MOB('slammer','Đại Chùy',2200,95,'#d99a6c','square',[MV('cone',25,2000,{range:62,len:70,deg:110,cast:550,next:MV('cone',25,0,{len:88,deg:170,cast:500,next:MV('blink',30,0,{len:80,deg:360,cast:700})})})],{r:20}),
MOB('drone','Drone Cyber',900,110,'#5ff0ff','mecha',[MV('cross',30,6000,{range:200,cast:600,cross:{len:105,arms:3,spin:2.6,left:2.5,wid:10,follow:true}}),MV('cone',40,1200,{range:45,len:58,deg:110,cast:350})],{r:15}),
// --- quái mới ---
MOB('slime','Slime Mẹ',2200,65,'#6fe36f','circle',[MV('touch',30,900,{range:34})],{r:19,split:'slimelet'}),
MOB('slimelet','Slime Con',450,105,'#a4f5a4','circle',[MV('touch',12,700,{range:26})],{r:9}),
MOB('healer','Thầy Tế',1600,60,'#fff0a8','cross',[MV('heal',0,4000,{range:999,r:170,pct:.12,cast:600}),MV('shot',18,2200,{range:280,spd:220})],{keep:true}),
MOB('sniper','Xạ Thủ Bắn Tỉa',950,55,'#ff5c7a','triangle',[MV('wave',95,4200,{range:520,len:600,wid:14,cast:1500})],{keep:true}),
MOB('spider','Nhện Tơ',1100,100,'#c9c9d9','spike',[MV('shot',14,2600,{range:220,spd:230,st:'slow'}),MV('touch',22,900,{range:28})],{r:12}),
MOB('ninja','Ảnh Sát',900,115,'#8d7bd8','diamond',[MV('blink',55,3800,{range:320,len:62,deg:130,cast:550})],{r:12}),
MOB('roller','Bom Lăn',1000,60,'#ffb347','spike',[MV('dash',65,3000,{range:250,len:260,wid:30,cast:700})]),
MOB('frost','Băng Linh',1350,70,'#a8ecff','diamond',[MV('shot',28,2400,{range:280,n:2,spread:.14,spd:220,st:'slow'})],{keep:true}),
MOB('summoner','Triệu Hồn Sư',2600,55,'#b06fd6','cross',[MV('summon',0,6000,{range:999,ids:['slimelet','vampire'],n:3,cast:900}),MV('shot',22,2500,{range:300,spd:200})],{r:16,keep:true})
].map(m=>[m.id,m]));

const BOSSES=[
MOB('boss1','Boss 1 · Thủ Lĩnh',10000,90,'#a77bff','crown',[MV('cone',70,1200,{range:75,len:90,deg:80}),MV('wave',50,5000,{range:230,len:250,wid:110,cast:900,st:'stun'}),MV('dash',90,15000,{range:999,len:300,wid:70,cast:3000,slash:200})]),
MOB('boss2','Nữ Hoàng Nhện',16000,85,'#d9d9ee','crown',[MV('shot',35,2000,{range:420,n:5,spread:.2,spd:250,st:'slow'}),MV('summon',0,9000,{range:999,ids:['spider'],n:3,cast:900}),MV('lob',40,5000,{range:420,r:85,cast:700,pool:5,dps:.3,n:3}),MV('cone',60,1500,{range:70,len:88,deg:140,st:'poison'})]),
MOB('boss3','Hỏa Long Cổ',24000,75,'#ff6a3d','crown',[MV('cone',75,3000,{range:190,len:215,deg:70,cast:900,st:'burn'}),MV('blast',90,6000,{range:999,r:70,cast:1200,n:5,st:'burn'}),MV('lob',45,7000,{range:420,r:80,cast:600,pool:6,dps:.35,n:2})]),
MOB('boss4','Băng Đế',32000,70,'#8fdcff','oni',[
 MV('cone',150,16000,{first:13000,range:760,len:720,deg:200,cast:2500,st:'slow',shards:{n:18,atk:45}}),
 MV('slashring',80,11000,{range:999,cast:1400,gap:1.05,st:'slow'}),
 MV('arcs',85,9000,{range:640,cast:250}),
 MV('nova',90,8000,{range:270,r:185,cast:1500,st:'slow',shards:{n:10,atk:40}}),
 MV('wave',80,6500,{range:560,len:500,wid:54,cast:900,n:3,spread:.48,st:'slow',tip:{n:3,atk:40}}),
 MV('dash',65,7000,{range:520,len:200,wid:80,cast:600,off:.8,next:MV('dash',65,0,{len:220,wid:80,cast:400,off:-.8,next:MV('nova',80,0,{r:150,cast:450,shards:{n:4,atk:40}})})}),
 MV('cone',55,3200,{range:120,len:150,deg:160,cast:1000,off:-.5,next:MV('cone',55,0,{len:150,deg:160,cast:1000,off:.5,next:MV('cone',90,0,{len:230,deg:85,cast:1500,st:'slow',shards:{n:5,atk:35}})})})]),
MOB('boss5','Lôi Thần',42000,100,'#ffe14d','mecha',[
 MV('cross',90,20000,{first:14000,range:999,cast:1200,cross:{len:820,arms:3,spin:.75,left:7,wid:30,follow:true}}),
 MV('summon',0,15000,{range:999,ids:['drone'],n:3,cast:1000,hpMul:1}),
 MV('dive',120,11000,{range:999,r:155,cast:3000,st:'stun'}),
 MV('strike',95,9000,{range:999,r:120,cast:1300,st:'stun'}),
 MV('spray',45,8000,{range:700,cast:700,spd:235}),
 MV('lob',95,5000,{range:999,r:105,cast:800,n:2,st:'stun'}),
 MV('blast',80,6000,{range:999,r:85,cast:900,n:4}),
 MV('cone',75,1500,{range:120,len:145,deg:125,cast:450})]),
MOB('boss6','Tử Thần',60000,95,'#ff3d6e','crown',[MV('blink',130,4500,{range:999,len:110,deg:220,cast:700}),MV('ring',90,8000,{range:999,max:420,cast:1200}),MV('summon',0,11000,{range:999,ids:['ninja','vampire','roller'],n:4,cast:900}),MV('wave',110,6000,{range:500,len:560,wid:60,cast:1100,n:5,spread:.42}),MV('cone',90,1100,{range:80,len:100,deg:150})])
].map(m=>({...m,r:30,boss:true}));

// v49: tầm chiêu boss rộng theo map mới
const widenMove=m=>{if(m.len)m.len=Math.min(880,Math.round(m.len*1.25));if(m.r)m.r=Math.round(m.r*1.25);if(m.range>60&&m.range<999)m.range=Math.round(m.range*1.25);if(m.wid)m.wid=Math.round(m.wid*1.15);if(m.max)m.max=Math.round(m.max*1.7);if(m.cross)m.cross={...m.cross,len:Math.round(m.cross.len*1.25)};if(m.next)widenMove(m.next)};
for(const b of BOSSES)b.moves.forEach(widenMove);
const WAVE_THEMES=[
['Lính mới',['slasher','vampire']],['Mưa tên',['slasher','archer','vampire']],['Lửa đầu trận',['flame','slasher','slime']],['Tốc độ',['lightning','vampire','spider']],['Điện giật',['zapper','charger','slasher']],
['Hàng khiên',['shieldDash','archer','tripleShot']],['Đầm độc',['venomorb','poison','slime']],['Nghĩa địa',['necro','skeleton','medic']],['Băng lôi',['frostshot','elecball','slammer']],['Sấm rền',['pulse','lancer','lightning']],['Cảm tử',['exploder','roller','vampire']],
['Pháo binh',['meteor','lancer','bulwark','archer']],['Bóng tối',['ninja','spider','sniper']],['Băng giá',['frost','shockwave','shieldDash']],['Thánh đường',['healer','bulwark','slasher','thunder']],
['Triệu hồi',['summoner','healer','slime','poison']],['Bão lôi',['thunder','lightning','pulse','sniper']],['Công thành',['bulwark','meteor','alchemist','shockwave']],['Tổng lực',Object.keys(MOBS).filter(i=>i!=='slimelet')]
];

let waveQueue=[],banner=null,hz={shots:[],areas:[]};
const clampX=x=>Math.max(18,Math.min(WW-18,x)),clampY=y=>Math.max(18,Math.min(WH-18,y));
const HP_SCALE=10,ENEMY_DMG=7,lvDmg=()=>1+.05*(S.player.level-1);
function makeEnemy(t,x,y,o={}){const now=performance.now(),w=o.wave||waveNumber||1,diff=modeName.includes('Extremely')?1.35:modeName.includes('Hard')?1.18:1;
 let hp=t.hp*diff*(1+.07*(w-1))*(o.hpMul||1);
 if(t.boss)hp=Math.max(hp,bossAtkRef()*15);
 hp*=HP_SCALE;if(t.boss)hp*=.5; // v53: boss wave giảm nửa máu (raid tự đặt máu riêng)
 return {x,y,hp,max:hp,spd:t.speed*diff,atk:0,atkMul:diff*(1+.04*(w-1))*(t.boss?1:Math.min(1,.5+.1*(w-1))),hit:0,slow:0,stun:0,kind:t.id,typeId:t.id,label:t.label,color:t.color,shape:t.shape,r:t.r,boss:!!t.boss,keep:t.keep,split:t.split,moves:t.moves,ready:t.moves.map((m,i)=>now+(m.first||1000+Math.random()*900+i*1500)),wave:w,windup:0,cast:null}}
function edgePos(){const c=camPos(),s=Math.floor(Math.random()*4),x=c.x+80+Math.random()*740,y=c.y+60+Math.random()*400,p=s===0?[c.x+30,y]:s===1?[c.x+870,y]:s===2?[x,c.y+30]:[x,c.y+490];return [clampX(p[0]),clampY(p[1])]}
function releaseBatch(){for(const q of waveQueue.splice(0,9)){const [x,y]=edgePos(),e=makeEnemy(MOBS[q],x,y);if(runInfo?.raid)raidBuff(e);enemies.push(e)}}
function spawnWave(){
 if(gameOver)return;
 if(runInfo)return spawnRun();
 if(modeName.includes('Raid Boss')){const names=['Burning','Forest','Cyberpunk','Volcanic','Japanese','Nebula'],i=Math.max(0,names.findIndex(n=>modeName.includes(n)));waveNumber=1;const e=makeEnemy(BOSSES[i],730,255,{wave:1});enemies.push(e);banner={t:performance.now(),a:'RAID BOSS',b:e.label};logCombat(e.label+' xuất hiện!');return}
 const island=modeName==='Island';if(island&&waveNumber===0&&S.islandWave>1)waveNumber=S.islandWave-1;
 waveNumber++;const w=waveNumber,trial=modeName.includes('Trial');if(island){S.islandWave=w;save()}
 if(w%5===0){const n=w/5-1,cycle=Math.floor(n/6),list=[BOSSES[n%6]];if(cycle>0)list.push(BOSSES[(n+1+cycle)%6]);if(cycle>1)list.push(BOSSES[(n+3)%6]);
  list.forEach((t,i)=>enemies.push(makeEnemy(t,clampX(camPos().x+(i===1?170:i===2?450:730)),clampY(camPos().y+(i===2?80:255)),{hpMul:1+cycle*.8})));
  banner={t:performance.now(),a:`WAVE ${w} · BOSS`,b:list.map(t=>t.label).join(' + ')};
 }else{const n=w-Math.floor(w/5)-1,[name,pool]=n<WAVE_THEMES.length?WAVE_THEMES[n]:WAVE_THEMES[n%2?WAVE_THEMES.length-1:n%WAVE_THEMES.length];
  const count=Math.min(trial?14:30,3+Math.floor(w*1.5));
  for(let i=0;i<count;i++){let id=i<pool.length?pool[i%pool.length]:pool[Math.floor(Math.random()*pool.length)];if(['bulwark','healer','summoner','necro','medic'].includes(id)&&waveQueue.filter(q=>q===id).length>=2)id=pool.find(p=>!['bulwark','healer','summoner','necro','medic'].includes(p))||'slasher';waveQueue.push(id)}
  releaseBatch();banner={t:performance.now(),a:`WAVE ${w}`,b:`${name} · ${count} quái`};
 }
 logCombat(`${banner.a}: ${banner.b}`);
}
function onEnemyDeath(e){
 if(e.split){for(const d of [-1,1]){const c=makeEnemy(MOBS[e.split],clampX(e.x+d*18),clampY(e.y),{wave:e.wave});if(runInfo?.raid)raidBuff(c);enemies.push(c)}}
 if(waveQueue.length&&enemies.length<=4)releaseBatch();
}

function hurtPlayer(dmg,st,color){const p=S.player,now=performance.now();const hit=damagePlayer(dmg);if(hit>0)floatText(p.x,p.y-28,'-'+fmt(Math.round(hit)),color);
 if(st==='burn'){p.eBurn={until:now+3000,dps:dmg*.05,next:now+1000}}
 if(st==='poison'){p.ePoison={until:now+5000,next:now+1000};p.slowUntil=now+3000;p.slowAmt=.1}
 if(st==='slow'){p.slowUntil=now+1500;p.slowAmt=.35}
 if(st==='stun')p.stunUntil=now+1000}
const inCone=(x,y,a,len,deg)=>{const p=S.player;let d=Math.atan2(p.y-y,p.x-x)-a;d=Math.atan2(Math.sin(d),Math.cos(d));return Math.hypot(p.x-x,p.y-y)<=len+10&&Math.abs(d)<=deg*Math.PI/360};
const inLine=(x,y,a,len,wid)=>{const p=S.player,vx=p.x-x,vy=p.y-y,al=vx*Math.cos(a)+vy*Math.sin(a);return al>=0&&al<=len+10&&Math.abs(vx*Math.sin(a)-vy*Math.cos(a))<=wid/2+10};

const shards=(x,y,n,dmg,color,st,off=0)=>{for(let i=0;i<n;i++)hz.shots.push({x,y,a:off+i*Math.PI*2/n,spd:240,dmg,st,color,r:color==='#8fdcff'?8:6,left:color==='#8fdcff'?650:260,ice:true})};
const makeCross=(x,y,c,dmg,color,owner,a=0)=>({kind:'cross',x,y,...c,ang:a,dmg,color,owner,warm:.8,tick:0});
function startMove(e,m,ts){const p=S.player,a=Math.atan2(p.y-e.y,p.x-e.x)+(m.off||0),rage=e.boss&&e.hp<e.max*.5,cast=m.cast*(rage?.85:1),c={m,a,start:ts,at:ts+cast,x:p.x,y:p.y};
 if(m.k==='blast')c.pts=Array.from({length:m.n||1},(_,i)=>i?[clampX(p.x+(Math.random()-.5)*340),clampY(p.y+(Math.random()-.5)*260)]:[p.x,p.y]);
 if(m.k==='blink'){c.x=clampX(p.x-Math.cos(a)*40);c.y=clampY(p.y-Math.sin(a)*40);c.a=Math.atan2(p.y-c.y,p.x-c.x)}
 if(m.k==='strike'){c.pts=[[p.x,p.y]];for(let i=0;i<3;i++){const q=i*Math.PI*2/3+a;c.pts.push([clampX(p.x+Math.cos(q)*285),clampY(p.y+Math.sin(q)*285)])}}
 if(m.k==='slashring')c.gapA=Math.random()*Math.PI*2;
 if(m.k==='dive'){e.air=true;addFx({type:'sunburst',x:e.x,y:e.y,color:e.color,r:60,life:.4})}
 if(m.k==='arcs'){[[75,165,1],[245,355,2],[430,555,3]].forEach(([r0,r1,t])=>hz.areas.push({kind:'arc',x:e.x,y:e.y,a,r0,r1,t,age:0,dmg:m.atk*atkOf(e),color:e.color,st:'slow'}));c.at=ts+3000}
 e.cast=c;e.windup=c.at}
function resolveMove(e,ts){const c=e.cast,m=c.m,p=S.player,dmg=m.atk*atkOf(e);e.cast=null;e.windup=0;
 const n=m.n||1,angle=i=>c.a+(i-(n-1)/2)*(m.spread||0),sh=q=>q&&shards(e.x,e.y,q.n,q.atk*atkOf(e),e.color,m.st,c.a);
 if(m.k==='cone'){addFx({type:'slash',x:e.x,y:e.y,dir:c.a,r:m.len,color:e.color,life:.3});if(inCone(e.x,e.y,c.a,m.len,m.deg))hurtPlayer(dmg,m.st,e.color);sh(m.shards)}
 else if(m.k==='touch'){if(Math.hypot(p.x-e.x,p.y-e.y)<=m.range+e.r){hurtPlayer(dmg,m.st,e.color);if(m.leech&&!(e.antiHealUntil>ts))e.hp=Math.min(e.max,e.hp+e.max*m.leech*.5)}}
 else if(m.k==='nova'){addFx({type:'sunburst',x:e.x,y:e.y,r:m.r,color:e.color,life:.5});if(Math.hypot(p.x-e.x,p.y-e.y)<m.r)hurtPlayer(dmg,m.st,e.color);sh(m.shards);if(m.die)killEnemy(e)}
 else if(m.k==='shot'){const d=Math.max(60,Math.hypot(c.x-e.x,c.y-e.y));for(let i=0;i<n;i++){const o=m.curve?(i-(n-1)/2)*m.curve:0;hz.shots.push({x:e.x,y:e.y,a:m.curve?c.a+o:angle(i),turn:m.curve?-2*o*m.spd/d:0,spd:m.spd,dmg,st:m.st,color:e.color,r:e.boss?9:6,left:e.boss?950:620,ice:m.ice})}}
 else if(m.k==='wave'){for(let i=0;i<n;i++){const a=angle(i);hz.areas.push({kind:'wave',x:e.x,y:e.y,a,len:m.len,wid:m.wid,pos:0,dmg,st:m.st,color:e.color,tip:m.tip&&{n:m.tip.n,dmg:m.tip.atk*atkOf(e)}})}}
 else if(m.k==='lob'){for(let i=0;i<n;i++){const tx=i?clampX(c.x+(Math.random()-.5)*260):c.x,ty=i?clampY(c.y+(Math.random()-.5)*200):c.y;hz.areas.push({kind:'lob',x0:e.x,y0:e.y,x:tx,y:ty,r:m.r,t:0,fly:.55,dmg,st:m.st,color:e.color,pool:m.pool,dps:m.dps,cross:m.cross})}}
 else if(m.k==='blast'){for(const [x,y] of c.pts){addFx({type:'lightning',x,y,r:m.r*.6,color:e.color,life:.5});if(Math.hypot(p.x-x,p.y-y)<m.r)hurtPlayer(dmg,m.st,e.color)}}
 else if(m.k==='ring')hz.areas.push({kind:'ring',x:e.x,y:e.y,rad:e.r,max:m.max,dmg,st:m.st,color:e.color,hit:false});
 else if(m.k==='dash'){const x0=e.x,y0=e.y;e.x=clampX(x0+Math.cos(c.a)*m.len);e.y=clampY(y0+Math.sin(c.a)*m.len);addFx({type:'dash',x:x0,y:y0,tx:e.x,ty:e.y,color:e.color,life:.3});if(inLine(x0,y0,c.a,m.len,m.wid))hurtPlayer(dmg,m.st,e.color);
  if(m.burst)shards(e.x,e.y,m.burst.n,m.burst.atk*atkOf(e),e.color,m.st,c.a);if(m.slash){const a=Math.atan2(p.y-e.y,p.x-e.x);e.cast={m:{k:'cone',atk:m.slash,len:105,deg:200},a,start:ts,at:ts+450};e.windup=e.cast.at}}
 else if(m.k==='blink'){e.x=c.x;e.y=c.y;addFx({type:'slash',x:e.x,y:e.y,dir:c.a,r:m.len,color:e.color,life:.35});if(inCone(e.x,e.y,c.a,m.len,m.deg))hurtPlayer(dmg,m.st,e.color)}
 else if(m.k==='heal'){addFx({type:'ring',x:e.x,y:e.y,r:m.r,color:'#8dff9a',life:.6});for(const o of enemies)if(o!==e&&!o.boss&&o.kind!==e.kind&&o.hp<o.max&&!(o.antiHealUntil>ts)&&Math.hypot(o.x-e.x,o.y-e.y)<m.r){o.hp=Math.min(o.max,o.hp+o.max*m.pct);floatText(o.x,o.y-20,'+HP','#8dff9a')}}
 else if(m.k==='cross')hz.areas.push(makeCross(e.x,e.y,m.cross,dmg,e.color,e,c.a+Math.PI/m.cross.arms));
 else if(m.k==='strike'){c.pts.forEach(([x,y],i)=>{const r=i?m.r*.65:m.r;addFx({type:'lightning',x,y,r,color:e.color,life:.5});if(Math.hypot(p.x-x,p.y-y)<r)hurtPlayer(dmg,m.st,e.color)})}
 else if(m.k==='dive'){e.air=false;e.x=clampX(c.x);e.y=clampY(c.y);addFx({type:'sunburst',x:e.x,y:e.y,r:m.r,color:e.color,life:.6});if(Math.hypot(p.x-e.x,p.y-e.y)<m.r)hurtPlayer(dmg,m.st,e.color)}
 else if(m.k==='spray')hz.areas.push({kind:'spray',owner:e,a:c.a,left:8,wait:0,dmg,spd:m.spd,color:e.color});
 else if(m.k==='slashring')(hz.areas.push({kind:'ring',x:e.x,y:e.y,rad:e.r,max:1500,dmg,st:m.st,color:e.color,hit:false,gap:m.gap,gapA:c.gapA,delay:0,no:1}),[1,2].forEach(i=>hz.areas.push({kind:'ring',x:e.x,y:e.y,rad:e.r,max:1500,dmg,st:m.st,color:e.color,hit:false,gap:m.gap,gapA:c.gapA+i*1.65,delay:i*1.2,no:i+1})));
 else if(m.k==='summon'){if(enemies.length<28)for(let i=0;i<m.n;i++){const id=m.ids[i%m.ids.length];const s=makeEnemy(MOBS[id],clampX(e.x+(Math.random()-.5)*130),clampY(e.y+(Math.random()-.5)*130),{wave:e.wave,hpMul:m.hpMul||.6});if(runInfo?.raid)raidBuff(s);enemies.push(s)}}
 if(m.next&&!e.cast&&enemies.includes(e))startMove(e,m.next,ts)}

function updateEnemyBehavior(e,p,ts,dt){
 if(!e.moves)return;
 const dx=p.x-e.x,dy=p.y-e.y,dist=Math.hypot(dx,dy)||1,spd=e.spd*(e.slow>0?1-(e.slowPct??.45):1),go=v=>{e.x=clampX(e.x+dx/dist*v*dt);e.y=clampY(e.y+dy/dist*v*dt)};
 if(e.boss&&!e.raged&&e.hp<e.max*.5){e.raged=true;floatText(e.x,e.y-50,'NỔI ĐIÊN!','#ff6178')}
 if(e.regen){e.regenAt??=ts+e.regen.every;if(ts>=e.regenAt){e.regenAt=ts+e.regen.every;const h=Math.min(e.max-e.hp,e.max*e.regen.pct*(e.antiHealUntil>ts?1-(e.antiHeal||0):1));if(h>0){e.hp+=h;floatText(e.x,e.y-55,`${e.regen.name} +${fmt(h)}`,'#8dff9a');addFx({type:'ring',x:e.x,y:e.y,r:45,color:e.regen.color,life:.6})}}}
 if(e.confuseUntil>ts){e.air=false;e.cast=null;e.windup=0;e.x=clampX(e.x+Math.cos(e.confuseA)*spd*dt);e.y=clampY(e.y+Math.sin(e.confuseA)*spd*dt);return}
 if(e.silenceUntil>ts){e.air=false;e.cast=null;e.windup=0;go(dist>40?spd:0);return}
 if(e.cast){const c=e.cast;if(c.m.k==='dive'&&c.at-ts>700){c.x=p.x;c.y=p.y}if(ts>=c.at)resolveMove(e,ts)}
 else{for(let i=0;i<e.moves.length;i++){const m=e.moves[i];if(ts<e.ready[i]||dist>m.range+(m.k==='touch'?e.r:0))continue;e.ready[i]=ts+m.cd*(e.raged?.7:1)+m.cast;startMove(e,m,ts);break}
  if(!e.cast){const reach=Math.max(...e.moves.map(m=>m.range<999?m.range:0),40);
   if(e.keep){const want=reach>120?reach*.8:36;if(dist>want)go(spd);else if(want>120&&dist<want*.45)go(-spd*.55)}
   else if(dist>30+(e.boss?20:0))go(spd)}}
 if(p.hp<=0)handlePlayerDeath();
}

function updateHazards(ts,dt){const p=S.player;
 for(const s of [...hz.shots]){if(s.turn){s.a+=s.turn*dt;s.tt=(s.tt||0)+dt;if(s.tt>Math.abs(1.6/s.turn))s.turn=0}const st=s.spd*dt;s.x+=Math.cos(s.a)*st;s.y+=Math.sin(s.a)*st;s.left-=st;const hit=Math.hypot(p.x-s.x,p.y-s.y)<s.r+12;if(hit)hurtPlayer(s.dmg,s.st,s.color);if(hit||s.left<=0||s.x<-20||s.x>WW+20||s.y<-20||s.y>WH+20)hz.shots.splice(hz.shots.indexOf(s),1)}
 for(const a of [...hz.areas]){let done=false;
  if(a.kind==='wave'){const prev=a.pos;a.pos+=620*dt;const al=(p.x-a.x)*Math.cos(a.a)+(p.y-a.y)*Math.sin(a.a);if(!a.hit&&al>=prev-14&&al<=a.pos+14&&inLine(a.x,a.y,a.a,a.len,a.wid)){a.hit=true;hurtPlayer(a.dmg,a.st,a.color)}done=a.pos>=a.len;if(done&&a.tip)shards(a.x+Math.cos(a.a)*a.len,a.y+Math.sin(a.a)*a.len,a.tip.n,a.tip.dmg,a.color,a.st,a.a)}
  else if(a.kind==='ring'&&a.delay>0){a.delay-=dt}
  else if(a.kind==='ring'){a.rad+=230*dt;if(!a.hit&&Math.abs(Math.hypot(p.x-a.x,p.y-a.y)-a.rad)<13&&!(a.gap&&Math.abs(Math.atan2(Math.sin(Math.atan2(p.y-a.y,p.x-a.x)-a.gapA),Math.cos(Math.atan2(p.y-a.y,p.x-a.x)-a.gapA)))<a.gap/2)){a.hit=true;if(!(playerAnim.dash>0))hurtPlayer(a.dmg,a.st,a.color)}done=a.rad>=a.max}
  else if(a.kind==='lob'){a.t+=dt;if(a.t>=a.fly){done=true;addFx({type:'sunburst',x:a.x,y:a.y,r:a.r,color:a.color,life:.45});if(Math.hypot(p.x-a.x,p.y-a.y)<a.r&&!a.pool)hurtPlayer(a.dmg,a.st,a.color);if(a.cross)hz.areas.push(makeCross(a.x,a.y,a.cross,a.dmg,a.color));if(a.pool)hz.areas.push({kind:'pool',x:a.x,y:a.y,r:a.r,left:a.pool,tick:.01,dmg:a.dmg*a.dps,color:a.color})}}
  else if(a.kind==='pool'){a.left-=dt;a.tick+=dt;if(a.tick>=1){a.tick-=1;if(Math.hypot(p.x-a.x,p.y-a.y)<a.r)hurtPlayer(a.dmg,null,a.color)}done=a.left<=0}
  else if(a.kind==='cross'){const o=a.owner;if(o&&a.follow){a.x=o.x;a.y=o.y}if(a.warm>0)a.warm-=dt;else{a.ang+=a.spin*dt;a.left-=dt;a.tick-=dt;if(a.tick<=0){const dx=p.x-a.x,dy=p.y-a.y;for(let i=0;i<a.arms;i++){const q=a.ang+i*Math.PI*2/a.arms,al=dx*Math.cos(q)+dy*Math.sin(q);if(al>0&&al<=a.len+10&&Math.abs(dx*Math.sin(q)-dy*Math.cos(q))<=a.wid/2+9){hurtPlayer(a.dmg*.45,null,a.color);a.tick=.5;break}}}}done=a.left<=0||(o&&!enemies.includes(o))}
  else if(a.kind==='arc'){a.age+=dt;if(a.age>=a.t){done=true;const d=Math.hypot(p.x-a.x,p.y-a.y),q=Math.atan2(p.y-a.y,p.x-a.x)-a.a;if(d>=a.r0-8&&d<=a.r1+8&&Math.cos(q)>=0)hurtPlayer(a.dmg,a.st,a.color);if(a.color===ICE)addBossFx('ice',a.x,a.y,a.r1,a.a,Math.PI);addFx({type:'slash',x:a.x,y:a.y,dir:a.a,r:a.r1,color:a.color,life:.35})}}
  else if(a.kind==='spray'){const o=a.owner;a.wait-=dt;if(a.wait<=0){a.wait=.28;a.left--;const off=(a.left%2?.09:0)+(a.left%4-1.5)*.12;for(let i=-4;i<=4;i++)hz.shots.push({x:o.x,y:o.y,a:a.a+i*.26+off,spd:a.spd,dmg:a.dmg,color:a.color,r:5,left:1100})}done=a.left<=0||!enemies.includes(o)}
  if(done)hz.areas.splice(hz.areas.indexOf(a),1)}
 const now=performance.now();
 if(p.eBurn&&now>=p.eBurn.next){damagePlayer(p.eBurn.dps);floatText(p.x,p.y-40,'🔥','#ff874e');p.eBurn.next+=1000;if(p.eBurn.next>p.eBurn.until+100)p.eBurn=null}
 if(p.ePoison&&now>=p.ePoison.next){damagePlayer(p.maxHp*.01/(ENEMY_DMG*lvDmg()));floatText(p.x,p.y-40,'☠','#a7df69');p.ePoison.next+=1000;if(p.ePoison.next>p.ePoison.until+100)p.ePoison=null}
 if(p.hp<=0)handlePlayerDeath();
}
function clearHazards(){hz={shots:[],areas:[]};waveQueue=[];S.player.eBurn=S.player.ePoison=null;S.player.slowAmt=0}

function drawHazards(){if(!ctx)return;screenDraw(drawRunHud);const now=performance.now();ctx.save();
 // vùng báo trước chiêu
 for(const e of enemies){const c=e.cast;if(!c||c.m.k==='touch'||c.m.k==='shot')continue;const m=c.m,k=Math.min(1,(now-c.start)/Math.max(1,c.at-c.start));ctx.fillStyle=ctx.strokeStyle=e.color;ctx.lineWidth=2;
  const shape=()=>{ctx.globalAlpha=.13+.2*k;ctx.fill();ctx.globalAlpha=.8;ctx.stroke();if(BOSS_ART[e.typeId])bossStripes(e.color,now)},circle=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);shape()};
  if(m.k==='strike')c.pts.forEach(([x,y],i)=>circle(x,y,i?m.r*.65:m.r));
  else if(m.k==='dive')circle(c.x,c.y,m.r*(.35+.65*k));
  else if(m.k==='slashring'){[0,1,2].forEach(i=>drawGapHint(e.x,e.y,c.gapA+i*1.65,m.gap,i+1,!i));ctx.save();ctx.lineCap='round';[0,1,2].forEach(i=>{ctx.globalAlpha=(.3+.6*k)*(1-i*.22);ctx.lineWidth=7;ctx.beginPath();ctx.arc(e.x,e.y,e.r+30+i*15,c.gapA+i*1.65+m.gap/2,c.gapA+i*1.65-m.gap/2+Math.PI*2);ctx.stroke()});ctx.restore()}
  else if(m.k==='cross'){ctx.globalAlpha=.3+.5*k;for(let i=0;i<m.cross.arms;i++){const q=c.a+Math.PI/m.cross.arms+i*Math.PI*2/m.cross.arms;ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.lineTo(e.x+Math.cos(q)*m.cross.len,e.y+Math.sin(q)*m.cross.len);ctx.stroke()}}
  else if(m.k==='cone'){ctx.beginPath();ctx.moveTo(e.x,e.y);ctx.arc(e.x,e.y,m.len,c.a-m.deg*Math.PI/360,c.a+m.deg*Math.PI/360);ctx.closePath();shape()}
  else if(m.k==='wave'||m.k==='dash'){const n=m.n||1;for(let i=0;i<n;i++){ctx.save();ctx.translate(e.x,e.y);ctx.rotate(c.a+(i-(n-1)/2)*(m.spread||0));ctx.beginPath();ctx.rect(0,-m.wid/2,m.len,m.wid);shape();ctx.restore()}}
  else if(m.k==='nova'||m.k==='ring')circle(e.x,e.y,m.k==='nova'?m.r:e.r+10+20*k);
  else if(m.k==='blast')for(const [x,y] of c.pts)circle(x,y,m.r);
  else if(m.k==='lob')circle(c.x,c.y,m.r);
  else if(m.k==='blink')circle(c.x,c.y,18)}
 for(const a of hz.areas){ctx.fillStyle=ctx.strokeStyle=a.color;ctx.globalAlpha=1;
  if(a.kind==='wave'){ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.a);ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(a.pos,-a.wid/2);ctx.lineTo(a.pos+8,0);ctx.lineTo(a.pos,a.wid/2);ctx.stroke();ctx.globalAlpha=.25;ctx.fillRect(Math.max(0,a.pos-60),-a.wid/2,60,a.wid);if(a.color===ICE){ctx.globalAlpha=1;ctx.shadowColor='#3fa8ff';ctx.shadowBlur=16;bPoly([[a.pos+22,0],[a.pos-10,-a.wid*.8],[a.pos+2,0],[a.pos-10,a.wid*.8]],'#e9fbff','#3f9dff',2);ctx.shadowBlur=0;for(let i=1;i<8;i++){const x=a.pos-i*22;if(x>0)crystal(x,(i%2?1:-1)*a.wid*.28,(i%2?.9:-.9),16-i,5,1-i/9)}}ctx.restore()}
  else if(a.kind==='ring'&&a.delay>0){const nx=!hz.areas.some(o=>o.kind==='ring'&&o.delay>0&&o.delay<a.delay);drawGapHint(a.x,a.y,a.gapA,a.gap,a.no,nx)}
  else if(a.kind==='ring'&&a.color===ICE){drawIceRing(a,now)}
  else if(a.kind==='ring'){ctx.lineWidth=8;ctx.beginPath();if(a.gap)ctx.arc(a.x,a.y,a.rad,a.gapA+a.gap/2,a.gapA-a.gap/2+Math.PI*2);else ctx.arc(a.x,a.y,a.rad,0,Math.PI*2);ctx.stroke()}
  else if(a.kind==='cross'){ctx.save();ctx.translate(a.x,a.y);for(let i=0;i<a.arms;i++){ctx.save();ctx.rotate(a.ang+i*Math.PI*2/a.arms);ctx.globalAlpha=a.warm>0?.2:.45;ctx.fillRect(40,-a.wid/2,a.len-40,a.wid);if(a.warm<=0){ctx.globalAlpha=.9;ctx.shadowColor=a.color;ctx.shadowBlur=20;ctx.fillStyle=a.color;ctx.fillRect(40,-a.wid*.22,a.len-40,a.wid*.44);ctx.globalAlpha=1;ctx.fillStyle='#fff';ctx.fillRect(40,-3,a.len-40,6);ctx.strokeStyle='#bff6ff';ctx.lineWidth=2;const sd=Math.floor(now/55);zigzag(40,0,a.len,0,a.wid*.6,sd+i);ctx.shadowBlur=0}ctx.restore()}ctx.restore()}
  else if(a.kind==='arc'){const k=a.age/a.t;ctx.beginPath();ctx.arc(a.x,a.y,a.r1,a.a-Math.PI/2,a.a+Math.PI/2);ctx.arc(a.x,a.y,a.r0,a.a+Math.PI/2,a.a-Math.PI/2,true);ctx.closePath();ctx.globalAlpha=.1+.35*k;ctx.fill();ctx.globalAlpha=.85;ctx.lineWidth=2+2*k;ctx.stroke();if(a.color===ICE){bossStripes(a.color,now);for(let i=0;i<9;i++){const q=a.a-Math.PI/2+Math.PI*(i+.5)/9,d=(a.r0+a.r1)/2;crystal(a.x+Math.cos(q)*d,a.y+Math.sin(q)*d,q,6+14*k,3+3*k,k)}}}
  else if(a.kind==='spray'){}
  else if(a.kind==='lob'){const k=a.t/a.fly;ctx.beginPath();ctx.arc(a.x0+(a.x-a.x0)*k,a.y0+(a.y-a.y0)*k-Math.sin(k*Math.PI)*70,8,0,Math.PI*2);ctx.fill()}
  else{ctx.globalAlpha=.25;ctx.beginPath();ctx.arc(a.x,a.y,a.r,0,Math.PI*2);ctx.fill();ctx.globalAlpha=.8;ctx.lineWidth=2;ctx.stroke()}}
 ctx.globalAlpha=1;drawBossFx(now);for(const s of hz.shots){if(s.color===ICE||s.color===VOLT){ctx.globalAlpha=.35;ctx.strokeStyle=s.color;ctx.lineWidth=s.r;ctx.beginPath();ctx.moveTo(s.x,s.y);ctx.lineTo(s.x-Math.cos(s.a)*24,s.y-Math.sin(s.a)*24);ctx.stroke();ctx.globalAlpha=1}ctx.fillStyle=s.color;ctx.strokeStyle='#fff4cf';ctx.lineWidth=2;ctx.beginPath();if(s.ice){const c=Math.cos(s.a),n=Math.sin(s.a),r=s.r;ctx.moveTo(s.x+c*r*2,s.y+n*r*2);ctx.lineTo(s.x-c*r-n*r,s.y-n*r+c*r);ctx.lineTo(s.x-c*r+n*r,s.y-n*r-c*r);ctx.closePath()}else ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill();ctx.stroke()}
 screenDraw(()=>{if(banner&&now-banner.t<2600){ctx.globalAlpha=Math.min(1,(2600-(now-banner.t))/600);ctx.textAlign='center';ctx.fillStyle='#000a';ctx.fillRect(0,110,900,86);ctx.fillStyle='#ffd36a';ctx.font='bold 40px system-ui';ctx.fillText(banner.a,450,148);ctx.fillStyle='#e8f1ff';ctx.font='bold 24px system-ui';ctx.fillText(banner.b,450,182)}});
 ctx.restore()}
function enemyPath(e,r){const poly=pts=>{pts.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x*r,y*r));ctx.closePath()},star=(n,a,b)=>poly(Array.from({length:n*2},(_,i)=>{const q=i*Math.PI/n,d=i%2?b:a;return [Math.cos(q)*d,Math.sin(q)*d]}));
 const s=e.shape;if(s==='mecha'){poly([[-.55,-1.1],[.55,-1.1],[1,-.45],[1.25,-.5],[1.2,.25],[.6,1],[-.6,1],[-1.2,.25],[-1.25,-.5],[-1,-.45]])}else if(s==='oni')poly([[-1.15,-1.25],[-.55,-.75],[0,-1.05],[.55,-.75],[1.15,-1.25],[1,.1],[.75,.95],[0,1.15],[-.75,.95],[-1,.1]]);else if(s==='skull')poly([[-.6,-1],[.6,-1],[1,-.4],[1,.35],[.55,.55],[.55,1],[-.55,1],[-.55,.55],[-1,.35],[-1,-.4]]);else if(s==='square')ctx.rect(-r,-r,r*2,r*2);else if(s==='shield')poly([[-1,-1],[1,-.6],[1,.6],[-1,1]]);else if(s==='bolt')poly([[-1,-1],[0,-.2],[-.2,1],[1,-.3],[.15,-.5]]);else if(s==='triangle')poly([[0,-1.15],[1,1],[-1,1]]);else if(s==='diamond')poly([[0,-1.2],[1,0],[0,1.2],[-1,0]]);else if(s==='spike')star(6,1.1,.65);else if(s==='cross')poly([[-.4,-1],[.4,-1],[.4,-.4],[1,-.4],[1,.4],[.4,.4],[.4,1],[-.4,1],[-.4,.4],[-1,.4],[-1,-.4],[-.4,-.4]]);else if(s==='crown')poly([[-1,-1.1],[-.5,-.6],[0,-1.25],[.5,-.6],[1,-1.1],[1,.7],[0,1.1],[-1,.7]]);else ctx.arc(0,0,r,0,Math.PI*2)}

// ===== TRIAL & RAID: số đợt, mạng, tiến trình, phần thưởng =====
let runInfo=null;
const CHESTS={dong:'Chest Đồng',sat:'Chest Sắt',vang:'Chest Vàng',vangkim:'Chest Vàng Kim',kimcuong:'Chest Kim Cương',hoangkim:'Chest Hoàng Kim',sieuthan:'Chest Siêu Thần'};
const TRIALS={Normal:{waves:6,lives:5,mult:1,offset:0,chest:{dong:70,sat:25,vang:5}},Hard:{waves:10,lives:3,mult:1.5,offset:2,chest:{dong:45,sat:35,vang:19,vangkim:1}},
 'One Live':{waves:15,lives:1,mult:2,offset:1,chest:{sat:30,vang:65,vangkim:3,kimcuong:2}},Extremely:{waves:25,lives:3,mult:3,offset:0,chest:{dong:20,sat:35,vang:42,vangkim:2,kimcuong:1}}};
const RAID_CHEST=[{vang:60,vangkim:22,kimcuong:15,hoangkim:3},{vang:25,vangkim:30,kimcuong:32,hoangkim:11,sieuthan:2},{vangkim:20,kimcuong:35,hoangkim:35,sieuthan:10}];
const RAIDS=[
 {key:'Burning',regen:{every:5000,pct:0.008,name:'Cát Tái Sinh',color:'#e4c28a'},boss:0,name:'Sa Vương',hp:150000,atkX:1,mobX:1,adds:['slasher','roller','lancer'],mini:'shieldDash',extra:[MV('nova',80,9000,{range:130,r:140,cast:1000}),MV('blast',60,8000,{range:999,r:65,cast:1100,n:4,st:'slow'}),MV('summon',0,14000,{range:999,ids:['slasher','roller'],n:3,cast:900})]},
 {key:'Forest',regen:{every:5000,pct:0.01,name:'Hút Tơ Máu',color:'#d9d9ee'},boss:1,name:'Nữ Hoàng Nhện',hp:400000,atkX:1.2,mobX:2,adds:['spider','poison','frost'],mini:'slime',extra:[MV('ring',55,10000,{range:999,max:340,cast:1100,st:'slow'}),MV('blink',65,7000,{range:999,len:90,deg:160,cast:650,st:'poison'})]},
 {key:'Cyberpunk',regen:{every:3000,pct:0.005,name:'Sạc Lõi',color:'#ffe14d'},boss:4,name:'Lôi Thần Máy',hp:1200000,atkX:1.2,mobX:5,adds:['zapper','elecball','venomorb'],mini:'elecball',extra:[]},
 {key:'Volcanic',regen:{every:6000,pct:0.01,name:'Dung Nham Hồi',color:'#ff8a50'},boss:2,name:'Hỏa Long Cổ',hp:2500000,atkX:1.5,mobX:8,adds:['flame','meteor','roller'],mini:'bulwark',extra:[MV('ring',85,9000,{range:999,max:420,cast:1200,st:'burn'}),MV('dash',100,8000,{range:999,len:330,wid:80,cast:1000,st:'burn'}),MV('summon',0,15000,{range:999,ids:['flame','exploder'],n:3,cast:900})]},
 {key:'Japanese',regen:{every:5000,pct:0.008,name:'Nuốt Oán Khí',color:'#c77dff'},boss:3,name:'Quỷ Tướng Đền Đen',hp:5000000,atkX:1.5,mobX:15,adds:['frostshot','charger','slammer'],mini:'shockwave',extra:[]},
 {key:'Nebula',regen:{every:5000,pct:0.01,name:'Hút Tinh Tú',color:'#8fb8ff'},boss:5,name:'Chúa Tể Tinh Vân',hp:8000000,atkX:1.8,mobX:20,adds:['summoner','healer','thunder'],mini:'bulwark',extra:[MV('blast',140,8000,{range:999,r:65,cast:1100,n:8}),MV('lob',80,9000,{range:999,r:85,cast:700,pool:6,dps:.3,n:5}),MV('nova',150,12000,{range:170,r:190,cast:1300})]}
];
function initRun(mode){runInfo=null;
 if(mode.startsWith('Raid Boss')){const i=Math.max(0,RAIDS.findIndex(r=>mode.includes(r.key)));runInfo={raid:true,i,total:4,lives:3,done:false}}
 else if(mode.includes('Trial')){const name=Object.keys(TRIALS).find(k=>mode.includes(k))||'Normal';runInfo={raid:false,name,...TRIALS[name],total:TRIALS[name].waves,done:false,ice:mode.includes('Ice')}}}
function spawnRun(){const r=runInfo;if(r.done||waveNumber>=r.total)return;waveNumber++;const w=waveNumber;waveQueue=[];
 const add=(t,x,y,o)=>{const e=makeEnemy(t,x,y,o);enemies.push(e);if(r.raid)raidBuff(e);return e};
 if(r.raid){const c=RAIDS[r.i];
  if(w<4){const n=5+w*2;for(let k=0;k<n;k++)waveQueue.push(c.adds[k%c.adds.length]);releaseBatch();
   if(w===3){const e=add(MOBS[c.mini],clampX(camPos().x+730),clampY(camPos().y+255),{wave:6,hpMul:6+r.i});e.atkMul*=BOSS_DMG;e.label='Tiểu boss · '+MOBS[c.mini].label;e.r=26;e.hp=e.max=Math.max(c.hp*.08,bossAtkRef()*8)*HP_SCALE}
   banner={t:performance.now(),a:`ĐỢT ${w}/4`,b:w===3?'Tiểu boss!':'Dọn lính'};
  }else{const base=BOSSES[c.boss],e=add({...base,label:c.name,moves:[...base.moves,...c.extra].sort((a,b)=>b.cd-a.cd)},clampX(camPos().x+730),clampY(camPos().y+255),{wave:1});e.hp=e.max=Math.max(c.hp,bossAtkRef()*30)*HP_SCALE;e.r=36;e.final=true;e.regen=c.regen;banner={t:performance.now(),a:'BOSS XUẤT HIỆN',b:e.label}}
 }else{const boss=(r.name!=='Normal'&&w===r.total)||(r.name==='Extremely'&&w%10===0);
  if(boss){const n=r.name==='Extremely'?(w===r.total?5:w/10+1):r.name==='One Live'?2:0;const e=add(BOSSES[n],clampX(camPos().x+730),clampY(camPos().y+255),{wave:w});e.regen={every:8000,pct:.01,name:'Hồi phục',color:'#8dff9a'};banner={t:performance.now(),a:`WAVE ${w}/${r.total} · BOSS`,b:e.label}}
  else{const [theme,pool]=WAVE_THEMES[(r.offset+w-1)%WAVE_THEMES.length],count=Math.min(r.name==='Extremely'?18:14,3+Math.floor(w*(r.name==='Normal'?1:1.2)));
   for(let k=0;k<count;k++){const id=pool[k%pool.length];waveQueue.push(['bulwark','healer','summoner'].includes(id)&&waveQueue.filter(q=>q===id).length>=2?'slasher':id)}
   releaseBatch();banner={t:performance.now(),a:`WAVE ${w}/${r.total}`,b:theme}}
 }
 logCombat(`${banner.a}: ${banner.b}`)}
function raidBuff(e){const c=RAIDS[runInfo.i];e.atkMul*=c.atkX;e.hp=e.max=e.max*c.mobX}
// boss: phần sát thương theo % HP bị chặn, mỗi nhịp tối đa 50% Melee ATK
const pctDmg=(e,v)=>e.boss?Math.min(v,meleeAtk(null)*.5):v;
function rollChest(table){let x=Math.random()*100;for(const [k,v] of Object.entries(table)){x-=v;if(x<0)return k}return Object.keys(table)[0]}
function giveChest(table){const k=rollChest(table);S.chests=S.chests||{};S.chests[k]=(S.chests[k]||0)+1;return CHESTS[k]}
function showResult(title,lines){gameOver=true;joy.active=false;const box=document.querySelector('.combat-stage');if(!box)return;const d=document.createElement('div');d.className='gameover-overlay runresult';d.style.display='flex';
 d.innerHTML=`<div class="gameover-card"><h3>${title}</h3><div class="row"><button class="primary" onclick="exitCombat()">🚪 Thoát</button><button onclick="startCombat(modeName)">↻ Chơi lại</button></div><p class="small">${lines.join('<br>')}</p></div>`;box.appendChild(d)}
function winRun(){const r=runInfo;if(!r||r.done)return;r.done=true;clearHazards();const got=[],add=(k,n)=>{if(/ Coin$/.test(k))n=Math.round(n*monarch(1.35));else if(/Fragment$/.test(k))n=Math.round(n*monarch(1.15));if(has('SQOLI XIEN (PET)')&&/ Coin$|Fragment$/.test(k))n=Math.round(n*1.2);S.res[k]=(S.res[k]||0)+n;got.push(`+${fmt(n)} ${k}`)};
 if(!r.ice)add('NewYear Token',r.raid?400*(Math.floor(r.i/2)+1):Math.round(200*r.mult));
 if(r.raid){const tier=Math.floor(r.i/2),m=tier+1;add('Royal Coin',3*m);add('Platinum Coin',500*m);got.push('📦 '+giveChest(RAID_CHEST[tier]));gainXp(400*m*m)}
 else if(r.ice){add('Snowflake',50+Math.floor(Math.random()*41));got.push('📦 '+giveChest(TRIALS.Normal.chest))}
 else{add('Red Fragment',Math.round(100*r.mult));add('Blue Fragment',Math.round(100*r.mult));add('Silver Coin',Math.round(5000*r.mult));add('Trait Stone: Green Jade',1);got.push('📦 '+giveChest(r.chest))}
 save();logCombat('CHIẾN THẮNG! '+got.join(' · '));showResult('🏆 CHIẾN THẮNG',got)}
function checkClear(){if(enemies.length||waveQueue.length||gameOver||S.activePage!=='game')return;
 if(runInfo){if(runInfo.done)return;if(waveNumber>=runInfo.total)return winRun()}
 floatText(S.player.x,S.player.y-50,'WAVE CLEAR!','#9affc8');const run=ev;gameTimeout(()=>{if(run===ev&&S.activePage==='game'&&!gameOver&&!enemies.length&&!waveQueue.length)spawnWave()},1800)}
function killEnemy(e){if(!enemies.includes(e))return;enemies=enemies.filter(x=>x!==e);onEnemyDeath(e);
 S.res['Silver Coin']=(S.res['Silver Coin']||0)+Math.round((200+S.player.level*20)*monarch(1.35)*(has('SQOLI XIEN (PET)')?1.2:1));S.res['NewYear Token']=(S.res['NewYear Token']||0)+(e.boss?250:3+Math.floor(Math.random()*6));S.res['Snowflake']=(S.res['Snowflake']||0)+1+Math.floor(Math.random()*3);waveKills++;
 const wv=e.wave||1,xp=(e.boss?8:1)*Math.round(20*Math.pow(1.1,Math.min(wv,30)-1)*(1+.1*Math.max(0,wv-30)));gainXp(xp);save();floatText(e.x,e.y,`+${fmt(xp)} XP`,'#8dffc6');logCombat(`Quái bị hạ! +${fmt(xp)} XP.`);
 if(e.boss)addFx({type:'sunburst',x:e.x,y:e.y,color:'#ffd36a',r:140,life:1});checkClear()}
function runDeath(){const r=runInfo,p=S.player;if(--r.lives>0){p.hp=p.maxHp;p.invulnUntil=performance.now()+3000;p.stunUntil=p.slowUntil=p.burnUntil=p.poisonUntil=0;p.eBurn=p.ePoison=null;hz={shots:[],areas:[]};toast(`Bị hạ! Hồi sinh, còn ${r.lives} mạng`);return}
 r.done=true;enemies=[];waveQueue=[];showResult('💫 THẤT BẠI',[`Dừng ở ${r.raid?'đợt':'wave'} ${waveNumber}/${r.total}`,'Không có phần thưởng'])}
function drawRunHud(){const r=runInfo;if(!r||!ctx)return;const x=10,y=140,h=260,w=16,done=Math.max(0,waveNumber-1+(enemies.length||waveQueue.length?0:1)),k=Math.min(1,done/r.total),f=enemies.find(e=>e.final||e.boss);ctx.save();ctx.textAlign='left';ctx.fillStyle='#000a';ctx.fillRect(x-4,y-56,58,h+(f?92:66));
 ctx.fillStyle='#fff';ctx.font='bold 18px system-ui';ctx.fillText(`❤ ${r.lives}`,x,y-34);ctx.fillText(`${waveNumber}/${r.total}`,x,y-12);
 ctx.fillStyle='#26364d';ctx.fillRect(x,y,w,h);ctx.fillStyle='#ffd36a';ctx.fillRect(x,y+h*(1-k),w,h*k);ctx.fillStyle='#0b1524';for(let i=1;i<r.total;i++)ctx.fillRect(x,y+h*i/r.total,w,2);
 if(f){ctx.fillStyle='#ff8fa0';ctx.fillText(`${Math.ceil(f.hp/f.max*100)}%`,x,y+h+28)}ctx.restore()}
function chestText(){const c=Object.entries(S.chests||{}).filter(([,n])=>n>0);return c.length?c.map(([k,n])=>`${CHESTS[k]} ×${n}`).join(' · '):'Chưa có chest'}

// ===== REDEEM CODE =====
const L='Lucky Card Ticket',Y='Yellow Fragment',B='Blue Fragment',R='Red Fragment',SF='Snowflake',PD='Part of Divinal';
const upd={[Y]:25,[B]:100};
const EVENT_CODES={'ChristmasUpdate1.0':{[L]:5,[B]:500,[R]:500},'NewShionCh4r4ct3r':{[L]:3},'TowerRelease':{[L]:3},'Upd231226':upd,'Upd211226':upd,'Upd201226':upd,'Upd181226':upd,'Upd2312260.2':upd,
 'TowerUpdate':{'Tower Token':200},'DragonVeroBoss':{[Y]:100},'TopGl0bl3':{[L]:1},'ChristmasUpdate2.0':{[L]:10,[R]:5000},'LeviathanBoss':{[L]:5},'NewBossTrial':{[PD]:1},'NewMaps':{[PD]:1},'HyperCyphyrsBoss':{[Y]:300},
 'NewYosiCh4r4ct3r':{[SF]:1500},'ChristmasUpdate3.0':{[L]:5,[SF]:500},'NewHoyomiCh4r4ct3r':{[SF]:1500},'ChristmasUpdate4.0':{[L]:5,[SF]:500},'25122026':{[SF]:5000},'Y0s1sk1n':{[SF]:1000},'Bladeofthemoonshape':{[SF]:1000},
 'BigUpdate241226':{[L]:30},'NewSenCh4r4ct3r':{[L]:10},'Firstartm0dl3':{[Y]:2000},'W34p0n':{'Weapon Ticket':10},'HappyChristmasDay':{[SF]:3000}};
const NORMAL_CODES={'Secret!':{[L]:1},'Release':{[PD]:1},'Code':{[PD]:1},'25112011':{[L]:10},'Expired':{'Silver Coin':1},'D3vH4nds0m':{[L]:10},'Newbie':{'Normal Ticket':10},'Welljourney!':{[L]:10},'BirthdayD3v':{[L]:15},
 'Expired2':{'Silver Coin':2},'Lazyforupdate':{'Royal Coin':1},'Divinal':{[PD]:5},'B0r1ng':{'Silver Coin':1},'TheFl00r1sl1v4r':{'Platinum Coin':1000}};
function redeem(raw,now=new Date()){
 S.flags.codes=S.flags.codes||{};
 if(S.player.level<10)return 'Cần Lv.10 mới nhập code được';
 const all={...EVENT_CODES,...NORMAL_CODES},name=Object.hasOwn(all,raw)?raw:null;
 if(!name)return 'Code không hợp lệ (đúng chữ hoa/thường, viết liền)';
 if(S.flags.codes[name])return 'Code này dùng rồi';
 if(name==='BirthdayD3v'){if(now.getDate()!==25||now.getMonth()!==10)return 'Code này chỉ nhập được ngày 25/11';if(!S.flags.codes['25112011'])return 'Nhập code 25112011 trước đã'}
 S.flags.codes[name]=true;for(const[k,v]of Object.entries(all[name]))S.res[k]=(S.res[k]||0)+v;save();
 return 'Nhận: '+Object.entries(all[name]).map(([k,v])=>`+${fmt(v)} ${k}`).join(', ')}
function redeemUI(){const m=redeem($('#codein').value.trim());$('#codemsg').textContent=m;if(m.startsWith('Nhận'))$('#codein').value=''}
costs.card.unshift(['Normal Ticket',1]);costs.weapon.unshift(['Weapon Ticket',1]);
function winterClaimCode(){openSettings()}

// ===== CÀI ĐẶT + SANDBOX =====
function openSettings(){
 $('#modalbody').innerHTML=`<div class="settings-modal"><div class="settings-icon">⚙️</div><h2>Cài đặt</h2>
 <div class="settings-action"><div><b>🎁 Redeem Code</b><p class="small muted">Cần Lv.10. Mỗi code dùng 1 lần. Gõ đúng chữ hoa/thường, viết liền.</p><input id="codein" placeholder="Nhập code" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"><p class="small" id="codemsg"></p></div><button class="primary" onclick="redeemUI()">Nhận</button></div>
 <div class="settings-action"><div><b>🧪 Sandbox Mode ${SANDBOX?'(đang BẬT)':''}</b><p class="small muted">Save riêng: full đồ, tài nguyên, Lv.300. Không đụng save thật.</p>${SANDBOX?`<label class="small"><input type="checkbox" ${S.flags.god?'checked':''} onchange="S.flags.god=this.checked;save()"> Bất tử</label>`:''}</div><button onclick="toggleSandbox()">${SANDBOX?'Tắt':'Bật'}</button></div>
 <div class="settings-action"><div><b>Reset All</b><p class="small muted">Xóa toàn bộ save, làm lại từ đầu.</p></div><button class="danger" onclick="confirmResetAll()">Reset All</button></div></div>`;
 if(!$('#modal').open)$('#modal').showModal()}
function toggleSandbox(){if(SANDBOX)localStorage.removeItem('fr-sandbox');else{localStorage.removeItem('fr-save-sandbox');localStorage.setItem('fr-sandbox','1')}location.reload()}
// ===== LEVEL =====
const MAXLV=300;
function xpNeed(l){return 200+40*(l-1)}
function applyStats(){const p=S.player,k=1+.05*(p.level-1),r=Math.min(1,p.hp/p.maxHp)||1;p.atk=Math.round(100*k);p.maxHp=Math.round(2000*k);S.accHp=0;applyAccHp();p.hp=Math.round(p.maxHp*r)}
function gainXp(n){const p=S.player;if(p.level>=MAXLV)return;p.xp+=n;let up=false;
 while(p.level<MAXLV&&p.xp>=xpNeed(p.level)){p.xp-=xpNeed(p.level);p.level++;up=true}
 if(up){if(p.level>=MAXLV)p.xp=0;applyStats();p.hp=p.maxHp;logCombat(`LEVEL UP! Lv.${p.level}`);addFx({type:'skill',x:p.x,y:p.y,color:'#ffd36a',r:100,age:0})}
 save()}
const xpText=()=>S.player.level>=MAXLV?'MAX':`${fmt(S.player.xp)}/${fmt(xpNeed(S.player.level))} XP`;
const hudBase=updateCombatHud;updateCombatHud=ts=>{hudBase(ts);const b=document.querySelector('#playercornerhp b');if(b)b.textContent=`Lv.${S.player.level} • ${xpText()}`};
const homeBase=home;home=()=>homeBase().replace('<h1>Fantasy Realm</h1>',`<h1>Fantasy Realm</h1><p><b>Lv.${S.player.level}</b> • ${xpText()}</p>`)+statsPanel();
applyStats();save();
// ===== TẠM DỪNG & HỎI THOÁT =====
function battleLive(){return S.activePage==='game'&&!gameOver&&!runInfo?.done}
function endBattle(){userPaused=false;askOpen=false;syncClock();resetEvent();clearHazards();runInfo=null;gameOver=false;enemies=[];fx=[];floaters=[];waveNumber=0;trialWaves=0;modeName='Island';if(gameTimer)cancelAnimationFrame(gameTimer);gameTimer=null;joy.active=false;joy.x=joy.y=0;S.activePage='home'}
function askQuit(onQuit){if(askOpen)return;askOpen=true;syncClock();joy.active=false;joy.x=joy.y=0;for(const k in keys)keys[k]=false;
 const d=document.createElement('div');d.id='quitask';d.className='quit-ask';
 d.innerHTML=`<div class="gameover-card"><h3>⏸ Đang chơi dở</h3><p>Bạn có muốn thoát trận này không?</p><div class="row"><button class="primary" id="quitno">▶ Chơi tiếp</button><button id="quityes">🚪 Thoát</button></div></div>`;
 document.body.appendChild(d);const close=()=>{d.remove();askOpen=false;syncClock()};
 d.querySelector('#quitno').onclick=close;d.querySelector('#quityes').onclick=()=>{close();onQuit()}}
function askExit(){if(userPaused||battleLive())return askQuit(()=>{endBattle();save();render()});exitCombat()}
function togglePause(){if(!userPaused&&(modeName!=='Island'||!battleLive()))return;userPaused=!userPaused;syncClock();joy.active=false;joy.x=joy.y=0;
 const b=$('#pausebtn'),v=$('#pauseveil');if(b)b.textContent=userPaused?'▶ Chơi tiếp':'⏸ Tạm dừng';if(v)v.style.display=userPaused?'flex':'none';
 toast(userPaused?'Đã tạm dừng — đổi mục thoải mái':'Chơi tiếp!')}
const startBase=startCombat;startCombat=mode=>{if(userPaused){if(mode==='Island')return go('game');endBattle();toast('Đã bỏ trận đảo đang tạm dừng (wave vẫn được lưu)')}return startBase(mode)};
const exitBase=exitCombat;exitCombat=()=>{userPaused=false;askOpen=false;syncClock();exitBase()};
const attackBase=attack;attack=(...a)=>{if(!isFrozen())return attackBase(...a)};
const skillBase=useSkill;useSkill=(...a)=>{if(!isFrozen())return skillBase(...a)};
const dashBase=dash;dash=(...a)=>{if(!isFrozen())return dashBase(...a)};
const waveBase=spawnWave;spawnWave=(...a)=>{if(!isFrozen())return waveBase(...a)};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&battleLive()&&!userPaused)askQuit(()=>{endBattle();save();render()})});
window.addEventListener('beforeunload',e=>{if(battleLive()||userPaused){e.preventDefault();e.returnValue=''}});

// ===== KHO ĐỒ Ô VUÔNG 4 CỘT + TÌM THEO TÊN =====
let bagQuery='',sheetItem=null;
const noMark=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
function bagList(kind){const seen={};return (kind==='card'?allCards():allWeapons()).map(x=>{seen[x[0]]=(seen[x[0]]??-1)+1;return {x,copy:seen[x[0]]}})}
function tileHtml(kind,x,copy,click){const n=x[0],star=(kind==='card'?S.cstars:S.wstars)?.[n]?.[copy]||0,
 on=kind==='card'?copyEquipped(n,copy):(S.equippedWeapon===n&&copy===0),trait=kind==='card'?S.traits['card:'+n]:hasWeaponTrait(n),lock=S.locks[(kind==='card'?'c:':'w:')+n];
 return `<button class="tile r-${x[1].toLowerCase()} ${on?'on':''}" data-name="${noMark(n)}" onclick="${click}"><span class="t-top"><i>${on?'✓':''}${lock?'🔒':''}</i><i>${trait?'💎':''}</i></span><span class="t-emoji">${x[2]}</span><span class="t-name">${n}</span><span class="t-sub">${star?star+'★ · ':''}${x[1]}</span></button>`}
function bagHtml(tiles,empty){return `<input class="bag-search" type="search" placeholder="🔍 Tìm theo tên..." value="${bagQuery.replace(/"/g,'&quot;')}" oninput="filterBag(this.value)">${tiles?`<div class="bag">${tiles}</div>`:`<div class="empty">${empty}</div>`}<p class="muted small" id="bagnone" style="display:none">Không có món nào tên vậy.</p>`}
function filterBag(q){bagQuery=q;const k=noMark(q.trim());let shown=0;const all=document.querySelectorAll('.bag .tile');all.forEach(t=>{const ok=t.dataset.name.includes(k);t.style.display=ok?'':'none';if(ok)shown++});const e=$('#bagnone');if(e)e.style.display=all.length&&!shown?'block':'none'}
const invTabBase=invTab;invTab=t=>{if(t==='resources')return invTabBase(t);invCurrent=t;const root=$('#invcontent');if(!root)return;
 document.querySelectorAll('[id^="itab-"]').forEach(b=>b.classList.toggle('active',b.id==='itab-'+t));const kind=t==='cards'?'card':'weapon';
 root.innerHTML=bagHtml(bagList(kind).map(({x,copy})=>tileHtml(kind,x,copy,`openSheet('item','${kind}','${x[0]}',${copy})`)).join(''),'Chưa có vật phẩm. Vào Roll để nhận.');filterBag(bagQuery)};
traitSelects=()=>{const root=$('#traitgrid');if(!root)return showTraitInfo();const k=traitSel.kind;
 document.querySelectorAll('[id^="ttab-"]').forEach(b=>b.classList.toggle('active',b.id==='ttab-'+k));
 root.innerHTML=bagHtml(traitItems().map(x=>tileHtml(k,x,0,`openSheet('trait','${k}','${x[0]}',0)`)).join(''),'Chưa có vật phẩm. Vào Roll để nhận.');filterBag(bagQuery);showTraitInfo()};
traitPage=()=>`<h2>💎 Trait Forge</h2><p class="muted small">Bấm vào món muốn tẩy Trait.</p><div class="tabs"><button id="ttab-card" onclick="traitTab('card')">🐾 Cards & Pets</button><button id="ttab-weapon" onclick="traitTab('weapon')">⚔️ Weapons</button></div><div id="traitgrid"></div>`;
function openSheet(mode,kind,name,copy){closeSheet();sheetItem={mode,kind,name,copy};
 if(mode==='trait'){if(traitSel.name!==name)traitSel.last='';traitSel.kind=kind;traitSel.name=name}
 const d=document.createElement('div');d.id='sheet';d.className='sheet';d.innerHTML='<div class="sheet-card"><button class="sheet-x" onclick="closeSheet()">✕ Đóng</button><div id="sheetbody"></div></div>';
 d.onclick=e=>{if(e.target===d)return closeSheet();if(e.target.closest('#sheetbody'))setTimeout(refreshSheet,0)};
 document.body.appendChild(d);drawSheet()}
function drawSheet(){const box=$('#sheetbody');if(!box||!sheetItem)return;const {mode,kind,name,copy}=sheetItem,list=kind==='card'?S.cards:S.weapons;
 if(list.filter(n=>n===name).length<=copy)return closeSheet();
 if(mode==='trait'){box.innerHTML='<div class="panel" id="traitinfo"></div>';return showTraitInfo()}
 const x=(kind==='card'?DB.cards:DB.weapons).find(r=>r[0]===name);
 box.innerHTML=(kind==='card'?cardItem(x,true,copy):weaponItem(x,true,copy))+`<button class="sheet-trait" onclick="openSheet('trait','${kind}','${name}',0)">💎 Tẩy Trait món này</button>`}
function refreshSheet(){if(sheetItem&&sheetItem.mode==='item')drawSheet()}
function closeSheet(){sheetItem=null;$('#sheet')?.remove()}
const goBase=go;go=p=>{closeSheet();if(p!==S.activePage)bagQuery='';return goBase(p)};

// ===== TRAIT VŨ KHÍ (thẻ rèn, 3 bộ, khoá dòng, KEEP/SKIP) =====
const FORGE={'Thẻ Bạc':{rates:[['Common',60],['Rare',30],['Epic',9],['Legendary',.99],['Divine',.01]],cost:['Silver Coin',2000]},
 'Thẻ Vàng':{rates:[['Common',30],['Rare',40],['Epic',25],['Legendary',4.9],['Divine',.1]],cost:['Gold Coin',500]},
 'Thẻ Hoàng Kim':{rates:[['Rare',30],['Epic',60],['Legendary',9],['Divine',1]],cost:['Platinum Coin',100]}};
const WGRADES=['Common','Rare','Epic','Legendary','Divine','Special'];
const WT={sharp:['Sharp (Sắc Bén)',v=>`+${v}% ATK cơ bản của vũ khí`,{Common:5,Rare:12,Epic:22,Legendary:35}],
 brk:['Break (Phá Giáp)',v=>`+${v}% Xuyên giáp (tăng sát thương gây ra)`,{Common:3,Rare:8,Epic:15,Legendary:22}],
 speed:['Speed (Tốc Chiến)',v=>`-${v}% thời gian giãn cách đòn đánh`,{Common:3,Rare:6,Epic:10,Legendary:15}],
 swing:['Swing (Quét Rộng)',v=>`+${v}% sát thương đòn đánh diện rộng`,{Common:5,Rare:10,Epic:18,Legendary:30}],
 exec:['Executioner (Đồ Tể)',()=>'+25% ATK vũ khí, +12% Xuyên giáp, +15% sát thương lên địch dưới 40% HP'],
 vedge:['Vampiric Edge (Huyết Kiếm)',()=>'+20% ATK vũ khí, +8% Speed ATK, +5% Vampirism'],
 elem:['Elemental Overload (Quá Tải Nguyên Tố)',()=>'+40% ATK vũ khí, +15% Skill ATK, +20% sát thương hiệu ứng nguyên tố'],
 god:['Godslayer (Diệt Thần)',()=>'+55% ATK vũ khí, +25% Xuyên giáp, +10% Speed ATK'],
 slash:['✦ SLASH',v=>`Đánh lan thêm +${v} mục tiêu mỗi nhát, tầm quét rộng hơn`],
 multi:['✦ MULTI',v=>`Mỗi đòn thường phóng thêm +${v} luồng phép`],
 pierce:['✦ PIERCING',v=>`Đạn/tên xuyên thêm +${v} mục tiêu thẳng hàng`]};
const weaponRow=n=>DB.weapons.find(x=>x[0]===n);
const weaponType=n=>{const d=weaponRow(n)?.[4]||'';return /Melee/.test(d)?'melee':/Magic/.test(d)?'magic':'ranged'};
function rollWeaponLine(name,card){let r=FORGE[card].rates,x=Math.random()*100,g=r[r.length-1][0];for(const [k,v] of r){x-=v;if(x<0){g=k;break}}
 const type=weaponType(name),pick=a=>a[Math.floor(Math.random()*a.length)],basic=['sharp','brk','speed',...(type==='melee'?['swing']:[])];
 if(g==='Divine'){const sp=type==='melee'?'slash':type==='magic'?'multi':/Cannon/.test(name)?null:'pierce',id=pick(['elem','god',...(sp?[sp]:[])]);
  if(id===sp){const max={slash:5,multi:2,pierce:3}[sp];return {id,g:'Special',v:1+Math.floor(Math.random()*max)}}return {id,g}}
 const id=pick(g==='Legendary'?[...basic,'exec','vedge']:basic),t=WT[id];if(!t[2])return {id,g};let v=t[2][g];
 if(g==='Legendary'&&Math.random()<.2){if(id==='sharp')v=50;if(id==='brk')v=30}return {id,g,v}}
const newWset=()=>({active:0,sets:[[],[],[]],locks:[[],[],[]]});
const wset=n=>(S.wsets=S.wsets||{})[n]||(S.wsets[n]=newWset());
const hasWeaponTrait=n=>!!S.wsets?.[n]?.sets.some(a=>a.length);
function wb(){const o={atk:0,pen:0,spd:0,swing:0,exec:0,vamp:0,skill:0,dot:0,slash:0,multi:0,pierce:0},n=S.equippedWeapon,w=n&&S.wsets?.[n];if(!w)return o;
 for(const l of w.sets[w.active]){const v=(l.v||0)/100;
  if(l.id==='sharp')o.atk+=v;else if(l.id==='brk')o.pen+=v;else if(l.id==='speed')o.spd+=v;else if(l.id==='swing')o.swing+=v;
  else if(l.id==='exec'){o.atk+=.25;o.pen+=.12;o.exec+=.15}else if(l.id==='vedge'){o.atk+=.2;o.spd+=.08;o.vamp+=5}
  else if(l.id==='elem'){o.atk+=.4;o.skill+=.15;o.dot+=.2}else if(l.id==='god'){o.atk+=.55;o.pen+=.25;o.spd+=.1}
  else o[l.id]+=l.v||0}
 o.spd=Math.min(.6,o.spd);o.slash=Math.min(5,o.slash);o.multi=Math.min(2,o.multi);o.pierce=Math.min(3,o.pierce);return o}
function dotDamage(e,d,c){damageEnemy(e,d*(1+wb().dot),c)}
function weaponTag(n){const w=S.wsets?.[n],a=w?.sets[w.active];return a?.length?`<div class="trait-tag">💎 Bộ #${w.active+1}: ${a.map(l=>`<span class="g-${l.g.toLowerCase()}">${WT[l.id][0].split(' (')[0]}</span>`).join(' · ')}</div>`:''}
const lineHtml=(l,btn='')=>`<div class="wline w-${l.g.toLowerCase()}"><div><b>${WT[l.id][0]}</b> <small>${l.g.toUpperCase()}</small><div class="small">${WT[l.id][1](l.v)}</div></div>${btn}</div>`;
const rateText=r=>r.map(([g,v])=>`<span class="w-${g.toLowerCase()} rt">${g} ${v}%</span>`).join(' · ');
let forgeSel='Thẻ Bạc';
function traitRefresh(){traitSelects();if(S.activePage==='inventory')invTab(invCurrent);renderResources()}
function pickForge(k){forgeSel=k;traitSelects()}
function pickSet(i){const w=wset(traitSel.name);w.active=i;applyAccHp();save();traitRefresh()}
function toggleLine(i){const w=wset(traitSel.name),l=w.locks[w.active];l[i]=!l[i];save();traitSelects()}
function buyForge(k){const [c,v]=FORGE[k].cost;if((S.res[c]||0)<v)return toast('Không đủ '+c+'!');S.res[c]-=v;S.res[k]=(S.res[k]||0)+1;save();traitRefresh();toast('Đã mua 1 '+k)}
function forgeRoll(){const n=traitSel.name,w=wset(n),i=w.active,old=w.sets[i],lk=w.locks[i];
 if(old.length&&[0,1,2].every(j=>lk[j]))return toast('Khoá hết 3 dòng rồi, mở bớt đi ông');
 if((S.res[forgeSel]||0)<1)return toast('Không đủ '+forgeSel+'!');S.res[forgeSel]--;
 (S.pending=S.pending||{})['weapon:'+n+':'+i]=[0,1,2].map(j=>lk[j]&&old[j]?old[j]:rollWeaponLine(n,forgeSel));save();traitRefresh()}
function keepTrait(yes){const k=traitSel.kind,n=traitSel.name,w=k==='weapon'?wset(n):null,key=k==='card'?'card:'+n:'weapon:'+n+':'+w.active,v=S.pending?.[key];if(!v)return;
 if(yes){if(w)w.sets[w.active]=v;else{S.traits[key]=v;delete S.evo?.[key]}}delete S.pending[key];applyAccHp();save();traitRefresh();toast(yes?'Đã lấy trait mới':'Giữ trait cũ')}
rollTrait=()=>{const n=traitSel.name,stone=$('#traitstone')?.value;if(!n)return;if((S.res[stone]||0)<1)return toast('Không đủ '+stones[stone].label+'!');
 traitSel.stone=stone;S.res[stone]--;let r=stones[stone].rates,x=Math.random()*100,grade=r[r.length-1][0];for(const [g,v] of r){x-=v;if(x<0){grade=g;break}}
 const o=traitDefs[grade];(S.pending=S.pending||{})['card:'+n]=grade+' — '+o[Math.floor(Math.random()*o.length)];save();traitRefresh()};
function toggleEvo(on){(S.evo=S.evo||{})['card:'+traitSel.name]=on;applyAccHp();save();traitRefresh()}
const keepRow=()=>`<div class="row keeprow"><button class="keep" onclick="keepTrait(true)">✅ KEEP (lấy mới)</button><button class="skip" onclick="keepTrait(false)">❌ SKIP (giữ cũ)</button></div>`;
const cardLine=t=>`<div class="wline w-${t.split(' ')[0].toLowerCase()}"><div><b>${t.split(' — ')[0].toUpperCase()}</b><div class="small">${traitEffectText(t).replace('Hiệu lực: ','')}</div></div></div>`;
showTraitInfo=()=>{const box=$('#traitinfo');if(!box)return;const n=traitSel.name;if(!n){box.innerHTML='';return}
 if(traitSel.kind==='card'){const key='card:'+n,t=S.traits[key],nw=S.pending?.[key],can=/^(Legendary|Unique)/.test(t||'');
  if(!traitSel.stone||!(S.res[traitSel.stone]>0))traitSel.stone=Object.keys(stones).find(k=>S.res[k]>0)||Object.keys(stones)[0];
  box.innerHTML=`<h3>🃏 ${n}</h3><label class="row between evo"><span>Tiến Hoá Trait (+25%)<br><small class="muted">Cho trait Legendary / Unique</small></span><input type="checkbox" ${can&&S.evo?.[key]?'checked':''} ${can?'':'disabled'} onchange="toggleEvo(this.checked)"></label>
  <select id="traitstone" onchange="traitSel.stone=this.value;traitSelects()">${Object.entries(stones).map(([k,v])=>`<option value="${k}" ${k===traitSel.stone?'selected':''}>${v.label} — còn ${S.res[k]||0}</option>`).join('')}</select>
  <p class="small">${rateText(stones[traitSel.stone].rates)}</p><h4>Trait đang dùng</h4>${t?cardLine(t):'<p class="muted">Chưa có Trait</p>'}
  ${nw?`<h4 class="newh">⬇ KẾT QUẢ TẨY MỚI ⬇</h4>${cardLine(nw)}${keepRow()}`:''}<button class="primary wide" onclick="rollTrait()">⚒️ Tẩy Trait</button>`;return}
 const w=wset(n),i=w.active,cur=w.sets[i],nw=S.pending?.['weapon:'+n+':'+i],row=weaponRow(n),f=FORGE[forgeSel];
 box.innerHTML=`<h3>🗡️ ${n}</h3><p class="small muted">${row[1]} • ${row[4]} • ATK ${fmt(row[3])}</p>
 <div class="pick3">${Object.keys(FORGE).map(k=>`<button class="${k===forgeSel?'sel':''}" onclick="pickForge('${k}')">${k}<small>còn ${S.res[k]||0}</small></button>`).join('')}</div>
 <p class="small">${rateText(f.rates)}</p><button class="wide" onclick="buyForge('${forgeSel}')">Mua 1 ${forgeSel} (${fmt(f.cost[1])} ${f.cost[0]})</button>
 <div class="pick3">${w.sets.map((a,j)=>`<button class="${j===i?'sel':''}" onclick="pickSet(${j})">Bộ Trait #${j+1}<small>${a.length?'Max: '+a.map(l=>l.g).sort((x,y)=>WGRADES.indexOf(y)-WGRADES.indexOf(x))[0]:'Trống'}${j===i?' · đang dùng':''}</small></button>`).join('')}</div>
 <h4>Bộ #${i+1} đang lưu</h4>${cur.length?cur.map((l,j)=>lineHtml(l,`<button onclick="toggleLine(${j})">${w.locks[i][j]?'🔒 Đã khoá':'🔓 Khoá'}</button>`)).join(''):'<p class="muted">Chưa có Trait</p>'}
 ${nw?`<h4 class="newh">⬇ KẾT QUẢ TẨY MỚI ⬇</h4>${nw.map(l=>lineHtml(l)).join('')}${keepRow()}`:''}<button class="primary wide" onclick="forgeRoll()">⚒️ Quay 3 dòng (${forgeSel})</button>`};
const attackTraitBase=attack;attack=(...a)=>{const before=new Set(fx);attackTraitBase(...a);const b=wb();if(!b.multi&&!b.pierce)return;
 for(const f of fx.filter(x=>!before.has(x)&&x.type==='projectile')){if(b.pierce&&!f.pierce){f.pierce=true;f.maxExtra=b.pierce}
  for(let i=1;i<=b.multi;i++){const others=enemies.filter(e=>e!==f.target&&Math.hypot(e.x-S.player.x,e.y-S.player.y)<400),t=others[i-1]||f.target,o=(i===1?14:-14);
   addFx({...f,x:f.x+o,y:f.y+o,ox:f.ox+o,oy:f.oy+o,target:t,tx:t?t.x:f.tx+o*3,ty:t?t.y:f.ty+o*3})}}};
{let changed=false;S.flags=S.flags||{};
 if(!S.flags.forgeGiven){S.res['Thẻ Bạc']=(S.res['Thẻ Bạc']||0)+(SANDBOX?999999:10);S.res['Thẻ Vàng']=(S.res['Thẻ Vàng']||0)+(SANDBOX?999999:5);S.res['Thẻ Hoàng Kim']=(S.res['Thẻ Hoàng Kim']||0)+(SANDBOX?999999:1);S.flags.forgeGiven=true;changed=true}
 // trait vũ khí kiểu cũ: đổi lại thành Thẻ Vàng
 for(const k of Object.keys(S.traits||{}))if(k.startsWith('weapon:')){delete S.traits[k];S.res['Thẻ Vàng']=(S.res['Thẻ Vàng']||0)+1;changed=true}
 if(changed)save()}

// ===== CHEST (trang riêng) =====
var CHEST_LOOT={dong:{n:[[1,89],[2,9],[3,2]],r:[69,21,9,1,0]},sat:{n:[[1,75],[2,20],[3,5]],r:[58,29,12,1,0]},vang:{n:[[1,55],[2,40],[3,5]],r:[50,35,13,2,0]},
 vangkim:{n:[[1,55],[2,40],[3,5]],r:[40,20,40,0,0]},kimcuong:{n:[[2,60],[3,35],[4,5]],r:[30,40,24,5,1]},hoangkim:{n:[[2,40],[3,30],[4,25],[5,5]],r:[0,50,25,20,5]},sieuthan:{n:[[3,60],[4,20],[5,15],[6,5]],r:[0,20,45,25,10]}};
const CHEST_COLOR={dong:'#c98a4b',sat:'#9aa7b8',vang:'#ffc13b',vangkim:'#ffdf6b',kimcuong:'#6fe3ff',hoangkim:'#ff8a3d',sieuthan:'#d06bff'};
let chestResult={};
const gearText=g=>Object.entries(g[5]).map(([k,v])=>`${GEAR_STAT[k][0]} +${v}${GEAR_STAT[k][1]}`).join(' · ');
const gearLine=(g,n=1)=>`<div class="wline w-${g[2].toLowerCase()}"><div><b>${g[4]} ${g[3]}${n>1?' ×'+n:''}</b> <small>${g[2].toUpperCase()}</small><div class="small">${gearText(g)}${g[6]?`<br><i>✦ ${g[6]}</i>`:''}</div></div></div>`;
function weighted(list){let x=Math.random()*list.reduce((a,b)=>a+b[1],0);for(const [v,w] of list){x-=w;if(x<0)return v}return list[list.length-1][0]}
function rollGear(chest){const c=CHEST_LOOT[chest],out=[];for(let i=weighted(c.n);i>0;i--){const g=weighted(['Common','Rare','Epic','Legendary','Mythic'].map((r,j)=>[r,c.r[j]])),pool=GEAR.filter(x=>x[2]===g);out.push(pool[Math.floor(Math.random()*pool.length)])}return out}
function openChest(k,times){times=Math.min(times,S.chests?.[k]||0);if(!times)return toast('Hết chest loại này rồi');S.gear=S.gear||{};const got={};
 for(let i=0;i<times;i++){S.chests[k]--;for(const g of rollGear(k)){S.gear[g[0]]=(S.gear[g[0]]||0)+1;got[g[0]]=(got[g[0]]||0)+1}}
 chestResult={k,html:`<h4>🎉 Mở ${times} cái, nhận:</h4>${Object.entries(got).map(([id,n])=>gearLine(gearById(id),n)).join('')}`};save();const y=scrollY;render();scrollTo(0,y)}
function chestPage(){return `<h2>📦 Mở Chest</h2><p class="muted small">Chest nhận từ Trial và Raid Boss. Kéo xuống để xem từng loại.</p>${Object.entries(CHESTS).map(([k,n])=>{const c=S.chests?.[k]||0;return `<div class="panel chestbox" style="--cc:${CHEST_COLOR[k]}"><div class="chest-art">📦</div><h3>${n}</h3><p>Đang có: <b>${c}</b></p><div class="pick3">${[1,3,10].map(t=>`<button ${c>=t?'':'disabled'} onclick="openChest('${k}',${t})">Mở ${t}×</button>`).join('')}</div>${chestResult.k===k?chestResult.html:''}</div>`}).join('')}`}
// ===== GIÁP =====
function wearGear(id){const g=gearById(id);S.worn=S.worn||{};const off=S.worn[g[1]]===id;S.worn[g[1]]=off?null:id;applyAccHp();save();const y=scrollY;render();scrollTo(0,y);toast((off?'Đã gỡ ':'Đã mặc ')+g[3])}
function gearInfo(id){const g=gearById(id),on=S.worn?.[g[1]]===id;$('#modalbody').innerHTML=`${gearLine(g)}<p class="small muted">Đang có: ${S.gear?.[id]||0}</p><button class="primary wide" onclick="closeModal();wearGear('${id}')">${on?'Gỡ ra':'Mặc vào'}</button><button class="wide" onclick="closeModal()">Đóng</button>`;$('#modal').showModal()}
function gearPage(){const worn=S.worn||{},rank=['Common','Rare','Epic','Legendary','Mythic'],own=GEAR.filter(g=>S.gear?.[g[0]]).sort((a,b)=>rank.indexOf(b[2])-rank.indexOf(a[2]));
 const tiles=own.map(g=>`<button class="tile r-${g[2].toLowerCase()} ${worn[g[1]]===g[0]?'on':''}" data-name="${noMark(g[3])}" onclick="gearInfo('${g[0]}')"><span class="t-top"><i>${worn[g[1]]===g[0]?'✓':''}</i><i>×${S.gear[g[0]]}</i></span><span class="t-emoji">${g[4]}</span><span class="t-name">${g[3]}</span><span class="t-sub">${GEAR_SLOTS[g[1]][0]}</span></button>`).join('');
 setTimeout(()=>filterBag(bagQuery),0);
 return `<h2>🛡️ Giáp</h2><div class="panel"><h3>Đang mặc</h3>${Object.entries(GEAR_SLOTS).map(([k,[n,e]])=>{const g=gearById(worn[k]);return g?`<div onclick="gearInfo('${g[0]}')">${gearLine(g)}</div>`:`<div class="wline"><div class="muted">${e} ${n}: trống</div></div>`}).join('')}<p class="small muted">Tổng: 🛡️ Defend ${defendStat()}% · 💚 Healing ${healingStat()} · 🩸 Vampire ${vampireStat()}</p></div><h3>Kho giáp (bấm để xem / mặc)</h3>${bagHtml(tiles,'Chưa có món nào. Qua mục Mở Chest nha.')}`}
// ===== NỘI TẠI GIÁP =====
function gearReset(){gState={};if(S.player)applyAccHp()}
function gearSwing(hit){if(!hit.length||!gearWorn('hv'))return;gState.swings=(gState.swings||0)+1;if(gState.swings%5===0)for(const e of hit){e.stun=Math.max(e.stun||0,1);floatText(e.x,e.y-48,'STUN','#ffe27a')}}
function gearKill(e){const now=performance.now();if(gearWorn('hv')&&!enemies.includes(e)&&!(gState.valkCd>now)){gState.valkCd=now+2000;healPlayer(S.player.maxHp*.07,'Mũ Valkyrie')}}
function gearLowHp(){const p=S.player,now=performance.now();if(p.hp<=0)return;const r=p.hp/p.maxHp;
 if(gearWorn('bv')&&r<.3&&!(gState.bloodCd>now)){gState.bloodUntil=now+2000;gState.bloodCd=now+10000;floatText(p.x,p.y-52,'HÚT MÁU 30%','#ff5f7a')}
 if(gearWorn('bi')&&r<.1&&!(gState.iceCd>now)){gState.iceCd=now+25000;addFx({type:'ice',x:p.x,y:p.y,color:'#a8f3ff',r:70,life:1});for(const e of enemies)if(!e.boss&&Math.abs(e.x-p.x)<=63&&Math.abs(e.y-p.y)<=63){e.stun=Math.max(e.stun||0,1.5);floatText(e.x,e.y-30,'FROZEN','#a8f3ff')}}
 if(gearWorn('gv')&&r<.05&&!(gState.oldCd>now)){gState.oldCd=now+100000;gState.healLeft=4;gState.healNext=now;p.shield=Math.max(p.shield||0,p.maxHp*.1);floatText(p.x,p.y-60,'CỔ ĐẠI HỒI SINH','#ffd36a')}}
function gearTick(now){const p=S.player;if(p.hp<=0)return;
 if(p.stunUntil>now&&p.stunUntil!==gState.stunSeen){gState.stunSeen=p.stunUntil;
  if(gearWorn('hd')){gState.rage=Math.min(30,(gState.rageUntil>now?gState.rage:0)+5);gState.rageUntil=now+5000;floatText(p.x,p.y-52,`CUỒNG NỘ +${gState.rage}%`,'#ff9a65')}
  if(gearWorn('gt')&&!(gState.wardCd>now)){gState.wardUntil=now+2000;gState.wardCd=now+30000;floatText(p.x,p.y-64,'MIỄN THƯƠNG 50%','#9affc8')}}
 gearLowHp();
 if(gState.healLeft>0&&now>=gState.healNext){gState.healLeft--;gState.healNext=now+250;healPlayer(p.maxHp*.125,'Vòng Tay Cổ Đại')}
 const st=gState.stoneUntil>now?gState.stone:0;if(!st)gState.stone=0;if(st!==(gState.stoneShown||0)){gState.stoneShown=st;applyAccHp()}}
const hudGearBase=updateCombatHud;updateCombatHud=ts=>{gearTick(ts);hudGearBase(ts)};
const hurtBase=damagePlayer;damagePlayer=a=>{const r=hurtBase(a);if(r>0){const now=performance.now(),p=S.player;
 if(gearWorn('b7')&&!(gState.thornCd>now)){const t=closestEnemy(220);if(t){gState.thornCd=now+3000;chaining=true;damageEnemy(t,pctDmg(t,meleeAtk(null)*.2),'#a7df69');chaining=false}}gearLowHp()}return r};
let dotting=false,chaining=false;
const dotBase=dotDamage;dotDamage=(e,d,c)=>{dotting=true;try{dotBase(e,d,c)}finally{dotting=false}};
const dmgBase=damageEnemy;damageEnemy=(e,d,...rest)=>{if(e&&enemies.includes(e)&&!e.air&&!dotting&&!chaining){const now=performance.now();
 if(gState.shadow&&gearWorn('f7')){d*=1.3;gState.shadow=false}
 if(gearWorn('bi')){e.slow=Math.max(e.slow||0,2);e.slowPct=Math.max(e.slowPct||0,.1)}
 if(gearWorn('gs')){gState.stone=Math.min(30,(gState.stoneUntil>now?gState.stone||0:0)+1);gState.stoneUntil=now+2000}}
 return dmgBase(e,d,...rest)};
const dashGearBase=dash;dash=(...a)=>{const r=dashGearBase(...a);if(r&&gearWorn('f7'))gState.shadow=true;return r};
const skillGearBase=useSkill;useSkill=(...a)=>{const before=JSON.stringify(activeSkillReadyAt),r=skillGearBase(...a);if(gearWorn('h7')&&before!==JSON.stringify(activeSkillReadyAt))gState.witchUntil=performance.now()+3000;return r};
const atkGearBase=attack;attack=(...a)=>{const before=lastAttack;atkGearBase(...a);if(lastAttack===before||!gearWorn('g7'))return;gState.zap=(gState.zap||0)+1;if(gState.zap%5)return;
 const p=S.player;chaining=true;for(const e of [...enemies].sort((x,y)=>Math.hypot(x.x-p.x,x.y-p.y)-Math.hypot(y.x-p.x,y.y-p.y)).slice(0,3)){if(Math.hypot(e.x-p.x,e.y-p.y)>300)continue;addFx({type:'beam',x:p.x,y:p.y,tx:e.x,ty:e.y,color:'#8fe9ff',life:.25});damageEnemy(e,pctDmg(e,meleeAtk(null)*.6),'#8fe9ff')}chaining=false};
const startGearBase=startCombat;startCombat=m=>{if(!(userPaused&&m==='Island'))gearReset();return startGearBase(m)};
function petHit(e,d,c,k){petFlag=true;try{damageEnemy(e,d,c,k)}finally{petFlag=false}}
// đòn thường của bản thân (hút máu đủ 100%)
let ownHit=false;
const atkOwnBase=attack;attack=(...a)=>{const old=new Set(fx);ownHit=true;try{atkOwnBase(...a)}finally{ownHit=false}for(const f of fx)if(!old.has(f)&&f.type==='projectile')f.own=true};
// ===== SHOP (đổi hàng mỗi 10 phút) =====
const SHOP_MS=600000;
const SHOP_PRICE={card:{Epic:['Silver Coin',100000],Legendary:['Gold Coin',30000],Mythic:['Platinum Coin',15000],Divine:['Royal Coin',500],Secret:['Royal Coin',800]},weapon:{Rare:['Silver Coin',15000],Epic:['Silver Coin',60000],Legendary:['Gold Coin',20000]}};
const SHOP_MISC=[ // tên, số lượng, giá, độ hay gặp
 ['Red Fragment',250,['Silver Coin',5000],18],['Blue Fragment',250,['Silver Coin',5000],18],['Purple Fragment',100,['Gold Coin',2000],10],['Yellow Fragment',100,['Gold Coin',2000],10],['Green Crystal',1,['Silver Coin',8000],8],
 ['Trait Stone: Fire Jade',1,['Silver Coin',3000],10],['Trait Stone: Green Jade',1,['Gold Coin',1500],6],['Trait Stone: Darkened',1,['Platinum Coin',300],2],
 ['Thẻ Bạc',1,['Silver Coin',2000],9],['Thẻ Vàng',1,['Gold Coin',500],5],['Thẻ Hoàng Kim',1,['Platinum Coin',100],1],['Lucky Card Ticket',1,['Platinum Coin',500],2],['Part of Divinal',1,['Platinum Coin',800],1]];
const pickOf=a=>a[Math.floor(Math.random()*a.length)];
const shopCardPool=r=>DB.cards.filter(c=>(r==='Divine'?['Divine','Secret']:[r]).includes(c[1])&&!/YOSI|HOYOMI|SQOLI|LY SONG|SUHENG|GEING|YOGOME/.test(c[0]));
const shopWeaponPool=r=>DB.weapons.filter(w=>w[1]===r&&!/Divine Frost|Crimson Eclipse|Hoyomi|Gậy Rồng/.test(w[0]));
function makeShop(slot){return {slot,
 cards:Array.from({length:3},()=>{const c=pickOf(shopCardPool(weighted([['Epic',90],['Legendary',9],['Mythic',.99],['Divine',.01]])));return {n:c[0]}}),
 misc:Array.from({length:12},()=>{const m=weighted(SHOP_MISC.map(m=>[m,m[3]]));return {n:m[0]}}),
 weapons:Array.from({length:12},()=>({n:pickOf(shopWeaponPool(weighted([['Rare',70],['Epic',25],['Legendary',5]]))) [0]}))}}
function shopState(){const slot=Math.floor(Date.now()/SHOP_MS);if(!S.shop||S.shop.slot!==slot){S.shop=makeShop(slot);save()}return S.shop}
function shopInfo(kind,i){const it=shopState()[kind][i];
 if(kind==='misc'){const m=SHOP_MISC.find(x=>x[0]===it.n);return {it,name:m[0],qty:m[1],price:m[2],emoji:m[0].startsWith('Thẻ')?'🎴':m[0].includes('Stone')?'🪨':m[0].includes('Ticket')?'🎟️':m[0].includes('Fragment')?'🔷':'💎',rar:'Common'}}
 const row=(kind==='cards'?DB.cards:DB.weapons).find(x=>x[0]===it.n);return {it,name:row[0],qty:1,price:SHOP_PRICE[kind==='cards'?'card':'weapon'][row[1]],emoji:row[2],rar:row[1],desc:kind==='cards'?row[3]:row[4]}}
function shopBuy(kind,i){const slot=S.shop?.slot;shopState();if(S.shop.slot!==slot){render();return toast('Shop vừa đổi hàng rồi!')}
 const v=shopInfo(kind,i);if(v.it.sold)return toast('Món này mua rồi');const [coin,cost]=v.price;if((S.res[coin]||0)<cost)return toast('Không đủ '+coin+'!');
 if(!confirm(`Mua ${v.name}${v.qty>1?' ×'+v.qty:''} giá ${fmt(cost)} ${coin}?`))return;S.res[coin]-=cost;v.it.sold=true;
 if(kind==='cards')S.cards.push(v.name);else if(kind==='weapons')S.weapons.push(v.name);else S.res[v.name]=(S.res[v.name]||0)+v.qty;
 syncStars();save();const y=scrollY;render();scrollTo(0,y);toast('Đã mua '+v.name)}
const coinIcon={'Silver Coin':'🪙','Gold Coin':'🟡','Platinum Coin':'💿','Royal Coin':'👑'};
const short=n=>n>=1000?+(n/1000).toFixed(1)+'k':n;
const shopTimer=()=>{const s=Math.ceil((SHOP_MS-Date.now()%SHOP_MS)/1000);return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`};
function shopPage(){const sh=shopState(),tile=(kind,i,big)=>{const v=shopInfo(kind,i);return `<button class="tile r-${v.rar.toLowerCase()} ${big?'big':''} ${v.it.sold?'sold':''}" onclick="shopBuy('${kind}',${i})"><span class="t-emoji">${v.emoji}</span><span class="t-name">${v.name.replace('Trait Stone: ','Đá ')}${v.qty>1?' ×'+v.qty:''}</span>${big?`<span class="t-sub">${v.rar}</span>`:''}<span class="t-price">${v.it.sold?'HẾT':coinIcon[v.price[0]]+' '+short(v.price[1])}</span></button>`};
 return `<h2>🛒 Shop</h2><p>⏳ Đổi hàng sau <b id="shoptimer">${shopTimer()}</b></p><h3>🐾 Card / Pet</h3><div class="shop3">${sh.cards.map((_,i)=>tile('cards',i,true)).join('')}</div><h3>💠 Fragment & Vật phẩm</h3><div class="bag">${sh.misc.map((_,i)=>tile('misc',i)).join('')}</div><h3>⚔️ Vũ khí</h3><div class="bag">${sh.weapons.map((_,i)=>tile('weapons',i)).join('')}</div>`}
setInterval(()=>{const t=$('#shoptimer');if(!t||S.activePage!=='shop')return;if(S.shop?.slot!==Math.floor(Date.now()/SHOP_MS))render();else t.textContent=shopTimer()},1000);
if(SANDBOX&&!(S.flags=S.flags||{}).chestGiven){S.chests=S.chests||{};for(const k in CHESTS)S.chests[k]=(S.chests[k]||0)+999;S.flags.chestGiven=true;save()}

// ===== v45: ngoại hình + hiệu ứng boss Japan (băng) và Cyber (điện) =====
var bossFx=[];
const ICE='#8fdcff',VOLT='#ffe14d';
function addBossFx(kind,x,y,r,dir=0,arc=Math.PI*2){bossFx.push({kind,x,y,r,dir,arc,born:performance.now()});if(bossFx.length>12)bossFx.shift()}
function bPoly(p,fill,stroke,w=2){ctx.beginPath();p.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}}
function crystal(x,y,a,len,wid,alpha=1){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.globalAlpha*=alpha;bPoly([[len,0],[0,-wid],[-len*.35,0],[0,wid]],'#bfeaff','#3f9dff',1.5);ctx.restore()}
function zigzag(x1,y1,x2,y2,amp,seed){ctx.beginPath();ctx.moveTo(x1,y1);const n=6;for(let i=1;i<n;i++){const k=i/n,o=Math.sin(seed*13.7+i*7.3)*amp,l=Math.hypot(x2-x1,y2-y1)||1;ctx.lineTo(x1+(x2-x1)*k-(y2-y1)/l*o,y1+(y2-y1)*k+(x2-x1)/l*o)}ctx.lineTo(x2,y2);ctx.stroke()}
const BOSS_ART={
 // Japan: khối cầu, tóc mái ngang hơi cong rìa, 2 lọn dài, búi sau, băng đô đỏ, katana bên hông (theo hình vẽ)
 boss4(e,now){const t=now/1000,hit=e.hit>0,sw=Math.sin(t*2.4)*2,HAIR='#f6f8ff',EDGE='#8ea3c4';ctx.save();
  ctx.globalAlpha=.15+.05*Math.sin(t*3);ctx.fillStyle=ICE;ctx.beginPath();ctx.arc(0,2,52,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  ctx.translate(0,Math.sin(t*2.2)*2.5);
  const path=(d,fill,stroke=EDGE,w=1.8)=>{const q=new Path2D(d);ctx.fillStyle=fill;ctx.fill(q);ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(q)};
  // katana bên hông
  ctx.save();ctx.translate(-31,16);ctx.rotate(.36+(e.cast?Math.sin(t*14)*.1:0));
  path('M-4,-3.5 L62,-2.5 Q70,0 62,3 L-4,3.5 Z','#1b2236','#8fdcff',1.5);
  path('M-8,-7 L-3,-7 L-3,7 L-8,7 Z','#e0b54a','#6b4f10',1);
  path('M-27,-3 L-8,-3 L-8,3 L-27,3 Z','#eef4ff','#2f4a7a',1.2);
  ctx.strokeStyle='#c22a3e';ctx.lineWidth=1.5;ctx.beginPath();for(let x=-25;x<-9;x+=5){ctx.moveTo(x,-3);ctx.lineTo(x+4,3)}ctx.stroke();
  ctx.restore();
  // búi sau
  path('M-13,-31 C-16,-52 16,-52 13,-31 Z',HAIR);
  // khối cầu
  const gr=ctx.createRadialGradient(-9,-4,3,0,2,32);gr.addColorStop(0,hit?'#ffffff':'#ffeadb');gr.addColorStop(1,hit?'#ffffff':'#f0bd97');
  ctx.shadowColor=ICE;ctx.shadowBlur=hit?26:12;ctx.fillStyle=gr;ctx.beginPath();ctx.arc(0,0,30,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#b9805c';ctx.lineWidth=2;ctx.stroke();
  // tóc mái ngang, hai rìa cong ra nhẹ
  path('M-33,-4 C-34,-24 -20,-37 0,-37 C20,-37 34,-24 33,-4 Q37,6 27,11 Q29,1 24,-7 L-24,-7 Q-29,1 -27,11 Q-37,6 -33,-4 Z',HAIR);
  ctx.strokeStyle='#b9c6de';ctx.lineWidth=1.2;for(const x of [-15,-6,4,14]){ctx.beginPath();ctx.moveTo(x*.7,-22);ctx.lineTo(x,-8)}ctx.stroke();
  // 2 lọn dài từ đỉnh đầu xuống hai bên mặt
  for(const s of [-1,1]){ctx.save();ctx.scale(s,1);const o=sw*s;path(`M7,-35 C27,-35 37,-15 36,6 C35,23 ${30+o},34 ${18+o},36 C${26+o},29 29,18 28,6 C27,-12 20,-26 7,-35 Z`,HAIR);ctx.restore()}
  // băng đô đỏ + nơ cài
  ctx.lineCap='round';ctx.strokeStyle='#e8354a';ctx.lineWidth=5.5;ctx.beginPath();ctx.moveTo(-26,-22);ctx.quadraticCurveTo(0,-37,26,-22);ctx.stroke();
  path(`M17,-30 L31,${-38+sw*.6} L29,-27 Z`,'#e8354a','#8e1426',1.2);path(`M18,-29 L32,${-24+sw*.6} L23,-19 Z`,'#e8354a','#8e1426',1.2);ctx.fillStyle='#ff7686';ctx.beginPath();ctx.arc(19,-28,3.6,0,Math.PI*2);ctx.fill();
ctx.restore()},
 // Cyber: đầu robot, mào chữ V, tai tròn, mắt visor, lưỡi đao bên phải (theo hình vẽ)
 boss5(e,now){const t=now/1000,hit=e.hit>0,casting=!!e.cast;ctx.save();
  ctx.globalAlpha=.12+.05*Math.sin(t*4);ctx.fillStyle=VOLT;ctx.beginPath();ctx.arc(0,2,58,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  ctx.translate(0,Math.sin(t*2.4)*3);
  // đao + vệt chém
  ctx.save();ctx.translate(30,14);ctx.rotate(casting?Math.sin(t*11)*.3-.15:Math.sin(t*1.8)*.08);
  ctx.strokeStyle='#7ef0ff';ctx.lineWidth=2;for(let i=0;i<3;i++){ctx.globalAlpha=(casting?.85:.4)-i*.1;ctx.beginPath();ctx.arc(-18,4,38+i*11,-1.2,.12+Math.sin(t*3+i)*.08);ctx.stroke()}ctx.globalAlpha=1;
  ctx.shadowColor='#7ef0ff';ctx.shadowBlur=casting?20:9;bPoly([[-6,-2],[58,26],[36,34],[-10,14]],'#cfd9ea','#3b4a66',2);ctx.strokeStyle='#38e8ff';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(-2,6);ctx.lineTo(52,26);ctx.stroke();ctx.restore();
  ctx.shadowColor=VOLT;ctx.shadowBlur=hit?26:11;
  bPoly([[-19,-36],[19,-36],[28,-25],[37,-5],[33,16],[25,23],[15,37],[-15,37],[-25,23],[-33,16],[-37,-5],[-28,-25]],hit?'#ffffff':'#4a5470','#cdd6ea',2.2);ctx.shadowBlur=0;
  bPoly([[-31,-6],[-9,1],[-6,14],[-21,21],[-30,11]],'#6c789a','#1d2436',1.5);bPoly([[31,-6],[9,1],[6,14],[21,21],[30,11]],'#6c789a','#1d2436',1.5);
  bPoly([[-23,23],[-11,35],[-5,35],[-13,22]],'#2a3148',VOLT,1.2);bPoly([[23,23],[11,35],[5,35],[13,22]],'#2a3148',VOLT,1.2);
  for(const s of [-1,1]){ctx.fillStyle='#39425c';ctx.strokeStyle='#cdd6ea';ctx.lineWidth=2;ctx.beginPath();ctx.arc(s*37,-9,9,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.strokeStyle=VOLT;ctx.beginPath();ctx.arc(s*37,-9,4.5,t*4*s,t*4*s+4.4);ctx.stroke();
   ctx.shadowColor='#ff5468';ctx.shadowBlur=casting?18:9;bPoly([[s*6,4],[s*23,-5],[s*22,2],[s*9,10]],casting?'#ffffff':'#ff5468');ctx.shadowBlur=0;
   bPoly([[s*4,-9],[s*15,-44],[s*22,-43],[s*9,-10]],VOLT,'#7a5d00',1.5)}
  bPoly([[0,-20],[7,-11],[4,7],[-4,7],[-7,-11]],'#dfe6f5','#1d2436',1.5);ctx.shadowColor='#38e8ff';ctx.shadowBlur=12;bPoly([[0,-14],[3,-8],[0,2],[-3,-8]],'#38e8ff');ctx.shadowBlur=0;
  ctx.strokeStyle='#bff6ff';ctx.lineWidth=1.6;ctx.globalAlpha=.85;const sd=Math.floor(now/90);for(let i=0;i<3;i++){const q=sd*1.7+i*2.1;zigzag(Math.cos(q)*38,Math.sin(q)*36,Math.cos(q+.5)*54,Math.sin(q+.5)*50,6,sd+i)}
  ctx.restore()}
};
// sọc trong vùng báo trước (giống hình vẽ)
function bossStripes(color,now){ctx.save();ctx.clip();ctx.strokeStyle=color;ctx.lineWidth=3;ctx.globalAlpha=.3;const off=(now/40)%22;for(let x=-WH+off;x<WW;x+=22){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+WH,WH);ctx.stroke()}ctx.restore()}
function drawIceRing(a,now){const g=a.gap||0,s=g?a.gapA+g/2:0,en=g?a.gapA-g/2+Math.PI*2:Math.PI*2;ctx.save();ctx.strokeStyle=ICE;ctx.shadowColor='#3fa8ff';ctx.shadowBlur=18;
 ctx.globalAlpha=.3;ctx.lineWidth=24;ctx.beginPath();ctx.arc(a.x,a.y,a.rad,s,en);ctx.stroke();ctx.globalAlpha=.95;ctx.lineWidth=9;ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
 const n=Math.max(8,Math.min(22,Math.round(a.rad/24)));for(let i=0;i<=n;i++){const q=s+(en-s)*i/n;crystal(a.x+Math.cos(q)*(a.rad+9),a.y+Math.sin(q)*(a.rad+9),q+.35,i%2?11:17,4)}
 if(g){ctx.fillStyle='#8dffc6';for(const q of [s,en]){ctx.beginPath();ctx.arc(a.x+Math.cos(q)*a.rad,a.y+Math.sin(q)*a.rad,5,0,Math.PI*2);ctx.fill()}}
 ctx.restore()}
// báo lối thoát của vòng đang chờ, số = thứ tự
function drawGapHint(x,y,gapA,gap,no,next){ctx.save();ctx.translate(x,y);ctx.rotate(gapA);ctx.fillStyle=next?'#8dffc6':'#bfeaff';ctx.globalAlpha=next?.26:.12;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,150,-gap/2,gap/2);ctx.closePath();ctx.fill();ctx.globalAlpha=next?1:.7;ctx.translate(92+no*20,0);ctx.rotate(-gapA);ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#0a1622';ctx.font='bold 14px system-ui';ctx.textAlign='center';ctx.fillText(no,0,5);ctx.restore()}
function drawBossFx(now){for(let i=bossFx.length-1;i>=0;i--){const f=bossFx[i],k=(now-f.born)/650;if(k>=1){bossFx.splice(i,1);continue}ctx.save();const full=f.arc>=Math.PI*2,a0=f.dir-f.arc/2,grow=Math.min(1,k*2.6),fade=1-k*k;ctx.globalAlpha=fade;
  if(f.kind==='ice'){const n=Math.max(6,Math.min(18,Math.round(f.r*f.arc/60)));ctx.shadowColor='#3fa8ff';ctx.shadowBlur=10;for(let j=0;j<n;j++){const q=a0+f.arc*(j+.5)/n,d=f.r*(j%3===0?.5:j%3===1?.72:.9)*grow;crystal(f.x+Math.cos(q)*d,f.y+Math.sin(q)*d,q,(j%2?15:24),7)}
   ctx.strokeStyle='#fff';ctx.lineWidth=5*(1-k)+1;ctx.beginPath();ctx.arc(f.x,f.y,f.r*grow,a0,a0+f.arc,false);ctx.stroke();
   ctx.fillStyle='#e9fbff';for(let j=0;j<6;j++){const q=a0+f.arc*((j*.618)%1),d=f.r*(.4+k*.8);ctx.fillRect(f.x+Math.cos(q)*d,f.y+Math.sin(q)*d+k*k*22,3,3)}}
  else{ctx.shadowColor=VOLT;ctx.shadowBlur=14;ctx.strokeStyle=VOLT;ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.arc(f.x,f.y,f.r*grow,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#eaffff';ctx.lineWidth=2.5;const sd=Math.floor(now/60);for(let j=0;j<7;j++){const q=j*.9+sd*.3;zigzag(f.x,f.y,f.x+Math.cos(q)*f.r*grow,f.y+Math.sin(q)*f.r*grow,9,sd+j)}
   if(k<.35){ctx.lineWidth=5;zigzag(f.x+18,-10,f.x,f.y,16,sd)}}
  ctx.restore()}}
// hiệu ứng nổ khi chiêu boss đáp xuống
const resolveBase45=resolveMove;resolveMove=(e,ts)=>{const c=e.cast,id=e.typeId;if(!c||(id!=='boss4'&&id!=='boss5'))return resolveBase45(e,ts);const m=c.m,ex=e.x,ey=e.y;resolveBase45(e,ts);
 const k=id==='boss4'?'ice':'volt';
 if(m.k==='cone')addBossFx(k,ex,ey,m.len,c.a,m.deg*Math.PI/180);
 else if(m.k==='nova')addBossFx(k,ex,ey,m.r);
 else if(m.k==='strike')c.pts.forEach(([x,y],i)=>addBossFx(k,x,y,i?m.r*.65:m.r));
 else if(m.k==='blast')c.pts.forEach(([x,y])=>addBossFx(k,x,y,m.r));
 else if(m.k==='dive')addBossFx(k,e.x,e.y,m.r*1.15);
 else if(m.k==='dash'||m.k==='wave'||m.k==='slashring')addBossFx(k,ex,ey,60)};
// v47: trong trận chỉ ghi save tối đa 4s một lần (ghi liên tục gây khựng)
const saveNow=save;let saveTimer=null;
function flushSave(){if(!saveTimer)return;clearTimeout(saveTimer);saveTimer=null;saveNow()}
save=()=>{if(S.activePage!=='game'){clearTimeout(saveTimer);saveTimer=null;return saveNow()}if(!saveTimer)saveTimer=setTimeout(flushSave,4000)};
window.addEventListener('pagehide',flushSave);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushSave()});
// v48: HUD hồi chiêu trang bị (4 ô nhỏ ở góc màn chơi)
function gearHudText(id,now){const left=t=>t>now?Math.ceil((t-now)/1000)+'s':'';
 const cd=left({hv:gState.valkCd,bv:gState.bloodCd,bi:gState.iceCd,gv:gState.oldCd,gt:gState.wardCd,b7:gState.thornCd}[id]);if(cd)return [cd,'cd'];
 const buff=left({hd:gState.rageUntil,gs:gState.stoneUntil,h7:gState.witchUntil}[id]);if(buff)return [buff,'buff'];
 if(id==='g7')return [(gState.zap||0)%5+'/5','ready'];return ['✓','ready']}
function updateGearHud(){const box=canvas?.parentElement;if(!box)return;let h=box.querySelector('#gearhud');if(!h){h=document.createElement('div');h.id='gearhud';h.innerHTML=Object.keys(GEAR_SLOTS).map(k=>`<span data-slot="${k}"><i></i><b></b></span>`).join('');box.appendChild(h)}
 const now=performance.now();for(const el of h.children){const k=el.dataset.slot,id=S.worn?.[k],item=id&&gearById(id),[txt,cls]=item?gearHudText(id,now):['–','empty'],icon=item?item[4]:GEAR_SLOTS[k][1],key=icon+txt+cls;if(el.dataset.v===key)continue;el.dataset.v=key;el.className=cls;el.firstChild.textContent=icon;el.lastChild.textContent=txt}}
const combatHudBase=updateCombatHud;updateCombatHud=ts=>{combatHudBase(ts);updateGearHud()};
// v49: map rộng, camera theo nhân vật
function camPos(){const p=S.player;return {x:Math.round(Math.max(0,Math.min(WW-900,p.x-450))),y:Math.round(Math.max(-40,Math.min(WH-520+80,p.y-260)))}}
function screenDraw(fn){ctx.save();ctx.setTransform(1,0,0,1,0,0);fn();ctx.restore()}
// mũi tên chỉ quái ngoài màn hình
function drawOffscreen(cam){screenDraw(()=>{ctx.globalAlpha=.9;for(const e of enemies){const x=e.x-cam.x,y=e.y-cam.y;if(x>-10&&x<910&&y>-10&&y<530)continue;const q=Math.atan2(y-260,x-450),px=Math.max(16,Math.min(884,x)),py=Math.max(16,Math.min(504,y)),s=e.boss?20:10;ctx.save();ctx.translate(px,py);ctx.rotate(q);ctx.fillStyle=e.boss?'#ffd36a':'#ff667f';ctx.beginPath();ctx.moveTo(s*.7,0);ctx.lineTo(-s*.6,-s*.6);ctx.lineTo(-s*.6,s*.6);ctx.closePath();ctx.fill();ctx.restore()}})}
// v51: mốc thời gian trong trận (bất tử, buff...) không được sống qua lần mở app sau
function clearTimers(){const p=S.player;for(const k of Object.keys(p))if(/(Until|At|Next|Last)$/.test(k))delete p[k];delete p.eBurn;delete p.ePoison;p.shield=0}
clearTimers();
const startCombatTimers=startCombat;startCombat=(...a)=>{clearTimers();return startCombatTimers(...a)};
// v54: tự xoá khi roll + auto roll
const DEL_RARITY=['Common','Rare','Epic','Legendary','Mythic'];
function autoDrop(name,rarity){return !!S.autoDel?.[rarity]&&!/YOSI|HOYOMI|Hoyomi|Divine Frost|Crimson Eclipse|SQOLI|LY SONG|SUHENG|GEING|YOGOME|Gậy Rồng/.test(name)}
function dropLastCard(n){const i=S.cards.lastIndexOf(n);if(i<0)return;S.cards.splice(i,1);S.cstars?.[n]?.splice(ownedCardCount(n),1)}
function setAutoDel(r,on){S.autoDel=S.autoDel||{};S.autoDel[r]=on;save()}
function autoDelPanel(){return `<div class="panel"><h3>🗑️ Tự xoá khi roll ra</h3><div class="row">${DEL_RARITY.map(r=>`<label class="delchip"><input type="checkbox" ${S.autoDel?.[r]?'checked':''} onchange="setAutoDel('${r}',this.checked)"> ${r}</label>`).join('')}</div><p class="small muted">Card ra có ⭐ và đồ event được giữ lại.</p></div>`}
let autoJob=null;
function closeAutoRoll(){if(autoJob){clearTimeout(autoJob.timer);autoJob=null}$('#autoroll')?.remove()}
function openAutoRoll(banner){closeAutoRoll();const d=document.createElement('div');d.id='autoroll';d.innerHTML=`<div class="autobox"><h3>🔁 Auto Roll</h3><p class="small muted">Trả bằng ${banner==='tet'?'vé / NewYear Token':banner==='tet2'?'NewYear Token':banner?'Snowflake':$('#rollcost')?.value}. Chọn số lần roll</p><div class="autogrid">${[50,100,500,1000,5000].map(n=>`<button class="primary" onclick="runAutoRoll(${n},'${banner||''}')">×${n}</button>`).join('')}<button class="primary" onclick="runAutoRoll(Infinity,'${banner||''}')">Tới hết tiền</button></div><div id="autostat"></div><button id="autoclose" onclick="closeAutoRoll()">Đóng</button></div>`;document.body.appendChild(d)}
function runAutoRoll(total,banner){if(autoJob)return;const page=S.activePage,coin=$('#rollcost')?.value,job=autoJob={done:0,gone:0,kept:{},timer:0};
 const left=()=>{if(banner==='tet2')return Math.floor((S.res['NewYear Token']||0)/500);if(banner==='tet')return (S.res['Tết Roll Ticket']||0)+Math.floor((S.res['NewYear Token']||0)/250);if(banner){const price={yosi:150,hoyomi:250,weapon:100}[banner],t=banner==='weapon'?0:S.res['Event Roll Ticket']||0;return Math.floor((S.res['Snowflake']||0)/price)||(t>0?t:0)}const c=coin||costs[rollCurrent][0][0];return Math.floor((S.res[c]||0)/costs[rollCurrent].find(x=>x[0]===c)[1])};
 const show=end=>{const box=$('#autostat');if(!box)return;box.innerHTML=`<p><b>${end?'Xong':'Đang roll'}: ${job.done}${total===Infinity?'':'/'+total} lần</b></p>${Object.entries(job.kept).map(([k,n])=>`<div class="row between stat"><span>${k}</span><b>×${n}</b></div>`).join('')}<p class="small muted">🗑️ Đã xoá ${job.gone}</p>`};
 document.querySelectorAll('#autoroll .autogrid button').forEach(b=>b.disabled=true);$('#autoclose').textContent='Dừng & đóng';
 const step=()=>{if(autoJob!==job)return;const n=Math.min(10,total-job.done,left());if(n<=0||S.activePage!==page){show(true);autoJob=null;document.querySelectorAll('#autoroll .autogrid button').forEach(b=>b.disabled=false);$('#autoclose').textContent='Đóng';if(!job.done)$('#autostat').innerHTML='<p>Không đủ tiền để roll.</p>';if(page==='roll'&&S.activePage==='roll'){rollTab(rollCurrent);if(coin)$('#rollcost').value=coin}return}
  const res=banner==='tet2'?tetRoll2(n):banner==='tet'?tetRoll(n):banner?christmasRoll(banner,n):doRoll(n);const list=banner?res:res?.out;if(!list){show(true);autoJob=null;return}
  job.done+=n;if(!banner)job.gone+=res.gone;for(const x of list){if(x.gone){job.gone++;continue}const k=banner?(x.type==='resource'?'Tài nguyên':x.name):/Common|Rare|Epic/.test(x.rarity)?x.rarity:x.name+' ('+x.rarity+')';job.kept[k]=(job.kept[k]||0)+1}
  show(false);job.timer=setTimeout(step,120)};step()}
// ===== SỰ KIỆN TẾT (v55) =====
const SQ='SQOLI XIEN (PET)',LS='LY SONG (PET)',STAFF='Gậy Rồng Hỏa',NY='NewYear Token',TT='Tết Roll Ticket',TET_PRICE=250;
S.res[NY]=S.res[NY]||0;S.res[TT]=S.res[TT]||0;

// ---- icon rồng cam ----
let dragonImg=null;
function dragonSprite(){if(dragonImg)return dragonImg;const c=document.createElement('canvas');c.width=c.height=96;const g=c.getContext('2d');g.font='76px "Noto Color Emoji","Apple Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('🐉',48,52);
 try{const d=g.getImageData(0,0,96,96),a=d.data;for(let i=0;i<a.length;i+=4){const r=a[i],gr=a[i+1],b=a[i+2];if(gr>=r&&gr>=b&&gr-Math.min(r,b)>30){const l=Math.max(0,(gr-40)/215);a[i]=170+120*l;a[i+1]=40+190*l;a[i+2]=b*.25}}g.putImageData(d,0,0)}catch(e){}
 return dragonImg=c}
function glow(x,y,r,rgb,a){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
function drawPetIcon(name,c,ts){
 if(name===SQ){glow(0,0,26,'255,170,40',.75);ctx.strokeStyle='#ffd36a';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,2,19,7,Math.sin(ts/500)*.5,ts/260,ts/260+4.4);ctx.stroke();ctx.drawImage(dragonSprite(),-17,-17,34,34);ctx.fillStyle='#fff3b0';for(let i=0;i<4;i++){const q=ts/420+i*1.57,d=17+Math.sin(ts/200+i)*3;ctx.fillRect(Math.cos(q)*d-1,Math.sin(q)*d-1,2.5,2.5)}return}
 if(name===LS){glow(0,0,24,'80,150,255',.7);ctx.fillText(c[2],0,0);ctx.fillStyle='#ffe27a';for(let i=0;i<3;i++){const q=-ts/380+i*2.09;ctx.fillRect(Math.cos(q)*16-1,Math.sin(q)*16-1,2.5,2.5)}return}
 ctx.fillText(c[2],0,0)}

// ---- hiệu ứng Tết ----
function tfx(o){ev.tet=ev.tet||[];ev.tet.push({t0:performance.now(),life:1,...o});if(ev.tet.length>30)ev.tet.shift()}
function firework(x,y,r){for(const [dx,dy,col] of [[0,0,'#ffd36a'],[-r*.55,-r*.35,'#ff5a4d'],[r*.5,-r*.2,'#ffb02e']])tfx({k:'fw',x:x+dx,y:y+dy,r:r*.45,color:col,life:.8})}
function drawTet(ts){if(!ctx)return;const now=performance.now();ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 for(const e of enemies)if(e.goldUntil>now){ctx.strokeStyle='#ffcc33';ctx.lineWidth=3;ctx.setLineDash([6,4]);for(const a of [.5,-.5]){ctx.beginPath();ctx.ellipse(e.x,e.y,(e.r||14)+8,7,a,0,Math.PI*2);ctx.stroke()}ctx.setLineDash([])}
 ev.tet=(ev.tet||[]).filter(f=>now-f.t0<f.life*1000);
 for(const f of ev.tet){const k=(now-f.t0)/(f.life*1000);ctx.globalAlpha=1-k*k;
  if(f.k==='fw'){ctx.strokeStyle=f.color;ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<12;i++){const q=i*Math.PI/6,a=f.r*(.2+k),b=a+f.r*.28*(1-k);ctx.moveTo(f.x+Math.cos(q)*a,f.y+Math.sin(q)*a+k*k*14);ctx.lineTo(f.x+Math.cos(q)*b,f.y+Math.sin(q)*b+k*k*14)}ctx.stroke()}
  else if(f.k==='dive'){ctx.globalAlpha=1;const p=Math.min(1,k),y=f.y-280*(1-p*p);glow(f.x,y,70,'255,170,40',.8);ctx.strokeStyle='#ffd36a';ctx.lineWidth=8*(1-p)+2;ctx.beginPath();ctx.moveTo(f.x,y-30);ctx.quadraticCurveTo(f.x+40,y-80,f.x-10,y-140);ctx.stroke();ctx.save();ctx.translate(f.x,y);ctx.rotate(-.7);ctx.drawImage(dragonSprite(),-55,-55,110,110);ctx.restore()}
  else if(f.k==='lion'){ctx.font='40px sans-serif';ctx.fillText('🦁',f.x+Math.sin(k*20)*8,f.y-Math.abs(Math.sin(k*14))*18)}
  else if(f.k==='floor'){ctx.globalAlpha=.55*(k>.85?(1-k)/.15:1);const s=f.side;ctx.fillStyle='#ff7a1a44';ctx.fillRect(f.x-s/2,f.y-s/2,s,s);ctx.globalAlpha=.85;ctx.font='18px sans-serif';for(let i=0;i<9;i++)ctx.fillText('🔥',f.x-s/3+(i%3)*s/3,f.y-s/3+Math.floor(i/3)*s/3+Math.sin(now/120+i)*4)}
  else if(f.k==='seal'){ctx.globalAlpha=.9;const s=f.side/2;ctx.strokeStyle='#ffcc33';ctx.lineWidth=3;ctx.strokeRect(f.x-s,f.y-s,s*2,s*2);ctx.beginPath();ctx.arc(f.x,f.y,s*.65,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#ff4a2e';ctx.font=`bold ${Math.round(s)}px serif`;ctx.fillText('福',f.x,f.y)}
  else if(f.k==='lamp'){const s=f.side/2;ctx.globalAlpha=.8;glow(f.x,f.y,s*1.5,'90,160,255',.45);ctx.strokeStyle='#ffe27a';ctx.lineWidth=2;ctx.strokeRect(f.x-s,f.y-s,s*2,s*2);ctx.font='22px sans-serif';ctx.fillText('🏮',f.x,f.y-14+Math.sin(now/250)*4)}
 }
 ctx.restore()}

// ---- pet ----
const chainPick=(x,y)=>[...enemies].sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));
SKILLS[SQ]=c=>{const t=c.target||chainPick(c.p.x,c.p.y)[0],x=t?t.x:c.x,y=t?t.y:c.y,sk=c.sk,mel=c.mel;tfx({k:'dive',x,y,life:.6});
 later(.6,()=>{const list=box(x,y,20);fx2('sunburst',x,y,10*M,'#ffb02e',.9);firework(x,y,150);tfx({k:'lion',x,y,life:1.4});
  for(const e of list){petHit(e,sk*4,'#ffb02e');stun(e,1)}
  if(performance.now()>=(ev.goldAt||0)&&list.length){ev.goldAt=sec(50);for(const e of list){slow(e,2,.5);e.goldUntil=sec(2)}floatText(x,y-50,'⛓️ XÍCH VÀNG','#ffd36a')}
  tfx({k:'floor',x,y,side:10*M,life:5});zone(5,1,()=>{for(const e of box(x,y,10))dotDamage(e,mel*.3,'#ff8b45')})})};
SKILLS[LS]=c=>{const mel=c.mel*skillMult(),list=chainPick(c.p.x,c.p.y);if(!list.length)return;const two=[list[0],list[1]||list[0]];
 two.forEach((t,i)=>{const x=t.x,y=t.y,sx=c.p.x+(i?30:-30),col=i?'#ffe27a':'#5aa8ff';beam(sx,c.p.y-24,x,y,col,.4);fx2('sunburst',x,y,2.5*M,col,.6);firework(x,y,60);
  for(const e of box(x,y,5)){petHit(e,mel*1.75,col);stun(e,.5)}
  tfx({k:'lamp',x,y,side:3*M,life:3});zone(3,.25,()=>{for(const e of box(x,y,3)){slow(e,.35,.3);e.lanternUntil=sec(.35)}})})};
function tetPets(ts){const p=S.player;
 if(has(SQ)&&ts-(ev.seal||0)>=4500){const t=closestEnemy(260);if(t){ev.seal=ts;const x=t.x,y=t.y,mel=meleeAtk(SQ);tfx({k:'seal',x,y,side:3*M,life:3});
   zone(3,1,()=>{fx2('sunburst',x,y,1.8*M,['#ff4a2e','#ff9a1f','#ffd36a'][Math.floor(Math.random()*3)],.45);firework(x,y,40);for(const e of box(x,y,3))petHit(e,mel*.8,'#ffb02e')})}}
 if(has(LS)&&ts-(ev.lamp||0)>=3000){const list=chainPick(p.x,p.y).filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<=320).slice(0,6);if(list.length){ev.lamp=ts;const mel=meleeAtk(LS);
   for(let i=0;i<6;i++){const t=list[i%list.length],col=i%2?'#ffe27a':'#5aa8ff';
    shoot({x:p.x+(i%2?30:-30),y:p.y-22-(i>>1)*7,target:t,color:col,r:i===5?11:6,speed:480+i*45,
     onHit:i===5?null:e=>petHit(e,mel*.35,col),
     end:i===5?(x,y)=>{fx2('sunburst',x,y,1.8*M,'#ffe27a',.5);firework(x,y,45);for(const e of box(x,y,3)){petHit(e,mel*.5,'#ffe27a');slow(e,1,.3)}}:null})}}}}
const eventBase=eventPassives;eventPassives=function(ts,dt){eventBase(ts,dt);if(!gameOver)tetPets(ts)};
const companionBase=drawCompanion;drawCompanion=function(ts){companionBase(ts);drawTet(ts)};
const tickBase=tickDots;tickDots=function(){dotting=true;try{tickBase()}finally{dotting=false}};

// ---- banner ----
function tetRoll(count=1){count=Math.max(1,Math.min(100,count));const tk=Math.min(count,S.res[TT]||0),cost=(count-tk)*TET_PRICE;
 if((S.res[NY]||0)<cost)return toast(`Không đủ NewYear Token (cần ${fmt(cost)})`);S.res[TT]-=tk;S.res[NY]-=cost;
 const pick=a=>a[Math.floor(Math.random()*a.length)],results=[];
 for(let i=0;i<count;i++){const r=Math.random()*100;let name='',type='resource',rarity='Event',star=0,n=0;
  if(r<79){if(Math.random()<.6){const w=pick([...shopWeaponPool('Rare'),...shopWeaponPool('Epic')]);name=w[0];rarity=w[1];type='weapon';S.weapons.push(name)}else{[name,n]=pick([['Silver Coin',5000],['Red Fragment',20],['Blue Fragment',20]])}}
  else if(r<94){[name,n]=pick([['Gold Coin',3000],['Platinum Coin',500],['Yellow Fragment',10],['Purple Fragment',10],['Green Crystal',3],['Trait Stone: Green Jade',1],['Trait Stone: Fire Jade',2]])}
  else if(r<99){name=STAFF;type='weapon';rarity='Legendary';S.weapons.push(name)}
  else{name=r<99.85?LS:SQ;type='card';rarity=r<99.85?'Divine':'Secret';star=pullCard(name)}
  if(n)S.res[name]=(S.res[name]||0)+n;
  let gone=false;if(type==='weapon'&&autoDrop(name,rarity)){S.weapons.splice(S.weapons.lastIndexOf(name),1);gone=true}
  results.push({name:n?`${name} +${fmt(n)}`:name,key:name,type,rarity,star,gone});S.history.unshift({name,rarity,type:'Tết'})}
 S.history=S.history.slice(0,100);save();tetStatus();const root=$('#tetresult');
 if(root)root.innerHTML=`<div class="rollresult"><div class="rarity">KẾT QUẢ ×${count}</div>${results.map(x=>`<p><b>${x.name}</b> ${x.star?starTag(x.star):''} <span class="muted small">${x.rarity}${x.gone?' • 🗑️ đã xoá':''}</span></p>`).join('')}</div>`;
 return results}
function tetStatus(){const e=$('#tetmoney');if(e)e.innerHTML=`🧧 <b>${fmt(S.res[NY]||0)}</b> token • 🎟️ <b>${fmt(S.res[TT]||0)}</b> vé`}
function tetPage(){return `<h2>🧧 Banner Tết</h2><div class="panel tet-banner"><div class="tet-art"><img alt="Sqoli Xien" src="${dragonSprite().toDataURL()}"><span>🏮</span></div><p id="tetmoney">🧧 <b>${fmt(S.res[NY]||0)}</b> token • 🎟️ <b>${fmt(S.res[TT]||0)}</b> vé</p><p class="small muted">${TET_PRICE} token / roll (có vé thì dùng vé trước). Token rơi khi đánh quái, boss, thắng Trial/Raid.</p><div class="row wrap">${[1,10,100].map(n=>`<button class="primary" onclick="tetRoll(${n})">Roll ×${n}</button>`).join('')}<button onclick="openAutoRoll('tet')">🔁 Auto Roll</button></div></div>
<div class="panel"><h3>🎁 Đổi card lấy vé Tết</h3><p class="small muted">Gom đủ 100 bản của cùng một con.</p><div class="row wrap"><button onclick="openTetSwap('Epic')">💜 Epic: 100 con = 10 roll</button><button onclick="openTetSwap('Legendary')">🌟 Legendary: 100 con = 30 roll</button></div></div>
<div class="panel"><h3>Tỉ lệ</h3>${[['Đồ linh tinh, weapon Rare/Epic','79%'],['Nguyên liệu, coin, thạch trait','15%'],['🔥 Gậy Rồng Hỏa (Legendary)','5%'],['🏮 Ly Song (Divine)','0,85%'],['🐉 Sqoli Xien (Secret)','0,15%']].map(([a,b])=>`<div class="stat row between"><span>${a}</span><b>${b}</b></div>`).join('')}</div>${autoDelPanel()}<div id="tetresult"></div>`}
const renderBase=render;render=function(){renderBase();if(S.activePage==='tet'){$('#screen').innerHTML=tetPage();$('#subtitle').textContent='TẾT • FANTASY REALM'}};

// ---- đổi card ----
const RATE={Epic:10,Legendary:30};let swap=null;
function swapCopies(n){let k=-1;const out=[];for(const x of S.cards){if(x!==n)continue;k++;if(cardStar(n,k)===0&&!copyEquipped(n,k))out.push(k)}return S.locks['c:'+n]?[]:out}
function openTetSwap(rarity){closeAutoRoll();closeTetSwap();swap={rarity,pick:{}};const d=document.createElement('div');d.id='tetswap';document.body.appendChild(d);drawTetSwap()}
function closeTetSwap(){$('#tetswap')?.remove()}
function drawTetSwap(){const d=$('#tetswap');if(!d)return;const rows=DB.cards.map((c,i)=>({c,i,have:c[1]===swap.rarity?swapCopies(c[0]).length:0})).filter(r=>r.have).sort((a,b)=>b.have-a.have);
 d.innerHTML=`<div class="autobox"><h3>${swap.rarity}: 100 con = ${RATE[swap.rarity]} roll</h3><p class="small muted">Chỉ tính bản 0⭐, không đang mặc, không khoá.</p>${rows.map(({c,i,have})=>{const max=Math.floor(have/100),v=Math.min(swap.pick[i]||0,max);return `<div class="stat"><div class="row between"><span>${c[2]} ${c[0]}</span><b>${fmt(have)}${max?'':'/100'}</b></div>${max?`<input type="range" min="0" max="${max}" value="${v}" oninput="swapSet(${i},this.value)"><div class="small" id="sw${i}">Đổi ${v*100} con</div>`:''}</div>`}).join('')||'<p>Chưa có card nào loại này.</p>'}<p id="swaptotal"></p><div class="row"><button onclick="swapAll()">Chọn hết</button><button class="primary" id="swapgo" onclick="doTetSwap()">Đổi</button><button onclick="closeTetSwap()">Đóng</button></div></div>`;swapTotal()}
function swapRolls(){return Object.values(swap.pick).reduce((a,b)=>a+b,0)*RATE[swap.rarity]}
function swapTotal(){const e=$('#swaptotal');if(e)e.innerHTML=`Nhận: <b>${swapRolls()} vé roll</b>`;const b=$('#swapgo');if(b)b.disabled=!swapRolls()}
function swapSet(i,v){swap.pick[i]=Number(v);const e=$('#sw'+i);if(e)e.textContent=`Đổi ${v*100} con`;swapTotal()}
function swapAll(){DB.cards.forEach((c,i)=>{if(c[1]===swap.rarity){const m=Math.floor(swapCopies(c[0]).length/100);if(m)swap.pick[i]=m}});drawTetSwap()}
function removeCopies(n,idx){const at=[];S.cards.forEach((x,i)=>{if(x===n)at.push(i)});for(const k of [...idx].sort((a,b)=>b-a)){S.cards.splice(at[k],1);S.cstars[n]?.splice(k,1);S.buffs?.[n]?.splice(k,1);(S.equippedCards||[]).forEach((x,i)=>{if(x===n&&S.equippedCopy[i]>k)S.equippedCopy[i]--})}}
function doTetSwap(){const rolls=swapRolls();if(!rolls||!confirm(`Đổi card lấy ${rolls} vé roll Tết?`))return;syncBuffs();
 for(const [i,m] of Object.entries(swap.pick)){const n=DB.cards[i][0],idx=swapCopies(n);if(m>0&&idx.length>=m*100){removeCopies(n,idx.slice(-m*100));S.res[TT]+=m*RATE[swap.rarity]}}
 swap.pick={};save();tetStatus();drawTetSwap();toast('Nhận '+rolls+' vé roll Tết')}
if(SANDBOX&&!S.flags.tetSandbox&&S.flags.sandboxReady){S.flags.tetSandbox=true;S.res[NY]=999999;S.cards.push(SQ,LS);S.weapons.push(STAFF);save()}
// ===== HIỆU ỨNG YOSI BĂNG / HOYOMI ĐIỆN ĐỎ (v56) =====
function pfx(o){ev.pfx=ev.pfx||[];ev.pfx.push({t0:performance.now(),life:.6,seed:Math.random()*99,...o});if(ev.pfx.length>40)ev.pfx.shift()}
const rnd=(i,s)=>{const v=Math.sin(i*91.7+s*13.3)*43758.5;return v-Math.floor(v)};
function crystal(x,y,h,col,rot=0){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(h*.32,0);ctx.lineTo(0,h*.45);ctx.lineTo(-h*.32,0);ctx.closePath();ctx.fill();ctx.strokeStyle='#ffffffcc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,-h);ctx.lineTo(0,h*.45);ctx.stroke();ctx.restore()}
function mist(x,y,r,a,dark){glow(x,y,r,dark?'70,120,220':'205,238,255',a)}
function bolt(x,y,tx,ty,w,col){const dx=tx-x,dy=ty-y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,pts=[[x,y]];for(let i=1;i<6;i++){const k=i/6,j=(Math.random()-.5)*22;pts.push([x+dx*k+nx*j,y+dy*k+ny*j])}pts.push([tx,ty]);
 for(const [lw,c] of [[w*2.6,col+'55'],[w,col],[w*.35,'#ffffff']]){ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();pts.forEach(([a,b],i)=>ctx[i?'lineTo':'moveTo'](a,b));ctx.stroke()}}
const LED=['#ff2e3e','#2eff7a'];
function led(x,y,i,now,r=3){const on=(Math.floor(now/220)+i)%2,col=LED[i%2];ctx.globalAlpha*=on?1:.4;glow(x,y,r*3,i%2?'46,255,122':'255,46,62',.7);ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.globalAlpha/=on?1:.4}
function drawPfx(ts){if(!ctx)return;const now=performance.now(),p=S.player;ctx.save();
 if(has('YOSI (PET)')){const w=ev.woke;
  if(w){for(let i=0;i<12;i++){const a=i*.524+now/1900,k=(now/1600+rnd(i,2))%1,d=22+k*62;ctx.globalAlpha=1-k;mist(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d*.6+8,18+k*16,.5,i%3===0)}ctx.globalAlpha=1;
   for(let i=0;i<6;i++){const a=now/700+i*1.047;crystal(p.x+Math.cos(a)*34,p.y+Math.sin(a)*20-6,11,i%2?'#1f4fbf':'#bfefff',Math.cos(a)*.3)}}
  else for(let i=0;i<4;i++){const k=(now/1800+i/4)%1;ctx.globalAlpha=(1-k)*.8;mist(p.x-24+i*16,p.y+14-k*18,13+k*9,.4)}ctx.globalAlpha=1}
 if(has('HOYOMI (PET)')){ctx.strokeStyle='#1d5c3acc';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(p.x,p.y+4,32,17,0,0,Math.PI*2);ctx.stroke();for(let i=0;i<10;i++){const a=i*.628+now/1500;led(p.x+Math.cos(a)*32,p.y+4+Math.sin(a)*17,i,now,2.2)}
  if(Math.floor(now/130)%3===0)bolt(p.x+(Math.random()-.5)*20,p.y-28,p.x+(Math.random()-.5)*40,p.y+8,1.6,'#ff2e3e')}
 let zap=0;for(const e of enemies){const jade=e.jadeUntil>now;if(e.air||!(e.electricUntil>now||jade)||zap++>=10)continue;const r=(e.r||14)+7,a=Math.random()*6.28;bolt(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r,e.x-Math.cos(a+.9)*r,e.y-Math.sin(a+.9)*r,1.8,jade?'#3dff8f':'#ff2e3e')}
 ev.pfx=(ev.pfx||[]).filter(f=>now-f.t0<f.life*1000);
 for(const f of ev.pfx){const k=(now-f.t0)/(f.life*1000);ctx.globalAlpha=Math.max(0,1-k*k);
  if(f.k==='ice'){mist(f.x,f.y,(f.woke?48:28)*(.6+k),f.woke?.55:.4);if(f.woke){mist(f.x-14,f.y+6,30+k*30,.4,true);mist(f.x+16,f.y-4,26+k*30,.45)}
   const n=f.woke?9:6;for(let i=0;i<n;i++){const a=i*6.28/n+f.seed,d=8+k*(f.woke?34:22);crystal(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,(f.woke?17:11)*(1-k*.4),f.woke&&i%2?'#1f4fbf':'#bfefff',a+Math.PI/2)}}
  else if(f.k==='eswing'){const a=f.dir-1.5+Math.min(1,k*2.2)*1.7;crescent(f.x,f.y,a,f.r,30,'#ff2e3ecc');crescent(f.x,f.y,a,f.r-5,11,'#ffd9dd');crescent(f.x,f.y,a,f.r+9,6,'#2eff7a99');
   let px=null,py;for(let i=0;i<=5;i++){const q=a-1.2+i*.48,d=f.r+(Math.random()-.5)*22,x=f.x+Math.cos(q)*d,y=f.y+Math.sin(q)*d;if(px!==null)bolt(px,py,x,y,2,'#ff2e3e');px=x;py=y;if(i%2)bolt(x,y,x+Math.cos(q)*26,y+Math.sin(q)*26,1.5,'#ff2e3e');led(x,y,i,now,2.2)}}
  else if(f.k==='iswing'){crescent(f.x,f.y,f.dir-.6+k*1.2,f.r,22,f.woke?'#3f78e0cc':'#a9e6ffcc');crescent(f.x,f.y,f.dir-.6+k*1.2,f.r-4,8,'#ffffff')}
  else if(f.k==='blade'){const t=Math.min(1,k),x=f.x+(f.tx-f.x)*t,y=f.y+(f.ty-f.y)*t,r=f.woke?34:27;ctx.globalAlpha=1;for(let i=3;i>=0;i--){ctx.globalAlpha=1-i*.23;const bx=x-Math.cos(f.dir)*i*14,by=y-Math.sin(f.dir)*i*14;crescent(bx-Math.cos(f.dir)*r,by-Math.sin(f.dir)*r,f.dir,r,16,f.woke&&i%2?'#1f4fbf':'#a9e6ff')}ctx.globalAlpha=1;crescent(x-Math.cos(f.dir)*r,y-Math.sin(f.dir)*r,f.dir,r-2,6,'#ffffff')}
  else if(f.k==='boom'){const h=M;mist(f.x,f.y,h*(1.2+k),.6,false);if(f.woke)mist(f.x+10,f.y+4,h*(1+k),.45,true);ctx.strokeStyle='#d9f4ff';ctx.lineWidth=3*(1-k)+1;ctx.beginPath();ctx.arc(f.x,f.y,h*(.4+k*.7),0,Math.PI*2);ctx.stroke();for(let i=0;i<7;i++){const a=i*.9+f.seed,d=6+k*h;crystal(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,13*(1-k*.5),f.woke&&i%2?'#1f4fbf':'#bfefff',a+Math.PI/2)}}
  else if(f.k==='shell'){ctx.strokeStyle='#ffe08a';ctx.lineWidth=5*(1-k)+1;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(.3+k*.75),0,Math.PI*2);ctx.stroke();glow(f.x,f.y,f.r*(.8+k*.4),'255,140,40',.55);for(let i=0;i<6;i++){const a=i*1.05+f.seed;mist(f.x+Math.cos(a)*f.r*k,f.y+Math.sin(a)*f.r*k,10+f.r*.18,.25,false)}}
  else if(f.k==='claw'){const a=f.dir-.6+Math.min(1,k*2)*.6;for(let i=0;i<3;i++)crescent(f.x,f.y,a,f.r-i*9,5,'#ffd36a');for(let i=0;i<3;i++){const q=a-.9+i*.9;bolt(f.x+Math.cos(q)*14,f.y+Math.sin(q)*14,f.x+Math.cos(q+.25)*f.r,f.y+Math.sin(q+.25)*f.r,1.6,'#3fb4ff')}}
  else if(f.k==='spear'){ctx.globalAlpha=1;const t=Math.min(1,k),y=f.y-320*(1-t*t);glow(f.x,y,55,'80,255,160',.6);ctx.strokeStyle='#ffd36a';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(f.x,y-130);ctx.lineTo(f.x,y-30);ctx.stroke();ctx.fillStyle='#2fd98a';ctx.strokeStyle='#eafff3';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(f.x,y+14);ctx.quadraticCurveTo(f.x+22,y-18,f.x+3,y-40);ctx.lineTo(f.x-11,y-22);ctx.closePath();ctx.fill();ctx.stroke();bolt(f.x,y-150,f.x+(Math.random()-.5)*30,y,2,'#3dff8f')}
  else if(f.k==='jade'){const t=Math.min(1,k*5);ctx.strokeStyle='#4dff9a';ctx.lineWidth=4;ctx.beginPath();ctx.arc(f.x,f.y,f.r*(.25+.75*t),0,Math.PI*2);ctx.stroke();glow(f.x,f.y,f.r,'50,255,140',.3*(1-k));if(k<.6)for(let i=0;i<6;i++){const a=i*1.047+f.seed;bolt(f.x,f.y,f.x+Math.cos(a)*f.r*t,f.y+Math.sin(a)*f.r*t,2.5,'#3dff8f')}ctx.globalAlpha=Math.min(1,(1-k)*2);jadeDragon(f.x,f.y,f.r*.72,f.r*.5,now/260,now)}
  else if(f.k==='grid'){const s=f.side/2;for(let i=0;i<32;i++){const q=(i%8)/8*f.side-s,side=Math.floor(i/8),x=side===0?q:side===1?s:side===2?-q:-s,y=side===0?-s:side===1?q:side===2?s:-q;led(f.x+x,f.y+y,i,now,3.5)}
   for(let i=0;i<5;i++){const x=f.x-s+Math.random()*f.side;bolt(x,f.y-s-60,x+(Math.random()-.5)*50,f.y-s+Math.random()*f.side,3,'#ff2e3e')}}}
 ctx.restore()}
const yosiHitBase=yosiHit;yosiHit=function(list,dmg,color){const woke=ev.woke;for(const e of list.slice(0,woke?6:4))pfx({k:'ice',x:e.x,y:e.y,woke,life:woke?.8:.55});yosiHitBase(list,dmg,color);if(!woke&&ev.woke)for(let i=0;i<6;i++)pfx({k:'ice',x:S.player.x+Math.cos(i)*50,y:S.player.y+Math.sin(i)*35,woke:true,life:1.3})};
const hoyoSkillBase=hoyomiSkill;hoyomiSkill=function(x,y){pfx({k:'grid',x,y,side:15*M,life:1.3});hoyoSkillBase(x,y)};
const eventBase2=eventPassives;eventPassives=function(ts,dt){const slash=ev.slash,wave=ev.wave;eventBase2(ts,dt);if(gameOver)return;const p=S.player,t=closestEnemy(210);if(!t)return;const dir=Math.atan2(t.y-p.y,t.x-p.x);
 if(ev.wave!==wave&&has('YOSI (PET)')){const woke=ev.woke;pfx({k:'iswing',x:p.x,y:p.y,dir,r:woke?70:58,woke,life:.3});pfx({k:'blade',x:p.x,y:p.y,tx:t.x,ty:t.y,dir,woke,life:.22});later(.22,()=>pfx({k:'boom',x:t.x,y:t.y,woke,life:.5}))}};
function crescent(x,y,dir,r,w,col){ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,dir-1.25,dir+1.25);ctx.arc(x-Math.cos(dir)*w,y-Math.sin(dir)*w,r,dir+1.05,dir-1.05,true);ctx.closePath();ctx.fill()}
const companionBase2=drawCompanion;drawCompanion=function(ts){companionBase2(ts);drawPfx(ts)};
// ===== BANNER 2 (v58) =====
const SH='SUHENG LIAO (PET)',GW='GEING WEN (PET)',TET2_PRICE=500;
Object.assign(EVENT_CODES,{'3v3ntUpd4t3':{[L]:10},'Newyearsoon?':{[NY]:2500},'NewWenCh4r4ct3r':{[NY]:1000},'Upd291226':{[Y]:250,[R]:500},'2027S00N':{[NY]:5000},'HappyNewYear1':{[NY]:2500}});

SKILLS[SH]=c=>{const t=c.target||chainPick(c.p.x,c.p.y)[0];if(!t)return;const sk=c.sk;
 const blast=(x,y,side,mult)=>{shBoom(x,y,side*M/2,side>=10?0:1+(shN++%3),side>=10);for(const e of box(x,y,side)){petHit(e,sk*mult,'#ffb347');slow(e,1,.4)}};
 shFx().launch.push({x:c.p.x,y:c.p.y-26,t0:performance.now(),big:true});
 shoot({x:c.p.x,y:c.p.y-26,target:t,r:17,color:'#ffd36a',kind:'suheng',big:true,speed:460,end:(x,y)=>{blast(x,y,17,1.7);[0,1,2].forEach(i=>later(.25+i*.18,()=>blast(x+Math.cos(i*2.1+.5)*6*M,y+Math.sin(i*2.1+.5)*6*M,6.8,.75)))}})};
SKILLS[GW]=c=>{const t=c.target||chainPick(c.p.x,c.p.y)[0],x=t?t.x:c.x,y=t?t.y:c.y,sk=c.sk,mel=c.mel;pfx({k:'spear',x,y,life:.6});
 later(.6,()=>{pfx({k:'jade',x,y,r:8.5*M,life:2.4});for(const e of box(x,y,17)){petHit(e,sk*5,'#6dffb0');stun(e,1.5);dot(e,'wen',{t:2,every:.5,flat:mel*.5,color:'#4dff9a'});e.jadeUntil=sec(2)}})};
function tet2Pets(ts){const p=S.player;
 if(has(SH)&&ts-(ev.gun||0)>=2000){const t=closestEnemy(340);if(t){ev.gun=ts;const mel=meleeAtk(SH);
   for(const n of new Set((S.equippedCards||[]).filter(n=>n&&n!==SH)))if(activeSkillReadyAt[n]>ts)activeSkillReadyAt[n]-=skillCD(n)*50;
   // chùm pháo: 50% 1 viên, 25% 2 viên, 25% 3 viên
   const roll=Math.random(),count=roll<.5?1:roll<.75?2:3,near=enemies.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<=340).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
   let refunded=false;
   const fire=i=>{const tg=near.filter(e=>enemies.includes(e)),e0=tg.length?tg[i%tg.length]:null;if(!e0)return;
    shFx().launch.push({x:p.x,y:p.y-18,t0:performance.now()});
    shoot({x:p.x+(i?(i===1?-16:16):0),y:p.y-18,target:e0,r:9,color:'#ffcf5a',kind:'suheng',side:i?(i===1?-1:1):0,speed:560,end:(x,y)=>{const list=box(x,y,4.05);shBoom(x,y,2.025*M,shN++%4,false);for(const e of list)petHit(e,mel*.75,'#ffb347');
      if(!refunded&&list.length&&activeSkillReadyAt[SH]){refunded=true;activeSkillReadyAt[SH]-=2000;floatText(p.x,p.y-52,'⏱ -2s','#ffd36a')}}})};
   fire(0);for(let i=1;i<count;i++)later(i*.13,()=>fire(i))}}
 if(has(GW)){const w=ev.wen=ev.wen||{n:0,lv:0,at:-1e9};if(ts-w.at>5000){w.n=0;w.lv=0}
  const range=2.5*(1+.1*w.lv),t=closestEnemy(range*M+14);
  if(t&&ts-w.at>=1500/(1+.03*w.lv)){w.at=ts;const d={x:t.x-p.x,y:t.y-p.y},dir=Math.atan2(d.y,d.x);
   for(const e of cone(d,range,140))petHit(e,meleeAtk(GW)*1.45,'#ffd36a');wenSwing(dir,range*M,w);healPlayer(p.maxHp*.01,'Geing Wen');
   const lv=Math.min(6,Math.floor(++w.n/5));if(lv>w.lv){w.lv=lv;floatText(p.x,p.y-52,`🐲 Long ấn ${lv}/6`,'#6dffb0')}}}}
const eventBase3=eventPassives;eventPassives=function(ts,dt){eventBase3(ts,dt);if(!gameOver)tet2Pets(ts)};

function jadeDragon(x,y,rx,ry,a0,now){ctx.lineCap='round';let hx=x,hy=y;for(let i=18;i>=0;i--){const a=a0-i*.14,wv=Math.sin(i*.9+now/110)*7,px=x+Math.cos(a)*(rx+wv),py=y+Math.sin(a)*(ry+wv*.6);if(i<18){ctx.strokeStyle=i%3?'#2fd98a':'#ffd36a';ctx.lineWidth=11-i*.45;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(px,py);ctx.stroke()}hx=px;hy=py}ctx.font='30px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.fillText('🐲',hx,hy)}

// ---- roll banner 2 ----
function tetRoll2(count=1){count=Math.max(1,Math.min(100,count));const cost=count*TET2_PRICE;if((S.res[NY]||0)<cost)return toast(`Không đủ NewYear Token (cần ${fmt(cost)})`);S.res[NY]-=cost;
 const pick=a=>a[Math.floor(Math.random()*a.length)],results=[];
 for(let i=0;i<count;i++){const r=Math.random()*100;let name='',type='resource',rarity='Event',star=0,n=0;
  if(r<98){const epic=r>=80;if(Math.random()<.5){const w=pick(shopWeaponPool(epic?'Epic':'Rare'));name=w[0];rarity=w[1];type='weapon';S.weapons.push(name)}
    else[name,n]=pick(epic?[['Gold Coin',5000],['Platinum Coin',800],['Yellow Fragment',15],['Purple Fragment',15],['Green Crystal',4],['Trait Stone: Green Jade',2],['Trait Stone: Fire Jade',3]]:[['Silver Coin',10000],['Red Fragment',40],['Blue Fragment',40]])}
  else{const secret=r>=99.99;name=secret?GW:SH;rarity=secret?'Secret':'Divine';type='card';star=pullCard(name)}
  if(n)S.res[name]=(S.res[name]||0)+n;
  let gone=false;if(type==='weapon'&&autoDrop(name,rarity)){S.weapons.splice(S.weapons.lastIndexOf(name),1);gone=true}
  results.push({name:n?`${name} +${fmt(n)}`:name,key:name,type,rarity,star,gone});S.history.unshift({name,rarity,type:'Tết 2'})}
 S.history=S.history.slice(0,100);save();tetStatus();const root=$('#tetresult');
 if(root)root.innerHTML=`<div class="rollresult"><div class="rarity">BANNER 2 ×${count}</div>${results.map(x=>`<p><b>${x.name}</b> ${x.star?starTag(x.star):''} <span class="muted small">${x.rarity}${x.gone?' • 🗑️ đã xoá':''}</span></p>`).join('')}</div>`;
 return results}
function tet2Panel(){return `<div class="panel tet-banner"><h3>🐲 Banner 2</h3><div class="tet-art"><span>🐲</span><span>🎆</span></div><p class="small muted">${TET2_PRICE} token / roll. Không dùng vé.</p><div class="row wrap">${[1,10,100].map(n=>`<button class="primary" onclick="tetRoll2(${n})">Roll ×${n}</button>`).join('')}<button onclick="openAutoRoll('tet2')">🔁 Auto Roll</button></div>${[['Đồ Rare linh tinh','80%'],['Đồ Epic, nguyên liệu, tài nguyên','18%'],['🎆 Suheng Liao (Divine)','1,99%'],['🐲 Geing Wen (Secret)','0,01%']].map(([a,b])=>`<div class="stat row between"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`}
const tetPageBase=tetPage;tetPage=function(){return tetPageBase().replace('<h2>🧧 Banner Tết</h2>','<h2>🧧 Sự kiện Tết</h2><div class="panel"><p>🎁 Gợi ý code: <b>HappyNewYear1</b></p><p class="small muted">Còn vài code bí ẩn khác... Nhập ở ⚙️ Cài đặt (cần Lv.10).</p><button onclick="openSettings()">Nhập code</button></div><h3>🐉 Banner 1</h3>').replace('<div class="panel"><h3>🎁 Đổi card',tet2Panel()+'<div class="panel"><h3>🎁 Đổi card')};
if(SANDBOX&&!S.flags.tet2Sandbox&&S.flags.sandboxReady){S.flags.tet2Sandbox=true;S.res[NY]=999999;S.cards.push(SH,GW);save()}
// ===== SKILL GEING WEN 5 NHỊP (v59) =====
const sprites={};
function soft(rgb){if(sprites[rgb])return sprites[rgb];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,`rgba(${rgb},1)`);r.addColorStop(.4,`rgba(${rgb},.45)`);r.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=r;g.fillRect(0,0,64,64);return sprites[rgb]=c}
function puff(x,y,r,rgb,a){if(a<=0||r<=0)return;const o=ctx.globalAlpha;ctx.globalAlpha=Math.min(1,a);ctx.drawImage(soft(rgb),x-r,y-r,r*2,r*2);ctx.globalAlpha=o}
const cl=v=>Math.max(0,Math.min(1,v)),seg=(t,a,b)=>cl((t-a)/(b-a)),out=v=>1-Math.pow(1-v,3);
// rồng vẽ riêng: path(u) trả về điểm trên đường bay, head = vị trí đầu (0..1), len = độ dài thân
const WEN_PAL={glow:'60,255,170',fin:'255,216,106',body:'36,214,150',line:'200,255,232',scale:'225,255,240',spine:'255,236,160',claw:'60,230,165',hglow:'150,255,210',mane:'120,255,200',head:'46,220,155',jaw:'30,180,125'};let DC=WEN_PAL;
function wenDragon(path,head,len,a,size,t){if(a<=0||head<=0)return;const N=34,P=[];for(let i=0;i<=N;i++){const u=Math.max(0,head-len*i/N);const p=path(u),q=path(u+.004);const an=Math.atan2(q[1]-p[1],q[0]-p[0]),w=Math.sin(i*.55-t*13)*6*(i/N+.25);P.push([p[0]-Math.sin(an)*w,p[1]+Math.cos(an)*w,an])}
 const wid=i=>size*(i<5?.78+i*.044:1-Math.pow((i-5)/(N-5),1.4)*.9);
 ctx.save();ctx.lineJoin=ctx.lineCap='round';
 for(let i=N;i>=0;i-=3)puff(P[i][0],P[i][1],wid(i)*2.6,DC.glow,a*.3);
 const side=s=>P.map(([x,y,an],i)=>[x-Math.sin(an)*wid(i)*s,y+Math.cos(an)*wid(i)*s]);
 const L=side(1),R=side(-1);
 // vây lưng
 ctx.fillStyle=`rgba(${DC.fin},${a*.85})`;for(let i=3;i<N-2;i+=3){const [x,y,an]=P[i],w=wid(i),s=Math.cos(an)>=0?-1:1,nx=-Math.sin(an)*s,ny=Math.cos(an)*s;ctx.beginPath();ctx.moveTo(x+nx*w*.8+Math.cos(an)*w*.5,y+ny*w*.8+Math.sin(an)*w*.5);ctx.quadraticCurveTo(x+nx*w*2,y+ny*w*2,x+nx*w*2.1-Math.cos(an)*w*1.6,y+ny*w*2.1-Math.sin(an)*w*1.6);ctx.lineTo(x+nx*w*.8-Math.cos(an)*w*.6,y+ny*w*.8-Math.sin(an)*w*.6);ctx.fill()}
 // thân trong suốt
 ctx.beginPath();L.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));for(let i=N;i>=0;i--)ctx.lineTo(R[i][0],R[i][1]);ctx.closePath();ctx.fillStyle=`rgba(${DC.body},${a*.62})`;ctx.fill();ctx.strokeStyle=`rgba(${DC.line},${a*.95})`;ctx.lineWidth=1.6;ctx.stroke();
 // vảy + sống sáng
 ctx.strokeStyle=`rgba(${DC.scale},${a*.6})`;ctx.lineWidth=1.3;for(let i=2;i<N-3;i+=2){const [x,y,an]=P[i],w=wid(i);ctx.beginPath();ctx.arc(x,y,w*.72,an+2.2,an+4.1);ctx.stroke()}
 ctx.strokeStyle=`rgba(${DC.spine},${a*.8})`;ctx.lineWidth=2.5;ctx.beginPath();P.forEach(([x,y],i)=>i<N-4&&ctx[i?'lineTo':'moveTo'](x,y));ctx.stroke();
 // móng
 for(const i of [8,20]){const [x,y,an]=P[i],w=wid(i);for(const s of [1,-1]){const ex=x-Math.sin(an)*s*w*2-Math.cos(an)*w,ey=y+Math.cos(an)*s*w*2-Math.sin(an)*w;ctx.strokeStyle=`rgba(${DC.claw},${a*.85})`;ctx.lineWidth=w*.42;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-Math.sin(an)*s*w*1.7,y+Math.cos(an)*s*w*1.7,ex,ey);ctx.stroke();ctx.strokeStyle=`rgba(255,230,140,${a})`;ctx.lineWidth=1.8;for(const c of [-.6,0,.6]){ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(ex+Math.cos(an+c)*w*.8,ey+Math.sin(an+c)*w*.8);ctx.stroke()}}}
 // đầu
 const [hx,hy,ha]=P[0],s=size/13;ctx.translate(hx,hy);ctx.rotate(ha);if(Math.cos(ha)<0)ctx.scale(1,-1);ctx.scale(s*1.15,s*1.15);
 const poly=(pts,fill,line)=>{ctx.beginPath();pts.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(line){ctx.strokeStyle=line;ctx.lineWidth=1.2;ctx.stroke()}};
 puff(10,0,34,DC.hglow,a*.55);
 ctx.strokeStyle=`rgba(255,226,130,${a})`;ctx.lineWidth=3.2;for(const [dy,k] of [[-9,1],[-5,.7]]){ctx.beginPath();ctx.moveTo(2,dy);ctx.quadraticCurveTo(-12,dy-18*k,-32*k-4,dy-16*k);ctx.stroke();ctx.beginPath();ctx.moveTo(-12*k,dy-12*k);ctx.lineTo(-17*k,dy-24*k);ctx.stroke()}
 for(let i=0;i<4;i++)poly([[-2,-7+i*5],[-26-Math.sin(t*14+i)*4,-12+i*8],[-4,-1+i*4]],`rgba(${DC.mane},${a*.5})`);
 poly([[-6,-10],[8,-12],[16,-8],[30,-7],[35,-3],[31,1],[14,1],[2,4],[-7,3]],`rgba(${DC.head},${a*.92})`,`rgba(${DC.scale},${a})`);
 const open=5+Math.sin(t*9)*1.5;poly([[-4,4],[8,4],[27,4+open],[21,8+open],[4,10],[-6,8]],`rgba(${DC.jaw},${a*.9})`,`rgba(200,255,230,${a})`);
 ctx.fillStyle=`rgba(255,255,255,${a})`;for(const x of [18,23,28]){ctx.beginPath();ctx.moveTo(x-2,1);ctx.lineTo(x,5);ctx.lineTo(x+1.5,1);ctx.fill()}
 ctx.fillStyle=`rgba(255,221,90,${a})`;ctx.beginPath();ctx.ellipse(10,-6,3.4,2,-.25,0,7);ctx.fill();puff(10,-6,9,'255,221,90',a);
 ctx.strokeStyle=`rgba(${DC.spine},${a})`;ctx.lineWidth=1.4;for(const d of [1,-1]){ctx.beginPath();ctx.moveTo(30,d<0?-5:0);ctx.bezierCurveTo(38,d*14,14,d*20+Math.sin(t*11)*5,-14,d*24+Math.sin(t*11+d)*7);ctx.stroke()}
 ctx.restore()}
function streak(x1,y1,x2,y2,w,a){if(a<=0)return;const dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
 for(const [k,c] of [[2.4,`rgba(255,190,50,${a*.3})`],[1,`rgba(255,220,100,${a*.9})`],[.32,`rgba(255,255,235,${a})`]]){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1+dx*.72+nx*w*k,y1+dy*.72+ny*w*k);ctx.lineTo(x2,y2);ctx.lineTo(x1+dx*.72-nx*w*k,y1+dy*.72-ny*w*k);ctx.fill()}}
const bez=(p0,p1,p2,p3)=>u=>{const v=1-u;return [0,1].map(i=>v*v*v*p0[i]+3*v*v*u*p1[i]+3*v*u*u*p2[i]+u*u*u*p3[i])};
function drawWen(){if(!ctx||!ev.wfx)return;const now=performance.now(),f=ev.wfx,t=(now-f.t0)/1000;if(t>2.9){ev.wfx=null;return}const {x,y,px,py}=f,R=8.5*M,fade=1-seg(t,2.2,2.9),d=Math.sign(x-px)||1;
 ctx.save();
 // nền tối nhẹ cho hiệu ứng nổi
 ctx.fillStyle=`rgba(2,10,22,${.38*seg(t,0,.3)*fade})`;ctx.fillRect(0,0,WW,WH);
 // mặt đất: vòng xoáy, gợn sóng
 const g=seg(t,.55,.85);if(g>0){ctx.save();ctx.translate(x,y);ctx.scale(1,.62);puff(0,0,R*1.15,'40,230,160',.5*fade);
  for(let i=0;i<3;i++){const k=(t*.9+i/3)%1;ctx.strokeStyle=`rgba(170,255,220,${(1-k)*.8*fade})`;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,R*(.2+k*.85)*out(g),0,7);ctx.stroke()}
  for(let i=0;i<7;i++){const a0=t*3.2+i*.9,r=R*(.35+(i%3)*.22)*out(g);ctx.strokeStyle=i%3?`rgba(90,255,185,${.75*fade})`:`rgba(255,220,110,${.8*fade})`;ctx.lineWidth=5-(i%3);ctx.beginPath();ctx.arc(0,0,r,a0,a0+1.5);ctx.stroke()}ctx.restore()}
 ctx.globalCompositeOperation='lighter';
 // 1. tụ lực
 const c=seg(t,0,.55);if(t<.7){puff(px,py,26+c*34,'60,255,175',.85*(1-seg(t,.5,.7)));for(let i=0;i<16;i++){const q=i*.393+t*5,k=(c*1.8+i/16)%1,r=(1-k)*80+8;puff(px+Math.cos(q)*r,py+Math.sin(q)*r*.6,4+k*3,i%3?'120,255,200':'255,220,110',k*(1-seg(t,.5,.7)))}}
 // 2. vệt thương vàng quét dài
 const s=seg(t,.34,.56);if(s>0){const ax=px-d*70,ay=py+22,bx=x+d*130,by=y-62,e=out(s),tail=seg(t,.56,.95);streak(ax+(bx-ax)*tail,ay+(by-ay)*tail,ax+(bx-ax)*e,ay+(by-ay)*e,9*(1-tail*.6),1-seg(t,.75,.95))}
 // 3. bùng nổ + cột sáng
 const b=seg(t,.6,1.05);if(t>=.6&&b<1){puff(x,y,40+out(b)*R*.8,'225,255,240',(1-b)*.95);puff(x,y,R*(.5+out(b)*.7),'50,255,170',(1-b)*.8);
  for(let i=0;i<14;i++){const q=i*.45+f.seed,r1=R*.2+out(b)*R*.75,r2=r1+30*(1-b);ctx.strokeStyle=`rgba(255,235,150,${1-b})`;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+Math.cos(q)*r1,y+Math.sin(q)*r1*.62);ctx.lineTo(x+Math.cos(q)*r2,y+Math.sin(q)*r2*.62);ctx.stroke()}}
 const pl=seg(t,.56,.64)*(1-seg(t,.9,1.35));if(pl>0){for(const [w,col] of [[34,`rgba(255,190,60,${.25*pl})`],[16,`rgba(255,220,110,${.6*pl})`],[5,`rgba(255,255,240,${pl})`]]){ctx.fillStyle=col;ctx.fillRect(x-w/2,y-330,w,330)}puff(x,y,60,'255,225,130',pl);for(let i=0;i<2;i++)bolt(x+(i?26:-26),y-260,x+(Math.random()-.5)*50,y,2,'#3dff8f')}
 // 4. vòm sáng
 const v=seg(t,.82,1.5);if(v>0&&v<1){const r=R*(.45+out(v)*.75);ctx.strokeStyle=`rgba(255,240,180,${(1-v)*.95})`;ctx.lineWidth=3.5;ctx.beginPath();ctx.ellipse(x,y,r,r*.62,0,0,Math.PI);ctx.ellipse(x,y,r,r*.95,0,Math.PI,Math.PI*2);ctx.stroke();ctx.fillStyle=`rgba(90,255,190,${(1-v)*.13})`;ctx.fill()}
 ctx.globalCompositeOperation='source-over';
 // sương
 const m=seg(t,.6,1.1)*fade;if(m>0)for(let i=0;i<14;i++){const q=i*.45+t*.35+f.seed,r=R*(.35+rnd(i,f.seed)*.65)*out(seg(t,.6,1.6));puff(x+Math.cos(q)*r,y+Math.sin(q)*r*.62,22+rnd(i,3)*26,i%3?'150,235,215':'225,255,245',m*.22)}
 // 2→3. rồng lao từ sau lưng vào mục tiêu
 const h1=seg(t,.28,.95);if(t<1.15)wenDragon(bez([px-d*150,py-60],[px-d*60,py-190],[x-d*40,y-170],[x+d*8,y-6]),Math.min(1,out(h1)),.62,seg(t,.28,.45)*(1-seg(t,.9,1.12)),13,t);
 // 5. rồng quấn quanh rồi ngóc đầu bay lên
 if(t>=1){const k=seg(t,1,2.7),path=u=>{if(u<.62){const q=u/.62*Math.PI*2.3+(d>0?Math.PI:0),r=R*(.82-u*.5);return [x+Math.cos(q)*r*d,y+Math.sin(q)*r*.55-u*40]}const w=(u-.62)/.38,q=Math.PI*2.3+(d>0?Math.PI:0),r=R*.51;const s0=[x+Math.cos(q)*r*d,y+Math.sin(q)*r*.55-25];return bez(s0,[s0[0]+d*40,s0[1]-60],[x-d*55,y-80],[x,y-175])(w)};
  wenDragon(path,.12+k*.88,.6,seg(t,1,1.2)*fade,14,t)}
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<26;i++){const k=(t*.8+rnd(i,f.seed))%1,q=rnd(i,9)*6.28,r=rnd(i,4)*R;puff(x+Math.cos(q)*r,y+Math.sin(q)*r*.62-k*70,3+rnd(i,2)*3,i%3?'130,255,200':'255,225,120',(1-k)*seg(t,.65,.9)*fade)}
 puff(x,y,R*.6,'255,255,240',seg(t,.58,.62)*(1-seg(t,.62,.8))*.9);
 ctx.restore()}
const companionBase4=drawCompanion;drawCompanion=function(ts){drawWen();companionBase4(ts)};
SKILLS[GW]=c=>{const t=c.target||chainPick(c.p.x,c.p.y)[0],x=t?t.x:c.x,y=t?t.y:c.y,sk=c.sk,mel=c.mel;ev.wfx={t0:performance.now(),x,y,px:c.p.x,py:c.p.y,seed:Math.random()*99};
 later(.6,()=>{for(const e of box(x,y,17)){petHit(e,sk*5,'#6dffb0');stun(e,1.5);dot(e,'wen',{t:2,every:.5,flat:mel*.5,color:'#4dff9a'});e.jadeUntil=sec(2)}})};
// ===== ĐÁNH THƯỜNG GEING WEN: 2 DẠNG (v60) =====
function wenSwing(dir,r,w){const n=w.n+1,lv=Math.min(6,Math.floor(n/5)),lvNow=Math.max(w.lv,lv);ev.wsw={t0:performance.now(),dir,r:r+22,hi:lvNow>=4,thrust:n%3===0,flip:n%2?1:-1,seed:Math.random()*99}}
function arcBlade(R,a0,a1,wd,rgb,a){if(a<=0||Math.abs(a1-a0)<.02)return;const N=22;ctx.fillStyle=`rgba(${rgb},${a})`;ctx.beginPath();for(let i=0;i<=N;i++){const u=i/N,q=a0+(a1-a0)*u;ctx[i?'lineTo':'moveTo'](Math.cos(q)*R,Math.sin(q)*R)}for(let i=N;i>=0;i--){const u=i/N,q=a0+(a1-a0)*u,ri=R-wd*Math.sin(Math.PI*Math.pow(u,1.7))-1;ctx.lineTo(Math.cos(q)*ri,Math.sin(q)*ri)}ctx.fill()}
function wenSpear(x,y,an,len,a){ctx.save();ctx.translate(x,y);ctx.rotate(an);ctx.globalAlpha=a;ctx.lineCap='round';ctx.strokeStyle='#ffd36a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-len*.3,0);ctx.lineTo(len*.72,0);ctx.stroke();ctx.fillStyle='#2fe0a0';ctx.strokeStyle='#f2fff8';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(len*1.12,0);ctx.quadraticCurveTo(len*.86,-12,len*.66,-4);ctx.lineTo(len*.66,4);ctx.quadraticCurveTo(len*.84,7,len*1.12,0);ctx.fill();ctx.stroke();ctx.fillStyle='#ffd36a';ctx.beginPath();ctx.arc(len*.66,0,4,0,7);ctx.fill();ctx.restore();ctx.globalAlpha=1}
function drawWenSwing(){if(!ctx||!has(GW))return;const p=S.player,now=performance.now();
 if((ev.wen?.lv||0)>=4&&now){ctx.save();ctx.globalCompositeOperation='lighter';puff(p.x,p.y,30,'60,220,255',.45+Math.sin(now/140)*.1);for(let i=0;i<3;i++){const q=now/260+i*2.09;puff(p.x+Math.cos(q)*24,p.y+Math.sin(q)*13,5,'255,225,120',.9)}ctx.restore()}
 const f=ev.wsw;if(!f)return;const t=(now-f.t0)/1000,life=f.hi?.75:.55;if(canvas){const z=!f.thrust&&t>.1&&t<.26?(f.hi?5:3.5)*(1-(t-.1)/.16):0;canvas.style.transform=z?`translate(${(Math.random()-.5)*z*2}px,${(Math.random()-.5)*z*2}px)`:''}if(t>life){ev.wsw=null;return}
 const k=out(cl(t/(life*.42))),fade=1-seg(t,life*.45,life),R=f.r;ctx.save();ctx.globalCompositeOperation='lighter';
 if(!f.thrust){ // vung: kéo đà -> quật mạnh -> nổ lực
  const s=f.flip,span=f.hi?5.4:3.9,a0=f.dir-s*span*.58,W=.09,tw=t-W,u=cl(tw/.13),e=1-Math.pow(1-u,4),head=tw<0?a0-s*.55*out(cl(t/W)):a0-s*.55+s*(span+.55)*e,tail=a0-s*.55+s*(span+.55)*seg(tw,.07,.36)*.92,fd=1-seg(tw,.22,life-W),Rr=R*1.18;
  ctx.translate(p.x,p.y);ctx.scale(1,.8);
  if(tw<0){const c=t/W;puff(Math.cos(head)*Rr*.8,Math.sin(head)*Rr*.8,16+c*22,'255,230,130',.95);for(let i=0;i<7;i++){const q=head+(i-3)*.22,d=Rr*(1.45-c*.6);puff(Math.cos(q)*d,Math.sin(q)*d,4,'140,240,255',c)}ctx.globalCompositeOperation='source-over';wenSpear(0,0,head,R,1)}
  else{const hit=seg(tw,.08,.34),mid=f.dir;
   // chớp + sóng lực đẩy ra trước
   puff(Math.cos(mid)*Rr*.75,Math.sin(mid)*Rr*.75,Rr*(.8+hit*.5),'255,245,200',(1-seg(tw,.06,.2))*.9);puff(Math.cos(head)*Rr*.85,Math.sin(head)*Rr*.85,Rr*.6,'70,220,255',.7*fd);
   if(hit>0&&hit<1){for(const [k0,col,w] of [[1,'255,240,170',7],[.8,'120,235,255',4]]){ctx.strokeStyle=`rgba(${col},${1-hit})`;ctx.lineWidth=w*(1-hit)+1;ctx.beginPath();ctx.arc(0,0,Rr*(.9+out(hit)*.75*k0),mid-span*.42,mid+span*.42);ctx.stroke()}
    for(let i=0;i<(f.hi?18:12);i++){const q=mid+(rnd(i,f.seed)-.5)*span*.85,d=Rr*(.95+out(hit)*(.5+rnd(i,3)*.8)),ln=(10+rnd(i,7)*22)*(1-hit);ctx.strokeStyle=i%3?`rgba(255,225,110,${1-hit})`:`rgba(150,245,255,${1-hit})`;ctx.lineWidth=2.5*(1-hit)+.5;ctx.beginPath();ctx.moveTo(Math.cos(q)*d,Math.sin(q)*d);ctx.lineTo(Math.cos(q)*(d+ln),Math.sin(q)*(d+ln));ctx.stroke()}}
   ctx.globalCompositeOperation='source-over';
   arcBlade(Rr*1.1,tail,head,R*.8,'20,150,255',.5*fd);arcBlade(Rr,tail+s*.15,head,R*.68,'40,215,235',.85*fd);arcBlade(Rr*.99,tail+s*.3,head,R*.46,'255,190,30',fd);arcBlade(Rr*.96,tail+s*.7,head,R*.2,'255,255,225',fd);
   if(f.hi){const b=head-s*2.3,bt=tail-s*2.3;arcBlade(Rr*1.42,bt,b,R*.58,'40,225,255',.85*fd);arcBlade(Rr*1.38,bt+s*.35,b,R*.28,'255,215,60',fd)}
   for(let i=3;i>=0;i--)wenSpear(0,0,head-s*i*.34*(1-u*.6),R,(i?.22*(4-i):1)*fd)
   // điện chạy dọc lưỡi + giật ra ngoài
   if(fd>0){const n=f.hi?7:4,pt=(q,d)=>[Math.cos(q)*d,Math.sin(q)*d];ctx.globalAlpha=fd;
    for(let i=0;i<n;i++){const q=head-s*(i+Math.random()*.5)*(f.hi?.62:.5);bolt(...pt(q,Rr*(.8+Math.random()*.35)),...pt(q-s*.55,Rr*(.8+Math.random()*.35)),2,i%2?'#3dff8f':'#3fb4ff');if(i%2===0)bolt(...pt(q,Rr),...pt(q+(Math.random()-.5)*.5,Rr*(1.4+Math.random()*.35)),1.6,'#3fb4ff')}
    bolt(0,0,...pt(head,Rr),1.8,'#3dff8f');ctx.globalAlpha=1}}
  // bụi văng
  ctx.globalCompositeOperation='source-over';const dk=seg(tw,.1,life-W);if(dk>0&&dk<1)for(let i=0;i<10;i++){const q=f.dir+(rnd(i,f.seed+3)-.5)*span*.8,d=Rr*(.85+out(dk)*.6);puff(Math.cos(q)*d,Math.sin(q)*d,8+dk*16,'170,215,235',(1-dk)*.35)}
 }
 else{ctx.translate(p.x,p.y);ctx.rotate(f.dir);const L=R*(f.hi?2.5:1.9),x=L*k,H=f.hi?24:14;
  puff(x*.8,0,f.hi?58:40,'70,220,255',.6*fade);
  ctx.globalCompositeOperation='source-over';for(const s of [1,-1]){ctx.strokeStyle=`rgba(90,230,255,${.8*fade})`;ctx.lineWidth=f.hi?4:2.5;ctx.beginPath();for(let i=0;i<=18;i++){const u=i/18,px=-30+(x+10)*u,py=s*Math.sin(u*7+t*26)*H*(1-u*.6);ctx[i?'lineTo':'moveTo'](px,py)}ctx.stroke()}
  streak(-34,0,x+24,0,f.hi?11:6,fade*.85);
  if(fade>0){ctx.globalAlpha=fade;for(let i=0;i<(f.hi?5:3);i++){const y0=(Math.random()-.5)*H*2,x0=Math.random()*x*.7;bolt(x0-14,y0*.4,x0+26+Math.random()*26,y0,1.8,i%2?'#3dff8f':'#3fb4ff')}bolt(-24,0,x+26,0,f.hi?2.6:1.8,'#3fb4ff');ctx.globalAlpha=1}
  if(f.hi){for(const s of [1,-1])streak(-10,s*20,x*.85,s*7,5,fade*.9);ctx.fillStyle=`rgba(255,208,70,${fade})`;ctx.beginPath();ctx.moveTo(x+46,0);ctx.lineTo(x+2,-19);ctx.lineTo(x+14,0);ctx.lineTo(x+2,19);ctx.fill()}
  ctx.globalCompositeOperation='source-over';const hx=x+6;wenDragon(u=>[-20+(hx+20)*u,Math.sin(u*8-t*18)*9*(1-u)],1,.9,fade*(f.hi?1:.8),f.hi?9:6,t)}
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<(f.hi?20:9);i++){const q=f.thrust?(rnd(i,f.seed)-.5)*.6+(f.thrust?0:f.dir):f.dir+(rnd(i,f.seed)-.5)*3,d=R*(.5+rnd(i,5)*.6)+t*90*rnd(i,8);const ox=0,oy=0;puff(ox+Math.cos(q)*d,oy+Math.sin(q)*d*(f.thrust?1:.78),2.5+rnd(i,2)*3,i%3?'255,225,110':'120,240,255',fade)}
 ctx.restore()}
const companionBase5=drawCompanion;drawCompanion=function(ts){drawWenSwing();companionBase5(ts)};
// ===== SKILL SQOLI XIEN: LONG HOẢ (v62) =====
const XIEN_PAL={glow:'255,120,20',fin:'255,60,25',body:'255,140,15',line:'255,238,180',scale:'255,225,150',spine:'255,250,200',claw:'240,100,15',hglow:'255,180,70',mane:'255,80,25',head:'255,130,10',jaw:'195,70,5'};
function flame(x,y,h,i,a){if(a<=0||h<=0)return;const t=performance.now()/90,sw=Math.sin(t+i*1.7)*h*.18,hh=h*(.85+Math.sin(t*1.7+i)*.18);for(const [k,c] of [[1,'255,70,15'],[.68,'255,150,20'],[.38,'255,235,130']]){const w=h*.34*k,top=y-hh*k;ctx.fillStyle=`rgba(${c},${a*(k===1?.75:.95)})`;ctx.beginPath();ctx.moveTo(x-w,y);ctx.bezierCurveTo(x-w*1.2,y-hh*k*.45,x+sw*k-w*.2,y-hh*k*.6,x+sw*k,top);ctx.bezierCurveTo(x+sw*k*.3+w*.9,y-hh*k*.55,x+w*1.2,y-hh*k*.35,x+w,y);ctx.quadraticCurveTo(x,y+w*.7,x-w,y);ctx.fill()}}
function drawXien(){if(!ctx||!ev.xfx)return;const now=performance.now(),f=ev.xfx,t=(now-f.t0)/1000;if(t>5.8){ev.xfx=null;return}const {x,y,px,py}=f,R=10*M,fade=1-seg(t,1.5,2.1),d=Math.sign(x-px)||1;
 ctx.save();
 ctx.fillStyle=`rgba(25,6,2,${.4*seg(t,0,.3)*fade})`;ctx.fillRect(0,0,WW,WH);
 // nền lửa 10×10m, cháy 5 giây
 const fl=seg(t,.6,.9)*(1-seg(t,5.1,5.7));if(fl>0){const s=10*M;ctx.save();ctx.translate(x,y);ctx.scale(1,.7);puff(0,0,s*.85,'255,110,15',.55*fl);ctx.strokeStyle=`rgba(255,200,70,${.8*fl})`;ctx.lineWidth=3;ctx.setLineDash([14,8]);ctx.lineDashOffset=-t*30;ctx.beginPath();ctx.arc(0,0,s*.6,0,7);ctx.stroke();ctx.setLineDash([]);ctx.restore();
  for(let i=0;i<16;i++){const q=i*2.4+f.seed,r=Math.sqrt((i+.5)/16)*s*.58;flame(x+Math.cos(q)*r,y+Math.sin(q)*r*.7,18+rnd(i,f.seed)*18,i,fl)}}
 if(fade<=0){ctx.restore();return}
 // vòng xoáy lửa
 const g=seg(t,.55,.85);if(g>0){ctx.save();ctx.translate(x,y);ctx.scale(1,.62);for(let i=0;i<3;i++){const k=(t*.9+i/3)%1;ctx.strokeStyle=`rgba(255,200,90,${(1-k)*.8*fade})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,R*(.2+k*.85)*out(g),0,7);ctx.stroke()}
  for(let i=0;i<8;i++){const a0=t*3.6+i*.8,r=R*(.35+(i%3)*.22)*out(g);ctx.strokeStyle=i%3?`rgba(255,120,20,${.85*fade})`:`rgba(255,230,110,${.9*fade})`;ctx.lineWidth=6-(i%3);ctx.beginPath();ctx.arc(0,0,r,a0,a0+1.5);ctx.stroke()}ctx.restore()}
 ctx.globalCompositeOperation='lighter';
 const c=seg(t,0,.55);if(t<.7){puff(px,py,26+c*34,'255,140,25',.85*(1-seg(t,.5,.7)));for(let i=0;i<16;i++){const q=i*.393+t*5,k=(c*1.8+i/16)%1,r=(1-k)*80+8;puff(px+Math.cos(q)*r,py+Math.sin(q)*r*.6,4+k*3,i%3?'255,150,30':'255,230,120',k*(1-seg(t,.5,.7)))}}
 const b=seg(t,.6,1.05);if(t>=.6&&b<1){puff(x,y,40+out(b)*R*.8,'255,235,170',(1-b)*.95);puff(x,y,R*(.5+out(b)*.7),'255,110,10',(1-b)*.85);
  for(let i=0;i<16;i++){const q=i*.39+f.seed,r1=R*.2+out(b)*R*.75,r2=r1+34*(1-b);ctx.strokeStyle=`rgba(255,215,100,${1-b})`;ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(x+Math.cos(q)*r1,y+Math.sin(q)*r1*.62);ctx.lineTo(x+Math.cos(q)*r2,y+Math.sin(q)*r2*.62);ctx.stroke()}}
 const pl=seg(t,.56,.64)*(1-seg(t,.9,1.35));if(pl>0){for(const [w,col] of [[44,`rgba(255,100,15,${.28*pl})`],[22,`rgba(255,170,40,${.6*pl})`],[7,`rgba(255,245,200,${pl})`]]){ctx.fillStyle=col;ctx.fillRect(x-w/2,y-330,w,330)}puff(x,y,70,'255,190,60',pl)}
 const v=seg(t,.82,1.5);if(v>0&&v<1){const r=R*(.45+out(v)*.75);ctx.strokeStyle=`rgba(255,200,90,${(1-v)*.95})`;ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(x,y,r,r*.62,0,0,Math.PI);ctx.ellipse(x,y,r,r*.95,0,Math.PI,Math.PI*2);ctx.stroke();ctx.fillStyle=`rgba(255,110,20,${(1-v)*.15})`;ctx.fill()}
 ctx.globalCompositeOperation='source-over';
 // cột lửa bùng quanh vụ nổ
 const bu=seg(t,.62,.8)*(1-seg(t,1.3,2));if(bu>0)for(let i=0;i<14;i++){const q=i*.449,r=R*(.25+out(seg(t,.6,1.3))*.55);flame(x+Math.cos(q)*r,y+Math.sin(q)*r*.62,(30+rnd(i,4)*30)*bu,i,bu)}
 // rồng lao từ trời xuống, rồi quấn quanh và bay lên
 DC=XIEN_PAL;
 const h1=seg(t,.12,.6);if(t<.68)wenDragon(bez([x-d*220,y-150],[x-d*120,y-330],[x+d*40,y-260],[x+d*4,y-4]),h1*h1*(3-2*h1),.6,seg(t,.12,.28)*(1-seg(t,.58,.68)),16,t);
 DC=WEN_PAL;
 ctx.globalCompositeOperation='lighter';
 for(let i=0;i<30;i++){const k=(t*.9+rnd(i,f.seed))%1,q=rnd(i,9)*6.28,r=rnd(i,4)*R;puff(x+Math.cos(q)*r,y+Math.sin(q)*r*.62-k*90,3+rnd(i,2)*3.5,i%3?'255,130,25':'255,230,120',(1-k)*seg(t,.65,.9)*fade)}
 puff(x,y,R*.6,'255,245,210',seg(t,.58,.62)*(1-seg(t,.62,.8))*.9);
 ctx.restore()}
const companionBase6=drawCompanion;drawCompanion=function(ts){drawXien();companionBase6(ts)};
SKILLS[SQ]=c=>{const t=c.target||chainPick(c.p.x,c.p.y)[0],x=t?t.x:c.x,y=t?t.y:c.y,sk=c.sk,mel=c.mel;ev.xfx={t0:performance.now(),x,y,px:c.p.x,py:c.p.y,seed:Math.random()*99};
 later(.6,()=>{const list=box(x,y,20);firework(x,y,150);tfx({k:'lion',x,y,life:1.4});
  for(const e of list){petHit(e,sk*4,'#ffb02e');stun(e,1)}
  if(performance.now()>=(ev.goldAt||0)&&list.length){ev.goldAt=sec(50);for(const e of list){slow(e,2,.5);e.goldUntil=sec(2)}floatText(x,y-50,'⛓️ XÍCH VÀNG','#ffd36a')}
  zone(5,1,()=>{for(const e of box(x,y,10))dotDamage(e,mel*.3,'#ff8b45')})})};
// ===== SHION: REWORK HIỆU ỨNG (v64) =====
function shionFx(){return ev.shion||(ev.shion={cast:null,swings:[],cuts:[],n:0})}
function shionCut(e,big){const l=shionFx().cuts;l.push({t0:performance.now()+(big?110:0),x:e.x,y:e.y,a:big?Math.random()*3.14:1.5708+(Math.random()-.5)*.22,big});if(l.length>24)l.shift()}
function shionMelee(t){const f=shionFx(),p=S.player;f.swings.push({t0:performance.now(),a:Math.atan2(t.y-p.y,t.x-p.x),flip:++f.n%2?1:-1,seed:Math.random()*99});if(f.swings.length>3)f.swings.shift()}
SKILLS.SHION=c=>{const d=c.sk*4.75,dir=c.dir,a=Math.atan2(dir.y,dir.x);floatText(c.p.x,c.p.y-45,'Shion tụ kiếm...','#e9d2ff');shionFx().cast={t0:performance.now(),a,seed:Math.random()*99};
  later(2,()=>{const hit=new Set();for(let i=-4;i<=4;i++){const q=a+i*12*Math.PI/180;shoot({kind:'shion',big:true,color:'#c9a0ff',r:30,speed:800,pierce:true,dir:{x:Math.cos(q),y:Math.sin(q)},range:16*M,onHit:e=>{if(hit.has(e))return;hit.add(e);shionCut(e,true);slow(e,3,.3);weak(e,3,.2);stun(e,1);silence(e,3);noHeal(e,3,.25);push(e,3);damageEnemy(e,d,'#c9a0ff')}})}})};
function petal(x,y,s,rot,a,col){if(a<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=Math.min(1,a);ctx.fillStyle=col||'#ffb7dd';ctx.beginPath();ctx.moveTo(-s,0);ctx.quadraticCurveTo(0,-s*.8,s,-s*.15);ctx.lineTo(s*.65,0);ctx.lineTo(s,s*.15);ctx.quadraticCurveTo(0,s*.8,-s,0);ctx.fill();ctx.restore()}
// lưỡi liềm nguyệt: bụng quay về +x
function moon(R,h,col,a){if(a<=0||R<=0)return;ctx.globalAlpha=Math.min(1,a);ctx.fillStyle=col;ctx.beginPath();ctx.arc(0,0,R,-h,h);ctx.quadraticCurveTo(R*1.28,0,Math.cos(-h)*R,Math.sin(-h)*R);ctx.fill()}
function torii(x,y,s,a){if(a<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.globalAlpha=a;puff(0,-42,70,'150,80,255',a*.55);ctx.globalAlpha=a;
  const bar=(col,g)=>{ctx.fillStyle=col;ctx.fillRect(-30-g,-70-g,9+g*2,86+g*2);ctx.fillRect(21-g,-70-g,9+g*2,86+g*2);ctx.fillRect(-38-g,-60-g,76+g*2,7+g*2);ctx.beginPath();ctx.moveTo(-52-g,-90-g);ctx.quadraticCurveTo(0,-74-g,52+g,-90-g);ctx.lineTo(46+g,-74+g);ctx.quadraticCurveTo(0,-63+g,-46-g,-74+g);ctx.fill()};
  bar('#e9c8ff',2);bar('#7b2455',0);ctx.fillStyle='#ffd36a';ctx.fillRect(-4,-69,8,11);ctx.restore()}
function ghostKatana(len,a){if(a<=0)return;ctx.globalAlpha=a;ctx.fillStyle='#efe0ff';ctx.beginPath();ctx.moveTo(14,-4);ctx.quadraticCurveTo(len*.6,-9,len,-11);ctx.quadraticCurveTo(len*.7,1,14,3);ctx.fill();ctx.strokeStyle='#ffd36a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(14,-9);ctx.lineTo(14,8);ctx.stroke();ctx.strokeStyle='#5a2a7a';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-6,1);ctx.stroke()}
function drawShion(){if(!ctx)return;const now=performance.now(),p=S.player,f=ev.shion;
  const live=ev.shots.filter(m=>m.kind==='shion');if(!f&&!live.length)return;
  let shake=0;ctx.save();ctx.shadowBlur=0;
  const c=f&&f.cast;if(c){const t=(now-c.t0)/1000,x=p.x,y=p.y,R=16*M;
    if(t>2.9)f.cast=null;else{
    const ch=seg(t,0,1.9),dim=seg(t,0,.5)*(1-seg(t,2.05,2.6));
    ctx.fillStyle=`rgba(14,4,34,${.45*dim})`;ctx.fillRect(x-1100,y-800,2200,1600);
    if(t<2){ctx.fillStyle=`rgba(190,130,255,${.05+.09*ch})`;ctx.beginPath();ctx.moveTo(x,y);ctx.arc(x,y,R*out(seg(t,0,.7)),c.a-.94,c.a+.94);ctx.fill();ctx.strokeStyle=`rgba(225,190,255,${.25+.35*ch})`;ctx.lineWidth=1.5;ctx.stroke();
      torii(x-Math.cos(c.a)*30,y-Math.sin(c.a)*18-6,.7+.45*out(seg(t,0,.5)),seg(t,0,.4)*(1-seg(t,1.85,2)));
      ctx.save();ctx.translate(x,y+10);ctx.scale(1,.55);for(const [r,w,k] of [[58,2.5,1],[44,1.5,-1.4]]){ctx.strokeStyle=`rgba(215,170,255,${.4+.5*ch})`;ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,0,r,0,6.29);ctx.stroke();for(let i=0;i<12;i++){const q=i*.524+t*2*k;ctx.beginPath();ctx.moveTo(Math.cos(q)*(r-7),Math.sin(q)*(r-7));ctx.lineTo(Math.cos(q)*(r+5),Math.sin(q)*(r+5));ctx.stroke()}}ctx.restore();
      for(let i=0;i<34;i++){const k=(t*.85+rnd(i,c.seed))%1,q=rnd(i,7)*6.28+k*3.4,r=(1-k)*(70+rnd(i,3)*75);petal(x+Math.cos(q)*r,y+Math.sin(q)*r*.7,3+rnd(i,2)*3,q+1.6,seg(t,.05,.35)*Math.min(1,k*3),i%3?'#ffb7dd':'#c9a0ff')}
      puff(x,y,22+46*ch+Math.sin(t*22)*4,'165,95,255',.35+.55*ch);puff(x,y,8+16*ch,'255,235,255',ch);
      ctx.save();ctx.translate(x,y-6);ctx.rotate(c.a-2.5-.35*out(ch));ghostKatana(40+52*out(ch),seg(t,.25,.7));ctx.restore();
    }else{const u=t-2,fade=1-seg(u,.25,.9);shake=u<.4?(1-u/.4)*9:0;
      // trăng khuyết khổng lồ quét hết vùng quạt
      ctx.save();ctx.translate(x,y);ctx.rotate(c.a);const k=out(seg(u,0,.38)),r=30+(R-20)*k,af=1-seg(u,.22,.55);
      moon(r,1.05,'#6d2fd0',af*.6);moon(r*.93,.98,'#c9a0ff',af*.85);ctx.translate(r*.05,0);moon(r*.9,.86,'#ffffff',af*.8);ctx.restore();
      for(let i=-4;i<=4;i++){const q=c.a+i*12*Math.PI/180,l=R*out(seg(u,0,.3));for(const [w,col] of [[11,`rgba(140,70,230,${.35*fade})`],[2,`rgba(245,230,255,${.9*fade})`]]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x+Math.cos(q)*24,y+Math.sin(q)*24);ctx.lineTo(x+Math.cos(q)*l,y+Math.sin(q)*l);ctx.stroke()}}
      for(let i=0;i<46;i++){const q=c.a+(rnd(i,c.seed)-.5)*2,d=out(seg(u,0,.8))*(50+rnd(i,5)*R);petal(x+Math.cos(q)*d,y+Math.sin(q)*d+u*u*40,3+rnd(i,2)*4,q+u*9+i,fade,i%3?'#ffb7dd':'#d9b8ff')}
      puff(x,y,130,'255,240,255',1-seg(u,0,.22));ctx.fillStyle=`rgba(235,215,255,${.45*(1-seg(u,0,.14))})`;ctx.fillRect(x-1100,y-800,2200,1600)}}}
  // đánh thường: vung nguyệt trảm
  if(f){f.swings=f.swings.filter(s=>now-s.t0<420);for(const s of f.swings){const t=(now-s.t0)/1000,a0=-1.7*s.flip,a1=1.7*s.flip,k=out(seg(t,.02,.17)),al=1-seg(t,.17,.4),head=a0+(a1-a0)*k,tail=a0+(a1-a0)*out(seg(t,.1,.32));
    const sx=Math.cos(s.a)<-.01?-1:1,v0=-2.25,v1=.85,hd=v0+(v1-v0)*k,tl=v0+(v1-v0)*out(seg(t,.1,.32));
    ctx.save();ctx.translate(p.x,p.y-12);ctx.scale(sx,1);if(Math.abs(hd-tl)>.03){arcBlade(84,tl,hd,32,'120,55,215',al*.55);arcBlade(79,tl,hd,21,'201,160,255',al*.9);arcBlade(77,tl,hd,8,'255,255,255',al)}
    ctx.save();ctx.rotate(hd);ghostKatana(80,al);ctx.restore();
    for(let i=0;i<9;i++){const q=v0+(v1-v0)*rnd(i,s.seed),r=60+rnd(i,3)*25+out(seg(t,.05,.4))*30;petal(Math.cos(q)*r,Math.sin(q)*r,3+rnd(i,2)*2.5,q+t*10,al*seg(t,.04,.1))}ctx.restore();ctx.globalAlpha=1}}
  // kiếm khí đang bay
  for(const m of live){const a=Math.atan2(m.dir.y,m.dir.x),R=m.big?34:24;
    if(!m.big){const sx=m.dir.x<-.01?-1:1,blade=(w,col,al,h)=>{ctx.globalAlpha=al;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-8,-h);ctx.quadraticCurveTo(30+w,-h*.15,-8,h*.6);ctx.quadraticCurveTo(30-w,-h*.15,-8,-h);ctx.fill()};
      ctx.save();ctx.translate(m.x,m.y-16);
      for(let j=3;j>=1;j--){ctx.save();ctx.translate(-m.dir.x*j*15,-m.dir.y*j*15);ctx.scale(sx,1);blade(7,'#8a4ae0',.36-j*.08,54-j*6);ctx.restore()}
      ctx.scale(sx,1);puff(8,-8,42,'150,85,245',.55);blade(17,'#7b35d6',.75,66);blade(11,'#d9bcff',1,60);blade(5,'#ffffff',1,54);ctx.restore();ctx.globalAlpha=1;
      ctx.fillStyle='rgba(20,5,40,.3)';ctx.beginPath();ctx.ellipse(m.x,m.y+22,14,4,0,0,6.29);ctx.fill();
      for(let i=0;i<4;i++){const q=18+((now/260+i*.25)%1)*52,o=Math.sin(i*2.4+now/90)*16;petal(m.x-m.dir.x*q-m.dir.y*o,m.y-16-m.dir.y*q+m.dir.x*o,3.5,now/110+i,1-q/75)}continue}ctx.save();ctx.translate(m.x,m.y);ctx.rotate(a);
    for(let j=3;j>=1;j--){ctx.save();ctx.translate(-j*14-R,0);moon(R*(1-j*.1),1.15,'#8a4ae0',.34-j*.08);ctx.restore()}
    puff(0,0,R*1.25,'150,85,245',.55);ctx.translate(-R,0);moon(R*1.14,1.22,'#7b35d6',.7);moon(R,1.15,'#d9bcff',1);ctx.translate(R*.08,0);moon(R*.9,.95,'#ffffff',.95);ctx.restore();ctx.globalAlpha=1;
    for(let i=0;i<4;i++){const d=18+((now/260+i*.25)%1)*52,s=Math.sin(i*2.4+now/90)*R*.6;petal(m.x-m.dir.x*d-m.dir.y*s,m.y-m.dir.y*d+m.dir.x*s,3.5,now/110+i,1-d/75)}}
  for(const e of enemies)if(e.confuseUntil>now){ctx.globalAlpha=1;ctx.font='15px sans-serif';ctx.textAlign='center';ctx.fillText('💫',e.x+Math.cos(now/90)*9,e.y-(e.r||14)-12+Math.sin(now/90)*3)}
  // vết chém trên quái
  if(f){f.cuts=f.cuts.filter(k=>now-k.t0<340);for(const k of f.cuts){const t=(now-k.t0)/1000;if(t<0)continue;const L=(k.big?52:28)*out(seg(t,0,.07)),al=1-seg(t,.12,.34);ctx.save();ctx.translate(k.x,k.y);ctx.rotate(k.a);
    for(const q of k.big?[0,1.25]:[0]){ctx.rotate(q);for(const [w,col] of [[5,`rgba(150,70,240,${al*.7})`],[1.6,`rgba(255,255,255,${al})`]]){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(-L,0);ctx.lineTo(0,-w);ctx.lineTo(L,0);ctx.lineTo(0,w);ctx.fill()}}ctx.restore();puff(k.x,k.y,k.big?26:15,'220,185,255',al*.7)}}
  ctx.restore();
  if(shake>.3){canvas.style.transform=`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`;f.shaking=true}else if(f&&f.shaking){canvas.style.transform='';f.shaking=false}}
const companionBaseShion=drawCompanion;drawCompanion=function(ts){companionBaseShion(ts);drawShion()};

// ===== HOYOMI: REWORK HIỆU ỨNG ĐIỆN ĐỎ (v69) =====
function hoyoFx(){return ev.hoy||(ev.hoy={swings:[],casts:[],hits:[],n:0})}
function hoyoSwing(t,list){const f=hoyoFx(),p=S.player;f.swings.push({t0:performance.now(),a:Math.atan2(t.y-p.y,t.x-p.x),flip:++f.n%2?1:-1,seed:Math.random()*99});if(f.swings.length>2)f.swings.shift();for(const e of list.slice(0,10))f.hits.push({t0:performance.now()+130,x:e.x,y:e.y,seed:Math.random()*99});if(f.hits.length>30)f.hits.splice(0,f.hits.length-30)}
hoyomiSkill=function(x,y){const c={t0:performance.now(),x,y,seed:Math.random()*99,hits:[]};hoyoFx().casts.push(c);
  later(.45,()=>{const half=7.5*M;for(const e of enemies.filter(e=>Math.abs(e.x-x)<=half&&Math.abs(e.y-y)<=half)){c.hits.push({x:e.x,y:e.y});e.stun=Math.max(e.stun||0,2.5);e.mark={until:performance.now()+7000,n:0};petHit(e,meleeAtk('HOYOMI (PET)')*skillMult()*2,'#ff475e')}
    healPlayer(S.player.maxHp*.005,'Hoyomi')})};
function leaf(x,y,s,rot,a,col){if(a<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=Math.min(1,a);ctx.fillStyle=col||'#2ecc71';ctx.beginPath();ctx.moveTo(-s,0);ctx.quadraticCurveTo(0,-s*.95,s*1.2,0);ctx.quadraticCurveTo(0,s*.95,-s,0);ctx.fill();ctx.strokeStyle='#d8ffe4';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(-s,0);ctx.lineTo(s,0);ctx.stroke();ctx.restore()}
function zap(x,y,tx,ty,w,a){if(a<=0)return;ctx.save();ctx.globalAlpha=Math.min(1,a);bolt(x,y,tx,ty,w,'#ff2e3e');ctx.restore()}
function bulb(x,y,i,now,r,a){if(a<=0)return;ctx.save();ctx.globalAlpha=Math.min(1,a);led(x,y,i,now,r);ctx.restore()}
function drawHoyo(){if(!ctx||!ev.hoy)return;const f=ev.hoy,now=performance.now(),p=S.player;let shake=0;ctx.save();ctx.shadowBlur=0;ctx.lineCap='round';
  // ---- skill ----
  f.casts=f.casts.filter(c=>now-c.t0<2100);
  for(const c of f.casts){const t=(now-c.t0)/1000,x=c.x,y=c.y,h=7.5*M,ch=seg(t,0,.45),u=t-.45,fade=1-seg(u,.7,1.6);
    ctx.fillStyle=`rgba(28,0,8,${.48*seg(t,0,.25)*(1-seg(u,.6,1.3))})`;ctx.fillRect(x-1100,y-800,2200,1600);
    // trận đồ vuông 15m viền đèn led
    const k=out(seg(t,0,.4)),s=h*k;ctx.fillStyle=`rgba(255,30,60,${(.07+.05*ch)*fade})`;ctx.fillRect(x-s,y-s,s*2,s*2);ctx.strokeStyle=`rgba(255,80,100,${.85*fade})`;ctx.lineWidth=2.5;ctx.strokeRect(x-s,y-s,s*2,s*2);ctx.strokeStyle=`rgba(80,255,150,${.55*fade})`;ctx.lineWidth=1.5;ctx.strokeRect(x-s+7,y-s+7,s*2-14,s*2-14);
    for(let i=0;i<32;i++){const q=(i/32)*4,side=q|0,v=(q-side)*2-1,px=side===0?v:side===1?1:side===2?-v:-1,py=side===0?-1:side===1?v:side===2?1:-v;bulb(x+px*s,y+py*s,i,now,2.6,fade*seg(t,i*.008,i*.008+.1))}
    if(u<0){// tụ điện
      for(let i=0;i<30;i++){const k2=(t*1.8+rnd(i,c.seed))%1,q=rnd(i,7)*6.28+k2*3,r=(1-k2)*(60+rnd(i,3)*90);leaf(x+Math.cos(q)*r,y+Math.sin(q)*r*.7,3.5+rnd(i,2)*3,q+1.8,Math.min(1,k2*3),i%3?'#2ecc71':'#ff4d5e')}
      for(let i=0;i<7;i++){const q=i*.9+t*9,r=95*(1-ch*.6);zap(x+Math.cos(q)*r,y+Math.sin(q)*r*.7,x,y,1.4,ch)}
      puff(x,y,20+55*ch,'255,35,70',.4+.6*ch);puff(x,y,6+18*ch,'255,235,240',ch);
      // đại đao điện giáng xuống
      const d=seg(t,.18,.45),dy=-260*(1-d*d*d);ctx.save();ctx.translate(x,y+dy);puff(0,-70,70,'255,30,60',.6*seg(t,.18,.3));ctx.globalAlpha=seg(t,.18,.28);
      for(const [col,g] of [['#ff2e3e',7],['#ff9aa5',2],['#ffffff',-5]]){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,8+g);ctx.lineTo(-17-g,-30);ctx.lineTo(-11-g,-112-g);ctx.lineTo(11+g,-112-g);ctx.lineTo(17+g,-30);ctx.fill()}
      ctx.fillStyle='#2ecc71';ctx.fillRect(-28,-122,56,10);ctx.fillStyle='#7b1020';ctx.fillRect(-5,-158,10,36);ctx.restore()}
    else{shake=Math.max(shake,u<.45?(1-u/.45)*11:0);
      // cột sét đỏ từ trời
      const col=1-seg(u,.12,.55);if(col>0){ctx.fillStyle=`rgba(255,30,60,${.35*col})`;ctx.fillRect(x-30*col-8,y-420,60*col+16,420);ctx.fillStyle=`rgba(255,235,240,${.9*col})`;ctx.fillRect(x-7*col,y-420,14*col,420);for(let i=0;i<3;i++)zap(x+(i-1)*45,y-420,x,y,4,col)}
      puff(x,y,150,'255,230,235',1-seg(u,0,.25));puff(x,y,210,'255,30,65',.8*(1-seg(u,.05,.8)));
      for(const [delay,rgb] of [[0,'255,60,85'],[.09,'70,255,140'],[.18,'255,200,205']]){const v=seg(u,delay,delay+.55);if(v>0&&v<1){ctx.strokeStyle=`rgba(${rgb},${1-v})`;ctx.lineWidth=9*(1-v)+1;ctx.beginPath();ctx.ellipse(x,y,out(v)*h*1.25,out(v)*h*.95,0,0,6.29);ctx.stroke()}}
      for(let i=0;i<10;i++){const q=i*.628+rnd(i,c.seed)*.3,l=out(seg(u,0,.2))*h*(.7+rnd(i,2)*.45);zap(x,y,x+Math.cos(q)*l,y+Math.sin(q)*l*.75,2.6,(1-seg(u,.2,.75))*(Math.random()<.85))}
      for(const e of c.hits){const al=1-seg(u,.35,1.1);zap(x,y,e.x,e.y,2,al*(1-seg(u,.15,.4)));zap(e.x+(Math.random()-.5)*16,e.y-90,e.x,e.y,2.4,al);puff(e.x,e.y,28,'255,40,70',al)}
      for(let i=0;i<54;i++){const q=rnd(i,c.seed)*6.28,d=out(seg(u,0,.9))*(40+rnd(i,5)*h*1.15);leaf(x+Math.cos(q)*d,y+Math.sin(q)*d*.75+u*u*45,3.5+rnd(i,2)*4,q+u*8+i,1-seg(u,.7,1.55),i%4?'#2ecc71':'#ff4d5e')}
      for(let i=0;i<14;i++){const q=i*.449+c.seed,r=h*(.35+rnd(i,8)*.6),px=x+Math.cos(q)*r,py=y+Math.sin(q)*r*.75,al=(1-seg(u,.8,1.6))*(Math.random()<.6);zap(px,py,px+(Math.random()-.5)*44,py+(Math.random()-.5)*30,1.3,al)}
      ctx.fillStyle=`rgba(255,200,210,${.42*(1-seg(u,0,.15))})`;ctx.fillRect(x-1100,y-800,2200,1600)}}
  // ---- đánh thường: vung cung điện đỏ ----
  f.swings=f.swings.filter(s=>now-s.t0<520);
  for(const s of f.swings){const t=(now-s.t0)/1000,R=120,a0=-2*s.flip,a1=1.8*s.flip,wind=seg(t,0,.1),k=out(seg(t,.1,.22)),al=1-seg(t,.27,.52),head=a0+(a1-a0)*k-(.25*s.flip)*wind*(1-k),tail=a0+(a1-a0)*out(seg(t,.17,.42));
    if(t>.12&&t<.3)shake=Math.max(shake,(1-(t-.12)/.18)*5);
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(s.a);
    if(t<.12)puff(Math.cos(a0)*55,Math.sin(a0)*55,30,'255,40,70',wind);
    if(Math.abs(head-tail)>.04){arcBlade(R+10,tail,head,50,'170,0,35',al*.45);arcBlade(R,tail,head,36,'255,40,65',al*.9);arcBlade(R-3,tail,head,13,'255,235,238',al);arcBlade(R+17,tail,head,7,'60,255,135',al*.85);
      let px=null,py;for(let i=0;i<=8;i++){const q=tail+(head-tail)*i/8,d=R+(Math.random()-.5)*30,bx=Math.cos(q)*d,by=Math.sin(q)*d;if(px!==null)zap(px,py,bx,by,1.8,al);px=bx;py=by;if(i%3===1)zap(bx,by,Math.cos(q)*(d+38),Math.sin(q)*(d+38),1.4,al*(Math.random()<.8));if(i%2===0)bulb(Math.cos(q)*(R+6),Math.sin(q)*(R+6),i,now,2.2,al)}}
    // lưỡi đao
    ctx.save();ctx.rotate(head);ctx.globalAlpha=al;for(const [col,g] of [['#ff2e3e',3],['#ffffff',-2]]){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(18,-6-g);ctx.lineTo(R-18,-9-g);ctx.lineTo(R+8+g,0);ctx.lineTo(R-26,8+g);ctx.lineTo(18,6+g);ctx.fill()}ctx.fillStyle='#2ecc71';ctx.fillRect(14,-13,6,26);ctx.restore();
    for(let i=0;i<14;i++){const q=a0+(a1-a0)*rnd(i,s.seed),d=R-30+rnd(i,3)*30+out(seg(t,.14,.5))*55;leaf(Math.cos(q)*d,Math.sin(q)*d,3+rnd(i,2)*3,q+t*11+i,al*seg(t,.14,.2),i%4?'#2ecc71':'#ff4d5e')}
    ctx.restore()}
  // điện giật trên quái
  f.hits=f.hits.filter(h=>now-h.t0<330);
  for(const h of f.hits){const t=(now-h.t0)/1000;if(t<0)continue;const al=1-seg(t,.1,.33);puff(h.x,h.y,26,'255,45,75',al);for(let i=0;i<4;i++){const q=rnd(i,h.seed)*6.28;zap(h.x,h.y,h.x+Math.cos(q)*(20+t*70),h.y+Math.sin(q)*(20+t*70),1.5,al)}}
  ctx.restore();
  if(shake>.3){canvas.style.transform=`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`;f.shaking=true}else if(f.shaking){canvas.style.transform='';f.shaking=false}}
const companionBaseHoyo=drawCompanion;drawCompanion=function(ts){companionBaseHoyo(ts);drawHoyo()};

// ===== YOSI: SÀN BĂNG + NỔ BĂNG (v70) =====
const yosiSeen=new WeakMap();
function yosiT(o){let v=yosiSeen.get(o);if(!v)yosiSeen.set(o,v={t0:performance.now(),seed:Math.random()*99});return v}
function iceBurst(x,y,R,u,seed,deep){u=Math.max(0,u);if(u>=1)return;const a=1-u,k=out(u);
  puff(x,y,R*(.6+k*.7),deep?'50,110,230':'120,200,255',a*.85);puff(x,y,R*.55,'240,252,255',1-seg(u,0,.35));
  ctx.strokeStyle=`rgba(215,245,255,${a})`;ctx.lineWidth=7*a+1;ctx.beginPath();ctx.ellipse(x,y,R*k*1.15,R*k*.85,0,0,6.29);ctx.stroke();
  for(let i=0;i<12;i++){const q=i*.524+rnd(i,seed),d=R*(.2+k*(.6+rnd(i,2)*.5));ctx.globalAlpha=a;crystal(x+Math.cos(q)*d,y+Math.sin(q)*d*.75,(R*.22+rnd(i,3)*8)*(1-u*.5),deep&&i%2?'#3f78e0':'#c8efff',q+1.57)}
  ctx.globalAlpha=1;for(let i=0;i<18;i++){const q=rnd(i,seed)*6.28,d=k*R*(.5+rnd(i,4));puff(x+Math.cos(q)*d,y+Math.sin(q)*d*.75-18*u,3+rnd(i,5)*4,'225,248,255',a)}
  for(let i=0;i<7;i++){const q=i*.9+seed;puff(x+Math.cos(q)*R*k*.8,y+Math.sin(q)*R*k*.6-u*14,R*.3,'200,230,255',a*.35)}}
// gai băng: mặt sáng + mặt tối, chĩa theo góc a
function iceSpike(x,y,a,len,w,lit,dark){const c=Math.cos(a),n=Math.sin(a),tx=x+c*len,ty=y+n*len,mx=x+c*len*.35,my=y+n*len*.35;
  ctx.fillStyle=lit;ctx.beginPath();ctx.moveTo(x-n*w*.6,y+c*w*.6);ctx.lineTo(mx-n*w,my+c*w);ctx.lineTo(tx,ty);ctx.lineTo(x,y);ctx.fill();
  ctx.fillStyle=dark;ctx.beginPath();ctx.moveTo(x+n*w*.6,y-c*w*.6);ctx.lineTo(mx+n*w,my-c*w);ctx.lineTo(tx,ty);ctx.lineTo(x,y);ctx.fill()}
function iceFloor(F,now){const s=yosiT(F),t=(now-s.t0)/1000,al=Math.max(0,Math.min(1,t/.25,(F.until-now)/600)),x=F.x,y=F.y,R=F.r,w=!!ev.woke,sd=s.seed,N=Math.max(36,Math.round(R/6));
  if(al<=0)return;const rim=i=>{const q=i/N*6.283,r=R*(1+(rnd(i%N,sd)-.5)*.13+(rnd((i%N)*3,sd+2)-.5)*.05);return [x+Math.cos(q)*r,y+Math.sin(q)*r,q]};
  const path=()=>{ctx.beginPath();for(let i=0;i<N;i++){const p=rim(i);ctx[i?'lineTo':'moveTo'](p[0],p[1])}ctx.closePath()};
  ctx.globalAlpha=al;const g=ctx.createRadialGradient(x,y,0,x,y,R*1.08);
  if(w){g.addColorStop(0,'rgba(28,62,150,.5)');g.addColorStop(.6,'rgba(18,48,128,.55)');g.addColorStop(1,'rgba(70,140,235,.62)')}
  else{g.addColorStop(0,'rgba(190,232,255,.2)');g.addColorStop(.6,'rgba(160,215,250,.2)');g.addColorStop(1,'rgba(235,250,255,.46)')}
  ctx.fillStyle=g;path();ctx.fill();ctx.lineJoin='miter';ctx.strokeStyle=w?'rgba(120,205,255,.9)':'rgba(235,250,255,.85)';ctx.lineWidth=w?4:2.5;ctx.setLineDash([R*.22,9,R*.07,13]);ctx.stroke();ctx.setLineDash([]);
  // mảng băng + vết nứt rải khắp sàn
  for(let i=0;i<14;i++){const q=rnd(i,sd+5)*6.283,d=Math.sqrt(rnd(i,sd+6))*R*.82,px=x+Math.cos(q)*d,py=y+Math.sin(q)*d,z=18+rnd(i,sd+7)*R*.11;
    ctx.fillStyle=w?'rgba(90,160,245,.16)':'rgba(245,253,255,.11)';ctx.beginPath();for(let j=0;j<6;j++){const a=j*1.047+rnd(i*6+j,sd)*.7,r=z*(.6+rnd(i*9+j,sd)*.8);ctx[j?'lineTo':'moveTo'](px+Math.cos(a)*r,py+Math.sin(a)*r)}ctx.closePath();ctx.fill();
    ctx.strokeStyle=w?`rgba(110,225,255,${.55+.3*Math.sin(now/260+i)})`:'rgba(255,255,255,.45)';ctx.lineWidth=w?2:1.1;ctx.beginPath();let cx=px,cy=py,a=rnd(i,sd+8)*6.283;ctx.moveTo(cx,cy);for(let j=0;j<4;j++){a+=(rnd(i*4+j,sd+9)-.5)*1.5;const l=10+rnd(i*4+j,sd)*22;cx+=Math.cos(a)*l;cy+=Math.sin(a)*l;ctx.lineTo(cx,cy)}ctx.stroke()}
  // gai theo hình vẽ: cụm gai dài toả ra ở rìa, mảnh băng xé dọc trong sàn, mảnh vụn văng ngoài
  const lit=w?'#9ad8ff':'#f4fcff',dark=w?'#1c48a8':'#8fc4ec',rise=out(seg(t,0,.45)),S2=w?1.18:.82;
  const blade=(bx,by,a,l,wd)=>{if(l<2)return;iceSpike(bx,by,a,l,wd,lit,dark);ctx.strokeStyle=w?'rgba(200,240,255,.85)':'rgba(110,165,215,.8)';ctx.lineWidth=1;const c=Math.cos(a),n=Math.sin(a),mx=bx+c*l*.35,my=by+n*l*.35;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(mx-n*wd,my+c*wd);ctx.lineTo(bx+c*l,by+n*l);ctx.lineTo(mx+n*wd,my-c*wd);ctx.closePath();ctx.moveTo(bx,by);ctx.lineTo(bx+c*l,by+n*l);ctx.stroke()};
  // mảnh băng dài nằm trong sàn, chĩa ra ngoài
  ctx.globalAlpha=al*.8;for(let i=0;i<26;i++){const q=i*.2417+rnd(i,sd+30)*.5,d=R*(.22+rnd(i,sd+31)*.55),l=R*(.1+rnd(i,sd+32)*.22)*S2*rise;blade(x+Math.cos(q)*d,y+Math.sin(q)*d,q+(rnd(i,sd+33)-.5)*.3,l,3+rnd(i,sd+34)*4.5)}
  ctx.globalAlpha=al;
  // gai vừa dọc viền
  for(let i=0;i<22;i++){const q=i*.2856+rnd(i,sd+40)*.2,r=R*(.9+rnd(i,sd+41)*.06),l=R*(.13+rnd(i,sd+42)*.12)*S2*rise,px=x+Math.cos(q)*r,py=y+Math.sin(q)*r;blade(px,py,q+(rnd(i,sd+43)-.5)*.6,l,l*.11);blade(px,py,q+(i%2?.55:-.55),l*.55,l*.08)}
  // cụm gai lớn
  const K=w?8:6;for(let i=0;i<K;i++){const q=i*6.283/K+.45+(rnd(i,sd+50)-.5)*.45,c=Math.cos(q),n=Math.sin(q),px=x+c*R*.87,py=y+n*R*.87,L=R*(.34+rnd(i,sd+51)*.22)*S2*rise,side=i%2?1:-1;
    blade(px-n*side*L*.16,py+c*side*L*.16,q+side*.62,L*.5,L*.075);blade(px+n*side*L*.14,py-c*side*L*.14,q-side*.38,L*.66,L*.08);blade(px,py,q+side*.06,L,L*.11);
    blade(px+c*6,py+n*6,q+side*1.75,L*.34,L*.05);blade(px+c*6,py+n*6,q-side*1.6,L*.24,L*.045)}
  // mảnh vụn văng ngoài rìa
  for(let i=0;i<12;i++){const q=i*.5236+rnd(i,sd+60)*.4,r=R*(1.14+rnd(i,sd+61)*.2),l=R*(.05+rnd(i,sd+62)*.08)*S2*rise,a=q+1.57+(rnd(i,sd+63)-.5)*.8;blade(x+Math.cos(q)*r,y+Math.sin(q)*r,a,l,l*.14)}
  // hơi băng
  const n=w?34:9;for(let i=0;i<n;i++){const k=(t*(w?.32:.2)+rnd(i,sd+20))%1,q=rnd(i,sd+21)*6.283+t*.08,d=R*(i%2?.92+k*.18:rnd(i,sd+22)*.85);
    puff(x+Math.cos(q)*d,y+Math.sin(q)*d-k*(w?34:14),(w?34:24)+k*(w?36:14),w?(i%3?'190,220,255':'90,140,235'):'230,246,255',Math.sin(k*3.14)*(w?.42:.2)*al)}
  for(let i=0;i<(w?40:18);i++){const k=(t*.45+rnd(i,sd))%1,q=rnd(i,4)*6.283,d=Math.sqrt(rnd(i,5))*R;puff(x+Math.cos(q)*d+Math.sin(t*2+i)*5,y+Math.sin(q)*d-k*40,w?3:2.2,'255,255,255',Math.sin(k*3.14)*al)}
  ctx.globalAlpha=1}
function drawYosi(){if(!ctx)return;const now=performance.now(),F=ev.floor;ctx.save();ctx.shadowBlur=0;
  if(F&&now<F.until)iceFloor(F,now);
  for(const f of ev.pfx||[])if(f.k==='boom'){const s=yosiT(f);iceBurst(f.x,f.y,f.woke?78:58,(now-s.t0)/480,s.seed,f.woke)}
  ctx.restore()}
const companionBaseYosi=drawCompanion;drawCompanion=function(ts){companionBaseYosi(ts);drawYosi()};

// ===== SEN: REWORK HIỆU ỨNG (v73) =====
function senFx(){return ev.sen||(ev.sen={casts:[],fans:[]})}
function senFan(){const f=senFx();f.fans.push({t0:performance.now(),seed:Math.random()*99});if(f.fans.length>2)f.fans.shift()}
SKILLS.SEN=c=>{const x=c.p.x,y=c.p.y,d=c.sk*3.5,spots=[0,1,2].map(i=>{const a=-Math.PI/2+i*Math.PI*2/3;return [c.x+Math.cos(a)*5*M,c.y+Math.sin(a)*5*M]});
  senFx().casts.push({t0:performance.now(),x,y,spots,seed:Math.random()*99});
  later(2.5,()=>{for(const [px,py] of spots){for(const e of box(px,py,14)){stun(e,2);damageEnemy(e,d,'#f6d98b')}
    zone(5,1,()=>{for(const e of box(px,py,10)){slow(e,1.2,.2);weak(e,1.2,.1)}if(Math.abs(c.p.x-px)<=5*M&&Math.abs(c.p.y-py)<=5*M)healPlayer(c.p.maxHp*.005,'Hồ tiên')})}})};
// quạt xoè: nan vàng, giấy đỏ son
function senFanShape(R,open,a){if(a<=0||open<=0)return;const h=1.35*open,a0=-1.5708-h,a1=-1.5708+h;ctx.globalAlpha=Math.min(1,a);
  ctx.fillStyle='#c93b4a';ctx.beginPath();ctx.arc(0,0,R,a0,a1);ctx.arc(0,0,R*.42,a1,a0,true);ctx.fill();ctx.strokeStyle='#ffd76a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,R,a0,a1);ctx.stroke();
  ctx.lineWidth=1.6;for(let i=0;i<=10;i++){const q=a0+(a1-a0)*i/10;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(q)*R,Math.sin(q)*R);ctx.stroke()}
  ctx.fillStyle='#fff0c4';for(let i=1;i<10;i+=2){const q=a0+(a1-a0)*i/10;ctx.beginPath();ctx.arc(Math.cos(q)*R*.72,Math.sin(q)*R*.72,2.6,0,6.29);ctx.fill()}ctx.globalAlpha=1}
function senBagua(x,y,R,rot,a){if(a<=0||R<8)return;ctx.save();ctx.translate(x,y);ctx.globalAlpha=Math.min(1,a);ctx.strokeStyle='#ffd76a';ctx.lineWidth=2.5;
  for(const r of [R,R*.86,R*.34]){ctx.beginPath();ctx.arc(0,0,r,0,6.29);ctx.stroke()}ctx.save();ctx.rotate(rot);for(let i=0;i<8;i++){ctx.rotate(.7854);ctx.beginPath();ctx.moveTo(R*.34,0);ctx.lineTo(R*.6,0);ctx.stroke();ctx.fillStyle='#ffe9a8';for(let j=0;j<3;j++){const br=(i>>j)&1,px=R*(.66+j*.065),w=R*.1;if(br){ctx.fillRect(px,-w,R*.035,w*.8);ctx.fillRect(px,w*.2,R*.035,w*.8)}else ctx.fillRect(px,-w,R*.035,w*2)}}ctx.restore();ctx.restore()}
function senPagoda(x,y,s,a){if(a<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.globalAlpha=Math.min(1,a);
  ctx.fillStyle='#8a6a2a';ctx.fillRect(-30,8,60,8);let yy=8;
  for(let i=0;i<5;i++){const w=23-i*3.2,h=15-i;ctx.fillStyle=i%2?'#e8c56a':'#fbe3a0';ctx.fillRect(-w,yy-h,w*2,h);ctx.fillStyle='#7b2430';ctx.fillRect(-3,yy-h+3,6,h-4);yy-=h;
    ctx.fillStyle='#b5303f';ctx.beginPath();ctx.moveTo(-w-14,yy-2);ctx.quadraticCurveTo(-w-3,yy+1,-w,yy+3);ctx.lineTo(w,yy+3);ctx.quadraticCurveTo(w+3,yy+1,w+14,yy-2);ctx.quadraticCurveTo(w,yy-4,w-5,yy-8);ctx.lineTo(-w+5,yy-8);ctx.quadraticCurveTo(-w,yy-4,-w-14,yy-2);ctx.fill();ctx.strokeStyle='#ffd76a';ctx.lineWidth=1.5;ctx.stroke();yy-=7}
  ctx.fillStyle='#ffd76a';ctx.fillRect(-1.5,yy-16,3,16);for(const [dy,r] of [[4,4.5],[11,3.2],[17,2.2]]){ctx.beginPath();ctx.arc(0,yy-dy,r,0,6.29);ctx.fill()}ctx.restore();puff(x,y+(yy-17)*s,16*s,'255,235,150',a)}
function senLotus(x,y,s,rot,a){if(a<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(s,s*.65);ctx.rotate(rot);ctx.globalAlpha=Math.min(1,a);for(const [n,l,col] of [[8,13,'#ff9ec4'],[5,8,'#ffd3e6']]){ctx.fillStyle=col;for(let i=0;i<n;i++){ctx.rotate(6.283/n);ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(l*.5,-l*.45,l,0);ctx.quadraticCurveTo(l*.5,l*.45,0,0);ctx.fill()}}ctx.fillStyle='#ffd76a';ctx.beginPath();ctx.arc(0,0,3,0,6.29);ctx.fill();ctx.restore()}
function drawSen(){if(!ctx||!ev.sen)return;const f=ev.sen,now=performance.now(),p=S.player;let shake=0;ctx.save();ctx.shadowBlur=0;
  f.casts=f.casts.filter(c=>now-c.t0<8300);
  for(const c of f.casts){const t=(now-c.t0)/1000,u=t-2.5,R=15*M;
    if(u<0){const ch=seg(t,0,2.5);ctx.fillStyle=`rgba(40,20,0,${.3*seg(t,0,.5)})`;ctx.fillRect(c.x-1100,c.y-800,2200,1600);
      puff(c.x,c.y,R*.9,'255,205,80',.18+.2*ch);senBagua(c.x,c.y,R*out(seg(t,0,.8)),t*.5,.35+.55*ch);
      ctx.save();ctx.translate(c.x,c.y-24-14*out(seg(t,0,1)));senFanShape(52,out(seg(t,.1,.9)),1-seg(t,2.25,2.5));ctx.restore();
      for(const [px,py] of c.spots){const k=seg(t,.7,1.6);senBagua(px,py,46*k,-t*2,k);ctx.fillStyle=`rgba(255,215,110,${.28*seg(t,1.2,2.4)})`;ctx.fillRect(px-14*ch,py-420,28*ch,420)}
      for(let i=0;i<30;i++){const k=(t*.6+rnd(i,c.seed))%1,q=rnd(i,3)*6.28,r=rnd(i,4)*R;puff(c.x+Math.cos(q)*r,c.y+Math.sin(q)*r-k*60,3,'255,230,140',Math.sin(k*3.14)*ch)}}
    else{const al=1-seg(u,5,5.7);if(u<.4)shake=Math.max(shake,(1-u/.4)*(u>.18?9:0));
      for(let n=0;n<3;n++){const [px,py]=c.spots[n],land=seg(u,0,.2),v=seg(u,.2,.9),r=5*M;
        const L=out(seg(u,.2,.7));if(L>0){ctx.fillStyle=`rgba(70,215,190,${.2*al})`;ctx.beginPath();ctx.ellipse(px,py+10,r*L,r*.72*L,0,0,6.29);ctx.fill();ctx.strokeStyle=`rgba(255,225,130,${.8*al})`;ctx.lineWidth=2.5;ctx.stroke();
          for(let j=0;j<3;j++){const k=(u*.45+j/3)%1;ctx.strokeStyle=`rgba(200,255,240,${(1-k)*.6*al})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(px,py+10,r*k,r*.72*k,0,0,6.29);ctx.stroke()}
          for(let j=0;j<5;j++){const q=j*1.257+n+u*.12,d=r*(.6+rnd(j+n*5,c.seed)*.28);senLotus(px+Math.cos(q)*d,py+10+Math.sin(q)*d*.72,.95,u*.4+j,al*seg(u,.3+j*.08,.6+j*.08))}
          for(let j=0;j<12;j++){const k=(u*.55+rnd(j,n+c.seed))%1,q=rnd(j,n+2)*6.28,d=rnd(j,n+4)*r*.9;puff(px+Math.cos(q)*d,py+Math.sin(q)*d*.72-k*55,3+rnd(j,1)*2,j%2?'255,235,150':'140,255,220',Math.sin(k*3.14)*al)}}
        puff(px,py-30,70,'255,205,80',.45*al*land);senPagoda(px,py-300*(1-land*land),1.15,al);
        if(v>0&&v<1){ctx.strokeStyle=`rgba(255,220,120,${1-v})`;ctx.lineWidth=8*(1-v)+1;ctx.beginPath();ctx.ellipse(px,py+12,out(v)*7*M*1.25,out(v)*7*M*.95,0,0,6.29);ctx.stroke();for(let j=0;j<10;j++){const q=j*.628+n,d=out(v)*7*M*1.1;puff(px+Math.cos(q)*d,py+12+Math.sin(q)*d*.6,10,'235,215,170',(1-v)*.8)}}
        if(u>.15&&u<.55)puff(px,py,7*M,'255,245,200',1-seg(u,.2,.55))}}}
  // quạt gió mỗi 5s
  f.fans=f.fans.filter(s=>now-s.t0<900);
  for(const s of f.fans){const t=(now-s.t0)/1000,al=1-seg(t,.5,.85),k=out(seg(t,.08,.55)),R=5*M;ctx.save();ctx.translate(p.x,p.y);
    ctx.save();ctx.rotate(-2.4+k*9);ctx.translate(0,-8);senFanShape(62,out(seg(t,0,.16)),al);ctx.restore();
    for(let j=0;j<3;j++){const head=-2.4+k*9+j*2.094,len=2.3*(1-seg(t,.4,.8)),r=26+k*(R+8-26)+j*6;if(len>.05){arcBlade(r,head-len,head,17,'255,205,90',al*.55);arcBlade(r-2,head-len*.8,head,8,'255,250,220',al*.95)}}
    const v=seg(t,.1,.6);if(v>0&&v<1){ctx.strokeStyle=`rgba(255,225,130,${1-v})`;ctx.lineWidth=3;ctx.strokeRect(-R*out(v),-R*out(v),R*2*out(v),R*2*out(v))}
    for(let i=0;i<22;i++){const q=rnd(i,s.seed)*6.28+k*3,d=18+out(seg(t,.05,.75))*(30+rnd(i,3)*R);leaf(Math.cos(q)*d,Math.sin(q)*d,3+rnd(i,2)*2.5,q+1.6+t*8,al,i%3?'#ffd76a':'#ff9ec4')}
    ctx.restore()}
  ctx.restore();
  if(shake>.3){canvas.style.transform=`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`;f.shaking=true}else if(f.shaking){canvas.style.transform='';f.shaking=false}}
const companionBaseSen=drawCompanion;drawCompanion=function(ts){companionBaseSen(ts);drawSen()};

// ===== VERYALIA: REWORK HIỆU ỨNG (v75) =====
function veryFx(){return ev.very||(ev.very={casts:[],swings:[],n:0})}
function verySwing(dir){const f=veryFx();f.swings.push({t0:performance.now(),a:Math.atan2(dir.y,dir.x),flip:++f.n%2?1:-1,seed:Math.random()*99});if(f.swings.length>2)f.swings.shift()}
SKILLS.VERYALIA=c=>{const x=c.x,y=c.y;veryFx().casts.push({t0:performance.now(),x,y,seed:Math.random()*99});
  later(.45,()=>{const l=box(x,y,7);for(const e of l){damageEnemy(e,c.sk*3.75,'#ff526f');dot(e,'hellfire',{t:3,max:.02*burnAmp(),color:'#ff526f'})}if(l.length)zone(6,2,()=>healPlayer(c.p.maxHp*.01*l.length,'Veryalia'));
    zone(3,.75,()=>{for(const e of box(x,y,7)){slow(e,1,.3);weak(e,1,.15);stun(e,.3)}})})};
function redFire(x,y,h,i,a){if(a<=0||h<3)return;const t=performance.now()/1000,sw=Math.sin(t*9+i*2.3)*h*.22,hh=h*(1+Math.sin(t*13+i*5)*.16);
  puff(x,y-hh*.3,hh*.75,'200,0,20',a*.55);
  for(const [w,k,col] of [[.42,1,'150,0,18'],[.3,.8,'255,20,30'],[.15,.55,'255,140,90']]){const g=ctx.createLinearGradient(x,y+2,x,y-hh*k);g.addColorStop(0,`rgba(${col},${a})`);g.addColorStop(.55,`rgba(${col},${a*.75})`);g.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x+sw*k,y-hh*k);ctx.bezierCurveTo(x-w*h*.3,y-hh*k*.55,x-w*h*1.5,y-hh*k*.3,x,y+w*h*.45);ctx.bezierCurveTo(x+w*h*1.5,y-hh*k*.3,x+w*h*.3+sw,y-hh*k*.6,x+sw*k,y-hh*k);ctx.fill()}}
function veryTrident(a){if(a<=0)return;const o=ctx.globalCompositeOperation;ctx.globalCompositeOperation='lighter';puff(0,-8,46,'220,0,28',a*.8);puff(0,-52,30,'160,0,20',a*.7);ctx.globalCompositeOperation=o;ctx.globalAlpha=Math.min(1,a);
  const g=ctx.createLinearGradient(-26,0,26,0);g.addColorStop(0,'#8a0010');g.addColorStop(.3,'#ff1028');g.addColorStop(.5,'#ffc0a8');g.addColorStop(.7,'#ff1028');g.addColorStop(1,'#70000c');ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(-3,-108);ctx.lineTo(3,-108);ctx.lineTo(4,-34);
  ctx.bezierCurveTo(18,-34,26,-28,24,-6);ctx.lineTo(33,-12);ctx.quadraticCurveTo(27,4,27,24);ctx.quadraticCurveTo(20,4,17,-4);ctx.bezierCurveTo(18,-20,14,-23,6,-22);
  ctx.lineTo(5,-8);ctx.lineTo(13,-2);ctx.quadraticCurveTo(4,14,0,40);ctx.quadraticCurveTo(-4,14,-13,-2);ctx.lineTo(-5,-8);ctx.lineTo(-6,-22);
  ctx.bezierCurveTo(-14,-23,-18,-20,-17,-4);ctx.quadraticCurveTo(-20,4,-27,24);ctx.quadraticCurveTo(-27,4,-33,-12);ctx.lineTo(-24,-6);ctx.bezierCurveTo(-26,-28,-18,-34,-4,-34);ctx.closePath();ctx.fill();ctx.strokeStyle='rgba(20,0,3,.85)';ctx.lineWidth=2.5;ctx.stroke();
  ctx.fillStyle='#fff0e8';ctx.beginPath();ctx.moveTo(-1,-104);ctx.lineTo(1,-104);ctx.lineTo(0,36);ctx.fill();ctx.globalAlpha=1}
function veryWings(x,y,open,a){if(a<=0||open<=0)return;for(const s of [-1,1]){ctx.save();ctx.translate(x+s*7,y-10);ctx.scale(s*open*1.15,(.6+.4*open)*1.15);
  const g=ctx.createRadialGradient(8,-8,4,30,-14,70);g.addColorStop(0,`rgba(235,10,35,${a*.95})`);g.addColorStop(.55,`rgba(120,0,16,${a*.85})`);g.addColorStop(1,`rgba(35,0,6,${a*.15})`);ctx.fillStyle=g;
  ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(16,-40,48,-58,90,-48);ctx.quadraticCurveTo(70,-34,76,-6);ctx.quadraticCurveTo(58,-22,50,12);ctx.quadraticCurveTo(38,-8,24,24);ctx.quadraticCurveTo(18,2,0,10);ctx.fill();ctx.restore()}}
function veryStreak(x,y,q,d,l,w,a){if(a<=0)return;const c=Math.cos(q),n=Math.sin(q)*.8;ctx.strokeStyle=`rgba(255,45,45,${Math.min(1,a)})`;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+c*d,y+n*d);ctx.lineTo(x+c*(d+l),y+n*(d+l));ctx.stroke()}
function drawVery(){if(!ctx||!ev.very)return;const f=ev.very,now=performance.now(),p=S.player;let shake=0;ctx.save();ctx.shadowBlur=0;
  const add=v=>ctx.globalCompositeOperation=v?'lighter':'source-over';
  f.casts=f.casts.filter(c=>now-c.t0<3900);
  for(const c of f.casts){const t=(now-c.t0)/1000,x=c.x,y=c.y,R=3.5*M,u=t-.45,al=1-seg(u,2.6,3.4),in0=out(seg(t,0,.35));
    ctx.fillStyle=`rgba(52,0,6,${.55*seg(t,0,.2)*(1-seg(u,.6,1.3))})`;ctx.fillRect(x-1100,y-800,2200,1600);
    veryWings(p.x,p.y,out(seg(t,0,.3)),1-seg(t,.65,1.05));
    // vũng máu cháy xém
    puff(x,y,R*1.9*in0,'120,0,10',.85*al);puff(x,y,R*1.25*in0,'25,0,3',.9*al);
    add(true);puff(x,y,R*1.4*in0,'190,0,20',(.45+.2*Math.sin(t*8))*al);add(false);
    if(u<0){const d=seg(t,.14,.45);add(true);for(let i=0;i<34;i++){const k=(t*2.2+rnd(i,c.seed))%1,q=rnd(i,7)*6.28;veryStreak(x,y,q,(1-k)*(R+75),10+22*k,1+2.5*k,k*in0)}puff(x,y,15+50*d,'255,10,30',d);puff(x,y,5+14*d,'255,190,170',d);add(false);
      ctx.save();ctx.translate(x,y-22-330*(1-d*d*d));ctx.scale(1.5,1.5);add(true);const g=ctx.createLinearGradient(0,-200,0,0);g.addColorStop(0,'rgba(255,0,30,0)');g.addColorStop(1,`rgba(255,20,40,${.55*d})`);ctx.fillStyle=g;ctx.fillRect(-17,-200,34,200);add(false);veryTrident(seg(t,.12,.22));ctx.restore()}
    else{if(u<.45)shake=Math.max(shake,(1-u/.45)*13);
      add(true);
      for(let i=0;i<11;i++){const q=i*.571+rnd(i,c.seed)*.4;let px=x,py=y;const pts=[[x,y]];for(let j=1;j<=5;j++){const d=R*(1.05+rnd(i,2)*.6)*out(seg(u,0,.18))*j/5,w=q+(rnd(i*5+j,c.seed)-.5)*.55;pts.push([x+Math.cos(w)*d,y+Math.sin(w)*d*.8])}
        for(let j=1;j<pts.length;j++)for(const [lw,col,aa] of [[11,'170,0,15',.4],[4,'255,20,30',.85],[1.4,'255,160,130',1]]){ctx.strokeStyle=`rgba(${col},${aa*al})`;ctx.lineWidth=lw*(1-j/6.5);ctx.beginPath();ctx.moveTo(...pts[j-1]);ctx.lineTo(...pts[j]);ctx.stroke()}}
      add(false);
      const beat=1-seg(u%.75,0,.35),lf=[];for(let i=0;i<24;i++){const q=i*.2618+rnd(i,c.seed)*.5,d=R*(i%2?.92:.28+rnd(i,4)*.45);lf.push([x+Math.cos(q)*d,y+Math.sin(q)*d*.8,(i%2?30:20)+rnd(i,6)*26,i])}
      for(const [px,py,h,i] of lf.sort((a,b)=>a[1]-b[1]))redFire(px,py,h*(1+.45*beat+(1-seg(u,0,.6)))*out(seg(u,0,.15)),i,al);
      add(true);
      if(u<2.6){const v=(u%.75)/.75;for(const [lw,aa] of [[20,.22],[8,.45],[2,.9]]){ctx.strokeStyle=`rgba(255,25,35,${(1-v)*aa*al})`;ctx.lineWidth=lw*(1-v*.6);ctx.beginPath();ctx.ellipse(x,y,R*(.2+out(v)*1.25),R*(.2+out(v)*1.25)*.8,0,0,6.29);ctx.stroke()}}
      const col=1-seg(u,.12,.7);if(col>0){for(const [w,rgb,aa] of [[130,'140,0,15',.5],[70,'255,10,35',.75],[20,'255,200,185',1]]){const g=ctx.createLinearGradient(x-w*col/2-1,0,x+w*col/2+1,0);g.addColorStop(0,`rgba(${rgb},0)`);g.addColorStop(.5,`rgba(${rgb},${aa*col})`);g.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=g;ctx.fillRect(x-w*col/2,y-420,w*col,430)}}
      puff(x,y,R*3,'255,0,30',.9*(1-seg(u,.05,.8)));puff(x,y,R*1.6,'255,215,195',1-seg(u,0,.2));
      for(let i=0;i<36;i++){const q=rnd(i,c.seed)*6.28,v=out(seg(u,0,.5));veryStreak(x,y,q,20+v*R*(1+rnd(i,2)*2),(1-v)*40+3,3.5*(1-v)+1,1-seg(u,.15,.6))}
      for(let i=0;i<48;i++){const k=(u*.75+rnd(i,c.seed))%1,q=rnd(i,9)*6.28,d=rnd(i,4)*R*1.3;puff(x+Math.cos(q)*d+Math.sin(u*4+i)*6,y+Math.sin(q)*d*.8-k*110,3+rnd(i,2)*4,i%4?'255,20,30':'255,130,80',(1-k)*al)}
      add(false);
      for(let i=0;i<14;i++){const v=seg(u,0,.7),q=rnd(i,c.seed+3)*6.28,d=out(v)*R*(1.1+rnd(i,5)),px=x+Math.cos(q)*d,py=y+Math.sin(q)*d*.8-Math.sin(v*3.14)*(30+rnd(i,6)*40);if(v<1){ctx.save();ctx.translate(px,py);ctx.rotate(v*9+i);ctx.globalAlpha=1-v*v;ctx.fillStyle='#160003';ctx.beginPath();ctx.moveTo(-7,2);ctx.lineTo(0,-8);ctx.lineTo(8,4);ctx.fill();ctx.restore()}}
      ctx.save();ctx.translate(x,y-22);ctx.scale(1.5,1.5);veryTrident(1-seg(u,1.3,2));ctx.restore();
      for(let i=0;i<6;i++){const k=(u*.3+i/6)%1;puff(x+Math.sin(i*2.2+u)*R*.8,y-30-k*90,20+k*30,'25,0,4',.45*(1-k)*al)}
      ctx.fillStyle=`rgba(255,30,40,${.42*(1-seg(u,0,.18))})`;ctx.fillRect(x-1100,y-800,2200,1600)}}
  // passive: đinh ba quét, ba vệt vuốt máu
  f.swings=f.swings.filter(s=>now-s.t0<620);
  for(const s of f.swings){const t=(now-s.t0)/1000,R=3.7*M,a0=-1.7*s.flip,a1=1.7*s.flip,k=out(seg(t,.06,.19)),al=1-seg(t,.28,.6),head=a0+(a1-a0)*k,tail=a0+(a1-a0)*out(seg(t,.15,.48));
    if(t>.1&&t<.27)shake=Math.max(shake,5);
    ctx.save();ctx.translate(p.x,p.y);
    puff(0,0,42,'200,0,25',.55*al);ctx.rotate(s.a);
    if(Math.abs(head-tail)>.04){arcBlade(R+26,tail,head,58,'70,0,8',al*.75);add(true);for(const [dr,w] of [[25,19],[2,26],[-22,15]]){arcBlade(R+dr+3,tail,head,w*1.5,'150,0,18',al*.55);arcBlade(R+dr,tail,head,w,'255,12,30',al);arcBlade(R+dr-2,tail,head,w*.3,'255,185,160',al)}add(false)}
    add(true);for(let i=0;i<9;i++){const q=a0+(a1-a0)*(i+.5)/9;if((q-head)*s.flip<0){const d=R+10+seg(t,.1,.6)*30;redFire(Math.cos(q)*d,Math.sin(q)*d,(20+rnd(i,s.seed)*20)*al,i,al*.9)}}
    for(let i=0;i<26;i++){const q=a0+(a1-a0)*rnd(i,s.seed),v=out(seg(t,.12,.55)),d=R+v*(20+rnd(i,3)*70);ctx.strokeStyle=`rgba(255,${40+(i%3)*40},40,${al*seg(t,.1,.16)})`;ctx.lineWidth=1+rnd(i,2)*2;ctx.beginPath();ctx.moveTo(Math.cos(q)*d,Math.sin(q)*d);ctx.lineTo(Math.cos(q+.07*s.flip)*(d+14*(1-v)+3),Math.sin(q+.07*s.flip)*(d+14*(1-v)+3));ctx.stroke()}add(false);
    ctx.save();ctx.rotate(head);ctx.translate(34,0);ctx.rotate(-1.5708);ctx.scale(.75,.75);ctx.translate(0,28);veryTrident(al);ctx.restore();
    ctx.restore()}
  ctx.restore();
  if(shake>.3){canvas.style.transform=`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`;f.shaking=true}else if(f.shaking){canvas.style.transform='';f.shaking=false}}
const companionBaseVery=drawCompanion;drawCompanion=function(ts){companionBaseVery(ts);drawVery()};

// ===== ZEROS (Secret, v78) =====
function zsState(){return ev.zs||(ev.zs={sw:[],circles:[],bombs:[],sparks:[]})}
function zsCircle(a,r,life){zsState().circles.push({t0:performance.now(),a,r,life})}
function zsSword(o){zsState().sw.push({t0:performance.now(),trail:[],hit:new Set(),go:0,wait:0,speed:760,left:25*M,seed:Math.random()*99,...o})}
function zsSpark(x,y,big){const l=zsState().sparks;l.push({t0:performance.now(),x,y,big,seed:Math.random()*99});if(l.length>40)l.shift()}
function zsBomb(x,y,dmg){const b={t0:performance.now(),x,y,seed:Math.random()*99};zsState().bombs.push(b);later(.32,()=>{for(const e of box(x,y,7))petHit(e,dmg,'#ffd45a')})}
function zerosMelee(t,m){const p=S.player,a=Math.atan2(t.y-p.y,t.x-p.x),d=m*1.25,bd=m*1.5;zsCircle(a,24,.6);zsSword({x:p.x-Math.cos(a)*24,y:p.y-Math.sin(a)*24,a,left:20*M+24,wait:.12,onHit:e=>{petHit(e,d,'#ffd45a');if(Math.random()<.3)zsBomb(e.x,e.y,bd)}})}
SKILLS.ZEROS=c=>{const p=c.p,a=Math.atan2(c.dir.y,c.dir.x),d=c.sk*1.25;
  const list=enemies.filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<=25*M).sort((u,v)=>(v.boss?1:0)-(u.boss?1:0)||Math.hypot(u.x-p.x,u.y-p.y)-Math.hypot(v.x-p.x,v.y-p.y));
  zsCircle(a,105,1.6);floatText(p.x,p.y-55,'⚜️ THÁNH KIẾM TRẬN','#ffe48a');
  for(let i=0;i<10;i++){const k=(i-4.5)/4.5,side=a+1.5708;zsSword({x:p.x-Math.cos(a)*30+Math.cos(side)*k*115,y:p.y-Math.sin(a)*30+Math.sin(side)*k*115,a,target:list.length?list[i%list.length]:null,left:25*M+90,wait:.55+i*.05,speed:1100,big:true,onHit:e=>petHit(e,d,'#ffd45a')})}};
function zsMove(dt){const z=ev.zs;if(!z)return;const now=performance.now();
  for(const s of z.sw){const tg=s.target;if((now-s.t0)/1000<s.wait){if(tg&&enemies.includes(tg))s.a=Math.atan2(tg.y-s.y,tg.x-s.x);continue}if(s.left>0){s.go+=dt;
      const step=Math.min(s.left,s.speed*dt),ox=s.x,oy=s.y,cx=Math.cos(s.a),cy=Math.sin(s.a);s.x+=cx*step;s.y+=cy*step;s.left-=step;
      for(const e of [...enemies]){if(s.hit.has(e))continue;const k=Math.max(0,Math.min(step,(e.x-ox)*cx+(e.y-oy)*cy));if(Math.hypot(e.x-ox-cx*k,e.y-oy-cy*k)<=(s.big?14:12)+14+(e.boss?15:0)){s.hit.add(e);zsSpark(e.x,e.y);s.onHit(e)}}
      s.trail.push([s.x,s.y]);if(s.trail.length>13)s.trail.shift();if(s.left<=0)s.end=now}else s.trail.shift()}
  z.sw=z.sw.filter(s=>s.left>0||s.trail.length>1)}
const eventBaseZs=eventPassives;eventPassives=function(ts,dt){eventBaseZs(ts,dt);if(!gameOver)zsMove(dt)};
// kiếm vàng: mũi hướng +x, gốc ở giữa thân
function zsBlade(len,a){if(a<=0)return;ctx.globalAlpha=Math.min(1,a);const w=len*.085,g=ctx.createLinearGradient(0,-w,0,w);g.addColorStop(0,'#b97a0e');g.addColorStop(.42,'#ffe27a');g.addColorStop(.5,'#fffef0');g.addColorStop(.58,'#ffd04a');g.addColorStop(1,'#9a5f08');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(len*.55,0);ctx.lineTo(len*.36,-w);ctx.lineTo(-len*.18,-w*.85);ctx.lineTo(-len*.18,w*.85);ctx.lineTo(len*.36,w);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffcf3f';ctx.beginPath();ctx.moveTo(-len*.16,-w*3.2);ctx.quadraticCurveTo(-len*.2,-w,-len*.17,0);ctx.quadraticCurveTo(-len*.2,w,-len*.16,w*3.2);ctx.lineTo(-len*.25,w*1.2);ctx.lineTo(-len*.25,-w*1.2);ctx.closePath();ctx.fill();
  ctx.fillStyle='#6b4208';ctx.fillRect(-len*.4,-w*.45,len*.16,w*.9);ctx.fillStyle='#fff3c0';ctx.beginPath();ctx.arc(-len*.43,0,w*.8,0,6.29);ctx.fill();ctx.globalAlpha=1}
function zsStar(x,y,r,rot,a){if(a<=0||r<=0)return;ctx.fillStyle=`rgba(255,246,200,${Math.min(1,a)})`;ctx.beginPath();for(let i=0;i<8;i++){const q=rot+i*.7854,d=i%2?r*.14:r*(i%4?.55:1);ctx[i?'lineTo':'moveTo'](x+Math.cos(q)*d,y+Math.sin(q)*d)}ctx.closePath();ctx.fill()}
function zsRune(R,rot,a){if(a<=0||R<4)return;const ring=(r,w)=>{ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,0,r,0,6.29);ctx.stroke()};
  for(const [lw,col,aa] of [[3,'255,170,30',.35],[1,'255,240,170',1]]){ctx.strokeStyle=`rgba(${col},${a*aa})`;ring(R,lw*1.6);ring(R*.84,lw);ring(R*.42,lw);
    ctx.save();ctx.rotate(rot);for(const off of [0,.7854]){ctx.beginPath();for(let i=0;i<=4;i++){const q=off+i*1.5708;ctx[i?'lineTo':'moveTo'](Math.cos(q)*R*.84,Math.sin(q)*R*.84)}ctx.lineWidth=lw;ctx.stroke()}ctx.restore();
    ctx.save();ctx.rotate(-rot*1.6);ctx.lineWidth=lw;for(let i=0;i<12;i++){ctx.rotate(.5236);ctx.beginPath();ctx.moveTo(R*.89,0);ctx.lineTo(R*.97,0);ctx.moveTo(R*.93,-R*.035);ctx.lineTo(R*.93,R*.035);ctx.stroke()}for(let i=0;i<4;i++){ctx.rotate(1.5708);ctx.beginPath();ctx.moveTo(R*.1,0);ctx.lineTo(R*.4,0);ctx.stroke()}ctx.restore()}}
function drawZeros(){if(!ctx||!ev.zs)return;const z=ev.zs,now=performance.now(),p=S.player;let shake=0;ctx.save();ctx.shadowBlur=0;ctx.lineCap='round';const add=v=>ctx.globalCompositeOperation=v?'lighter':'source-over';
  // ấn ma thuật sau lưng
  z.circles=z.circles.filter(c=>(now-c.t0)/1000<c.life);
  for(const c of z.circles){const t=(now-c.t0)/1000,al=1-seg(t,c.life*.65,c.life),k=out(seg(t,0,.25)),off=c.r>40?34:24;ctx.save();ctx.translate(p.x-Math.cos(c.a)*off,p.y-Math.sin(c.a)*off-6);puff(0,0,c.r*1.5*k,'255,185,40',.5*al);
    const flat=.45+.55*Math.abs(Math.sin(c.a));ctx.scale(Math.max(.5,1-Math.abs(Math.cos(c.a))*.45),flat<1&&Math.abs(Math.cos(c.a))<.5?.6:1);add(true);zsRune(c.r*k,t*1.8,al);
    for(let i=0;i<(c.r>40?22:8);i++){const u=(t*1.2+rnd(i,3))%1,q=rnd(i,7)*6.28;zsStar(Math.cos(q)*c.r*k*(.5+u*.8),Math.sin(q)*c.r*k*(.5+u*.8)-u*14,2+rnd(i,2)*4,0,(1-u)*al)}add(false);ctx.restore()}
  // vòng ghim mục tiêu
  add(true);for(const e of new Set(z.sw.filter(s=>s.target&&(now-s.t0)/1000<s.wait).map(s=>s.target))){if(!enemies.includes(e))continue;const r=(e.r||14)+10+Math.sin(now/70)*2;ctx.save();ctx.translate(e.x,e.y);ctx.rotate(now/260);ctx.strokeStyle='rgba(255,225,110,.95)';ctx.lineWidth=2.5;for(let i=0;i<4;i++){ctx.rotate(1.5708);ctx.beginPath();ctx.arc(0,0,r,-.45,.45);ctx.moveTo(r+9,0);ctx.lineTo(r-5,0);ctx.stroke()}ctx.restore()}add(false);
  // kiếm bay + dòng chảy ánh sáng
  for(const s of z.sw){const age=(now-s.t0)/1000,len=s.big?52:46,fade=s.left>0?1:s.trail.length/13;
    add(true);if(s.trail.length>1)for(const [wd,col,aa] of [[s.big?17:14,'230,130,10',.3],[s.big?8:7,'255,200,50',.55],[2.4,'255,250,220',.95]]){for(let i=1;i<s.trail.length;i++){const k=i/(s.trail.length-1);ctx.strokeStyle=`rgba(${col},${aa*k*fade})`;ctx.lineWidth=wd*k;ctx.beginPath();ctx.moveTo(...s.trail[i-1]);ctx.lineTo(...s.trail[i]);ctx.stroke()}}
    for(const side of [-1,1]){ctx.strokeStyle=`rgba(255,225,120,${.6*fade})`;ctx.lineWidth=1.2;ctx.beginPath();s.trail.forEach(([px,py],i)=>{const w=Math.sin(i*.9-now/60+s.seed)*side*7*(1-i/s.trail.length+.2);ctx[i?'lineTo':'moveTo'](px-Math.sin(s.a)*w,py+Math.cos(s.a)*w)});ctx.stroke()}
    for(let i=0;i<s.trail.length;i+=3){const [px,py]=s.trail[i];zsStar(px+(rnd(i,s.seed)-.5)*16,py+(rnd(i+9,s.seed)-.5)*16,3+rnd(i,2)*3,now/200,fade*i/s.trail.length)}
    if(s.left>0){const born=out(seg(age,0,.18));puff(s.x,s.y,24,'255,190,40',.6*born);add(false);ctx.save();ctx.translate(s.x,s.y);ctx.rotate(s.a);zsBlade(len*born,born);ctx.restore();add(true);zsStar(s.x+Math.cos(s.a)*len*.5,s.y+Math.sin(s.a)*len*.5,9*born,now/150,born)}add(false)}
  // đại kiếm giáng xuống
  z.bombs=z.bombs.filter(b=>now-b.t0<1100);
  for(const b of z.bombs){const t=(now-b.t0)/1000,u=t-.32,R=3.5*M,x=b.x,y=b.y,al=1-seg(u,.3,.75);
    ctx.save();ctx.translate(x,y+4);ctx.scale(1,.7);add(true);zsRune(R*1.15*out(seg(t,0,.25)),t*3,al);add(false);ctx.restore();
    if(u<0){const d=seg(t,.04,.32),dy=-300*(1-d*d*d);add(true);const g=ctx.createLinearGradient(0,y+dy-190,0,y+dy);g.addColorStop(0,'rgba(255,200,40,0)');g.addColorStop(1,'rgba(255,220,100,.7)');ctx.fillStyle=g;ctx.fillRect(x-11,y+dy-190,22,170);puff(x,y+dy-50,60,'255,190,40',.7);add(false);ctx.save();ctx.translate(x,y+dy-62);ctx.rotate(1.5708);zsBlade(118,seg(t,0,.08));ctx.restore()}
    else{if(u<.25)shake=Math.max(shake,(1-u/.25)*7);ctx.save();ctx.translate(x,y-52);ctx.rotate(1.5708);zsBlade(118,1-seg(u,.3,.6));ctx.restore();add(true);
      const col=1-seg(u,.05,.45);if(col>0){const g=ctx.createLinearGradient(x-34,0,x+34,0);g.addColorStop(0,'rgba(255,180,30,0)');g.addColorStop(.5,`rgba(255,244,200,${col})`);g.addColorStop(1,'rgba(255,180,30,0)');ctx.fillStyle=g;ctx.fillRect(x-34,y-330,68,336)}
      puff(x,y,R*2,'255,185,30',.9*(1-seg(u,0,.55)));puff(x,y,R,'255,252,225',1-seg(u,0,.2));
      for(const [delay,w] of [[0,7],[.1,3]]){const v=seg(u,delay,delay+.45);if(v>0&&v<1){ctx.strokeStyle=`rgba(255,225,110,${1-v})`;ctx.lineWidth=w*(1-v)+1;ctx.beginPath();ctx.ellipse(x,y,out(v)*R*1.45,out(v)*R*1.05,0,0,6.29);ctx.stroke()}}
      for(let i=0;i<18;i++){const q=rnd(i,b.seed)*6.28,v=out(seg(u,0,.6)),d=v*R*(.8+rnd(i,3));zsStar(x+Math.cos(q)*d,y+Math.sin(q)*d*.75-v*22,4+rnd(i,2)*8,q,1-seg(u,.2,.7))}add(false)}}
  // hiệu ứng trúng
  z.sparks=z.sparks.filter(h=>now-h.t0<280);
  add(true);for(const h of z.sparks){const t=(now-h.t0)/1000,al=1-seg(t,.08,.28),r=out(seg(t,0,.12));puff(h.x,h.y,24,'255,200,50',al);zsStar(h.x,h.y,30*r,h.seed,al);ctx.strokeStyle=`rgba(255,235,150,${al})`;ctx.lineWidth=2.5;const q=h.seed;ctx.beginPath();ctx.moveTo(h.x-Math.cos(q)*26*r,h.y-Math.sin(q)*26*r);ctx.lineTo(h.x+Math.cos(q)*26*r,h.y+Math.sin(q)*26*r);ctx.stroke()}add(false);
  ctx.restore();
  if(shake>.3){canvas.style.transform=`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`;z.shaking=true}else if(z.shaking){canvas.style.transform='';z.shaking=false}}
const companionBaseZs=drawCompanion;drawCompanion=function(ts){companionBaseZs(ts);drawZeros()};

// ===== ATHEMY (Secret, v80) =====
function atState(){return ev.at||(ev.at={arrows:[],orbs:[],booms:[],bows:[]})}
function atBow(a,life){atState().bows.push({t0:performance.now(),a,life})}
function atMelee(t,m){const p=S.player,a=Math.atan2(t.y-p.y,t.x-p.x);atBow(a,.45);for(const off of [-.38,0,.38])atState().arrows.push({x:p.x,y:p.y,a:a+off,left:20*M,n:0,hit:new Set(),first:m*1.75,rest:m,trail:[]})}
SKILLS.ATHEMY=c=>{const p=c.p,a=Math.atan2(c.dir.y,c.dir.x),sk=c.sk;atBow(a,1);floatText(p.x,p.y-55,'🏹 PLASMA OVERDRIVE','#8fe6ff');
  later(.28,()=>atState().orbs.push({x:p.x,y:p.y,a,left:27*M,sk,held:new Set(),trail:[],seed:Math.random()*99}))};
function atMove(dt){const s=ev.at;if(!s)return;const now=performance.now();
  const sweep=(o,speed,rad,fn)=>{const step=Math.min(o.left,speed*dt),ox=o.x,oy=o.y,cx=Math.cos(o.a),cy=Math.sin(o.a);o.x+=cx*step;o.y+=cy*step;o.left-=step;for(const e of [...enemies]){const k=Math.max(0,Math.min(step,(e.x-ox)*cx+(e.y-oy)*cy));if(Math.hypot(e.x-ox-cx*k,e.y-oy-cy*k)<=rad+(e.boss?15:0))fn(e)}o.trail.push([o.x,o.y]);if(o.trail.length>10)o.trail.shift()};
  for(const w of s.arrows)sweep(w,900,22,e=>{if(w.hit.has(e)||w.n>=3)return;w.hit.add(e);petHit(e,w.n++?w.rest:w.first,'#6fd8ff');if(w.n>=3)w.left=0});
  s.arrows=s.arrows.filter(w=>w.left>0);
  for(const o of s.orbs){sweep(o,850,32,e=>{if(o.held.has(e))return;o.held.add(e);petHit(e,o.sk*1.5,'#6fd8ff')});
    let i=0;for(const e of o.held){if(!enemies.includes(e))continue;const q=i++*2.4+now/160,r=8+(i%3)*7;e.x=clampX(o.x+Math.cos(q)*r);e.y=clampY(o.y+Math.sin(q)*r);e.stun=Math.max(e.stun||0,.15)}
    if(o.left<=0){s.booms.push({t0:now,x:o.x,y:o.y,seed:o.seed});for(const e of box(o.x,o.y,10))petHit(e,o.sk*3,'#6fd8ff')}}
  s.orbs=s.orbs.filter(o=>o.left>0)}
const eventBaseAt=eventPassives;eventPassives=function(ts,dt){eventBaseAt(ts,dt);if(!gameOver)atMove(dt)};
function atHex(x,y,r,rot){ctx.beginPath();for(let i=0;i<=6;i++){const q=rot+i*1.0472;ctx[i?'lineTo':'moveTo'](x+Math.cos(q)*r,y+Math.sin(q)*r)}ctx.stroke()}
function atTrail(t,w){for(const [lw,col] of [[w*2.4,'20,110,255'],[w,'70,215,255'],[w*.3,'235,255,255']])for(let i=1;i<t.length;i++){const k=i/t.length;ctx.strokeStyle=`rgba(${col},${k*(lw>w?.35:.9)})`;ctx.lineWidth=lw*k;ctx.beginPath();ctx.moveTo(...t[i-1]);ctx.lineTo(...t[i]);ctx.stroke()}}
function atPoly(pts,fill){ctx.fillStyle=fill;ctx.beginPath();pts.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));ctx.closePath();ctx.fill()}
function atRing(x,y,rx,ry,rot,col,w,a){if(a<=0||rx<=0)return;for(const [lw,al] of [[w*3,.25],[w,1]]){ctx.strokeStyle=`rgba(${col},${a*al})`;ctx.lineWidth=lw;ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,6.29);ctx.stroke()}}
// cung cơ khí hologram: hai cánh gập, lõi năng lượng, dây laser
// cung cyber recurve: cánh cong liền khối, mũi cánh vểnh, dây laser phía sau
function atBowShape(t,life,big,al){const S2=big?1.25:.9,open=out(seg(t,0,big?.14:.06)),shot=big?.28:.08,pull=t<shot?seg(t,0,shot):Math.max(0,1-(t-shot)*9),H=54*open+8,bend=pull*7,tx=-6-bend;
  ctx.save();ctx.scale(S2,S2);const path=()=>{ctx.beginPath()};
  for(const s of [-1,1]){ctx.save();ctx.scale(1,s);
    // thân cánh
    const g=ctx.createLinearGradient(tx,H,24,0);g.addColorStop(0,`rgba(35,90,170,${al})`);g.addColorStop(.5,`rgba(16,34,72,${al})`);g.addColorStop(1,`rgba(30,60,115,${al})`);ctx.fillStyle=g;
    path();ctx.moveTo(27,6);ctx.bezierCurveTo(30,H*.42,14,H*.72,tx+4,H*.94);ctx.quadraticCurveTo(tx-3,H*1.05,tx+9,H*1.2);ctx.quadraticCurveTo(tx-9,H*1.13,tx-5,H*.93);ctx.bezierCurveTo(tx+6,H*.66,18,H*.42,16,8);ctx.closePath();ctx.fill();
    // viền năng lượng mặt trước
    for(const [lw,col] of [[7,`rgba(40,170,255,${al*.35})`],[2.4,`rgba(110,240,255,${al})`],[.8,`rgba(255,255,255,${al})`]]){ctx.strokeStyle=col;ctx.lineWidth=lw;path();ctx.moveTo(27,6);ctx.bezierCurveTo(30,H*.42,14,H*.72,tx+4,H*.94);ctx.quadraticCurveTo(tx-3,H*1.05,tx+9,H*1.2);ctx.stroke()}
    // khe đèn hồng + lưỡi phụ
    ctx.strokeStyle=`rgba(255,90,225,${al})`;ctx.lineWidth=1.8;path();ctx.moveTo(21,12);ctx.bezierCurveTo(22,H*.38,13,H*.6,3+tx*.6,H*.82);ctx.stroke();
    atPoly([[27,H*.3],[39,H*.62*open+4],[22,H*.55]],`rgba(120,240,255,${al*.7*open})`);
    ctx.fillStyle=`rgba(235,255,255,${al})`;path();ctx.arc(tx,H*.95,2.6,0,6.29);ctx.fill();ctx.restore()}
  // tay cầm + lõi
  atPoly([[30,0],[24,-10],[14,-9],[12,0],[14,9],[24,10]],`rgba(16,34,72,${al})`);ctx.strokeStyle=`rgba(110,240,255,${al})`;ctx.lineWidth=1.3;ctx.stroke();puff(21,0,11,'255,255,255',al*.95);ctx.lineWidth=1.4;atHex(21,0,7.5,t*7);
  const sx=tx-24*pull;for(const [lw,col] of [[5,`rgba(40,150,255,${al*.35})`],[1.3,`rgba(225,255,255,${al})`]]){ctx.strokeStyle=col;ctx.lineWidth=lw;path();ctx.moveTo(tx,-H*.95);ctx.lineTo(sx,0);ctx.lineTo(tx,H*.95);ctx.stroke()}
  if(t<shot){atPoly([[sx,-1.5],[34,-1.5],[34,-6],[50,0],[34,6],[34,1.5],[sx,1.5]],`rgba(215,255,255,${al})`);puff(36,0,8+22*pull,'60,190,255',al*pull)}else{const f=1-seg(t,shot,shot+.18);puff(36,0,48*f+8,'90,210,255',f);puff(36,0,20*f,'255,255,255',f)}
  ctx.restore()}
function drawAthemy(){if(!ctx||!ev.at)return;const s=ev.at,now=performance.now(),T=now/1000,p=S.player;let shake=0;ctx.save();ctx.shadowBlur=0;ctx.lineCap='round';ctx.lineJoin='round';
  const add=v=>ctx.globalCompositeOperation=v?'lighter':'source-over';s.paths=s.paths||[];
  for(const o of s.orbs){if(!o.vis){o.vis={o,x:o.x,y:o.y,a:o.a,rings:[],t0:now,end:0};s.paths.push(o.vis)}const v=o.vis;v.ex=o.x;v.ey=o.y;v.seen=now;const d=Math.hypot(o.x-v.x,o.y-v.y);while(v.rings.length*46<d){const q=v.rings.length*46+10;v.rings.push({x:v.x+Math.cos(v.a)*q,y:v.y+Math.sin(v.a)*q,t0:now})}}
  // rãnh plasma + vòng xung để lại
  s.paths=s.paths.filter(v=>now-v.seen<700);
  for(const v of s.paths){const al=1-seg((now-v.seen)/1000,0,.65),len=Math.hypot(v.ex-v.x,v.ey-v.y);if(len<2)continue;ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.a);
    const g=ctx.createLinearGradient(0,-34,0,34);g.addColorStop(0,'rgba(10,30,90,0)');g.addColorStop(.5,`rgba(10,45,120,${.75*al})`);g.addColorStop(1,'rgba(10,30,90,0)');ctx.fillStyle=g;ctx.fillRect(0,-34,len,68);add(true);
    for(const side of [-1,1]){ctx.strokeStyle=`rgba(80,220,255,${.9*al})`;ctx.lineWidth=2;ctx.setLineDash([16,7]);ctx.lineDashOffset=-T*220;ctx.beginPath();ctx.moveTo(0,side*19);ctx.lineTo(len,side*19);ctx.stroke()}ctx.setLineDash([]);
    for(const [ph,col] of [[0,'90,235,255'],[3.14,'255,90,225']]){ctx.strokeStyle=`rgba(${col},${.85*al})`;ctx.lineWidth=2.2;ctx.beginPath();for(let x=0;x<=len;x+=7){const w=Math.sin(x/17-T*22+ph)*20*Math.min(1,(len-x)/30+.2);ctx[x?'lineTo':'moveTo'](x,w)}ctx.stroke()}add(false);ctx.restore();
    add(true);for(const r of v.rings){const u=(now-r.t0)/450;if(u<1)atRing(r.x,r.y,6+u*12,20+u*40,v.a,'110,230,255',2.5*(1-u)+.5,1-u)}add(false)}
  // cung
  s.bows=s.bows.filter(b=>(now-b.t0)/1000<b.life);
  for(const b of s.bows){const t=(now-b.t0)/1000,al=1-seg(t,b.life*.65,b.life),big=b.life>.8;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(b.a);
    if(big){const c=seg(t,0,.28);if(t<.32){add(true);for(let i=0;i<22;i++){const k=(T*3+rnd(i,4))%1,q=rnd(i,9)*6.28,d=(1-k)*85+6;ctx.strokeStyle=`rgba(${i%4?'110,230,255':'255,110,230'},${k*c})`;ctx.lineWidth=1+2*k;ctx.beginPath();ctx.moveTo(48+Math.cos(q)*d,Math.sin(q)*d);ctx.lineTo(48+Math.cos(q)*(d+14*k),Math.sin(q)*(d+14*k));ctx.stroke()}
      for(let i=0;i<3;i++)atRing(72+i*26,0,5+i*2,26+i*7,0,'110,230,255',1.6,seg(t,i*.07,.2+i*.07));add(false)}
      ctx.strokeStyle=`rgba(120,235,255,${.55*al})`;ctx.lineWidth=1.5;ctx.setLineDash([10,8]);ctx.lineDashOffset=-T*160;for(const y of [-18,18]){ctx.beginPath();ctx.moveTo(60,y);ctx.lineTo(27*M*out(seg(t,0,.3)),y);ctx.stroke()}ctx.setLineDash([])}
    add(true);puff(16,0,big?58:36,'30,130,255',.5*al);add(false);atBowShape(t,b.life,big,al);ctx.restore()}
  add(true);
  // 3 tên melee
  for(const w of s.arrows){atTrail(w.trail,6);ctx.save();ctx.translate(w.x,w.y);ctx.rotate(w.a);
    for(let j=1;j<=3;j++){ctx.strokeStyle=`rgba(${j%2?'90,230,255':'255,90,225'},${.75-j*.18})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-j*15-4,-8+j);ctx.lineTo(-j*15+6,0);ctx.lineTo(-j*15-4,8-j);ctx.stroke()}
    puff(4,0,22,'30,140,255',.85);atPoly([[26,0],[4,-9],[9,-2],[-20,-1.5],[-20,1.5],[9,2],[4,9]],'#6fe4ff');atPoly([[24,0],[8,-3.5],[-14,0],[8,3.5]],'#fff');ctx.restore()}
  // đạn quang lớn
  for(const o of s.orbs){ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.a);const fl=1+Math.sin(T*40)*.07;
    puff(0,0,80*fl,'20,80,255',.85);
    for(const [k,col] of [[1.25,'rgba(30,110,255,.55)'],[1,'rgba(70,215,255,.95)'],[.62,'rgba(190,250,255,1)'],[.34,'#ffffff']]){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(34*k,0);ctx.bezierCurveTo(30*k,-24*k*fl,-6*k,-22*k*fl,-70*k,-2);ctx.lineTo(-48*k,0);ctx.lineTo(-70*k,2);ctx.bezierCurveTo(-6*k,22*k*fl,30*k,24*k*fl,34*k,0);ctx.fill()}
    for(const s2 of [-1,1]){atPoly([[20,s2*22],[44,s2*30],[2,s2*40],[-26,s2*34],[4,s2*31]],'rgba(120,240,255,.8)');atPoly([[2,s2*44],[-30,s2*42],[-14,s2*48]],'rgba(255,90,225,.85)')}
    atRing(6,0,9,34,0,'200,255,255',2,.9);atRing(-20,0,7,28+Math.sin(T*25)*4,0,'255,110,230',1.5,.8);ctx.restore();
    for(let i=0;i<3;i++){const q=T*9+i*2.09;bolt(o.x,o.y,o.x+Math.cos(q)*52,o.y+Math.sin(q)*52,1.4,'#6fe4ff')}
    for(const e of o.held)if(enemies.includes(e)){bolt(o.x,o.y,e.x,e.y,1.6,'#6fe4ff');atRing(e.x,e.y,18,18,0,'255,90,225',1.4,.8)}
    for(let i=0;i<16;i++){const k=(T*2.6+rnd(i,o.seed))%1,q=rnd(i,6)*6.28,d=(1-k)*95+20;ctx.strokeStyle=`rgba(150,235,255,${k*.8})`;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(o.x+Math.cos(q)*d,o.y+Math.sin(q)*d);ctx.quadraticCurveTo(o.x+Math.cos(q+.5)*d*.6,o.y+Math.sin(q+.5)*d*.6,o.x+Math.cos(q+1)*d*.35,o.y+Math.sin(q+1)*d*.35);ctx.stroke()}}
  // tia trúng
  s.hits=s.hits||[];for(const w of [...s.arrows,...s.orbs])for(const e of w.hit||w.held)if(!(w.fx||(w.fx=new Set())).has(e)){w.fx.add(e);s.hits.push({t0:now,x:e.x,y:e.y,a:w.a})}
  s.hits=s.hits.filter(h=>now-h.t0<300);
  for(const h of s.hits){const t=(now-h.t0)/1000,al=1-seg(t,.08,.3),k=out(seg(t,0,.14));puff(h.x,h.y,28,'60,180,255',al);ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.a);atPoly([[-34*k,0],[0,-4*al],[34*k,0],[0,4*al]],`rgba(230,255,255,${al})`);ctx.strokeStyle=`rgba(255,100,230,${al})`;ctx.lineWidth=2;atHex(0,0,10+20*k,0);ctx.restore()}
  add(false);
  // nổ cuối đường: hút vào rồi bung lưới điện tử 10×10m
  s.booms=s.booms.filter(b=>now-b.t0<1200);
  for(const b of s.booms){const t=(now-b.t0)/1000,x=b.x,y=b.y,R=5*M,u=t-.13,al=1-seg(u,.4,1);
    ctx.fillStyle=`rgba(2,8,30,${.55*seg(t,0,.1)*(1-seg(u,.3,.9))})`;ctx.fillRect(x-1100,y-800,2200,1600);
    if(u<0){const k=t/.13;add(true);atRing(x,y,R*1.6*(1-k)+4,R*1.6*(1-k)+4,0,'130,235,255',4,1);puff(x,y,14+30*k,'255,255,255',1);add(false);continue}
    if(u<.35)shake=Math.max(shake,(1-u/.35)*13);
    // ô lưới lật sáng từ tâm ra
    const n=6,c=R*2/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const cx=x-R+c*(i+.5),cy=y-R+c*(j+.5),d=Math.hypot(cx-x,cy-y)/(R*1.42),v=seg(u,d*.22,d*.22+.12);if(v<=0)continue;const flick=(Math.sin(u*38+i*7+j*13)>.6?.35:0)*al,sz=c*.9*v;
      ctx.fillStyle=`rgba(40,170,255,${(.16+flick+.45*(1-seg(u,d*.22,d*.22+.3)))*al})`;ctx.fillRect(cx-sz/2,cy-sz/2,sz,sz);ctx.strokeStyle=`rgba(150,245,255,${.6*al})`;ctx.lineWidth=1;ctx.strokeRect(cx-sz/2,cy-sz/2,sz,sz)}
    const k=out(seg(u,0,.22));ctx.strokeStyle=`rgba(255,90,225,${al})`;ctx.lineWidth=3;for(const sx of [-1,1])for(const sy of [-1,1]){const cx=x+sx*(R+7)*k,cy=y+sy*(R+7)*k;ctx.beginPath();ctx.moveTo(cx-sx*26,cy);ctx.lineTo(cx,cy);ctx.lineTo(cx,cy-sy*26);ctx.stroke()}
    add(true);const col=1-seg(u,.05,.5);if(col>0)for(const [w,rgb,aa] of [[110,'30,110,255',.6],[52,'90,225,255',.85],[16,'255,255,255',1]]){const g=ctx.createLinearGradient(x-w*col/2-1,0,x+w*col/2+1,0);g.addColorStop(0,`rgba(${rgb},0)`);g.addColorStop(.5,`rgba(${rgb},${aa*col})`);g.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=g;ctx.fillRect(x-w*col/2,y-440,w*col,448)}
    puff(x,y,R*2.4,'20,90,255',.85*(1-seg(u,0,.7)));puff(x,y,R*1.2,'255,255,255',1-seg(u,0,.25));
    for(const [d,rgb,w] of [[0,'150,245,255',9],[.08,'255,90,225',5],[.18,'90,190,255',3]]){const v=seg(u,d,d+.55);if(v>0&&v<1)atRing(x,y,out(v)*R*1.9,out(v)*R*1.45,0,rgb,w*(1-v)+1,1-v)}
    for(let i=0;i<14;i++){const q=i*.449+rnd(i,b.seed)*.3,v=out(seg(u,0,.3)),l=R*(1.2+rnd(i,2))*v;atPoly([[x+Math.cos(q)*l,y+Math.sin(q)*l*.8],[x+Math.cos(q+1.57)*5*(1-v),y+Math.sin(q+1.57)*5*(1-v)],[x-Math.cos(q+1.57)*5*(1-v),y-Math.sin(q+1.57)*5*(1-v)]],`rgba(200,250,255,${1-seg(u,.1,.45)})`);if(u<.3&&i%2)bolt(x,y,x+Math.cos(q)*l*.9,y+Math.sin(q)*l*.7,1.8,'#6fe4ff')}
    for(let i=0;i<44;i++){const q=rnd(i,b.seed)*6.28,v=out(seg(u,0,.9)),d=v*R*(.5+rnd(i,3)*1.3),z=2+rnd(i,4)*6;ctx.fillStyle=`rgba(${i%4?'110,230,255':'255,110,230'},${al})`;ctx.fillRect(x+Math.cos(q)*d,y+Math.sin(q)*d*.8-u*rnd(i,5)*60,z,z*(i%3?1:.35))}
    if(u<.4)for(let i=0;i<7;i++){const gy=y+(rnd(i,Math.floor(u*24))-.5)*R*2.4,gw=30+rnd(i+3,Math.floor(u*24))*R*1.6;ctx.fillStyle=`rgba(${i%2?'90,235,255':'255,80,220'},${.5*(1-u/.4)})`;ctx.fillRect(x-gw/2+(rnd(i,Math.floor(u*30))-.5)*60,gy,gw,2+rnd(i,2)*4)}add(false)}
  ctx.restore();
  if(shake>.3){canvas.style.transform=`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`;s.shaking=true}else if(s.shaking){canvas.style.transform='';s.shaking=false}}
const companionBaseAt=drawCompanion;drawCompanion=function(ts){companionBaseAt(ts);drawAthemy()};

// ===== ORRIN: REWORK TIÊN NỮ THIÊN HÀ (v83) =====
function orState(){return ev.or||(ev.or={casts:[],links:[],rains:[],seals:[],save:0})}
const orIn=(x,y,r)=>enemies.filter(e=>Math.hypot(e.x-x,e.y-y)<=r+(e.boss?15:0));
function orRain(x,y){const s=orState();if(s.rains.length>=10)return;const m=meleeAtk('ORRIN'),R=2.5*M,rain={t0:performance.now(),x,y,stars:[],seed:Math.random()*99};s.rains.push(rain);healPlayer(S.player.maxHp*.0025,'Mưa sao');
  for(let i=0;i<10;i++){const st={at:.28+i*.07,x:x+(Math.random()-.5)*R*1.6,y:y+(Math.random()-.5)*R*1.4};rain.stars.push(st);later(st.at,()=>{const l=enemies.filter(e=>Math.abs(e.x-x)<=R+10&&Math.abs(e.y-y)<=R+10);if(!l.length)return;const e=l[i%l.length];st.x=e.x;st.y=e.y;orBurst(e,true);petHit(e,m*.1,'#ffe9a0')})}}
const orProc=e=>{if(Math.random()<.25)orRain(e.x,e.y)};
function orMelee(t,m){const chain=[t];while(chain.length<12){const last=chain[chain.length-1];let best=null,bd=6*M;for(const e of enemies){if(chain.includes(e))continue;const d=Math.hypot(e.x-last.x,e.y-last.y);if(d<bd){bd=d;best=e}}if(!best)break;chain.push(best)}
  const l={t0:performance.now(),list:chain,pts:chain.map(e=>[e.x,e.y]),seed:Math.random()*99,pulse:[]};orState().links.push(l);
  for(const e of chain){const x=e.x,y=e.y;petHit(e,m*.5,'#c9b6ff');orBurst({x,y});orProc({x,y})}
  for(let k=1;k<=3;k++)later(k,()=>{l.pulse.push(performance.now());for(const e of chain)if(enemies.includes(e)){stun(e,.2);orBurst(e,true);petHit(e,m*.25,'#c9b6ff')}})}
function orBurst(e,small){const s=orState(),l=s.bursts||(s.bursts=[]);l.push({t0:performance.now(),x:e.x,y:e.y,i:l.length%8,small});if(l.length>40)l.shift()}
function orSeal(e){const now=performance.now();if(e.sealUntil>now)return;e.sealUntil=now+3000;orState().seals.push(e);if(e.boss){slow(e,3,.3);return}
  const max=e.max||e.maxHp||e.hp,cut=Math.min(e.hp,max*.7);e.hp-=cut;floatText(e.x,e.y-34,'✦ -70% HP','#ffd1f4');if(e.hp<=0){killEnemy(e);return}
  later(3,()=>{if(enemies.includes(e)){const back=Math.min(max-e.hp,max*.2);e.hp+=back;floatText(e.x,e.y-34,'+'+fmt(back),'#a9ffd9')}})}
SKILLS.ORRIN=c=>{const x=c.x,y=c.y,d=c.sk*5;orState().casts.push({t0:performance.now(),x,y,seed:Math.random()*99});floatText(c.p.x,c.p.y-62,'✦ THIÊN HÀ GIÁNG LÂM','#f3dcff');
  for(const e of orIn(x,y,13.5*M))slow(e,1.2,.5);zone(1,.2,()=>{for(const e of orIn(x,y,13.5*M))slow(e,.3,.5)});
  later(1,()=>{for(const e of orIn(x,y,13.5*M)){stun(e,1);damageEnemy(e,d,'#f3c6ff');if(enemies.includes(e))orSeal(e)}})};
const dmgBaseOr=damageEnemy;damageEnemy=(e,d,...r)=>{const live=e&&enemies.includes(e),mine=ownHit&&!dotting&&!chaining&&!petFlag;dmgBaseOr(e,d,...r);if(!live||!has('ORRIN'))return;if(e.sealUntil>performance.now())slow(e,.5,.3);if(mine)orProc(e)};
// ----- hình ảnh -----
const OR_COL=['190,150,255','120,190,255','255,160,225','255,225,150','70,255,230','255,80,200','130,255,120','255,150,80'];
function orStar(x,y,r,col,a,rot){if(a<=0||r<=0)return;puff(x,y,r*2.2,col,a*.6);ctx.fillStyle=`rgba(255,255,255,${Math.min(1,a)})`;ctx.beginPath();for(let i=0;i<8;i++){const q=(rot||0)+i*.7854,d=i%2?r*.22:r;ctx[i?'lineTo':'moveTo'](x+Math.cos(q)*d,y+Math.sin(q)*d)}ctx.closePath();ctx.fill()}
function orFairy(x,y,a,T){if(a<=0)return;ctx.save();ctx.translate(x,y+Math.sin(T*3)*3);ctx.globalAlpha=Math.min(1,a);puff(0,-4,52,'190,150,255',a*.7);ctx.globalAlpha=Math.min(1,a);
  const flap=1+Math.sin(T*6)*.1;for(const s of [-1,1])for(const [dy,l,h,col] of [[-8,40,22,'170,210,255'],[6,28,15,'255,175,230']]){ctx.save();ctx.translate(s*5,dy);ctx.scale(s*flap,1);const g=ctx.createLinearGradient(0,0,l,-h);g.addColorStop(0,`rgba(255,255,255,${.85*a})`);g.addColorStop(1,`rgba(${col},${.25*a})`);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(l*.35,-h*1.5,l*1.25,-h*1.2,l,-h*.2);ctx.bezierCurveTo(l*.8,h*.4,l*.3,h*.3,0,2);ctx.fill();ctx.restore()}
  // tóc trắng
  ctx.fillStyle='#f4f1ff';ctx.beginPath();ctx.moveTo(-9,-24);ctx.bezierCurveTo(-22,-12,-14,6,-21,22);ctx.quadraticCurveTo(-8,14,-6,4);ctx.lineTo(6,4);ctx.quadraticCurveTo(9,16,22,24);ctx.bezierCurveTo(14,6,22,-12,9,-24);ctx.fill();
  // váy
  const g=ctx.createLinearGradient(0,-6,0,30);g.addColorStop(0,'#ffffff');g.addColorStop(.5,'#b9a2ff');g.addColorStop(1,'rgba(120,170,255,.15)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-5,-8);ctx.lineTo(5,-8);ctx.quadraticCurveTo(8,12,17,28);ctx.quadraticCurveTo(0,22,-17,28);ctx.quadraticCurveTo(-8,12,-5,-8);ctx.fill();
  ctx.fillStyle='#ffe6da';ctx.beginPath();ctx.arc(0,-17,8,0,6.29);ctx.fill();ctx.fillStyle='#f4f1ff';ctx.beginPath();ctx.moveTo(-9,-17);ctx.quadraticCurveTo(-9,-28,0,-27);ctx.quadraticCurveTo(10,-28,9,-16);ctx.quadraticCurveTo(4,-23,-1,-21);ctx.quadraticCurveTo(-4,-23,-9,-17);ctx.fill();
  ctx.fillStyle='#6b5bd6';ctx.fillRect(-4,-17,2,2.4);ctx.fillRect(2,-17,2,2.4);
  ctx.fillStyle='#ffdf8a';ctx.beginPath();ctx.moveTo(-2.6,-25);ctx.lineTo(0,-42);ctx.lineTo(2.6,-25);ctx.fill();ctx.strokeStyle='#fff6d0';ctx.lineWidth=.8;for(const k of [.25,.5,.7]){ctx.beginPath();ctx.moveTo(-2.4+k*2,-25-k*15);ctx.lineTo(2.4-k*2,-27-k*15);ctx.stroke()}
  orStar(14,-30,4,'255,225,150',a,T*2);ctx.restore()}
function orGalaxy(x,y,R,rot,a,T){if(a<=0||R<4)return;ctx.save();ctx.translate(x,y);ctx.scale(1,.62);
  puff(0,0,R*1.25,'90,70,230',a*.75);puff(0,0,R*.75,'230,120,230',a*.6);
  for(let arm=0;arm<6;arm++){const col=OR_COL[[5,1,3,4,0,7][arm]];for(let i=1;i<=34;i++){const k=i/34,q=rot+arm*1.0472+k*4.2,d=k*R;if(i%3===0)puff(Math.cos(q)*d,Math.sin(q)*d,R*.17*(1-k*.4),col,a*.55*(1-k*.5));const jx=Math.cos(i*7.3+arm)*R*.05,jy=Math.sin(i*5.1+arm)*R*.05;ctx.fillStyle=`rgba(${i%5?col:'255,255,255'},${a*(1-k*.45)})`;ctx.beginPath();ctx.arc(Math.cos(q)*d+jx,Math.sin(q)*d+jy,Math.max(.8,R*.022*(1-k*.6)),0,6.29);ctx.fill()}}
  puff(0,0,Math.min(R*.42,58),'255,210,150',a*.7);puff(0,0,Math.min(R*.2,24),'255,255,255',a*.8);ctx.restore()}
function drawOrrin(){if(!ctx)return;const p=S.player,now=performance.now(),T=now/1000;if(!ev.or)return;const s=ev.or;let shake=0;ctx.save();ctx.shadowBlur=0;ctx.lineCap='round';const add=v=>ctx.globalCompositeOperation=v?'lighter':'source-over';
  // ---- skill: vòng cực quang + thiên hà giáng ----
  s.casts=s.casts.filter(c=>now-c.t0<4200);
  for(const c of s.casts){const t=(now-c.t0)/1000,x=c.x,y=c.y,R=13.5*M,u=t-1,al=1-seg(t,2.2,3.2),k=out(seg(t,0,.45));
    ctx.fillStyle=`rgba(12,6,44,${.55*seg(t,0,.3)*(1-seg(u,.7,1.5))})`;ctx.fillRect(x-1100,y-800,2200,1600);
    puff(x,y,R*1.15*k,'110,80,230',.42*al);
    // rèm cực quang quanh vòng
    add(true);for(let i=0;i<96;i++){const q=i/96*6.283,px=x+Math.cos(q)*R*k,py=y+Math.sin(q)*R*k*.82,h=(54+32*Math.sin(q*5+T*3)+20*Math.sin(q*9-T*4))*k,col=OR_COL[Math.floor((i/96*8+T*2.2)%8)],g=ctx.createLinearGradient(0,py,0,py-h);g.addColorStop(0,`rgba(${col},${.72*al})`);g.addColorStop(1,`rgba(${col},0)`);ctx.fillStyle=g;ctx.fillRect(px-9+Math.sin(T*2+i)*3,py-h,18,h)}
    for(const [dr,col,w] of [[0,'255,255,255',2.5],[7,'255,80,200',3],[14,'255,225,120',2],[-8,'70,255,230',3],[-15,'130,160,255',2]]){ctx.strokeStyle=`rgba(${col},${.9*al})`;ctx.lineWidth=w;ctx.beginPath();ctx.ellipse(x,y,(R+dr)*k,(R+dr)*.82*k,0,0,6.29);ctx.stroke()}
    for(let i=0;i<24;i++){const q=i*.2618+T*.25,px=x+Math.cos(q)*R*k,py=y+Math.sin(q)*R*.82*k;puff(px,py,34+10*Math.sin(T*2+i),OR_COL[i%8],.55*al);orStar(px+Math.sin(i)*9,py+Math.cos(i*3)*9,3.5+2*Math.sin(T*6+i*2),OR_COL[(i+3)%8],al,T)}
    for(let i=0;i<70;i++){const v=(T*.35+rnd(i,c.seed))%1,q=rnd(i,4)*6.28,d=Math.sqrt(rnd(i,6))*R*k;orStar(x+Math.cos(q)*d,y+Math.sin(q)*d*.82-v*30,2+rnd(i,2)*3.5,OR_COL[i%8],Math.sin(v*3.14)*al,0)}add(false);
    if(u<0){const d=t*t;add(true);const gy=y-330*(1-d);const g=ctx.createLinearGradient(0,gy-160,0,gy);g.addColorStop(0,'rgba(150,120,255,0)');g.addColorStop(1,`rgba(220,170,255,${.45*d})`);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-22,gy-200);ctx.lineTo(x+22,gy-200);ctx.lineTo(x+50,gy);ctx.lineTo(x-50,gy);ctx.fill();
      const GR=40+80*d,va=seg(t,0,.2),ay=v=>y-330*(1-v*v);
      for(let j=0;j<5;j++){const col=OR_COL[[4,0,5,1,6][j]],ox=(j-2)*GR*.36,top=gy-190-20*j;for(const [w,aa] of [[22,.16],[9,.38],[2,.8]]){const g2=ctx.createLinearGradient(0,top,0,gy);g2.addColorStop(0,`rgba(${col},0)`);g2.addColorStop(1,`rgba(${col},${aa*va})`);ctx.strokeStyle=g2;ctx.lineWidth=w;ctx.beginPath();for(let n=0;n<=16;n++){const k=n/16,px=x+ox*(.35+k*.65)+Math.sin(k*7-T*11+j*1.7)*(26*(1-k)+5),py=top+(gy-top)*k;ctx[n?'lineTo':'moveTo'](px,py)}ctx.stroke()}}
      for(let j=0;j<6;j++){const v=t-j*.11;if(v<=0)continue;const age=j*.11/.66,col=OR_COL[(j*2+1)%8];ctx.strokeStyle=`rgba(${col},${(1-age)*.75*va})`;ctx.lineWidth=4*(1-age)+1;ctx.beginPath();ctx.ellipse(x,ay(v),GR*(1.05+age*.85),GR*(1.05+age*.85)*.45,0,0,6.29);ctx.stroke()}
      orGalaxy(x,gy,GR,T*5,seg(t,0,.3),T);
      for(let j=0;j<4;j++){const col=OR_COL[[5,4,3,1][j]];let px,py;for(let n=0;n<=14;n++){const q=T*7+j*1.5708-n*.17,r=GR*(1.18+.1*Math.sin(j+T*4)),nx=x+Math.cos(q)*r,ny=gy+Math.sin(q)*r*.55-n*4;if(n){ctx.strokeStyle=`rgba(${col},${(1-n/14)*va})`;ctx.lineWidth=5*(1-n/14)+.6;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(nx,ny);ctx.stroke()}else orStar(nx,ny,7,col,va,T*5);px=nx;py=ny}}
      for(let i=0;i<26;i++){const k=(T*1.3+rnd(i,c.seed))%1;orStar(x+(rnd(i,3)-.5)*GR*2.4+Math.sin(k*6+i)*8,gy-k*200,2+rnd(i,2)*4,OR_COL[i%8],(1-k)*va,0)}add(false)}
    else{if(u<.45)shake=Math.max(shake,(1-u/.45)*13);const R2=13.5*M,fade=1-seg(u,.55,1.5);add(true);
      orGalaxy(x,y,60+R2*1.05*out(seg(u,0,.5)),T*3.2,fade,T);
      const col=1-seg(u,.1,.6);if(col>0)for(const [w,rgb,aa] of [[120,'140,100,255',.35],[56,'255,110,220',.55],[14,'255,255,255',.9]]){const g=ctx.createLinearGradient(x-w*col/2-1,0,x+w*col/2+1,0);g.addColorStop(0,`rgba(${rgb},0)`);g.addColorStop(.5,`rgba(${rgb},${aa*col})`);g.addColorStop(1,`rgba(${rgb},0)`);ctx.fillStyle=g;ctx.fillRect(x-w*col/2,y-440,w*col,446)}
      for(let i=0;i<16;i++){const q=i*.3927+u*.8,l=R2*1.5*out(seg(u,0,.3)),f=1-seg(u,.15,.9);if(f>0){ctx.fillStyle=`rgba(${OR_COL[i%8]},${.34*f})`;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(q-.09)*l,y+Math.sin(q-.09)*l*.82);ctx.lineTo(x+Math.cos(q+.09)*l,y+Math.sin(q+.09)*l*.82);ctx.fill()}}
      for(let i=0;i<8;i++){const q=i*.785+c.seed,v=seg(u,.05+i*.06,.6+i*.06);if(v>0&&v<1){const px=x+Math.cos(q)*R2*.65,py=y+Math.sin(q)*R2*.5;puff(px,py,30+55*v,OR_COL[i],1-v);orStar(px,py,26*(1-v)+6,OR_COL[i],1-v,v*4)}}
      puff(x,y,R2*.4,'255,240,255',1-seg(u,0,.2));
      for(const [dl,rgb,w] of [[0,'255,255,255',8],[.05,'255,80,200',10],[.11,'255,150,80',8],[.17,'255,225,120',8],[.23,'130,255,120',7],[.29,'70,255,230',7],[.35,'150,130,255',6]]){const v=seg(u,dl,dl+.6);if(v>0&&v<1){ctx.strokeStyle=`rgba(${rgb},${1-v})`;ctx.lineWidth=w*(1-v)+1;ctx.beginPath();ctx.ellipse(x,y,out(v)*R2*1.15,out(v)*R2*.9,0,0,6.29);ctx.stroke()}}
      for(let i=0;i<90;i++){const q=rnd(i,c.seed)*6.28,v=out(seg(u,0,.9)),d=v*R2*(.35+rnd(i,3)),col2=OR_COL[i%8],px=x+Math.cos(q)*d,py=y+Math.sin(q)*d*.82-Math.sin(v*3.14)*34*rnd(i,5);ctx.strokeStyle=`rgba(${col2},${(1-seg(u,.3,.8))*.8})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-Math.cos(q)*22*(1-v),py-Math.sin(q)*18*(1-v));ctx.stroke();orStar(px,py,3+rnd(i,2)*8,col2,1-seg(u,.4,1.3),u*4+i)}add(false)}}
  // ---- chòm sao liên kết ----
  s.links=s.links.filter(l=>now-l.t0<3350);
  for(const l of s.links){const t=(now-l.t0)/1000,al=1-seg(t,3,3.3),grow=seg(t,0,.35)*l.list.length;l.list.forEach((e,i)=>{if(enemies.includes(e))l.pts[i]=[e.x,e.y]});
    const nodes=[[p.x,p.y-8],...l.pts],flash=l.pulse.some(q=>now-q<220);add(true);
    for(let i=1;i<nodes.length;i++){const v=Math.max(0,Math.min(1,grow-(i-1)));if(v<=0)break;const fadeP=i===1?1-seg(t,.45,.8):1;if(fadeP<=0)continue;const [ax,ay]=nodes[i-1],[bx,by]=nodes[i],ex=ax+(bx-ax)*v,ey=ay+(by-ay)*v,col=OR_COL[i%3];
      for(const [w,aa] of [[flash?15:10,.22],[flash?5.5:3.5,.75],[1.4,1]]){ctx.strokeStyle=w<2?`rgba(255,255,255,${al*fadeP})`:`rgba(${col},${aa*al*fadeP})`;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(ex,ey);ctx.stroke()}
      // nhánh sao phụ làm chòm nở rộng
      const mx=(ax+bx)/2+(rnd(i,l.seed)-.5)*46,my=(ay+by)/2+(rnd(i+7,l.seed)-.5)*46;ctx.strokeStyle=`rgba(${col},${.5*al*fadeP*v})`;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(mx,my);ctx.lineTo(ex,ey);ctx.stroke();orStar(mx,my,3.5+Math.sin(T*7+i),OR_COL[3],al*fadeP*v,T);
      const q=(T*2.2+i*.3)%1;orStar(ax+(ex-ax)*q,ay+(ey-ay)*q,3.5,col,al*fadeP,T*5)}
    for(let i=1;i<nodes.length;i++){if(grow<i-.2)break;const [bx,by]=nodes[i];orStar(bx,by,flash?19:11+Math.sin(T*8+i)*2,OR_COL[i%4],al,T*1.5+i);ctx.strokeStyle=`rgba(220,200,255,${.7*al})`;ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(bx,by,flash?22:17,T*3+i,T*3+i+4.2);ctx.stroke()}
    for(const q of l.pulse){const v=(now-q)/360;if(v<1)for(const [bx,by] of l.pts){ctx.strokeStyle=`rgba(255,175,230,${1-v})`;ctx.lineWidth=3*(1-v)+.5;ctx.beginPath();ctx.arc(bx,by,10+v*30,0,6.29);ctx.stroke()}}add(false)}
  // ---- sóng nổ khi trúng ----
  s.bursts=(s.bursts||[]).filter(b=>now-b.t0<460);
  add(true);for(const b of s.bursts){const t=(now-b.t0)/460,al=1-t,R=b.small?30:48,c1=OR_COL[b.i],c2=OR_COL[(b.i+3)%8];puff(b.x,b.y,R*(.5+out(t)*.6),c1,al*al);
    for(const [dl,col,w] of [[0,c1,6],[.18,c2,3.5]]){const v=(t-dl)/(1-dl);if(v>0){ctx.strokeStyle=`rgba(${col},${1-v})`;ctx.lineWidth=w*(1-v)+.6;ctx.beginPath();ctx.ellipse(b.x,b.y,6+out(v)*R,(6+out(v)*R)*.78,0,0,6.29);ctx.stroke()}}
    for(let i=0;i<6;i++){const q=i*1.047+b.i,d=8+out(t)*R*.95;orStar(b.x+Math.cos(q)*d,b.y+Math.sin(q)*d*.78,(b.small?3:4.5)*al+1,i%2?c1:c2,al,q)}}add(false);
  // ---- mưa sao ----
  s.rains=s.rains.filter(r=>now-r.t0<1400);
  for(const r of s.rains){const t=(now-r.t0)/1000,al=1-seg(t,.9,1.35),R=2.5*M;puff(r.x,r.y,R*1.2,'150,120,255',.4*al);add(true);puff(r.x,r.y-95,30,'190,170,255',.6*al);
    for(let i=0;i<r.stars.length;i++){const st=r.stars[i],v=seg(t,st.at-.24,st.at),col=OR_COL[i%4];if(v<=0)continue;if(v<1){const d=(1-v)*130,px=st.x+d*.45,py=st.y-d;const g=ctx.createLinearGradient(px,py,px+22,py-49);g.addColorStop(0,`rgba(${col},.95)`);g.addColorStop(1,`rgba(${col},0)`);ctx.strokeStyle=g;ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+22,py-49);ctx.stroke();orStar(px,py,7,col,1,t*9)}
      else{const w=(t-st.at)/.25;if(w<1){orStar(st.x,st.y,12*(1-w)+3,col,1-w,i);ctx.strokeStyle=`rgba(${col},${1-w})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(st.x,st.y+4,6+w*20,3+w*9,0,0,6.29);ctx.stroke()}}}add(false)}
  // ---- ấn sao trên địch ----
  s.seals=s.seals.filter(e=>enemies.includes(e)&&e.sealUntil>now);
  add(true);for(const e of s.seals){const r=(e.r||14)+9,left=(e.sealUntil-now)/3000;ctx.strokeStyle='rgba(255,170,235,.85)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(e.x,e.y,r,-1.5708,-1.5708+6.283*left);ctx.stroke();for(let i=0;i<5;i++){const q=T*2.4+i*1.2566;orStar(e.x+Math.cos(q)*r,e.y+Math.sin(q)*r*.6,4.5,OR_COL[i%4],.95,q)}}add(false);
  // ---- khiên bất tử ----
  if(s.save>now){const al=Math.min(1,(s.save-now)/300),R=34+Math.sin(T*8)*1.5;add(true);puff(p.x,p.y,R*1.7,'170,130,255',.7*al);for(let i=0;i<3;i++){ctx.strokeStyle=`rgba(${OR_COL[i]},${al})`;ctx.lineWidth=2.4;ctx.beginPath();ctx.ellipse(p.x,p.y,R,R*(.42+.3*i),T*(i-1)*1.8+i,0,6.29);ctx.stroke()}ctx.strokeStyle=`rgba(255,255,255,${al})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,R,0,6.29);ctx.stroke();
    for(let i=0;i<12;i++){const v=(T*1.4+i/12)%1;orStar(p.x+Math.sin(i*2.3)*28,p.y+26-v*70,3.5,OR_COL[3],(1-v)*al,0)}add(false);orFairy(p.x,p.y-56,al,T)}
  ctx.restore();
  if(shake>.3){canvas.style.transform=`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`;s.shaking=true}else if(s.shaking){canvas.style.transform='';s.shaking=false}}
const companionBaseOr=drawCompanion;drawCompanion=function(ts){companionBaseOr(ts);drawOrrin()};

// ===== EFFECT SUHENG LIAO (v86): pháo hoa =====
let shN=0;
const SH_PAL=[['255,200,70','255,80,70','255,240,190'],['255,90,170','255,190,225','255,235,245'],['60,235,160','190,255,120','230,255,240'],['70,190,255','170,130,255','225,245,255']];
function shFx(){return ev.sh=ev.sh||{boom:[],launch:[],trails:[],shaking:false}}
// vệt dòng chảy kéo sau viên pháo, còn lưu lại một lúc sau khi nổ
function shTrails(f,now){for(const m of ev.shots){if(m.kind!=='suheng')continue;if(!m.tr){m.tr={pts:[{x:m.x-m.dir.x*4,y:m.y-m.dir.y*4,t:now-30}],big:m.big,seed:Math.random()*40};f.trails.push(m.tr)}
   const last=m.tr.pts[m.tr.pts.length-1];if(Math.hypot(m.x-last.x,m.y-last.y)>5)m.tr.pts.push({x:m.x,y:m.y,t:now})}
 for(const tr of f.trails){const life=tr.big?900:600;tr.pts=tr.pts.filter(q=>now-q.t<life);const P=tr.pts,n=P.length;if(n<2)continue;const W=tr.big?1:.55;
  // vị trí lượn sóng quanh đường bay, sóng chạy dọc theo dòng
  const at=(i,off,amp)=>{const q=P[i],a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,age=(now-q.t)/life,w=Math.sin(i*.55-now/85+off)*amp*(.25+age)*Math.min(1,(n-1-i)/4);return{x:q.x-dy/l*w,y:q.y+dx/l*w,age}};
  for(const [off,amp,rgb,wd,al] of [[0,4,'255,120,50',26,.22],[0,15,'255,200,70',6,.85],[2.1,19,'255,80,110',4.5,.7],[4.2,23,'90,200,255',3,.6]]){
   for(let i=1;i<n;i++){const a=at(i-1,off,amp*W),b=at(i,off,amp*W),k=1-b.age;ctx.strokeStyle=`rgba(${rgb},${al*k})`;ctx.lineWidth=wd*W*(.3+k*.7);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
  // hạt sáng trôi theo dòng về phía đầu đạn
  for(let j=0;j<(tr.big?22:10);j++){const u=(rnd(j,tr.seed)+now/520)%1,i=Math.floor(u*(n-1)),q=at(i,j*1.9,(12+rnd(j,tr.seed+2)*20)*W),k=1-q.age,col=['255,230,150','255,120,160','140,220,255'][j%3];puff(q.x,q.y,(3+rnd(j,3)*4)*(tr.big?1.2:.8),col,k);if(j%4===0)shStar(q.x,q.y,6*W*k,'255,250,225',k)}}
 f.trails=f.trails.filter(tr=>tr.pts.length>1||ev.shots.some(m=>m.tr===tr))}
function shBoom(x,y,R,pal,big){shFx().boom.push({x,y,R,pal,big,t0:performance.now(),seed:Math.random()*90})}
// tia pháo: vệt sáng bay ra, chậm dần rồi rũ xuống
function shRays(b,n,reach,t,dur,rgb,w,off){const u=seg(t,0,dur);if(u>=1)return;const al=1-seg(u,.55,1);
 for(let i=0;i<n;i++){const a=off+i*Math.PI*2/n+(rnd(i,b.seed)-.5)*.16,d=reach*(.82+rnd(i,b.seed+3)*.36),head=d*out(u),tail=d*out(Math.max(0,u-.22)),g=reach*.24,
   hx=Math.cos(a)*head,hy=Math.sin(a)*head+g*u*u,tx=Math.cos(a)*tail,ty=Math.sin(a)*tail+g*Math.max(0,u-.22)**2;
  ctx.strokeStyle=`rgba(${rgb},${al*.85})`;ctx.lineWidth=w*(1-u*.6);ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(hx,hy);ctx.stroke();
  if(u>.5&&rnd(i+Math.floor(t*18),b.seed)<.55)continue;puff(hx,hy,w*2.4*(1-u*.4),rgb,al)}}
function shStar(x,y,r,rgb,al){if(al<=0)return;ctx.strokeStyle=`rgba(${rgb},${Math.min(1,al)})`;ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x-r,y);ctx.lineTo(x+r,y);ctx.moveTo(x,y-r);ctx.lineTo(x,y+r);ctx.stroke()}
function drawSuheng(){if(!ctx)return;const f=ev.sh,now=performance.now();let shake=0;ctx.save();ctx.lineCap='round';
 if(f){ctx.save();ctx.globalCompositeOperation='lighter';shTrails(f,now);ctx.restore()}
 // đạn pháo đang bay
 for(const m of ev.shots){if(m.kind!=='suheng')continue;const s=m.big?1:.55,a=Math.atan2(m.dir.y,m.dir.x),c=Math.cos(a),n=Math.sin(a);ctx.save();ctx.translate(m.x,m.y);ctx.globalCompositeOperation='lighter';
  for(let i=0;i<(m.big?16:9);i++){const k=(now/260+i*.137)%1,d=k*(m.big?92:48),wob=(rnd(i,4)-.5)*26*s*k;
   const x=-c*d-n*wob,y=-n*d+c*wob+k*k*8;puff(x,y,(8-k*5)*s+2,i%3?'255,170,50':'255,80,80',(1-k)*.8);if(i%3===0)shStar(x,y,5*s*(1-k),'255,240,200',1-k)}
  puff(0,0,38*s,'255,140,40',.55);puff(0,0,17*s,'255,225,140',.95);ctx.globalCompositeOperation='source-over';
  ctx.rotate(a);ctx.fillStyle='#d8323c';ctx.beginPath();ctx.ellipse(0,0,13*s,8*s,0,0,7);ctx.fill();ctx.fillStyle='#ffd36a';ctx.fillRect(-4*s,-8*s,3*s,16*s);ctx.fillRect(3*s,-7*s,2*s,14*s);ctx.fillStyle='#fff6d8';ctx.beginPath();ctx.arc(10*s,0,3*s,0,7);ctx.fill();ctx.restore()}
 if(f){
  ctx.globalCompositeOperation='lighter';
  // lửa đầu nòng
  f.launch=f.launch.filter(l=>now-l.t0<260);
  for(const l of f.launch){const u=(now-l.t0)/260,s=l.big?1:.6;puff(l.x,l.y,(20+u*30)*s,'255,170,60',(1-u)*.8);ctx.save();ctx.translate(l.x,l.y);for(let i=0;i<8;i++){const a=i*.785+.3,d=(8+u*30)*s;shStar(Math.cos(a)*d,Math.sin(a)*d,4*s*(1-u),'255,230,160',1-u)}ctx.restore()}
  f.boom=f.boom.filter(b=>now-b.t0<(b.big?1500:850));
  for(const b of f.boom){const t=(now-b.t0)/1000,life=b.big?1.5:.85,R=b.R,[c1,c2,c3]=SH_PAL[b.pal];ctx.save();ctx.translate(b.x,b.y);
   if(b.big&&t<.22)shake=Math.max(shake,11*(1-t/.22));
   // vùng nổ + sóng
   const ring=out(seg(t,0,.28)),ra=1-seg(t,.18,.55);
   puff(0,0,R*1.15,c1,.26*(1-seg(t,.1,life)));
   if(ra>0){ctx.strokeStyle=`rgba(${c1},${ra*.8})`;ctx.lineWidth=2+6*ra*(b.big?1:.5);ctx.beginPath();ctx.arc(0,0,R*ring,0,7);ctx.stroke()}
   // chớp
   const fl=1-seg(t,0,.16);if(fl>0){puff(0,0,R*(.5+t*2),c3,fl*.85);for(let i=0;i<8;i++){const a=i*.785+b.seed,L=R*(i%2?.65:1.05)*ring;ctx.fillStyle=`rgba(${c3},${fl*.8})`;ctx.beginPath();ctx.moveTo(Math.cos(a)*L,Math.sin(a)*L);ctx.lineTo(Math.cos(a+1.57)*R*.06,Math.sin(a+1.57)*R*.06);ctx.lineTo(Math.cos(a-1.57)*R*.06,Math.sin(a-1.57)*R*.06);ctx.fill()}}
   // dòng lửa xoáy tỏa ra
   {const u=seg(t,0,life*.7),al=1-seg(u,.45,1),arms=b.big?6:R>40?5:4;if(u<1)for(let i=0;i<arms;i++){const a0=b.seed+i*Math.PI*2/arms+u*1.9,col=i%2?c2:c1;let px=0,py=0;
     for(let j=1;j<=10;j++){const v=j/10,d=R*1.05*out(u)*v,a=a0+v*1.5,x=Math.cos(a)*d,y=Math.sin(a)*d;if(j>2){ctx.strokeStyle=`rgba(${col},${al*v*.55})`;ctx.lineWidth=(b.big?9:R>40?6:4)*v;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y);ctx.stroke()}px=x;py=y}
     puff(px,py,b.big?13:8,c3,al*.9)}}
   {const u=seg(t,.14,life*.62);if(u>0&&u<1){ctx.strokeStyle=`rgba(${c2},${(1-u)*.65})`;ctx.lineWidth=(b.big?5:3)*(1-u)+1;ctx.beginPath();ctx.arc(0,0,R*(.25+.95*out(u)),0,7);ctx.stroke()}}
   if(b.big){
    shRays(b,30,R*1.18,t,1.05,c1,3.4,b.seed);
    shRays(b,20,R*.8,t-.07,.95,c2,3,b.seed+.3);
    shRays(b,12,R*.45,t-.14,.8,c3,2.4,b.seed+.7)}
   else{shRays(b,R>30?18:12,R*1.12,t,life*.85,c1,R>30?2.8:2.2,b.seed);shRays(b,8,R*.62,t-.06,life*.7,c2,2,b.seed+.4)}
   // hạt lấp lánh rơi
   const n=b.big?44:R>30?16:9;for(let i=0;i<n;i++){const st=.18+rnd(i,b.seed+9)*.35,u=seg(t,st,life);if(u<=0||u>=1)continue;const a=rnd(i,b.seed+1)*6.28,d=R*(.25+rnd(i,b.seed+2)*1),x=Math.cos(a)*d,y=Math.sin(a)*d+u*u*R*.3,tw=(Math.sin(t*28+i*2.1)+1)/2;
    shStar(x,y,(b.big?5:3.4)*tw,[c1,c2,c3][i%3],(1-u)*tw*1.2);puff(x,y,4,[c1,c2,c3][i%3],(1-u)*.7)}
   ctx.restore()}
 }
 ctx.restore();
 if(shake>.3){canvas.style.transform=`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`;f.shaking=true}else if(f&&f.shaking){canvas.style.transform='';f.shaking=false}}
const companionBaseSuheng=drawCompanion;drawCompanion=function(ts){companionBaseSuheng(ts);drawSuheng()};

// ===== LIVAE (Secret, v88): sóng nhạc hologram =====
const LV_C='70,235,255',LV_V='175,110,255',LV_G='90,255,175';
function lvState(){return ev.lv||(ev.lv={drops:[],booms:[],sweeps:[],shots:[]})}
function lvDrop(x,y,dmg,delay,mark,arm,small){lvState().drops.push({x,y,dmg,t0:performance.now()+delay*1000,dur:small?.42:.62,mark,arm,small,seed:Math.random()*99})}
SKILLS.LIVAE=c=>{const p=c.p,near=[...enemies].filter(e=>Math.hypot(e.x-p.x,e.y-p.y)<=440).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));
  const first=c.target||near[0];if(!first)return;const spots=[{x:first.x,y:first.y}];
  for(const e of near){if(spots.length>=3)break;if(spots.every(q=>Math.hypot(q.x-e.x,q.y-e.y)>4*M))spots.push({x:e.x,y:e.y})}
  while(spots.length<3){const a=spots.length*2.6;spots.push({x:first.x+Math.cos(a)*3*M,y:first.y+Math.sin(a)*3*M})}
  const arm=performance.now()+1200;floatText(p.x,p.y-55,'🎧 HOLO BEAT','#8ff4ff');
  spots.forEach((q,i)=>lvDrop(q.x,q.y,c.sk*1.75,i*.24,true,arm,false))};
function lvMelee(t,m){const p=S.player,now=performance.now(),a=Math.atan2(t.y-p.y,t.x-p.x),s=lvState();
  s.sweeps.push({t0:now,a,x:p.x,y:p.y});
  for(const e of [...enemies])if(Math.hypot(e.x-p.x,e.y-p.y)<=5*M+14+(e.boss?15:0))petHit(e,m*1.25,'#8ff4ff');
  s.shots.push({x:p.x,y:p.y,a,t:t,tx:t.x,ty:t.y,dmg:m*.75,wait:.16,trail:[]})}
// vòng nhạc: kẻ địch đang có vòng mà ăn thêm sát thương thì gọi khối cầu holo (khối cầu không gắn vòng mới)
const dmgBaseLv=damageEnemy;damageEnemy=function(e,d,color,knock){
  if(e&&d>0&&e.lvMark){const now=performance.now();if(e.lvMark<now)e.lvMark=0;else if(now>=e.lvArm&&enemies.includes(e)&&!e.air){e.lvMark=0;lvDrop(e.x,e.y,e.lvSk,0,false,0,true)}}
  return dmgBaseLv(e,d,color,knock)};
function lvMove(dt){const s=ev.lv;if(!s)return;const now=performance.now();
  for(const d of [...s.drops]){if(now<d.t0+d.dur*1000)continue;s.drops.splice(s.drops.indexOf(d),1);s.booms.push({t0:now,x:d.x,y:d.y,R:3.5*M,kind:d.small?1:0,seed:d.seed});
    for(const e of box(d.x,d.y,7)){petHit(e,d.dmg,'#8ff4ff');if(d.mark&&enemies.includes(e)){e.lvMark=now+5000;e.lvArm=d.arm;e.lvSk=d.dmg*(.75/1.75)}}}
  for(const b of [...s.shots]){if(b.wait>0){b.wait-=dt;continue}if(enemies.includes(b.t)){b.tx=b.t.x;b.ty=b.t.y}
    const dx=b.tx-b.x,dy=b.ty-b.y,l=Math.hypot(dx,dy),step=620*dt;b.a=Math.atan2(dy,dx);
    if(l<=step+2){s.shots.splice(s.shots.indexOf(b),1);s.booms.push({t0:now,x:b.tx,y:b.ty,R:2.5*M,kind:2,seed:Math.random()*99});for(const e of box(b.tx,b.ty,5))petHit(e,b.dmg,'#c9a8ff');continue}
    b.x+=dx/l*step;b.y+=dy/l*step;b.trail.push([b.x,b.y]);if(b.trail.length>12)b.trail.shift()}}
const eventBaseLv=eventPassives;eventPassives=function(ts,dt){eventBaseLv(ts,dt);if(!gameOver)lvMove(dt)};
function lvLine(pts,rgb,w,a,close){if(a<=0)return;for(const [lw,al] of [[w*3,.22],[w,1]]){ctx.strokeStyle=`rgba(${rgb},${Math.min(1,a*al)})`;ctx.lineWidth=lw;ctx.beginPath();pts.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y));if(close)ctx.closePath();ctx.stroke()}}
function lvSquare(x,y,r,rot,rgb,w,a,sq=1){lvLine([0,1,2,3].map(i=>{const q=rot+i*1.5708+.785;return[x+Math.cos(q)*r,y+Math.sin(q)*r*sq]}),rgb,w,a,true)}
function lvStar(x,y,r,rot,a){if(a<=0||r<=0)return;puff(x,y,r*2.2,'220,250,255',a*.7);ctx.fillStyle=`rgba(255,255,255,${Math.min(1,a)})`;ctx.beginPath();for(let i=0;i<10;i++){const q=rot+i*.628-1.571,d=i%2?r*.42:r;ctx[i?'lineTo':'moveTo'](x+Math.cos(q)*d,y+Math.sin(q)*d)}ctx.closePath();ctx.fill()}
function lvNote(x,y,s,rgb,a){if(a<=0)return;ctx.strokeStyle=ctx.fillStyle=`rgba(${rgb},${Math.min(1,a)})`;ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,4*s,3*s,-.4,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(x+3.6*s,y);ctx.lineTo(x+3.6*s,y-13*s);ctx.quadraticCurveTo(x+9*s,y-11*s,x+9*s,y-6*s);ctx.stroke()}
function lvCube(x,y,h,rot,rgb,a){if(a<=0||h<=0)return;const c=Math.cos(rot)*h,n=Math.sin(rot)*h*.5,top=[[x-c,y-h*.7-n],[x+n*2,y-h*.7-h*.5],[x+c,y-h*.7+n],[x-n*2,y-h*.7+h*.5]],low=top.map(([u,v])=>[u,v+h*1.25]);
  const face=(pts,al)=>{ctx.fillStyle=`rgba(${rgb},${a*al})`;ctx.beginPath();pts.forEach(([u,v],i)=>ctx[i?'lineTo':'moveTo'](u,v));ctx.closePath();ctx.fill()};
  face(top,.55);face([top[2],top[3],low[3],low[2]],.32);face([top[3],top[0],low[0],low[3]],.2);
  lvLine(top,'235,255,255',1.2,a,true);for(const i of [0,2,3])lvLine([top[i],low[i]],'235,255,255',1.2,a);lvLine([low[0],low[3],low[2]],'235,255,255',1.2,a)}
// thanh equalizer chạy quanh một vòng tròn
function lvEq(x,y,r,h,n,now,seed,a){if(a<=0)return;for(let i=0;i<n;i++){const q=i*6.283/n+now/1400,v=(.25+.75*Math.abs(Math.sin(now/95+i*1.7+seed)*Math.sin(now/230+i*.6)))*h,c=Math.cos(q),sn=Math.sin(q);ctx.strokeStyle=`rgba(${[LV_C,LV_G,LV_V][i%3]},${a})`;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+c*r,y+sn*r);ctx.lineTo(x+c*(r+v),y+sn*(r+v));ctx.stroke()}}
function lvBall(x,y,r,rot,a){puff(x,y,r*2.4,LV_C,a*.6);puff(x,y,r*1.2,'235,255,255',a*.8);for(let i=0;i<3;i++){ctx.strokeStyle=`rgba(${[LV_C,LV_V,LV_G][i]},${a})`;ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,r*1.15,r*1.15*Math.abs(Math.sin(rot+i*1.05))+1,i*1.05+rot*.4,0,7);ctx.stroke()}}
function drawLivae(){if(!ctx)return;const now=performance.now(),s=ev.lv;let shake=0;ctx.save();ctx.lineCap='round';
 // vòng nhạc trên đầu mục tiêu
 let n=0;for(const e of enemies){if(!(e.lvMark>now)||e.air||n++>=14)continue;const al=Math.min(1,(e.lvMark-now)/500),r=(e.r||14)+10,b=Math.sin(now/110)*1.5;
   lvSquare(e.x,e.y,r+b,now/600,LV_C,2,al*.95);lvSquare(e.x,e.y,r*.82,-now/450,LV_V,1.2,al*.7);lvStar(e.x,e.y-r-9,6,now/500,al)}
 if(s){ctx.globalCompositeOperation='lighter';
  // quét sóng âm 360°
  s.sweeps=s.sweeps.filter(w=>now-w.t0<520);
  for(const w of s.sweeps){const t=(now-w.t0)/1000,u=out(seg(t,0,.24)),al=1-seg(t,.2,.52),R=5*M,a0=w.a-2.2,a1=a0+u*6.283;ctx.save();ctx.translate(w.x,w.y);
    puff(0,0,R*1.15,LV_C,al*.16);
    for(const [off,rgb,width] of [[0,LV_C,20],[-.45,LV_V,14],[-.9,LV_G,8]])arcBlade(R*(1+off*.12),Math.max(a0,a1+off-2.6),a1+off,width,rgb,al*.8);
    const pts=[];for(let i=0;i<=48;i++){const q=a0+(a1-a0)*i/48,d=R*1.02+Math.sin(i*1.9+now/40)*6*Math.sin(i*.21)*al;pts.push([Math.cos(q)*d,Math.sin(q)*d])}lvLine(pts,'225,255,255',1.6,al);
    for(let i=0;i<5;i++){const q=a1-i*.55,d=R*(1.1+t*.5);lvNote(Math.cos(q)*d,Math.sin(q)*d,.9,[LV_C,LV_V,LV_G][i%3],al*(1-i*.13))}
    lvStar(Math.cos(a1)*R,Math.sin(a1)*R,7,now/90,al);ctx.restore()}
  // khối holo bay
  for(const b of s.shots){if(b.wait>0)continue;const t=b.trail,c=Math.cos(b.a),sn=Math.sin(b.a);
    for(let i=1;i<t.length;i++){const k=i/t.length;lvLine([t[i-1],t[i]],LV_C,6*k,k*.6);if(i%2){const h=(6+9*Math.abs(Math.sin(now/70+i)))*k;lvLine([[t[i][0]+sn*h,t[i][1]-c*h],[t[i][0]-sn*h,t[i][1]+c*h]],i%4===1?LV_V:LV_G,1.6,k)}}
    puff(b.x,b.y,24,LV_G,.55);lvCube(b.x,b.y,9,now/120,LV_V,1)}
  // cầu lao từ trời
  for(const d of s.drops){const u=(now-d.t0)/(d.dur*1000);if(u<0)continue;const R=3.5*M,al=Math.min(1,u*3),fall=1-u*u,H=d.small?190:270,oy=-H*fall,rb=d.small?10:15;ctx.save();ctx.translate(d.x,d.y);
    lvSquare(0,0,R*1.41,0,LV_C,1.4,al*.5);lvSquare(0,0,R*(1.9-u*.9),u*3.1,LV_V,2,al*.75);
    ctx.strokeStyle=`rgba(${LV_G},${al*.8})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,R*u,0,7);ctx.stroke();
    if(!d.small)lvEq(0,0,R*.62,R*.35,30,now,d.seed,al*.7);
    lvLine([[0,oy],[0,oy-90*u-20]],LV_C,d.small?5:9,al*.55);
    for(let i=0;i<4;i++){const k=(now/300+i/4)%1;lvSquare(0,oy-k*70,rb*(1-k*.6),now/200+i,i%2?LV_V:LV_C,1.2,(1-k)*al,.45)}
    if(d.small)lvCube(0,oy,11,now/110,LV_C,al);lvBall(0,oy,rb,now/170+d.seed,al);ctx.restore()}
  // nổ
  s.booms=s.booms.filter(b=>now-b.t0<(b.kind===0?950:b.kind===1?700:480));
  for(const b of s.booms){const t=(now-b.t0)/1000,life=b.kind===0?.95:b.kind===1?.7:.48,R=b.R,u=out(seg(t,0,.22)),al=1-seg(t,life*.45,life),big=b.kind===0;ctx.save();ctx.translate(b.x,b.y);
    if(big&&t<.16)shake=Math.max(shake,8*(1-t/.16));
    puff(0,0,R*1.3,b.kind===2?LV_V:LV_C,al*.3);const fl=1-seg(t,0,.14);if(fl>0)puff(0,0,R*.8,'235,255,255',fl*.85);
    // vòm hologram + vạch quét
    const rr=R*u;ctx.strokeStyle=`rgba(${LV_C},${al*.85})`;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,rr,0,7);ctx.stroke();
    if(b.kind!==2){ctx.beginPath();ctx.arc(0,0,rr*.93,3.3,6.1);ctx.stroke();for(let y=-rr+6;y<rr;y+=9){const w=Math.sqrt(Math.max(0,rr*rr-y*y));ctx.strokeStyle=`rgba(${LV_C},${al*.14})`;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-w,y);ctx.lineTo(w,y);ctx.stroke()}}
    lvSquare(0,0,R*1.41*u,t*.9,LV_V,big?3:2,al);lvSquare(0,0,R*(.5+out(seg(t,.08,life))*1.25),-t*1.6,LV_G,1.6,al*.8);
    if(big){lvEq(0,0,R*u,R*.55,40,now,b.seed,al);for(const [d,rgb] of [[.08,LV_G],[.2,LV_V]]){const k=seg(t,d,d+.5);if(k>0&&k<1){ctx.strokeStyle=`rgba(${rgb},${(1-k)*.8})`;ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.arc(0,0,R*(.4+out(k)*1.2),0,7);ctx.stroke()}}}
    // khối lập phương vỡ bung + sao + nốt nhạc
    const m=big?8:b.kind===1?7:5;for(let i=0;i<m;i++){const q=i*6.283/m+b.seed,d=R*(.2+out(seg(t,0,life))*(.75+rnd(i,b.seed)*.4));lvCube(Math.cos(q)*d,Math.sin(q)*d-Math.sin(seg(t,0,life)*3.14)*14,(big?7:5)*(1-seg(t,life*.3,life)*.6),t*9+i,i%2?LV_V:LV_C,al*.9)}
    lvStar(0,-t*30,(big?15:9)*Math.min(1,t*12),t*3,al);
    for(let i=0;i<(big?6:3);i++){const q=rnd(i,b.seed+5)*6.28,d=R*(.35+rnd(i,b.seed+6)*.75);lvStar(Math.cos(q)*d,Math.sin(q)*d,3.5,t*4+i,al*Math.abs(Math.sin(t*17+i*2)));
      if(b.kind!==2)lvNote(Math.cos(q+1)*d*.9,Math.sin(q+1)*d*.9-t*45,1,[LV_C,LV_G,LV_V][i%3],al)}
    ctx.restore()}
 }
 ctx.restore();
 if(shake>.3){canvas.style.transform=`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`;s.shaking=true}else if(s&&s.shaking){canvas.style.transform='';s.shaking=false}}
const companionBaseLv=drawCompanion;drawCompanion=function(ts){companionBaseLv(ts);drawLivae()};

// ===== YIEN QANG (Secret, v89): cá chép cam hỉ =====
const YQ_R=15*M;
function yqState(){return ev.yq||(ev.yq={zones:[],rings:[],booms:[],lions:[]})}
SKILLS['YIEN QANG']=c=>{const p=c.p,now=performance.now();addShield(.5,.5,7);floatText(p.x,p.y-55,'🎏 CÁ CHÉP HỈ TRẬN','#ffb347');
  yqState().zones=[{x:p.x,y:p.y,t0:now,sk:c.sk,burn:0,heal:0,stay:new Map()}]};
function yqMelee(t,m){const p=S.player,a=Math.atan2(t.y-p.y,t.x-p.x);yqState().rings.push({x:p.x,y:p.y,a,left:15*M,m,t0:performance.now(),trail:[]})}
function yqInZone(e){const s=ev.yq;return !!s&&s.zones.some(z=>Math.hypot(e.x-z.x,e.y-z.y)<=YQ_R+(e.boss?15:0))}
const dmgBaseYq=damageEnemy;damageEnemy=function(e,d,color,knock){if(e&&d>0&&enemies.includes(e)&&yqInZone(e))slow(e,1,.3);return dmgBaseYq(e,d,color,knock)};
function yqBoom(r){const s=ev.yq,now=performance.now();s.booms.push({x:r.x,y:r.y,t0:now,seed:Math.random()*99});
  for(const e of box(r.x,r.y,7)){const x=e.x,y=e.y;petHit(e,r.m*.9,'#ffb347');if(enemies.includes(e))slow(e,2,.5);
    if(Math.random()<.3)s.lions.push({x,y,t0:now,m:r.m,hit:false,seed:Math.random()*99})}}
function yqMove(dt){const s=ev.yq;if(!s)return;const now=performance.now(),p=S.player;
  for(const z of s.zones){const age=(now-z.t0)/1000,inside=enemies.filter(e=>!e.air&&Math.hypot(e.x-z.x,e.y-z.y)<=YQ_R+(e.boss?15:0));
    while(z.burn<10&&age>=z.burn+1){z.burn++;for(const e of inside)if(enemies.includes(e))petHit(e,z.sk*.3,'#ff9a3c')}
    while(z.heal<20&&age>=(z.heal+1)*.5){z.heal++;if(Math.hypot(p.x-z.x,p.y-z.y)<=YQ_R)healPlayer(p.maxHp*.01,'Yien Qang')}
    for(const e of [...z.stay.keys()])if(!inside.includes(e))z.stay.delete(e);
    if(age<10)for(const e of inside){if(e.boss||e.koiUntil>now)continue;const t=(z.stay.get(e)||0)+dt;if(t>=3){e.koiUntil=now+5000;z.stay.delete(e);floatText(e.x,e.y-26,'🎏 Hoá cá!','#ffb347')}else z.stay.set(e,t)}}
  s.zones=s.zones.filter(z=>now-z.t0<10000);
  // hoá cá: đứng im, không làm gì được, kể cả khi trận đã tan
  for(const e of enemies)if(e.koiUntil>now){const left=(e.koiUntil-now)/1000;e.stun=Math.max(e.stun||0,Math.min(.2,left));e.silenceUntil=Math.max(e.silenceUntil||0,e.koiUntil);e.windup=0;e.cast=null}
  for(const r of [...s.rings]){const step=Math.min(r.left,480*dt),c=Math.cos(r.a),n=Math.sin(r.a),ox=r.x,oy=r.y;let hit=null,best=step;
    for(const e of enemies){if(e.air)continue;const k=Math.max(0,Math.min(step,(e.x-ox)*c+(e.y-oy)*n));if(Math.hypot(e.x-ox-c*k,e.y-oy-n*k)<=2.2*M+(e.boss?15:0)&&k<=best){best=k;hit=e}}
    const go=hit?best:step;r.x+=c*go;r.y+=n*go;r.left-=go;r.trail.push([r.x,r.y]);if(r.trail.length>9)r.trail.shift();
    if(hit||r.left<=.5){s.rings.splice(s.rings.indexOf(r),1);yqBoom(r)}}
  for(const l of s.lions)if(!l.hit&&now-l.t0>=280){l.hit=true;for(const e of box(l.x,l.y,7))petHit(e,l.m*1.5,'#ff6a2a')}
  s.lions=s.lions.filter(l=>now-l.t0<1100)}
const eventBaseYq=eventPassives;eventPassives=function(ts,dt){eventBaseYq(ts,dt);if(!gameOver)yqMove(dt)};

function yqArc(r,a0,a1,rgb,w,al){if(al<=0||r<=0)return;for(const [lw,k] of [[w*2.8,.22],[w,.95],[w*.3,.9]]){ctx.strokeStyle=`rgba(${lw<w?'255,250,215':rgb},${al*k})`;ctx.lineWidth=lw;ctx.beginPath();ctx.arc(0,0,r,a0,a1);ctx.stroke()}}
// texture nước: các dải sóng xanh ngọc cuộn mềm
function yqWater(){if(yqTex.water)return yqTex.water;const N=512,H=N/2,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),img=g.createImageData(N,N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(x-H)/H,dy=(y-H)/H,r=Math.hypot(dx,dy);if(r>=1)continue;const q=Math.atan2(dy,dx)/6.28319+.5,w=((q+r*.75)%1+1)%1,
      n=.62*yqNoise(w*9,r*6)+.38*yqNoise(w*22,r*15+7),m=yqNoise(q*6+17,r*4+2),
      streak=Math.pow(Math.max(0,1-Math.abs(n-.56)*6.5),2.4),foam=Math.pow(Math.max(0,n-.6)*2.6,1.6),
      v=Math.min(1,(streak*.85+foam*.55)*(.25+m)*Math.min(1,r*2.2)*Math.min(1,(1-r)*7)),o=(y*N+x)*4;
    img.data[o]=70+180*v*v;img.data[o+1]=215+40*v;img.data[o+2]=185+50*v*v;img.data[o+3]=Math.min(255,v*235)}
  g.putImageData(img,0,0);return yqTex.water=c}
function yqDisc(tex,R,rot,al){if(al<=0||R<=0)return;ctx.save();ctx.rotate(rot);ctx.globalAlpha=Math.min(1,al);ctx.drawImage(tex,-R,-R,R*2,R*2);ctx.restore()}
// cung vàng nổi khối: thành cam phía dưới, mặt sáng phía trên
function yqBand(r,a0,a1,w,al){if(al<=0||r<=0)return;const h=7;for(let i=h;i>0;i-=1.75){ctx.strokeStyle=`rgba(${200+(h-i)*6},${70+(h-i)*12},15,${al*.5})`;ctx.lineWidth=w;ctx.beginPath();ctx.arc(0,i,r,a0,a1);ctx.stroke()}
  for(const [lw,col,k] of [[w*3.2,'255,140,20',.16],[w,'255,190,45',1],[w*.45,'255,240,150',1],[1.2,'255,255,240',1]]){ctx.strokeStyle=`rgba(${col},${al*k})`;ctx.lineWidth=lw;ctx.beginPath();ctx.arc(0,0,r,a0,a1);ctx.stroke()}}
// khoá hồi văn vàng khối
function yqFret(R,a,al,s){if(al<=0)return;const x=Math.cos(a)*R,y=Math.sin(a)*R,path=()=>{ctx.beginPath();ctx.moveTo(-18*s,8*s);ctx.lineTo(-18*s,-8*s);ctx.lineTo(18*s,-8*s);ctx.lineTo(18*s,8*s);ctx.lineTo(-7*s,8*s);ctx.lineTo(-7*s,0);ctx.lineTo(7*s,0)};
  for(const [off,col,w] of [[7,`rgba(150,50,10,${al*.85})`,4.6],[3.5,`rgba(235,110,20,${al*.9})`,4.2],[0,`rgba(255,200,50,${al})`,3.8],[0,`rgba(255,250,200,${al})`,1.3]]){ctx.save();ctx.translate(x,y+off*s);ctx.rotate(a+1.5708);ctx.strokeStyle=col;ctx.lineWidth=w*s;ctx.lineJoin='miter';path();ctx.stroke();ctx.restore()}}
function yqKoi(x,y,a,s,al,now,white){if(al<=0)return;puff(x,y,30*s,white?'200,255,240':'255,160,50',al*.45);ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s);ctx.globalAlpha=Math.min(1,al);const w=Math.sin(now/110+x*.05)*.5,edge='rgba(255,245,200,.95)';
  ctx.lineWidth=.9;ctx.strokeStyle=edge;
  ctx.fillStyle='rgba(255,120,35,.82)';ctx.save();ctx.translate(-13,0);ctx.rotate(w);ctx.beginPath();ctx.moveTo(2,0);ctx.bezierCurveTo(-5,-3,-9,-13,-21,-13);ctx.quadraticCurveTo(-11,-3,-13,0);ctx.quadraticCurveTo(-11,3,-21,13);ctx.bezierCurveTo(-9,13,-5,3,2,0);ctx.fill();ctx.stroke();ctx.restore();
  for(const k of [-1,1]){ctx.beginPath();ctx.moveTo(5,k*6);ctx.quadraticCurveTo(0,k*17,-7,k*(14+w*3));ctx.quadraticCurveTo(-2,k*9,-1,k*6);ctx.fill();ctx.stroke()}
  const body=()=>{ctx.beginPath();ctx.moveTo(17,0);ctx.bezierCurveTo(15,-9,-2,-10,-15,0);ctx.bezierCurveTo(-2,10,15,9,17,0)};
  const g=ctx.createLinearGradient(0,-8,0,8);g.addColorStop(0,white?'#fffdf4':'#ffb42e');g.addColorStop(.5,white?'#fff0d8':'#ff6a14');g.addColorStop(1,white?'#ffd9a8':'#d8360c');ctx.fillStyle=g;body();ctx.fill();
  ctx.fillStyle=white?'#ff4a12':'#fffaf0';ctx.beginPath();ctx.ellipse(5,-1.5,5,3.6,.35,0,7);ctx.fill();ctx.beginPath();ctx.ellipse(-6,1.8,4.2,2.8,-.35,0,7);ctx.fill();body();ctx.stroke();
  ctx.fillStyle='#2a0f05';for(const k of [-1,1]){ctx.beginPath();ctx.arc(11.5,k*3.6,1.6,0,7);ctx.fill()}ctx.restore()}
function yqZone(z,now){const t=(now-z.t0)/1000,al=Math.min(1,t*5)*(1-seg(t,9.4,10)),grow=out(seg(t,0,.45)),R=YQ_R*grow;if(R<4)return;ctx.save();ctx.translate(z.x,z.y);
  // đáy nước sâu
  const g=ctx.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,`rgba(3,38,48,${al*.62})`);g.addColorStop(.62,`rgba(5,72,70,${al*.6})`);g.addColorStop(.86,`rgba(30,150,110,${al*.55})`);g.addColorStop(1,`rgba(255,170,40,${al*.45})`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();
  ctx.globalCompositeOperation='lighter';
  yqDisc(yqWater(),R*.99,t*.5,al*.75);yqDisc(yqWater(),R*.74,-t*.85+2,al*.45);
  // vũng gợn ở giữa + sóng loang
  for(const [k0,wd,a0] of [[.46,2.5,.55],[.43,8,.1]]){ctx.strokeStyle=`rgba(170,255,210,${al*a0})`;ctx.lineWidth=wd;ctx.beginPath();for(let j=0;j<=64;j++){const q=j*.09817,d=R*k0*(1+.07*Math.sin(q*3+t*1.6)+.045*Math.sin(q*5-t*2.3));ctx[j?'lineTo':'moveTo'](Math.cos(q)*d,Math.sin(q)*d)}ctx.stroke()}
  for(let i=0;i<3;i++){const k=(t/1.8+i/3)%1;ctx.strokeStyle=`rgba(200,255,230,${al*(1-k)*.5})`;ctx.lineWidth=3*(1-k)+.5;ctx.beginPath();ctx.arc(0,0,R*(.1+k*.86),0,7);ctx.stroke()}
  // viền lửa tơi quanh vành
  yqDisc(yqFire('ring'),R*1.15,t*.9,al*.85);yqDisc(yqFire('ring'),R*1.1,-t*.55+1.3,al*.5);
  // cá koi bơi
  ctx.globalCompositeOperation='source-over';
  for(let i=0;i<6;i++){const dir=i%2?1:-1,a=i*1.047+dir*t*(.55+i*.04),d=R*(.3+rnd(i,5)*.5),x=Math.cos(a)*d,y=Math.sin(a)*d;
    for(let j=1;j<=6;j++){const q=a-dir*j*.07;puff(Math.cos(q)*d,Math.sin(q)*d,9-j,'190,255,235',al*(1-j/7)*.55)}
    yqKoi(x,y,a+dir*1.5708,1.3,al*.97,now,i%2)}
  // hai tầng vành vàng khối
  for(let i=0;i<4;i++){const a=i*1.5708+t*.32;yqBand(R,a+.06,a+1.36,6,al)}
  for(let i=0;i<5;i++){const a=i*1.2566-t*.45;yqBand(R*.9,a,a+.72,3.6,al*.92)}
  for(let i=0;i<8;i++)yqFret(R*.975,i*.785+t*.32+.75,al,1.05);
  for(let i=0;i<5;i++)yqFret(R*.9,i*1.2566-t*.45+.98,al,.68);
  // tia sáng dựng từ vành + bụi vàng
  ctx.globalCompositeOperation='lighter';
  for(let i=0;i<18;i++){const a=i*.349+t*.2,x=Math.cos(a)*R,y=Math.sin(a)*R,h=(26+rnd(i,3)*44)*(.6+.4*Math.sin(t*4+i*2)),w=3+rnd(i,4)*5,lg=ctx.createLinearGradient(x,y,x,y-h);lg.addColorStop(0,`rgba(255,205,80,${al*.55})`);lg.addColorStop(1,'rgba(255,230,150,0)');ctx.fillStyle=lg;ctx.beginPath();ctx.moveTo(x-w,y);ctx.quadraticCurveTo(x-w*.3,y-h*.6,x,y-h);ctx.quadraticCurveTo(x+w*.3,y-h*.6,x+w,y);ctx.fill()}
  for(let i=0;i<34;i++){const a=rnd(i,7)*6.28+t*.25,k=(t*.55+rnd(i,8))%1,d=R*(.6+rnd(i,9)*.45),x=Math.cos(a)*d,y=Math.sin(a)*d-k*34;puff(x,y,2.5+rnd(i,2)*4,i%4?'255,200,70':'140,255,210',al*Math.sin(k*3.14))}
  // đòn mở trận: lửa xoáy bung ra
  if(t<.75){const u=out(seg(t,0,.55)),f=1-seg(t,.3,.75);yqDisc(yqFire('spiral'),YQ_R*(.25+u*.85),t*7,f*.9);yqDisc(yqFire('ring'),YQ_R*(.3+u),-t*5,f);puff(0,0,YQ_R*.45,'255,230,160',(1-seg(t,0,.25))*.8)}
  ctx.restore()}
// vòng lửa xoáy (đạn melee): texture lửa sinh từ nhiễu, rìa tơi mềm, không viền cứng
const yqTex={};
function yqNoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,h=(a,b)=>{const v=Math.sin((((a%64)+64)%64)*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},u=xf*xf*(3-2*xf),w=yf*yf*(3-2*yf);return(h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-w)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*w}
function yqFire(kind){if(yqTex[kind])return yqTex[kind];const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),img=g.createImageData(N,N),ramp=[[0,150,15,30],[.3,225,40,15],[.55,255,115,15],[.78,255,205,50],[1,255,252,190]],sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const dx=(x-128)/128,dy=(y-128)/128,r=Math.hypot(dx,dy);if(r>=1)continue;const q=Math.atan2(dy,dx)/6.28319+.5,
      n=.65*yqNoise(q*10,r*6)+.35*yqNoise(q*24,r*14+9),m=yqNoise(q*5+31,r*3+4);let v=0,al=0;
    if(kind==='spiral'){ // một dải lửa dày cuộn xoắn: mép ngoài gắt, lửa tan dần vào trong
      for(let k=0;k<3;k++){const u=(k+q)/2.15;if(u>1.08)continue;const rr=.08+.7*u+(n-.5)*.07,d=r-rr,w=.03+.11*sm(0,.45,u),body=d>0?1-sm(0,.035,d):Math.exp(-Math.pow(d/w,2)),ends=sm(0,.07,u)*(1-sm(.78,1.08,u)),val=body*ends;
        if(val>al){al=val;v=Math.max(0,Math.min(1,val*(1.02-u*.45)+(n-.5)*.35+(d>-.02&&d<.03?.22:0)))}}
      const core=Math.exp(-r*r*90);if(core>al){al=core;v=.95}al*=.96}
    else{ // viền ngoài mỏng như kính, loang vài mảng lửa đỏ
      const rim=Math.exp(-Math.pow((r-.9-(m-.5)*.06)/.014,2))*.55+Math.exp(-Math.pow((r-.8-(n-.5)*.05)/.01,2))*.4*sm(.35,.65,m),lick=Math.exp(-Math.pow((r-.86-(n-.5)*.2)/.075,2))*sm(.5,.76,m),haze=sm(.55,.88,r)*(1-sm(.9,.98,r))*.16;
      al=Math.min(1,rim+lick*.95+haze);v=Math.max(0,Math.min(1,lick>rim?.22+n*.4*lick:rim*1.35))}
    let i=1;while(i<ramp.length-1&&ramp[i][0]<v)i++;const A=ramp[i-1],B=ramp[i],k=(v-A[0])/(B[0]-A[0]),o=(y*N+x)*4;
    for(let j=0;j<3;j++)img.data[o+j]=A[j+1]+(B[j+1]-A[j+1])*k;img.data[o+3]=Math.min(255,al*255)}
  g.putImageData(img,0,0);return yqTex[kind]=c}
function yqLayer(kind,R,rot,al,dy=0){if(al<=0||R<=0)return;ctx.save();ctx.translate(0,dy);ctx.scale(1,.66);ctx.rotate(rot);ctx.globalAlpha=Math.min(1,al);const d=R*1.14;ctx.drawImage(yqFire(kind),-d,-d,d*2,d*2);ctx.restore()}
function yqSwirl(x,y,R,rot,al,lite){if(al<=0||R<=0)return;ctx.save();ctx.translate(x,y);
  // mặt đĩa trong như kính
  ctx.fillStyle=`rgba(255,200,150,${al*.09})`;ctx.beginPath();ctx.ellipse(0,0,R,R*.66,0,0,7);ctx.fill();
  ctx.globalCompositeOperation='lighter';puff(0,0,R*1.2,'255,80,20',al*.14);
  const h=R*.17,spin=rot*.55;
  // thành lửa: chồng dải xoắn theo chiều cao
  ctx.globalCompositeOperation='source-over';
  if(!lite)for(let i=0;i<4;i++)yqLayer('spiral',R,spin-(3-i)*.035,al*(.1+i*.05),h*(1-i/4));
  yqLayer('spiral',R,spin,al*.97);
  ctx.globalCompositeOperation='lighter';
  yqLayer('ring',R*1.06,rot*.32,al*.95);if(!lite)yqLayer('ring',R*1.02,rot*.32+.25,al*.4,-h*.8);
  puff(0,0,R*.2,'255,210,90',al*.3);
  // tia sáng dựng lên
  if(!lite)for(let i=0;i<7;i++){const k=(rot*.13+rnd(i,4))%1,a=rnd(i,5)*6.28,d=R*(.1+rnd(i,6)*.55),px=Math.cos(a)*d,py=Math.sin(a)*d*.66,H=R*(.45+rnd(i,7)*.45),g=ctx.createLinearGradient(px,py,px,py-H);g.addColorStop(0,`rgba(255,215,120,${al*.5*Math.sin(k*3.14)})`);g.addColorStop(1,'rgba(255,230,170,0)');ctx.fillStyle=g;const w=2+rnd(i,8)*3;ctx.beginPath();ctx.moveTo(px-w,py);ctx.quadraticCurveTo(px-w*.3,py-H*.55,px,py-H);ctx.quadraticCurveTo(px+w*.3,py-H*.55,px+w,py);ctx.fill()}
  for(let i=0;i<8;i++){const k=(rot*.19+rnd(i,9))%1,a=rnd(i,10)*6.28,d=R*(.6+rnd(i,11)*.55);puff(Math.cos(a)*d,Math.sin(a)*d*.66-k*R*.4,1.5+rnd(i,12)*2.5,'255,200,90',al*Math.sin(k*3.14))}
  ctx.restore()}
// lân hoả tiên: linh thú bằng lửa phóng vút lên trời, thân uốn lượn
function yqFlame(pts,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=4)ctx.quadraticCurveTo(pts[i],pts[i+1],pts[i+2],pts[i+3]);ctx.closePath();ctx.fill()}
function yqLion(l,now){const t=(now-l.t0)/1000,up=out(seg(t,0,.5)),al=(1-seg(t,.65,1.1))*Math.min(1,t*12),H=175*up;ctx.save();ctx.translate(l.x,l.y);ctx.globalCompositeOperation='lighter';
  // cột lửa và sóng ở chân
  if(t>.26){const u=seg(t,.26,.75);yqLayer('ring',3.5*M*(.3+out(u)*.8),l.seed+u*2,(1-u)*.85);puff(0,0,75,'255,100,30',(1-u)*.5)}
  const body=k=>[Math.sin(k*7.5-t*11)*17*Math.sin(k*2.6),-H*(1-k)];
  for(const [w,rgb,a] of [[24,'225,45,25',.4],[13,'255,140,35',.6],[5,'255,235,150',.9]])for(let i=1;i<=24;i++){const k=i/24,[x0,y0]=body((i-1)/24),[x1,y1]=body(k);ctx.strokeStyle=`rgba(${rgb},${al*a*(1-k*.8)})`;ctx.lineWidth=w*(1-k*.85)+1;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()}
  // lửa vây dọc thân
  for(const k of [.2,.38,.57,.75]){const [x,y]=body(k),s=(1-k)*1.25,w=Math.sin(now/70+k*20)*4;for(const d of [-1,1])yqFlame([x,y-6*s, x+d*16*s,y, x+d*(30*s)+w,y+30*s, x+d*8*s,y+14*s, x,y+10*s],`rgba(255,110,30,${al*.55})`)}
  // đầu: mõm nhọn hướng lên, bờm lửa và gạc bay ngược xuống
  const [hx,hy]=body(0);ctx.translate(hx,hy);ctx.scale(.7+up*.45,.7+up*.45);puff(0,0,38,'255,150,40',al*.6);
  for(const d of [-1,1]){const w=Math.sin(now/60+d)*4;
    yqFlame([d*6,-4, d*30,-6, d*34+w,38, d*16,12, d*5,8],`rgba(235,55,25,${al*.8})`);
    yqFlame([d*5,-6, d*22,-10, d*23-w,24, d*11,6, d*3,3],`rgba(255,150,35,${al*.85})`);
    ctx.strokeStyle=`rgba(255,220,110,${al})`;ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(d*6,-9);ctx.quadraticCurveTo(d*20,-17,d*22,-32);ctx.moveTo(d*16,-17);ctx.lineTo(d*28,-20);ctx.stroke();
    ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(d*3,-20);ctx.bezierCurveTo(d*24,-30,d*16,8,d*36+w,18);ctx.stroke()}
  yqFlame([0,-32, 8,-18, 11,-4, 9,8, 0,14, -9,8, -11,-4, -8,-18, 0,-32],`rgba(255,185,60,${al*.95})`);
  yqFlame([0,-27, 3,-16, 4,-4, 2,2, 0,6, -2,2, -4,-4, -3,-16, 0,-27],`rgba(255,250,215,${al})`);
  for(const d of [-1,1]){yqFlame([d*3,-9, d*6,-11, d*9,-7, d*6,-8, d*3,-9],`rgba(255,255,255,${al})`);puff(d*6,-9,5,'120,255,220',al)}
  ctx.restore();
  ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<12;i++){const k=seg(t,.1+rnd(i,l.seed)*.3,1.1);if(k<=0||k>=1)continue;const a=rnd(i,l.seed+1)*6.28,d=12+rnd(i,l.seed+2)*55*k;puff(l.x+Math.cos(a)*d,l.y-rnd(i,l.seed+3)*H+Math.sin(a)*d*.5+k*k*30,2.5+rnd(i,2)*3,'255,210,90',1-k)}ctx.restore()}
function drawYienFloor(){const s=ev.yq;if(!s||!ctx)return;const now=performance.now();ctx.save();ctx.lineCap='butt';for(const z of s.zones)yqZone(z,now);ctx.restore()}
function drawYien(){if(!ctx)return;const s=ev.yq,now=performance.now(),p=S.player;ctx.save();ctx.lineCap='round';
 // kẻ địch hoá cá
 for(const e of enemies){if(!(e.koiUntil>now)||e.air)continue;const r=(e.r||14)+5;puff(e.x,e.y,r*2,'60,200,220',.7);ctx.fillStyle='rgba(25,110,135,.95)';ctx.beginPath();ctx.arc(e.x,e.y,r,0,7);ctx.fill();ctx.strokeStyle='#bff6ff';ctx.lineWidth=2;ctx.stroke();
   yqKoi(e.x,e.y+Math.sin(now/140+e.x)*3,Math.sin(now/260+e.y)*.45,1.25,1,now,false);for(let i=0;i<3;i++){const k=(now/900+i/3)%1;ctx.strokeStyle=`rgba(220,250,255,${1-k})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(e.x+9+i*3,e.y-r-k*14,2+i,0,7);ctx.stroke()}}
 if(s){
  // khiên khi còn khiên và trong 7s
  for(const z of s.zones){const t=(now-z.t0)/1000;if(t>=7||!(p.shield>0))continue;const al=Math.min(1,t*5)*(1-seg(t,6.5,7)),R=34+Math.sin(now/220)*2;ctx.save();ctx.translate(p.x,p.y);ctx.globalCompositeOperation='lighter';
    const g=ctx.createRadialGradient(0,0,R*.45,0,0,R);g.addColorStop(0,'rgba(255,150,40,0)');g.addColorStop(1,`rgba(255,170,60,${al*.4})`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R,0,7);ctx.fill();
    yqArc(R,0,6.283,'170,255,200',1.4,al*.5);for(const [r,sp,rgb,len] of [[R+2,1.9,'255,130,30',1.5],[R-4,-2.4,'255,205,60',1.1],[R+6,1.2,'255,90,60',.7]])for(const h of [0,3.14]){const a=now/1000*sp+h;yqArc(r,a,a+len,rgb,3,al*.85)}
    for(let i=0;i<5;i++){const a=now/600+i*1.256;puff(Math.cos(a)*(R+5),Math.sin(a)*(R+5),5,'255,220,110',al)}ctx.restore()}
  ctx.globalCompositeOperation='lighter';
  for(const r of s.rings){{const c=Math.cos(r.a),n=Math.sin(r.a),R=3.5*M,L=Math.min(110,15*M-r.left);for(let j=3;j>=1;j--){const d=L*j/3.2;yqSwirl(r.x-c*d,r.y-n*d,R*(1-j*.17),now/110-j*.9,.34-j*.085,true)}for(let i=0;i<22;i++){const k=(now/340+rnd(i,11))%1,o=(rnd(i,12)-.5)*R*1.5*(1-k*.4),d=R*.4+k*(L+30);puff(r.x-c*d-n*o,r.y-n*d+c*o*.72-k*10,(1-k)*7+1.5,i%3?'255,120,30':'255,210,90',(1-k)*.65)}}yqSwirl(r.x,r.y,3.5*M,now/80,1)}
  s.booms=s.booms.filter(b=>now-b.t0<600);
  for(const b of s.booms){const t=(now-b.t0)/1000,u=out(seg(t,0,.25)),al=1-seg(t,.22,.6),R=3.5*M;yqSwirl(b.x,b.y,R*(.7+u*.55),t*16+b.seed,al);ctx.save();ctx.translate(b.x,b.y);const fl=1-seg(t,0,.14);if(fl>0)puff(0,0,R*.9,'255,240,180',fl*.85);
    yqLayer('ring',R*(.35+u*1.1),b.seed+t*3,al*.9);for(let i=0;i<12;i++){const a=i*.524+b.seed,d=R*(.5+out(seg(t,0,.55))*(.6+rnd(i,b.seed)*.6));puff(Math.cos(a)*d,Math.sin(a)*d-t*22,5*(1-t)+2,i%3?'255,190,60':'120,255,220',al)}ctx.restore()}
  ctx.globalCompositeOperation='source-over';for(const l of s.lions)yqLion(l,now)}
 ctx.restore()}
const hazardBaseYq=drawHazards;drawHazards=function(){drawYienFloor();hazardBaseYq()};
const companionBaseYq=drawCompanion;drawCompanion=function(ts){companionBaseYq(ts);drawYien()};

// ===== YOGOME (event Hồ Chân Trời, v94) =====
const YG='YOGOME';
function ygState(){return ev.yg||(ev.yg={dom:null,dragons:[],casts:[],frames:[],bursts:[]})}
function ygBoom(x,y,s){ygState().bursts.push({x,y,s,t0:performance.now(),seed:Math.random()*99})}
function ygActive(){return !!ev.yg?.dom}
function ygDragonAt(x,y,dmg,side){const st=ygState();st.turn=(st.turn??-1)+1;st.dragons.push({style:st.turn%4,x,y,dmg,side:side||(Math.random()<.5?-1:1),t0:performance.now(),hit:false,seed:Math.random()*99})}
SKILLS[YG]=c=>{const now=performance.now(),p=c.p;ygState().dom={t0:now,x:p.x,y:p.y,sk:c.sk,next:now+450};floatText(p.x,p.y-55,'🌸 HỒ CHÂN TRỜI TĨNH LẶNG','#dff4ff')};
function ygMelee(t,m){const p=S.player;ygState().casts.push({x:p.x,y:p.y,tx:t.x,ty:t.y,m,sk:skillAtk(YG),t0:performance.now(),burst:false,seed:Math.random()*99})}
function ygMove(dt){const s=ev.yg;if(!s)return;const now=performance.now(),d=s.dom;
  if(d){if(now-d.t0>=10000)s.dom=null;else if(now>=d.next){const t=closestEnemy();if(t){ygDragonAt(t.x,t.y,d.sk*2);d.next=now+2000}}}
  for(const q of s.dragons)if(!q.hit&&now-q.t0>=700){q.hit=true;ygBoom(q.x,q.y,1.35);for(const e of box(q.x,q.y,7))petHit(e,q.dmg,'#bfe9ff')}
  s.dragons=s.dragons.filter(q=>now-q.t0<1300);
  for(const c of [...s.casts]){const t=now-c.t0;if(!c.burst&&t>=350){c.burst=true;ygBoom(c.tx,c.ty,.85);for(const e of box(c.tx,c.ty,7))petHit(e,c.m,'#bfe9ff')}
    if(t>=750){s.casts.splice(s.casts.indexOf(c),1);s.frames.push({x:c.tx,y:c.ty,t0:now,seed:c.seed});if(Math.random()<.3)ygDragonAt(c.tx,c.ty,c.sk*1.5)}}
  s.bursts=s.bursts.filter(b=>now-b.t0<1100);
  s.frames=s.frames.filter(f=>now-f.t0<3000);
  for(const f of s.frames)for(const e of box(f.x,f.y,7))slow(e,.15,.3)}
const eventBaseYg=eventPassives;eventPassives=function(ts,dt){eventBaseYg(ts,dt);if(!gameOver)ygMove(dt)};

// --- vẽ nền: hồ tiên, núi ảo, cổng torii ---
const ygArt={};
function ygCanvas(key,w,h,draw){if(!ygArt[key]){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));ygArt[key]=c}return ygArt[key]}
// núi tiên thuỷ mặc: đường sống núi từ nhiễu, sườn loang mực, chân tan vào sương
function ygMount(v,far){return ygCanvas('m'+v+(far?'f':''),360,300,g=>{const top=[],base=far?[92,142,188]:[34,78,128],lit=far?[205,232,248]:[150,200,232];
  for(let x=0;x<360;x++){const u=(x-180)/180,main=Math.pow(Math.max(0,1-Math.abs(u+(v%3-1)*.14)*1.35),1.5),side=Math.pow(Math.max(0,1-Math.abs(u-(v%2?.45:-.48))*2.6),1.3)*.6,
      n=(yqNoise(x/34+v*9,v)-.5)*.3+(yqNoise(x/11+v*5,v+3)-.5)*.11+(yqNoise(x/4,v+7)-.5)*.035;top[x]=292-Math.max(0,Math.max(main,side)*(1+n*1.3)+n*.12*(1-Math.abs(u)))*262}
  const img=g.createImageData(360,300);for(let x=0;x<360;x++)for(let y=Math.max(0,Math.floor(top[x]));y<300;y++){const d=y-top[x],slope=(top[Math.min(359,x+3)]-top[Math.max(0,x-3)])/6,
      cun=yqNoise((x+d*.35*(slope>0?-1:1))/5+v,y/38),wash=yqNoise(x/46+v,y/30),k=Math.max(0,Math.min(1,(slope<0?.42:.06)+(cun-.5)*.9+(wash-.5)*.6+(d<3?.55:0))),o=(y*360+x)*4;
    for(let j=0;j<3;j++)img.data[o+j]=base[j]+(lit[j]-base[j])*k;img.data[o+3]=255*Math.min(1,d/1.5)*Math.min(1,Math.max(0,(292-y)/110))}
  g.putImageData(img,0,0);ygArt['r'+v+(far?'f':'')]=top})}
function ygPeak(x,y,w,h,a,far){const o=ctx.globalAlpha;ctx.globalAlpha=o*Math.min(1,a);const v=Math.abs(Math.round(x*7+w*3))%5;ctx.drawImage(ygMount(v,far),x-w*1.15,y-h*1.12,w*2.3,h*1.15);ctx.globalAlpha=o}
function ygToriiArt(){return ygCanvas('torii',600,460,g=>{g.translate(300,440);g.scale(2,2);
  const lg=(x0,x1,c)=>{const q=g.createLinearGradient(x0,0,x1,0);c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v));return q},red=['#5a0f10','#b4281f','#e65a3c','#a8231d','#4c0c0e'],
    shape=(pts,fill)=>{g.fillStyle=fill;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=4)g.quadraticCurveTo(pts[i],pts[i+1],pts[i+2],pts[i+3]);g.closePath();g.fill()};
  for(const s of [-1,1]){const x=s*72;shape([x-8,-6, x-7,-80,x-5.5,-166, x,-166,x+5.5,-166, x+7,-80,x+8,-6],lg(x-8,x+8,red));shape([x-11,0, x-12,-14,x-8,-18, x,-20,x+8,-18, x+12,-14,x+11,0],lg(x-11,x+11,['#0c0a10','#3a3440','#15121a']));g.fillStyle='rgba(20,6,8,.45)';g.fillRect(x-7,-132,14,4)}
  g.fillStyle=lg(0,0,['#000','#000']);const beam=g.createLinearGradient(0,-134,0,-118);beam.addColorStop(0,'#e0503a');beam.addColorStop(1,'#7c1714');g.fillStyle=beam;g.fillRect(-96,-134,192,13);
  g.fillStyle=lg(-7,7,red);g.fillRect(-7,-164,14,31);g.fillStyle='#1c1218';g.fillRect(-13,-160,26,22);g.strokeStyle='#d9a94a';g.lineWidth=1.2;g.strokeRect(-11,-158,22,18);
  const b2=g.createLinearGradient(0,-182,0,-160);b2.addColorStop(0,'#f0684a');b2.addColorStop(1,'#8c1b16');shape([-112,-181, 0,-163,112,-181, 110,-172,107,-164, 0,-150,-107,-164, -110,-172,-112,-181],b2);
  const roof=g.createLinearGradient(0,-198,0,-168);roof.addColorStop(0,'#565064');roof.addColorStop(.45,'#231d2b');roof.addColorStop(1,'#0e0a12');shape([-132,-198, 0,-172,132,-198, 125,-186,116,-178, 0,-161,-116,-178, -125,-186,-132,-198],roof);
  g.strokeStyle='rgba(215,230,255,.6)';g.lineWidth=1;g.beginPath();g.moveTo(-131,-197);g.quadraticCurveTo(0,-171,131,-197);g.stroke();
  // dây thừng bện và giấy trắng
  for(let i=0;i<=56;i++){const u=i/56,x=-68+136*u,y=-108+34*u*(1-u),r=1.8+3.4*Math.sin(u*3.14);g.fillStyle=i%2?'#e9d9b0':'#bfa572';g.beginPath();g.ellipse(x,y,r*.8,r,.6,0,7);g.fill()}
  g.fillStyle='#f6fbff';for(const k of [-36,0,36]){const y=-99+(k?-3:0);g.beginPath();[[0,0],[5,0],[2,8],[7,8],[3,17],[7,17],[-2,30],[0,20],[-4,20],[0,11],[-4,11]].forEach(([u,v],i)=>g[i?'lineTo':'moveTo'](k+u,y+v));g.fill()}})}
function ygTorii(x,y,al){const img=ygToriiArt();ctx.save();ctx.translate(x,y);const o=ctx.globalAlpha;
  // bóng nước: từng lát rung nhẹ
  const t=performance.now()/420;for(let i=0;i<22;i++){ctx.globalAlpha=o*al*.3*(1-i/22);ctx.drawImage(img,0,440-(i+1)*20,600,20,-150+Math.sin(t+i*.8)*(1+i*.28),i*6,300,6.4)}
  ctx.globalAlpha=o*al;puff(0,4,120,'190,230,255',.35*al);ctx.drawImage(img,-150,-220,300,230);ctx.restore()}
// toàn bộ cảnh núi tiên nằm ở rìa bản đồ (toạ độ thế giới), dựng sẵn một lần
function ygScenery(){return ygCanvas('scene',WW,WH,g=>{const list=[],falls=[],R=(a,b)=>rnd(a,b+40);
  const add=(x,y,w,h,layer,id)=>list.push({x,y,w,h,layer,id});
  for(let i=0;i<14;i++)add(i*122+R(i,1)*80-30,120+R(i,2)*34,62+R(i,3)*40,70+R(i,4)*55,0,i);
  for(let i=0;i<10;i++)add(i*178+R(i,5)*90-20,185+R(i,6)*40,70+R(i,7)*55,100+R(i,8)*75,1,i+20);
  [[90,262,105,215],[215,238,62,120],[455,232,54,105],[540,268,88,160],[1060,258,96,190],[1165,228,56,118],[1420,246,66,135],[1530,285,112,230]].forEach(([x,y,w,h],i)=>add(x,y,w,h,2,i+40));
  for(let i=0;i<7;i++)for(const sd of [0,1]){const d=28+R(i,9+sd)*105,x=sd?WW-d:d,y=350+i*92+R(i,11+sd)*44;add(x,y,56+R(i,13+sd)*46,100+R(i,15+sd)*110,d>90?1:2,i*2+sd+60)}
  for(let i=0;i<12;i++)add(i*146+R(i,17)*90-20,WH-30-R(i,18)*38,66+R(i,19)*48,62+R(i,20)*60,1,i+80);
  for(let i=0;i<8;i++)add(i*225+R(i,21)*120,WH+8,90+R(i,22)*60,85+R(i,23)*75,2,i+100);
  list.sort((a,b)=>a.y-b.y);
  const mist=(x,y,rx,ry,a)=>{g.save();g.translate(x,y);g.scale(1,ry/rx);const q=g.createRadialGradient(0,0,0,0,0,rx);q.addColorStop(0,`rgba(222,242,252,${a})`);q.addColorStop(1,'rgba(222,242,252,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,rx,0,7);g.fill();g.restore()};
  const pine=(x,y,s,a)=>{g.strokeStyle=`rgba(20,48,70,${a})`;g.lineWidth=1.6*s;g.beginPath();g.moveTo(x,y+3*s);g.quadraticCurveTo(x+2*s,y-7*s,x,y-17*s);g.stroke();g.fillStyle=`rgba(24,66,88,${a})`;for(let k=0;k<4;k++){const yy=y-16*s+k*4.6*s,w=(3.5+k*2.3)*s;g.beginPath();g.moveTo(x,yy-4*s);g.quadraticCurveTo(x+w*.4,yy,x+w,yy+2.5*s);g.quadraticCurveTo(x,yy+.5*s,x-w,yy+2.5*s);g.quadraticCurveTo(x-w*.4,yy,x,yy-4*s);g.fill()}};
  const bloom=(x,y,s,seed)=>{g.strokeStyle='rgba(70,45,60,.9)';g.lineWidth=2*s;g.beginPath();g.moveTo(x,y+4*s);g.quadraticCurveTo(x-3*s,y-6*s,x+4*s,y-13*s);g.moveTo(x-1*s,y-4*s);g.lineTo(x-9*s,y-11*s);g.stroke();
    for(let i=0;i<46;i++){const a=R(i,seed)*6.28,d=Math.sqrt(R(i,seed+1));g.fillStyle=['rgba(255,176,208,.92)','rgba(255,214,232,.95)','rgba(232,132,180,.85)'][i%3];g.beginPath();g.arc(x+Math.cos(a)*d*14*s,y-14*s+Math.sin(a)*d*8*s,1.4*s+R(i,seed+2)*1.6*s,0,7);g.fill()}};
  for(const m of list){const far=m.layer===0,v=m.id%5,img=ygMount(v,far),top=ygArt['r'+v+(far?'f':'')],flip=m.id%2?-1:1,dw=m.w*2.3,dh=m.h*1.15,
      at=sx=>[m.x+flip*(sx/360-.5)*dw,m.y-m.h*1.12+(top[sx]/300)*dh];
    const paint=(sy,a)=>{g.save();g.globalAlpha=a;g.translate(m.x,m.y);g.scale(flip,sy);g.drawImage(img,-m.w*1.15,-m.h*1.12,dw,dh);g.restore()};
    paint(-.45,far?.1:.2);paint(1,[.55,.82,1][m.layer]);
    if(!far){const cols=[];for(let sx=70;sx<=290;sx+=13)if(top[sx]<235&&R(sx,m.id)<(m.layer===2?.55:.32))cols.push(sx);
      for(const sx of cols){const [x,y]=at(sx),s=(m.layer===2?.95:.62)*(.7+R(sx,m.id+1)*.6);pine(x,y+9,s,m.layer===2?.95:.7)}
      if(m.layer===2&&m.h>130){let best=180;for(let sx=110;sx<250;sx++)if(top[sx]<top[best])best=sx;const [x,y]=at(best+14),y1=m.y-14;
        if(y1-y>60){for(const [w,a] of [[9,.22],[4.5,.6],[1.6,.95]]){g.strokeStyle=`rgba(232,248,255,${a})`;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y+30);g.bezierCurveTo(x+9,y+(y1-y)*.45,x-7,y+(y1-y)*.7,x+3,y1);g.stroke()}falls.push([x,y+30,y1]);mist(x+3,y1,34,13,.95)}
        let tx=m.id%2?104:256;while(top[tx]>185&&tx!==180)tx+=tx<180?1:-1;const [bx,by]=at(tx);bloom(bx,by+12,1.05,m.id)}}
    mist(m.x+(R(m.id,31)-.5)*m.w,m.y-6,m.w*1.45,m.h*.17,far?.55:.42)}
  ygArt.falls=falls})}
function ygLife(now,al){for(const [x,y0,y1] of ygArt.falls||[])for(let i=0;i<7;i++){const k=(now/900+i/7)%1,u=k*k,y=y0+(y1-y0)*u,dx=u<.45?u*14:6-(u-.45)*16;puff(x+dx,y,2.6,'255,255,255',.9*al*Math.sin(k*3.14))}
  for(let i=0;i<9;i++){const k=(now/26000+i/9)%1;puff(i<5?k*WW:(i%2?70:WW-70)+Math.sin(now/5000+i)*40,i<5?225+Math.sin(i*2)*55:250+k*(WH-300),75,'225,245,255',.22*al)}
  // đàn hạc bay ngang dãy núi phía trên
  for(let i=0;i<5;i++){const x=(now*.022+i*34+(i>2?520:0))%(WW+200)-100,y=105+i%3*17+Math.sin(now/900+i)*9,f=Math.sin(now/170+i*1.3)*6;ctx.strokeStyle=`rgba(250,253,255,${.95*al})`;ctx.lineWidth=2.2;ctx.beginPath();ctx.moveTo(x-11,y-f);ctx.quadraticCurveTo(x-4,y-3,x,y);ctx.quadraticCurveTo(x+4,y-3,x+11,y-f);ctx.stroke();ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+9,y+2);ctx.stroke()}}

function drawFloorFx(){const d=ev.yg?.dom;if(!d||!ctx)return;const now=performance.now(),t=(now-d.t0)/1000,al=1-seg(t,9.4,10),R=out(seg(t,0,.45))*1900,cam=camPos(),vw=canvas.width,vh=canvas.height;
  ctx.save();ctx.beginPath();ctx.arc(d.x,d.y,R+1,0,7);ctx.clip();ctx.globalAlpha=al;
  const g=ctx.createLinearGradient(0,0,0,WH);g.addColorStop(0,'#8fc9e6');g.addColorStop(.18,'#3f8fc4');g.addColorStop(.55,'#17649c');g.addColorStop(1,'#0e4474');ctx.fillStyle=g;ctx.fillRect(0,0,WW,WH);
  // mặt hồ: vệt sáng ngang lăn tăn và vài vòng gợn
  ctx.lineCap='round';for(let gx=Math.floor(cam.x/90)-1;gx<=(cam.x+vw)/90+1;gx++)for(let gy=Math.floor(cam.y/46)-1;gy<=(cam.y+vh)/46+1;gy++){const r=rnd(gx,gy),x=gx*90+r*80+Math.sin(now/900+gy)*8,y=gy*46+rnd(gy,gx)*30,a=Math.max(0,Math.sin(now/700+r*30));ctx.strokeStyle=`rgba(220,245,255,${a*.3*al})`;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(x-10-r*16,y);ctx.lineTo(x+10+r*16,y);ctx.stroke()}
  for(let i=0;i<7;i++){const k=(now/2600+i/7)%1,n=Math.floor(now/2600+i/7),x=cam.x+rnd(i,n)*vw,y=cam.y+rnd(n,i+3)*vh;ctx.strokeStyle=`rgba(210,240,255,${(1-k)*.4*al})`;ctx.lineWidth=1.5;for(const q of [1,.6]){ctx.beginPath();ctx.ellipse(x,y,k*60*q,k*24*q,0,0,7);ctx.stroke()}}
  // núi tiên ở rìa bản đồ
  ctx.drawImage(ygScenery(),0,0);ygLife(now,al);
  ygTorii(WW/2,WH/2,al);
  // cánh hoa trôi
  for(let i=0;i<26;i++){const x=cam.x+((rnd(i,14)*vw+now*(.014+rnd(i,15)*.02))%vw),y=cam.y+((rnd(i,16)*vh+now*.012)%vh)+Math.sin(now/600+i)*7;ctx.fillStyle=`rgba(255,${190+(i%3)*25},225,${.8*al})`;ctx.beginPath();ctx.ellipse(x,y,4.5,2.4,now/700+i,0,7);ctx.fill()}
  ctx.restore();
  if(R<1850){ctx.strokeStyle=`rgba(235,252,255,${1-seg(t,.2,.45)})`;ctx.lineWidth=14;ctx.beginPath();ctx.arc(d.x,d.y,R,0,7);ctx.stroke()}}

// --- rồng nước: thân liền khối uốn lượn, bờm và cánh tiên, đầu vẽ riêng ---
// lửa nước: dải lưỡi lửa trắng xanh sinh từ nhiễu, rìa tơi
function ygWispTex(v){return ygCanvas('wisp'+v,256,96,g=>{const img=g.createImageData(256,96),ramp=[[0,40,85,185],[.35,75,150,230],[.65,160,220,255],[1,250,254,255]];
  for(let y=0;y<96;y++)for(let x=0;x<256;x++){const u=x/256,c=48+Math.sin(u*(4+v)+v*2)*17*u,hw=38*Math.pow(1-u,.65)*Math.min(1,u*5+.4),n=.6*yqNoise(x/30+v*11,y/9+u*2)+.4*yqNoise(x/12+v*7,y/5),d=Math.abs(y-c)/(hw+1)+(n-.5)*1.5*(.35+u);
    let a=Math.max(0,Math.min(1,(1.05-d)*1.7))*(1-u*u*u);const k=Math.max(0,Math.min(1,(1-d)*.85+(n-.5)*.7-u*.25));let m=1;while(m<3&&ramp[m][0]<k)m++;const A=ramp[m-1],B=ramp[m],f=(k-A[0])/(B[0]-A[0]),o=(y*256+x)*4;
    for(let q=0;q<3;q++)img.data[o+q]=A[q+1]+(B[q+1]-A[q+1])*f;img.data[o+3]=a*255}
  g.putImageData(img,0,0)})}
function ygWisp(c,x,y,a,len,wid,al,v,flip=1){if(al<=0)return;c.save();c.translate(x,y);c.rotate(a);c.scale(1,flip);c.globalAlpha*=Math.min(1,al);c.drawImage(ygWispTex(v%4),0,-wid/2,len,wid);c.restore()}
// đầu rồng dựng sẵn độ phân giải cao: khối sáng tối, hoa văn cuộn, không viền hoạt hình
function ygHead(){return ygCanvas('head5',660,500,g=>{g.translate(270,260);g.scale(3,3);g.lineCap=g.lineJoin='round';
  const P=(d,fill)=>{g.fillStyle=fill;g.fill(new Path2D(d))},L=(x0,y0,x1,y1,...c)=>{const q=g.createLinearGradient(x0,y0,x1,y1);c.forEach((v,i)=>q.addColorStop(i/(c.length-1),v));return q},
    edge=(d,col,w)=>{g.strokeStyle=col;g.lineWidth=w;g.stroke(new Path2D(d))},
    // gai nhọn cong vuốt ra sau
    blade=(x,y,len,wid,a,bend)=>{g.save();g.translate(x,y);g.rotate(a);const d=`M 0 ${-wid} Q ${len*.5} ${-wid+bend*.3} ${len} ${bend} Q ${len*.45} ${wid*.4+bend*.2} 0 ${wid} Z`;P(d,L(0,-wid,len*.7,wid,'#ffffff','#b9d9f6','#4a76b4'));edge(d,'#1f3f72',.7);g.restore()},
    // sừng: nhánh thuôn dần
    branch=(pts,w0,col)=>{const [a,b,c,d]=pts,B=(u,k)=>(1-u)**3*a[k]+3*(1-u)**2*u*b[k]+3*(1-u)*u*u*c[k]+u**3*d[k];for(const [m,cl,dy] of col)for(let q=0;q<24;q++){g.strokeStyle=cl;g.lineWidth=w0*m*(1-q/25);g.beginPath();g.moveTo(B(q/24,0),B(q/24,1)+dy);g.lineTo(B((q+1)/24,0),B((q+1)/24,1)+dy);g.stroke()}},
    antler=(col)=>{branch([[4,-20],[-14,-40],[-44,-36],[-68,-60]],10,col);branch([[-16,-34],[-20,-48],[-28,-56],[-24,-70]],6,col);branch([[-38,-41],[-46,-52],[-58,-52],[-66,-72]],5,col);branch([[-30,-38],[-46,-30],[-54,-28],[-72,-34]],5,col)};
  const soft=d=>{const n=d.match(/-?[\d.]+/g).map(Number),V=[];for(let i=0;i<n.length;i+=2)V.push([n[i],n[i+1]]);const m=V.length,at=(a,b,f)=>`${a[0]+(b[0]-a[0])*f} ${a[1]+(b[1]-a[1])*f}`;
    return V.map((v,i)=>`${i?'L':'M'} ${at(v,V[(i+m-1)%m],.38)} Q ${v[0]} ${v[1]} ${at(v,V[(i+1)%m],.38)}`).join(' ')+' Z'};
  [[-4,-16,3.5,82,28],[-8,-8,3.3,96,34],[-10,3,3.1,90,32],[-9,12,2.88,76,28],[-3,19,2.62,58,22],[2,-20,3.75,62,22]].forEach(([x,y,a,l,w],i)=>ygWisp(g,x,y,a,l,w,1,i));
  g.save();g.translate(14,-4);g.globalAlpha=.6;antler([[1,'#3f6aa8',0]]);g.restore();
  antler([[1.25,'#163463',0],[.95,'#a9c3e4',0],[.5,'#eef6ff',-.8]]);
  // gai má tỏa ra sau
  blade(2,-10,46,6,3.35,-7);blade(0,0,52,7,3.05,-4);blade(1,9,42,6,2.7,3);blade(6,15,30,5,2.35,5);
  P('M -4 0 L 72 -2 L 56 18 L 34 34 L 8 26 Z',L(10,26,60,0,'#040b1e','#0e2758','#2a66a8'));
  P('M 2 18 C 18 8 30 20 46 24 C 56 25 60 18 66 17 C 60 30 46 32 36 29 C 26 27 14 30 2 18 Z',L(0,10,50,30,'#3f7fc6','#d7f2ff'));
  const jaw='M -14 6 L 6 14 L 24 30 L 44 34 L 60 26 L 63 33 L 54 37 L 58 40 L 42 46 L 22 43 L 14 48 L 10 39 L -2 43 L -3 33 L -18 30 L -14 20 Z';
  const jw=soft(jaw);P(jw,L(8,16,18,46,'#e9f5ff','#86b0de','#213f6e'));edge(jw,'rgba(25,58,105,.75)',.6);
  const fang=(x,y,h,w=2.6)=>{const d=`M ${x-w} ${y} Q ${x+1} ${y+h*.35} ${x-.6} ${y+h} Q ${x+w+1} ${y+h*.45} ${x+w} ${y} Z`;P(d,L(x,y,x,y+h,'#cfe4f8','#ffffff'));edge(d,'#2c5488',.45)};
  fang(55,29,-19,3.2);fang(45,33,-7,2);fang(37,32,-8,2);fang(29,31,-6,2);fang(22,27,-9,2.4);
  // sọ: đường nét góc cạnh, mõm dài, chóp mũi hếch
  const top='M -16 -12 L -4 -22 L 10 -27 L 18 -21 L 30 -23 L 42 -13 L 54 -14 L 62 -24 L 70 -22 L 68 -17 L 78 -18 L 76 -8 L 80 -1 L 71 6 L 68 1 L 56 3 L 36 3 L 20 7 L 8 8 L -6 16 L -16 14 Z';
  const tp=soft(top);P(tp,L(16,-28,26,14,'#ffffff','#dff0ff','#8db6e4','#2f5690'));edge(tp,'rgba(25,58,105,.75)',.6);
  g.save();g.clip(new Path2D(tp));P('M -18 2 L 8 -2 L 30 -5 L 58 -4 L 82 -10 L 82 20 L -20 22 Z','rgba(30,66,125,.45)');P('M 20 -18 L 42 -9 L 56 -10 L 66 -20 L 56 -5 L 38 -4 Z','rgba(255,255,255,.85)');
    g.strokeStyle='rgba(55,100,160,.6)';g.lineWidth=.55;for(let r=0;r<5;r++)for(let c=0;c<7;c++){g.beginPath();g.arc(-13+c*5+(r%2)*2.5,-5+r*4.2,2.9,-1.25,1.25);g.stroke()}g.restore();
  edge('M 70 -12 C 62 -14 60 -6 68 -6','#173764',1.6);edge('M 74 -5 C 56 -4 46 -1 32 -1 C 24 0 18 3 10 3','rgba(35,70,125,.7)',.8);
  for(const [x,y,h,w] of [[66,3,23,3.4],[57,3,9,2.2],[49,3,7,2],[41,3,7,2],[33,4,6,2],[26,6,5,1.8]])fang(x,y,h,w);
  // mắt hẹp, dữ, dưới gờ mày sắc
  P('M 14 -13 L 26 -19 L 45 -11 L 30 -6 Z','#071633');
  g.shadowColor='#35f2ea';g.shadowBlur=24;P('M 19 -12.5 L 28 -15.5 L 41 -10.8 L 30 -9 Z',L(19,-15,41,-9,'#27d6d2','#e8fffd'));g.shadowBlur=0;P('M 31.5 -14.4 L 32.6 -12 L 31.3 -9.2 L 30.2 -12 Z','#041a28');
  const brow='M 46 -10 L 28 -20 L 14 -17 L -2 -24 L -20 -38 L -8 -22 L -22 -27 L -4 -15 L 12 -13 L 26 -18 Z';const bw=soft(brow);P(bw,L(0,-34,30,-12,'#ffffff','#d5ebff','#5b87c0'));edge(bw,'rgba(25,58,105,.8)',.6);
  blade(70,-20,20,3.4,-2.2,-6);blade(12,-25,30,4,3.55,-8);
  [[4,37,2.35,44,16],[18,45,2.12,38,14],[34,45,1.95,30,10]].forEach(([x,y,a,l,w],i)=>ygWisp(g,x,y,a,l,w,.95,i+1))})}
function ygSplash(x,y,k,s,seed){if(k<=0||k>=1)return;const a=Math.sin(Math.PI*Math.min(1,k*1.1+.05)),u=out(k);ctx.save();ygWhirl(x,y,95*s*out(Math.min(1,k*2.2)),k*.6,1-seg(k,.55,1));
  for(const d of [-1,1])ygWaveAt(x+d*(20+55*u)*s,y+10,.5*s*a,d,1-seg(k,.65,1),d>0?0:1);
  for(let i=0;i<18;i++){const g=rnd(i,seed)*6.283,v=(30+rnd(i,seed+1)*60)*s,up=Math.sin(3.14*k)*(30+rnd(i,seed+2)*70)*s;ygTear(x+Math.cos(g)*v*u,y+Math.sin(g)*v*.45*u-up,k<.5?-1.5708:1.5708,(2+rnd(i,seed+3)*3)*s,1-k)}ctx.restore()}
const YG_BIG=1.4;
// 4 kiểu đánh luân phiên: 0 bổ nhào, 1 cuộn xoáy, 2 lướt ngang, 3 phun thuỷ tiễn
function ygPath(q,t){const r=ygPathBase(q,t),at=r.at,k=q.style===1?1.12:1.38;r.at=u=>{const [a,b]=at(u);return[q.x+(a-q.x)*k,q.y+(b-q.y)*(q.style===1?1.3:1.22)]};r.span=Math.min(1,r.span+.2);const h=r.head;r.head=h*.45+h*h*(3-2*h)*.55;return r}
function ygPathBase(q,t){const d=q.side,x=q.x,y=q.y;
  if(q.style===1)return{head:Math.min(1,t/.75),span:.86,at:u=>{const a=u*Math.PI*4.3+(d>0?3.14:0),r=92-u*34;return[x+Math.cos(a*d)*r,y+44-u*140+Math.sin(a*d)*r*.36]}};
  const B=q.style===2?[[x-d*230,y+30],[x-d*100,y-80],[x+d*60,y+52],[x+d*190,y-50]]:q.style===3?[[x-d*220,y+50],[x-d*285,y-110],[x-d*200,y-130],[x-d*115,y-68]]:[[x-d*130,y+40],[x-d*215,y-120],[x+d*30,y-195],[x,y]];
  const amp=q.style===2?17:q.style===3?22:24;
  return{head:q.style===2?Math.min(1,t/1.22):q.style===3?out(seg(t,0,.5)):Math.min(1,t/.7),span:q.style===2?.62:.8,at:u=>{const v=1-u,c=[v*v*v,3*v*v*u,3*v*u*u,u*u*u];let px=0,py=0;B.forEach(([a,b],i)=>{px+=a*c[i];py+=b*c[i]});
    const w=Math.sin(u*12.5-t*8)*amp*Math.sin(u*3.14),dx=3*v*v*(B[1][0]-B[0][0])+6*v*u*(B[2][0]-B[1][0])+3*u*u*(B[3][0]-B[2][0]),dy=3*v*v*(B[1][1]-B[0][1])+6*v*u*(B[2][1]-B[1][1])+3*u*u*(B[3][1]-B[2][1]),l=Math.hypot(dx,dy)||1;return[px-dy/l*w,py+dx/l*w]}}}
// hiệu ứng nước riêng của từng kiểu (vẽ sau thân rồng)
function ygStyleFx(q,t,S){const x=q.x,y=q.y;ctx.save();ctx.lineCap='round';
  if(q.style===1){const al=Math.min(1,t*5)*(1-seg(t,.85,1.25)),H=235*out(seg(t,0,.7));ygWhirl(x,y+44,105*out(seg(t,0,.3)),t,al);
    for(let k=0;k<2;k++){const pts=[];for(let i=0;i<=40;i++){const v=i/40,a=k*3.14+v*8-t*13,r=42+v*88;pts.push([x+Math.cos(a)*r,y+44-v*H+Math.sin(a)*r*.3])}ygStream(pts,8,al*.5)}}
  if(q.style===2){const d=q.side,u=seg(t,.1,1.15);if(u>0&&u<1){const front=x-d*300+d*560*u;for(let i=4;i>=0;i--){const px=front-d*i*62;if(Math.abs(px-x)<310)ygWaveAt(px,y+52+Math.sin(i*1.7+t*9)*6,(.72-i*.09)*Math.min(1,u*5)*(1+.06*Math.sin(t*22+i)),d,(1-i*.14)*(1-seg(t,.9,1.15)),i%2)}}}
  if(q.style===3&&S.length){const h=S[S.length-1],a=Math.atan2(h.ty,h.tx),mx=h.x+Math.cos(a)*50,my=h.y+Math.sin(a)*50;
    const ch=seg(t,.32,.52);if(ch>0&&t<.54){puff(mx,my,10+ch*26,'215,245,255',ch);for(let i=0;i<10;i++){const b=i*.628+t*8,r=55*(1-ch)+8;puff(mx+Math.cos(b)*r,my+Math.sin(b)*r,4,'190,232,255',ch)}}
    if(t>.52&&t<1.05){const k=out(seg(t,.52,.7)),al=1-seg(t,.86,1.05),ex=mx+(x-mx)*k,ey=my+(y-my)*k,dx=x-mx,dy=y-my,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l;
      for(const [w,col,o] of [[46,'70,160,240',.35],[28,'140,208,255',.8],[15,'225,246,255',.95],[5,'255,255,255',1]]){ctx.strokeStyle=`rgba(${col},${al*o})`;ctx.lineWidth=w*(.85+.15*Math.sin(t*40));ctx.beginPath();ctx.moveTo(mx,my);ctx.lineTo(ex,ey);ctx.stroke()}
      for(const sg of [-1,1]){ctx.strokeStyle=`rgba(240,252,255,${al*.85})`;ctx.lineWidth=2.4;ctx.beginPath();for(let i=0;i<=24;i++){const u=i/24*k,w=Math.sin(u*22-t*26)*sg*(10+u*14),px=mx+dx*u+nx*w,py=my+dy*u+ny*w;ctx[i?'lineTo':'moveTo'](px,py)}ctx.stroke()}
      puff(mx,my,34,'225,246,255',al)}}
  ctx.restore()}
// thân + đầu rồng (n: pháp tuyến phía lưng)
function drawYgBody(S,t,al,d){const N=S.length-1,edge=(m,o=0)=>S.map(p=>[p.x+p.nx*(p.w*m+o),p.y+p.ny*(p.w*m+o)]),line=pts=>pts.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x,y)),ang=p=>Math.atan2(p.ty,p.tx),
    // lưỡi lửa mọc từ điểm trên thân, vuốt ngược về đuôi
    flame=(p,side,lean,len,wid,a,v)=>{const back=ang(p)+Math.PI,out_=Math.atan2(p.ny*side,p.nx*side),diff=Math.atan2(Math.sin(out_-back),Math.cos(out_-back));ygWisp(ctx,p.x+p.nx*side*p.w*.5,p.y+p.ny*side*p.w*.5,back+diff*lean+Math.sin(t*11+v*1.7)*.13,len,wid,a*al,v,diff>0?1:-1)};
  ctx.save();ctx.lineJoin=ctx.lineCap='round';
  for(let i=8;i<=N;i+=8)puff(S[i].x,S[i].y,S[i].w*3,'90,190,255',al*.28);
  // chùm lửa đuôi
  for(let k=0;k<7;k++)ygWisp(ctx,S[3].x,S[3].y,ang(S[3])+Math.PI+(k-3)*.27+Math.sin(t*10+k)*.14,105-Math.abs(k-3)*15,36,al*.95,k);
  // đôi cánh tiên bằng lửa mỏng
  const wg=S[Math.floor(N*.7)];for(let k=0;k<6;k++)flame(wg,k%2?1:-1,.34+Math.floor(k/2)*.17+Math.sin(t*12)*.07,135-Math.floor(k/2)*26,40,.6,k+1);
  // bờm lưng
  for(let i=4;i<N-3;i+=3){const p=S[Math.floor(i)];flame(p,1,.42+.14*Math.sin(i*2.1),18+p.w*2.7,8+p.w*.9,.95,Math.floor(i))}
  for(let i=9;i<N-6;i+=9)flame(S[i],-1,.3,16+S[i].w*1.6,6+S[i].w*.6,.65,i+2);
  // chân sau (phía xa) và chân trước
  const leg=(k,far)=>{const p=S[Math.floor(N*k)],sh=far?.55:1,hx=p.x-p.nx*(p.w+15)+p.tx*9,hy=p.y-p.ny*(p.w+15)+p.ty*9,kx=p.x-p.nx*(p.w+13)-p.tx*13,ky=p.y-p.ny*(p.w+13)-p.ty*13;
    flame({x:kx,y:ky,tx:p.tx,ty:p.ty,nx:p.nx,ny:p.ny,w:4},-1,.25,46,19,.85*sh,Math.floor(k*9));
    const limb=(x0,y0,x1,y1,w0,w1)=>{const a=Math.atan2(y1-y0,x1-x0),ox=-Math.sin(a),oy=Math.cos(a),mx=(x0+x1)/2,my=(y0+y1)/2,m=(w0+w1)*.66,g=ctx.createLinearGradient(mx+ox*m,my+oy*m,mx-ox*m,my-oy*m);
      g.addColorStop(0,`rgba(48,86,150,${al*sh})`);g.addColorStop(.45,`rgba(150,196,240,${al*sh})`);g.addColorStop(.8,`rgba(240,249,255,${al*sh})`);g.addColorStop(1,`rgba(120,170,225,${al*sh})`);ctx.fillStyle=g;
      ctx.beginPath();ctx.moveTo(x0+ox*w0,y0+oy*w0);ctx.quadraticCurveTo(mx+ox*m,my+oy*m,x1+ox*w1,y1+oy*w1);ctx.arc(x1,y1,w1,a+1.57,a-1.57,true);ctx.quadraticCurveTo(mx-ox*m*.8,my-oy*m*.8,x0-ox*w0,y0-oy*w0);ctx.arc(x0,y0,w0,a-1.57,a+1.57,true);ctx.fill();
      ctx.strokeStyle=`rgba(45,85,145,${al*sh*.6})`;ctx.lineWidth=.9;for(let r=.2;r<.8;r+=.17){ctx.beginPath();ctx.arc(x0+(x1-x0)*r,y0+(y1-y0)*r,(w0+(w1-w0)*r)*.7,a-1.1,a+1.1);ctx.stroke()}};
    limb(p.x-p.nx*p.w*.3,p.y-p.ny*p.w*.3,kx,ky,p.w*.5,6);limb(kx,ky,hx,hy,6.5,3.6);
    const base=Math.atan2(hy-ky,hx-kx);for(const o of [-1.15,-.4,.35,1.2]){const a=base+o,mx=hx+Math.cos(a)*12,my=hy+Math.sin(a)*12,c=a+.95*d;limb(hx,hy,mx,my,3.4,2);
      ctx.fillStyle=`rgba(255,255,255,${al*sh})`;ctx.strokeStyle=`rgba(70,115,180,${al*sh})`;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(mx+Math.cos(a+1.57)*2.4,my+Math.sin(a+1.57)*2.4);ctx.quadraticCurveTo(mx+Math.cos(a)*9,my+Math.sin(a)*9,mx+Math.cos(c)*13,my+Math.sin(c)*13);ctx.quadraticCurveTo(mx+Math.cos(a)*3,my+Math.sin(a)*3,mx+Math.cos(a-1.57)*2.4,my+Math.sin(a-1.57)*2.4);ctx.closePath();ctx.fill();ctx.stroke()}};
  leg(.3,true);leg(.68,true);
  for(let k=0;k<12;k++){const p=S[N-2-(k%4)*4],side=k%3===2?-1:1;flame(p,side,.3+(k%5)*.1,62-(k%4)*9,22,side>0?.9:.75,k)}
  // thân: khối tròn lưng tối, bụng sáng
  const up=edge(1),dn=edge(-1),body=()=>{ctx.beginPath();line(up);[...dn].reverse().forEach(([x,y])=>ctx.lineTo(x,y));ctx.closePath()};
  ctx.fillStyle=`rgba(40,78,142,${al})`;body();ctx.fill();ctx.save();body();ctx.clip();
  for(const [m,wd,col,a] of [[.12,1.35,'92,146,212',1],[-.12,1,'170,208,244',.95],[-.34,.62,'222,240,255',.95]])for(let i=1;i<=N;i++){const p=S[i],q=S[i-1];ctx.strokeStyle=`rgba(${col},${al*a})`;ctx.lineWidth=p.w*wd;ctx.beginPath();ctx.moveTo(q.x+q.nx*q.w*m,q.y+q.ny*q.w*m);ctx.lineTo(p.x+p.nx*p.w*m,p.y+p.ny*p.w*m);ctx.stroke()}
  // vảy nổi: vệt tối dưới, mép sáng trên
  for(let i=2;i<N;i+=1.5){const a0=Math.floor(i),f=i-a0,p=S[a0],q=S[Math.min(N,a0+1)],x=p.x+(q.x-p.x)*f,y=p.y+(q.y-p.y)*f,a=ang(p)+Math.PI,row=Math.round(i/1.5)%2;if(p.w<6)continue;
    for(const m of row?[.72,.3,-.1]:[.52,.1]){const cx=x+p.nx*p.w*m,cy=y+p.ny*p.w*m,r=p.w*.27;ctx.lineWidth=2.2;ctx.strokeStyle=`rgba(35,72,128,${al*.55})`;ctx.beginPath();ctx.arc(cx,cy,r,a-1.3,a+1.3);ctx.stroke();ctx.lineWidth=.9;ctx.strokeStyle=`rgba(245,252,255,${al*.8})`;ctx.beginPath();ctx.arc(cx+p.tx*1.7,cy+p.ty*1.7,r,a-1.05,a+1.05);ctx.stroke()}}
  // tấm bụng
  for(let i=3;i<N;i+=2){const p=S[i],x=p.x-p.nx*p.w*.72,y=p.y-p.ny*p.w*.72;for(const [o,col,w] of [[0,'50,95,155',2.4],[2,'255,255,255',1.6]]){ctx.strokeStyle=`rgba(${col},${al*.75})`;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x-p.nx*p.w*.35+p.tx*o,y-p.ny*p.w*.35+p.ty*o);ctx.quadraticCurveTo(x+p.tx*(5+o),y+p.ty*(5+o),x+p.nx*p.w*.3+p.tx*o,y+p.ny*p.w*.3+p.ty*o);ctx.stroke()}}
  ctx.restore();
  ctx.strokeStyle=`rgba(225,246,255,${al*.8})`;ctx.lineWidth=1.6;ctx.beginPath();line(dn);ctx.stroke();
  // gai giáp bạc cuộn dọc sống lưng
  for(let i=8;i<N-5;i+=6){const p=S[i],s_=p.w/24;ctx.save();ctx.translate(p.x+p.nx*p.w*.82,p.y+p.ny*p.w*.82);ctx.rotate(ang(p)+Math.PI);const out_=Math.atan2(p.ny,p.nx),diff=Math.atan2(Math.sin(out_-ang(p)-Math.PI),Math.cos(out_-ang(p)-Math.PI));ctx.scale(s_,s_*(diff>0?1:-1));ctx.globalAlpha*=al;
    const g=ctx.createLinearGradient(0,-4,6,18);g.addColorStop(0,'#3f6096');g.addColorStop(.45,'#b9cfe8');g.addColorStop(1,'#ffffff');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-11,-3);ctx.bezierCurveTo(-6,9,6,20,27,19);ctx.bezierCurveTo(17,15,15,10,18,7);ctx.bezierCurveTo(22,4,26,8,23,11);ctx.bezierCurveTo(32,9,29,-3,17,0);ctx.bezierCurveTo(8,2,3,-1,2,-5);ctx.closePath();ctx.fill();ctx.restore()}
  leg(.4,false);leg(.82,false);
  // đầu + râu dài
  const h=S[N],h0=ang(h),flip=Math.cos(h0)<0?-1:1,base_=flip<0?Math.PI:0,ha=base_+Math.atan2(Math.sin(h0-base_),Math.cos(h0-base_))*.45;ctx.translate(h.x,h.y);ctx.rotate(ha);ctx.scale(.76,.76*flip);ctx.translate(-2,0);ctx.globalAlpha*=al;
  puff(24,0,62,'120,210,255',.35);ctx.drawImage(ygHead(),-90,-86.7,220,166.7);
  for(const [x0,y0,sg,Lx] of [[68,-8,-1,1],[62,6,1,.85]]){const wv=Math.sin(t*9+y0)*11;const c=sg<0?[[x0,y0],[x0+28,y0-32],[30,-58+wv],[-70,-52+wv]]:[[x0,y0],[x0+18,y0+30],[22,52+wv],[-72,46+wv]],B=(u,k)=>(1-u)**3*c[0][k]+3*(1-u)**2*u*c[1][k]+3*(1-u)*u*u*c[2][k]+u**3*c[3][k];for(const [m,col] of [[2,'70,150,235,.5'],[1,'235,249,255,1']])for(let q=0;q<18;q++){ctx.strokeStyle=`rgba(${col})`;ctx.lineWidth=m*(3.2*(1-q/18)+.3);ctx.beginPath();ctx.moveTo(B(q/18,0),B(q/18,1));ctx.lineTo(B((q+1)/18,0),B((q+1)/18,1));ctx.stroke()}}
  ctx.restore()}
function ygDragon(q,now){const t=(now-q.t0)/1000,al=Math.min(1,t*8)*(1-seg(t,q.style===2?1.05:.95,1.3)),d=q.side,path=ygPath(q,t),P=u=>path.at(Math.max(0,Math.min(1,u))),[sx,sy]=P(0);
  ctx.save();ctx.translate(q.x,q.y);ctx.scale(YG_BIG,YG_BIG);ctx.translate(-q.x,-q.y);
  ygSplash(sx,sy,seg(t,0,.55),.85,q.seed);
  const head=path.head,tail=Math.max(0,head-path.span),N=88,S=[];
  if(al>0&&head-tail>.04){for(let i=0;i<=N;i++){const u=tail+(head-tail)*i/N,[x,y]=P(u),k=i/N;S.push({x,y,k,w:(2+21*Math.sin(Math.min(1,k*1.25)*1.5708))*(1-.06*seg(k,.84,1))})}
    for(let i=0;i<=N;i++){const a=S[Math.max(0,i-1)],b=S[Math.min(N,i+1)],l=Math.hypot(b.x-a.x,b.y-a.y)||1;S[i].tx=(b.x-a.x)/l;S[i].ty=(b.y-a.y)/l;S[i].nx=-S[i].ty*-d;S[i].ny=S[i].tx*-d}
    ygCoil(S,t,al,false);drawYgBody(S,t,al,d);ygCoil(S,t,al,true);ygDrip(S,t,seg(t,q.style===2?1.05:.95,1.35),q.seed)}
  ygStyleFx(q,t,S);ctx.restore();
}

// --- nước theo cùng nét vẽ với rồng: sóng cuộn đầu bọt, dải nước, xoáy hồ ---
function ygCurl(v){return ygCanvas('curl'+v,520,420,g=>{g.translate(230,390);g.scale(2,2);g.lineCap='round';
  const P=(d,f)=>{g.fillStyle=f;g.fill(new Path2D(d))},L=(y0,y1,...c)=>{const q=g.createLinearGradient(0,y0,0,y1);c.forEach((x,i)=>q.addColorStop(i/(c.length-1),x));return q};
  const body='M -105 0 C -70 -8 -62 -50 -46 -92 C -28 -138 0 -170 44 -172 C 88 -172 116 -138 112 -104 C 108 -80 86 -74 74 -86 C 90 -88 94 -108 82 -120 C 66 -138 38 -130 30 -106 C 18 -70 38 -22 92 0 Z';
  P(body,L(-175,0,'#ffffff','#bfe6ff','#4d9fe6','#1d5cae','rgba(20,80,160,0)'));
  g.save();g.clip(new Path2D(body));for(let i=0;i<9;i++){g.strokeStyle=i%2?'rgba(255,255,255,.85)':'rgba(16,66,140,.5)';g.lineWidth=i%2?2.4-i*.15:4;g.beginPath();g.moveTo(-100+i*19,6);g.bezierCurveTo(-58+i*13,-36,-42+i*9,-150+i*11,52+i*3,-160+i*9);g.stroke()}g.restore();
  // bọt hình móng cuộn dọc mép sóng
  for(const [x,y,a,k] of [[-30,-128,-2.5,.8],[-10,-152,-2.1,1],[18,-168,-1.7,1.15],[50,-172,-1.2,1.2],[82,-161,-.7,1.15],[104,-140,-.1,1],[112,-112,.6,.85],[102,-86,1.5,.65],[82,-82,2.5,.5]]){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);
    P('M -8 6 C 0 -8 20 -10 30 2 C 36 12 30 22 22 20 C 28 14 24 6 16 6 C 8 4 2 8 0 14 Z','#ffffff');g.strokeStyle='rgba(60,135,215,.8)';g.lineWidth=1;g.stroke(new Path2D('M 2 2 C 12 -5 24 -1 27 9'));
    g.fillStyle='#ffffff';g.beginPath();g.arc(36,-6,3.2,0,7);g.arc(45,4,1.8,0,7);g.fill();g.restore()}})}
function ygWaveAt(x,y,s,flip,al,v=0){if(al<=0||s<=0.02)return;ctx.save();ctx.translate(x,y);ctx.scale(flip*s,s);ctx.globalAlpha*=Math.min(1,al);ctx.drawImage(ygCurl(v),-115,-195,260,210);ctx.restore()}
// dải nước thuôn hai đầu, có viền sẫm và gờ sáng
function ygStream(pts,w,al){const n=pts.length-1;if(n<2||al<=0)return;const nm=pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});
  for(const [m,off,col,o] of [[1.5,0,'40,120,215',.45],[1,0,'105,190,250',.8],[.55,.18,'205,238,255',.92],[.18,.36,'255,255,255',1]]){ctx.fillStyle=`rgba(${col},${al*o})`;ctx.beginPath();
    for(const sg of [1,-1])for(let q=0;q<=n;q++){const i=sg>0?q:n-q,u=i/n,hw=w*Math.pow(Math.sin(Math.PI*Math.min(.98,u*.85+.03)),.8)*m/2,k=hw*sg+w*off*Math.sin(Math.PI*u),x=pts[i][0]+nm[i][0]*k,y=pts[i][1]+nm[i][1]*k;ctx[sg>0&&q===0?'moveTo':'lineTo'](x,y)}ctx.fill()}}
function ygTear(x,y,a,r,al){if(al<=0)return;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=`rgba(150,212,255,${al})`;ctx.beginPath();ctx.moveTo(r,0);ctx.quadraticCurveTo(r*.6,r*.9,-r*3,0);ctx.quadraticCurveTo(r*.6,-r*.9,r,0);ctx.fill();ctx.fillStyle=`rgba(255,255,255,${al})`;ctx.beginPath();ctx.arc(r*.2,-r*.15,r*.42,0,7);ctx.fill();ctx.restore()}
function ygWhirl(x,y,R,t,al){if(al<=0||R<4)return;puff(x,y,R*1.1,'190,230,255',al*.5);for(let k=0;k<5;k++){const pts=[];for(let i=0;i<=22;i++){const u=i/22,a=k*1.2566+u*3.4+t*7,r=R*(1-u*.8);pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r*.42])}ygStream(pts,R*.13,al)}}
// dải nước xoắn quanh thân rồng: nửa sau vẽ trước thân, nửa trước vẽ đè lên
function ygCoil(S,t,al,front){const N=S.length-1;for(let k=0;k<2;k++){let seg_=[];const flush=()=>{if(seg_.length>3)ygStream(seg_,front?9:8,al*(front?.85:.55));seg_=[]};
    for(let i=0;i<=N;i++){const p=S[i],ph=i*.17-t*11+k*3.14,o=Math.sin(ph)*(p.w+19);if((Math.cos(ph)>0)===front)seg_.push([p.x+p.nx*o,p.y+p.ny*o]);else flush()}flush()}}
// nước nhỏ xuống từ thân, khi tan thì cả con rồng vỡ thành giọt
function ygDrip(S,t,fade,seed){const N=S.length-1;for(let i=0;i<46;i++){const p=S[Math.floor(rnd(i,seed+21)*N)],u=(rnd(i,seed+22)+t*1.9)%1;ygTear(p.x+(rnd(i,seed+23)-.5)*p.w*2,p.y+p.w*.6+u*u*70,1.5708,(2+rnd(i,seed+24)*2.4)*(1-u*.5),(1-u)*.9*Math.min(1,t*4))}
  if(fade>0&&fade<1)for(let i=0;i<=N;i+=1){const p=S[i];for(let k=0;k<2;k++){const a=rnd(i,seed+k+30)*6.283,r=fade*(20+rnd(i,seed+k+31)*55);ygTear(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r*.7+fade*fade*55,Math.atan2(Math.sin(a)*r*.7+fade*110,Math.cos(a)*r),2+rnd(i,k+seed)*3,Math.sin(Math.PI*fade))}}}
// --- nước nổ tung: cột xoắn, vành sóng cuộn, giọt văng ---
function ygJet(x,y,h,w,lean,al,seed,t){if(h<4||al<=0)return;ctx.lineCap='round';
  // thân nước: bọt mềm chồng lên nhau, không có cạnh cứng
  const n=Math.ceil(7+h/22);for(let i=0;i<n;i++){const u=i/(n-1),j=Math.sin(seed*7+i*2.3+t*24)*w*.3,r=w*(1.25-u*.85)*(.85+rnd(i,seed)*.35),px=x+lean*u*u+j,py=y-h*u*.88;puff(px,py,r*1.5,'70,165,245',al*.55*(1-u*.5));puff(px,py,r*.85,'235,250,255',al*(.8-u*.45))}
  // các sợi nước phụt lên rồi cong đổ ra ngoài, đầu sợi vỡ thành giọt
  const m=w>18?16:5;for(let i=0;i<m;i++){const r1=rnd(i,seed+11),r2=rnd(i,seed+12),r3=rnd(i,seed+13),side=(r1-.5)*2,hh=h*(.55+r2*.55),sx=x+side*w*.6,
      cx=sx+lean*.35+side*w*.5,cy=y-hh*1.12,ex=sx+lean*(.7+r3*.7)+side*w*(1+r3*1.6),ey=y-hh*(.82-r3*.45);
    for(const [lw,col,a] of [[w>18?5:3.4,'130,200,255',.55],[w>18?1.8:1.3,'255,255,255',.95]]){ctx.strokeStyle=`rgba(${col},${al*a})`;ctx.lineWidth=lw*(.6+r2*.7);ctx.beginPath();ctx.moveTo(sx,y-hh*.2);ctx.quadraticCurveTo(cx,cy,ex,ey);ctx.stroke()}
    ctx.fillStyle=`rgba(245,253,255,${al})`;for(let k=0;k<3;k++){ctx.beginPath();ctx.arc(ex+side*k*5+Math.sin(i+k+t*30)*3,ey+k*k*3.5+k*2,Math.max(.6,3.2-k*.9),0,7);ctx.fill()}}}
function ygBurst(b,now){const t=(now-b.t0)/1000,S=b.s,{x,y,seed}=b;if(t>1.1)return;ctx.save();
  const u=out(seg(t,0,.5)),al=1-seg(t,.6,1),rise=out(seg(t,0,.2))*(1-.85*seg(t,.4,1));
  ygWhirl(x,y,120*S*out(seg(t,0,.3)),t,(1-seg(t,.5,1.05))*.9);
  for(const [r,w,d] of [[165,8,0],[125,4,.09]]){const k=out(seg(t,d,d+.6)),a=1-seg(t,d+.15,d+.65);if(k>0&&a>0){ctx.strokeStyle=`rgba(232,248,255,${a})`;ctx.lineWidth=w*a+1;ctx.beginPath();ctx.ellipse(x,y,r*S*k,r*S*k*.45,0,0,7);ctx.stroke()}}
  const ring=front=>{for(let i=0;i<9;i++){const a=i*.698+seed,sn=Math.sin(a);if((sn>=0)!==front)continue;const R=(22+84*u)*S;ygWaveAt(x+Math.cos(a)*R,y+sn*R*.45+6,(.34+rnd(i,seed)*.2)*S*rise*1.15*(1+sn*.18),Math.cos(a)>=0?1:-1,al,i%2)}};
  ring(false);
  // cột nước: ba dải xoắn bện vào nhau
  const H=215*S*out(seg(t,0,.22))*(1-.6*seg(t,.45,1)),ca=1-seg(t,.4,.85);if(H>8&&ca>0){puff(x,y-H*.4,H*.45,'170,222,255',ca*.6);for(let k=0;k<4;k++){const pts=[];for(let i=0;i<=26;i++){const v=i/26,a=k*1.571+v*6.5-t*16,r=(30-v*16+v*v*v*40)*S;pts.push([x+Math.cos(a)*r,y-v*H+Math.sin(a)*r*.34])}ygStream(pts,(30-k*3)*S,ca)}
    for(const d of [-1,1])ygWaveAt(x+d*14*S,y-H*.86,.42*S*out(seg(t,.08,.28)),d,ca,d>0?0:1)}
  ring(true);
  for(let i=0;i<40;i++){const a=rnd(i,seed+3)*6.283,sp=(70+rnd(i,seed+4)*200)*S,vz=(230+rnd(i,seed+5)*380)*S,gz=1150*S,z=vz*t-gz*t*t/2;if(z<0)continue;const vx=Math.cos(a)*sp,vy=Math.sin(a)*sp*.45;ygTear(x+vx*t,y+vy*t-z,Math.atan2(vy-vz+gz*t,vx),(2.2+rnd(i,seed+7)*3)*S,1-seg(t,.7,1.05))}
  const fl=1-seg(t,0,.16);if(fl>0)puff(x,y-30*S,135*S,'240,251,255',fl);
  ctx.restore()}
// --- melee: giọt nước, mảnh vỡ, khung tranh ---
function ygDrop(x,y,a,s,al){ctx.save();ctx.translate(x,y);ctx.rotate(a);puff(0,0,12*s,'160,220,255',al*.7);ctx.fillStyle=`rgba(215,242,255,${al})`;ctx.beginPath();ctx.moveTo(6*s,0);ctx.bezierCurveTo(5*s,6*s,-4*s,4*s,-13*s,0);ctx.bezierCurveTo(-4*s,-4*s,5*s,-6*s,6*s,0);ctx.fill();ctx.fillStyle=`rgba(255,255,255,${al})`;ctx.beginPath();ctx.arc(2*s,-1.5*s,1.6*s,0,7);ctx.fill();ctx.restore()}
function ygShard(x,y,a,s,al){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=`rgba(180,228,255,${al*.6})`;ctx.strokeStyle=`rgba(255,255,255,${al})`;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(11*s,0);ctx.lineTo(-4*s,6*s);ctx.lineTo(-8*s,-3*s);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
function ygFramePoint(i,n,H){const u=i/n*4,k=u%1*2-1,side=Math.floor(u);return side===0?[k*H,-H]:side===1?[H,k*H]:side===2?[-k*H,H]:[-H,-k*H]}
function ygCast(c,now){const t=(now-c.t0)/1000,H=3.5*M;
  if(t<.6){const al=1-seg(t,.35,.6);ctx.save();ctx.translate(c.x,c.y+8);ctx.scale(1,.5);for(let i=0;i<3;i++){const a=now/90+i*2.09;for(let j=1;j<=10;j++){ctx.strokeStyle=`rgba(${j>6?'240,252,255':'130,200,250'},${al*j/10})`;ctx.lineWidth=j*.55;ctx.beginPath();ctx.arc(0,0,10+j*3.4,a+j*.24,a+j*.24+.27);ctx.stroke()}}ctx.restore()}
  if(t<.35){for(let i=0;i<5;i++){const u=Math.max(0,Math.min(1,(t-i*.018)/.28)),off=(i-2)*16,dx=c.tx-c.x,dy=c.ty-c.y,l=Math.hypot(dx,dy)||1,arc=Math.sin(u*3.14),x=c.x+dx*u-dy/l*off*arc,y=c.y+dy*u+dx/l*off*arc-arc*42,u2=u+.04,a2=Math.sin(u2*3.14);
      ygDrop(x,y,Math.atan2(c.y+dy*u2+dx/l*off*a2-a2*42-y,c.x+dx*u2-dy/l*off*a2-x),1.15,1)}}
  else{const k=out(seg(t,.35,.52)),back=seg(t,.52,.75),e=back*back*(3-2*back),n=20;
    for(let i=0;i<n;i++){const a=i*6.283/n+rnd(i,c.seed)*.5,d=(35+rnd(i,c.seed+1)*55)*k,bx=Math.cos(a)*d,by=Math.sin(a)*d,[fx_,fy]=ygFramePoint(i,n,H);ygShard(c.tx+bx+(fx_-bx)*e,c.ty+by+(fy-by)*e,a+t*11*(1-e),.8+rnd(i,c.seed+2)*.8,1)}}}
// khung tranh thuỷ mặc: giấy lụa, núi mực, trăng, sóng nước, viền khảm bạc
function ygPainting(){return ygCanvas('paint',320,320,g=>{const bg=g.createLinearGradient(0,0,0,320);bg.addColorStop(0,'#dcecf6');bg.addColorStop(.6,'#a9cfe6');bg.addColorStop(1,'#5d93bd');g.fillStyle=bg;g.fillRect(0,0,320,320);
  g.fillStyle='rgba(255,252,240,.95)';g.shadowColor='#fff';g.shadowBlur=22;g.beginPath();g.arc(232,76,26,0,7);g.fill();g.shadowBlur=0;
  g.globalAlpha=.65;g.drawImage(ygMount(1,true),20,40,300,210);g.globalAlpha=.95;g.drawImage(ygMount(3,false),-70,70,270,190);g.globalAlpha=.75;g.drawImage(ygMount(2,false),150,130,230,130);g.globalAlpha=1;
  for(let i=0;i<26;i++){const y=238+i*3.2,x=rnd(i,2)*230;g.strokeStyle=`rgba(240,250,255,${.25+rnd(i,3)*.45})`;g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+30,y-3,x+50+rnd(i,4)*50,y);g.stroke()}
  g.strokeStyle='#244a6e';g.lineWidth=3;g.beginPath();g.moveTo(-6,66);g.quadraticCurveTo(52,56,104,86);g.moveTo(40,66);g.quadraticCurveTo(58,44,80,38);g.stroke();
  for(let i=0;i<22;i++){const x=12+rnd(i,7)*94,y=40+rnd(i,8)*52;g.fillStyle=i%3?'#f7c6da':'#fff';for(let k=0;k<5;k++){g.beginPath();g.ellipse(x+Math.cos(k*1.257)*3.4,y+Math.sin(k*1.257)*3.4,3,2,k*1.257,0,7);g.fill()}}})}
function ygFrame(f,now){const t=(now-f.t0)/1000,al=Math.min(1,t*9)*(1-seg(t,2.6,3)),H=3.5*M*(1+.25*(1-out(seg(t,0,.2))));ctx.save();ctx.translate(f.x,f.y);
  puff(0,0,H*1.9,'170,220,255',al*.35);const o=ctx.globalAlpha;ctx.globalAlpha=o*al*.78;ctx.drawImage(ygPainting(),-H,-H,H*2,H*2);ctx.globalAlpha=o;
  const rect=(m,w,col)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.strokeRect(-H-m,-H-m,(H+m)*2,(H+m)*2)},silver=ctx.createLinearGradient(-H,-H,H,H);
  [['#f4fbff',0],['#7ea9cf',.25],['#ffffff',.5],['#6b93bd',.75],['#e8f5ff',1]].forEach(([c,k])=>silver.addColorStop(k,c));
  ctx.globalAlpha=o*al;rect(4,9,'#173a63');rect(4,6,silver);rect(-1,1,'rgba(20,55,95,.9)');rect(9.5,1,'rgba(225,245,255,.9)');
  for(const [sx,sy] of [[1,1],[-1,1],[1,-1],[-1,-1]]){ctx.save();ctx.scale(sx,sy);ctx.translate(H+4,H+4);ctx.strokeStyle=silver;ctx.lineWidth=2.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-24,7);ctx.bezierCurveTo(-8,8,10,12,9,-2);ctx.bezierCurveTo(8,-8,1,-5,4,-1);ctx.moveTo(7,-24);ctx.bezierCurveTo(8,-8,12,10,-2,9);ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,-7);ctx.quadraticCurveTo(1,-1,7,0);ctx.quadraticCurveTo(1,1,0,7);ctx.quadraticCurveTo(-1,1,-7,0);ctx.quadraticCurveTo(-1,-1,0,-7);ctx.fill();ctx.restore()}
  const u=(t/1.1)%1;ctx.save();ctx.beginPath();ctx.rect(-H,-H,H*2,H*2);ctx.clip();const sh=ctx.createLinearGradient(-H*3+u*H*5,-H,-H*2+u*H*5,H*.2);sh.addColorStop(0,'rgba(255,255,255,0)');sh.addColorStop(.5,`rgba(255,255,255,${al*.4})`);sh.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=sh;ctx.fillRect(-H,-H,H*2,H*2);ctx.restore();
  for(let i=0;i<8;i++){const k=(now/900+i/8)%1;puff((rnd(i,f.seed)-.5)*H*2,H-k*H*2.3,2+rnd(i,3)*3,'235,250,255',al*Math.sin(k*3.14))}
  ctx.restore()}
function drawYogome(){const s=ev.yg;if(!s||!ctx)return;const now=performance.now();ctx.save();ctx.lineCap='round';
  for(const c of s.casts)ygCast(c,now);for(const q of s.dragons)ygDragon(q,now);
  let shake=0;for(const b of s.bursts){ygBurst(b,now);const t=(now-b.t0)/1000;if(t<.3)shake=Math.max(shake,13*b.s*(1-t/.3))}
  if(shake>.3){canvas.style.transform=`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`;s.shaking=true}else if(s.shaking){canvas.style.transform='';s.shaking=false}
  const d=s.dom;if(d&&now-d.t0<260)puff(d.x,d.y,260,'235,250,255',(1-(now-d.t0)/260)*.9);
  ctx.restore()}
// khung tranh nằm dưới đất nên vẽ trước quái
const floorBaseYg=drawFloorFx;drawFloorFx=function(){floorBaseYg();if(ev.yg&&ctx){const now=performance.now();ctx.save();for(const f of ev.yg.frames)ygFrame(f,now);ctx.restore()}};
const companionBaseYg=drawCompanion;drawCompanion=function(ts){companionBaseYg(ts);drawYogome()};

// ===== EVENT: The Lake of the Quiet Horizon =====
const LK_COST=500,LK_PITY=300,LK_COINS=['Yellow Fragment','Purple Fragment'];
const LK_EVENT=/YOSI|HOYOMI|SQOLI|LY SONG|SUHENG|GEING|YOGOME/;
function lakeRoll(coin,count=1){count=Math.max(1,Math.min(100,count));const cost=count*LK_COST;if((S.res[coin]||0)<cost)return toast(`Không đủ ${coin} (cần ${fmt(cost)})`);S.res[coin]-=cost;
  const pick=a=>a[Math.floor(Math.random()*a.length)],results=[],cards=r=>DB.cards.filter(c=>c[1]===r&&!LK_EVENT.test(c[0]));
  for(let i=0;i<count;i++){S.lakePity=(S.lakePity||0)+1;const r=Math.random()*100;let name='',type='resource',rarity='Event',star=0,n=0,res=null;
    const card=(nm,rr)=>{name=nm;rarity=rr;type='card';star=pullCard(nm)},weapon=rr=>{const w=pick(shopWeaponPool(rr));name=w[0];rarity=rr;type='weapon';S.weapons.push(name)};
    if(S.lakePity>=LK_PITY||r<.1){card(YG,'Secret');S.lakePity=0}
    else if(r<1.9)card(pick(cards('Divine'))[0],'Divine'); // gồm cả 0,1% của Tasoke (chưa ra mắt)
    else if(r<39.9){const q=Math.random();if(q<.15)card(pick(cards('Legendary'))[0],'Legendary');else if(q<.3){const k=pick(['sat','vang','vangkim','kimcuong']);S.chests=S.chests||{};S.chests[k]=(S.chests[k]||0)+1;name=CHESTS[k];rarity='Chest'}else if(q<.65)weapon('Rare');else[res,n]=pick([['Silver Coin',10000],['Red Fragment',40],['Blue Fragment',40]])}
    else{const q=Math.random();if(q<.25)card(pick(cards('Epic'))[0],'Epic');else if(q<.6)weapon('Epic');else[res,n]=pick([['Gold Coin',5000],['Platinum Coin',800],['Green Crystal',4],['Trait Stone: Green Jade',2],['Trait Stone: Fire Jade',3]])}
    if(res){name=res;S.res[res]=(S.res[res]||0)+n}
    let gone=false;if(type==='weapon'&&autoDrop(name,rarity)){S.weapons.splice(S.weapons.lastIndexOf(name),1);gone=true}
    results.push({name:n?`${name} +${fmt(n)}`:name,key:name,type,rarity,star,gone});S.history.unshift({name,rarity,type:'Hồ Chân Trời'})}
  S.history=S.history.slice(0,100);save();render();const root=$('#lakeresult');
  if(root)root.innerHTML=`<div class="rollresult"><div class="rarity">KẾT QUẢ ×${count}</div>${results.map(x=>`<p><b>${x.name}</b> ${x.star?starTag(x.star):''} <span class="muted small">${x.rarity}${x.gone?' • 🗑️ đã xoá':''}</span></p>`).join('')}</div>`;
  return results}
function lakePage(){const row=c=>`<p>${c==='Yellow Fragment'?'🟡':'🟣'} <b>${fmt(S.res[c]||0)}</b> ${c}</p><div class="row wrap">${[1,10,100].map(n=>`<button class="primary" onclick="lakeRoll('${c}',${n})">Roll ×${n}</button>`).join('')}</div>`;
  return `<h2>🏞️ The Lake of the Quiet Horizon</h2><div class="panel tet-banner"><div class="tet-art"><span>🌸</span><span>⛩️</span><span>🐉</span></div><p class="small muted">${LK_COST} Yellow hoặc Purple Fragment / roll.</p>${LK_COINS.map(row).join('')}<p>🎯 Pity: <b>${S.lakePity||0}/${LK_PITY}</b> (chắc chắn ra Yogome)</p></div><div id="lakeresult"></div><div class="panel">${[['Đồ và nhân vật Epic','60%'],['Đồ Rare, card/pet Legendary, chest','38%'],['Card/pet Divine','1,8% + 0,1%'],['🌸 Yogome (Secret)','0,1%'],['⚔️ Tasoke (sắp ra mắt, tạm cộng vào Divine)','0,1%']].map(([a,b])=>`<div class="stat row between"><span>${a}</span><b>${b}</b></div>`).join('')}</div>`}
pages.push(['lake','🏞️ Lake Event']);
const renderBaseLk=render;render=function(){renderBaseLk();if(S.activePage==='lake'){$('#screen').innerHTML=lakePage();$('#subtitle').textContent='EVENT • FANTASY REALM'}};

if(SANDBOX&&!S.flags.sandboxReady){
 for(const k of [...Object.keys(S.res),'Normal Ticket','Weapon Ticket','Event Roll Ticket'])S.res[k]=999999;
 S.cards=DB.cards.map(c=>c[0]);S.weapons=DB.weapons.map(w=>w[0]);
 Object.assign(S.player,{level:300,xp:0});S.accHp=0;S.acc={};applyStats();S.player.hp=S.player.maxHp;
 S.flags.sandboxReady=true;S.flags.tetSandbox=true;S.activePage='home';save()}
if(SANDBOX&&!S.flags.zerosSandbox){if(!S.cards.includes('ZEROS'))S.cards.push('ZEROS');S.flags.zerosSandbox=true;save()}
if(SANDBOX&&!S.flags.athemySandbox){if(!S.cards.includes('ATHEMY'))S.cards.push('ATHEMY');S.flags.athemySandbox=true;save()}
if(SANDBOX&&!S.flags.livaeSandbox){if(!S.cards.includes('LIVAE'))S.cards.push('LIVAE');S.flags.livaeSandbox=true;save()}
if(SANDBOX&&!S.flags.yienSandbox){if(!S.cards.includes('YIEN QANG'))S.cards.push('YIEN QANG');S.flags.yienSandbox=true;save()}
if(SANDBOX&&!S.flags.yogomeSandbox){if(!S.cards.includes(YG))S.cards.push(YG);for(const c of LK_COINS)S.res[c]=Math.max(S.res[c]||0,999999);S.flags.yogomeSandbox=true;save()}
if(SANDBOX)document.querySelector('header b').textContent='✦ FANTASY REALM 🧪 SANDBOX';
render();
