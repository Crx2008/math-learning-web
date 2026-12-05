(function () {
  'use strict';
  const M=window.CalculusMath;
  const math=(strings,...values)=>window.CalculusTypeset.html(String.raw(strings,...values));
  const num=window.CalculusTypeset.number;
  const blue='#125acf',orange='#b46208',green='#10786d',ink='#19344e',muted='#60758a';
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=(x,d=4)=>x===0?'0':Math.abs(x)<10**(-d)?x.toExponential(2):Number(x.toFixed(d)).toString();
  const txt=(x,y,s,color=ink,anchor='start',size=14)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}" font-family="Segoe UI,Microsoft YaHei,sans-serif">${esc(s)}</text>`;
  const path=(points,color,width=2.5,dash='',fill='none')=>`<path d="${points}" stroke="${color}" stroke-width="${width}" fill="${fill}" ${dash?`stroke-dasharray="${dash}"`:''}/>`;
  const line=(x1,y1,x2,y2,color,width=2,dash='')=>path(`M${x1},${y1}L${x2},${y2}`,color,width,dash);
  let clipCounter=0;
  function plot(x0,x1,y0,y1,box,equal=false) {
    let {x,y,w,h}=box;
    if(equal){const scale=Math.min(w/(x1-x0),h/(y1-y0));const nw=(x1-x0)*scale,nh=(y1-y0)*scale;x+=(w-nw)/2;y+=(h-nh)/2;w=nw;h=nh;}
    const X=v=>x+(v-x0)/(x1-x0)*w,Y=v=>y+h-(v-y0)/(y1-y0)*h;
    const id='calc-clip-'+(++clipCounter);
    const clip=s=>`<g clip-path="url(#${id})">${s}</g>`;
    let grid=`<defs><clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs>`;
    for(let i=0;i<=4;i++){
      const xv=x0+(x1-x0)*i/4,yv=y0+(y1-y0)*i/4;
      grid+=line(X(xv),y,X(xv),y+h,'#e0e8f1',1)+txt(X(xv),y+h+21,fmt(xv,2),muted,'middle',13);
      grid+=line(x,Y(yv),x+w,Y(yv),'#e0e8f1',1)+txt(x-9,Y(yv)+4,fmt(yv,2),muted,'end',13);
    }
    const ax=Math.max(x0,Math.min(x1,0)),ay=Math.max(y0,Math.min(y1,0));
    grid+=line(X(ax),y,X(ax),y+h,'#8c9fb3',1.4)+line(x,Y(ay),x+w,Y(ay),'#8c9fb3',1.4);
    const poly=(points,color,width=2.5,dash='',fill='none')=>clip(path(points.map((p,i)=>(i?'L':'M')+X(p[0])+','+Y(p[1])).join(''),color,width,dash,fill));
    const curve=(f,color=blue,dash='',a=x0,b=x1)=>poly(Array.from({length:201},(_,i)=>{const xv=a+(b-a)*i/200;return[xv,f(xv)];}),color,2.6,dash);
    const dot=(vx,vy,color=green,empty=false,r=5)=>`<circle cx="${X(vx)}" cy="${Y(vy)}" r="${r}" fill="${empty?'white':color}" stroke="${color}" stroke-width="2"/>`;
    const segment=(a,b,color=orange,dash='',width=2)=>clip(line(X(a[0]),Y(a[1]),X(b[0]),Y(b[1]),color,width,dash));
    const rect=(a,b,c,d,color)=>clip(`<rect x="${Math.min(X(a),X(c))}" y="${Math.min(Y(b),Y(d))}" width="${Math.abs(X(c)-X(a))}" height="${Math.abs(Y(d)-Y(b))}" fill="${color}"/>`);
    const arrow=(a,b,color=orange)=>{const xa=X(a[0]),ya=Y(a[1]),xb=X(b[0]),yb=Y(b[1]),th=Math.atan2(yb-ya,xb-xa),len=8;return clip(line(xa,ya,xb,yb,color,2.3)+path(`M${xb-len*Math.cos(th-.45)},${yb-len*Math.sin(th-.45)}L${xb},${yb}L${xb-len*Math.cos(th+.45)},${yb-len*Math.sin(th+.45)}`,color,2.3));};
    const circle=(cx,cy,r,color=blue,dash='',fill='none')=>poly(Array.from({length:121},(_,i)=>[cx+r*Math.cos(2*Math.PI*i/120),cy+r*Math.sin(2*Math.PI*i/120)]),color,2,dash,fill);
    const area=(f,a,b,color='#f8d9ab99')=>{const points=[[a,0],...Array.from({length:101},(_,i)=>{const z=a+(b-a)*i/100;return[z,f(z)];}),[b,0],[a,0]];return poly(points,'none',0,'',color);};
    return {grid,X,Y,curve,dot,segment,rect,arrow,circle,poly,area,x,y,w,h};
  }
  function draw(kind,s,W) {
    const split=['accumulation','paths','saddle'].includes(kind),stacked=split&&W<540;
    const H=stacked?620:350,box={x:46,y:31,w:W-66,h:H-76};
    const panels=()=>stacked?[{x:46,y:30,w:W-65,h:230},{x:46,y:345,w:W-65,h:230}]:[{x:46,y:31,w:(W-115)/2,h:274},{x:(W+65)/2,y:31,w:(W-115)/2,h:274}];
    let body='',read='';
    if(kind==='limit') {
      const p=plot(0,2,0,5,box),d=s.distance;
      body=p.grid+p.curve(x=>x+1)+p.dot(1,2,blue,true,6)+p.dot(1-d,2-d)+p.dot(1+d,2+d);
      if(s.point!=='hole')body+=p.dot(1,s.point==='match'?2:4,orange,false,5);
      body+=txt(p.x+8,p.y+20,'两侧逼近同一个目标',blue);
      read=`左侧：${math`f(${num(1-d)})\approx${num(2-d)}`}；右侧：${math`f(${num(1+d)})\approx${num(2+d)}`}。两侧目标均为 2；${s.point==='hole'?math`f(1)`+' 未定义':s.point==='match'?math`f(1)=2`+'，连续':math`f(1)=4`+'，不连续'}。`;
    } else if(kind==='epsilon') {
      const p=plot(0,2,0,6,box),e=s.epsilon,d=s.delta;
      body=p.grid+p.rect(0,3-e,2,3+e,'#f5b45955')+p.rect(1-d,0,1+d,6,'#448bdb25')+p.curve(x=>2*x+1)+p.segment([1-d,3-2*d],[1+d,3+2*d],2*d<=e+1e-10?green:orange,'',5)+p.dot(1,3,ink,true);
      read=`保证 ${math`|f(x)-3|<2\delta`}，${math`2\delta=${num(2*d)}`}；目标为 ${math`|f(x)-3|<\varepsilon`}，${math`\varepsilon=${num(e)}`}。${2*d<=e+1e-10?'当前半径能保证所有允许输入都达标。':'当前半径太大，不能保证整段输入都达标；缩到 '+math`\frac{\varepsilon}{2}`+' 或更小。'}`;
    } else if(kind==='derivative') {
      const p=plot(0,4,-1,16,box),h=s.h,q=M.secant(2,h);
      body=p.grid+p.curve(x=>x*x)+p.curve(x=>4+4*(x-2),green)+p.dot(2,4,green);
      if(q!==null)body+=p.curve(x=>4+q*(x-2),orange,'7 5')+p.dot(2+h,(2+h)**2,orange)+p.segment([2,4],[2+h,4],muted,'4 4')+p.segment([2+h,4],[2+h,(2+h)**2],muted,'4 4');
      read=q===null?math`h=0`+'：原差商没有定义。此时仅显示极限切线，其斜率为 4。':`${math`h=${num(h)}`}；差商 ${math`\frac{f(2+h)-f(2)}{h}=4+h\approx${num(q)}`}；${math`f'(2)=4`}；差商与导数之差为 ${math`h=${num(h)}`}。`;
    } else if(kind==='linear') {
      const p=plot(.5,3.5,-1,13,box),h=s.h,v=M.linear(2,h),x=2+h;
      body=p.grid+p.curve(t=>t*t)+p.curve(t=>4*t-4,green,'6 4')+p.segment([x,4+v.predicted],[x,4+v.actual],orange,'',5)+p.dot(x,4+v.actual,blue)+p.dot(x,4+v.predicted,green)+p.dot(2,4,ink);
      read=`${math`h=${num(h)}`}；实际增量 ${math`\Delta y\approx${num(v.actual)}`}；线性预测 ${math`dy\approx${num(v.predicted)}`}；差额 ${math`\Delta y-dy=h^2\approx${num(v.error)}`}。`;
    } else if(kind==='shape') {
      const p=plot(-2.2,2.2,-4,4,box),x=s.x,f=t=>t**3-3*t,d=3*x*x-3,dd=6*x;
      body=p.grid+p.curve(f)+p.curve(t=>f(x)+d*(t-x),orange,'6 4')+p.dot(x,f(x));
      read=`${math`x=${num(x)}`}；${math`f(x)\approx${num(f(x))}`}；${math`f'(x)\approx${num(d)}`}（${Math.abs(d)<1e-9?'水平切线':d>0?'正在上升':'正在下降'}）；${math`f''(x)\approx${num(dd)}`}（${Math.abs(dd)<1e-9?'此处左右凹凸改变':dd>0?'向上弯':'向下弯'}）。`;
    } else if(kind==='riemann') {
      const p=plot(0,1,0,1.2,box),n=s.n,shift=s.method==='left'?0:s.method==='right'?1:.5;
      body=p.grid;
      for(let i=0;i<n;i++){const ht=((i+shift)/n)**2;body+=p.rect(i/n,0,(i+1)/n,ht,'#edb76666')+p.segment([i/n,ht],[(i+1)/n,ht],orange,'',1);}
      body+=p.curve(x=>x*x);
      const sum=M.riemann(n,s.method);
      read=`${math`n=${n}`}，${math`\Delta x=\frac1{${n}}\approx${num(1/n)}`}；矩形和 ${math`S_n\approx${num(sum,6)}`}；精确积分 ${math`\int_0^1x^2\,dx=\frac13`}；带符号误差 ${math`S_n-\frac13\approx${num(sum-1/3,6)}`}。`;
    } else if(kind==='accumulation') {
      const [a,b]=panels(),p=plot(0,2,0,4.5,a),q=plot(0,2,-.2,3.2,b),x=s.x;
      body=p.grid+q.grid+p.area(t=>t*t,0,x)+p.curve(t=>t*t)+p.dot(x,x*x,blue)+q.curve(t=>t**3/3,green)+q.curve(t=>x**3/3+x*x*(t-x),orange,'6 4')+q.dot(x,x**3/3,green);
      body+=txt(a.x,a.y-11,'变化率曲线',blue)+txt(b.x,b.y-11,'累积量曲线',green);
      read=`上限 ${math`x=${num(x)}`}；左图 ${math`f(t)=t^2`}；面积对应右图高度 ${math`A(x)=\int_0^x t^2\,dt=\frac{x^3}{3}\approx${num(x**3/3)}`}；切线斜率 ${math`A'(x)=x^2\approx${num(x*x)}`}。`;
    } else if(kind==='euler') {
      const p=plot(0,1,.8,3,box),points=M.euler(s.n),end=points[points.length-1][1];
      body=p.grid+p.curve(t=>Math.exp(t))+p.poly(points,orange,2.5);
      points.forEach(v=>body+=p.dot(v[0],v[1],orange,false,3));
      read=`步长 ${math`h=\frac1{${s.n}}`}；欧拉终点 ${math`y_n\approx${num(end,6)}`}；精确解在终点的值 ${math`e\approx${num(Math.E,6)}`}；误差 ${math`y_n-e\approx${num(end-Math.E,6)}`}。`;
    } else if(kind==='geometric') {
      const v=M.geometric(s.r,s.n),p=plot(0,16,0,v.total*1.12,box),points=Array.from({length:17},(_,k)=>[k,M.geometric(s.r,k).sum]);
      body=p.grid+p.segment([0,v.total],[16,v.total],orange,'6 4')+p.poly(points,blue)+p.dot(s.n,v.sum,green, false,6);
      read=`${math`r=${num(s.r)}`}，${math`N=${s.n}`}；部分和 ${math`S_N\approx${num(v.sum,6)}`}；无限和 ${math`S=\frac1{1-r}\approx${num(v.total,6)}`}；余项 ${math`R_N=S-S_N\approx${num(v.remainder,6)}`}。`;
    } else if(kind==='taylor') {
      const p=plot(-2,2,-2,8.5,box),n=s.order,x=s.x,approx=M.taylor(x,n),truth=Math.exp(x),err=Math.abs(approx-truth),bound=M.taylorBound(x,n);
      body=p.grid+p.curve(Math.exp)+p.curve(t=>M.taylor(t,n),orange,'7 4')+p.segment([x,approx],[x,truth],green,'',4)+p.dot(x,truth,blue)+p.dot(x,approx,orange);
      read=`${math`n=${n}`}，${math`x=${num(x)}`}；${math`P_n(x)\approx${num(approx,6)}`}；${math`e^x\approx${num(truth,6)}`}；绝对误差 ${math`|e^x-P_n(x)|\approx${num(err,7)}`}；余项上界的近似值为 ${math`${num(bound,7)}`}。`;
    } else if(kind==='paths') {
      const [a,b]=panels(),p=plot(-1,1,-2,2,a),q=plot(0,1,-.65,.65,b),v=M.path(s.k,s.t);
      body=p.grid+q.grid+p.curve(x=>s.k*x,blue)+p.dot(v.x,v.y,green)+p.dot(0,0,orange)+q.segment([0,v.value],[1,v.value],blue,'',3)+q.dot(s.t,v.value,green)+q.dot(0,v.value,blue,true)+q.dot(0,0,orange);
      body+=txt(a.x,a.y-11,'输入平面的直线路径',blue)+txt(b.x,b.y-11,'沿路径观察输出',blue);
      read=`${math`k=${num(s.k)}`}，${math`t=${num(s.t)}`}；沿 ${math`y=kx`}，输入 ${math`(x,y)\approx(${num(v.x)},${num(v.y)})`}；${math`f(t,kt)=\frac{k}{1+k^2}\approx${num(v.value)}`}。原点单点补值为 0。`;
    } else if(kind==='gradient') {
      const p=plot(-.5,3,-.5,3,box,true),theta=s.angle*Math.PI/180,u=[Math.cos(theta),Math.sin(theta)];
      body=p.grid;
      [Math.sqrt(.5),1,Math.sqrt(2),2,Math.sqrt(6)].forEach(r=>body+=p.circle(0,0,r,'#c4d7ee'));
      body+=p.arrow([1,1],[2,2],blue)+p.arrow([1,1],[1+u[0],1+u[1]],orange)+p.dot(1,1,green)+txt(p.X(1)+8,p.Y(1)-12,'P=(1,1)',green);
      read=`${math`\theta=${s.angle}^\circ`}；单位方向 ${math`\mathbf u\approx(${num(u[0])},${num(u[1])})`}；${math`D_{\mathbf u}f\approx${num(M.directional(s.angle))}`}；最大值 ${math`2\sqrt2\approx${num(2*Math.SQRT2)}`}。`;
    } else if(kind==='saddle') {
      const [a,b]=panels(),p=plot(-1.5,1.5,-1.5,1.5,a,true),q=plot(-1.5,1.5,-2.5,2.5,b),th=s.angle*Math.PI/180,dir=[Math.cos(th),Math.sin(th)],factor=Math.cos(2*th);
      body=p.grid+q.grid+p.segment([-1.4*dir[0],-1.4*dir[1]],[1.4*dir[0],1.4*dir[1]],orange,'',3)+p.arrow([0,0],dir,orange)+q.curve(t=>M.saddle(s.angle,t),blue)+p.dot(0,0)+q.dot(0,0);
      body+=txt(a.x,a.y-11,'输入平面的切片方向',blue)+txt(b.x,b.y-11,'截线高度',blue);
      read=`${math`\theta=${s.angle}^\circ`}；${math`z(t)=\cos(2\theta)t^2\approx(${num(factor)})t^2`}。${Math.abs(factor)<1e-9?'整条截线高度为 0。':factor>0?'该切片中原点像极小。':'该切片中原点像极大。'}比较不同方向，原点是鞍点。`;
    } else if(kind==='jacobian') {
      const p=plot(0,3.3,0,2.7,box,true),r=s.r,w=s.width,lo=.42,hi=lo+Math.PI/8,ring=[];
      for(let i=0;i<=50;i++){const t=lo+(hi-lo)*i/50;ring.push([(r+w)*Math.cos(t),(r+w)*Math.sin(t)]);}
      for(let i=50;i>=0;i--){const t=lo+(hi-lo)*i/50;ring.push([r*Math.cos(t),r*Math.sin(t)]);}
      ring.push(ring[0]);
      body=p.grid+p.segment([0,0],[3.3*Math.cos(lo),3.3*Math.sin(lo)],muted,'4 4')+p.segment([0,0],[3.3*Math.cos(hi),3.3*Math.sin(hi)],muted,'4 4')+p.poly(ring,orange,2,'','#f1bc7370')+p.circle(0,0,r,'#b8cee7','4 4');
      const v=M.patch(r,w);
      read=`${math`\Delta\theta=\frac\pi8`}；${math`r=${num(r)}`}，${math`\Delta r=${num(w)}`}；一阶面积 ${math`r\,\Delta r\,\Delta\theta\approx${num(v.approx,6)}`}；精确面积的近似值 ${math`\Delta A\approx${num(v.exact,6)}`}；遗漏量 ${math`\frac12(\Delta r)^2\Delta\theta\approx${num(v.exact-v.approx,6)}`}。`;
    } else if(kind==='circulation') {
      const p=plot(-2.5,2.5,-2.5,2.5,box,true),R=s.radius,sign=Number(s.direction),angle=s.angle*Math.PI/180;
      body=p.grid;
      for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)if(x||y)body+=p.arrow([x,y],[x-.2*y,y+.2*x],'#adc4df');
      body+=p.circle(0,0,R,blue);
      const arc=Array.from({length:101},(_,i)=>[R*Math.cos(sign*angle*i/100),R*Math.sin(sign*angle*i/100)]);
      body+=p.poly(arc,orange,4)+p.dot(arc[100][0],arc[100][1],green);
      read=`${math`R=${num(R)}`}；已走 ${math`${s.angle}^\circ`} 的功 ${math`W\approx${num(M.circulation(R,s.angle,sign))}`}；整圈功 ${math`\oint_C\mathbf F\cdot d\mathbf r=${sign<0?'-':''}2\pi R^2\approx${num(M.circulation(R,360,sign))}`}；穿过圆周的平面向外通量为 0。`;
    } else if(kind==='divergence') {
      const p=plot(-2.8,2.8,-2.8,2.8,box,true),r=s.radius,v=M.sphere(r);
      body=p.grid+p.circle(0,0,r,blue,'','#ddecfc66');
      for(let j=0;j<12;j++){const t=j*Math.PI/6,a=[r*Math.cos(t),r*Math.sin(t)],b=[1.28*r*Math.cos(t),1.28*r*Math.sin(t)];body+=p.arrow(a,b,orange);}
      body+=p.segment([0,0],[r,0],green,'',3)+txt(p.X(r/2),p.Y(0)-12,'R',green,'middle');
      read=`球半径 ${math`R=${num(r)}`}；球面积 ${math`4\pi R^2\approx${num(v.area)}`}；法向流速 ${math`\mathbf F\cdot\mathbf n=R`}；曲面通量 ${math`\Phi=4\pi R^3\approx${num(v.flux)}`}；散度累积 ${math`3V\approx${num(3*v.volume)}`}。`;
    }
    return {body,H,read};
  }
  document.querySelectorAll('[data-lab]').forEach(lab=>{
    const kind=lab.dataset.lab,svg=lab.querySelector('svg'),readout=lab.querySelector('.lab-readout');
    const controls=[...lab.querySelectorAll('[data-key]')],defaults=controls.map(c=>c.value),play=lab.querySelector('[data-play]');
    let frame=0,motion=null,paused=false,elapsed=0;
    function render(){
      const state={};controls.forEach(c=>{state[c.dataset.key]=c.type==='range'?Number(c.value):c.value;const out=lab.querySelector(`[data-value="${c.dataset.key}"]`);if(out)out.value=c.value;});
      const W=Math.max(290,Math.min(720,Math.floor(svg.parentElement.clientWidth-16))),d=draw(kind,state,W);
      svg.setAttribute('viewBox',`0 0 ${W} ${d.H}`);svg.innerHTML=d.body;readout.innerHTML=d.read;
    }
    function halt(label='播放一次'){cancelAnimationFrame(frame);frame=0;motion=null;paused=false;elapsed=0;if(play){play.textContent=label;play.setAttribute('aria-pressed','false');}}
    function pause(){if(!motion||paused)return;cancelAnimationFrame(frame);elapsed=performance.now()-motion.start;paused=true;play.textContent='继续播放';play.setAttribute('aria-pressed','false');}
    function animate(now){
      if(!motion||paused)return;
      const t=Math.min(1,(now-motion.start)/5000),c=motion.control,step=Number(c.step),value=motion.from+(motion.to-motion.from)*t;
      c.value=String(Math.round(value/step)*step);render();
      if(t>=1){c.value=String(motion.to);render();halt('再播放一次');}else frame=requestAnimationFrame(animate);
    }
    controls.forEach(c=>c.addEventListener('input',()=>{halt();render();}));
    lab.querySelector('[data-reset]').addEventListener('click',()=>{halt();controls.forEach((c,i)=>{c.value=defaults[i];});render();});
    if(play){play.setAttribute('aria-pressed','false');play.addEventListener('click',()=>{
      if(motion&&!paused){pause();return;}
      if(motion&&paused){paused=false;motion.start=performance.now()-elapsed;play.textContent='暂停';play.setAttribute('aria-pressed','true');frame=requestAnimationFrame(animate);return;}
      const c=controls.find(c=>c.dataset.key===play.dataset.play);let from=Number(c.min),to=Number(c.max);
      if(['derivative','linear'].includes(kind)){from=1;to=0;}
      if(['limit','paths'].includes(kind)){from=Number(c.max);to=Number(c.min);}
      if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){c.value=String(to);render();readout.append(document.createTextNode(' 已按减少动态设置直接显示终点。'));play.textContent='再显示一次终点';return;}
      motion={control:c,from,to,start:performance.now()};paused=false;play.textContent='暂停';play.setAttribute('aria-pressed','true');frame=requestAnimationFrame(animate);
    });}
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
    if('ResizeObserver' in window){let width=0;new ResizeObserver(entries=>{const next=entries[0].contentRect.width;if(Math.abs(next-width)>1){width=next;render();}}).observe(svg.parentElement);}
    render();
  });
})();
