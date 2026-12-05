/* Local-only mathematics and SVG experiments. No network or dependencies. */
(function () {
  'use strict';
  const pi = Math.PI, EPS = 1e-9;
  const colors = {teal:'#137b88',orange:'#b26631',purple:'#8262ae',gray:'#9baabc',ink:'#26475f'};
  const add=(a,b)=>a.map((v,i)=>v+b[i]);
  const scale=(a,s)=>a.map(v=>v*s);
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const norm=a=>Math.hypot(...a);
  const apply=(A,x)=>A.map(r=>dot(r,x));
  const multiply=(A,B)=>A.map(r=>B[0].map((_,j)=>r.reduce((s,v,k)=>s+v*B[k][j],0)));
  const rotate=a=>{const t=a*pi/180;return [[Math.cos(t),-Math.sin(t)],[Math.sin(t),Math.cos(t)]];};
  const transpose=A=>A[0].map((_,j)=>A.map(r=>r[j]));
  const fmt=(x,d=2)=>Math.abs(x)<Math.pow(10,-d)/2?'0':Number(x.toFixed(d)).toString();
  const vector=x=>'('+x.map(v=>fmt(v)).join(', ')+')';
  const matrix=A=>'<span class="matrix" style="grid-template-columns:repeat(2,1fr)">'+A.flat().map(v=>'<span>'+fmt(v)+'</span>').join('')+'</span>';
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function determinant(p){const A=[[p.a,p.b],[p.c,p.d]],det=p.a*p.d-p.b*p.c;return {A,det,area:Math.abs(det),u:[p.a,p.c],v:[p.b,p.d]};}
  function composition(p){const A=rotate(p.angle),B=[[1,p.shear],[0,1]],x=[1,1],t=p.stage;
    const left=t<=1?apply([[1,p.shear*t],[0,1]],x):apply(rotate(p.angle*(t-1)),apply(B,x));
    const right=t<=1?apply(rotate(p.angle*t),x):apply([[1,p.shear*(t-1)],[0,1]],apply(A,x));
    const ab=apply(A,apply(B,x)),ba=apply(B,apply(A,x));return {A,B,x,left,right,ab,ba,difference:norm(add(ab,scale(ba,-1)))};}
  function gram(p){const u=[2,1],v=[p.vx,p.vy],coefficient=dot(u,v)/dot(u,u),projection=scale(u,coefficient),residual=add(v,scale(projection,-1)),current=add(v,scale(projection,-p.stage));return {u,v,coefficient,projection,residual,current,orthogonality:dot(u,current),length:norm(residual),q1:scale(u,1/norm(u)),q2:norm(residual)>EPS?scale(residual,1/norm(residual)):null};}
  function dynamics(p){const Q=rotate(30),qt=transpose(Q),x0=[1,1],c=apply(qt,x0),A=multiply(multiply(Q,[[p.l1,0],[0,p.l2]]),qt),points=[];
    for(let k=0;k<=12;k++)points.push(apply(Q,[c[0]*Math.pow(p.l1,k),c[1]*Math.pow(p.l2,k)]));
    return {A,points,current:points[Math.round(p.n)],radius:Math.max(Math.abs(p.l1),Math.abs(p.l2)),bound:Math.max(2,...points.map(norm))*1.12,Q};}
  function quadratic(p){const Q=rotate(p.rotation),x=apply(rotate(p.angle),[1,0]),y=apply(transpose(Q),x),q=p.l1*y[0]*y[0]+p.l2*y[1]*y[1],lo=Math.min(p.l1,p.l2),hi=Math.max(p.l1,p.l2);let kind='不定型';
    if(lo>EPS)kind='正定型';else if(hi<-EPS)kind='负定型';else if(Math.abs(lo)<EPS&&Math.abs(hi)<EPS)kind='零型';else if(lo>=-EPS)kind='半正定型（非正定）';else if(hi<=EPS)kind='半负定型（非负定）';
    return {x,y,q,lo,hi,kind,A:multiply(multiply(Q,[[p.l1,0],[0,p.l2]]),transpose(Q))};}
  function svd(p){const s2=p.s1*p.ratio,S=[[p.s1,0],[0,s2]],Vt=rotate(-p.v),U=rotate(p.u),A=multiply(multiply(U,S),Vt),t=p.stage;let M;
    if(t<=1)M=rotate(-p.v*t);else if(t<=2)M=multiply([[1+(p.s1-1)*(t-1),0],[0,1+(s2-1)*(t-1)]],Vt);else M=multiply(multiply(rotate(p.u*(t-2)),S),Vt);
    return {s2,S,A,M,rank:s2<EPS?1:2,area:p.s1*s2};}
  function markov(p){const values=[p.initial];for(let n=1;n<=30;n++)values.push((1-p.p)*values[n-1]+p.q*(1-values[n-1]));const steady=p.p+p.q>EPS?p.q/(p.p+p.q):null;return {values,current:values[Math.round(p.n)],steady,factor:1-p.p-p.q,P:[[1-p.p,p.q],[p.p,1-p.q]]};}
  function convex(p){const a=p.alpha,b=p.beta,c=1-a-b,A=[-2,-1],B=[2,-1],C=[0,2],point=add(add(scale(A,a),scale(B,b)),scale(C,c));return {A,B,C,weights:[a,b,c],point,inside:Math.min(a,b,c)>=-EPS,boundary:Math.min(a,b,c)>=-EPS&&Math.min(Math.abs(a),Math.abs(b),Math.abs(c))<EPS};}
  const math={add,scale,dot,norm,apply,multiply,rotate,transpose,determinant,composition,gram,dynamics,quadratic,svd,markov,convex};
  if(typeof module!=='undefined'&&module.exports)module.exports=math;
  if(typeof document==='undefined')return;
  const compact=window.matchMedia('(max-width: 600px)');

  function text(x,y,s,color=colors.ink,size=13,anchor='start'){return `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}">${s}</text>`;}
  function path(points,color,width=2,fill='none',extra=''){return `<path d="${points.map((p,i)=>(i?'L':'M')+p.map(v=>fmt(v,3)).join(',')).join(' ')}" fill="${fill}" stroke="${color}" stroke-width="${width}" ${extra}/>`;}
  function circle(x,y,r,color,extra=''){return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" ${extra}/>`;}
  function arrow(a,b,color,width=2.6,dashed=false){const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);if(length<.1)return circle(b[0],b[1],3.5,color);const ux=dx/length,uy=dy/length,h=Math.min(10,length*.38);return path([a,b],color,width,'none',dashed?'stroke-dasharray="5 4"':'')+`<polygon points="${b.join(',')} ${[b[0]-h*ux+4*uy,b[1]-h*uy-4*ux].join(',')} ${[b[0]-h*ux-4*uy,b[1]-h*uy+4*ux].join(',')}" fill="${color}"/>`;}
  function plane(radius=4,ox=340,oy=171,height=270){if(compact.matches)ox=180;const right=compact.matches?344:650,left=compact.matches?16:28,factor=height/(2*radius),point=p=>[ox+p[0]*factor,oy-p[1]*factor],zero=point([0,0]);
    let svg='';const step=radius<=4?1:radius<=8?2:radius<=16?5:10;
    for(let x=-Math.floor((ox-left)/factor/step)*step;x<=(right-ox)/factor;x+=step){const px=point([x,0])[0];svg+=path([[px,30],[px,306]],'#e0e7ef',1);if(x!==0&&Math.abs(x%(2*step))<EPS)svg+=text(px,oy+17,fmt(x), '#71859a',compact.matches?12:10,'middle');}
    for(let y=-Math.floor(radius/step)*step;y<=radius;y+=step){const py=point([0,y])[1];if(py<30||py>306)continue;svg+=path([[left,py],[right,py]],'#e0e7ef',1);if(y!==0)svg+=text(ox-9,py+4,fmt(y),'#71859a',compact.matches?12:10,'end');}
    svg+=path([[left,oy],[right,oy]],'#91a6bc',1.2)+path([[ox,30],[ox,306]],'#91a6bc',1.2)+text(ox-9,oy+17,'0','#71859a',compact.matches?12:10,'end')+text(right,oy-8,'x','#6b8095',12,'end')+text(ox+9,31,'y','#6b8095',12);
    return {point,zero,svg,vec:(v,color,label,from=[0,0],dashed=false)=>{const a=point(from),b=point(v);return arrow(a,b,color,2.5,dashed)+(label?text(clamp(b[0]+9,left+4,compact.matches?275:600),clamp(b[1]-8,38,302),label,color,13):'');},poly:(pts,color,opacity=.12)=>path([...pts,pts[0]].map(point),color,2,color,`fill-opacity="${opacity}"`)};
  }
  function plotHeader(s){return compact.matches?'':text(26,21,s,'#567087',12);}
  const renderers={
    determinant(p){const m=determinant(p),g=plane(4.1),sum=add(m.u,m.v),orientation=m.det>EPS?'正向（逆时针）':m.det<-EPS?'反向（顺时针）':'退化为线段或点';
      return [g.svg+plotHeader('两列向量围成的有向面积')+g.poly([[0,0],[1,0],[1,1],[0,1]],colors.gray,.07)+g.poly([[0,0],m.u,sum,m.v],m.det<0?colors.orange:colors.teal,.18)+g.vec(m.u,colors.teal,'u')+g.vec(m.v,colors.orange,'v')+text(compact.matches?18:32,323,(compact.matches?'彩色面积 = ':'原单位正方形面积 = 1；彩色区域面积 = ')+fmt(m.area),'#506f87',12),`A = ${matrix(m.A)} <b>det A = ${fmt(m.det)}；面积 = ${fmt(m.area)}</b><br>${orientation}。${Math.abs(m.det)<EPS?'<span class="exp-warning">两列相关，矩阵不可逆。</span>':'面积缩放倍数为 '+fmt(m.area)+'；矩阵可逆。'}`];
    },
    composition(p){const m=composition(p),g=plane(4.6),bx=apply(m.B,m.x),ax=apply(m.A,m.x);let svg=g.svg+plotHeader(p.stage<1?'第 1 步：两种顺序分别做第一种变换':p.stage<2?'第 2 步：对第一步结果执行另一变换':'完成两次变换：比较两个终点');
      svg+=g.vec(m.x,colors.gray,'x')+path([g.point(m.x),g.point(bx),g.point(m.ab)],colors.teal,1.3,'none','stroke-dasharray="5 4"')+path([g.point(m.x),g.point(ax),g.point(m.ba)],colors.orange,1.3,'none','stroke-dasharray="5 4"')+g.vec(m.left,colors.teal,'先 B 后 A')+g.vec(m.right,colors.orange,'先 A 后 B');
      return [svg,`A（旋转）= ${matrix(m.A)} B（剪切）= ${matrix(m.B)}<br><b>最终 ABx = ${vector(m.ab)}，BAx = ${vector(m.ba)}</b><br>两终点的距离 = ${fmt(m.difference,3)}。${m.difference>EPS?'这个向量已经证明两矩阵不相等。':'此样本终点重合；是否交换还需检查矩阵整体。'}`];
    },
    'gram-schmidt'(p){const m=gram(p),g=plane(4.4);let svg=g.svg+plotHeader('先减去投影，再检查能否单位化')+g.vec(m.u,colors.teal,'u = (2,1)')+g.vec(m.v,colors.orange,'v')+g.vec(m.projection,colors.gray,'投影', [0,0],true)+g.vec(m.current,colors.purple,'当前剩余')+path([g.point(m.v),g.point(m.current)],colors.orange,1.5,'none','stroke-dasharray="4 4"');
      if(p.stage>.999&&m.length>EPS){const q1=scale(m.q1,.22),q2=scale(m.q2,.22);svg+=path([g.point(q1),g.point(add(q1,q2)),g.point(q2)],colors.gray,1.4);}
      return [svg,`投影系数 = ${fmt(m.coefficient)}；完整残差 r = ${vector(m.residual)}<br><b>当前点积 u·剩余 = ${fmt(m.orthogonality,3)}；‖r‖ = ${fmt(m.length,3)}</b><br>${m.q2?'完成后：q₁ = '+vector(m.q1)+'，q₂ = '+vector(m.q2):'<span class="exp-warning">r = 0，第二个向量没有增加新方向，不能除以零来单位化。</span>'}`];
    },
    dynamics(p){const m=dynamics(p),g=plane(m.bound),n=Math.round(p.n);let svg=g.svg+plotHeader('离散轨迹 x₀ → x₁ → … → xₙ；虚线是特征方向');
      const q1=apply(m.Q,[m.bound,0]),q2=apply(m.Q,[0,m.bound]);svg+=path([g.point(scale(q1,-1)),g.point(q1)],colors.gray,1.5,'none','stroke-dasharray="5 5"')+path([g.point(scale(q2,-1)),g.point(q2)],colors.gray,1.5,'none','stroke-dasharray="5 5"');
      svg+=path(m.points.slice(0,n+1).map(g.point),colors.teal,2.2);m.points.slice(0,n+1).forEach((v,k)=>{const t=g.point(v);svg+=circle(t[0],t[1],k===n?5:2.8,k===n?colors.orange:colors.teal);if(k===0||k===n)svg+=text(t[0]+8,t[1]-7,'x'+k,k===n?colors.orange:colors.teal,12);});
      let status=m.radius<1-EPS?'两个方向都衰减，所有初值都趋于零。':m.radius>1+EPS?'存在增长方向；本例初值在该方向上有非零分量。':'处于边界：有分量不衰减，负特征值可能产生往复。';
      return [svg,`A = ${matrix(m.A)} <b>x<sub>${n}</sub> = ${vector(m.current)}</b><br>‖x<sub>${n}</sub>‖ = ${fmt(norm(m.current),3)}；最大特征值模 = ${fmt(m.radius)}。${status}`];
    },
    quadratic(p){const m=quadratic(p),small=compact.matches,cx=small?180:174,cy=small?150:169,r=small?100:105,point=v=>[cx+r*v[0],cy-r*v[1]],Q=rotate(p.rotation);let svg=plotHeader('左：单位圆上的方向　右：完整一圈的 q(φ)');
      svg+=path([[40,cy],[small?320:305,cy]],'#c1cfde',1)+path([[cx,30],[cx,small?275:298]],'#c1cfde',1)+circle(cx,cy,r,'none',`stroke="#bdcddd" stroke-width="1.5"`);
      [0,1].forEach(i=>{const v=apply(Q,i?[0,1]:[1,0]),a=point(scale(v,-1.16)),b=point(scale(v,1.16));svg+=path([a,b],colors.gray,1.3,'none','stroke-dasharray="5 4"')+text(b[0]+5,b[1],i?'λ₂':'λ₁',colors.gray,12);});
      svg+=arrow([cx,cy],point(m.x),colors.teal,3)+circle(...point(m.x),5,colors.teal)+text(small?72:68,small?291:316,'‖x‖ = 1；主轴旋转 '+fmt(p.rotation)+'°','#567087',12);
      const gx=small?45:365,gy=small?433:172,w=small?270:280,sy=52,to=(a,q)=>[gx+w*a/360,gy-sy*q];
      [-2,-1,0,1,2].forEach(y=>{const yy=to(0,y)[1];svg+=path([[gx,yy],[gx+w,yy]],y===0?'#91a6bc':'#e0e7ef',1)+text(gx-7,yy+4,fmt(y),'#71859a',small?12:10,'end');});
      [0,90,180,270,360].forEach(a=>{const xx=to(a,0)[0];svg+=text(xx,small?565:300,a+'°','#71859a',small?12:10,'middle');});
      const samples=[];for(let a=0;a<=360;a+=3){const t=(a-p.rotation)*pi/180;samples.push(to(a,p.l1*Math.cos(t)**2+p.l2*Math.sin(t)**2));}
      if(small)svg+=text(180,319,'q(φ)：转一圈的取值',colors.purple,13,'middle');
      svg+=path(samples,colors.purple,2.5)+path([to(p.angle,-2.2),to(p.angle,2.2)],colors.orange,1,'none','stroke-dasharray="4 4"')+circle(...to(p.angle,m.q),5,colors.orange);
      return [svg,`<b>q(x) = ${fmt(m.q,3)}；类型：${m.kind}</b><br>单位圆上最小值 = ${fmt(m.lo)}，最大值 = ${fmt(m.hi)}。当前主轴坐标 y = ${vector(m.y)}。<br>A = ${matrix(m.A)}`];
    },
    svd(p){const m=svd(p),g=plane(4.8);let svg=g.svg+plotHeader(p.stage<1?'第一步：Vᵀ 对齐输入方向':p.stage<2?'第二步：Σ 沿坐标轴拉伸':p.stage<3?'第三步：U 旋转到输出方向':'完成：A = UΣVᵀ');const ring=[];for(let i=0;i<=90;i++)ring.push([Math.cos(2*pi*i/90),Math.sin(2*pi*i/90)]);
      const e1=apply(m.M,[1,0]),e2=apply(m.M,[0,1]);
      svg+=path(ring.map(g.point),colors.gray,1.4,'none','stroke-dasharray="5 3"')+g.poly([[-1,-1],[1,-1],[1,1],[-1,1]],colors.gray,.04)+path(ring.map(v=>g.point(apply(m.M,v))),colors.teal,2.4)+g.poly([[-1,-1],[1,-1],[1,1],[-1,1]].map(v=>apply(m.M,v)),colors.teal,.09)+g.vec(e1,colors.orange,compact.matches?'':'e₁ 的像')+g.vec(e2,colors.purple,compact.matches?'':'e₂ 的像');
      if(compact.matches){const a=g.point(e1),b=g.point(e2);svg+=text(clamp(a[0]+10,25,325),clamp(a[1]+17,35,303),'e₁像',colors.orange,13)+text(clamp(b[0]+8,25,325),clamp(b[1]-13,35,303),'e₂像',colors.purple,13);}
      return [svg,`<b>σ₁ = ${fmt(p.s1)}，σ₂ = ${fmt(m.s2)}；最终秩 = ${m.rank}</b><br>最终矩阵 A = ${matrix(m.A)}；面积缩放 = σ₁σ₂ = ${fmt(m.area)}。<br>${m.rank===1?'<span class="exp-warning">第二奇异值为零，单位圆被压成线段。</span>':'两条主轴都有非零长度，变换可逆。'}`];
    },
    markov(p){const m=markov(p),n=Math.round(p.n),small=compact.matches;let svg=plotHeader('上：两状态间的转移　下：处于 A 的概率随步数变化');
      const ax=small?82:150,bx=small?278:530,cy=small?77:89,rr=small?35:41;
      svg+=circle(ax,cy,rr,colors.teal)+circle(bx,cy,rr,colors.orange)+text(ax,cy-2,'状态 A','#fff',small?14:16,'middle')+text(ax,cy+18,fmt(m.current*100,1)+'%','#fff',14,'middle')+text(bx,cy-2,'状态 B','#fff',small?14:16,'middle')+text(bx,cy+18,fmt((1-m.current)*100,1)+'%','#fff',14,'middle');
      svg+=arrow([ax+rr+8,cy-22],[bx-rr-8,cy-22],colors.teal,2)+text((ax+bx)/2,cy-31,'p = '+fmt(p.p),colors.teal,13,'middle')+arrow([bx-rr-8,cy+23],[ax+rr+8,cy+23],colors.orange,2)+text((ax+bx)/2,cy+43,'q = '+fmt(p.q),colors.orange,13,'middle');
      if(small)svg+=text(ax,136,'留 A: '+fmt(1-p.p),'#60788e',12,'middle')+text(bx,136,'留 B: '+fmt(1-p.q),'#60788e',12,'middle');
      else svg+=text(86,91,'留 A: '+fmt(1-p.p),'#60788e',11,'end')+text(594,91,'留 B: '+fmt(1-p.q),'#60788e',11);
      const plot=(i,a)=>[small?35+i*9.65:58+i*18.8,(small?304:289)-a*123];[0,.5,1].forEach(a=>{svg+=path([plot(0,a),plot(30,a)],'#dde6ef',1)+text(small?27:49,plot(0,a)[1]+4,fmt(a),'#71859a',small?12:10,'end');});[0,5,10,15,20,25,30].forEach(i=>{svg+=text(plot(i,0)[0],small?324:308,i.toString(),'#71859a',small?12:10,'middle');});
      if(m.steady!==null)svg+=path([plot(0,m.steady),plot(30,m.steady)],colors.purple,1.5,'none','stroke-dasharray="5 4"');
      svg+=path(m.values.slice(0,n+1).map((a,i)=>plot(i,a)),colors.teal,2.5);m.values.slice(0,n+1).forEach((a,i)=>{svg+=circle(...plot(i,a),i===n?4:2,colors.teal);});svg+=text(small?329:635,small?347:321,'步数 n','#61798e',12,'end');
      let status=m.steady===null?'没有流动：所有初始分布都保持不变。':Math.abs(m.factor+1)<EPS?'每步互换：一般初值不收敛；各占一半的初值恰好固定。':'误差因子 '+fmt(m.factor)+'，绝对值小于 1，因此趋于稳态。';
      return [svg,`P = ${matrix(m.P)} <b>第 ${n} 步：A = ${fmt(m.current,4)}，B = ${fmt(1-m.current,4)}</b><br>总概率 = 1；${m.steady===null?'稳态不唯一':'A 的稳态概率 = '+fmt(m.steady,4)}。${status}`];
    },
    convex(p){const m=convex(p),radius=Math.max(3.2,norm(m.point)*1.15),g=plane(radius);let svg=g.svg+plotHeader('彩色三角形是凸包；视野半高 '+fmt(radius)+'（点远离时自动缩放）')+g.poly([m.A,m.B,m.C],colors.teal,.15);
      [m.A,m.B,m.C].forEach((v,i)=>{const t=g.point(v);svg+=circle(...t,4,colors.teal)+text(t[0]+8,t[1]-9,(compact.matches?['A','B','C']:['A (−2,−1)','B (2,−1)','C (0,2)'])[i],colors.teal,12);});
      const pt=g.point(m.point);svg+=circle(...pt,6,colors.orange)+text(clamp(pt[0]+9,32,compact.matches?325:590),clamp(pt[1]-9,34,300),compact.matches?'P':'P '+vector(m.point),colors.orange,13);
      let status=m.inside?(m.boundary?'在三角形边界上':'在三角形内部'):'在三角形外部';
      return [svg,`<b>α = ${fmt(m.weights[0],3)}，β = ${fmt(m.weights[1],3)}，γ = ${fmt(m.weights[2],3)}</b>（和 = 1）<br>P = ${vector(m.point)}；${status}。<br>${m.inside?'全部权重非负：这是凸组合，同时也是仿射组合。':'至少一个权重为负：这是仿射组合，但不是凸组合。'}`];
    }
  };
  const animate={
    determinant:{name:'d',lo:2,hi:-2,duration:7500},
    composition:{name:'stage',lo:0,hi:2,duration:6000},
    'gram-schmidt':{name:'stage',lo:0,hi:1,duration:5000},
    dynamics:{name:'n',lo:0,hi:12,duration:9600},
    quadratic:{name:'angle',lo:0,hi:360,duration:12000},
    svd:{name:'stage',lo:0,hi:3,duration:9000},
    markov:{name:'n',lo:0,hi:30,duration:15000},
    convex:{name:'alpha',lo:-1,hi:2,duration:10000}
  };
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const instances=[];
  function init(section){const id=section.id,render=renderers[id];if(!render)return;const fields=Array.from(section.querySelectorAll('input[type=range]')),values=()=>Object.fromEntries(fields.map(f=>[f.name,Number(f.value)])),defaults=values(),svg=section.querySelector('svg'),readout=section.querySelector('.exp-readout'),play=section.querySelector('[data-action=play]'),note=section.querySelector('.exp-motion-note');let running=false,raf=0,last=0,visible=true;
    const spec=animate[id],field=fields.find(f=>f.name===spec.name);
    function setValue(f,v){const step=Number(f.step),n=clamp(v,Number(f.min),Number(f.max));f.value=String(step>0?Math.round(n/step)*step:n);}
    function draw(){const p=values();fields.forEach(f=>{const out=f.parentElement.querySelector('output');out.value=fmt(Number(f.value),3);f.setAttribute('aria-valuetext',out.value);});const [diagram,description]=render(p);svg.setAttribute('viewBox',compact.matches?'0 0 360 '+(id==='quadratic'?590:id==='markov'?360:340):'0 0 680 330');svg.innerHTML='<title>'+section.querySelector('h2').textContent+'</title>'+diagram;readout.innerHTML=description;svg.setAttribute('aria-label',section.querySelector('h2').textContent+'。'+readout.textContent);section.dataset.ready='true';}
    function stop(message='已暂停'){running=false;cancelAnimationFrame(raf);play.textContent='播放变化';play.setAttribute('aria-pressed','false');note.textContent=message;readout.setAttribute('aria-live','polite');}
    let progress=0;
    function frame(now){if(!running)return;const delta=last?Math.min(now-last,100):0;last=now;progress+=delta/spec.duration;setValue(field,spec.lo+(spec.hi-spec.lo)*Math.min(progress,1));draw();if(progress>=1){stop('演示结束');return;}raf=requestAnimationFrame(frame);}
    function start(){if(running){stop();return;}if(!visible){stop('滚动到此实验后再播放');return;}instances.forEach(i=>{if(i.section!==section)i.pause();});const value=Number(field.value);if((spec.hi>spec.lo&&value>=spec.hi-1e-7)||(spec.hi<spec.lo&&value<=spec.hi+1e-7))setValue(field,spec.lo);progress=(Number(field.value)-spec.lo)/(spec.hi-spec.lo);last=0;running=true;readout.setAttribute('aria-live','off');play.textContent='暂停';play.setAttribute('aria-pressed','true');note.textContent=reduced.matches?'已按你的操作播放；可随时暂停':'';draw();raf=requestAnimationFrame(frame);}
    fields.forEach(f=>f.addEventListener('input',()=>{stop();draw();}));play.addEventListener('click',start);
    section.querySelector('[data-action=reset]').addEventListener('click',()=>{stop('已重置');fields.forEach(f=>{f.value=String(defaults[f.name]);});draw();});
    section.querySelectorAll('[data-preset]').forEach(button=>button.addEventListener('click',()=>{stop('');const data=JSON.parse(button.dataset.preset);fields.forEach(f=>{if(data[f.name]!==undefined)f.value=String(data[f.name]);});draw();}));
    const item={section,pause:()=>{if(running)stop('已暂停');},setVisible:v=>{visible=v;if(!v&&running)stop('离开视野，已暂停');}};instances.push(item);compact.addEventListener('change',draw);draw();note.textContent='';return item;
  }
  document.querySelectorAll('.exploration').forEach(init);
  if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>entries.forEach(e=>{const item=instances.find(i=>i.section===e.target);if(item)item.setVisible(e.isIntersecting);}),{threshold:0});instances.forEach(i=>observer.observe(i.section));}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)instances.forEach(i=>i.pause());});
  reduced.addEventListener('change',()=>instances.forEach(i=>i.pause()));
})();
