/** Each model is a pile of coloured horizontal bitmap slices in its own local
 * coordinates. The software projector turns each slice independently, draws
 * its visible upper surface, then raises the next slice by one screen pixel. */
namespace JacobeanSprites {
  type Paint = string;
  type Layer = { pixels: Uint32Array; left: number; right: number; back: number; front: number };
  type Cached = { bitmap: HTMLCanvasElement; anchorX: number; anchorY: number };
  const side = 96;
  const half = side >> 1;
  const paints = new Map<Paint, number>();
  const sprites = new Map<string, Cached>();
  function color(s: Paint): number {
    let n = paints.get(s);
    if (n === undefined) {
      n = parseInt(s.replace('#', ''), 16);
      paints.set(s, n);
    }
    return n;
  }

  export class Stack {
    layers: Layer[] = [];
    left = 0; right = 0; back = 0; front = 0;
    dot(x: number, y: number, z: number, paint: Paint) {
      x = Math.round(x); y = Math.round(y); z = Math.round(z);
      if (z < 0 || x < -half || x >= half || y < -half || y >= half) return;
      let layer = this.layers[z];
      if (!layer) layer = this.layers[z] = {pixels: new Uint32Array(side*side), left:x, right:x, back:y, front:y};
      layer.pixels[(y+half)*side+x+half] = color(paint);
      layer.left = Math.min(x,layer.left); layer.right = Math.max(x,layer.right);
      layer.back = Math.min(y,layer.back); layer.front = Math.max(y,layer.front);
      this.left=Math.min(x,this.left); this.right=Math.max(x,this.right);
      this.back=Math.min(y,this.back); this.front=Math.max(y,this.front);
    }
    box(x: number, y: number, z: number, w: number, d: number, h: number, p: Paint) {
      for(let k=0;k<h;k++) for(let j=0;j<d;j++) for(let i=0;i<w;i++) this.dot(x+i,y+j,z+k,p);
    }
    oval(x:number,y:number,z:number,rx:number,ry:number,p:Paint) {
      for(let j=Math.ceil(y-ry);j<=Math.floor(y+ry);j++)
        for(let i=Math.ceil(x-rx);i<=Math.floor(x+rx);i++)
          if(((i-x)/rx)**2+((j-y)/ry)**2<=1) this.dot(i,j,z,p);
    }
    drum(x:number,y:number,z:number,rx:number,ry:number,h:number,p:Paint) {
      for(let k=0;k<h;k++) this.oval(x,y,z+k,rx,ry,p);
    }
    line(a:number[],b:number[],p:Paint) {
      const steps=Math.max(1,...a.map((v,i)=>Math.abs(v-b[i])));
      for(let n=0;n<=steps;n++) this.dot(a[0]+(b[0]-a[0])*n/steps,a[1]+(b[1]-a[1])*n/steps,a[2]+(b[2]-a[2])*n/steps,p);
    }
  }

  function bake(m:Stack, angle:number, scale:number):Cached {
    const canvas=document.createElement('canvas');
    const co=Math.cos(angle), si=Math.sin(angle);
    // The x and y coefficients project one rotated world unit onto the floor.
    const ax=.83*(co-si)*scale, bx=.83*(-si-co)*scale;
    const ay=.41*(co+si)*scale, by=.41*(co-si)*scale;
    const det=ax*by-bx*ay;
    function bounds(x0:number,x1:number,y0:number,y1:number,z:number) {
      const xx=[ax*x0+bx*y0,ax*x1+bx*y0,ax*x0+bx*y1,ax*x1+bx*y1];
      const yy=[ay*x0+by*y0,ay*x1+by*y0,ay*x0+by*y1,ay*x1+by*y1].map(v=>v-z*scale);
      return [Math.floor(Math.min(...xx))-1,Math.ceil(Math.max(...xx))+1,Math.floor(Math.min(...yy))-1,Math.ceil(Math.max(...yy))+1];
    }
    const whole=bounds(m.left-2,m.right+2,m.back-2,m.front+2,0);
    const anchorX=2-whole[0], anchorY=Math.ceil(m.layers.length*scale)+3-whole[2];
    canvas.width=whole[1]-whole[0]+5;
    canvas.height=anchorY+whole[3]+4;
    const ctx=canvas.getContext('2d')!;
    const image=ctx.createImageData(canvas.width,canvas.height);
    const bytes=image.data;
    m.layers.forEach((l,z)=>{
      const b=bounds(l.left-.5,l.right+.5,l.back-.5,l.front+.5,z);
      const above=m.layers[z+1];
      for(let sy=b[2];sy<=b[3];sy++) for(let sx=b[0];sx<=b[1];sx++) {
        // Sample the top plane. The second sample fills the vertical face
        // between adjacent raised planes, including one-voxel-thick details.
        for(let face=0;face<2;face++) {
          const dx=sx+.35,dy=sy+.5+z*scale-face*.75*scale;
          const u=Math.round((by*dx-bx*dy)/det), v=Math.round((ax*dy-ay*dx)/det);
          if(u<l.left||u>l.right||v<l.back||v>l.front)continue;
          const ix=(v+half)*side+u+half, fill=l.pixels[ix];
          if(!fill) continue;
          const expX=l.pixels[ix-1]?0:1, expY=l.pixels[ix+side]?0:1;
          const normalU=expX-(l.pixels[ix+1]?0:1);
          const normalV=expY-(l.pixels[ix-side]?0:1);
          const top=!(above&&above.pixels[ix]);
          const light=(top?1.06:.93)-.055*(normalU*ax-normalV*bx)-face*.12;
          const i=((sy+anchorY)*canvas.width+sx+anchorX)*4;
          bytes[i]=(fill>>16)*light;bytes[i+1]=((fill>>8)&255)*light;bytes[i+2]=(fill&255)*light;bytes[i+3]=255;
          break;
        }
      }
    });
    ctx.putImageData(image,0,0);
    return {bitmap:canvas,anchorX,anchorY};
  }

  type Clothes={cloth:string;light:string;trim:string;hair:string;skin:string;hat?:string;skirt?:boolean;beard?:boolean};
  const noble={cloth:'713a3d',light:'a95048',trim:'e5b86d',hair:'a45930',skin:'dfaa7f'};
  const people:Record<string,Clothes>={
    henry:noble, elizabeth:{cloth:'365469',light:'577b8c',trim:'d3ab64',hair:'975333',skin:'e3b38b',skirt:true},
    james:{cloth:'412e43',light:'644454',trim:'d3a852',hair:'654335',skin:'d19b7c',hat:'302734',beard:true},
    newton:{cloth:'373c40',light:'5a5d56',trim:'8c745b',hair:'847a68',skin:'d0a581',hat:'383631',beard:true},
    courier:{cloth:'64563e',light:'917a4f',trim:'936f45',hair:'593d2b',skin:'bd835e',hat:'584636'},
    clerk:{cloth:'394c51',light:'587079',trim:'99845c',hair:'59473b',skin:'d4a384',hat:'373e45'},
    charles:{cloth:'515672',light:'6d7796',trim:'c0a36a',hair:'996337',skin:'e2af89'},
    anne:{cloth:'64374d',light:'995773',trim:'dcb765',hair:'a97b4c',skin:'e3b697',skirt:true},
    pett:{cloth:'485d58',light:'63847a',trim:'967d56',hair:'684c3d',skin:'ba8a67',beard:true},
    joiner:{cloth:'926741',light:'b28759',trim:'775039',hair:'6c4431',skin:'cf986c',hat:'705045'},
    stagehand:{cloth:'444756',light:'686676',trim:'9b855b',hair:'463b35',skin:'bf926f',hat:'594537'}
  };
  function figure(role:string,swing:number) {
    const m=new Stack(), p=people[role]||people.clerk;
    const royal=['henry','james','elizabeth','anne','charles'].includes(role);
    const labour=['courier','pett','joiner','stagehand'].includes(role);
    for(const s of [-1,1]) {
      const stride=swing*s;
      m.drum(stride+1,s*3,0,3.1,1.9,2,'322d2d');
      m.drum(stride+2,s*3,2,2,1.65,1,'57453b');
      m.drum(stride*.65,s*3,3,1.55,1.5,5,labour?'785941':'a89b89');
      m.drum(stride*.35,s*3,8,2,1.7,3,labour?'785941':'a89b89');
      m.drum(0,s*3,11,3.1,2.65,4,p.cloth);
      m.oval(0,s*3,11,2.9,2.3,p.trim);
    }
    if(p.skirt) {
      for(let z=2;z<19;z++){
        const r=1-(z-2)/20;
        m.oval(-.4,0,z,3.2+3*r,3.6+5*r,z===3||z===5?p.trim:p.cloth);
        if(z>5)m.line([3+2*r,-2*r,z],[3+2*r,2*r,z],p.light);
      }
    } else {
      for(let z=14;z<19;z++) {
        m.oval(0,0,z,3.5,5.1,z===16?'403331':p.cloth);
        if(z===16)m.box(3,-1,z,1,2,1,p.trim);
      }
    }
    // Taper the doublet, then add cuffs, slashed sleeves and upright buttons.
    for(let z=18;z<28;z++) {
      const r=4+Math.sin((z-18)/10*Math.PI)*1.18;
      m.oval(0,0,z,3.4,r,p.cloth);
      if(z%3===1)m.dot(3,0,z,p.trim);
      if(royal&&z%2===0){m.dot(3,2,z,p.light);m.dot(3,-2,z,p.light);}
    }
    for(const s of [-1,1]) {
      const arm=-s*swing*.62;
      for(let z=23;z<=27;z++)m.oval(-.2,s*4.9,z,2.8,2,z===24?p.light:p.cloth);
      m.drum(arm*.5,s*5.4,19,1.65,1.6,5,p.cloth);
      m.oval(arm,s*5.3,19,1.85,1.7,'ddcbb3');
      m.drum(arm+.3,s*5.4,16,1.5,1.3,3,p.skin);
    }
    m.drum(0,0,27,1.65,1.65,2,p.skin);
    m.oval(.3,0,27,3.8,4.4,'bda993');
    m.oval(.4,0,28,3.7,4.1,labour?'cdbda2':'f3e6c8');
    if(royal||role==='newton')for(const s of [-1,1])m.box(2,s*2,27,2,1,1,'eee1c4');
    for(let z=29;z<=35;z++) {
      const r=(z===29?2.3:z===35?2.65:3.3);
      m.oval(.2,0,z,r,r,p.skin);
      m.box(-2,-2,z,2,5,1,p.hair);
      if(z>=32){m.dot(0,-3,z,p.hair);m.dot(0,3,z,p.hair);}
    }
    m.dot(4,0,32,p.skin);m.dot(4,0,31,'c68d69');
    for(const s of [-1,1]) {
      m.dot(3,s*2,33,'453229');m.dot(3,s*2,34,p.hair);
      m.dot(0,s*3,31,p.skin);
    }
    if(p.beard){m.oval(1,0,29,2.5,2.65,p.hair);m.dot(2,0,28,p.hair);m.dot(3,0,30,p.hair);}
    m.oval(-.4,0,35,3.65,3.55,p.hair);m.oval(-.7,0,36,3.15,3.2,p.hair);
    if(role==='henry'||p.skirt)for(const s of [-1,1]){
      m.box(-2,s*3,30,2,1,5,p.hair);m.dot(-1,s*3,35,'bf8050');
    }
    if(p.skirt)m.drum(-3,0,33,2.5,2.6,4,p.hair);
    if(p.hat){
      m.oval(-.4,0,35,4.85,4.35,p.hat);
      m.drum(-.6,0,36,3.4,3.5,2,p.hat);
      if(role==='james'){m.oval(-.8,0,37,3.6,3.55,p.trim);m.oval(-.8,0,38,3,3,p.hat);m.line([-2,-2,36],[-3,-4,40],'d5c1a3');}
    }
    if(role==='courier'){
      for(let z=18;z<28;z++)m.dot(3,Math.round((z-22)*.7),z,'aa7c49');
      m.box(-1,5,14,4,3,5,'735038');m.box(1,6,17,2,2,1,'c19a6f');
    }
    if(role==='pett'||role==='joiner')m.box(3,-2,14,1,5,9,'947452');
    return m;
  }

  const oak='785033',edge='b18a5b',dark='4e362a',wood='916a47',iron='545452',brass='d1a85a';
  function planks(m:Stack,x:number,y:number,z:number,w:number,d:number,paint:string) {
    m.box(x,y,z,w,d,2,paint);
    for(let j=1;j<d;j+=5){
      m.line([x+1,y+j,z+2],[x+w-2,y+j,z+2],wood);
      m.line([x+4+(j%3),y+j+1,z+2],[x+Math.floor(w*.6),y+j+1,z+2],paint);
    }
  }
  function legs(m:Stack,w:number,d:number,h:number) {
    for(const x of [-w,w])for(const y of [-d,d]){
      m.box(x-1,y-1,0,3,3,h,dark);
      m.box(x-2,y-2,2,4,4,2,oak);m.box(x-2,y-2,h-5,4,4,3,wood);
    }
  }
  function table(m:Stack,w:number,d:number,h:number) {
    legs(m,w-3,d-3,h);
    m.box(-w+1,-d+1,h-4,w*2-1,d*2-1,4,oak);
    planks(m,-w,-d,h,w*2+1,d*2+1,edge);
  }
  function ship(m:Stack,z:number) {
    for(let k=0;k<5;k++) {
      for(let x=-13;x<=13;x++) {
        const radius=Math.max(.1,(1-Math.abs(x)/14)*(1.6+k*.65));
        m.box(x,-Math.floor(radius),z+k,1,2*Math.floor(radius)+1,1,k===3?brass:k===4?wood:dark);
      }
    }
    m.box(-8,-2,z+5,5,5,2,oak);m.line([8,0,z+4],[17,0,z+8],edge);
    for(const [x,h] of [[-7,10],[1,15],[7,9]]){
      m.line([x,0,z+3],[x,0,z+h],dark);m.line([x,-4,z+h-3],[x,4,z+h-3],wood);
      for(let k=0;k<4;k++)m.box(x+Math.round(Math.sin(k*.9)),-3,z+h-4-k,1,7,1,k%3?'d7c49e':'ebd8ae');
      m.line([x,0,z+h-1],[x-5,0,z+4],'93867a');
    }
  }
  function furniture(kind:string):Stack {
    const m=new Stack();
    switch(kind){
      case 'bed':
        legs(m,20,10,6);m.box(-22,-12,6,45,25,3,oak);m.box(-21,-11,9,42,23,3,'d9ccac');
        m.box(-20,-11,12,28,23,2,'79464b');m.box(4,-11,13,2,23,1,'c09068');
        m.box(11,-8,12,7,17,3,'efe0c4');
        for(const x of [-22,21])for(const y of [-12,12]){
          m.box(x-1,y-1,6,3,3,x>0?26:13,dark);m.drum(x,y,x>0?32:19,2,2,2,edge);
        }
        m.box(20,-11,10,2,23,15,oak);m.box(20,-11,25,3,23,2,edge);break;
      case 'scenery':
        table(m,19,8,6);
        for(const s of [-1,1])m.box(s*15,-4,8,3,4,25,dark);
        m.box(-16,-4,31,34,3,3,edge);
        for(let i=-14;i<=14;i++)for(let z=10;z<=30;z++){
          const peak=15+Math.floor(6*Math.abs(Math.sin(i*.19)));
          m.dot(i,-3,z,z>peak?'678286':z>peak-3?'8b9a87':'425d55');
        }
        break;
      case 'desk':case 'workbench':case 'model':case 'table':{
        const w=kind==='workbench'?22:kind==='model'?16:19,d=kind==='model'?8:10;
        table(m,w,d,14);
        if(kind==='desk'){
          m.box(-11,-6,17,12,8,1,'e2d1a7');m.box(-12,-5,18,12,7,1,'f0dbac');
          for(let j=0;j<3;j++)m.line([-10,-4+j*2,19],[-4+j%2,-4+j*2,19],'aa916b');
          m.box(6,-5,17,6,8,2,'75443a');m.box(6,-5,18,6,1,1,brass);
          m.drum(9,5,17,1.9,1.9,3,'333b39');m.line([9,5,19],[12,4,25],'e2d7bd');
          m.drum(-13,7,17,2.2,2.2,1,brass);m.drum(-13,7,18,1.4,1.4,5,'e5c69b');m.dot(-13,7,23,'ffe598');
        }else if(kind==='model')ship(m,17);
        else if(kind==='workbench'){
          m.box(-18,-5,17,28,4,2,'c19564');m.box(-18,1,17,22,3,2,'b78c61');
          m.line([11,-4,17],[13,5,17],dark);m.box(10,-5,18,6,3,2,iron);
          for(let i=0;i<5;i++)m.dot(-7+i*3,6-(i%2),17,edge);
        }
        break;
      }
      case 'chair':
        legs(m,5,5,9);m.box(-7,-7,9,15,15,2,oak);m.box(-5,-5,11,12,12,2,'824746');
        for(const j of [-6,6])m.box(-7,j-1,10,2,3,17,oak);
        m.box(-7,-6,18,2,14,6,'805041');m.box(-7,-7,25,3,15,2,edge);break;
      case 'lectern':
        m.box(-6,-6,0,13,13,2,dark);m.box(-2,-2,2,5,5,16,oak);m.box(-6,-5,15,13,11,2,wood);
        for(let x=-7;x<=7;x++){
          const z=21-Math.floor((x+7)/4);
          m.box(x,-8,z,1,17,2,edge);
          if(Math.abs(x)<6)m.box(x,-6,z+2,1,13,1,'e1cfad');
        }
        break;
      case 'crate':case 'trunk':case 'chest':default:{
        const w=kind==='crate'?9:14,d=kind==='crate'?9:8,h=kind==='crate'?15:12;
        planks(m,-w,-d,0,w*2+1,d*2+1,wood);
        m.box(-w,-d,2,w*2+1,d*2+1,h-3,oak);
        for(let z=3;z<h-1;z+=4)m.box(-w,-d,z,w*2+1,d*2+1,1,wood);
        planks(m,-w,-d,h-1,w*2+1,d*2+1,wood);
        if(kind==='crate'){
          for(const x of [-w,w-2])m.box(x,-d,0,3,d*2+1,h+2,edge);
          m.line([-w+2,d,2],[w-2,d,h-2],edge);
        }else{
          for(const x of [-w+4,w-5])m.box(x,-d,0,2,d*2+1,h+2,iron);
          m.box(-1,d,7,3,1,4,brass);
        }
      }
    }
    return m;
  }

  function paintAt(c:CanvasRenderingContext2D,x:number,y:number,key:string,create:()=>Cached,shadowWidth:number) {
    let sprite=sprites.get(key);
    if(!sprite){
      sprite=create();sprites.set(key,sprite);
      if(sprites.size>320){const first=sprites.keys().next();if(!first.done)sprites.delete(first.value);}
    }
    c.save();c.fillStyle='rgba(30,24,26,0.24)';c.beginPath();
    c.ellipse(Math.round(x+1),Math.round(y+1),shadowWidth,shadowWidth*.36,0,0,Math.PI*2);c.fill();
    c.imageSmoothingEnabled=false;c.drawImage(sprite.bitmap,Math.round(x-sprite.anchorX),Math.round(y-sprite.anchorY));c.restore();
  }
  export function person(c:CanvasRenderingContext2D,x:number,y:number,role:string,facing:number,step:number,age:number) {
    const yaw=((Math.round(facing/(Math.PI*2)*16)%16)+16)%16;
    const travel=Math.round(Math.sin(step)*3);
    const scale=role==='henry'?(age<11?.76:age<15?.86:.97):role==='charles'?.76:role==='elizabeth'&&age<14?.88:1;
    const key='p/'+role+'/'+scale+'/'+yaw+'/'+travel;
    paintAt(c,x,y,key,()=>bake(figure(role,travel),yaw*Math.PI/8,scale),6.5*scale);
  }
  export function prop(c:CanvasRenderingContext2D,x:number,y:number,kind:string){
    paintAt(c,x,y,'f/'+kind,()=>bake(furniture(kind),0,1),kind==='chair'?8:kind==='bed'?24:16);
  }
}
function drawFigure(c:CanvasRenderingContext2D,x:number,y:number,role:string,facing:number,step:number,age:number):void {
  JacobeanSprites.person(c,x,y,role,facing,step,age);
}
function drawFurniture(c:CanvasRenderingContext2D,x:number,y:number,kind:string):void {
  JacobeanSprites.prop(c,x,y,kind);
}
