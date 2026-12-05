'use strict';
(function(root){
const data=typeof module!=='undefined'?require('./solar-data.js'):{solarDefaults,solarDemo,solarSources,supplierCatalog};
const bounds={days:[1,7,1],weeks:[1,365/7],tariff:[0,100],sun:[.1,12],performance:[.1,1],cold:[-40,25],hot:[25,85],length:[1,1000],width:[1,1000],margin:[0,5],gap:[0,1],rowGap:[0,3],hours:[.5,72],dod:[.1,.9],efficiency:[.1,.95],chargeEff:[.1,1],cycles:[0,365,1],idleW:[0,1000],coincidence:[0,1],legShare:[0,1],maintenance:[0,1e6],replacementYear:[0,25,1],degradation:[0,.05],supply:[110,300],fx:[.1,100],speUSD:[0,1e5],backupTax:[0,.5],vmpCoeff:[-.01,0]};
['panelPrice','invPrice','backupPrice','batteryPrice','structure','cables','labor','procedure','accessories'].forEach(k=>bounds[k]=[0,1e7]);
function validate(v,loads){
 const errors=[],skip=new Set();
 if(!v.backup)['hours','dod','efficiency','chargeEff','cycles','idleW','legShare','speUSD','fx','backupTax','backupPrice','batteryPrice','accessories','replacementYear'].forEach(k=>skip.add(k));
 if(v.backupModel==='spe')skip.add('backupPrice');else ['speUSD','fx','backupTax'].forEach(k=>skip.add(k));
 if(v.netMode!=='direct')skip.add('coincidence');
 Object.entries(bounds).forEach(([k,b])=>{if(!skip.has(k)&&(!Number.isFinite(v[k])||v[k]<b[0]||v[k]>b[1]||(b[2]&&!Number.isInteger(v[k]))))errors.push({key:k,message:'El campo '+k+' debe estar entre '+b[0]+' y '+b[1]+(b[2]?', sin decimales.':'.')});});
 Object.entries({config:['auto','manual'],backupModel:['spe','spf'],netMode:['net','direct'],backupLeg:['single','balanced'],purchase:['unit','pallet']}).forEach(([k,opts])=>{if(!opts.includes(v[k]))errors.push({key:k,message:'Selecciona una opción válida.'});});
 if(typeof v.solarOrigin!=='string'||!v.solarOrigin.trim()||v.solarOrigin.length>500)errors.push({key:'solarOrigin',message:'Escribe la procedencia de las HSP (1 a 500 caracteres).'});
 if(typeof v.backup!=='boolean')errors.push({key:'backup',message:'Revisa la selección de respaldo.'});
 ['client','city'].forEach(k=>{if(typeof v[k]!=='string'||!v[k].trim()||v[k].length>120)errors.push({key:k,message:'Escribe un nombre de 1 a 120 caracteres.'});});
 if(v.config==='manual')Object.entries({series:10,strings:2,inverters:20}).forEach(([k,max])=>{if(!Number.isInteger(v[k])||v[k]<1||v[k]>max)errors.push({key:k,message:'Introduce un entero entre 1 y '+max+'.'});});
 if(!Array.isArray(loads)||!loads.length||loads.length>200)errors.push({key:'loads',message:'El inventario debe contener de 1 a 200 equipos.'});
 else loads.forEach((l,i)=>{if(!Array.isArray(l)||l.length!==5||typeof l[0]!=='string'||!l[0].trim()||l[0].length>120||!Number.isInteger(l[1])||l[1]<0||l[1]>1e4||!Number.isFinite(l[2])||l[2]<0||l[2]>1e5||!Number.isFinite(l[3])||l[3]<0||l[3]>24||typeof l[4]!=='boolean')errors.push({key:'load-'+i,message:'Revisa el equipo '+(i+1)+': nombre, cantidad entera, watts no negativos y horas entre 0 y 24.'});});
 return errors;
}
function roof(v){
 const w=Math.max(0,v.length-2*v.margin),h=Math.max(0,v.width-2*v.margin);
 function fit(pw,ph,orientation){const cols=Math.max(0,Math.floor((w+v.gap)/(pw+v.gap))),rows=Math.max(0,Math.floor((h+v.rowGap)/(ph+v.rowGap)));return {cols,rows,pw,ph,orientation,total:cols*rows};}
 const a=fit(1.134,2.382,'vertical'),b=fit(2.382,1.134,'horizontal');return b.total>a.total?b:a;
}
function calculate(input,loads){
 const v={...data.solarDefaults,...input};['panelPrice','invPrice','backupPrice','batteryPrice','structure','accessories','procedure'].forEach(k=>{if(Number.isFinite(v[k]))v[k]=Math.round(v[k]*100)/100;});
 const errors=validate(v,loads);
 if(errors.length)return {valid:false,inputValid:false,errors,checks:[],warnings:[]};
 const energy=loads.reduce((a,l)=>a+l[1]*l[2]*l[3]/1000,0),power=loads.reduce((a,l)=>a+l[1]*l[2],0),critical=loads.filter(l=>l[4]).reduce((a,l)=>a+l[1]*l[2],0);
 if(!energy)return {valid:false,inputValid:false,errors:[{key:'loads',message:'El consumo debe ser mayor que cero. Añade un equipo con cantidad, potencia y horas positivas.'}],checks:[],warnings:[],energy:0,power,critical,batteries:0,panels:0,investment:0,ns:0,np:0,ni:0};
 const yearlyLoad=energy*v.days*v.weeks,minimum=Math.ceil(yearlyLoad/365/(.645*v.sun*v.performance)),coldVoc=53.8*(1-.002*(v.cold-25)),coldVmp=44.46*(1+v.vmpCoeff*(v.cold-25)),hotVmp=44.46*(1+v.vmpCoeff*(v.hot-25));
 let ns=v.series,np=v.strings,ni=v.inverters;
 if(v.config==='auto'){
  const choices=[];for(let s=1;s<=10;s++)for(let p=1;p<=2;p++){const n=Math.ceil(minimum/(s*p));if(n<=20&&s*coldVoc<=550&&s*hotVmp>=195&&s*coldVmp<=500&&s*p*645<=9000)choices.push({s,p,n,total:s*p*n});}
  choices.sort((a,b)=>a.total-b.total||a.n-b.n||a.p-b.p);
  if(choices.length){ns=choices[0].s;np=choices[0].p;ni=choices[0].n;}else ns=np=ni=0;
 }
 const panels=ns*np*ni,kwp=panels*.645,pvDaily=kwp*v.sun*v.performance,yearlyPV=pvDaily*365,layout=roof(v),checks=[];
 const check=(id,label,value,limit,ok,unit='',source='Criterio del modelo')=>checks.push({id,label,value,limit,ok,unit,source});
 check('scope','Alcance del configurador',ni,20,ni>=1&&ni<=20&&np>=1&&np<=2,'inversores');
 check('voc','Voc en frío',ns*coldVoc,550,ns>0&&ns*coldVoc<=550,'V','Manual MIN, pp.43–44');
 check('mppt','Ventana MPPT',+(ns*hotVmp).toFixed(2)+' a '+(ns*coldVmp).toFixed(2),'40 a 550',ns>0&&ns*hotVmp>=40&&ns*coldVmp<=550,'V','Manual MIN');
 check('nominal-window','Tensión para criterio de diseño nominal',+(ns*hotVmp).toFixed(2)+' a '+(ns*coldVmp).toFixed(2),'195–500',ns>0&&ns*hotVmp>=195&&ns*coldVmp<=500,'V','Manual MIN: criterio conservador a potencia nominal, adicional a MPPT40–550V');
 check('startup','Tensión nominal de inicio',ns*44.46,50,ns*44.46>=50,'V','Manual MIN');
 check('imp','Corriente por entrada MPPT',14.51,16,true,'A','LONGi / manual MIN');
 const isc=15.21*(1+.0005*(v.hot-25));check('isc','Isc corregida por temperatura',isc,24,isc<=24,'A','Coeficiente Isc +0.050%/°C; sin margen reglamentario');
 check('pv','Potencia FV por inversor',ns*np*645,9000,ns>0&&ns*np*645<=9000,'W','Manual MIN');
 check('energy','Paneles para objetivo energético',panels,minimum,panels>=minimum,'paneles');
 check('roof','Capacidad geométrica del techo',panels,layout.total,panels<=layout.total,'posiciones','Márgenes y separaciones capturados');
 check('supply','Tensión disponible entre líneas',v.supply,'160–300',v.supply>=160&&v.supply<=300,'V','Rango del MIN; revisar tensión real y contrato');
 const hasBackup=v.backup&&critical>0,dcLoad=hasBackup?critical/v.efficiency+v.idleW:0,backupCurrent=dcLoad/46.4;
 let batteryNeed=0,batteries=0,batteryAmps=0,batteryPower=0,autonomy=0;
 if(hasBackup){
  batteryNeed=Math.max(1,Math.ceil(dcLoad*v.hours/(5120*v.dod)));
  while(batteryNeed<=8){const amps=[60,120,180,220,220,220,220,220][batteryNeed-1],watts=[3000,6000,9000,11000,11000,11000,11000,11000][batteryNeed-1];if(backupCurrent<=amps&&dcLoad<=watts)break;batteryNeed++;}
  batteries=batteryNeed<=8?batteryNeed:0;batteryAmps=batteries?[60,120,180,220,220,220,220,220][batteries-1]:0;batteryPower=batteries?[3000,6000,9000,11000,11000,11000,11000,11000][batteries-1]:0;autonomy=batteries*5120*v.dod/dcLoad;
  check('battery-scope','Banco de un clúster',batteryNeed,'1–8',batteryNeed<=8,'módulos','Ficha ALP, p.2');
  check('battery-current','Descarga continua del banco',backupCurrent,batteryAmps,batteries>0&&backupCurrent<=batteryAmps,'A','Ficha ALP; tensión mínima 46.4 V');
  check('battery-voltage','Ventana de tensión de batería','46.4–57.6',v.backupModel==='spe'?'46–60':'Confirmar variante',v.backupModel==='spe'?true:null,'V','Ficha ALP / SPE; SPF condicionado');
  check('backup-power','Potencia esencial en respaldo',critical,6000,critical<=6000,'W','Ficha del inversor seleccionado');
  const l1=v.backupLeg==='single'?critical:critical*v.legShare,l2=critical-l1;
  check('backup-leg','Reparto supuesto de ramas 120 V',+(Math.max(l1,l2)).toFixed(2),3000,Math.max(l1,l2)<=3000,'W','Límite conservador por rama del modelo; revisar circuitos');
  const lo=v.backupModel==='spe'?195:184,hi=v.backupModel==='spe'?255:272;
  check('backup-supply','Tensión CA de respaldo',v.supply,lo+'–'+hi,v.supply>=lo&&v.supply<=hi,'V','Ventana de ficha; salida nominal 120/240 V');
  check('backup-current','Corriente DC de respaldo',backupCurrent,140,backupCurrent<=140,'A',v.backupModel==='spe'?'Ficha SPE: 140 A':'Alcance conservador; confirmar SPF exacto');
  check('autonomy','Autonomía calculada',autonomy,v.hours,autonomy>=v.hours,'h','Carga constante; incluye consumo propio capturado');
 }
 const backupUnit=v.backupModel==='spe'?Math.round(v.speUSD*v.fx*(1+v.backupTax)*100)/100:v.backupPrice;
 const items=[['Panel LONGi645W',v.purchase==='pallet'?Math.ceil(panels/36)*36:panels,v.panelPrice,v.purchase==='pallet'?'Pallets completos · referencia MXN':'Pieza prorrateada · referencia MXN'],['Growatt MIN6000TL-X2',ni,v.invPrice,'Referencia MXN del caso'],...(hasBackup?[['Growatt '+(v.backupModel==='spe'?'SPE6000US':'SPF6000TDVM-G2'),1,backupUnit,v.backupModel==='spe'?'Conversión USD de escenario':'Referencia MXN del caso'],['ALP5.0L-E2-US',batteries,v.batteryPrice,'Referencia MXN del caso'],['Base, conexiones y transferencia',1,v.accessories,'Estimación editable']]:[]),['Estructura',panels,v.structure,'Estimación por panel'],['Cableado y protecciones',panels*645,v.cables,'Estimación MXN/Wp'],['Instalación',panels*645,v.labor,'Estimación MXN/Wp'],['Gestión de interconexión',panels?1:0,v.procedure,'Estimación editable']].filter(i=>i[1]>0);
 const investment=Math.round(items.reduce((a,i)=>a+i[1]*i[2],0)*100)/100;
 check('prices','Equipos con precio positivo','Importes capturados','Mayor que cero',v.panelPrice>0&&v.invPrice>0&&(!hasBackup||(v.batteryPrice>0&&backupUnit>0)),'','Validación comercial');
 const chargingLoss=hasBackup?Math.max(0,(dcLoad/v.chargeEff-critical)*v.hours*v.cycles/1000):0;
 function useful(production){return Math.max(0,(v.netMode==='net'?Math.min(yearlyLoad,production):Math.min(energy,production/365)*v.days*v.weeks*v.coincidence)-chargingLoss);}
 const yearlyUseful=useful(yearlyPV),savings=yearlyUseful*v.tariff,netSavings=savings-v.maintenance,payback=netSavings>0?investment/netSavings:null,cashflows=[-investment];
 let acc=-investment,projectedPayback=null;
 for(let year=1;year<=25;year++){const amount=useful(yearlyPV*Math.pow(1-v.degradation,year-1))*v.tariff-v.maintenance-(hasBackup&&year===v.replacementYear?batteries*v.batteryPrice:0),prev=acc;acc+=amount;cashflows.push(acc);if(projectedPayback===null&&acc>=0&&amount>0)projectedPayback=year-1-prev/amount;}
 const valid=checks.every(c=>c.ok!==false),documented=!hasBackup||v.backupModel==='spe',warnings=[
  'Calendario: '+v.days+' días/semana × '+v.weeks+' semanas/año = '+(v.days*v.weeks).toFixed(2)+' días/año. No se descuentan vacaciones adicionales.',
  'HSP: '+v.solarOrigin+'. La fuente es una entrada del usuario; no implica verificación automática.',
  'Demanda simultánea y cargas esenciales al100% de las potencias capturadas. La autonomía usa carga constante, sin arranques ni perfil horario.',
  'HSP y desempeño son supuestos editables del caso. Cambiar la localidad no actualiza el recurso solar.',
  'Vmp térmico usa '+(v.vmpCoeff*100).toFixed(2)+' %/°C como aproximación; no se presenta como coeficiente oficial.',
  'El techo contempla márgenes y separaciones, pero no obstáculos, sombras, azimut ni resistencia estructural.',
  v.netMode==='net'?'Ahorro bajo compensación anual autorizada como escenario; no representa contrato aprobado ni pago de excedentes.':'Solo uso directo: coincidencia estimada '+Math.round(v.coincidence*100)+' % en días de uso; no es un perfil horario medido.',
  'Proyección con tarifa constante. Degradación, mantenimiento y reposición solo según parámetros capturados. No incluye financiamiento, inflación ni cargos por demanda.',
  'La interconexión y el diseño definitivo requieren revisión profesional del suministro, circuitos, protecciones y condiciones del sitio.'
 ];
 if(v.purchase==='unit')warnings.push('Venta individual a precio prorrateado de pallet por confirmar.');
 if(ni&&kwp/(ni*6)>1)warnings.push('Relación CC/CA superior a 1: el desempeño agrega pérdidas; no se simula recorte de potencia horario.');
 if(hasBackup){warnings.push('Respaldo cargado desde CA. Durante un corte el MIN se desconecta y no se cuenta con recarga FV.');warnings.push(v.backupModel==='spe'?'SPE6000US + ALP está en la lista oficial; verificar firmware, base, accesorios y tolerancia de cargas 120/240 V.':'SPF DVM-G2 + ALP exacto no está nombrado en la lista; la propuesta queda condicionada.');warnings.push('Consumo propio en batería: '+v.idleW+' W (SPE: ficha aproximadamente 75 W; SPF: supuesto). Se descuentan pérdidas por '+v.cycles+' descargas de '+v.hours+' h/año. No se modela consumo de espera con red.');if(v.backupModel==='spe')warnings.push('SPE: USD'+v.speUSD+' × '+v.fx+' MXN/USD × (1 + '+v.backupTax*100+'%). Tipo de cambio e impuesto son supuestos; importación y envío excluidos.');}
 if(v.backup&&!critical)warnings.push('Sin equipos esenciales seleccionados: no se cotiza respaldo.');
 if(!v.tariff)warnings.push('Tarifa cero: sin ahorro monetario ni retorno calculable.');
 return {v,valid,inputValid:true,errors:[],checks,warnings,documented,energy,power,critical,yearlyLoad,minimum,ns,np,ni,panels,kwp,pvDaily,yearlyPV,yearlyUseful,chargingLoss,savings:valid?savings:null,netSavings:valid?netSavings:null,payback:valid?payback:null,projectedPayback:valid?projectedPayback:null,cashflows:valid?cashflows:[],batteries,batteryNeed,batteryAmps,batteryPower,backupCurrent,autonomy,hasBackup,layout,items,investment,voltage:ns*44.46,currentPerMPPT:14.51,coldVoltage:ns*coldVoc,hotVoltage:ns*hotVmp,dcRatio:ni?kwp/(ni*6):0,backupUnit};
}
const api={calculate,validate,roof,defaults:data.solarDefaults,demo:data.solarDemo,sources:data.solarSources,catalog:data.supplierCatalog};
if(typeof module!=='undefined')module.exports=api;else root.SolarEngine=api;
})(typeof window==='undefined'?{}:window);
