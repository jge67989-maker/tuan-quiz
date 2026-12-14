'use strict';
const $=id=>document.getElementById(id),app=$('app'),modal=$('modal'),letters='ABCDE',types=['全部','单选','多选','判断'],key='shiye-mayuan-26-v1';
const paths={home:'M3 10l9-7 9 7v10H3z M9 20v-7h6v7',book:'M3 4h5q4 0 4 3 0-3 4-3h5v15h-5q-4 0-4 2 0-2-4-2H3z M12 7v14',star:'M12 2l3 6.5 7 1-5 5 1.2 7L12 18l-6.2 3.5L7 14.5l-5-5 7-1z',stats:'M4 20v-8m8 8V4m8 16V8',moon:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12z',sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',settings:'M4 6h5m4 0h7M4 12h11m4 0h1M4 18h1m4 0h11M9 4v4h4V4zM15 10v4h4v-4zM5 16v4h4v-4z',arr:'M4 12h16m-6-6 6 6-6 6',shuffle:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q1-3 4-3h3m-3-3 3 3-3 3',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',edit:'M14 5l5 5M4 15L16 3l5 5L9 20l-6 1z',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',check:'M4 12l5 5L20 6',wrong:'M6 6l12 12M18 6 6 18',back:'M20 12H4m6-6-6 6 6 6',retry:'M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7',search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5'};
function ic(i){return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const qs=BANK.map(([stem,o,a,src],i)=>({id:i+1,stem,o,a,src,t:o.length===2?3:a.length===1?1:2})),q=id=>qs[id-1],ids=qs.map(x=>x.id);
let state={data:{},history:[],dark:false,large:false,auto:false,session:null},view='',timer,toastTime,filter='all',kind=0,query='',pg=0,dialogId,delayed;
try{Object.assign(state,JSON.parse(localStorage.getItem(key))||{})}catch{}
function toast(s){$('toast').textContent=s;$('toast').className='on';clearTimeout(toastTime);toastTime=setTimeout(()=>$('toast').className='',2700)}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('无法保存进度，请导出备份')}}
const rec=id=>state.data[id]||{},put=(id,v)=>state.data[id]={...rec(id),...v},count=k=>ids.filter(id=>rec(id)[k]).length;
const percent=(a,b)=>b?Math.round(a*100/b)+'%':'—',date=t=>new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
function btn(a,s,c='',i='',attrs=''){return `<button class="${c}" data-a="${a}" ${attrs}>${i?ic(i):''}${s}</button>`}
function theme(){
 document.documentElement.className=(state.dark?'dark ':'')+(state.large?'large':'');
 $('tools').innerHTML=btn('theme','','ico',state.dark?'sun':'moon','aria-label="切换明暗主题"')+btn('settings','','ico','settings','aria-label="练习设置与备份"')
}
function frame(v,markup,top=true){
 clearTimeout(delayed);view=v;theme();$('nav').innerHTML=[['home','练习'],['bank','题库'],['wrong','错题'],['star','收藏'],['history','记录']].map(([a,l])=>btn(a,l,v===a?'active':'')).join('');
 app.innerHTML=markup;if(top)window.scrollTo(0,0);tick()
}
function show(title,html){$('box').innerHTML=`<div class="between"><h2>${title}</h2>${btn('close','','ico','wrong','aria-label="关闭"')}</div>`+html;if(!modal.open)modal.showModal()}
function home(){
 const s=state.session,done=count('tries'),good=ids.filter(id=>rec(id).last===true).length,wrong=count('wrong');
 const modes=[['random','shuffle','随机 20 题','随抽随练，逐题反馈'],['exam','clock','模拟考试','自选题量，计时交卷'],['wrong','retry','错题重练',wrong+' 道待巩固'],['custom','settings','自定义练习','范围、题型、乱序']];
 frame('home',`<div class="hero"><div class="heroCopy"><small><i></i> 2026 年 6 月题库</small><h1>马克思主义基本原理</h1><p>${s?esc(s.name)+'　·　进度 '+(s.read?s.pos+1:Object.keys(s.done).length)+' / '+s.ids.length+' 题':'<span class="total">共 1,548 题　·　</span>单选 731　多选 423　判断 394'}</p><div class="row">${btn(s?'resume':'start',(s?'继续':'开始')+(s?.exam?'考试':s?.read?'背题':'练习')+ic('arr'),'light')+btn('bank','浏览题库','glass')}</div></div><div class="art">${$('illustration').innerHTML}</div></div>
 <div class="panel summary"><div class="progress"><div class="between"><b>题库进度</b><span>${done} / 1548</span></div><div class="track"><i style="width:${done/15.48}%"></i></div></div>${[['已做题目',done,'bank'],['最近正确率',percent(good,done),'history'],['待巩固',wrong,'wrong'],['已收藏',count('star'),'star']].map(([k,v,a])=>`<button data-a="${a}"><strong>${v}</strong><span>${k}</span></button>`).join('')}</div>
 <div class="between heading"><h2>练习模式</h2>${btn('read','背题模式','link','book')}</div><div class="modes">${modes.map(([a,i,n,d],j)=>`<button class="panel mode" data-a="${a}"><i class="tone${j}">${ic(i)}</i><b>${n}</b><span>${d}</span></button>`).join('')}</div>
 <div class="between heading"><h2>按题型练习</h2>${btn('new','只做未练题','link','arr')}</div><div class="panel bytype">${types.slice(1).map((t,j)=>{let r=qs.filter(x=>x.t===j+1);return `<button data-a="type:${j+1}"><i>0${j+1}</i><b>${t}题</b><span>${r.filter(x=>rec(x.id).tries).length} / ${r.length} 题</span>${ic('arr')}</button>`}).join('')}</div>`)
}
function matches(id,f){let r=rec(id);return f==='all'||(f==='new'?!r.tries:f==='done'?r.tries:r[f])}
const filters={all:'全部题目',new:'未练习',done:'已做过',wrong:'错题本',star:'收藏夹',note:'有笔记'};
function results(){let s=query.trim().toLowerCase();return qs.filter(x=>(!kind||x.t===kind)&&matches(x.id,filter)&&(!s||(/^\d+$/.test(s)?x.id===+s:[x.stem,...x.o,rec(x.id).note||''].join(' ').toLowerCase().includes(s))))}
function library(f='all'){
 query='';kind=0;pg=0;filter=f;
 frame(f==='star'||f==='wrong'?f:'bank',`<div class="between heading"><h1>${f==='all'?'全部题库':filters[f]}</h1>${btn('filtered','练习筛选结果','primary','arr')}</div><div class="panel"> <div class="row filters"><div class="search">${ic('search')}<input id="query" placeholder="搜索关键词、笔记或题号" autocomplete="off"></div><select aria-label="学习状态" id="filter">${Object.keys(filters).map(k=>`<option value="${k}" ${f===k?'selected':''}>${filters[k]}</option>`).join('')}</select><select id="kind" aria-label="题型">${types.map((t,i)=>`<option value="${i}">${i?t+'题':'全部题型'}</option>`).join('')}</select></div><div id="list"></div></div>`);
 $('filter').onchange=e=>{filter=e.target.value;pg=0;list()};$('kind').onchange=e=>{kind=+e.target.value;pg=0;list()};$('query').oninput=e=>{query=e.target.value;pg=0;list()};list()
}
function list(){
 let arr=results(),len=arr.length;pg=Math.min(pg,Math.max(0,Math.ceil(len/30)-1));
 $('list').innerHTML=`<div class="between sub"><span>共 ${len} 题</span>${btn('readFilter','查看答案背题','link','book')}</div>`+(len?arr.slice(pg*30,pg*30+30).map(x=>`<div class="item"><button class="itemText" data-a="detail:${x.id}"><small>#${x.id}　${types[x.t]}　${rec(x.id).wrong?'待巩固':rec(x.id).tries?'已练习':'未练习'}${rec(x.id).note?'　有笔记':''}</small><b>${esc(x.stem)}</b></button>${starBtn(x.id)}</div>`).join('')+`<div class="between sub">${btn('prevPage','上一页','secondary','',pg?'':'disabled')}${pg+1} / ${Math.ceil(len/30)}${btn('nextPage','下一页','secondary','',(pg+1)*30>=len?'disabled':'')}</div>`:'<div class="empty">这里还没有题目，换个筛选条件试试。</div>')
}
function starBtn(id){return btn('fav:'+id,rec(id).star?'已收藏':'收藏',rec(id).star?'marked mini':'mini','star')}
const shuffle=a=>{a=[...a];for(let j=a.length-1;j>0;j--){let i=Math.floor(Math.random()*(j+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function configure(exam){
 show(exam?'模拟考试':'自定义练习',`<form id="config"><p>${exam?'倒计时结束自动交卷。每题等分，多选全部选对才得分。':'按题号范围组题，练习时逐题核对。'}</p><div class="row">${types.slice(1).map((t,i)=>`<label><input type="checkbox" name="types" value="${i+1}" checked> ${t}</label>`).join('')}</div>
 <div class="form"><label>起始题号<input name="lo" type="number" min="1" max="1548" value="1" required></label><label>结束题号<input name="hi" type="number" min="1" max="1548" value="1548" required></label>
 <label>抽取题数<input name="n" type="number" min="1" max="1548" value="${exam?50:30}" required></label><label>题目来源<select name="from">${Object.entries(filters).map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label>${exam?'<label>限时（分钟）<input type="number" name="mins" min="1" max="360" value="60" required></label>':''}</div>
 <div class="row"><label><input type="checkbox" name="random" checked> 随机顺序</label><label><input type="checkbox" name="mix"> 打乱选项</label></div><p id="available"></p><button type="submit" class="primary full">开始${exam?'考试':'练习'}</button></form>`);
 const form=$('config'),pool=()=>{let f=new FormData(form);return qs.filter(x=>f.getAll('types').includes(''+x.t)&&x.id>=+f.get('lo')&&x.id<=+f.get('hi')&&matches(x.id,f.get('from'))).map(x=>x.id)};
 (form.oninput=()=>{$('available').textContent='可选 '+pool().length+' 题 · 本次 '+Math.min(pool().length,+form.elements.n.value)+' 题'})();
 form.onsubmit=e=>{e.preventDefault();let f=new FormData(form),a=pool();if(!a.length){$('available').textContent='没有匹配题目，请修改条件';return}start((f.has('random')?shuffle(a):a).slice(0,+f.get('n')),exam?'模拟考试':'自定义练习',{exam,mins:+f.get('mins'),mix:f.has('mix')})}
}
let pending;
function start(arr,name,opt={},force=false){
 if(!arr.length)return toast('没有符合条件的题目');
 if(state.session&&!force){pending=()=>start(arr,name,opt,true);show('切换练习？','<p>当前练习的未提交选择和位置将被替换。已批改的记录、错题和笔记会保留。</p><div class="row">'+btn('replace','切换','primary')+btn('resume','继续原练习','secondary')+'</div>');return}
 modal.close();const time=Date.now();
 state.session={ids:arr,pos:0,name,start:time,end:opt.exam?time+opt.mins*60000:0,exam:!!opt.exam,read:!!opt.read,mix:!!opt.mix,done:{},draft:{},order:{}};
 save();quiz()
}
function mark(id,v){
 const r=rec(id),ok=v===q(id).a;
 put(id,{tries:(r.tries||0)+1,correct:(r.correct||0)+Number(ok),last:ok,wrong:!ok,at:Date.now(),choice:v});return ok
}
function order(s,x){return s.order[x.id]??=(s.mix&&x.t!==3?shuffle([...x.o.keys()]):[...x.o.keys()])}
function labels(s,x,val){return order(s,x).map((k,i)=>val.includes(letters[k])?letters[i]:'').join('')||'未作答'}
function timefmt(n){return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
function tick(){
 let s=state.session;if(!s?.exam)return;let n=Math.max(0,Math.ceil((s.end-Date.now())/1000));
 if($('time'))$('time').textContent=timefmt(n);if(!n)finish()
}
function quiz(){
 modal.close();const s=state.session;if(!s)return home();const id=s.ids[s.pos],x=q(id),v=s.draft[id]||'',done=s.read||(!s.exam&&s.done[id]!=null),multi=x.t===2,correct=x.a===v,idx=order(s,x);
 const buttons=idx.map((k,j)=>{let l=letters[k],sel=v.includes(l),ans=x.a.includes(l);return btn('opt:'+l,`<i>${letters[j]}</i><span>${esc(x.o[k])}</span>${done&&ans?ic('check'):done&&sel?ic('wrong'):''}`,'option '+(done?ans?'right':sel?'bad':'':sel?'chosen':''),'',done?'disabled':'aria-pressed="'+sel+'"')}).join('');
 frame('quiz',`<div class="quiztop between">${btn('home','返回','link','back')}<b>${esc(s.name)}</b>${s.exam?'<b id="time"></b>':btn('end',s.read?'结束背题':'结束练习','link')}</div>
 <div class="panel question"><div class="between"><div class="row"><b class="tag">${types[x.t]}题</b><small>题号 ${id}　·　第 ${x.src.map(r=>r[0]).join('–')} 页</small></div>${s.exam?btn('end','交卷','secondary'):starBtn(id)}</div>
 <div class="track"><i style="width:${(s.pos+1)*100/s.ids.length}%"></i></div>
 <h2>${esc(x.stem)}</h2>${multi?'<p class="hint">多选题，请选出所有正确选项。</p>':''}<div class="options">${buttons}</div>
 ${done?`<div class="response ${!correct&&!s.read?'miss':''}"><b>${s.read?'背题模式':correct?'回答正确':'回答有误'}　·　正确答案 ${labels(s,x,x.a)}</b>${s.read?'':'<span>你的选择 '+labels(s,x,v)+'</span>'}${s.mix?'<small>已打乱选项，原卷答案为 '+x.a+'</small>':''}</div>`:''}
 <div class="between actionbar">${btn('prev','上一题','secondary','',s.pos?'':'disabled')+btn('grid',(s.pos+1)+' / '+s.ids.length,'link','grid')+(done||s.exam?btn('next',s.pos===s.ids.length-1?(s.exam?'交卷':'完成'):'下一题','primary','arr'):btn('submit','提交答案','primary','',v?'':'disabled'))}</div>
 ${s.exam?'<p class="hint">选择自动记录，交卷前可随时修改。返回首页后计时继续。</p>':`<div class="row extras">${btn('note:'+id,rec(id).note?'编辑笔记':'写笔记','link','edit')+btn('proof:'+id,'原卷核对','link','book')+btn('copy:'+id,'复制题目','link')+btn('skip','跳过','link','',s.pos===s.ids.length-1?'disabled':'')}</div>${rec(id).note?'<div class="note">'+esc(rec(id).note)+'</div>':''}`}</div><p class="keys">A–E 选择　·　回车提交或继续　·　← → 切题　·　S 收藏</p>`,false)
 save()
}
function select(l){
 let s=state.session,id=s.ids[s.pos],x=q(id);if(s.read||!s.exam&&s.done[id]!=null||!order(s,x).includes(letters.indexOf(l)))return;
 let v=s.draft[id]||'';s.draft[id]=x.t===2?(v.includes(l)?v.replace(l,''):[...v,l].sort().join('')):l;
 if(s.exam){if(s.draft[id])s.done[id]=s.draft[id];else delete s.done[id];quiz()}else if(x.t!==2)submit();else quiz()
}
function submit(){
 let s=state.session,id=s.ids[s.pos],v=s.draft[id];
 if(s.exam||s.read||s.done[id]!=null)return advance();if(!v)return toast('请先选择选项');
 s.done[id]=v;let good=mark(id,v);quiz();if(good&&state.auto&&s.pos<s.ids.length-1)delayed=setTimeout(advance,700)
}
function jump(n){let s=state.session;if(n<0||n>=s.ids.length)return;s.pos=n;quiz();window.scrollTo(0,0)}
function advance(){let s=state.session;if(s.pos===s.ids.length-1)return end();jump(s.pos+1)}
function grid(){
 const s=state.session;
 show('答题卡',`<p>${s.read?'选择题号跳转':'已答 '+Object.keys(s.done).length+' / '+s.ids.length+(s.exam?' · 蓝色为已选':' · 绿色正确，橙色错误')}</p><div class="grid">${s.ids.map((id,i)=>btn('jump:'+i,i+1,(i===s.pos?'current ':'')+(s.done[id]?s.exam?'blue':s.done[id]===q(id).a?'green':'orange':''))).join('')}</div>`);$('box').querySelector('.current')?.scrollIntoView({block:'center'})
}
function end(){
 let s=state.session,left=s.ids.length-Object.keys(s.done).length;
 if(s.read){state.session=null;save();return home()}
 if(!left&&!s.exam)return finish();
 show(s.exam?'确认交卷？':'结束练习？',`<p>还有 ${left} 题未答。${s.exam?'未答题按错题计入总分。':'仅统计已提交的题目。'}</p><div class="row">${btn('finish',s.exam?'确认交卷':'结束练习','primary')+btn('close','继续答题','secondary')+btn('grid','答题卡','link')}</div>`)
}
function finish(){
 const s=state.session;if(!s)return;modal.close();const a=s.ids.filter(id=>s.exam||s.done[id]!=null),bad=a.filter(id=>s.done[id]!==q(id).a);
 if(s.exam)a.forEach(id=>mark(id,s.done[id]||''));
 let row={name:s.name,at:Date.now(),n:a.length,bad,answers:bad.map(id=>s.done[id]||''),mins:Math.ceil((Math.min(s.end||Date.now(),Date.now())-s.start)/60000)};
 if(a.length)state.history=[row,...state.history].slice(0,30);
 state.session=null;save();if(!a.length)return home();report(0)
}

function report(i){
 const r=state.history[i];frame('history',`<div class="panel result"><small>${esc(r.name)}　·　${date(r.at)}</small><h1>${percent(r.n-r.bad.length,r.n)}</h1><p>答对 ${r.n-r.bad.length} 题　·　错题及漏答 ${r.bad.length} 题　·　用时约 ${r.mins} 分钟</p><div class="row">${r.bad.length?btn('redo:'+i,'重做本次错题','primary','retry'):''}${btn('home','返回练习','secondary')}</div></div>${r.bad.length?'<h2 class="heading">错题回顾</h2><div class="panel">'+r.bad.map((id,j)=>`<button class="itemText item" data-a="detail:${id}"><small>第 ${id} 题　·　原序作答 ${r.answers[j]||'未答'}　·　正确 ${q(id).a}</small><b>${esc(q(id).stem)}</b></button>`).join('')+'</div>':''}`)
}
function historyPage(){
 frame('history',`<h1 class="heading">学习记录</h1><div class="panel">${types.slice(1).map((t,i)=>{let a=qs.filter(x=>x.t===i+1&&rec(x.id).tries);return `<div class="between sub"><b>${t}题</b><span>已练 ${a.length} 题　正确率 ${percent(a.filter(x=>rec(x.id).last).length,a.length)}</span></div>`}).join('')}<small>每题按最近一次提交统计。答错自动加入错题本，再次答对后移出。背题不计成绩。</small></div><h2 class="heading">最近 30 次练习</h2><div class="panel">${state.history.map((r,i)=>`<button class="item between" data-a="report:${i}"><div><b>${esc(r.name)}</b><br><small>${date(r.at)}　·　${r.n} 题</small></div><b>${percent(r.n-r.bad.length,r.n)}　›</b></button>`).join('')||'<p class="empty">完成练习后，来这里查看成绩和错题。</p>'}</div>`)
}
function detail(id){
 const x=q(id);show('第 '+id+' 题 · '+types[x.t],`<h3>${esc(x.stem)}</h3>${x.o.map((t,j)=>`<p>${letters[j]}. ${esc(t)}</p>`).join('')}<details><summary>查看答案</summary><b>${x.a}</b></details><div class="row sub">${starBtn(id)+btn('note:'+id,'笔记','mini','edit')+btn('proof:'+id,'原卷','mini','book')+btn('single:'+id,'练这题','primary')}</div>${rec(id).note?'<div class="note">'+esc(rec(id).note)+'</div>':''}`)
}
const scripts={};
async function proof(id){
 let x=q(id);show('原卷核对 · 第 '+id+' 题',`<p>PDF 第 ${x.src.map(r=>r[0]).join('–')} 页 · 含原答案，字母按原始顺序显示。</p><div id="source">正在读取…</div>`);
 let box=$('source');
 try{
 const parts=await Promise.all(x.src.map(async ([k,a,b])=>{
  if(!window.proofs[k]){
   let group=Math.floor((k-2)/20);
   await (scripts[group]??=new Promise((resolve,reject)=>{let tag=document.createElement('script');tag.onload=resolve;tag.onerror=()=>{delete scripts[group];reject()};tag.src='proof'+group+'.js';document.head.append(tag)}))
  }
  let im=new Image();im.src='data:image/png;base64,'+window.proofs[k];await im.decode();
  let c=document.createElement('canvas');c.width=564;c.height=b-a;c.getContext('2d').drawImage(im,0,-a);return c
 }));box.replaceChildren(...parts)
 }catch{box.textContent='未能读取原卷，请稍后重试或打开离线版。'}
}
function note(id){show('第 '+id+' 题 · 私人笔记','<textarea maxlength="3000" rows="7" id="memo" placeholder="写下易错点、记忆方法或疑问…">'+esc(rec(id).note)+'</textarea>'+btn('memo:'+id,'保存笔记','primary full'));$('memo').focus()}
function settings(){
 show('设置与备份',`<div class="prefs">${[['large','放大题目和选项'],['auto','答对自动下一题'],['dark','深色模式']].map(([k,l])=>`<label class="between">${l}<input type="checkbox" data-pref="${k}" ${state[k]?'checked':''}></label>`).join('')}</div><h3>我的学习数据</h3><p>不会上传作答、收藏或笔记。更换设备或清理浏览器前，请先导出备份。导入会覆盖当前记录。</p><div class="row">${btn('export','导出备份','secondary')+btn('import','导入备份','secondary')+btn('reset','清空记录','link')}</div><input type="file" accept=".json" id="upload" hidden><h3>关于题库</h3><p>从《马原 2026 六月复习资料》扫描页识别，保留原编号和重复题。按资料给出的答案判分，存疑时可查看原卷。模拟考试采用自测规则。</p>`);
 $('upload').onchange=async e=>{try{
  const f=e.target.files[0];if(!f)return;if(f.size>15000000)throw Error();
  const obj=JSON.parse(await f.text()),d=obj.state;
  if(obj.version!==key||!d||!d.data||typeof d.data!=='object'||!Array.isArray(d.history))throw Error();
  const valid=n=>Number.isInteger(n)&&n>0&&n<=qs.length;
  const isStr=v=>typeof v==='string'&&/^[ABCDE]{0,5}$/.test(v);
  if(!Object.entries(d.data).every(([id,r])=>valid(+id)&&r&&typeof r==='object'&&(!r.note||typeof r.note==='string')&&(!r.tries||Number.isInteger(r.tries))))throw Error();
  if(!d.history.every(r=>r&&Array.isArray(r.bad)&&r.bad.every(valid)&&Array.isArray(r.answers)&&r.answers.every(isStr)&&Number.isInteger(r.n)&&Number.isInteger(r.mins)&&Number.isFinite(r.at)))throw Error();
  let s=d.session;
  if(s&&(!Array.isArray(s.ids)||!s.ids.length||s.ids.length>1548||!s.ids.every(valid)||!Number.isInteger(s.pos)||s.pos<0||s.pos>=s.ids.length||typeof s.name!=='string'||!Number.isFinite(s.start)||!Number.isFinite(s.end)||![s.draft,s.done].every(o=>o&&typeof o==='object'&&Object.values(o).every(isStr))||!s.order||typeof s.order!=='object'||!Object.entries(s.order).every(([id,v])=>valid(+id)&&Array.isArray(v)&&v.every(Number.isInteger)&&[...v].sort().join('')===[...q(+id).o.keys()].join(''))))throw Error();
  if(confirm('导入这份备份并覆盖现有记录？')){state=d;save();modal.close();home();toast('已恢复备份')}
 }catch{alert('无法读取这份备份，请选择拾页马原导出的 JSON 文件。')}}
}
function refresh(){if(view==='quiz')quiz();else if($('list'))list();else theme()}
document.addEventListener('change',e=>{let p=e.target.dataset.pref;if(p){state[p]=e.target.checked;theme();save()}});
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-a]');if(!el)return;
 clearTimeout(delayed);let [a,arg]=el.dataset.a.split(':'),i=+arg,s=state.session;
 switch(a){
 case 'close':modal.close();break;
 case 'home':home();break;
 case 'theme':state.dark=!state.dark;theme();save();break;
 case 'settings':settings();break;
 case 'history':historyPage();break;
 case 'bank':library();break;
 case 'wrong':case 'star':library(a);break;
 case 'read':start(ids,'背题模式',{read:true});break;
 case 'new':start(ids.filter(id=>!rec(id).tries),'未练题目');break;
 case 'start':start(ids,'顺序练习');break;
 case 'random':start(shuffle(ids).slice(0,20),'随机 20 题');break;
 case 'type':start(ids.filter(id=>q(id).t===i),types[i]+'专项');break;
 case 'custom':case 'exam':configure(a==='exam');break;
 case 'filtered':case 'readFilter':start(results().map(x=>x.id),a==='filtered'?filters[filter]:'背题模式',{read:a==='readFilter'});break;
 case 'replace':pending();break;
 case 'resume':quiz();break;
 case 'opt':select(arg);break;
 case 'submit':submit();break;
 case 'prev':jump(s.pos-1);break;
 case 'skip':case 'next':advance();break;
 case 'end':end();break;
 case 'finish':finish();break;
 case 'grid':grid();break;
 case 'jump':jump(i);break;
 case 'prevPage':case 'nextPage':pg+=a==='prevPage'?-1:1;list();window.scrollTo(0,0);break;
 case 'fav':put(i,{star:!rec(i).star});save();if(modal.open){detail(i);if($('list'))list()}else refresh();break;
 case 'proof':proof(i);break;
 case 'copy':{let x=q(i),t=['['+i+'] '+'（'+types[x.t]+'）'+x.stem,...x.o.map((v,k)=>letters[k]+'. '+v)].join('\n');
 const fallback=()=>show('复制题目 · 原卷顺序','<textarea readonly rows="9">'+esc(t)+'</textarea>');
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(t).then(()=>toast('已按原卷顺序复制，不含答案')).catch(fallback);else fallback();break}
 case 'note':note(i);break;
 case 'memo':put(i,{note:$('memo').value.trim()});save();modal.close();refresh();toast('笔记已保存');break;
 case 'detail':detail(i);break;
 case 'report':report(i);break;
 case 'redo':start(state.history[i].bad,'本次错题');break;
 case 'single':start([i],'单题练习');break;
 case 'export':{let a=document.createElement('a');a.download='拾页马原-'+new Date().toISOString().slice(0,10)+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify({version:key,state})],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);break}
 case 'import':$('upload').click();break;
 case 'reset':if(confirm('确定清空当前设备上的全部记录、笔记和收藏？此操作无法撤销。')){state={data:{},history:[],session:null};save();modal.close();home()}break
 }
});
document.addEventListener('keydown',e=>{
 if(view!=='quiz'||modal.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;let s=state.session,l=e.key.toUpperCase(),x=q(s.ids[s.pos]);
 if(!['A','B','C','D','E','ENTER','ARROWRIGHT','ARROWLEFT','S'].includes(l))return;
 if(l==='ENTER'&&document.activeElement?.tagName==='BUTTON'&&document.activeElement.matches(':focus-visible'))return;
 e.preventDefault();clearTimeout(delayed);
 if(l==='ENTER')submit();else if(l==='ARROWRIGHT')advance();else if(l==='ARROWLEFT')jump(s.pos-1);else if(l==='S'&&!s.exam)app.querySelector('[data-a^="fav:"]')?.click();else if(letters.includes(l)){let k=order(s,x)[letters.indexOf(l)];if(k!==undefined)select(letters[k])}
});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
setInterval(tick,1000);home();

