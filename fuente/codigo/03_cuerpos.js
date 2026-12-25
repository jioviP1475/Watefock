// ---------- Manos, traje y cuerpos ----------
const matGuante=()=>fis(0x8fa0c8,.05,.7,0,{capa:18}),tela2=fis('#1a2136',.05,.75,0,{capa:18}),metalO=fis('#aab6cc',.95,.28),luzTraje=fis('#39d5ff',0,.4,1.4);
function crearMano(color){
  const g=new THREE.Group(),mat=fis(color,.05,.72,0,{capa:18,vc:1}),pinta=(l)=>{const L=l.map(([q])=>q.attributes.position.count);const P=[],N=[],C=[],v=new V(),n=new V(),o=new THREE.Object3D(),mn=new THREE.Matrix3();for(const [q,p=[0,0,0],s=[1,1,1],r=[0,0,0],c=[1,1,1]] of l){const t=q.index?q.toNonIndexed():q;o.position.set(...p);o.scale.set(...s);o.rotation.set(...r);o.updateMatrix();mn.getNormalMatrix(o.matrix);for(let i=0;i<t.attributes.position.count;i++){v.fromBufferAttribute(t.attributes.position,i).applyMatrix4(o.matrix);n.fromBufferAttribute(t.attributes.normal,i).applyMatrix3(mn).normalize();P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);C.push(...c);}}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return new THREE.Mesh(G,mat);},H=Math.PI/2,os=[.14,.17,.24],cap=(r,h)=>new THREE.CapsuleGeometry(r,h,3,12);
  g.add(pinta([[new THREE.SphereGeometry(.05,18,13),[0,0,0],[.40,1,1.02]],[cap(.024,.04),[0,0,.062],[.8,1,1],[H,0,0],os]]));
  const adorno=new THREE.Group();for(const l of [-1,1]){const d=new THREE.Mesh(new THREE.SphereGeometry(.036,12,8),metalO);d.scale.set(.22,.86,.9);d.position.set(l*.0165,0,-.002);adorno.add(d);const e=new THREE.Mesh(new THREE.OctahedronGeometry(.011),luzTraje);e.scale.set(.5,1,1);e.position.set(l*.026,0,-.002);adorno.add(e);}
  for(const [z,r,q] of [[.05,.0315,tela2],[.066,.0335,metalO],[.079,.032,tela2]]){const a=new THREE.Mesh(new THREE.TorusGeometry(r,.0058,6,18),q);a.scale.x=.8;a.position.z=z;adorno.add(a);}const lu=new THREE.Mesh(new THREE.TorusGeometry(.0345,.0022,4,20),luzTraje);lu.scale.x=.8;lu.position.z=.0725;adorno.add(lu);fundir(adorno);
  const dedos=[[.024,-.04],[-.024,-.04],[.046,.01]].map(([y,z])=>{
    const d=new THREE.Group(),p=new THREE.Group();d.position.set(0,y,z);p.position.z=-.042;
    p.add(pinta([[cap(.0138,.024),[0,0,-.017],[1,1,1],[H,0,0]],[new THREE.TorusGeometry(.0152,.0032,5,14),[0,0,0],[1,1,1],[0,0,0],os],[new THREE.SphereGeometry(.0125,9,7),[0,0,-.031],[1,1,1],[0,0,0],os]]));
    d.add(pinta([[cap(.0152,.03),[0,0,-.02],[1,1,1],[H,0,0]]]),p);g.add(d);return d;
  });
  g.add(adorno);return {g,dedos,mat};
}
// Une piezas en una sola geometría, sin color: así el tinte de cada jugador puede cambiar en plena partida
function junta(l){const P=[],N=[],q=new V(),n=new V(),o=new THREE.Object3D(),mn=new THREE.Matrix3();for(let [g,p=[0,0,0],s=[1,1,1],r=[0,0,0]] of l){g=g.index?g.toNonIndexed():g;o.position.set(...p);o.scale.set(...s);o.rotation.set(...r);o.updateMatrix();mn.getNormalMatrix(o.matrix);const a=g.attributes.position,b=g.attributes.normal;for(let i=0;i<a.count;i++){q.fromBufferAttribute(a,i).applyMatrix4(o.matrix);n.fromBufferAttribute(b,i).applyMatrix3(mn).normalize();P.push(q.x,q.y,q.z);N.push(n.x,n.y,n.z);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g;}
const torneado=(P,n=18)=>new THREE.LatheGeometry(new THREE.SplineCurve((P[0][1]>P[P.length-1][1]?P.slice().reverse():P).map(q=>new THREE.Vector2(...q))).getPoints(P.length+3),n);
// placa con canto biselado que se curva sobre el cuerpo (mira hacia +z)
const placaB=(P,g=.012,cu=2,b=.006)=>{const f=new THREE.Shape();P.forEach((q,i)=>i?f.lineTo(...q):f.moveTo(...q));const G=new THREE.ExtrudeGeometry(f,{depth:g,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1}),p=G.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)-cu*p.getX(i)*p.getX(i));G.computeVertexNormals();return G;};
// Cuerpo del jugador: traje, coraza de su color, abdomen por láminas, soporte del disco y base flotante. Mira hacia −z
function cuerpoNuevo(g,a,b){
  const pi=Math.PI,e=new THREE.SphereGeometry(1,14,9),tor=(r,t,n=20)=>new THREE.TorusGeometry(r,t,5,n),cil=(r1,r2,h,n=14)=>new THREE.CylinderGeometry(r1,r2,h,n),par=f=>[-1,1].flatMap(f);
  const os=fis('#20242e',.65,.45,0,{capa:13});
  g.add(new THREE.Mesh(junta([[torneado([[.050,-.238],[.098,-.248],[.150,-.272],[.184,-.316],[.190,-.368],[.176,-.425],[.154,-.470],[.141,-.482]],22),[0,0,.09],[1,1,.69]],
    [torneado([[.124,-.652],[.131,-.670],[.116,-.715],[.078,-.752],[.052,-.762]],18),[0,0,.09],[1,1,.78]],...par(l=>[[new THREE.SphereGeometry(1,14,7,0,pi*2,0,pi*.56),[.212*l,-.312,.09],[.070,.066,.080],[0,0,-l*.40]],[placaB([[-.040,0],[.040,0],[.046,-.055],[0,-.092],[-.046,-.055]],.010,2.4),[.072*l,-.628,.006],[1,1,1],[.12,pi-l*.32,0]]]),
    ...[0,1].map(i=>[placaB([[-.070+i*.006,-.017],[.070-i*.006,-.017],[.080-i*.006,.017],[-.080+i*.006,.017]],.008,3.4,.004),[0,-.512-i*.046,.004+i*.006],[1,1,1],[-.05,pi,0]])]),a),capsula(.044,.05,b,0,-.205,.08));
  const d=new THREE.Group(),P=(geo,m,x=0,y=0,z=0,s=[1,1,1],r=[0,0,0])=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(...s);o.rotation.set(...r);d.add(o);};
  P(torneado([[.046,-.225],[.120,-.262],[.158,-.330],[.150,-.430],[.120,-.520],[.108,-.585],[.120,-.640],[.100,-.700],[.050,-.755],[.001,-.765]],16),b,0,0,.09,[1,1,.72]);
  P(cil(.060,.066,.012,18),os,0,-.236,.09,[1,1,.80]);P(tor(.078,.0095),metalO,0,-.246,.088,[1,.80,1],[pi/2,0,0]);P(tor(.1425,.0075,22),metalO,0,-.483,.09,[1,.69,1],[pi/2,0,0]);P(tor(.1185,.016,22),os,0,-.628,.09,[1,.76,1.25],[pi/2,0,0]);P(new THREE.BoxGeometry(.052,.038,.018),metalO,0,-.628,-.004);P(new THREE.BoxGeometry(.024,.014,.008),luzTraje,0,-.628,-.015);
  P(cil(.034,.039,.018,6),os,0,-.362,-.043,[1,1,1],[pi/2,0,0]);P(cil(.0225,.0225,.022,6),luzTraje,0,-.362,-.046,[1,1,1],[pi/2,0,0]);
  P(cil(.052,.040,.022,18),os,0,-.772,.09);P(tor(.047,.0055,20),luzTraje,0,-.784,.09,[1,1,1],[pi/2,0,0]); // base flotante
  P(cil(.050,.056,.028,16),os,0,-.36,.212,[1,1,1],[pi/2,0,0]);P(tor(.050,.004,18),luzTraje,0,-.36,.226); // soporte del disco
  for(const l of [-1,1]){P(placaB([[.012*l,-.040],[.012*l,.062],[.082*l,.070],[.128*l,.038],[.126*l,-.018],[.062*l,-.058]],.008,1.9,.004),metalO,0,-.318,-.034,[1,1,1],[.16,pi,0]);P(tor(.069,.007,16),metalO,.222*l,-.321,.09,[1,1.14,1],[pi/2,-l*.40,0]);P(e,os,.226*l,-.338,.09,[.056,.050,.064],[0,0,-l*.6]);P(new THREE.BoxGeometry(.007,.085,.008),luzTraje,.092*l,-.350,.208,[1,1,1],[0,l*.42,l*.12]);P(cil(.017,.017,.110,9),metalO,.074*l,-.440,.198,[1,1,1],[0,0,l*.16]);P(new THREE.BoxGeometry(.044,.044,.030),b,.108*l,-.632,.020,[1,1,1],[0,l*.95,0]);P(new THREE.BoxGeometry(.046,.011,.033),os,.108*l,-.612,.019,[1,1,1],[0,l*.95,0]);}
  g.add(fundir(d));
}
// Casco del rival: visor envolvente de cristal, ceja y aletas de su color
function casco(mv){
  const pi=Math.PI,g=new THREE.Group(),P=(geo,m,x=0,y=0,z=0,s=[1,1,1],r=[0,0,0])=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(...s);o.rotation.set(...r);g.add(o);},e=new THREE.SphereGeometry(1,20,14),v=mv||fis('#2fb36a',.35,.35),os=fis('#20242e',.65,.45,0,{capa:13}),cr=fis('#0d2733',.85,.10,0,{capa:7}),franja=(f,t0,t1,n=20,k=4)=>new THREE.SphereGeometry(1,n,k,pi*1.5-f,f*2,t0,t1-t0);
  const aleta=l=>{const f=new THREE.Shape();[[.046,-.020],[.034,.022],[-.045,.056],[-.150,.074],[-.088,.018],[-.060,-.026]].forEach((q,i)=>i?f.lineTo(...q):f.moveTo(...q));return new THREE.ExtrudeGeometry(f,{depth:.008,bevelEnabled:true,bevelThickness:.004,bevelSize:.005,bevelSegments:1}).translate(0,0,-.004).rotateY(pi/2);};
  P(junta([[e,[0,.018,.022],[.126,.146,.146]],[franja(1.32,.80,1.14),[0,.014,.012],[.139,.158,.163]],[franja(1.25,1.80,1.98,16,2),[0,.014,.012],[.128,.150,.152]],...[-1,1].map(l=>[aleta(l),[.122*l,.036,.040],[1,1,1],[0,l*.10,-l*.22]])]),v);
  P(e,os,0,-.044,-.012,[.103,.104,.116]);P(franja(1.28,1.10,1.84,22,6),cr,0,.014,.012,[.1335,.152,.158]);P(franja(1.10,1.40,1.475,20,1),luzTraje,0,.014,.012,[.1360,.1550,.1605]);
  P(new THREE.TorusGeometry(.148,.0075,4,22,pi*.86),metalO,0,.018,.022,[1.02,1.0,2.4],[0,pi/2,0]);P(new THREE.TorusGeometry(.078,.012,5,18),os,0,-.138,.022,[1,1,1],[pi/2,0,0]);
  P(placaB([[-.044,.016],[.044,.016],[.030,-.026],[0,-.036],[-.030,-.026]],.008,4.5,.004),metalO,0,-.092,-.108,[1,1,1],[.42,pi,0]);
  for(const l of [-1,1]){P(new THREE.CylinderGeometry(.036,.042,.024,14),metalO,.129*l,-.006,.026,[1,1,1],[0,0,pi/2]);P(new THREE.TorusGeometry(.025,.004,4,16),luzTraje,.142*l,-.006,.026,[1,1,1],[0,pi/2,0]);P(new THREE.BoxGeometry(.012,.014,.060),metalO,.100*l,-.066,-.060,[1,1,1],[0,l*.75,0]);}
  if(mv){const fuera=g.children.filter(o=>o.material===v);fuera.forEach(o=>g.remove(o));fundir(g);g.add(...fuera);return g;}return fundir(g);
}
// Centinelas: tres clases con armadura por piezas, traje de tela y casco propio
function cuerpoBot(tipo){
  const C={pistola:['#7389a3','#dc9a4a','#ffb04a','#39424f'],espada:['#9c4a54','#d3d7e0','#ff4a58','#43292f'],fuego:['#66509f','#d3a34c','#b86bff','#33285a']}[tipo],PI=Math.PI,
    m1=fis(C[0],.30,.55,0,{capa:20}),m2=fis(C[1],.88,.38,0,{capa:13}),m3=fis(C[3],.05,.85,0,{capa:18}),m4=fis('#1b1e26',.65,.46,0,{capa:13}),lz=fis(C[2],0,.3,1.35),te=fis({espada:'#b52c3c',fuego:'#7a4aa8',pistola:'#56657c'}[tipo],0,.9,0,{doble:1,capa:18}),e=new THREE.SphereGeometry(1,12,8);
  const arma=l=>{const g=new THREE.Group();for(const [geo,m,p=[0,0,0],s=[1,1,1],r=[0,0,0]] of l){const o=new THREE.Mesh(geo,m);o.position.set(...p);o.scale.set(...s);o.rotation.set(...r);g.add(o);}return g;};
  const lat=(P,n=14,f=0,l=PI*2)=>new THREE.LatheGeometry(new THREE.SplineCurve(P.map(q=>new THREE.Vector2(...q))).getPoints(P.length+2),n,f,l),cap=(r,h)=>new THREE.CapsuleGeometry(r,h,2,7),caj=(...d)=>new THREE.BoxGeometry(...d),cil=(a,b,h,n=11)=>new THREE.CylinderGeometry(a,b,h,n);
  // placa con canto biselado que se curva sobre el cuerpo
  const placa=(P,g=.014,cu=2,b=.007)=>{const f=new THREE.Shape();P.forEach((q,i)=>i?f.lineTo(...q):f.moveTo(...q));const G=new THREE.ExtrudeGeometry(f,{depth:g,bevelEnabled:!ligero.on,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1}),p=G.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)-cu*p.getX(i)*p.getX(i));G.computeVertexNormals();return G;},esp=P=>[...P,...P.slice().reverse().filter(q=>q[0]>1e-4).map(([x,y])=>[-x,y])];
  const teja=(r1,r2,h,f,l)=>new THREE.CylinderGeometry(r1,r2,h,9,1,true,f,l);
  // --- torso: traje, coraza, abdomen por láminas, cinturón, faldones y hombreras
  const pec=l=>[placa([[.010,-.062],[.010,.078],[.095,.088],[.150,.050],[.148,-.022],[.075,-.078]].map(([x,y])=>[x*l,y]),.012,1.3),tipo==='espada'?m2:m1,[0,1.262,.150],[1,1,1],[-.13,0,0]],par=f=>[-1,1].flatMap(f);
  const T=[[lat([[.001,.66],[.125,.67],[.142,.72],[.116,.84],[.124,.93],[.165,1.06],[.186,1.2],[.176,1.32],[.12,1.4],[.058,1.44],[.052,1.55],[.001,1.56]],16),m3,[0,0,0],[1,1,.68]],
    [lat([[.170,1.035],[.196,1.065],[.222,1.14],[.234,1.22],[.226,1.31],[.190,1.375],[.142,1.408],[.094,1.418]],20),m1,[0,0,0],[1,1,.70]],[new THREE.TorusGeometry(.182,.0095,4,18),m2,[0,1.044,0],[1,.70,1],[PI/2,0,0]],[new THREE.TorusGeometry(.097,.013,4,18),m2,[0,1.418,0],[1,.78,1],[PI/2,0,0]],
    pec(-1),pec(1),[cil(.040,.046,.020,6),m4,[0,1.215,.168],[1,1,1],[PI/2,0,0]],[cil(.027,.027,.026,6),lz,[0,1.215,.170],[1,1,1],[PI/2,0,0]],
    ...[0,1,2].map(i=>[placa(esp([[0,-.020],[.080-i*.006,-.020],[.094-i*.008,.020],[0,.020]]).filter((q,j,a)=>!j||q[0]!==a[j-1][0]||q[1]!==a[j-1][1]),.010,3.4,.005),i%2?m4:m1,[0,.992-i*.056,.092-i*.010],[1,1,1],[.06,0,0]]),
    [new THREE.TorusGeometry(.139,.021,6,18),m4,[0,.755,0],[1,.72,1.35],[PI/2,0,0]],[caj(.075,.052,.026),m2,[0,.755,.112]],[caj(.034,.022,.012),lz,[0,.755,.128]],
    ...par(l=>[[placa([[-.052,0],[.052,0],[.062,-.085],[0,-.150],[-.062,-.085]],.012,2.4),m1,[.088*l,.726,.082],[1,1,1],[-.10,l*.30,l*.06]],[placa([[-.050,0],[.050,0],[.055,-.10],[0,-.140],[-.055,-.10]],.012,1.6),m1,[.146*l,.730,0],[1,1,1],[0,l*1.5,0]],[placa([[-.012,-.01],[.012,-.01],[.010,-.115],[-.010,-.115]],.006,0,.003),m2,[.093*l,.722,.100],[1,1,1],[-.10,l*.30,l*.06]],
      [new THREE.SphereGeometry(1,14,6,0,PI*2,0,PI*.56),m1,[.286*l,1.335,0],[.110,.105,.122],[0,0,-l*.42]],[new THREE.TorusGeometry(.108,.0095,4,18),m2,[.300*l,1.322,0],[1,1.12,1],[PI/2,-l*.42,0]],[new THREE.SphereGeometry(1,14,6,0,PI*2,0,PI*.5),m4,[.304*l,1.298,0],[.088,.080,.100],[0,0,-l*.7]],[e,m2,[.330*l,1.402,0],[.018,.018,.018]]])];
  const cab0=[];
  if(tipo==='pistola'){
    T.push([caj(.21,.25,.075),m4,[0,1.215,-.170]],[caj(.17,.20,.03),m1,[0,1.225,-.212]],...par(l=>[[cil(.030,.030,.22),m2,[.115*l,1.20,-.185]],[e,m4,[.115*l,1.31,-.185],[.030,.020,.030]],[caj(.012,.15,.012),lz,[.048*l,1.225,-.229]],[caj(.062,.066,.040),te,[.090*l,.862,.092],[1,1,1],[0,l*.45,0]],[caj(.064,.018,.044),m4,[.090*l,.892,.093],[1,1,1],[0,l*.45,0]],[caj(.055,.075,.045),te,[.135*l,.748,-.055],[1,1,1],[0,l*2.2,0]]]));
    cab0.push([e,m1,[0,.036,-.012],[.124,.128,.146]],[lat([[.001,-.150],[.052,-.146],[.082,-.110],[.100,-.040],[.104,.02]],14),m4,[0,0,.022],[1,1,1.12]],[new THREE.TorusGeometry(.116,.034,6,18,2.5),m4,[0,.012,.006],[1,1.08,.80],[PI/2,0,(PI-2.5)/2]],[new THREE.TorusGeometry(.1275,.0245,6,18,2.2),lz,[0,.014,.010],[1.01,1.09,.50],[PI/2,0,(PI-2.2)/2]],
      [placa(esp([[0,-.022],[.082,-.012],[.096,.024],[.050,.046],[0,.050]]),.010,4.6,.005),m1,[0,.070,.132],[1,1,1],[-.42,0,0]],[caj(.022,.018,.200),m2,[0,.160,-.010],[1,1,1],[.05,0,0]],...[0,1,2].map(i=>[caj(.052-i*.010,.007,.012),m2,[0,-.066-i*.018,.130-i*.006]]),
      ...par(l=>[[cil(.040,.045,.030),m2,[.128*l,.006,-.012],[1,1,1],[0,0,PI/2]],[cil(.022,.022,.036),m4,[.133*l,.006,-.012],[1,1,1],[0,0,PI/2]]]),[cil(.0045,.0065,.190,6),m4,[.140,.105,-.040],[1,1,1],[-.16,0,-.05]],[e,lz,[.145,.200,-.056],[.009,.009,.009]]);
  }else if(tipo==='espada'){
    const ca=new THREE.PlaneGeometry(.52,.98,12,7),p=ca.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),v=.5-p.getY(i)/.98;p.setXYZ(i,x*(.70+.52*v),p.getY(i),-.045-.16*v*v-.025*Math.cos(x*9)+Math.sin(x*44+v*2)*.021*(.25+v)-(1-v)*.03);}ca.computeVertexNormals();
    T.push([ca,te,[0,.905,-.140]],...par(l=>[[new THREE.SphereGeometry(1,14,6,0,PI*2,0,PI*.5),m2,[.302*l,1.360,0],[.125,.090,.135],[0,0,-l*.62]],[tuboF([[.34*l,1.42,0],[.385*l,1.50,-.01],[.375*l,1.60,-.02]],.020,.003,6,5),m2],[cil(.024,.024,.016,12),m2,[.165*l,1.385,.080],[1,1,1],[PI/2,0,0]]]));
    const f=new THREE.Shape();[[.150,.118],[.110,.215],[.0,.262],[-.130,.225],[-.235,.090],[-.215,.030],[-.120,.150],[0,.178],[.095,.148]].forEach((q,i)=>i?f.lineTo(...q):f.moveTo(...q));
    cab0.push([e,m1,[0,.034,-.012],[.126,.134,.150]],[e,m4,[0,-.036,.018],[.104,.112,.124]],[new THREE.ExtrudeGeometry(f,{depth:.014,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:1}).translate(0,0,-.007).rotateY(-PI/2),te,[0,-.022,-.012]],[lat([[.118,.01],[.128,-.050],[.152,-.105],[.184,-.150]],16,PI*.62,PI*.76),m1,[0,0,-.010]],[new THREE.TorusGeometry(.185,.006,4,18,PI*.76),m2,[0,-.152,-.010],[1,1,1],[PI/2,0,PI*1.12]],
      ...par(l=>[[placa([[.012,-.128],[.012,.004],[.052,.010],[.100,.040],[.112,-.020],[.080,-.105],[.036,-.146]].map(([x,y])=>[x*l,y]),.010,5.2,.005),m2,[0,-.004,.136],[1,1,1],[.05,0,0]],[caj(.062,.011,.012),lz,[.047*l,.020,.136],[1,1,1],[0,l*.34,l*.14]],[cil(.030,.034,.024),m2,[.126*l,.010,-.012],[1,1,1],[0,0,PI/2]]]),[caj(.009,.100,.010),lz,[0,-.056,.140]],[placa(esp([[0,-.028],[.074,-.020],[.092,.020],[.040,.052],[0,.066]]),.010,4.4,.005),m2,[0,.068,.134],[1,1,1],[-.38,0,0]]);
  }else{
    const fal=(r1,r2,y1,y2,n,a,ab)=>{const g=new THREE.CylinderGeometry(r1,r2,y1-y2,36,4,true,ab,PI*2-ab*2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),v=.5-p.getY(i)/(y1-y2),k=1+Math.sin(Math.atan2(x,z)*n)*a*v+.10*v*v;p.setXYZ(i,x*k,p.getY(i),z*k*.88);}g.computeVertexNormals();return g.translate(0,(y1+y2)/2,0);},ro=fis('#4a2f74',0,.9,0,{doble:1,capa:18});
    T.push([fal(.140,.285,.800,.130,11,.085,.42),te],[fal(.150,.225,.815,.420,9,.06,.95),ro],[fal(.085,.330,1.435,1.150,13,.05,.30),te],[fal(.080,.235,1.455,1.260,10,.05,.26),ro],[lat([[.060,1.40],[.105,1.45],[.150,1.56],[.176,1.63]],20,PI*.30,PI*1.40),te,[0,0,-.02]],[new THREE.TorusGeometry(.176,.007,4,18,PI*1.40),m2,[0,1.632,-.02],[1,1,1],[PI/2,0,PI*.80]],[cil(.034,.034,.014,8),m2,[0,1.392,.128],[1,1,1],[PI/2-.5,0,0]],[new THREE.OctahedronGeometry(.020),lz,[0,1.392,.140]],[caj(.075,.46,.010),ro,[0,.52,.150],[1,1,1],[-.16,0,0]],[caj(.050,.40,.012),m2,[0,.53,.153],[.18,1,1],[-.16,0,0]]);
    const ho=new THREE.SphereGeometry(1,20,14,PI/2+.74,PI*2-1.48),p=ho.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const u=Math.max(0,y-.25);z-=u*u*.75;y+=u*u*.42;if(y<-.35)x*=1+(-.35-y)*.35;p.setXYZ(i,x*.158,y*.186,z*.180);}ho.computeVertexNormals();
    const bo=[];for(let i=1;i<16;i++){const t=i/16*PI,a=PI/2+.74,x=-Math.cos(a)*Math.sin(t),z=Math.sin(a)*Math.sin(t);let y=Math.cos(t),zz=z;const u=Math.max(0,y-.25);zz-=u*u*.75;y+=u*u*.42;const xx=x*(y<-.35?1+(-.35-y)*.35:1);bo.push(new V(xx*.158,y*.186,zz*.180));}const bz=bo.map(v=>new V(-v.x,v.y,v.z));
    cab0.push([ho,te,[0,.022,-.022]],...[bo,bz].map(L=>[new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),16,.0062,4),m2,[0,.022,-.022]]),[e,m4,[0,-.010,.000],[.098,.132,.104]],[placa(esp([[0,-.112],[.034,-.090],[.066,-.030],[.070,.004],[.030,-.010],[0,.004]]),.008,6.5,.004),m2,[0,-.016,.100],[1,1,1],[.06,0,0]],...par(l=>[[e,lz,[.036*l,.022,.094],[.022,.0085,.012],[0,l*.35,l*.30]]]),[placa(esp([[0,-.02],[.018,0],[0,.030]]),.005,0,.003),lz,[0,.078,.098],[1,1,1],[-.3,0,0]]);
  }
  // --- pierna: muslo, rodillera, espinillera y bota
  const pierna=()=>arma([[lat([[.030,.03],[.080,0],[.084,-.10],[.066,-.27],[.056,-.34],[.030,-.36]],11),m3],[teja(.092,.076,.215,-1.35,2.7),m1,[0,-.145,.002]],[new THREE.TorusGeometry(.078,.006,4,16,2.7),m2,[0,-.252,.002],[1,1,1],[PI/2,0,.22]],[e,m4,[0,-.350,.004],[.052,.054,.056]],[placa([[0,.062],[.044,.034],[.040,-.034],[0,-.066],[-.040,-.034],[-.044,.034]],.014,5,.007),m2,[0,-.345,.050],[1,1,1],[-.05,0,0]],[lat([[.044,-.36],[.054,-.42],[.050,-.52],[.040,-.62]],10),m3],
    [lat([[.050,-.385],[.071,-.400],[.080,-.460],[.068,-.555],[.060,-.605],[.070,-.625]],13),m1,[0,0,.002],[1,1,1.10]],[placa([[-.017,0],[.017,0],[.010,-.195],[-.010,-.195]],.010,0,.005),m2,[0,-.405,.080],[1,1,1],[.045,0,0]],[caj(.007,.110,.012),lz,[.072,-.478,.006],[1,1,1],[0,0,-.03]],[caj(.007,.110,.012),lz,[-.072,-.478,.006],[1,1,1],[0,0,.03]],[new THREE.TorusGeometry(.060,.010,4,18),m4,[0,-.622,.002],[1,1.1,1],[PI/2,0,0]],
    [loft([[0,-.640,-.092,.030,.026],[0,-.632,-.070,.054,.052],[0,-.634,-.010,.060,.056],[0,-.648,.060,.062,.044],[0,-.660,.118,.060,.030],[0,-.668,.158,.044,.018],[0,-.672,.174,.016,.008]],10),m1],[placa(esp([[0,-.02],[.040,-.02],[.034,.060],[0,.070]]),.010,4,.005),m2,[0,-.624,.092],[1,1,1],[-PI/2+.22,0,0]],[loft([[0,-.690,-.098,.040,.010],[0,-.690,-.060,.062,.013],[0,-.690,.060,.066,.013],[0,-.690,.140,.058,.012],[0,-.690,.180,.026,.010]],8),m4]]);
  // --- brazo: manga, placa, codo, guantelete y puño cerrado
  const brazo=l=>arma([[lat([[.030,.02],[.056,-.01],[.056,-.10],[.047,-.21],[.030,-.25]],10),m3],...(tipo==='fuego'?[[teja(.066,.120,.200,0,PI*2),te,[0,-.345,0]],[new THREE.TorusGeometry(.120,.006,4,18),m2,[0,-.445,0],[1,1,1],[PI/2,0,0]]]:[[teja(.069,.060,.120,l>0?.1:PI+.1,PI-.2),m1,[0,-.145,0]],[lat([[.048,-.275],[.063,-.292],[.066,-.345],[.052,-.425],[.057,-.445]],12),m1],[new THREE.TorusGeometry(.056,.007,4,18),m2,[0,-.446,0],[1,1,1],[PI/2,0,0]],[placa([[-.020,0],[.020,0],[.013,-.125],[-.013,-.125]],.010,0,.005),m2,[.058*l,-.292,0],[1,1,1],[0,l*PI/2,0]],[caj(.008,.085,.010),lz,[.074*l,-.355,0]]]),
    [e,m2,[0,-.243,-.010],[.046,.044,.050]],[lat([[.030,-.25],[.043,-.29],[.040,-.40],[.032,-.46]],9),m3],[e,m4,[0,-.492,0],[.036,.046,.048]],...[-.030,-.010,.010,.030].map(z=>[cap(.0105,.030),m3,[-.018*l,-.512,z],[1,1,1],[0,0,l*.55]]),[cap(.012,.030),m3,[.026*l,-.490,.036],[1,1,1],[.7,0,0]]]);
  return {torso:arma(T),cab:arma(cab0),pierna,brazo,luz:C[2]};
}
// Sombra suave bajo los personajes: ayuda a leer distancias en VR
const sombras=(()=>{const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float r=length(u);gl_FragColor=vec4(0.,0.,0.,pow(max(0.,1.-r),1.6)*.72);}'}),12);m.frustumCulled=false;m.renderOrder=1;scene.add(m);return m;})();
let sombraJ=0;
function pasoSombras(){let n=0;const pon=(p,y,r)=>{if(n<12){const k=Math.max(.15,1-(p.y-y)*.09);sombras.setMatrixAt(n++,matTmp.makeScale(r*(1.7-k*.7),1,r*(1.7-k*.7)).setPosition(p.x,y+.045,p.z));}};
  const c=cabeza();if((sombraJ=(sombraJ+1)%4)===0||pasoSombras.y===undefined)pasoSombras.y=suelo(c).y;pon(c,pasoSombras.y,1.1);
  for(const b of bots)if(b.obj.visible){const le=b.obj.position.distanceToSquared(c)>400;if(b.le!==le){b.le=le;for(const m of b.mallas)m.geometry=m.userData.g[+le];}if(b.suelo||b.sy===undefined)b.sy=b.obj.position.y;pon(b.obj.position,Math.min(b.sy,b.obj.position.y),1.4);}
  if(con&&R.meta){if(sombraJ===2||R.sy===undefined)R.sy=suelo(R.g.position).y;pon(R.g.position,R.sy,1.1);}
  sombras.count=n;sombras.instanceMatrix.needsUpdate=true;}
function cerrar(dedos,lado,f){
  dedos.forEach((d,j)=>{const c=f[j];
    d.rotation.y=lado*(j<2?c*1.45:.25+c*.8);d.rotation.x=j<2?0:-c*.35;
    d.children[1].rotation.y=lado*c*(j<2?1.45:.7);
  });
}
// Caja con cantos biselados: atrapa la luz en los bordes
function biselada(w,h,d){const b=Math.min(w,h,d)*.2,S=[w/2,h/2,d/2],P=[],p=(e,s)=>s.map((q,i)=>q*(S[i]-(i===e?0:b))),tri=(a,c,e)=>{const n=[(c[1]-a[1])*(e[2]-a[2])-(c[2]-a[2])*(e[1]-a[1]),(c[2]-a[2])*(e[0]-a[0])-(c[0]-a[0])*(e[2]-a[2]),(c[0]-a[0])*(e[1]-a[1])-(c[1]-a[1])*(e[0]-a[0])],m=n[0]*(a[0]+c[0]+e[0])+n[1]*(a[1]+c[1]+e[1])+n[2]*(a[2]+c[2]+e[2]);P.push(...(m>0?[a,c,e]:[a,e,c]).flat());},quad=(a,c,e,f)=>{tri(a,c,e);tri(a,e,f);};
  for(let e=0;e<3;e++){const f=(e+1)%3,g=(e+2)%3;for(const s of [-1,1]){const v=(x,y)=>{const q=[0,0,0];q[e]=s;q[f]=x;q[g]=y;return q;};quad(p(e,v(-1,-1)),p(e,v(1,-1)),p(e,v(1,1)),p(e,v(-1,1)));for(const t of [-1,1])quad(p(e,v(t,-1)),p(e,v(t,1)),p(f,v(t,1)),p(f,v(t,-1)));}}
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])tri(p(0,[x,y,z]),p(1,[x,y,z]),p(2,[x,y,z]));
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g;}
function pieza(w,h,d,mat,x,y,z){
  const m=new THREE.Mesh(biselada(w,h,d),mat);m.position.set(x,y,z);return m;
}
const manos=[0,1].map(i=>{
  const grip=renderer.xr.getControllerGrip(i),rayo=renderer.xr.getController(i);
  rig.add(grip,rayo);
  const {g:bola,dedos}=crearMano(i?0x2255dd:0xe8333f);
  const hilo=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new V(),new V()]),new THREE.LineBasicMaterial({color:0xffffff}));
  const mira=new THREE.Group(),puntoMira=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({color:0xf2f2f2,depthTest:false})),bordeMira=new THREE.Mesh(new THREE.SphereGeometry(1.5,10,8),new THREE.MeshBasicMaterial({color:0x000000,depthTest:false}));
  puntoMira.renderOrder=9;bordeMira.renderOrder=8;mira.add(bordeMira,puntoMira);
  const laser=new THREE.Mesh(new THREE.CylinderGeometry(.002,.002,1,4),new THREE.MeshBasicMaterial({color:0xdddddd}));
  laser.geometry.rotateX(Math.PI/2);laser.userData.laser=true;laser.frustumCulled=false;bola.add(laser);
  hilo.frustumCulled=false;hilo.visible=false;scene.add(bola,hilo,mira);
  const m={grip,rayo,bola,laser,dedos,vel:new V(),previa:new V(),agarreAntes:false,arma:null,hilo,mira,pad:null,ancla:null,normal:new V(),red:null,largo:0,antes:false};
  rayo.addEventListener('connected',e=>{m.pad=e.data.gamepad;m.lado=e.data.handedness;});
  rayo.addEventListener('disconnected',()=>m.pad=null);
  return m;
});

const vel=new V(),INICIO=new V(0,0,4);
