/** Fixed, hand-built environments. X and Y are floor units; elevations are screen pixels. */
function drawScenery(c: CanvasRenderingContext2D, scene: SceneKey): void {
  type Point = [number, number];
  type Side = 'left' | 'right';
  const project = (x: number, y: number, z = 0): Point =>
    [Math.round(320 + 22 * (x - y)), Math.round(113 + 10 * (x + y) - z)];
  const wall = (side: Side, u: number, z: number): Point =>
    side === 'left' ? project(0, u, z) : project(u, 0, z);
  let seed = 31097 + scene.length;
  const noise = (): number => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const poly = (shade: string, ...p: Point[]) => {
    c.fillStyle = shade; c.beginPath(); c.moveTo(...p[0]);
    for (let i = 1; i < p.length; i++) c.lineTo(...p[i]);
    c.closePath(); c.fill();
  };
  const line = (shade: string, a: Point, b: Point, w = 1) => {
    c.strokeStyle = shade; c.lineWidth = w; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
  };
  const pixel = (x: number, y: number, w: number, h: number, shade: string) => {
    c.fillStyle = shade; c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const region = (s: Side, u: number, end: number, low: number, high: number, shade: string) =>
    poly(shade, wall(s,u,low),wall(s,end,low),wall(s,end,high),wall(s,u,high));
  const stripe = (s: Side, u: number, z: number, v: number, h: number, sh: string, width = 1) =>
    line(sh,wall(s,u,z),wall(s,v,h),width);
  const floor = (x: number, y: number, w: number, d: number, z: number, sh: string) =>
    poly(sh,project(x,y,z),project(x+w,y,z),project(x+w,y+d,z),project(x,y+d,z));
  const box = (x:number,y:number,w:number,d:number,h:number,z:number,top:string,left:string,right:string) => {
    poly(left,project(x,y+d,z),project(x+w,y+d,z),project(x+w,y+d,z+h),project(x,y+d,z+h));
    poly(right,project(x+w,y,z),project(x+w,y+d,z),project(x+w,y+d,z+h),project(x+w,y,z+h));
    floor(x,y,w,d,z+h,top);
  };
  const candle = (x:number,y:number,z:number) => {
    const [sx,sy] = project(x,y,z);
    pixel(sx-2,sy-2,5,2,'#976a36'); pixel(sx,sy-8,2,6,'#d3b87d');
    pixel(sx,sy-12,2,4,'#ee9b49'); pixel(sx+1,sy-11,1,2,'#fff4bf');
  };
  const window = (s:Side, u:number, v:number, low:number, high:number, evening:boolean) => {
    const shaded = s === 'left';
    region(s,u-.2,v+.2,low-4,high+4,shaded?'#372d2a':'#282e2a');
    region(s,u-.12,v+.13,low-2,high+2,shaded?'#c5a575':'#a28963');
    region(s,u,v,low,high,evening?'#8f867b':'#8fa9a7');
    const tones=evening?['#585f72','#83838c','#b19b89','#d2aa78','#dab478']:['#687b88','#81969c','#91aaa9','#b1c2b1','#d5cca4'];
    for(let i=0;i<5;i++) region(s,u,v,high-(i+1)*(high-low)/5,high-i*(high-low)/5,tones[i]);
    // Far roofs and trees are cut into the bottom of the casement.
    for(let i=0;i<11;i++){
      const a=u+(v-u)*i/11, b=u+(v-u)*(i+1)/11;
      const crown=low+4+noise()*8;
      poly('#617672',wall(s,a,low),wall(s,b,low),wall(s,b,crown-3),wall(s,(a+b)/2,crown),wall(s,a,crown-3));
    }
    const rows=5,cols=Math.max(3,Math.round((v-u)*1.7));
    for(let i=0;i<cols;i++) for(let j=0;j<rows;j++) {
      const a=u+(v-u)*i/cols,b=u+(v-u)*(i+1)/cols,l=low+(high-low)*j/rows,h=l+(high-low)/rows;
      line('#6d7974',wall(s,a,(l+h)/2),wall(s,(a+b)/2,h),.7);
      line('#6d7974',wall(s,(a+b)/2,h),wall(s,b,(l+h)/2),.7);
      if(j===0){line('#6d7974',wall(s,a,(l+h)/2),wall(s,(a+b)/2,l),.7);line('#6d7974',wall(s,(a+b)/2,l),wall(s,b,(l+h)/2),.7);}
    }
    for(let i=0;i<=3;i++){
      const a=u+(v-u)*i/3;
      region(s,a-.047,a+.055,low,high,shaded?'#6f624c':'#575446');
      stripe(s,a+.06,low,a+.06,high,'#d0b98b');
    }
    region(s,u,v,low+(high-low)*.62,low+(high-low)*.62+2.5,'#776a52');
    region(s,u-.24,v+.24,low-4,low-1,'#cbb897');
    stripe(s,u-.27,low-5,v+.25,low-5,'#5c4939',2);
  };
  const panel = (s:Side,u:number,v:number,z:number,h:number,light:boolean) => {
    const mid=light?'#68432f':'#513626';
    region(s,u,v,z,h,'#30271f');region(s,u+.065,v-.06,z+1,h-1,light?'#97724c':'#755238');
    region(s,u+.10,v-.105,z+3,h-3,'#382c24');
    region(s,u+.15,v-.14,z+5,h-5,mid);
    for(let i=0;i<4;i++){const a=u+.18+noise()*Math.max(.1,v-u-.36); const l=z+5+noise()*3; stripe(s,a,l,a+.01,h-6-noise()*3,'#60432f',.7);}
  };
  const banner=(s:Side,u:number,v:number,z:number,h:number,green:boolean) => {
    region(s,u-.15,v+.15,h+2,h+4,'#b69b5f');
    const wool=green?'#36594f':'#803d39',pale='#d3af68';
    const body:Point[]=[wall(s,u,h),wall(s,v,h),wall(s,v,z+4)];
    for(let j=5;j>=0;j--)body.push(wall(s,u+(v-u)*j/5,z+(j%2?0:3)));
    poly(wool,...body);
    stripe(s,u+.10,z+5,u+.10,h-2,pale);stripe(s,v-.10,z+5,v-.10,h-2,pale);
    for(let k=0;k<10;k++){
      const a=u+.18+(v-u-.3)*(k/10);stripe(s,a,z+4,a+.08,z+7,'#a78e58');stripe(s,a,h-3,a+.08,h-6,'#a78e58');
    }
    // Woven heraldic stag with raised foreleg and split antlers.
    const crest=(a:number,b:number):Point=>wall(s,u+(v-u)*a,z+(h-z)*b);
    const stag=[[.20,.49],[.34,.44],[.57,.45],[.65,.60],[.72,.67],[.80,.66],[.82,.62],[.75,.60],[.66,.45],[.63,.37],[.70,.34],[.77,.40],[.78,.35],[.72,.29],[.60,.32],[.56,.40],[.46,.39],[.38,.31],[.36,.20],[.32,.20],[.33,.34],[.39,.41],[.31,.40],[.23,.33],[.20,.25],[.17,.26],[.19,.38],[.24,.42]];
    poly(pale,...stag.map(p=>crest(p[0],p[1])));
    for(const [a,b,d,e] of [[.70,.66,.64,.77],[.64,.77,.61,.85],[.64,.77,.69,.82],[.72,.67,.75,.80],[.75,.80,.80,.87],[.75,.80,.72,.87]]) line(pale,crest(a,b),crest(d,e),1.5);
  };
  const rug=(x:number,y:number,w:number,d:number,stage:boolean) => {
    const edge=stage?'#ac8d52':'#9c7954', inner=stage?'#374d58':'#713e3c';
    floor(x-.05,y+.09,w+.12,d+.07,0,'#382d2a');
    for(let j=0;j<Math.floor(d*5);j++){
      line('#b29c78',project(x-.13,y+j/5+.09),project(x+.02,y+j/5+.09));
      line('#ac936d',project(x+w,y+j/5+.09),project(x+w+.14,y+j/5+.09));
    }
    floor(x,y,w,d,0,edge);floor(x+.09,y+.09,w-.18,d-.18,0,inner);
    floor(x+.22,y+.22,w-.44,d-.44,0,'#bca06f');floor(x+.27,y+.27,w-.54,d-.54,0,inner);
    const diamond=(cx:number,cy:number,r:number,sh:string)=>poly(sh,project(cx-r,cy),project(cx,cy-r*.80),project(cx+r,cy),project(cx,cy+r*.8));
    for(let a=x+.68;a<x+w-.3;a+=.56)for(let b=y+.57;b<y+d-.33;b+=.58)diamond(a,b,.09,'#a18160');
    for(let j=1;j<=3;j++){
      const cx=x+w*j/4,cy=y+d/2;diamond(cx,cy,.63,edge);diamond(cx,cy,.51,inner);diamond(cx,cy,.36,edge);diamond(cx,cy,.19,inner);
    }
  };
  const chest=(x:number,y:number,w:number,d:number) => {
    box(x,y,w,d,10,0,'#806143','#45392c','#4b382b');
    box(x-.03,y-.03,w+.06,d+.06,3,10,'#a17e52','#624830','#72543a');
    for(const off of [.18,w-.21]){
      floor(x+off,y,.09,d,13,'#465052');
      poly('#475053',project(x+off,y+d,13),project(x+off+.09,y+d,13),project(x+off+.09,y+d,0),project(x+off,y+d,0));
    }
    const [sx,sy]=project(x+w*.50,y+d,8);pixel(sx-1,sy,3,3,'#b49453');
  };
  const glow = (x:number,y:number,r:number,inner:string) => {
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  };

  c.save(); c.imageSmoothingEnabled=false;
  const backdrop=c.createLinearGradient(0,0,0,386);
  backdrop.addColorStop(0,'#101b21');backdrop.addColorStop(.60,'#202b2c');backdrop.addColorStop(1,'#101a1e');
  c.fillStyle=backdrop;c.fillRect(0,0,640,386);
  glow(308,170,337,'rgba(99,93,68,.23)');
  for(let i=0;i<650;i++){const x=noise()*640,y=noise()*386;pixel(x,y,noise()<.15?2:1,1,noise()<.5?'rgba(208,193,153,.11)':'rgba(0,0,0,.18)');}
  // Cast a low stepped shadow before laying down the raised floor.
  for(let i=5;i>0;i--)poly('rgba(1,9,12,.12)',project(-.12,0,-4-i),project(12+i*.12,0,-5-i),project(12+i*.13,12+i*.13,-6-i),project(0,12+i*.14,-5-i));
  box(0,0,12,12,11,-11,'#71523a','#463c32','#352f2b');
  line('#927657',project(0,12,-2),project(12,12,-2));
  line('#72644f',project(12,0,-2),project(12,12,-2));
  for(let i=0;i<24;i++){
    const x=i*.5;
    let y=-((i*7)%5)*.51;
    while(y<12){
      const a=Math.max(y,0),b=Math.min(12,y+2.58);
      if(b>a){
        const planks=scene==='yard'?['#877956','#93835f','#7d7355','#968663','#807556']:
          scene==='nursery'?['#907c62','#97836b','#8d7964','#95826c','#897660']:
          ['#8e6947','#94704c','#886648','#9b7650','#846345','#916c48'];
        const sh=planks[Math.floor(noise()*planks.length)];
        floor(x,a,.497,b-a,0,sh);
        line('#645440',project(x,a),project(x,b),.68);
        line('#6b5843',project(x,a),project(x+.49,a),.66);
        for(let k=0;k<2;k++) {
          const sx=x+.08+noise()*.32,sy=a+noise()*(b-a),end=Math.min(b,sy+.12+noise()*.8);
          line(noise()<.5?'#ad906a':'#7a634b',project(sx,sy),project(sx,end),.6);
        }
      }
      y+=2.58;
    }
  }
  if(scene==='yard'){
    // A tide basin follows the quay. Hull seen in profile behind the platform.
    const water:Point[]=[[32,168],[278,56],[339,82],[320,112],[56,232],[32,221]];
    poly('#4c7378',...water);
    c.save();c.beginPath();c.moveTo(...water[0]);water.slice(1).forEach(p=>c.lineTo(...p));c.closePath();c.clip();
    for(let i=0;i<400;i++){
      const x=25+noise()*320,y=55+noise()*174;
      line(noise()<.35?'#a0b2a0':noise()<.5?'#6e9291':'#3e666c',[x,y],[x+3+noise()*12,y-1],.9);
    }
    c.restore();
    // Screen-space hull curves, sheer, frames, and three spars.
    const hull:Point[]=[[38,116],[61,107],[78,114],[91,124],[224,95],[241,75],[263,66],[254,99],[229,121],[179,142],[85,161],[59,152]];
    poly('#40382d',...hull);
    c.save();c.beginPath();c.moveTo(...hull[0]);hull.slice(1).forEach(p=>c.lineTo(...p));c.closePath();c.clip();
    for(let j=0;j<9;j++) {
      const y=109+j*6;
      line(j%3?'#9c7147':'#b38c55',[33,y],[84,y+20],2);
      line(j%3?'#916844':'#b18b53',[83,y+20],[222,y-13],2);
      line('#a27e4d',[222,y-13],[266,y-43],2);
    }
    c.restore();
    for(let i=0;i<15;i++){
      const x=85+i*9.2,y=125-i*2.1;
      line('#4a3d2c',[x-4,y+24],[x+2,y-11],3);
      line('#b18e62',[x-5,y+20],[x+1,y-10],1);
    }
    line('#c2a574',[84,125],[227,92],2);
    for(const [mx,my,tall] of [[93,124,62],[147,110,87],[214,95,56]]){
      line('#423d31',[mx,my],[mx-6,my-tall],3);line('#ac9266',[mx-1,my-2],[mx-7,my-tall],1);
      line('#514a3a',[mx-5,my-tall+3],[mx-37,my+7]);line('#716751',[mx-4,my-tall+7],[mx+32,my-8]);
      line('#ae956a',[mx-22,my-tall+19],[mx+9,my-tall+10],2);
    }
    // Timber derrick and pulleys on the far quay.
    for(const [u,v] of [[.6,9.4],[.7,7.5]]){
      line('#4d4635',project(u,v),project(u,v,49),5);
      line('#bb9a65',project(u,v,46),project(u,v,2),1);
    }
    line('#594b34',project(.6,9.45,49),project(-1.6,7.3,65),5);
    line('#a18352',project(.6,9.45,20),project(-.8,7.8,58),3);
    line('#7f7457',project(-1.55,7.35,64),project(-1.55,7.35,28));
    for(let i=0;i<3;i++) box(2+i*.07,.3+i*.18,4.2,.14,3,i*2.5,'#c6a06b','#886b45','#65553e');
    chest(9.7,.2,1.0,.8);
    for(let a=2;a<=11;a+=2)box(a,0,.15,.16,16,0,'#b2986c','#806748','#695740');
  }else{
    for(const side of ['left','right'] as Side[]){
      const light=side==='left',hi=85;
      const stone=scene==='nursery'||scene==='charlton';
      region(side,0,12,0,hi,stone?(light?'#a89272':'#826f58'):(light?'#987856':'#836b50'));
      if(stone){
        for(let j=0;j<8;j++){
          for(let i=-1;i<10;i++){
            const start=i*1.57+(j%2)*.78, a=Math.max(0,start),b=Math.min(12,start+1.57);
            if(b<=a)continue;
            const palette=light?['#aa957a','#a08b70','#ac997e','#b09b7e']:['#86735e','#8f7961','#897560','#927c62'];
            region(side,a+.018,b-.018,j*10+1,j*10+10,palette[Math.floor(noise()*4)]);
            stripe(side,a,j*10+10,b,j*10+10,light?'#c0aa8b':'#a18d73',.75);
          }
        }
      }else{
        for(let j=0;j<320;j++){
          const u=noise()*12,z=noise()*hi;
          stripe(side,u,z,Math.min(12,u+.01+noise()*.065),z+.2,light?'rgba(80,53,33,.16)':'rgba(64,48,35,.18)');
        }
        for(let i=0;i<12;i++)panel(side,i+.04,i+.97,3,22,light);
        region(side,0,12,22,26,light?'#775336':'#60432e');
        stripe(side,0,26,12,26,'#b89266',1);
        for(let i=0;i<=12;i+=3)region(side,Math.max(0,i-.08),Math.min(12,i+.08),26,hi,'#604831');
      }
      region(side,0,12,0,3,light?'#69543e':'#594632');
      region(side,0,12,hi-4,hi+1,light?'#684e38':'#574333');
      stripe(side,0,hi,12,hi,light?'#b59a72':'#9f8768',2);
      stripe(side,0,hi-5,12,hi-5,light?'#907852':'#81694c');
    }
    const bookcase=(s:Side,u:number,v:number,base:number)=>{
      region(s,u,v,base,base+47,'#392f27');
      for(let j=0;j<3;j++){
        const low=base+2+j*15;
        region(s,u-.07,v+.07,low-2,low,'#a17c52');
        let a=u+.08;
        while(a<v-.11){
          const w=.065+noise()*.12, ht=6+noise()*6;
          const cols=['#7d4835','#52615b','#96734b','#81826a','#945947','#66563c','#827059'];
          region(s,a,Math.min(a+w,v-.08),low,low+ht,cols[Math.floor(noise()*cols.length)]);
          if(w>.12){stripe(s,a,low+ht-2,a+w,low+ht-2,'#b79b6c',.75);}
          a+=w+.023;
        }
      }
      region(s,u-.10,v+.10,base+46,base+49,'#ae875b');
      region(s,u-.05,u+.03,base,base+47,'#896847');
      region(s,v-.05,v+.04,base,base+47,'#74563c');
    };
    const hearth=(s:Side,u:number,v:number)=>{
      region(s,u,v,0,39,'#715c48');region(s,u+.14,v-.14,0,35,'#a68e6b');
      region(s,u+.34,v-.34,0,28,'#332b27');region(s,u+.46,v-.46,0,24,'#412e24');
      region(s,u-.18,v+.18,36,40,'#c1a17a');
      const center=(u+v)/2;
      for(let i=0;i<9;i++){
        const a=center-.46+noise()*.9,h=3+noise()*12;
        poly(i%3?'#c77a38':'#edb65d',wall(s,a-.12,1),wall(s,a+.10,1),wall(s,a+.05,h));
      }
      stripe(s,u+.35,1,v-.38,4,'#513e2d',3);
      const fire=wall(s,center,8);glow(fire[0],fire[1],36,'rgba(241,152,65,.13)');
    };
    if(scene==='nursery'){
      window('left',3.5,7.2,28,74,false);banner('left',8.2,10.40,21,76,false);
      banner('right',1.75,4.10,30,79,true);hearth('right',5.7,8.5);
      chest(.32,9.36,1.16,1.20);rug(3.05,3.0,5.9,4.4,false);
    }else if(scene==='study'){
      window('left',2.05,5.9,30,74,false);window('left',7.15,9.1,30,73,false);
      bookcase('right',1.1,4.9,16);banner('right',5.65,7.55,29,78,false);hearth('right',8.2,10.6);
      rug(3.05,3.5,6.25,3.9,false);chest(.35,9.25,.75,1.50);
    }else if(scene==='charlton'){
      window('left',3.4,7.55,26,75,false);
      // A mortised timber frame awaiting plaster, with its carpenter's scaffold.
      for(let u=.2;u<11.8;u+=2.18){
        region('right',u,u+.12,4,78,'#796344');
        stripe('right',u+.07,33,Math.min(11.93,u+1.95),Math.min(72,33+(11.93-u)*20.7),'#9b7e53',3);
        stripe('right',u+.10,33,Math.min(11.96,u+1.98),Math.min(72,33+(11.93-u)*20.7),'#c09b68');
      }
      region('right',.1,11.8,35,39,'#755e41');
      for(const u of [1.5,4.8,8.1]){box(u,.68,.16,.15,48,0,'#bc9c6e','#8e714e','#796143');}
      box(1.25,.28,7.65,.58,3,32,'#ba9b72','#826c4e','#786045');
      for(let i=0;i<3;i++)box(1.5+i*.03,8.8+i*.18,2.4,.13,3,0,'#b99b73','#806747','#705c40');
      chest(9.4,.35,1.3,.75);
      // Fine fallen plaster and sawdust beside the untouched floor.
      for(let i=0;i<55;i++){const p=project(1+noise()*6,.7+noise()*1.25);pixel(p[0],p[1],2,1,'#c0a682');}
    }else if(scene==='stage'){
      // Painted night flats and plush crimson hangings, draped across two walls.
      for(const s of ['left','right'] as Side[]){
        region(s,.12,11.85,12,79,s==='left'?'#344d52':'#30424c');
        for(let j=0;j<55;j++){
          const u=.4+noise()*11.2,z=23+noise()*50;
          const p=wall(s,u,z);pixel(p[0],p[1],1,1,j%4?'#9a9b84':'#d7c58f');
        }
        for(let k=0;k<19;k++){
          const u=k*.63,h=8+noise()*16;
          poly('#3c514b',wall(s,u,13),wall(s,u+.62,13),wall(s,u+.3,13+h));
        }
        for(const center of [1.0,10.2]){
          for(let j=0;j<10;j++){
            const a=center-.54+j*.12;const shades=['#562f37','#6e3440','#88434a','#984c4c','#69363b'];
            poly(shades[j%5],wall(s,a,79),wall(s,a+.14,79),wall(s,center+.06+(a-center)*.35,37),wall(s,a+.17,8+Math.sin(j)*2),wall(s,a,8+Math.sin(j)*2),wall(s,center+(a-center)*.35,37));
          }
          stripe(s,center-.22,37,center+.22,37,'#c4a464',2);
        }
        for(let j=0;j<12;j++){
          const u=j+.02;poly('#82414a',wall(s,u,80),wall(s,u+.99,80),wall(s,u+.83,71),wall(s,u+.48,67),wall(s,u+.14,71));
          stripe(s,u+.14,71,u+.48,67,'#ba985e');stripe(s,u+.48,67,u+.83,71,'#ba985e');
        }
        region(s,0,12,79,83,'#a4814d');
      }
      rug(3,3,6,4.3,true);
      for(let i=1;i<=5;i++){candle(i*2,.20,1);candle(.2,i*2,1);}
    }else{
      window('left',3.4,6.4,33,72,true);banner('right',7,9.3,29,78,true);
      hearth('right',2.6,5.0);rug(4.5,4.4,4.5,3.3,false);
      // Low curtained bed against the window wall with a turned oak canopy.
      const bx=.4,by=7.3,bw=1.8,bd=3.1;
      box(bx,by,bw,bd,8,2,'#796346','#5e4632','#58422e');
      box(bx+.04,by+.06,bw-.08,bd-.12,4,10,'#d0c3a2','#a49676','#96856b');
      floor(bx+.04,by+1,bw-.08,bd-1.07,14,'#697269');
      floor(bx+.2,by+.16,bw-.4,.55,15,'#ded1ae');
      for(const xx of [bx,bx+bw])for(const yy of [by,by+bd]){
        box(xx,yy,.085,.085,52,0,'#a58152','#6c5036','#59432f');
      }
      box(bx-.12,by-.11,bw+.30,bd+.29,3,50,'#84795d','#5c6251','#464f45');
      poly('#536454',project(bx,by+bd,50),project(bx+.48,by+bd,50),project(bx+.26,by+bd,23),project(bx+.35,by+bd,9),project(bx,by+bd,9));
      poly('#637460',project(bx+bw-.46,by,50),project(bx+bw,by,50),project(bx+bw,by,10),project(bx+bw-.26,by,10),project(bx+bw-.13,by,23));
    }
    // Falloff follows the architecture, retaining the relief of the open cutaway.
    c.save();
    const corners=[project(0,0),project(12,0),project(12,12),project(0,12)];
    c.beginPath();c.moveTo(...corners[0]);corners.slice(1).forEach(p=>c.lineTo(...p));c.closePath();c.clip();
    const falloff=c.createLinearGradient(110,165,511,275);
    falloff.addColorStop(0,'rgba(231,191,124,.12)');falloff.addColorStop(.55,'rgba(76,53,42,.04)');falloff.addColorStop(1,'rgba(35,33,34,.22)');
    c.fillStyle=falloff;c.fillRect(50,105,540,255);c.restore();
    // Short slanting patches of leaded daylight extend from the window across boards.
    if(scene!=='stage'){
      const a=scene==='study'?2.1:3.6, size=scene==='sickroom'?2.7:3.2;
      c.save();
      for(let j=0;j<3;j++)for(let k=0;k<2;k++){
        const ya=a+j*size/3, yb=ya+size/3-.08, xa=.65+k*.8, xb=xa+.73;
        poly(scene==='sickroom'?'rgba(172,165,146,.12)':'rgba(244,220,151,.17)',project(xa,ya+.22*xa),project(xb,ya+.22*xb),project(xb,yb+.22*xb),project(xa,yb+.22*xa));
      }
      c.restore();
    }
  }
  c.restore();
}
