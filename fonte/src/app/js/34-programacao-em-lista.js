/* ================= Programação em lista (painel do publicador) ================= */
/* No celular a folha A4 fica pequena demais: a programação aparece como uma lista com letras do tamanho
   do resto do aplicativo. Os nomes do próprio publicador ficam destacados. A folha continua a um toque ("Ver como folha"). */
/* no painel a programação aparece sempre em lista (a folha A4 fica na aba Imprimir, para a equipe) */
const PL_MOD=()=>'lista';
function plNome(id,me){if(!id)return'<span class="pl-vazio">a designar</span>';const n=esc(tc(pname(id)||''));return id===me?`<mark class="pl-eu">${n}</mark>`:n}
const plLin=(rot,quem,extra)=>`<div class="pl-l"><span class="pl-r">${rot}</span><span class="pl-q">${quem}${extra?`<small>${extra}</small>`:''}</span></div>`;
const plDia=d=>cap(DIAS[parse(d).getDay()]);
function plCard(cor,titulo,sub,corpo,eu,dia){return`<article class="pl-c${eu?' pl-tem':''}" style="--plc:${cor}"${dia?` data-pl="${dia}"`:''}><header><b>${titulo}</b>${sub?`<span>${sub}</span>`:''}${eu?'<em>Você tem parte</em>':''}</header>${corpo}</article>`}
function plMeio(w,me){const tp=evTipo(w.data),d=meetDate(w);const tit=plDia(d)+', '+br(d).slice(0,5);
  if(SEM_REUNIAO(tp))return plCard('#8a8a8a',tit,'',`<p class="pl-sem">Não haverá reunião: ${esc(EVENTOS[tp])}</p>`,false,d);
  const eu=roles(w).some(r=>r.pub===me);const N=id=>plNome(id,me);const g=(t,cor,h)=>`<div class="pl-g" style="--g:${cor}"><h4>${t}</h4>${h}</div>`;
  const min=(m,t)=>esc(String(t||''))+(m?` <small>(${m} min)</small>`:'');
  let h=plLin('Presidente',N(w.presidente))+plLin('Oração inicial',N(w.oracaoInicial));
  h+=g('Tesouros da Palavra de Deus','#3C6E7C',plLin(esc(w.tesouros.tema||'Discurso'),N(w.tesouros.pub))+plLin('Joias espirituais',N(w.joias.pub))+plLin('Leitura da Bíblia',N(w.leitura.pub)));
  h+=g('Faça seu melhor no ministério','#C27A0E',w.ministerio.map(p=>plLin(min(p.min,p.tema),N(p.pub)+(p.ajudante?' <span class="pl-e">e</span> '+N(p.ajudante):''))).join(''));
  h+=g('Nossa vida cristã','#B0182C',w.vida.map(p=>plLin(min(p.min,p.tema),N(p.pub))).join('')+(tp==='visita'?'':plLin('Estudo bíblico de congregação',N(w.estudo.dirigente),w.estudo.leitor?'Leitor: '+esc(tc(pname(w.estudo.leitor)||'')):''))+plLin('Oração final',N(w.oracaoFinal)));
  return plCard('#4F3A82',tit,tp?esc(EVENTOS[tp]):'',h,eu,d)}
function plFds(f,me){const tp=evTipo(f.data);const tit=plDia(f.data)+', '+br(f.data).slice(0,5);
  if(SEM_REUNIAO(tp))return plCard('#8a8a8a',tit,'',`<p class="pl-sem">Não haverá reunião: ${esc(EVENTOS[tp])}</p>`,false,f.data);
  const d=f.discurso,s=f.sentinela;const ids=[f.presidente,d.visitante?'':d.oradorId,s.dirigente,s.leitor,f.oracaoFinal];const eu=ids.includes(me);
  const orad=d.visitante?esc(d.oradorNome||'a designar')+(d.congregacao?`<small>${esc(d.congregacao)}</small>`:''):plNome(d.oradorId,me);
  let h=plLin('Presidente',plNome(f.presidente,me));
  h+=`<div class="pl-g" style="--g:#2E5E8C"><h4>Discurso público</h4>${discTema(f)?`<p class="pl-tema">${d.num?`<small>Nº ${esc(String(d.num))} · </small>`:''}${esc(discTema(f))}</p>`:''}${plLin('Orador',orad)}</div>`;
  h+=`<div class="pl-g" style="--g:#3E7A4A"><h4>Estudo de A Sentinela</h4>${s.tema?`<p class="pl-tema">${esc(s.tema)}</p>`:''}${plLin('Dirigente',plNome(s.dirigente,me))}${plLin('Leitor',plNome(s.leitor,me))}</div>`;
  h+=plLin('Oração final',plNome(f.oracaoFinal,me));
  return plCard('#2E8C8E',tit,tp?esc(EVENTOS[tp]):'',h,eu,f.data)}
function plLimp(ym,me){const meuG=Object.keys(lgr).filter(L=>lgr[L].dirigente===me||(lgr[L].membros||[]).some(m=>m.id===me));
  return limpSlots(ym).map(s=>{const tit=plDia(s.data)+', '+br(s.data).slice(0,5);
    if(s.sem)return plCard('#8a8a8a',tit,'',`<p class="pl-sem">Sem limpeza de reunião (${esc(EVENTOS[s.ev])})</p>`,false,s.data);
    const a=lmp[s.id],g=a&&lgr[a.grupo];const eu=!!(g&&meuG.includes(a.grupo));
    const corpo=g?`<div class="pl-l pl-gr"><span class="pl-r"><i class="pl-letra" style="background:${lcor(g.letra)}">${esc(g.letra)}</i></span><span class="pl-q">${esc(g.nome)}<small>${esc(groupMembers(g).join(', '))}</small></span></div>`:plLin('Grupo','<span class="pl-vazio">a designar</span>');
    return plCard(s.tipo==='semanal'?'#4F3A82':'#7A6AA6',tit,esc(LTIPO[s.tipo]),corpo,eu,s.data)}).join('')}
function plAv(ym,me){return avSlots(ym).map(s=>{const tit=plDia(s.data)+', '+br(s.data).slice(0,5);
    if(s.sem)return plCard('#8a8a8a',tit,'',`<p class="pl-sem">${esc(EVENTOS[s.ev])}: sem reunião</p>`,false,s.data);
    const d=avNorm(avd[s.id]||avBlank(s.data));const eu=avIds(d).includes(me);const L=a=>a.filter(Boolean).length?a.map(id=>plNome(id,me)).join('<br>'):plNome('',me);
    return plCard(s.kind==='meio'?'#4F3A82':'#2E8C8E',tit,s.kind==='meio'?'Meio de semana':'Fim de semana',
      plLin('Áudio e vídeo',plNome(d.av,me))+plLin('Palco',plNome(d.palco,me))+plLin('Microfones',L(d.mic))+plLin('Indicador interno',plNome(d.ind[0],me))+plLin('Indicadores externos',L([d.ind[1],d.ind[2]])),eu,s.data)}).join('')}
function plCampo(mon,me){const c=cmp[mon];if(!c)return'';const gs=campoGroups(c);const eu=(c.saidas||[]).some(r=>r.dir===me);
  const h=gs.map(g=>`<div class="pl-g" style="--g:${g.rows.some(isIso)?'#B42318':'#4F3A82'}"><h4>${DIAS_C[g.dia]}</h4>${g.rows.map(r=>plLin(esc(r.hora||''),plNome(r.dir,me),esc(r.mod+(r.terr?' · '+r.terr:'')))).join('')}</div>`).join('');
  return plCard('#4F3A82',esc(campoLabel(mon)),'Saídas de campo',h+(c.nota?`<p class="pl-nota">${esc(c.nota)}</p>`:''),eu,shiftDays(mon,6))}
function plLista(K,ym,sel){const me=myPubId();let h='';
  if(K==='meio')h=sel.map(w=>plMeio(w,me)).join('');else if(K==='fds')h=sel.map(f=>plFds(f,me)).join('');
  else if(K==='limp')h=plLimp(ym,me);else if(K==='av')h=plAv(ym,me);else h=sel.map(s=>plCampo(s.mon,me)).join('');
  return`<div class="pl">${h}</div>`}
/* ao abrir a lista, vai direto para a semana atual: o primeiro cartão desta semana em diante ganha a etiqueta "Esta semana" */
function plRolar(K,ym){const st=$('#pnStage');if(!st)return;const hoje=iso(new Date());const seg=shiftDays(hoje,-((new Date().getDay()+6)%7)),dom=shiftDays(seg,6);
  const cs=[...st.querySelectorAll('[data-pl]')];const alvo=cs.find(c=>c.dataset.pl>=seg);if(!alvo)return;
  /* destaca todos os cartões da semana atual (ex.: limpeza de terça, quarta e sábado) */
  cs.filter(c=>c.dataset.pl>=seg&&c.dataset.pl<=dom).forEach(c=>{c.classList.add('pl-agora');const h=c.querySelector('header');if(h&&!h.querySelector('.pl-ag'))h.insertAdjacentHTML('afterbegin','<i class="pl-ag">Esta semana</i>')})
  const chave=K+'|'+ym;if(ui.plRolado===chave||!alvo.offsetParent)return;ui.plRolado=chave;
  if(alvo!==cs[0])requestAnimationFrame(()=>{const y=alvo.getBoundingClientRect().top+scrollY-12;window.scrollTo({top:Math.max(0,y),behavior:'smooth'})})}
try{localStorage.removeItem('vmc-pnmodo')}catch(e){}
