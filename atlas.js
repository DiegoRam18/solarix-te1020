'use strict';
const q = id => document.getElementById(id);
const fmt = (n, digits = 2) => new Intl.NumberFormat('es-MX', { maximumFractionDigits: digits }).format(n);
const years = ['2022', '2023', '2024'];
const totals = [141343,150462,154059];
const cfe = 'https://www.cfe.gob.mx/finanzas/reportes-financieros/Reportes%20Anuales%20Documentos/Informe%20Anual%202024.pdf';
const cfe23 = cfe.replace('2024.pdf','2023.pdf');
const cite = (page, year = 2024) => '<small><a href="'+(year===2024?cfe:cfe23)+'" target="_blank" rel="noopener">CFE · Informe anual '+year+', p. '+page+'</a></small>';
const technologies = [
 ['Ciclo combinado',[50392,58234,61490],'Dos ciclos. Una turbina de gas produce electricidad y su calor residual genera vapor para otra turbina.'],
 ['Diésel',[1157,2657,2851]],['Turbogás',[7332,8168,8379]],['Vapor convencional',[17657,29336,28135],'Usa vapor para mover una turbina en un ciclo Rankine. El vapor se condensa y el agua recircula.'],
 ['Turbojet',[38,124,209]],['Carboeléctrica',[15186,15307,14012]],['Geotérmica',[4543,4321,3692]],['Nuclear',[10850,12386,12307]],
 ['Hidroeléctrica',[34110,19568,22354]],['Eólica',[70,86,75]],['Solar fotovoltaica',[7,274,555]]
];
const chart = (rows,unit) => {
 const max = Math.max(0,...rows.map(([,v])=>Math.abs(v))) || 1;
 return rows.map(([label,value,tip])=>'<div class="row"><span'+(tip?' tabindex="0" title="'+tip+'"':'')+'>'+label+'</span><div class="bar" aria-hidden="true" style="width:'+100*(Math.abs(value)/max)+'%"></div><span>'+fmt(value)+' '+unit+'</span></div>').join('');
};
const card = (title,body) => '<article><h3>'+title+'</h3>'+body+'</article>';
const options = values => values.map(v=>'<option>'+v+'</option>').join('');
const panels = Array.from(document.querySelectorAll('main > section'));
const nav = document.querySelector('#moduleNav nav');
const topics = ['Recursos','Generación','Transmisión','Distribución'];
const moduleNames=[...topics,'¿Sabías que?'];
function openModule(index,focus=false){
 panels.forEach((panel,i)=>panel.hidden=i!==index);
 Array.from(nav.children).forEach((button,i)=>button.setAttribute('aria-current',String(i===index)));
 if(focus) panels[index].querySelector('h2').focus();
}
panels.forEach((panel,i)=>{
 const heading=panel.querySelector('h2');
 heading.tabIndex=-1;
 const button=document.createElement('button');
 button.textContent=moduleNames[i];
 button.setAttribute('aria-controls',panel.id);
 button.onclick=()=>{
  history.pushState(null,'','#'+panel.id);
  openModule(i,true);
 };
 nav.append(button);
 const sections=Array.from(panel.querySelectorAll(':scope > h3, :scope > article > h3'));
 const index=document.createElement('div');
 index.className='module-index';
 index.setAttribute('role','navigation');
 index.setAttribute('aria-label','En este módulo');
 sections.forEach((section,j)=>{
  section.id=panel.id+'-seccion-'+(j+1);
  section.tabIndex=-1;
  const link=document.createElement('a');
  link.href='#'+section.id;
  link.textContent=section.textContent;
  index.append(link);
 });
 if(sections.length) heading.after(index);
 const back=document.createElement('a');
 back.className='back-modules';
 back.href='#'+panel.id;
 back.textContent='Volver al inicio del módulo';
 back.onclick=event=>{
  event.preventDefault();
  history.pushState(null,'','#'+panel.id);
  heading.focus();
 };
 panel.append(back);
});
function syncModule(){
 const target=document.getElementById(location.hash.slice(1));
 const index=panels.findIndex(panel=>panel===target||panel.contains(target));
 openModule(index<0?0:index);
 if(target&&index>=0){
  const heading=target===panels[index]?target.querySelector('h2'):target;
  requestAnimationFrame(()=>heading.focus());
 }
}
window.addEventListener('hashchange',syncModule);
syncModule();
const sourceFor = i => i===0?cite('300',2023):cite('26');
const groups = ['Fósil','Nuclear','Renovable'];
const mix = [[91762,10850,38730],[113826,12386,24249],[115076,12307,26676]];
function updateMix(){
 const share=q('mixUnit').value==='share';
 const unit=share?'%':'GWh';
 const scale=share?100:120000;
 const values=mix.map((row,i)=>row.map(value=>share?100*value/totals[i]:value));
 q('mix').innerHTML=groups.map((group,j)=>{
  const bars=years.map((year,i)=>'<div class="row mix-row"><span>'+year+'</span><div class="mix-track" aria-hidden="true"><div class="bar" style="width:'+100*values[i][j]/scale+'%"></div></div><span>'+fmt(values[i][j])+' '+unit+'</span></div>').join('');
  const change=values[2][j]-values[0][j];
  return card(group,bars+'<small>Cambio 2022 a 2024: '+(change>0?'+':'')+fmt(change)+' '+(share?'puntos porcentuales':'GWh')+'</small>');
 }).join('');
 q('mixScale').textContent='Escala común de 0 a '+fmt(scale)+' '+unit+'.';
}
q('mixTotals').innerHTML='Generación bruta total de CFE: '+years.map((year,i)=>year+' · '+fmt(totals[i])+' GWh').join(' | ')+sourceFor(0)+sourceFor(1);
q('mixUnit').addEventListener('change',updateMix);
updateMix();
q('tech').innerHTML=options(['Todas',...technologies.map(t=>t[0])]);
function updateGen(){
 const i=years.indexOf(q('yr').value);
 const selected=technologies.filter(t=>q('tech').value==='Todas'||t[0]===q('tech').value);
 q('gen').innerHTML='<p><b>Total bruto de CFE · '+fmt(totals[i])+' GWh</b></p>'+chart(selected.map(([name,data,tip])=>[name,data[i],tip]),'GWh')+sourceFor(i);
}
q('yr').onchange=updateGen;
q('tech').onchange=updateGen;
updateGen();
q('genCharts').innerHTML=card('Generación bruta anual',chart(years.map((y,i)=>[y,totals[i]]),'GWh')+cite('300',2023)+cite('26'))
 +card('Ciclo combinado y vapor · 2024',chart([technologies[0],technologies[3]].map(([n,v])=>[n,v[2]]),'GWh')+cite('26'))
 +card('Variación del total bruto',chart([['2022 → 2023',100*(totals[1]/totals[0]-1)],['2023 → 2024',100*(totals[2]/totals[1]-1)]],'%')+cite('300',2023)+cite('26'));
const series = (title,values,unit,page) => card(title,chart(years.map((y,i)=>[y,values[i]]),unit)+cite(page));
q('transCharts').innerHTML=series('Longitud de líneas',[110449,110558,111138],'km','76')+series('Capacidad de transformación',[165541,164992,168981],'MVA','76');
q('distCharts').innerHTML=card('Redes de distribución · 2024',chart([['Media tensión',555336],['Baja tensión',345966]],'km')+cite('97'))
 +card('Pérdidas con alta tensión',chart([['2023',10.86],['2024',10.69]],'%')+cite('114–115'))
 +card('Usuarios · 2024','<p><b>49.1 millones</b></p>'+cite('95'));
const resources = [
 ['Gas natural','Fósil','Compresión del aire → combustión del gas natural con el aire comprimido → expansión de gases calientes en la turbina → giro del eje → generador produce electricidad','Ejemplo de ciclo simple. En un ciclo combinado, el calor de los gases de escape también produce vapor para accionar una segunda turbina. La combustión emite CO₂.'],
 ['Carbón','Fósil','Combustión del carbón → transferencia de calor al agua en la caldera → expansión del vapor en la turbina → giro del eje → generador produce electricidad','El vapor que sale de la turbina se condensa y el agua vuelve a la caldera. La combustión emite CO₂.'],
 ['Uranio','Nuclear','Fisión del uranio → calor transferido al agua → expansión del vapor en la turbina → giro del eje → generador produce electricidad','En un reactor de agua en ebullición, el vapor se forma en el reactor. En uno de agua a presión, el agua del circuito primario cede calor a un circuito secundario donde se forma el vapor. El uranio es finito y pertenece al grupo nuclear. CFE clasifica la electricidad nuclear como limpia en su informe de 2024.'],
 ['Radiación solar','Renovable','Absorción de luz en el semiconductor → separación y recolección de cargas → electricidad en corriente continua','Para inyectar electricidad a una red de corriente alterna, un inversor convierte la corriente continua del panel en corriente alterna. La producción varía con la irradiancia.'],
 ['Viento','Renovable','Energía cinética del aire → fuerzas aerodinámicas sobre las palas → giro del rotor → generador produce electricidad','El viento es renovable. La producción varía con su velocidad.'],
 ['Agua','Renovable','Energía hidráulica del agua → giro de la turbina hidráulica → generador produce electricidad','En una central con desnivel, la energía disponible depende del caudal y de la altura neta de caída. El ciclo del agua repone este recurso renovable. La producción depende del caudal y un embalse permite regular parte del despacho.'],
 ['Calor geotérmico','Renovable','Calor del fluido geotérmico → transferencia de calor a un fluido secundario → evaporación del fluido secundario → expansión en la turbina → generador produce electricidad','Ejemplo de ciclo binario. En una planta de vapor seco se usa directamente el vapor del yacimiento. En una planta de destello, parte del agua caliente se vaporiza al reducir la presión. La producción sostenible depende de la gestión del reservorio.'],
 ['Biomasa','Renovable','Combustión de biomasa sólida → transferencia de calor al agua → expansión del vapor en la turbina → generador produce electricidad','Otra ruta es la digestión anaerobia: residuos orgánicos → biogás → combustión en un motor → generador → electricidad. Su carácter renovable depende de la reposición de la biomasa y la combustión puede generar emisiones.']
];
const renewableStatus = group => group==='Renovable'?'Renovable':'No renovable';
function conversionSource(name){return name==='Calor geotérmico'?'<small><a href="https://www.energy.gov/hgeo/geothermal/geothermal-electricity-generation" target="_blank" rel="noopener">DOE · Tecnologías geotérmicas: vapor seco, destello y ciclo binario</a></small>':'<small><a href="https://www.eia.gov/energyexplained/electricity/how-electricity-is-generated.php" target="_blank" rel="noopener">EIA · Conversión de recursos y generación de electricidad</a></small>';}
function resourceCard(resource){
 const [name,group,path,note]=resource;
 const cfeCategory=group==='Fósil'?'Fuera de la tabla de generación bruta limpia':name==='Biomasa'?'Sin desglose en la tabla consultada':'Incluida entre las tecnologías limpias';
 return card(name,'<p><b>Origen:</b> '+group+'</p><p><b>Renovabilidad:</b> '+renewableStatus(group)+'</p><p><b>Generación en CFE 2024:</b> '+cfeCategory+'</p><p>'+name+' → '+path+'</p><p>'+note+'</p>'+cite('26–27')+conversionSource(name));
}
q('resourceOverview').innerHTML=[resources[0],resources[2],resources[4]].map(resourceCard).join('');
q('paths').innerHTML=resources.map(([name,,path,note])=>'<details><summary>'+name+' → electricidad</summary><ol>'+[name,...path.split(' → ')].map((step,i)=>'<li><b>'+(i===0?'Recurso: ':'')+'</b>'+step+'</li>').join('')+'</ol><p>'+note+'</p>'+conversionSource(name)+'</details>').join('');
for(const id of ['a','b']) q(id).innerHTML=options(resources.map(r=>r[0]));
q('b').selectedIndex=3;
function compare(){
 q('compare').innerHTML=['a','b'].map(id=>resourceCard(resources[q(id).selectedIndex])).join('');
}
q('a').onchange=compare;
q('b').onchange=compare;
compare();
const items=[
 ['Gas natural','Fósil','Sus hidrocarburos se formaron a partir de materia orgánica durante millones de años. Se libera energía al quemarlos.'],
 ['Carbón','Fósil','Se formó a partir de restos vegetales enterrados durante millones de años. La combustión libera su energía química.'],
 ['Uranio','Nuclear','La energía se libera al dividir núcleos de uranio mediante fisión. El mineral es finito.'],
 ['Radiación solar','Renovable','La radiación llega continuamente del Sol. Una celda fotovoltaica puede convertirla en electricidad.'],
 ['Viento','Renovable','Las diferencias de temperatura y presión en la atmósfera vuelven a generar viento. Su intensidad varía con el tiempo.'],
 ['Agua','Renovable','En una hidroeléctrica, el ciclo del agua repone el caudal que mueve la turbina. La producción puede bajar durante una sequía.'],
 ['Calor geotérmico','Renovable','Se aprovecha el calor natural del subsuelo. El aprovechamiento a largo plazo depende de cómo se gestione el reservorio.'],
 ['Biomasa','Renovable','La materia orgánica se puede reponer mediante crecimiento biológico. Esta clasificación supone que se renueva al ritmo de su aprovechamiento.'],
 ['Combustóleo','Fósil','Proviene de la refinación del petróleo, un recurso que se forma en escalas geológicas.'],
 ['Diésel','Fósil','La tarjeta se refiere al diésel derivado del petróleo. El biodiésel tiene un origen distinto.'],
 ['Ciclo combinado con gas natural','Fósil','La tarjeta especifica gas natural como combustible. El ciclo combinado describe el equipo y cómo aprovecha el calor.'],
 ['Carboeléctrica con carbón mineral','Fósil','La caldera quema carbón mineral para generar vapor. El origen del combustible determina la categoría.'],
 ['Vapor por fisión','Nuclear','El calor que produce el vapor viene de la fisión. Una turbina de vapor también puede funcionar con otras fuentes de calor.'],
 ['Panel fotovoltaico','Renovable','El panel es el equipo. Su recurso primario es la radiación solar, que se repone continuamente.'],
 ['Biogás de residuos orgánicos','Renovable','Los microorganismos transforman residuos orgánicos que se pueden reponer. Que el biogás contenga metano no lo convierte en gas fósil.']
];
const categoryClues={
 Fósil:'La categoría fósil se refiere a combustibles como el carbón, el petróleo y el gas natural de origen geológico.',
 Nuclear:'La categoría nuclear se aplica aquí cuando el calor proviene de la fisión.',
 Renovable:'La categoría renovable requiere un recurso que se reponga de forma natural a una escala útil para su aprovechamiento.'
};
function classificationFeedback(choice,group,reason){
 if(!choice) return '';
 if(choice===group) return 'Correcto. '+reason;
 return 'Elegiste «'+choice+'». La categoría correcta es «'+group+'». '+reason+' '+categoryClues[choice];
}
const answers=new Map();
q('quiz').innerHTML=items.map(([name],i)=>card(name,'<label>Categoría<select data-i="'+i+'"><option value="">Selecciona</option>'+options(groups)+'</select></label><output aria-live="polite"></output>')).join('');
q('quiz').addEventListener('change',event=>{
 const select=event.target;
 const [,group,note]=items[Number(select.dataset.i)];
 if(select.value) answers.set(select.dataset.i,select.value===group);
 else answers.delete(select.dataset.i);
 select.closest('article').querySelector('output').textContent=classificationFeedback(select.value,group,note);
 q('score').textContent=[...answers.values()].filter(Boolean).length+' aciertos · '+[...answers.values()].filter(x=>!x).length+' por revisar · '+items.length+' tarjetas';
});
q('score').textContent=items.length+' tarjetas';
const reflections=[
 ['¿En qué año dependió más CFE de tecnologías fósiles?','2023. La participación llegó a 75.65 %.'],
 ['¿Cómo pudo bajar la participación fósil en 2024 si subieron sus GWh?','La generación fósil pasó de 113,826 a 115,076 GWh, mientras que el total bruto de CFE pasó de 150,462 a 154,059 GWh. El total creció más rápido y por eso la participación fósil bajó de 75.65 % a 74.70 %.'],
 ['¿Por qué la participación limpia es mayor que la renovable?','El grupo limpio de esta comparación también incluye la generación nuclear.'],
 ['¿La recuperación hidroeléctrica en 2024 igualó a 2022?','No. Pasó a 22,354 GWh, frente a 34,110 GWh en 2022.'],
 ['¿Qué aportó más electricidad en 2024, solar o eólica?','La solar generó 555 GWh y la eólica 75 GWh.']
];
q('reflect').innerHTML=reflections.map(([question,answer])=>'<details><summary>'+question+'</summary><p>'+answer+'</p></details>').join('');
function simulate(id,calculate){
 const form=q(id);
 const update=()=>{
  const out=form.querySelector('output');
  const graph=form.querySelector('.simchart');
  if(!form.checkValidity()){out.textContent='Revisa los valores de entrada.';graph.innerHTML='';return;}
  const values=Object.fromEntries(Array.from(new FormData(form),([k,v])=>[k,Number(v)]));
  const result=calculate(values);
  out.textContent=result.label;
  graph.innerHTML=result.graph;
 };
 form.addEventListener('input',update);
 form.addEventListener('submit',event=>event.preventDefault());
 update();
}
// MW / kV gives kA; multiply by 1000 to display amperes.
const current=({p,v,pf})=>(p/v/pf)*(1000/Math.sqrt(3));
// Each phase contributes I²R watts; divide the three-phase total by 1000.
const losses=(i,r)=>{
 const scaledCurrent=i*(Math.sqrt(r)*Math.sqrt(3/1000));
 return scaledCurrent*scaledCurrent;
};
function transmissionCurve(title,unit,color,sample,readValue){
 const left=78,right=468,top=28,bottom=164;
 const max=readValue(sample[0]);
 const x=index=>left+(right-left)*index/(sample.length-1);
 const y=value=>max>0?bottom-(bottom-top)*(value/max):bottom;
 const points=sample.map((entry,index)=>x(index)+','+y(readValue(entry))).join(' ');
 const ticks=[0,8,16,24].map(index=>'<text x="'+x(index)+'" y="185" text-anchor="middle">'+fmt(sample[index].v,4)+'</text>').join('');
 const active=sample[8];
 return card(title,'<svg class="transmission-curve" viewBox="0 0 490 215" role="img" aria-label="'+title+' según la tensión. Usa la tabla para consultar valores redondeados."><g stroke="#c0cddd" fill="none"><path d="M78 28H468 M78 96H468 M78 164H468 M78 28V164"/><path d="M208 28V164" stroke-dasharray="4 4"/></g><g fill="var(--ink)"><text x="78" y="16">'+unit+'</text><text x="71" y="32" text-anchor="end">'+(max?fmt(max):'')+'</text><text x="71" y="100" text-anchor="end">'+(max?fmt(max/2):'')+'</text><text x="71" y="168" text-anchor="end">0</text>'+ticks+'<text x="273" y="209" text-anchor="middle">Tensión entre líneas (kV)</text></g><polyline points="'+points+'" fill="none" stroke="'+color+'" stroke-width="3"/><circle cx="'+x(8)+'" cy="'+y(readValue(active))+'" r="5" fill="'+color+'" stroke="white" stroke-width="2"/></svg>');
}
simulate('line',values=>{
 const sample=Array.from({length:25},(_,index)=>{
  const v=values.v*(.5+index/16);
  const i=current({...values,v});
  return {v,i,loss:losses(i,values.r)};
 });
 const active=sample[8];
 if(!sample.every(({v,i,loss})=>[v,i,loss].every(Number.isFinite))) return {label:'El rango excede la capacidad de cálculo. Reduce la potencia o aumenta la tensión.',graph:''};
 const rows=[0,8,24].map((index,j)=>{
  const {v,i,loss}=sample[index];
  return '<tr><th scope="row">'+['Mitad','Actual','Doble'][j]+'</th><td>'+fmt(v,4)+'</td><td>'+fmt(i)+'</td><td>'+fmt(loss)+'</td></tr>';
 }).join('');
 return {
  label:fmt(active.i)+' A · '+fmt(active.loss)+' kW de pérdidas',
  graph:'<p>La línea punteada marca tu tensión actual. Las dos gráficas comparten el eje de tensión y tienen escalas verticales propias.</p><div class="grid">'+transmissionCurve('Corriente · proporcional a 1/V','A','var(--navy)',sample,entry=>entry.i)+transmissionCurve('Pérdidas resistivas · proporcionales a 1/V²','kW','var(--red)',sample,entry=>entry.loss)+'</div><div class="transmission-table"><table><caption>Comparación con potencia, resistencia y factor de potencia fijos</caption><thead><tr><th scope="col">Escenario</th><th scope="col">Tensión (kV)</th><th scope="col">Corriente (A)</th><th scope="col">Pérdidas (kW)</th></tr></thead><tbody>'+rows+'</tbody></table></div><p>Al duplicar la tensión, la corriente se reduce a la mitad y las pérdidas resistivas a la cuarta parte.</p>'
 };
});
simulate('transform',({v,n,s})=>{
 const vs=v/n;
 if(!Number.isFinite(vs)||vs<=0) return {label:'La tensión secundaria queda fuera del rango de cálculo.',graph:''};
 const ip=(s/v)*1000, is=(s/vs)*1000;
 if(![ip,is].every(Number.isFinite)) return {label:'Las corrientes quedan fuera del rango de cálculo.',graph:''};
 return {label:'Vs '+fmt(vs)+' V · Ip '+fmt(ip)+' A · Is '+fmt(is)+' A',graph:card('Tensiones',chart([['Primaria',v],['Secundaria',vs]],'V'))+card('Corrientes',chart([['Primaria',ip],['Secundaria',is]],'A'))};
});
const facts=[
 [0,'¿Cuánto aportaron las tecnologías fósiles?',[['2022',64.92],['2023',75.65],['2024',74.70]],'%','Cálculo sobre el total bruto de CFE. Se agrupan tecnologías alimentadas con combustibles fósiles, como carbón, gas natural y derivados del petróleo.','26'],
 [0,'¿Cuánta generación renovable registró CFE?',[['2022',38730],['2023',24249],['2024',26676]],'GWh','Suma de hidroeléctrica, geotérmica, eólica y solar identificadas en CFE. La categoría limpia de CFE también incluye nuclear.','26'],
 [0,'¿Cuánto aporta el uranio mediante la generación nuclear?',[['Nuclear',12307]],'GWh','CFE incluye la nuclear en su tabla de energías limpias de 2024. El uranio es un recurso no renovable.','26–27'],
 [0,'¿Qué renovable aportó más en 2024?',[['Hidráulica',22354],['Geotérmica',3692],['Solar',555],['Eólica',75]],'GWh','En CFE, la hidráulica aportó cerca de 84 % de los GWh de estas cuatro renovables en 2024. Se compara electricidad generada, medida en GWh.','26'],
 [0,'¿Cómo cambió la producción hidroeléctrica?',[['2022',34110],['2023',19568],['2024',22354]],'GWh','CFE relaciona la menor producción hidroeléctrica de 2023 con el estiaje. El agua es renovable y la energía disponible depende del caudal y las reservas.','26'],
 [1,'¿Qué tecnología lideró en CFE en 2024?',[['Ciclo combinado',61490],['Vapor',28135]],'GWh','El ciclo combinado produjo más del doble que vapor convencional.','26'],
 [1,'¿Cómo cambió la generación solar?',[['2022',7],['2023',274],['2024',555]],'GWh','La producción fotovoltaica de CFE creció en los tres años.','26'],
 [1,'¿Cómo cambió la generación eólica?',[['2022',70],['2023',86],['2024',75]],'GWh','El máximo de la serie de CFE se observó en 2023.','26'],
 [1,'¿Cuánto aumentó la generación bruta de CFE?',[['2022',141343],['2024',154059]],'GWh','El aumento calculado fue de aproximadamente 9 %.','26'],
 [1,'¿Cuánta energía generó CFE en términos netos?',[['2022',137133],['2023',145172.1],['2024',148775.4]],'GWh','Serie retrospectiva del informe anual de 2024.','28'],
 [2,'¿Cuánto mide la red reportada por CFE Transmisión?',[['2022',110449],['2023',110558],['2024',111138]],'km','CFE reportó 111,138 km al cierre de 2024.','76'],
 [2,'¿Cuántas subestaciones reportó CFE Transmisión?',[['2022',2279],['2023',2302],['2024',2317]],'','Se agregaron 15 al comparar 2024 con 2023.','76'],
 [2,'¿Cuál fue la capacidad de transformación?',[['2022',165541],['2023',164992],['2024',168981]],'MVA','Los MVA expresan potencia aparente.','76'],
 [2,'¿Cómo se organiza CFE Transmisión?',[['Gerencias regionales',10],['Zonas de transmisión',55]],'','Son niveles de organización distintos.','76'],
 [2,'¿Cuánto creció la capacidad de transformación en 2024?',[['2023',164992],['2024',168981]],'MVA','El cambio calculado fue de 3,989 MVA.','76–77'],
 [3,'¿A cuántos usuarios llega CFE Distribución?',[['2024',49.1]],'millones','Usuarios reportados por CFE Distribución.','95'],
 [3,'¿Cuánta red opera en media y baja tensión?',[['Media',555336],['Baja',345966]],'km','CFE distingue ambos niveles de distribución.','97'],
 [3,'¿Cómo cambió el índice de pérdidas?',[['2023',10.86],['2024',10.69]],'%','El indicador con alta tensión bajó 0.17 puntos porcentuales.','114–115'],
 [3,'¿Cómo se organiza CFE Distribución?',[['Divisiones',16],['Zonas',150]],'','El informe describe dos niveles de organización.','95'],
 [3,'¿Cuánta capacidad suman los transformadores de distribución?',[['2024',60912]],'MVA','CFE registra 1,660,977 transformadores de distribución.','97']
];
q('topic').innerHTML=options(['Todos',...topics]);
function factCard([group,title,rows,unit,explanation,page]){
 const temporal=rows.every(([label])=>/^20[0-9]{2}$/.test(label));
 const [label,value]=temporal?rows.at(-1):rows.reduce((largest,row)=>row[1]>largest[1]?row:largest);
 const first=rows[0];
 const change=rows.at(-1)[1]-first[1];
 const changeUnit=unit==='%'?'puntos porcentuales':unit||(title.includes('subestaciones')?'subestaciones':'');
 const comparison=temporal&&rows.length>1
  ? '<p class="fact-change"><b>Cambio '+first[0]+'–'+label+'</b> '+(change>0?'+':'')+fmt(change)+' '+changeUnit+'</p>'
  : '';
 const indicatorUnit=unit||(title.includes('subestaciones')?'subestaciones':'');
 const source=cite(page)
  +(rows.some(([year])=>year==='2022')&&group<2&&page==='26'?cite('300',2023):'')
  +(title.includes('hidroeléctrica')?cite('18',2023):'');
 return '<article class="fact-card"><span class="fact-topic">'+topics[group]+'</span><h3>'+title+'</h3><p class="fact-indicator">'+fmt(value)+(indicatorUnit?' '+indicatorUnit:'')+'</p><small class="fact-context">'+label+' · Datos de CFE</small><p>'+explanation+'</p>'+comparison+(rows.length>1?'<div class="fact-chart" role="group" aria-label="Comparación del indicador">'+chart(rows,unit)+'</div>':'')+'<footer class="fact-source">'+source+'</footer></article>';
}
function updateFacts(){
 const visible=facts.filter(([group])=>q('topic').selectedIndex===0||q('topic').selectedIndex===group+1);
 q('factCount').textContent=visible.length+' de '+facts.length+' hallazgos';
 q('facts').innerHTML=visible.map(factCard).join('');
}
q('topic').onchange=updateFacts;
updateFacts();
const milestones=[
 ['Antes de 2013','CFE era un organismo descentralizado. El transitorio tercero del decreto de 2013 documenta el punto de partida institucional.','https://www.dof.gob.mx/nota_detalle.php?codigo=5327463&fecha=20/12/2013','DOF · Decreto de 2013, p. 4'],
 ['20 dic. 2013 · Reforma constitucional','La reforma reservó a la Nación el servicio público de transmisión y distribución y dispuso la transición de CFE a empresa productiva del Estado.','https://www.dof.gob.mx/nota_detalle.php?codigo=5327463&fecha=20/12/2013','DOF · Decreto de 2013, pp. 2–4'],
 ['11 ago. 2014 · Ley de la Industria Eléctrica','La ley secundaria estableció las bases del Mercado Eléctrico Mayorista, reguló la participación de generadores y comercializadores y asignó al CENACE funciones de operación del sistema y del mercado.','https://dof.gob.mx/index_111.php?day=11&month=08&year=2014','DOF · Ley de la Industria Eléctrica, p. 44 del PDF aportado y siguientes'],
 ['31 oct. 2024 · Reforma constitucional','El decreto modificó los artículos 25, 27 y 28 en materia de áreas y empresas estratégicas.','https://www.dof.gob.mx/abrirPDF.php?anio=2024&archivo=31102024-MAT.pdf','DOF · Edición matutina, p. 2'],
 ['18 mar. 2025 · Nuevo marco legal','Se publicaron la Ley del Sector Eléctrico y la ley que regula a CFE como empresa pública del Estado.','https://www.dof.gob.mx/index.php?day=18&month=03&year=2025','DOF · Edición vespertina, decreto de leyes del sector energético']
];
q('timeline').innerHTML=milestones.map(([title,body,url,source])=>'<details><summary>'+title+'</summary><p>'+body+'</p><small><a href="'+url+'" target="_blank" rel="noopener">'+source+'</a></small></details>').join('');
const prodesen = 'https://base.energia.gob.mx/PRODESEN2024/prodesen24-38cap5.PDF';
function showProjects(id, projects, page, table) {
 const root = q(id);
 root.innerHTML = '<article><h3>Proyectos reportados en operación</h3><label>Entidad<select>'+options(['Todas',...new Set(projects.map(p=>p[1]))])+'</select></label><ul></ul><small><a href="'+prodesen+'" target="_blank" rel="noopener">SENER · PRODESEN 2024–2038, cuadro '+table+', p. '+page+'</a></small></article>';
 const filter = root.querySelector('select');
 const list = root.querySelector('ul');
 const update = () => {
  list.replaceChildren(...projects.filter(p=>filter.value==='Todas'||p[1]===filter.value).map(p=>{
   const entry = document.createElement('li');
   entry.textContent = p.join(' · ');
   return entry;
  }));
 };
 filter.addEventListener('change',update);
 update();
}
showProjects('transProjects',[
 ['El Habal Banco 2 (traslado)','Sinaloa','Noroeste','diciembre de 2019'],
 ['Ascensión II Banco 2','Chihuahua','Norte','febrero de 2020'],
 ['Mezquital MVAr (traslado)','Baja California Sur','Mulegé','febrero de 2021'],
 ['Santa Rosalía Banco 2','Baja California Sur','Mulegé','junio de 2021'],
 ['Recreo MVAr','Baja California Sur','Sistema Baja California Sur','diciembre de 2021']
],'109','5.1');
showProjects('distProjects',[
 ['Morelos Banco 2','Coahuila','Saltillo','junio de 2020'],
 ['Puebla I SF6 Banco 1 (sustitución)','Puebla','Puebla Poniente','octubre de 2020'],
 ['Fresnillo Sur Banco 1 (sustitución)','Zacatecas','Zacatecas','octubre de 2020'],
 ['Mazatlán Banco 1','Chiapas','Tuxtla Gutiérrez','noviembre de 2020']
],'110','5.2');
q('transProjects').insertAdjacentHTML('beforeend',card('Ampliación prevista en el programa de 2024',chart([['400 kV',2908.1],['230 kV',1205.3],['69–161 kV',1558.3]],'km-c')+'<p>Adiciones previstas de líneas, en kilómetros-circuito. La tabla de infraestructura observada usa cifras de CFE.</p><small><a href="'+prodesen+'" target="_blank" rel="noopener">SENER · PRODESEN 2024–2038, p. 112</a></small>'));

const plants = [{"name": "Belisario Domínguez (Angostura)", "state": "Chiapas", "tech": "Hidroeléctrica", "lat": 16.4018, "lon": -92.7784, "mw": 900.0, "source": "CFE-CENACE", "year": "2016"}, {"name": "Malpaso", "state": "Chiapas", "tech": "Hidroeléctrica", "lat": 17.1806, "lon": -93.5973, "mw": 1080.0, "source": "CFE-CENACE", "year": "2016"}, {"name": "Manuel Moreno Torres (Chicoasén)", "state": "Chiapas", "tech": "Hidroeléctrica", "lat": 16.9428, "lon": -93.1012, "mw": 2400.0, "source": "CFE-CENACE", "year": "2016"}, {"name": "Ángel Albino Corzo (Peñitas)", "state": "Chiapas", "tech": "Hidroeléctrica", "lat": 17.4463, "lon": -93.4628, "mw": 420.0, "source": "CFE-CENACE", "year": "2016"}, {"name": "Eólica de Arriaga", "state": "Chiapas", "tech": "Eólica", "lat": 16.185, "lon": -93.9396, "mw": 28.8, "source": "INERE", "year": "2016"}, {"name": "Eurus", "state": "Oaxaca", "tech": "Eólica", "lat": 16.4853, "lon": -94.9484, "mw": 250.5, "source": "CFE-CENACE", "year": "2016"}, {"name": "Oaxaca I", "state": "Oaxaca", "tech": "Eólica", "lat": 16.5643, "lon": -94.7212, "mw": 102.0, "source": "CFE-CENACE", "year": "2016"}, {"name": "Oaxaca II", "state": "Oaxaca", "tech": "Eólica", "lat": 16.5872, "lon": -94.7945, "mw": 102.0, "source": "CFE-CENACE", "year": "2016"}, {"name": "La Venta", "state": "Oaxaca", "tech": "Eólica", "lat": 16.5803, "lon": -94.8237, "mw": 84.2, "source": "CFE", "year": "2016"}, {"name": "La Venta III", "state": "Oaxaca", "tech": "Eólica", "lat": 16.5777, "lon": -94.8231, "mw": 102.9, "source": "CFE-CENACE", "year": "2016"}, {"name": "Laguna Verde", "state": "Veracruz", "tech": "Nuclear", "lat": 19.7208, "lon": -96.4064, "mw": 1510.0, "source": "CFE-CENACE", "year": "2016"}, {"name": "Tuxpango", "state": "Veracruz", "tech": "Hidroeléctrica", "lat": 18.8371, "lon": -97.0339, "mw": 36.0, "source": "CFE", "year": "2016"}, {"name": "Cerro Prieto", "state": "Baja California", "tech": "Geotérmica", "lat": 32.3916, "lon": -115.2252, "mw": 570.0, "source": "CFE-CENACE", "year": "2016"}, {"name": "Las Tres Vírgenes", "state": "Baja California Sur", "tech": "Geotérmica", "lat": 27.5061, "lon": -112.5591, "mw": 10.0, "source": "CFE", "year": "2016"}, {"name": "Los Azufres", "state": "Michoacán", "tech": "Geotérmica", "lat": 19.791, "lon": -100.6669, "mw": 225.0, "source": "CFE-CENACE", "year": "2016"}];
const plantState=q('plantState'), plantTech=q('plantTech'), plantSelect=q('plantSelect');
plantState.innerHTML=options(['Todos',...new Set(plants.map(p=>p.state))]);
plantTech.innerHTML=options(['Todas',...new Set(plants.map(p=>p.tech))]);
const plantMap = window.L ? L.map('plantMap').setView([23,-102],5) : null;
const plantMarkers=plantMap ? L.layerGroup().addTo(plantMap) : null;
let pendingPlantBounds=null;
function fitPlantBounds(){
 if(!pendingPlantBounds||!q('plantMap').clientWidth) return;
 plantMap.invalidateSize();
 plantMap.fitBounds(pendingPlantBounds,{padding:[25,25],maxZoom:8});
 pendingPlantBounds=null;
}
if(plantMap){
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).on('tileerror',()=>{q('mapStatus').textContent='No cargó el mapa base. Las coordenadas y fichas siguen disponibles en la tabla.';}).addTo(plantMap);
 new ResizeObserver(()=>{
  if(!q('plantMap').clientWidth) return;
  plantMap.invalidateSize();
  fitPlantBounds();
 }).observe(q('plantMap'));
}else q('plantMap').textContent='El mapa base necesita conexión. Puedes consultar las fichas con los filtros.';
function selectPlant(plant){
 plantSelect.value=plant.name;
 q('plantInfo').textContent=plant.name+' · '+plant.state+' · '+plant.tech+' · '+fmt(plant.mw)+' MW'+(plant.year?' (dato de '+plant.year+')':' (año de capacidad sin especificar)')+' · '+plant.lat+', '+plant.lon+' · Fuente original indicada por WRI: '+plant.source;
 if(plantMap) plantMap.setView([plant.lat,plant.lon],8);
}
function updatePlants(){
 const shown=plants.filter(p=>(plantState.value==='Todos'||p.state===plantState.value)&&(plantTech.value==='Todas'||p.tech===plantTech.value));
 plantSelect.innerHTML='<option value="">Elige una central</option>'+options(shown.map(p=>p.name));
 q('plantList').innerHTML='<table><thead><tr>'+['Central','Estado','Tecnología','MW históricos','Latitud','Longitud','Año','Fuente'].map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+shown.map(p=>'<tr>'+[p.name,p.state,p.tech,p.mw,p.lat,p.lon,p.year,p.source].map(t=>'<td>'+t+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 q('plantInfo').textContent=shown.length+' centrales en esta selección.';
 if(!plantMap) return;
 plantMarkers.clearLayers();
 shown.forEach(p=>L.marker([p.lat,p.lon],{title:p.name,alt:p.name}).bindTooltip(p.name).on('click',()=>selectPlant(p)).addTo(plantMarkers));
 pendingPlantBounds=shown.length?shown.map(p=>[p.lat,p.lon]):null;
 fitPlantBounds();
}
plantState.onchange=plantTech.onchange=updatePlants;
plantSelect.onchange=()=>{const plant=plants.find(p=>p.name===plantSelect.value);if(plant)selectPlant(plant);else updatePlants();};
updatePlants();
const gridDescriptions = [
 'El SIN agrupa siete regiones: Central, Oriental, Occidental, Noroeste, Norte, Noreste y Peninsular. Comparten recursos y reservas de capacidad.',
 'Según el PRODESEN 2024–2038, Baja California está separado del SIN y se conecta a la red del oeste de Estados Unidos mediante dos líneas de 230 kV en corriente alterna.',
 'Según el anexo, Baja California Sur opera aislado del SIN, de Baja California y de Mulegé.',
 'Según el anexo, Mulegé opera aislado del SIN, de Baja California y de Baja California Sur.'
];
const updateGrid = () => { q('gridDescription').textContent=gridDescriptions[q('gridSystem').selectedIndex]; };
q('gridSystem').addEventListener('change',updateGrid);
updateGrid();
q('voltageChart').innerHTML=card('Red Nacional de Transmisión por tensión · cierre de 2023',chart([['400 kV',26135],['230 kV',29743],['161 kV',531],['138 kV',1620],['115 kV',48725],['85 kV',1757],['69 kV',2335]],'km')+'<p>Total SENER: 110,846 km. La serie de CFE Transmisión se presenta por separado.</p><small>SENER, cuadro A1.1, p. 156</small>');

const steamCases=[
 ['Carbón quemado en una caldera','Fósil','El calor viene de quemar carbón mineral, un combustible de origen geológico.'],
 ['Fisión de uranio en un reactor','Nuclear','El calor se libera al dividir núcleos de uranio.'],
 ['Calor del subsuelo aprovechado por una central geotérmica','Renovable','La fuente es el calor natural del subsuelo. El aprovechamiento a largo plazo depende del manejo del reservorio.']
];
q('ambiguousQuiz').innerHTML=card('Caso especial · Turbina de vapor','<p>Con solo saber que una central usa una turbina de vapor, ¿puedes clasificar su recurso?</p><label>Primera respuesta<select id="steamFirst"><option value="">Selecciona</option>'+options([...groups,'Falta información'])+'</select></label><output id="steamHint" aria-live="polite"></output><div id="steamFollow" hidden><label>Fuente de calor<select id="steamCase">'+options(steamCases.map(([label])=>label))+'</select></label><label>Categoría del recurso<select id="steamGroup"><option value="">Selecciona</option>'+options(groups)+'</select></label><output id="steamResult" aria-live="polite"></output></div>');
q('steamFirst').onchange=()=>{
 const choice=q('steamFirst').value;
 q('steamHint').textContent=choice?(choice==='Falta información'?'Correcto. ':'La respuesta es «Falta información». ')+'La turbina convierte la energía del vapor en movimiento. Para clasificar el recurso debes conocer el origen del calor.':'';
 q('steamFollow').hidden=!choice;
 q('steamGroup').selectedIndex=0;
 q('steamResult').textContent='';
};
q('steamCase').onchange=()=>{
 q('steamGroup').selectedIndex=0;
 q('steamResult').textContent='';
};
q('steamGroup').onchange=()=>{
 const [,group,reason]=steamCases[q('steamCase').selectedIndex];
 q('steamResult').textContent=classificationFeedback(q('steamGroup').value,group,reason);
};
