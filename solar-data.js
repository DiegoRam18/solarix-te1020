'use strict';
const solarDemo=[['Luminaria LED 2×9 W',12,18,7,true],['Minisplit 2 t inverter',2,1800,6,false],['Proyector',1,260,5,true],['Computadora del docente',1,120,7,true],['Laptops cargando',10,65,3,false],['Ventilador de techo',2,75,4,false],['Bocinas',1,30,2,false],['Módem y access point',1,15,10,true]];
const solarDefaults={days:5,tariff:3.8,sun:5.5,performance:.8,config:'auto',series:4,strings:2,inverters:1,cold:10,hot:70,length:10,width:7,backup:true,hours:3,dod:.9,efficiency:.88,panelPrice:123506.49/36,invPrice:13061.22,backupPrice:47627.29,batteryPrice:31165.22,structure:1100,cables:1.2,labor:2.5,procedure:4000,accessories:8000,purchase:'unit',client:'Aula escolar · caso de referencia',city:'Culiacán, Sinaloa'};
const supplierCatalog=[
 {name:'Panel LONGi LR772HVH645M · 645 W',mxn:123506.49/36,note:'Por pieza, prorrateo del pallet de 36; venta individual por confirmar.',usd:'$7,355.88 USD + IVA por pallet de 36',status:'Ficha y MSRP públicos consultados el 4-dic-2026.',url:'https://betaweb.syscom.mx/products/255479'},
 {name:'Inversor Growatt MIN 6000TL-X2 · 6 kW',mxn:13061.22,note:'Por inversor.',usd:'$756.97 USD + IVA por unidad',status:'Ficha y MSRP públicos consultados el 4-dic-2026.',url:'https://betaweb.syscom.mx/products/222680'},
 {name:'Inversor de respaldo Growatt SPF 6000T DVM-G2 · 6 kW',mxn:47627.29,note:'Por inversor; precio recuperado del archivo compartido.',usd:'Precio público no confirmado',status:'Especificaciones contrastadas con el manual Growatt; precio y disponibilidad actuales por confirmar.',url:'https://www.syscom.mx/tienda/facesystemback/productos/219023'},
 {name:'Batería Growatt ALP 5.0L-E2-US · 5.12 kWh',mxn:31165.22,note:'Por módulo de 51.2 V y 100 Ah.',usd:'$1,825.00 USD + IVA por unidad',status:'Ficha y MSRP públicos consultados el 4-dic-2026. Compatibilidad exacta con el SPF pendiente.',url:'https://betaweb.syscom.mx/products/252510'}
];
const solarSources=[
 ['Inventario y precios de referencia','HTML compartido con autorización, datos fechados 2-dic-2026. Los precios de equipo tienen IVA según el archivo; costos de instalación son estimados. No constituye una oferta de proveedor.',''],
 ['Panel LONGi LR772HVH645M','SYSCOM, características eléctricas y dimensiones; consultado 4-dic-2026. Precio público mostrado en USD, distinto al precio MXN de referencia.','https://betaweb.syscom.mx/products/237575'],
 ['Inversor MIN 6000TL-X2','Growatt, manual MX, tabla 4600–6000TL-X2, pp. 43–44 impresas. 9 kWp recomendados, 550 V máx., MPPT 40–550 V, 16 A y 24 A Isc por MPPT, 2 MPPT.','https://latam.growatt.com/upload/file/MIN_2500-6000TL-X2_Manual_de_usuario_MX.pdf'],
 ['Inversor de respaldo SPF 6000T DVM-G2','Growatt, manual de usuario, recomendación de batería de al menos 250 Ah. Confirmar compatibilidad BMS y variante de suministro.','https://latam.growatt.com/upload/file/SPF_6000T_DVM-G2_Manual_de_usuario_EN_202207.pdf'],
 ['Batería ALP LV','Growatt, familia ALP LV y manuales de variante US; confirmar firmware y accesorios para SPF 6000T DVM-G2.','https://en.growatt.com/products/alp-lv-battery'],
 ['Consulta pública SYSCOM · paneles','4-dic-2026: MSRP de $7,355.88 USD + IVA por pallet de 36. No se convirtió a MXN ni se sustituyó el precio de referencia del caso.','https://betaweb.syscom.mx/products/255479'],
 ['Consulta pública SYSCOM · inversor de red','4-dic-2026: MSRP de $756.97 USD + IVA por unidad; los precios especiales requieren iniciar sesión.','https://betaweb.syscom.mx/products/222680'],
 ['Consulta pública SYSCOM · batería','4-dic-2026: MSRP de $1,825.00 USD + IVA por unidad; 5.12 kWh, 51.2 V y 100 Ah. La ficha no confirma la compatibilidad del conjunto SPF exacto.','https://betaweb.syscom.mx/products/252510'],
 ['Referencia comercial de paneles','Precio MXN de pallet en el HTML compartido: $123,506.49 por 36 piezas, fechado 2-dic-2026.','https://www.syscom.mx/tienda/facesystemback/productos/255479'],
 ['Referencia comercial del inversor de red','$13,061.22 MXN en el HTML compartido, fechado 2-dic-2026.','https://www.syscom.mx/tienda/facesystemback/productos/222680'],
 ['Referencia comercial del inversor de respaldo','$47,627.29 MXN en el HTML compartido, fechado 2-dic-2026.','https://www.syscom.mx/tienda/facesystemback/productos/219023'],
 ['Referencia comercial de batería','$31,165.22 MXN por módulo en el HTML compartido, fechado 2-dic-2026.','https://www.syscom.mx/tienda/facesystemback/productos/252510']
];

Object.assign(solarDefaults,{backupModel:'spe',fx:18,speUSD:1599,backupTax:.16,margin:.6,gap:.03,rowGap:.3,netMode:'net',coincidence:.65,cycles:0,chargeEff:.95,idleW:75,maintenance:0,replacementYear:0,degradation:.0035,supply:220,backupLeg:'single',legShare:.5,vmpCoeff:-.003});
solarDefaults.panelPrice=Math.round(solarDefaults.panelPrice*100)/100;
solarSources[3][1]='El mínimo de 250 Ah pertenece a la sección de baterías de plomo. No debe aplicarse automáticamente al litio ALP. Confirmar BMS del SPF DVM-G2 exacto.';
solarSources.push(
 ['Módulo LONGi · fabricante','645 W; Voc53.8 V; Vmp44.46 V; Imp14.51 A; Isc15.21 A. Coeficiente Voc -0.200 %/°C. El coeficiente de Vmp no se publica en esta ficha.','https://wf-eu.longi.com/es/longi-solar-panels-datasheets/lr7-72hvh-635-650'],
 ['Banco ALP · ficha oficial','1–8 módulos por clúster. Corriente continua: 60/120/180/220 A según número de módulos; potencia DC: 3/6/9/11 kW. Un módulo: 51.2 V,100 Ah,5.12 kWh.','https://us.growatt.com/upload/file/ALP_LV-US_Battery_Datasheet_EN_202412.pdf'],
 ['Banco ALP · manual','Este configurador abarca un solo clúster de hasta8 módulos; más clústeres requieren otra arquitectura.','https://us.growatt.com/upload/file/ALP_LV_US_Battery_User_Manual_EN_202510.pdf'],
 ['Compatibilidad Growatt','Lista Growatt-LV48-0026,13-ago-2026,pp.1–2: ALP 5.0L-E2-US con SPE6000–12000US, CAN. No nombra explícitamente SPF6000TDVM-G2.','https://us.growatt.com/upload/file/Growatt_Approved_LV_Battery_List.pdf'],
 ['Respaldo SPE · guía','Admite respaldo asistido por red: carga desde CA y salida a cargas esenciales con batería ALP. No se presupone recarga FV durante cortes.','https://us.growatt.com/upload/file/SPE_Installation_Commissioning_Quick_Guide_EN_202611.pdf'],
 ['SPE6000US · referencia comercial','USD1599 observados el4-dic-2026. Conversión MXN con tipo de cambio e impuesto de escenario editables; no es cotización local y no incluye importación/envío.','https://growattportable.com/products/growatt-spe-6000-us-off-grid-solar-inverter'],
 ['SPE6000US · ficha oficial','6 kW; batería litio46–60 V; carga/descarga máx140 A; salida nominal120/240 V y25 A. Consumo propio con batería aproximadamente75 W.','https://us.growatt.com/upload/file/SPE_6000-12000_US_Datasheet_EN_202410.pdf']);
Object.assign(solarDefaults,{weeks:365/7,solarOrigin:'Supuesto académico del caso: 5.5 HSP; sin medición del sitio'});
solarSources.push(['Recurso solar · NASA POWER','Herramienta oficial para consultar radiación por coordenadas y periodo. Este caso conserva 5.5 HSP como supuesto, no como dato NASA.','https://power.larc.nasa.gov/docs/tutorials/data-access-viewer/user-guide/']);
if(typeof module!=='undefined')module.exports={solarDefaults,solarDemo,solarSources,supplierCatalog};
