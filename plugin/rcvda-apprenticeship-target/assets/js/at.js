/* RCVDA Public Sector Apprenticeship Target dashboard, front end. Hand-built inline SVG, no external
 * libraries. Loads the payload (jsDelivr live, bundled fallback), renders KPI tiles, a cumulative chart
 * against the 2.3% target, a year-by-year table and notes. Five-colour Analysis Function palette. */
(function(){
"use strict";
var NS="http://www.w3.org/2000/svg";
var C={res:"#5A6BA8",tees:"#2A3B72",ident:"#f29f05",blue:"#12436d",afpink:"#801650",green:"#2e8b57",amber:"#f0a500",red:"#d64541",none:"#8492a8",eng:"#8492a8",target:"#3d3d3d",ink:"#0e1f40",muted:"#5a6b86",line:"#d9e0ea"};
/* Dark-mode variants from DESIGN.md: AF dark pink #CC5E8F, AF dark grey #BFBFBF,
   Tees Valley navy dark #7D8CC0, England benchmark dark #C8CED6. UI text/line/panel
   come from the theme CSS tokens so they track the page, like the family dashboards. */
var CD={afpink:"#CC5E8F",target:"#BFBFBF",tees:"#7D8CC0",eng:"#C8CED6",none:"#C8CED6"};
function dark(){var t=document.documentElement.getAttribute("data-theme");if(t)return t==="dark";return !!(window.matchMedia&&matchMedia("(prefers-color-scheme:dark)").matches);}
function applyTheme(host){
  var cs=getComputedStyle(host),d=dark();
  function g(n,f){return (cs.getPropertyValue(n)||"").trim()||f;}
  C.ink=g("--n-ink","#0e1f40"); C.muted=g("--n-muted","#5a6b86"); C.line=g("--n-line","#d9e0ea");
  C.afpink=d?CD.afpink:"#801650"; C.target=d?CD.target:"#3d3d3d";
  C.tees=d?CD.tees:"#2A3B72"; C.eng=d?CD.eng:"#8492a8"; C.none=d?CD.none:"#8492a8";
  C.halo=d?g("--n-panel","#111b2b"):"#ffffff";
}

function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function yearOk(r){return !!r&&r.dfe_status!=="Not included"&&r.starts!=null&&r.headcount_prior!=null;}
function annualTotals(D){return D.meta.years.map(function(y){var s=0,p=0,n=0;D.organisations.forEach(function(o){var r=o.by_year[y];if(yearOk(r)){s+=r.starts;p+=r.headcount_prior;n++;}});return{y:y,s:s,p:p,n:n};});}
function cumTotals(D){var s=0,p=0,n=0;D.organisations.forEach(function(o){if(o.cumulative_starts!=null){s+=o.cumulative_starts;p+=o.cumulative_headcount;n++;}});return{s:s,p:p,n:n};}
function num(n){return Number(n).toLocaleString("en-GB");}
function fmt(v){return v==null?"":Number(v).toFixed(1)+"%";}
function el(tag,at){var e=document.createElementNS(NS,tag);if(at)for(var k in at)e.setAttribute(k,at[k]);return e;}
function shortLabel(n){return String(n).replace(" NHS Foundation Trust"," NHS FT").replace(" Borough Council"," BC").replace(" Council","");}
function hasCum(o){return o.cumulative_2017_21!=null;}
function pooled(D,o){var s=0,p=0,n=0;D.meta.years.slice(0,4).forEach(function(y){var r=o.by_year[y];if(!r||r.dfe_status==="Not included"||r.starts==null||r.headcount_prior==null)return;s+=r.starts;p+=r.headcount_prior;n++;});return n?{s:s,p:p,n:n}:null;}
function tipFor(D,o){var q=pooled(D,o);return o.name+": "+fmt(o.cumulative_2017_21)+(q?" ("+num(q.s)+" starts on a headcount of "+num(q.p)+", "+q.n+" years)":"");}
function rag(v,target,eng){if(v==null)return "none";if(v>=target)return "green";if(eng!=null&&v>=eng)return "amber";return "red";}
function hasAny(o){return Object.keys(o.by_year).some(function(y){return o.by_year[y].pct!=null;});}

function kpi(k,v,n){return '<div class="kpi"><div class="k">'+esc(k)+'</div><div class="v">'+v+'</div><div class="n">'+esc(n)+'</div></div>';}

/* Horizontal bar chart of cumulative 2017–21 rates with the 2.3% target line. */
function cumChart(D){
  var target=D.meta.target_pct, rows=D.organisations.filter(function(o){return hasCum(o)&&o.sector!=="Academy trust";}).map(function(o){return{label:o.name,v:o.cumulative_2017_21,kind:"org",tip:tipFor(D,o)};});
  var atr=D.organisations.filter(function(o){return hasCum(o)&&o.sector==="Academy trust";});
  if(atr.length){var ats=0,ath=0;atr.forEach(function(o){ats+=o.cumulative_starts;ath+=o.cumulative_headcount;});var atp=Math.round(ats/ath*1000)/10;rows.push({label:"Academy trusts (combined)",v:atp,kind:"org",tip:"Academy trusts combined: "+atp.toFixed(1)+"% ("+num(ats)+" starts on "+num(ath)+" headcount across "+atr.length+" trusts in the DfE file). Individual trusts are in the table below."});}
  rows.push({label:"England, all public bodies in scope",v:D.meta.england_cumulative_2017_21,kind:"eng",tip:"England, all public bodies in scope: "+fmt(D.meta.england_cumulative_2017_21)+" (benchmark)"});
  var W=640, LBL=250, PR=56, ROW=28, TOP=10, BOT=34, H=TOP+rows.length*ROW+BOT;
  var max=Math.max(target,Math.max.apply(null,rows.map(function(r){return r.v||0;})))*1.15;
  var plotW=W-LBL-PR, x=function(v){return LBL+(v/max)*plotW;};
  var svg=el("svg",{viewBox:"0 0 "+W+" "+H,class:"chart",role:"img","aria-label":"Cumulative rate 2017 to 2021 for each body against the 2.3 percent target"});
  rows.forEach(function(r,i){
    var y=TOP+i*ROW, col=r.kind==="eng"?C.eng:C[rag(r.v,target,D.meta.england_cumulative_2017_21)];
    var t=el("text",{x:LBL-8,y:y+ROW*0.62,"text-anchor":"end","font-size":"12",fill:C.ink});t.textContent=shortLabel(r.label);svg.appendChild(t);
    var bar=el("rect",{x:LBL,y:y+6,width:Math.max(1,x(r.v)-LBL),height:ROW-12,fill:col,rx:"2"});var tt=el("title");tt.textContent=r.tip;bar.appendChild(tt);svg.appendChild(bar);
    var v=el("text",{x:x(r.v)+6,y:y+ROW*0.62,"font-size":"12","font-weight":"700",fill:C.ink,"paint-order":"stroke","stroke":C.halo,"stroke-width":"4"});v.textContent=fmt(r.v);svg.appendChild(v);
  });
  var tx=x(target), ty1=TOP-4, ty2=TOP+rows.length*ROW;
  svg.appendChild(el("line",{x1:tx,x2:tx,y1:ty1,y2:ty2,stroke:C.target,"stroke-width":"1.5","stroke-dasharray":"5 4"}));
  var tl=el("text",{x:tx,y:ty2+14,"text-anchor":"middle","font-size":"11",fill:C.ink});tl.textContent="Target 2.3%";svg.appendChild(tl);
  var ax=el("line",{x1:LBL,x2:LBL,y1:TOP-4,y2:ty2,stroke:C.line});svg.appendChild(ax);
  return svg;
}

function table(D){
  var years=D.meta.years, tp=D.meta.target_pct;
  var h='<table><caption>New apprentice starts as % of prior-year headcount, with starts of headcount beneath</caption><thead><tr><th scope="col">Organisation</th>'+years.map(function(y){return '<th scope="col" class="num">'+esc(y)+'</th>';}).join('')+'<th scope="col" class="num">2017–21 cumulative</th></tr></thead><tbody>';
  var NC=years.length+2;
  function row(o){
    h+='<tr><th scope="row">'+(o.sector==="Academy trust"?fpDot(D,o.name):'')+esc(o.name)+'</th>';
    years.forEach(function(y){
      var r=o.by_year[y];
      if(r&&r.dfe_status==="Not included"){h+='<td class="num none" title="DfE excluded this return \u2014 not counted">excluded</td>';return;}
      if(!r||r.pct==null){h+='<td class="num none" title="No DfE return">\u2014</td>';return;}
      var sub=(r.starts!=null&&r.headcount_prior!=null)?'<span class="of">'+num(r.starts)+' of '+num(r.headcount_prior)+'</span>':'';
      var eg=D.meta.england_pct_by_year[y];
      var t=' title="'+esc(num(r.starts)+' starts on a prior-year headcount of '+num(r.headcount_prior))+'"';
      h+='<td class="num rag-'+rag(r.pct,tp,eg&&eg.pct)+'"'+(sub?t:'')+'>'+fmt(r.pct)+sub+'</td>';
    });
    var c=o.cumulative_2017_21;
    var csub=o.cumulative_starts!=null?'<span class="of">'+num(o.cumulative_starts)+' of '+num(o.cumulative_headcount)+'</span>':'';
    h+='<td class="num rag-'+rag(c,tp,D.meta.england_cumulative_2017_21)+'">'+(c==null?'\u2014':fmt(c)+csub)+'</td></tr>';
  }
  var GRP=[{l:"Local authorities",t:"Local authorities",s:["Local authority"]},{l:"Combined authority",t:"Combined authority",s:["Combined authority"]},{l:"Health",t:"Health",s:["NHS","NHS (clinical commissioning group)"]},{l:"University",t:"University",s:["University"]},{l:"Emergency services",t:"Emergency services",s:["Fire and rescue","Police"]},{l:"Academy trusts (schools)",t:"Academy trusts",s:["Academy trust"]}];
  function subtotal(label,m){
    var sy=years.map(function(y){var s=0,p=0,n=0;m.forEach(function(o){var r=o.by_year[y];if(r&&r.dfe_status!=="Not included"&&r.starts!=null&&r.headcount_prior!=null){s+=r.starts;p+=r.headcount_prior;n++;}});return{s:s,p:p,n:n};});
    var cs=0,cp=0,cn=0;m.forEach(function(o){if(o.cumulative_starts!=null){cs+=o.cumulative_starts;cp+=o.cumulative_headcount;cn++;}});
    h+='<tr class="bench sectot"><th scope="row">'+esc(label)+', total</th>'+sy.map(function(a){return '<td class="num">'+(a.n?fmt(a.s/a.p*100)+'<span class="of">'+num(a.s)+' of '+num(a.p)+' ('+a.n+')</span>':'\u2014')+'</td>';}).join('')+'<td class="num">'+(cn?fmt(cs/cp*100)+'<span class="of">'+num(cs)+' of '+num(cp)+' ('+cn+')</span>':'\u2014')+'</td></tr>';
  }
  var seen={};
  GRP.forEach(function(g){
    var m=D.organisations.filter(function(o){return g.s.indexOf(o.sector)>=0;});
    if(!m.length)return;
    h+='<tr class="grp"><th colspan="'+NC+'" scope="colgroup">'+esc(g.l)+'</th></tr>';
    m.forEach(function(o){seen[o.id]=1;row(o);});
    subtotal(g.t,m);
  });
  var rest=D.organisations.filter(function(o){return !seen[o.id];});
  if(rest.length){h+='<tr class="grp"><th colspan="'+NC+'" scope="colgroup">Other public bodies</th></tr>';rest.forEach(function(o){row(o);});subtotal("Other public bodies",rest);}
  var e=D.meta.england_included, ec=D.meta.england_included_cumulative;
  h+='<tr class="bench"><th scope="row">England, all public bodies in scope</th>'+years.map(function(y){var v=D.meta.england_pct_by_year[y], w=e[y];return '<td class="num">'+(v&&v.pct!=null?fmt(v.pct):'–')+(w?'<span class="of">'+num(w.starts)+' of '+num(w.headcount)+'</span>':'')+'</td>';}).join('')+'<td class="num">'+fmt(D.meta.england_cumulative_2017_21)+'<span class="of">'+num(ec.starts)+' of '+num(ec.headcount)+'</span></td></tr>';
  var t=annualTotals(D), ct=cumTotals(D);
  h+='<tr class="bench"><th scope="row">Identified bodies, total</th>'+t.map(function(a){return '<td class="num">'+(a.n?fmt(a.s/a.p*100)+'<span class="of">'+num(a.s)+' of '+num(a.p)+' ('+a.n+' bodies)</span>':'–')+'</td>';}).join('')+'<td class="num">'+(ct.n?fmt(ct.s/ct.p*100):'–')+'<span class="of">'+num(ct.s)+' of '+num(ct.p)+' ('+ct.n+' bodies)</span></td></tr>';
  return h+'</tbody></table>';
}
function requests(D){
  if(!D.requests||!D.requests.length) return '';
  return '<div class="panel"><h3>Requests for further data</h3><p class="sub">Requests made to publish or confirm figures not yet shown above.</p><ul class="notes">'+D.requests.map(function(r){return '<li><strong>'+esc(r.body)+'</strong>: '+esc(r.subject)+'. '+esc(r.status)+(r.expected?' Expected: '+esc(r.expected)+'.':'')+'</li>';}).join('')+'</ul></div>';
}

function startsChart(D){
  var years=D.meta.years, t=annualTotals(D), tv=D.meta.tees_valley_starts_by_year, rs=D.meta.tees_valley_residence_starts_by_year;
  var W=640,H=280,L=48,T=22,B=36;
  var ident=t.map(function(a){return a.n?a.s:null;});
  var tees=years.map(function(y){return tv[y]!=null?tv[y]:null;});
  var resi=years.map(function(y){return rs[y]!=null?rs[y]:null;});
  var max=Math.max.apply(null,ident.concat(tees).concat(resi).filter(function(v){return v!=null;}))*1.15;
  var ph=H-T-B, pw=W-L-8, gw=pw/years.length, bw=gw*0.24, gap=gw*0.02;
  var Y=function(v){return T+(1-v/max)*ph;};
  var svg=el("svg",{viewBox:"0 0 "+W+" "+H,class:"chart",role:"img","aria-label":"Tees Valley apprenticeship starts by year, by delivery and by residence, with starts by identified public bodies"});
  svg.appendChild(el("line",{x1:L,x2:L,y1:T,y2:T+ph,stroke:C.line}));
  svg.appendChild(el("line",{x1:L,x2:L+pw,y1:T+ph,y2:T+ph,stroke:C.line}));
  function bar(x,v,col,tip){
    if(v==null){var sh=10,ry=T+ph-sh;var hb=el("rect",{x:x,y:ry,width:bw,height:sh,fill:"none",stroke:C.line,"stroke-width":"1","stroke-dasharray":"2 2",rx:"2"});var ht=el("title");ht.textContent=tip;hb.appendChild(ht);svg.appendChild(hb);var n=el("text",{x:x+bw/2,y:ry-4,"text-anchor":"middle","font-size":"10",fill:C.muted});n.textContent="\u2014";svg.appendChild(n);return;}
    var h=ph*(v/max);
    var r=el("rect",{x:x,y:T+ph-h,width:bw,height:h,fill:col,rx:"2"});var tt=el("title");tt.textContent=tip;r.appendChild(tt);svg.appendChild(r);
    var l=el("text",{x:x+bw/2,y:T+ph-h-5,"text-anchor":"middle","font-size":"10","font-weight":"700",fill:C.ink});l.textContent=num(v);svg.appendChild(l);
  }
  years.forEach(function(y,i){
    var gx=L+i*gw+gw*0.06;
    bar(gx,tees[i],C.tees,y+": Tees Valley by delivery, all employers, "+(tees[i]!=null?num(tees[i])+" starts":"no figures"));
    bar(gx+bw+gap,resi[i],C.res,y+": Tees Valley by residence, "+(resi[i]!=null?num(resi[i])+" starts":"no figures"));
    bar(gx+2*(bw+gap),ident[i],C.ident,y+": identified public bodies, included returns, "+(ident[i]!=null?num(ident[i])+" starts":"no figures"));
    var tx=el("text",{x:gx+1.5*bw+gap,y:T+ph+18,"text-anchor":"middle","font-size":"11",fill:C.ink});tx.textContent=y;svg.appendChild(tx);
  });
  return svg;
}

function rateChart(D){
  var years=D.meta.years, t=annualTotals(D), e=D.meta.england_included;
  var W=640,H=280,L=48,R=150,T=16,B=36;
  var bal=D.organisations.filter(function(o){return years.every(function(y){return yearOk(o.by_year[y]);});});
  var bs=years.map(function(y){var s=0,p=0;bal.forEach(function(o){var r=o.by_year[y];s+=r.starts;p+=r.headcount_prior;});return{s:s,p:p};});
  var id=bs.map(function(a){return a.p?a.s/a.p*100:null;});
  var en=years.map(function(y){var v=e[y];return v?v.starts/v.headcount*100:null;});
  var idTips=bs.map(function(a){return num(a.s)+' starts on '+num(a.p)+' headcount, '+bal.length+' bodies';});
  var enTips=years.map(function(y){var v=e[y];return v?num(v.starts)+' starts on '+num(v.headcount)+' headcount':'';});
  var tgt=D.meta.target_pct;
  var max=Math.max.apply(null,id.concat(en).filter(function(v){return v!=null;}).concat([tgt]))*1.15;
  var pw=W-L-R, ph=H-T-B;
  var X=function(i){return L+(years.length===1?pw/2:i*pw/(years.length-1));};
  var Y=function(v){return T+(1-v/max)*ph;};
  var svg=el("svg",{viewBox:"0 0 "+W+" "+H,class:"chart",role:"img","aria-label":"Rate by year for identified bodies and England against the 2.3 percent target"});
  svg.appendChild(el("line",{x1:L,x2:L,y1:T,y2:T+ph,stroke:C.line}));
  svg.appendChild(el("line",{x1:L,x2:L+pw,y1:T+ph,y2:T+ph,stroke:C.line}));
  svg.appendChild(el("line",{x1:L,x2:L+pw,y1:Y(tgt),y2:Y(tgt),stroke:C.target,"stroke-width":"1.5","stroke-dasharray":"5 4"}));
  var tl=el("text",{x:L+4,y:Y(tgt)-5,"font-size":"11",fill:C.ink});tl.textContent="Target 2.3%";svg.appendChild(tl);
  function line(vals,col,label,tips){
    var pts=[];
    vals.forEach(function(v,i){if(v!=null)pts.push(X(i).toFixed(1)+","+Y(v).toFixed(1));});
    if(pts.length>1)svg.appendChild(el("polyline",{points:pts.join(" "),fill:"none",stroke:col,"stroke-width":"2.5"}));
    vals.forEach(function(v,i){
      if(v==null)return;
      var c=el("circle",{cx:X(i),cy:Y(v),r:"4",fill:col});var tt=el("title");tt.textContent=label+" "+years[i]+": "+v.toFixed(2)+"% ("+tips[i]+")";c.appendChild(tt);svg.appendChild(c);
    });
    var last=null;vals.forEach(function(v,i){if(v!=null)last=i;});
    if(last!=null){var lt=el("text",{x:X(last)+8,y:Y(vals[last])+4,"font-size":"12","font-weight":"700",fill:C.ink});lt.textContent=label+" "+fmt(vals[last]);svg.appendChild(lt);}
  }
  line(en,C.eng,"England",enTips);
  line(id,C.afpink,"Nine bodies",idTips);
  years.forEach(function(y,i){var tx=el("text",{x:X(i),y:T+ph+18,"text-anchor":"middle","font-size":"11",fill:C.ink});tx.textContent=y;svg.appendChild(tx);});
  return svg;
}

function notes(D){
  var items=D.notes.slice();
  D.organisations.forEach(function(o){o.notes.forEach(function(n){items.push(o.name+': '+n);});});
  return '<ul class="notes">'+items.map(function(n){return '<li>'+esc(n)+'</li>';}).join('')+'</ul>';
}

var TRUST_LABEL={"Tees Valley only":"Tees Valley only","Tees Valley now; past schools outside Tees Valley":"Tees Valley now; past schools outside","Wider footprint (open outside Tees Valley)":"Also runs schools outside Tees Valley","Not confirmed (no membership record by company number)":"Not yet confirmed"};
function trustSummary(D){var c={};D.school_trusts.forEach(function(t){var k=TRUST_LABEL[t.classification]||t.classification;c[k]=(c[k]||0)+1;});return Object.keys(c).map(function(k){return k+': '+c[k];}).join('; ')+'.';}
function trustsTable(D){
  var h='<table><caption>Academy trusts with open schools in the five Tees Valley councils</caption><thead><tr><th scope="col">Trust</th><th scope="col">Footprint</th><th scope="col" class="num">Tees open schools</th><th scope="col" class="num">Open outside Tees Valley</th><th scope="col">In DfE 2021/22 file</th></tr></thead><tbody>';
  D.school_trusts.forEach(function(t){
    h+='<tr><th scope="row">'+esc(t.name)+'</th><td>'+esc(TRUST_LABEL[t.classification]||t.classification)+'</td><td class="num">'+t.tees_open_schools+'</td><td class="num">'+t.open_outside_tees+'</td><td>'+(t.dfe_status==='In DfE 2021/22 file'?'Yes':'No')+'</td></tr>';
  });
  return h+'</tbody></table>';
}

function fpClass(D,name){for(var i=0;i<D.school_trusts.length;i++){if(D.school_trusts[i].name===name){var o=D.school_trusts[i].open_outside_tees||0,t=D.school_trusts[i].tees_open_schools||0;return o===0?"green":(o>t?"red":"amber");}}return null;}
var FPLAB={green:"Entirely in Tees Valley",amber:"Predominantly Tees Valley (some schools outside)",red:"Majority of schools outside Tees Valley"};
function fpDot(D,name){var c=fpClass(D,name);return c?'<span class="fp fp-'+c+'" title="'+FPLAB[c]+'"></span>':'';}
function coverageNote(D){
  var out=D.school_trusts.filter(function(t){return t.dfe_status!=="In DfE 2021/22 file";});
  var inc=D.school_trusts.length-out.length;
  out.sort(function(a,b){return a.name<b.name?-1:1;});
  var names=out.map(function(t){return fpDot(D,t.name)+esc(t.name);}).join(", ");
  var legend='<p class="legend"><span><i class="fp fp-green"></i>entirely in Tees Valley</span><span><i class="fp fp-amber"></i>predominantly here</span><span><i class="fp fp-red"></i>majority of schools outside</span></p>';
  return '<p class="sub">'+inc+' academy trusts with open Tees Valley schools are in the DfE 2021/22 public sector file and counted in the figures above. '+out.length+' more are not in that file, so DfE holds no apprenticeship figure for them (most fall below the 250-staff threshold or are not separately returned): '+names+'.</p>'+legend;
}
function render(host,D){
  applyTheme(host);
  var title=host.getAttribute("data-title")||"";
  var withData=D.organisations.filter(hasAny).length;
  var cum=D.organisations.filter(hasCum);
  var met=cum.filter(function(o){return o.cumulative_2017_21>=D.meta.target_pct;}).length;
  var ct=cumTotals(D);
  var out='';
  if(title) out+='<h1>'+esc(title)+'</h1>';
  out+='<p class="lede">New apprenticeship starts as a share of headcount, 2017/18 to 2021/22. The target was 2.3% of staff as new apprentice starts. Data: DfE.</p>';
  out+='<div class="status" data-status>Loading data…</div>';
  out+='<div class="kpis">'+kpi("Bodies with DfE figures",withData+' of '+D.organisations.length,"public bodies in the DfE data")+kpi("At or above 2.3%, 2017–21",met+' of '+cum.length,"bodies with a cumulative rate")+kpi("England, 2017–21",fmt(D.meta.england_cumulative_2017_21),"all public bodies in scope")+kpi("New starts, 2017–21",num(ct.s),ct.n+" identified bodies with DfE period figures (not a Tees total)")+'</div>';
  out+='<div class="panel"><h3>Cumulative rate, 2017–21</h3><p class="sub">DfE’s rate for the target period, 1 April 2017 to 31 March 2021, against the 2.3% target.</p><div class="chart-host">'+'</div><div class="legend"><span><i class="sw" style="background:'+C.green+'"></i>green: at or above 2.3%</span><span><i class="sw" style="background:'+C.amber+'"></i>amber: below 2.3%, at or above England</span><span><i class="sw" style="background:'+C.red+'"></i>red: below England</span><span><i class="sw" style="background:'+C.eng+'"></i>England</span></div><p class="src">Source: <a href="'+esc(D.meta.source_url)+'" target="_blank" rel="noopener">DfE, Apprenticeships and traineeships 2021/22</a>.</p></div>';
  out+='<div class="panel"><h3>Year by year</h3><p class="sub">'+esc(D.meta.method)+' Cells are coloured green, amber or red by the same rule as the chart, using the England rate for the same year (or for 2017–21 in the cumulative column).</p>'+'<div class="key"><span class="kl">Cell colour</span><span><i class="sw" style="background:'+C.green+'"></i>at or above 2.3%</span><span><i class="sw" style="background:'+C.amber+'"></i>below 2.3%, at or above England</span><span><i class="sw" style="background:'+C.red+'"></i>below England</span></div>'+'<div class="key"><span class="kl">Academy trust footprint</span><span><i class="fp fp-green"></i>entirely in Tees Valley</span><span><i class="fp fp-amber"></i>predominantly here</span><span><i class="fp fp-red"></i>majority of schools outside</span></div>'+'<div class="tablewrap">'+table(D)+'</div><p class="src">Source: DfE underlying data. Percentages are DfE’s own, checked against the underlying rows.</p></div>';
  out+='<div class="panel"><h3>Rate by year: nine bodies and England</h3><p class="sub">New starts as a share of employee headcount, each year. The nine are the identified public bodies with a DfE return in every year, so the line compares the same bodies across years. Hover over a point for the figures behind it.</p><div class="rate-host"></div><div class="legend"><span><i class="sw" style="background:'+C.afpink+'"></i>nine bodies with returns in every year</span><span><i class="sw" style="background:'+C.eng+'"></i>England, all public bodies in scope</span><span>dashed line: 2.3% target</span></div><p class="src">Source: DfE underlying data.</p></div>';
  out+='<div class="panel"><h3>Tees Valley starts and the identified public bodies</h3><p class="sub">Apprenticeship starts in each year, by where training is delivered (navy), by where the apprentice lives (light navy), and by the identified public bodies as employers (yellow). Residence total for 2017/18 to 2020/21: '+num(D.meta.tees_valley_residence_period_total)+'. The bases differ, and the yellow bars are a floor for the public-sector share, not a proportion of the others.</p><div class="starts-host"></div><div class="legend"><span><i class="sw" style="background:'+C.tees+'"></i>Tees Valley, by delivery</span><span><i class="sw" style="background:'+C.res+'"></i>Tees Valley, by residence</span><span><i class="sw" style="background:'+C.ident+'"></i>identified public bodies</span></div><p class="src">Sources: DfE apprenticeship starts underlying data 2021/22 (delivery and residence, 2018/19 to 2021/22); DfE FE data library, apprenticeship starts since May 2010 (residence, 2017/18); DfE public sector apprenticeship target underlying data 2021/22.</p></div>';
  if(D.school_trusts&&D.school_trusts.length){out+='<div class="panel"><h3>Academy trusts: counting and coverage</h3><p class="sub">'+esc(D.meta.academy_trusts_basis)+'</p>'+coverageNote(D)+'<p class="src">Sources: DfE public sector apprenticeships target underlying data 2021/22; DfE GIAS academy membership file (August 2026); Tees Valley school list (September 2026).</p></div>';}
  out+=requests(D);
  out+='<div class="panel"><h3>Notes on the figures</h3>'+notes(D)+'</div>';
  host.innerHTML=out;
  host.querySelector(".chart-host").appendChild(cumChart(D));
  host.querySelector(".rate-host").appendChild(rateChart(D));
  host.querySelector(".starts-host").appendChild(startsChart(D));
  var st=host.querySelector("[data-status]");
  st.textContent=host.getAttribute("data-live")==="1"?"Live data from the published repo.":"Showing the copy bundled with this plugin.";
  host._D=D;
  if(!host._themeObs){host._themeObs=new MutationObserver(function(){if(host._D)render(host,host._D);});host._themeObs.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});}
}

function load(host){
  var src=host.getAttribute("data-src"), fb=host.getAttribute("data-fallback");
  fetch(src,{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(D){host.setAttribute("data-live","1");render(host,D);}).catch(function(){
    if(!fb){host.innerHTML='<p class="err">The dashboard data could not be loaded.</p>';return;}
    fetch(fb,{cache:"no-store"}).then(function(r){return r.json();}).then(function(D){render(host,D);}).catch(function(){host.innerHTML='<p class="err">The dashboard data could not be loaded.</p>';});
  });
}
function init(){var hs=document.querySelectorAll(".rcvda-at");for(var i=0;i<hs.length;i++)load(hs[i]);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
