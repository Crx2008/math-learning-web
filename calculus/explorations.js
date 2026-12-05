(function () {
  'use strict';
  const C = {blue:'#245ac7',orange:'#b45309',green:'#08776f',ink:'#233c56',muted:'#64788d',grid:'#e2eaf3',plum:'#8850a8'};
  const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = (value, digits=4) => Math.abs(value)<1e-11 ? '0' : (Math.abs(value)<1e-4 ? value.toExponential(3) : Number(value.toFixed(digits)).toLocaleString('zh-CN',{maximumFractionDigits:digits}));
  const text = (x,y,label,color=C.ink,size=13,anchor='start') => `<text x="${x}" y="${y}" fill="${color}" font-family="Segoe UI,Microsoft YaHei,sans-serif" font-size="${size}" text-anchor="${anchor}">${esc(label)}</text>`;
  const line = (a,b,color=C.blue,width=2,dash='') => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" stroke-width="${width}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
  const poly = (points,color=C.blue,width=2,fill='none',close=false,dash='') => `<path d="${points.map((p,i)=>(i?'L':'M')+p[0].toFixed(3)+','+p[1].toFixed(3)).join('')}${close?'Z':''}" fill="${fill}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
  const arrow = (a,b,color=C.orange,width=2.5) => {
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),len=7;
    return line(a,b,color,width)+poly([[b[0]-len*Math.cos(angle-.5),b[1]-len*Math.sin(angle-.5)],b,[b[0]-len*Math.cos(angle+.5),b[1]-len*Math.sin(angle+.5)]],color,width);
  };
  const sample = (f,a,b,n=120) => Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,f(x)];});
  function plot(id,W,H,x0,x1,y0,y1,equal=false,labels={x:'x',y:'y'}) {
    let left=49,top=27,width=W-67,height=H-65;
    if(equal){const scale=Math.min(width/(x1-x0),height/(y1-y0)),nw=(x1-x0)*scale,nh=(y1-y0)*scale;left+=(width-nw)/2;top+=(height-nh)/2;width=nw;height=nh;}
    const X=x=>left+(x-x0)/(x1-x0)*width,Y=y=>top+height-(y-y0)/(y1-y0)*height,P=p=>[X(p[0]),Y(p[1])];
    const clip=body=>`<g clip-path="url(#exp-clip-${id})">${body}</g>`;
    let grid=`<defs><clipPath id="exp-clip-${id}"><rect x="${left}" y="${top}" width="${width}" height="${height}"/></clipPath></defs>`;
    for(let i=0;i<=4;i++){
      const xv=x0+(x1-x0)*i/4,yv=y0+(y1-y0)*i/4;
      grid+=line([X(xv),top],[X(xv),top+height],C.grid,1)+text(X(xv),top+height+20,fmt(xv,2),C.muted,11,'middle');
      grid+=line([left,Y(yv)],[left+width,Y(yv)],C.grid,1)+text(left-7,Y(yv)+4,fmt(yv,2),C.muted,11,'end');
    }
    if(x0<=0&&x1>=0)grid+=line(P([0,y0]),P([0,y1]),'#a4b6c9',1.4);
    if(y0<=0&&y1>=0)grid+=line(P([x0,0]),P([x1,0]),'#a4b6c9',1.4);
    grid+=text(left,top-11,labels.y,C.muted,11)+text(left+width+4,top+height-6,labels.x,C.muted,11);
    return {X,Y,P,grid,left,top,width,height,clip,
      curve:(f,color=C.blue,a=x0,b=x1,dash='')=>clip(poly(sample(f,a,b).map(P),color,2.7,'none',false,dash)),
      path:(points,color=C.blue,width=2.7,fill='none',close=false,dash='')=>clip(poly(points.map(P),color,width,fill,close,dash)),
      segment:(a,b,color=C.orange,width=2,dash='')=>clip(line(P(a),P(b),color,width,dash)),
      arrow:(a,b,color=C.orange)=>clip(arrow(P(a),P(b),color)),
      dot:(a,color=C.blue,r=5,empty=false)=>`<circle cx="${X(a[0])}" cy="${Y(a[1])}" r="${r}" fill="${empty?'white':color}" stroke="white" stroke-width="1.5"/>`
    };
  }
  const computations = {
    newton(start,n){let x=start;const values=[x];for(let i=0;i<n;i++){x=(x+2/x)/2;values.push(x);}return values;},
    volume(n){let sum=0;for(let i=0;i<n;i++)sum+=Math.PI*((i+.5)/n)**4/n;return sum;},
    arc(b,n){let sum=0;for(let i=0;i<n;i++){const x=i*b/n,y=(i+1)*b/n;sum+=Math.hypot(y-x,y*y-x*x);}return sum;},
    arcExact(b){return b*Math.sqrt(1+4*b*b)/2+Math.asinh(2*b)/4;},
    improper(p,R){return Math.abs(p-1)<1e-10?Math.log(R):Math.expm1((1-p)*Math.log(R))/(1-p);},
    capArea(R,h){const q=4*h*h/(R*R);return q<1e-10?Math.PI*R*R:2*Math.PI*R*R*Math.expm1(1.5*Math.log1p(q))/(3*q);}
  };
  function draw(kind,s,W) {
    const H=W<450?310:340;
    let body='',stats=[],message='',description='';
    if(kind==='chain'){
      const {a,x}=s,u=a*x,outer=2*u,inner=a,rate=outer*inner;
      const p=plot(kind,W,H,-1.6,1.6,-1,Math.max(2.5,a*a*2.56*1.08));
      body=p.grid+p.curve(t=>a*a*t*t)+p.curve(t=>u*u+rate*(t-x),C.orange,-1.6,1.6,'6 4')+p.dot([x,u*u],C.green);
      body+=text(p.left+9,p.top+19,`当前 u = ${fmt(u)}`,C.green,13);
      stats=[['内层 du/dx',fmt(inner)],['外层 dy/du（在当前 u）',fmt(outer)],['合成 dy/dx',fmt(rate)]];
      message=`当前 x = ${fmt(x)} → u = ${fmt(u)} → y = ${fmt(u*u)}。两段导数的乘积为 ${fmt(outer)} × ${fmt(inner)} = ${fmt(rate)}，对应橙色切线的斜率。`;
      description=message;
    }else if(kind==='mvt'){
      const a=-1,b=s.b,c=a+(b-a)*s.t,slope=a+b,local=2*c,match=(a+b)/2;
      const p=plot(kind,W,H,-1.35,3.35,-1.6,10.5);
      body=p.grid+p.curve(x=>x*x)+p.segment([a,a*a],[b,b*b],C.green,3)+p.curve(x=>c*c+local*(x-c),C.orange,-1.35,3.35,'6 4');
      body+=p.dot([a,a*a],C.green)+p.dot([b,b*b],C.green)+p.dot([c,c*c],C.orange);
      body+=text(p.left+9,p.top+19,Math.abs(local-slope)<1e-8?'两条线平行：已找到中值点':'移动橙色切点，比较两种斜率',Math.abs(local-slope)<1e-8?C.green:C.muted,12);
      stats=[['割线平均斜率',fmt(slope)],['候选点切线斜率',fmt(local)],['斜率差：切线 − 割线',fmt(local-slope)]];
      message=`候选点 c = ${fmt(c)}；本例的匹配点为 ${fmt(match)}，即区间中点。${Math.abs(local-slope)<1e-8?'当前两种变化率相等。':'当前尚未匹配；将位置调到 50% 即可检验。'}`;
      description=message;
    }else if(kind==='newton'){
      const values=computations.newton(s.start,7),x=values[s.n],next=values[s.n+1],f=t=>t*t-2,max=Math.max(3.25,...values.slice(0,2))*1.12;
      const p=plot(kind,W,H,0,max,-2.8,max*max-1);
      body=p.grid+p.curve(f)+p.curve(t=>f(x)+2*x*(t-x),C.orange,0,max,'6 4');
      for(let i=0;i<s.n;i++)body+=p.dot([values[i],0],'#a7b9cf',3);
      body+=p.segment([x,0],[x,f(x)],C.orange,2,'4 4')+p.segment([x,f(x)],[next,0],C.orange,3);
      body+=p.dot([x,f(x)],C.orange)+p.dot([next,0],C.green)+p.dot([Math.SQRT2,0],C.blue,3);
      body+=text(p.left+9,p.top+20,`第 ${s.n} 步：切线与横轴相交`,C.muted,12);
      stats=[['当前 xₙ',fmt(x,8)],['下一步 xₙ₊₁',fmt(next,8)],['当前绝对误差 |xₙ − √2|',fmt(Math.abs(x-Math.SQRT2),9)]];
      message=`在 xₙ = ${fmt(x,8)} 处，f(xₙ) = ${fmt(f(x),8)}，f′(xₙ) = ${fmt(2*x,8)}。切线的横轴交点给出下一步。${Math.abs(x-Math.SQRT2)<1e-10?'已达到当前显示精度，点和切线交点几乎重合。':''}`;
      description=message;
    }else if(kind==='volume'){
      const n=s.n,i=Math.min(n-1,Math.floor(s.t*n)),mid=(i+.5)/n,r=mid*mid,sum=computations.volume(n),exact=Math.PI/5;
      const proj=(x,y,z)=>[42+x*(W-109)+y*30,H*.5-z*H*.34+y*H*.11];
      const circle=(x,r)=>Array.from({length:81},(_,j)=>proj(x,r*Math.cos(j*Math.PI/40),r*Math.sin(j*Math.PI/40)));
      body+=line(proj(-.06,0,0),proj(1.09,0,0),'#a2b5c9',1.3)+text(W-26,H*.5+22,'x',C.muted,13);
      for(let j=0;j<n;j++){
        const x=(j+.5)/n,rad=x*x;
        body+=poly(circle(x,rad),'#86a9d7',1.1,'#245ac710',true);
      }
      for(let k=0;k<6;k++){
        const theta=k*Math.PI/3;
        body+=poly(Array.from({length:81},(_,j)=>{const x=j/80;return proj(x,x*x*Math.cos(theta),x*x*Math.sin(theta));}),C.blue,1.4);
      }
      body+=poly(circle(i/n,r),C.orange,1.4,'#b4530920',true)+poly(circle((i+1)/n,r),C.orange,1.8,'#b4530935',true);
      [0,Math.PI/2,Math.PI,Math.PI*1.5].forEach(theta=>{body+=line(proj(i/n,r*Math.cos(theta),r*Math.sin(theta)),proj((i+1)/n,r*Math.cos(theta),r*Math.sin(theta)),C.orange,2);});
      body+=line(proj(mid,0,0),proj(mid,0,r),C.green,2.7)+text(17,23,`第 ${i+1}/${n} 片：半径取中点 x* 的平方`,C.muted,12);
      body+=text(proj(0,0,0)[0],H*.5+20,'0',C.muted,12,'middle')+text(proj(1,0,0)[0],H*.5+20,'1',C.muted,12,'middle');
      stats=[['中点圆盘体积和',fmt(sum,7)],['精确体积 π/5',fmt(exact,7)],['所选圆盘近似体积',fmt(Math.PI*r*r/n,7)]];
      message=`片厚 Δx = ${fmt(1/n)}，取样点 x* = ${fmt(mid)}，半径 r = ${fmt(r)}。体积和比精确值少 ${fmt(exact-sum,7)}。橙色薄柱仅是该小段旋转体的近似。`;
      description=message;
    }else if(kind==='arclength'){
      const b=s.b,n=s.n,approx=computations.arc(b,n),exact=computations.arcExact(b),dx=b/n;
      const p=plot(kind,W,H,-.12,b+.16,-.12,b*b+.18,true),points=Array.from({length:n+1},(_,i)=>{const x=i*b/n;return[x,x*x];});
      body=p.grid+p.curve(x=>x*x,C.blue,0,b)+p.path(points,C.orange,2.7);
      points.forEach(a=>body+=p.dot(a,C.orange,n>16?2:3));
      const j=Math.floor((n-1)/2),a=points[j],q=points[j+1];
      body+=p.segment(a,[q[0],a[1]],C.green,2.5,'4 3')+p.segment([q[0],a[1]],q,C.green,2.5,'4 3');
      stats=[['折线长度',fmt(approx,7)],['真实弧长',fmt(exact,7)],['弧长 − 折线',fmt(exact-approx,7)]];
      message=`每段水平宽 Δx = ${fmt(dx)}。绿色直角边标出其中一段的水平与竖直位移；橙色斜边的长度为 ${fmt(Math.hypot(q[0]-a[0],q[1]-a[1]),6)}。细分后，折线长度接近真实弧长。`;
      description=message;
    }else if(kind==='improper'){
      const pwr=s.p,R=s.R,integral=computations.improper(pwr,R),convergent=pwr>1+1e-9,total=convergent?1/(pwr-1):null,tail=convergent?R**(1-pwr)/(pwr-1):null;
      const top=Math.max(1,computations.improper(pwr,100)*1.2),p=plot(kind,W,H,1,100,0,top,false,{x:'R',y:'A(R)'});
      body=p.grid+p.curve(t=>computations.improper(pwr,t));
      if(convergent&&total<=top){body+=p.segment([1,total],[100,total],C.green,2,'6 4')+text(p.left+10,p.Y(total)-8,'有限极限',C.green,12);}
      if(convergent&&total>top)body+=text(p.left+8,p.top+19,`有限极限 ${fmt(total)} 在图框上方`,C.green,12);
      body+=p.segment([R,0],[R,integral],C.orange,1.5,'4 4')+p.dot([R,integral],C.orange);
      stats=[['累计积分 A(R)',fmt(integral,6)],['R → ∞ 时的结论',convergent?`收敛至 ${fmt(total,5)}`:'发散至 +∞'],['未累积的尾积分',convergent?fmt(tail,6):'无穷大']];
      message=convergent?`虽然收敛，当前仍有 ${fmt(tail/total*100,2)}% 的总积分藏在 R = ${R} 以后的尾部。判断依据是极限公式，不能只看曲线显得平不平。`:`p = ${fmt(pwr)} ≤ 1，被积函数虽然趋于零，累计积分仍无界。图上只画到 R = 100；有限窗口不能显示“到达无穷”。`;
      description=message;
    }else if(kind==='reorder'){
      const t=s.t,vertical=s.direction==='vertical',low=vertical?t*t:t,high=vertical?t:Math.sqrt(t),length=high-low;
      const p=plot(kind,W,H,-.1,1.1,-.1,1.1,true),region=[...sample(x=>x*x,0,1),...sample(x=>x,1,0)];
      body=p.grid+p.path(region,'none',0,'#245ac71c',true)+p.curve(x=>x*x,C.blue,0,1)+p.curve(x=>x,C.green,0,1);
      const a=vertical?[t,low]:[low,t],b=vertical?[t,high]:[high,t];
      body+=p.segment(a,b,C.orange,6)+p.dot(a,C.orange,4)+p.dot(b,C.orange,4);
      body+=text(15,19,vertical?'竖直条：固定 x，y 从下走到上':'水平条：固定 y，x 从左走到右',C.muted,12);
      stats=[[vertical?'固定的 x':'固定的 y',fmt(t)],[vertical?'y 的下界 → 上界':'x 的左界 → 右界',`${fmt(low)} → ${fmt(high)}`],['内层积分＝条长',fmt(length,6)]];
      message=vertical?`当前先积 dy：条长为 x − x² = ${fmt(length,6)}，然后让 x 从 0 走到 1。外层积分得到面积 1/6。`:`当前先积 dx：条长为 √y − y = ${fmt(length,6)}，然后让 y 从 0 走到 1。外层积分仍得到面积 1/6。`;
      description=message;
    }else if(kind==='affine'){
      const k=s.k,scale=s.s,transform=(u,v)=>[u+k*v,scale*v],corners=[[0,0],[1,0],[1,1],[0,1]],vertices=corners.map(a=>transform(...a));
      const p=plot(kind,W,H,-1.7,2.7,-1.8,1.8,true);
      body=p.grid+p.path(corners,C.blue,2,'#245ac716',true,'6 4')+p.path(vertices,C.orange,2.5,'#b453092c',true);
      for(let j=1;j<5;j++){const t=j/5;body+=p.segment(transform(t,0),transform(t,1),'#ca9368',1)+p.segment(transform(0,t),transform(1,t),'#ca9368',1);}
      for(let j=0;j<4;j++){const a=vertices[j],b=vertices[(j+1)%4],start=[a[0]+.2*(b[0]-a[0]),a[1]+.2*(b[1]-a[1])],end=[a[0]+.55*(b[0]-a[0]),a[1]+.55*(b[1]-a[1])];if(Math.hypot(end[0]-start[0],end[1]-start[1])>1e-8)body+=p.arrow(start,end,C.green);}
      vertices.forEach(a=>body+=p.dot(a,C.orange,3.5));
      body+=text(15,18,Math.abs(scale)<1e-9?'s = 0：区域坍缩为线段':'每一小格的面积倍率都相同',Math.abs(scale)<1e-9?C.orange:C.muted,12);
      stats=[['带符号 Jacobian',fmt(scale)],['变换后面积 |J|',fmt(Math.abs(scale))],['取向',Math.abs(scale)<1e-9?'退化，无法取向':scale>0?'保持（逆时针）':'翻转（顺时针）']];
      message=`k = ${fmt(k)} 改变倾斜，s = ${fmt(scale)} 改变高度。${Math.abs(scale)<1e-9?'此时行列式为零，不能把这条线当作一个二维换元区域。':`单位方格变成底 1、高 ${fmt(Math.abs(scale))} 的平行四边形，面积等于 ${fmt(Math.abs(scale))}。`}`;
      description=message;
    }else if(kind==='stokes'){
      const R=s.R,h=s.h,sign=Number(s.orientation),integral=sign*Math.PI*R*R,area=computations.capArea(R,h);
      const size=Math.min(W*.22,95),center=[W*.5,H*.66],proj=(x,y,z)=>[center[0]+size*(x-.5*y),center[1]+size*(.35*x+.55*y)-z*size*.9];
      const ring=(r)=>Array.from({length:97},(_,j)=>{const t=j*Math.PI/48;return proj(r*Math.cos(t),r*Math.sin(t),h*(1-r*r/(R*R)));});
      body+=poly(ring(R),C.orange,2,'#245ac70b',true);
      for(let j=1;j<=5;j++)body+=poly(ring(R*j/6),'#93b0d8',1.1);
      for(let j=0;j<12;j++){const t=j*Math.PI/6;body+=poly(Array.from({length:41},(_,i)=>{const r=R*i/40;return proj(r*Math.cos(t),r*Math.sin(t),h*(1-r*r/(R*R)));}),C.blue,1.3);}
      const angle=.3,arc=Array.from({length:25},(_,i)=>{const t=angle+sign*.6*i/24;return proj(R*Math.cos(t),R*Math.sin(t),0);});
      body+=poly(arc,C.orange,3.5)+arrow(arc[20],arc[24],C.orange,3);
      const base=proj(0,0,h),normal=proj(0,0,h+sign*.5);body+=arrow(base,normal,C.green,3)+text(normal[0]+9,normal[1]+4,sign>0?'向上':'向下',C.green,12);
      body+=text(15,21,'斜视图：固定圆周，中间曲面可拱起',C.muted,12);
      stats=[['曲面面积（无符号）',fmt(area,6)],['边界环流',fmt(integral,6)],['旋度通量',fmt(integral,6)]];
      message=`h = ${fmt(h)}，R = ${fmt(R)}。${h>0?'曲面面积大于投影圆盘面积，但法向倾斜恰好抵消面积增加。':'平面圆盘的面积就等于投影面积。'} 当前${sign>0?'向上法向配从上看逆时针边界':'向下法向配从上看顺时针边界'}，两侧结果同为 ${fmt(integral,6)}。`;
      description=message;
    }
    return {body,H,stats,message,description};
  }
  document.querySelectorAll('[data-experiment]').forEach(section=>{
    const kind=section.dataset.experiment,svg=section.querySelector('.exp-figure svg'),readout=section.querySelector('.exp-readout'),explanation=section.querySelector('.exp-explanation'),status=section.querySelector('.exp-status'),controls=[...section.querySelectorAll('[data-key]')],play=section.querySelector('[data-play]'),defaults=controls.map(c=>c.value),reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame=0,motion=null,paused=false,lastWidth=0;
    function state(){const s={};controls.forEach(c=>{s[c.dataset.key]=c.type==='range'?Number(c.value):c.value;const output=section.querySelector(`[data-value="${c.dataset.key}"]`);if(output)output.value=kind==='mvt'&&c.dataset.key==='t'||kind==='volume'&&c.dataset.key==='t'?`${Math.round(Number(c.value)*100)}%`:fmt(Number(c.value),3);});return s;}
    function render(){const W=Math.max(250,Math.min(820,Math.round(svg.parentElement.clientWidth))),result=draw(kind,state(),W);svg.setAttribute('viewBox',`0 0 ${W} ${result.H}`);svg.innerHTML=`<title>${esc(section.querySelector('h2').textContent)}</title><desc>${esc(result.description)}</desc>${result.body}`;readout.innerHTML=result.stats.map(([label,value])=>`<div class="exp-stat"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join('');explanation.textContent=result.message;}
    function stop(reason='已暂停，可手动调整'){cancelAnimationFrame(frame);frame=0;motion=null;paused=false;play.textContent=play.dataset.original;play.setAttribute('aria-pressed','false');status.textContent=reason;}
    function pause(reason='已暂停'){if(!motion||paused)return;cancelAnimationFrame(frame);frame=0;paused=true;motion.elapsed=performance.now()-motion.started;play.textContent='继续播放';play.setAttribute('aria-pressed','false');status.textContent=reason;}
    function tick(now){if(!motion||paused)return;const t=Math.min(1,(now-motion.started)/motion.duration),c=motion.control,step=Number(c.step);c.value=String(Math.round((motion.from+(motion.to-motion.from)*t)/step)*step);render();if(t>=1)stop('演示结束，可重置或继续调整');else frame=requestAnimationFrame(tick);}
    play.dataset.original=play.textContent;play.setAttribute('aria-pressed','false');
    section.querySelector('fieldset').disabled=false;section.querySelectorAll('button').forEach(b=>b.disabled=false);
    controls.forEach(c=>{c.addEventListener('input',()=>{stop('手动探索中');render();});c.addEventListener('change',()=>{stop('参数已更新');render();});});
    play.addEventListener('click',()=>{
      if(motion&&!paused){pause();return;}
      if(motion&&paused){paused=false;motion.started=performance.now()-motion.elapsed;play.textContent='暂停';play.setAttribute('aria-pressed','true');status.textContent='正在演示';frame=requestAnimationFrame(tick);return;}
      const control=controls.find(c=>c.dataset.key===play.dataset.play),from=Number(control.min),to=Number(control.max);
      if(reduce.matches){control.value=String(to);render();stop('已按减少动态设置直接显示终点');return;}
      motion={control,from,to,started:performance.now(),duration:kind==='newton'?7200:6000,elapsed:0};control.value=String(from);render();paused=false;play.textContent='暂停';play.setAttribute('aria-pressed','true');status.textContent='正在演示';frame=requestAnimationFrame(tick);
    });
    section.querySelector('[data-reset]').addEventListener('click',()=>{stop('已恢复初始参数');controls.forEach((c,i)=>c.value=defaults[i]);render();});
    const step=section.querySelector('[data-step]');if(step)step.addEventListener('click',()=>{stop('已前进一步');const n=controls.find(c=>c.dataset.key==='n');n.value=String(Math.min(Number(n.max),Number(n.value)+1));if(Number(n.value)===Number(n.max))status.textContent='已到第 6 步，可重置后重看';render();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause('页面已隐藏，动画自动暂停');});
    if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)pause('已离开实验，动画自动暂停');},{threshold:0}).observe(svg);
    if('ResizeObserver' in window)new ResizeObserver(entries=>{const width=entries[0].contentRect.width;if(Math.abs(width-lastWidth)>1){lastWidth=width;render();}}).observe(svg.parentElement);else window.addEventListener('resize',render);
    if(reduce.addEventListener)reduce.addEventListener('change',()=>{if(reduce.matches)pause('已启用减少动态效果，动画暂停');});
    render();
  });
})();
