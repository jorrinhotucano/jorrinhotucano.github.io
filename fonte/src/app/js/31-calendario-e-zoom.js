/* ================= Calendário da congregação e reunião pelo Zoom ================= */
/* Os eventos ficam em config/geral › calendario (lista); o link do Zoom em config/geral › zoom.
   Todos que entram no sistema veem; só administradores editam. */
const CAL_TIPOS=[['assembleia','Assembleia de circuito','pub'],['congresso','Congresso','pub'],['celebracao','Celebração','vida'],['especial','Reunião especial','tes'],
  ['visita','Visita do superintendente de circuito','min'],['campanha','Campanha especial','sent'],['pregacao','Pregação','sent'],['outro','Outro evento','open']];
const CAL_T=Object.fromEntries(CAL_TIPOS.map(([k,l,c])=>[k,{l,c}]));
const CAL_SEMENTE=[
  {id:'e2026-11-15',tipo:'assembleia',ini:'2026-11-15',fim:'',titulo:'Assembleia de circuito com o representante de Betel',local:'Amélia Rodrigues, BA',obs:''},
  {id:'e2027-03-22',tipo:'celebracao',ini:'2027-03-22',fim:'',titulo:'Celebração',local:'',obs:''},
  {id:'e2027-04-03',tipo:'assembleia',ini:'2027-04-03',fim:'',titulo:'Assembleia de circuito com o superintendente de circuito',local:'Amélia Rodrigues, BA',obs:''},
  {id:'e2027-08-06',tipo:'congresso',ini:'2027-08-06',fim:'2027-08-08',titulo:'Congresso',local:'Salão de Assembleias - Amélia Rodrigues, BA',obs:''}];
const calLista=()=>(Array.isArray(cfg.calendario)?cfg.calendario:[]).filter(e=>e&&/^\d{4}-\d{2}-\d{2}$/.test(e.ini||'')).slice().sort((a,b)=>a.ini.localeCompare(b.ini));
/* na primeira vez que um administrador abre o sistema, o calendário começa com os eventos já informados */
function calSemear(){if(!isAdm()||!loaded.c||cfg.calendario!==undefined||calSemear.ok)return;calSemear.ok=true;cfg.calendario=CAL_SEMENTE.map(e=>Object.assign({},e));queueSave('config','geral',cfg)}
const MES3=['jan.','fev.','mar.','abr.','mai.','jun.','jul.','ago.','set.','out.','nov.','dez.'];
function calQuando(e){const a=parse(e.ini),f=e.fim&&e.fim>e.ini?parse(e.fim):null;const D=d=>cap(DIAS[d.getDay()]);
  if(!f)return`${D(a)}, ${a.getDate()} de ${MESES[a.getMonth()]} de ${a.getFullYear()}`;
  if(a.getMonth()===f.getMonth()&&a.getFullYear()===f.getFullYear())return`${D(a)}, ${a.getDate()} a ${DIAS[f.getDay()]}, ${f.getDate()} de ${MESES[f.getMonth()]} de ${f.getFullYear()}`;
  return`${D(a)}, ${a.getDate()} de ${MESES[a.getMonth()]} a ${DIAS[f.getDay()]}, ${f.getDate()} de ${MESES[f.getMonth()]} de ${f.getFullYear()}`}
function calFalta(e){const hoje=iso(new Date());const fim=e.fim&&e.fim>e.ini?e.fim:e.ini;
  if(e.ini<=hoje&&fim>=hoje)return e.ini===fim?'Hoje':'Acontecendo agora';
  const n=Math.round((parse(e.ini)-parse(hoje))/864e5);if(n===1)return'Amanhã';if(n<=0)return'';if(n<14)return`Daqui a ${n} dias`;if(n<60)return`Daqui a ${Math.round(n/7)} semanas`;return`Daqui a ${Math.round(n/30.4)} meses`}
function calCard(e,edita){const t=CAL_T[e.tipo]||CAL_T.outro;const a=parse(e.ini);const falta=calFalta(e);
  return`<div class="calev" style="--evc:var(--${t.c})"><span class="cal" aria-hidden="true"><small>${DIAS[a.getDay()].slice(0,3).toUpperCase()}</small><b>${pad(a.getDate())}</b><small>${MES3[a.getMonth()].replace('.','').toUpperCase()}</small></span>
    <div class="calinfo"><span class="caltipo">${esc(t.l)}</span><b>${esc(e.titulo||t.l)}</b>
      <span class="calq">${esc(calQuando(e))} · O dia todo</span>${e.local?`<span class="calq">${esc(e.local)}</span>`:''}${e.obs?`<span class="calq">${esc(e.obs)}</span>`:''}
      <div class="calacts">${falta?`<span class="calfalta">${falta}</span>`:''}<button class="btn small ghost" data-a="calics" data-id="${esc(e.id)}">Adicionar à agenda</button>${edita?`<button class="btn small ghost" data-a="caledit" data-id="${esc(e.id)}">Editar</button>`:''}</div></div></div>`}
function calForm(e){const novo=!e;e=e||{id:'',tipo:'assembleia',ini:'',fim:'',titulo:'',local:'',obs:''};
  return`<div class="panel calform"><h3 style="margin:0 0 10px;font-size:17px">${novo?'Novo evento':'Editar evento'}</h3>
    <div class="calgrid"><label class="f">Tipo<select id="ce-tipo">${CAL_TIPOS.map(([k,l])=>`<option value="${k}" ${e.tipo===k?'selected':''}>${l}</option>`).join('')}</select></label>
    <label class="f">Título<input type="text" id="ce-tit" value="${esc(e.titulo)}" placeholder="${esc((CAL_T[e.tipo]||CAL_T.outro).l)}" maxlength="120"></label>
    <label class="f">Data (início)<input type="date" id="ce-ini" value="${esc(e.ini)}"></label>
    <label class="f">Até (se durar mais de um dia)<input type="date" id="ce-fim" value="${esc(e.fim)}"></label>
    <label class="f">Local<input type="text" id="ce-loc" value="${esc(e.local)}" maxlength="120" placeholder="Opcional"></label>
    <label class="f">Observação<input type="text" id="ce-obs" value="${esc(e.obs)}" maxlength="160" placeholder="Opcional"></label></div>
    <div class="calacts" style="margin-top:12px"><button class="btn primary" data-a="calsave" data-id="${esc(e.id)}">Salvar</button><button class="btn" data-a="calcancel">Cancelar</button>
    ${novo?'':ui.delAsk==='cal'+e.id?`<span class="confirm">Excluir este evento? <button class="btn small danger" data-a="caldelok" data-id="${esc(e.id)}">Excluir</button><button class="btn small" data-a="calcancel">Não</button></span>`:`<button class="btn ghost danger" data-a="caldel" data-id="${esc(e.id)}">Excluir</button>`}</div></div>`}
function calendarioHTML(){const edita=isAdm();const hoje=iso(new Date());const L=calLista();
  const prox=L.filter(e=>(e.fim&&e.fim>e.ini?e.fim:e.ini)>=hoje),ant=L.filter(e=>(e.fim&&e.fim>e.ini?e.fim:e.ini)<hoje).reverse();
  let lastY='';const grupo=e=>{const y=e.ini.slice(0,4);const h=y!==lastY?`<h3 class="pmes">${y}</h3>`:'';lastY=y;return h};
  const ed=ui.calEdit;const form=ed===''?calForm(null):ed?calForm(L.find(e=>e.id===ed)):'';
  return`<div class="calwrap"><div class="calhead"><div><h2 style="margin:0">Calendário da congregação</h2><p class="hint" style="margin:4px 0 0">Assembleias, Celebração, congressos, visitas e outras datas especiais.${edita?' Só administradores podem alterar.':''}</p></div>${edita&&ed==null?'<button class="btn primary" data-a="calnovo">+ Novo evento</button>':''}</div>
    ${form}
    ${prox.length?prox.map(e=>grupo(e)+calCard(e,edita)).join('')+'<div class="calimgbar"><button class="btn small ghost calshare" data-a="calimg" data-f="story" aria-label="Compartilhar o calendário como imagem"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>Compartilhar</button></div>':`<div class="panel" style="padding:20px"><p class="muted" style="margin:0">Nenhum evento marcado.${edita?' Toque em "+ Novo evento" para incluir.':''}</p></div>`}
    ${ant.length?`<details class="calant"><summary>Eventos que já passaram (${ant.length})</summary>${ant.map(e=>calCard(e,edita)).join('')}</details>`:''}</div>`}
function rCalendario(){calSemear();poeHTML($('#v-calendario'),calendarioHTML())}
function calIcs(e){const d=s=>s.replace(/-/g,'');const fim=parse(e.fim&&e.fim>e.ini?e.fim:e.ini);fim.setDate(fim.getDate()+1);
  const txt=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/[,;]/g,c=>'\\'+c);
  return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Designar//PT-BR','BEGIN:VEVENT','UID:'+e.id+'@designar','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',
    'DTSTART;VALUE=DATE:'+d(e.ini),'DTEND;VALUE=DATE:'+d(iso(fim)),'SUMMARY:'+txt(e.titulo||(CAL_T[e.tipo]||CAL_T.outro).l),e.local?'LOCATION:'+txt(e.local):'',e.obs?'DESCRIPTION:'+txt(e.obs):'','END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n')}
function calRender(){if(ui.tab==='painel')rPainel();else rCalendario()}
Object.assign(PACTS,{
  calnovo:()=>{ui.calEdit='';ui.delAsk=null;calRender()},
  caledit:b=>{ui.calEdit=b.dataset.id;ui.delAsk=null;calRender();const f=document.querySelector('.calform');if(f)f.scrollIntoView({block:'start',behavior:'smooth'})},
  calcancel:()=>{ui.calEdit=null;ui.delAsk=null;calRender()},
  caldel:b=>{ui.delAsk='cal'+b.dataset.id;calRender()},
  caldelok:b=>{if(!isAdm())return;cfg.calendario=calLista().filter(e=>e.id!==b.dataset.id);queueSave('config','geral',cfg);ui.calEdit=null;ui.delAsk=null;calRender();toast('Evento excluído')},
  calsave:b=>{if(!isAdm())return;const v=id=>($('#'+id)||{}).value||'';const tipo=v('ce-tipo'),ini=v('ce-ini');let fim=v('ce-fim');
    if(!ini){toast('Informe a data do evento.');return}if(fim&&fim<=ini)fim='';
    const e={id:b.dataset.id||('e'+ini+'-'+Math.random().toString(36).slice(2,6)),tipo,ini,fim,titulo:v('ce-tit').trim()||(CAL_T[tipo]||CAL_T.outro).l,local:v('ce-loc').trim(),obs:v('ce-obs').trim()};
    cfg.calendario=calLista().filter(x=>x.id!==e.id).concat(e);queueSave('config','geral',cfg);ui.calEdit=null;calRender();toast('Evento salvo')},
  calics:async b=>{const e=calLista().find(x=>x.id===b.dataset.id);if(!e)return;await saveFile('evento-'+e.ini+'.ics',new Blob([calIcs(e)],{type:'text/calendar'}))},
  zoomir:()=>{const m=$('#contaMenu');if(m)m.hidden=true;const u=zoomUrl();if(u)window.open(u,'_blank','noopener,noreferrer')}});
document.addEventListener('change',e=>{if(e.target.id==='ce-tipo'){const t=$('#ce-tit');if(t)t.placeholder=(CAL_T[e.target.value]||CAL_T.outro).l}});

/* ---- Zoom: só aceita um endereço https do zoom.us ---- */
function zoomUrl(){const u=String(cfg.zoom||'').trim();try{const x=new URL(u);if(x.protocol==='https:'&&/(^|\.)zoom\.us$/i.test(x.hostname))return x.href}catch(e){}return''}
function zoomCard(){const u=zoomUrl();if(!u)return'';const d=cap(DIAS[+cfg.dia]||''),f=cap(DIAS[+cfg.diaFds]||'');
  const quando=`${esc(d)}${cfg.hora?' '+esc(cfg.hora):''} · ${esc(f)}${cfg.horaFds?' '+esc(cfg.horaFds):''}`;
  return`<a class="zoomlink" href="${esc(u)}" target="_blank" rel="noopener noreferrer" aria-label="Reunião pelo Zoom (abre o Zoom)">
    <span class="zico" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="2.5"/><path d="M15.5 10.5l5-3v9l-5-3z"/></svg></span>
    <span class="ztx"><b>Reunião pelo Zoom</b><small>${quando}</small></span>
    <span class="zgo" aria-hidden="true">Entrar <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></span></a>`}
function zoomMenu(){const i=$('#zoomItem');if(i)i.hidden=!zoomUrl()}

/* ---- Relatório de serviço: lembrete do dia 1 ao dia 3 de cada mês ---- */
function relatorioBox(){const b=$('#relBox');if(!b)return;const hoje=new Date();const ym=iso(hoje).slice(0,7);let fechado=false;try{fechado=localStorage.getItem('vmc-rel-'+ym)==='1'}catch(e){}
  const ant=new Date(hoje.getFullYear(),hoje.getMonth()-1,1);
  const h=window.FBX&&window.FBX.email&&hoje.getDate()<=3&&!fechado?`<div class="relcard"><span class="relico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg></span><span class="reltx"><b>Relatório de ${MESES[ant.getMonth()]}</b><small>Lembre-se de enviar o seu relatório ao superintendente do seu grupo.</small></span><button class="btn small ghost" data-a="relok">Ok</button></div>`:'';
  poeHTML(b,h);b.hidden=!h}
Object.assign(PACTS,{relok:()=>{try{localStorage.setItem('vmc-rel-'+iso(new Date()).slice(0,7),'1')}catch(e){}relatorioBox()}});

/* ===== Compartilhar o calendário como imagem (1080×1350, formato de post) ===== */
/* Desenhada no próprio aparelho com os eventos salvos no momento; no celular abre o "Compartilhar" (WhatsApp etc.), no computador baixa o PNG. */
const CAL_COR={pub:'#2C4A7A',vida:'#8C1C2B',tes:'#4E6A75',min:'#94600B',sent:'#4D6A51',open:'#4A4F55'};
const MESES_UP=m=>MESES[m].toUpperCase();
function calImgEventos(){const hoje=iso(new Date());return calLista().filter(e=>(e.fim&&e.fim>e.ini?e.fim:e.ini)>=hoje)}
async function calImagem(fmt){const L=calImgEventos();const ST=fmt==='story';const W=1080,H=ST?1920:1350;const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  try{await Promise.all(['800 90px "Roboto Condensed"','700 30px "Roboto Condensed"','400 30px "Noto Sans"','700 30px "Noto Sans"'].map(f=>document.fonts.load(f)))}catch(e){}
  const RC=(w,s)=>`${w} ${s}px "Roboto Condensed","Arial Narrow",Arial,sans-serif`,NS=(w,s)=>`${w} ${s}px "Noto Sans",system-ui,sans-serif`;
  const quebra=(t,max)=>{const ps=String(t).split(/\s+/);const out=[];let l='';ps.forEach(p=>{const x=l?l+' '+p:p;if(g.measureText(x).width<=max||!l)l=x;else{out.push(l);l=p}});if(l)out.push(l);return out};
  const rr=(x,y,w,h,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()};
  const esp=(t,x,y,sp)=>{let xx=x;for(const ch of t){g.fillText(ch,xx,y);xx+=g.measureText(ch).width+sp}};
  g.fillStyle='#F4F1EA';g.fillRect(0,0,W,H);
  /* cabeçalho */
  const HB=236;g.fillStyle='#4F3A82';g.fillRect(0,0,W,HB);g.textBaseline='alphabetic';
  g.fillStyle='#D9CCF5';g.font=RC(700,30);esp(('CONGREGAÇÃO '+String(cfg.congregacao||'').replace(/^Congrega[cç][aã]o\s+/i,'')).toUpperCase().trim(),72,78,4);
  g.fillStyle='#fff';g.font=RC(800,72);g.fillText('Calendário da congregação',70,152);
  const anos=[...new Set(L.map(e=>e.ini.slice(0,4)))];g.fillStyle='#ECE7F5';g.font=NS(400,28);g.fillText('Próximos eventos especiais'+(anos.length?' · '+anos.join(' e '):''),72,200);
  /* eventos: altura de cada cartão calculada pelo texto (no formato 9:16 sobra altura e os cartões crescem) */
  const n=Math.min(L.length,ST?9:7);const COLS=1;const Y0=HB+40,AV=H-(96)-Y0;const X0=64,CG=36,CW=(W-2*X0-CG*(COLS-1))/COLS;
  const PAD=30,CH=150;let fit=1,cards=[];const porCol=Math.ceil(n/COLS);
  const monta=()=>L.slice(0,n).map(e=>{const t=CAL_T[e.tipo]||CAL_T.outro;const tw=CW-6-PAD-CH*.86*fit-30*fit-PAD;
    g.font=RC(700,Math.round(24*fit));const lt=quebra(t.l.toUpperCase(),tw*1.1);
    g.font=NS(700,Math.round(36*fit));const tl=quebra(e.titulo||t.l,tw);
    g.font=NS(400,Math.round(26*fit));const ql=quebra(calQuando(e),tw);const ll=e.local?quebra(e.local,tw):[];
    const th=(lt.length*32+8+tl.length*44+6+(ql.length+ll.length)*35)*fit;const h=Math.max(CH*fit+2*PAD*fit,th+2*PAD*fit);return{e,t,lt,tl,ql,ll,h,th}});
  const colunas=()=>{const cs=[];for(let k=0;k<COLS;k++)cs.push(cards.slice(k*porCol,(k+1)*porCol));return cs};
  /* encolhe tudo por igual até caber */
  for(let i=0;i<6;i++){cards=monta();const tot=Math.max(...colunas().map(c=>c.reduce((s,x)=>s+x.h,0)+Math.round(22*fit)*(c.length-1)));if(tot<=AV)break;fit=Math.max(.5,fit*AV/tot*.98)}
  /* no 9:16, se sobrar espaço, os cartões crescem um pouco */
  if(ST){for(let i=0;i<4;i++){const tot=Math.max(...colunas().map(c=>c.reduce((s,x)=>s+x.h,0)+Math.round(22*fit)*(c.length-1)));if(tot>AV*.9||fit>=1.35)break;fit=Math.min(1.35,fit*Math.min(1.12,AV*.95/tot));cards=monta()}}
  const gap=Math.round(22*fit);let y=Y0;
  if(!n){g.fillStyle='#6f6a7b';g.font=NS(400,34);g.fillText('Nenhum evento marcado no momento.',84,Y0+80)}
  colunas().forEach((col,k)=>{const X=X0+k*(CW+CG);y=Y0;col.forEach(({e,t,lt,tl,ql,ll,h,th})=>{const cor=CAL_COR[t.c]||'#4F3A82';const a=parse(e.ini);const pd=PAD*fit;
    g.save();g.shadowColor='rgba(30,20,60,.10)';g.shadowBlur=6;g.shadowOffsetY=2;rr(X,y,CW,h,14);g.fillStyle='#fff';g.fill();g.restore();
    g.save();rr(X,y,CW,h,14);g.clip();g.fillStyle=cor;g.fillRect(X,y,6,h);g.restore();
    g.strokeStyle='#E4E1EC';g.lineWidth=1.5;rr(X,y,CW,h,14);g.stroke();
    const cw=CH*.86*fit,chh=CH*fit,cx0=X+6+pd,cy0=y+(h-chh)/2;rr(cx0,cy0,cw,chh,12*fit);g.fillStyle=cor;g.fill();
    g.fillStyle='#fff';g.textAlign='center';const mx=cx0+cw/2;
    g.font=RC(700,Math.round(24*fit));esp2(g,DIAS[a.getDay()].slice(0,3).toUpperCase(),mx,cy0+38*fit,1.5);
    g.font=RC(800,Math.round(66*fit));g.fillText(pad(a.getDate()),mx,cy0+98*fit);
    g.font=RC(700,Math.round(24*fit));esp2(g,MES3[a.getMonth()].replace('.','').toUpperCase(),mx,cy0+132*fit,1.5);
    g.textAlign='left';const tx=cx0+cw+30*fit;let ty=y+(h-th)/2+24*fit;
    g.fillStyle=cor;g.font=RC(700,Math.round(24*fit));lt.forEach(l=>{esp(l,tx,ty,2);ty+=32*fit});ty+=18*fit;
    g.fillStyle='#1d1a24';g.font=NS(700,Math.round(36*fit));tl.forEach(l=>{g.fillText(l,tx,ty);ty+=44*fit});
    g.fillStyle='#6b6577';g.font=NS(400,Math.round(26*fit));[...ql,...ll].forEach(l=>{g.fillText(l,tx,ty);ty+=35*fit});
    y+=h+gap})});
  if(L.length>n){g.fillStyle='#4F3A82';g.font=NS(700,26);g.fillText('+ '+(L.length-n)+' evento'+(L.length-n>1?'s':'')+' no aplicativo',X0+20,H-(96)+10)}
  g.textAlign='center';g.fillStyle='#6f6a7b';g.font=NS(400,24);g.fillText('Veja sempre a versão atualizada no aplicativo › Calendário',W/2,H-(44));
  return await new Promise(r=>c.toBlob(r,'image/png'))}
/* texto centralizado com espaçamento entre letras */
function esp2(g,t,cx,y,sp){const w=[...t].reduce((s,ch)=>s+g.measureText(ch).width+sp,-sp);let x=cx-w/2;g.textAlign='left';for(const ch of t){g.fillText(ch,x,y);x+=g.measureText(ch).width+sp}g.textAlign='center'}
Object.assign(PACTS,{
  calimg:async b=>{const tx=b.innerHTML;b.disabled=true;b.textContent='Gerando…';
    try{const fmt=b.dataset.f||'story';const blob=await calImagem(fmt);const nome='calendario-da-congregacao'+(fmt==='story'?'-9x16':'')+'.png';const file=new File([blob],nome,{type:'image/png'});
      if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:'Calendário da congregação'})}catch(e){if(e&&e.name!=='AbortError')await saveFile(nome,blob)}}
      else await saveFile(nome,blob)}
    catch(e){toast('Não foi possível gerar a imagem agora')}
    b.disabled=false;b.innerHTML=tx}
});
