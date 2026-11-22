/* ================= Publicar as semanas do meio de semana ================= */
/* O que os irmãos veem (painel, programação, avisos no celular) é a VERSÃO PUBLICADA de cada semana, guardada em "pubv".
   Mudanças feitas depois (sorteio, trocas) ficam só para quem edita até alguém tocar em "Publicar".
   - semana nova (criada ou importada): começa como rascunho e ninguém vê;
   - semana antiga, de antes desta função: conta como publicada; na primeira mudança, a versão anterior fica guardada como a publicada. */
const PUB_FORA=k=>k==='pubv'||k==='rascunho'||k==='enviados'||k[0]==='_';
function canonW(o){const f=v=>Array.isArray(v)?v.map(f):v&&typeof v==='object'?Object.keys(v).sort().reduce((r,k)=>{r[k]=f(v[k]);return r},{}):v;
  const c={};Object.keys(o||{}).filter(k=>!PUB_FORA(k)).forEach(k=>c[k]=o[k]);return JSON.stringify(f(c))}
function copiaPub(w){const c=JSON.parse(canonW(norm(Object.assign({},w))));delete c.data;return c}
let weeksBase={};   /* como cada semana está gravada no banco (para guardar a versão anterior na primeira mudança) */
/* versão que os irmãos veem; null = ainda não publicada */
function wPub(w){if(!w)return null;if(w.pubv)return norm(Object.assign({},w.pubv,{data:w.data}));return w.rascunho?null:w}
function weeksPub(){return sortedWeeks().map(wPub).filter(Boolean)}
/* estado: 'rascunho' | 'pendente' (mudou depois de publicar) | 'publicada' */
function pubEstado(w){if(!w)return'';if(w.rascunho&&!w.pubv)return'rascunho';if(!w.pubv)return'publicada';
  const a=canonW(w),b=canonW(norm(Object.assign({},w.pubv,{data:w.data})));return a===b?'publicada':'pendente'}
/* chamado em saveWeek: marca a semana como rascunho ou guarda a versão publicada antes da primeira mudança */
function pubAntesDeSalvar(w){if(w.pubv||w.rascunho)return;const b=weeksBase[w.data];
  if(b){w.pubv=copiaPub(JSON.parse(b))}else w.rascunho=true}
function pubPublicar(w){w.pubv=copiaPub(w);delete w.rascunho;weeks[w.data]=w;queueSave('semanas',w.data,w);if(typeof syncAgenda==='function')syncAgenda()}
function pubBarra(w){const st=pubEstado(w);if(!st||SEM_REUNIAO(evTipo(w.data)))return'';
  if(st==='publicada')return`<div class="pubbar ok"><span><b>Publicada</b> · os irmãos já veem esta semana no painel.</span><button class="btn small ghost" data-a="pubvoltar">Voltar para rascunho</button></div>`;
  if(st==='rascunho')return`<div class="pubbar"><span><b>Rascunho</b> · os irmãos ainda não veem esta semana. Quando terminar, publique.</span><button class="btn small primary" data-a="pubok">Publicar para todos</button></div>`;
  return`<div class="pubbar"><span><b>Alterações não publicadas</b> · os irmãos ainda veem a versão anterior.</span><span class="pubacts"><button class="btn small ghost" data-a="pubdesc">Descartar alterações</button><button class="btn small primary" data-a="pubok">Publicar alterações</button></span></div>`}
function pubTag(w){const st=pubEstado(w);return st==='rascunho'?'<span class="ptag">Rascunho</span>':st==='pendente'?'<span class="ptag">Não publicada</span>':''}
window.SEMACTS=Object.assign(window.SEMACTS||{},{
  pubok:()=>{const w=weeks[ui.week];if(!w)return;pubPublicar(w);rSemanas();toast('Semana de '+br(w.data)+' publicada para todos')},
  pubdesc:()=>{const w=weeks[ui.week];if(!w||!w.pubv)return;const p=w.pubv,d=w.data;Object.keys(w).forEach(k=>{if(k!=='pubv'&&k!=='enviados'&&k[0]!=='_')delete w[k]});
    Object.assign(w,norm(Object.assign({},JSON.parse(JSON.stringify(p)),{data:d})),{pubv:p});weeks[d]=w;queueSave('semanas',d,w);buildHist();rSemanas();toast('Voltou para a versão publicada')},
  pubvoltar:()=>{const w=weeks[ui.week];if(!w)return;delete w.pubv;w.rascunho=true;weeks[w.data]=w;queueSave('semanas',w.data,w);if(typeof syncAgenda==='function')syncAgenda();rSemanas();toast('Semana de '+br(w.data)+' escondida dos irmãos')},
  pubmes:()=>{const ws=sortedWeeks().filter(w=>w.data.startsWith(ui.month)&&['rascunho','pendente'].includes(pubEstado(w))&&!SEM_REUNIAO(evTipo(w.data)));
    ws.forEach(pubPublicar);rSemanas();toast(ws.length?ws.length+' semana'+(ws.length>1?'s publicadas':' publicada')+' em '+monthLabel(ui.month):'Nada para publicar neste mês')}
});
