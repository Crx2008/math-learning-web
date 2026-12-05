(function () {
  'use strict';
  const M=window.LAMath;
  const C={blue:'#125acf',orange:'#b65e08',green:'#087b78',purple:'#8454a6',ink:'#192f49',gray:'#8a9eaf',grid:'#e1e8f0'};
  const f=(x,p=3)=>Math.abs(x)<.0000001?'0':Number(x.toFixed(p)).toString().replace('-', '−');
  const vec=v=>'('+v.map(x=>f(x)).join(', ')+')';
  const matrix=A=>'<span class="matrix" style="grid-template-columns:repeat('+A[0].length+',auto)">'+A.map(row=>row.map(v=>'<span>'+f(v)+'</span>').join('')).join('')+'</span>';
  const frac=(ticks,base=6)=>{const a=Math.abs(ticks);if(a<1e-8)return '0';if(ticks%base===0)return f(ticks/base);const gcd=(a,b)=>b?gcd(b,a%b):a,g=gcd(a,base);return (ticks<0?'−':'')+(a/g)+'/'+(base/g);};
  function p(text){return '<p>'+text+'</p>';}

  class Plot {
    constructor(id,title,origin=[240,180],scale=45,labels=['x','y']){
      this.id=id;this.title=title;this.o=origin;this.s=scale;this.labels=labels;this.items=[];
      this.bounds=[(24-origin[0])/scale,(456-origin[0])/scale,(origin[1]-336)/scale,(origin[1]-24)/scale];
      this.grid();
    }
    pt(v){return [this.o[0]+v[0]*this.s,this.o[1]-v[1]*this.s];}
    line(a,b,color=C.gray,width=2,dash=''){
      const x=this.pt(a),y=this.pt(b);
      this.items.push(`<line x1="${x[0]}" y1="${x[1]}" x2="${y[0]}" y2="${y[1]}" stroke="${color}" stroke-width="${width}" ${dash?`stroke-dasharray="${dash}"`:''}/>`);
    }
    label(v,text,color=C.ink,dx=9,dy=-10){const q=this.pt(v);this.items.push(`<text x="${q[0]+dx}" y="${q[1]+dy}" style="fill:${color}">${text}</text>`);}
    dot(v,color=C.green,r=5,hollow=false){const q=this.pt(v);this.items.push(`<circle cx="${q[0]}" cy="${q[1]}" r="${r}" fill="${hollow?'#fafcfe':color}" stroke="${color}" stroke-width="2"/>`);}
    polygon(vs,color,opacity=.2,stroke=color){const points=vs.map(v=>this.pt(v).join(',')).join(' ');this.items.push(`<polygon points="${points}" fill="${color}" fill-opacity="${opacity}" stroke="${stroke}" stroke-width="2"/>`);}
    arrow(a,b,color,width=3,dash=''){
      this.line(a,b,color,width,dash);const x=this.pt(a),y=this.pt(b),dx=y[0]-x[0],dy=y[1]-x[1],len=Math.hypot(dx,dy);
      if(len<1e-6){this.dot(b,color,3);return;}
      const ux=dx/len,uy=dy/len,h=Math.min(10,len*.5),w=h*.5;
      this.items.push(`<polygon points="${y.join(',')} ${y[0]-h*ux+w*uy},${y[1]-h*uy-w*ux} ${y[0]-h*ux-w*uy},${y[1]-h*uy+w*ux}" fill="${color}"/>`);
    }
    equation(a,b,c,color,width=2,dash=''){
      const [xmin,xmax,ymin,ymax]=this.bounds,ends=[];
      if(Math.abs(b)>1e-9){ends.push([xmin,(c-a*xmin)/b],[xmax,(c-a*xmax)/b]);}
      if(Math.abs(a)>1e-9){ends.push([(c-b*ymin)/a,ymin],[(c-b*ymax)/a,ymax]);}
      const valid=ends.filter(([x,y])=>x>=xmin-1e-8&&x<=xmax+1e-8&&y>=ymin-1e-8&&y<=ymax+1e-8);
      const distinct=valid.filter((v,i)=>!valid.slice(0,i).some(w=>Math.hypot(v[0]-w[0],v[1]-w[1])<1e-8));
      if(distinct.length>1)this.line(distinct[0],distinct[1],color,width,dash);
    }
    axisDirection(v,color){this.equation(-v[1],v[0],0,color,2,'7 5');}
    grid(){
      const [xmin,xmax,ymin,ymax]=this.bounds;
      for(let x=Math.ceil(xmin);x<=xmax;x++){this.line([x,ymin],[x,ymax],x===0?'#8398ae':C.grid,x===0?1.5:1);if(x!==0){const q=this.pt([x,0]);this.items.push(`<text class="tick" x="${q[0]-4}" y="${Math.min(333,q[1]+17)}">${x}</text>`);}}
      for(let y=Math.ceil(ymin);y<=ymax;y++){this.line([xmin,y],[xmax,y],y===0?'#8398ae':C.grid,y===0?1.5:1);if(y!==0){const q=this.pt([0,y]);this.items.push(`<text class="tick" x="${Math.max(27,q[0]+5)}" y="${q[1]-4}">${y}</text>`);}}
      this.label([xmax-.18,0],this.labels[0],C.ink,-9,-9);this.label([0,ymax-.18],this.labels[1],C.ink,9,8);this.label([0,0],'0',C.gray,-15,18);
    }
    html(){return `<svg viewBox="0 0 480 360" role="img" aria-label="${this.title}"><defs><clipPath id="clip-${this.id}"><rect x="22" y="22" width="436" height="316"/></clipPath></defs><g clip-path="url(#clip-${this.id})">${this.items.join('')}</g></svg>`;}
  }

  const views={
    elimination(s){
      const r=M.elimination(s.t),g=new Plot('elimination','消元时两条直线始终交于 (2,1)',[145,260],52);
      g.equation(1,-1,1,C.gray,2,'6 6');g.equation(1,1,3,C.blue,3);g.equation(...r.row,C.orange,3);
      g.dot(r.solution,C.ink,6);g.label(r.solution,'(2,1)',C.ink,11,24);
      return {svg:g.html(),readout:p(`<strong>保留：</strong>x+y=3　<strong>替换：</strong>R₂←R₂+${f(s.t)}R₁`)+p(`<span class="numbers">(${f(r.row[0])})x + (${f(r.row[1])})y = ${f(r.row[2])}</span>`)+p(`增广矩阵：${matrix([[1,1,3],r.row])}（最后一列为右侧常数）`)+p(s.t===1?'现在第二行是 2x=4；再用第一行得 y=1。':'系数与右侧常数同时改变，交点仍为 (2,1)。')};
    },
    span(s){
      const r=M.span(s.mode,s.c,s.d),g=new Plot('span','两个向量组合出的点与目标 (1,1)',[240,210],31);
      for(let c=-2;c<=2;c+=.5)for(let d=-2;d<=2;d+=.5){g.dot(M.span(s.mode,c,d).sum,'#c6dbe6',2);}
      if(s.mode==='parallel')g.equation(0,1,0,C.purple,3,'7 5');
      g.arrow([0,0],r.cu,C.blue,4);g.arrow(r.cu,r.sum,C.orange,3);g.dot([1,1],C.ink,8,true);g.label([1,1],'b',C.ink,-20,-15);
      g.dot(r.sum,C.green,6);g.label(r.sum,'s',C.green,12,20);
      const error=M.norm(M.add(r.sum,[-1,-1]));
      return {svg:g.html(),readout:p(`u=${vec(r.u)}，v=${vec(r.v)}`)+p(`<strong>s = ${f(s.c)}u + ${f(s.d)}v = ${vec(r.sum)}</strong>`)+p(`与目标 b=(1,1) 的距离：${f(error)}。`)+p(s.mode==='parallel'?'两个旋钮只能改变横坐标。全部组合仍在横轴，达不到 b。':error<1e-7?'已拼出 b。改变任意系数试试：这组无关向量对这个目标只有一种配法。':'这两条方向可张成整个平面。试 c=0、d=1，恰好得到目标。')};
    },
    transform(s){
      const r=M.transform(s.mode,s.t),g=new Plot('transform','原网格与当前矩阵作用后的网格',[210,210],45),T=v=>M.apply(r.M,v);
      for(let k=-3;k<=3;k++){
        g.line([-3,k],[3,k],C.gray,1,'4 5');g.line([k,-3],[k,3],C.gray,1,'4 5');
        g.line(T([-3,k]),T([3,k]),'#84afe1',1.5);g.line(T([k,-3]),T([k,3]),'#84afe1',1.5);
      }
      const square=[[0,0],[1,0],[1,1],[0,1]];for(let j=0;j<4;j++)g.line(square[j],square[(j+1)%4],C.gray,2,'5 4');
      g.polygon(square.map(T),C.green,.24);g.arrow([0,0],T([1,0]),C.blue,4);g.arrow([0,0],T([0,1]),C.orange,3,'5 3');
      g.label(T([1,0]),'Me₁',C.blue,10,23);g.label(T([0,1]),'Me₂',C.orange,10,-12);
      return {svg:g.html(),readout:p(`目标 A=${matrix(r.A)}　当前 M=${matrix(r.M)}`)+p(`<strong>当前 det M=${f(r.det)}；面积=${f(r.area)}；秩=${r.rank}</strong>`)+p(Math.abs(r.det)<1e-8?'当前矩阵把整个平面压到一条线上，两个列向量不再提供两个独立方向。':r.det<0?'当前有向面积为负：取向反转。实际面积仍取正的绝对值。':'当前两条列方向独立，没有丢失维度。')+p(s.t===1?'已到 100%，此时显示的就是目标 A 的作用。':'还在过渡过程中；本行数值属于当前 M，不是最终 A。')};
    },
    nullspace(s){
      const r=M.nullspace(s.mode,s.t),left=new Plot('null-input','输入 x 沿零空间方向改变',[240,200],42),right=new Plot('null-output','输出 Ax 保持不变',[240,200],42);
      left.equation(1,2,s.mode==='zero'?0:1,C.gray,2,'5 4');left.arrow([0,0],r.v,C.purple,3,'5 3');left.label(r.v,'v',C.purple,-18,-8);
      left.dot(r.p,C.gray,8,true);left.arrow(r.p,r.x,C.green,3);left.dot(r.x,C.green,5);left.label(r.x,'x',C.green,10,23);
      right.equation(0,1,0,'#7ab1ab',4);right.arrow([0,0],r.output,C.orange,4);right.dot(r.output,C.orange,7);right.label(r.output,'Ax',C.orange,10,-15);
      return {svg:'<div class="plot-pair"><div><h3>输入平面（x）</h3>'+left.html()+'</div><div><h3>输出平面（Ax）</h3>'+right.html()+'</div></div>',readout:p(`A=${matrix(r.A)}，v=(−2,1)，Av=(0,0)`)+p(`<strong>x = ${vec(r.p)} + ${f(s.t)}v = ${vec(r.x)}；Ax = ${vec(r.output)}</strong>`)+p(s.mode==='zero'?'左图这条过原点的直线就是 Nul A。t 可取任意实数，每个输入都落到右图原点。':'左图的解集是零空间的平移；它本身不经过原点。输入各不相同，右图输出却相同。')+p('rank A=1，dim Nul A=1，二者相加为列数 2。')};
    },
    basis(s){
      const r=M.basis(s.angle),g=new Plot('basis','固定向量 (2,1) 在旋转基下的分量',[170,225],54);
      g.axisDirection(r.b1,'#86abe0');g.axisDirection(r.b2,'#d7a879');
      g.arrow([0,0],r.b1,C.blue,2);g.arrow([0,0],r.b2,C.orange,2);g.label(r.b1,'b₁',C.blue,7,-10);g.label(r.b2,'b₂',C.orange,-24,-8);
      g.arrow([0,0],r.part1,C.blue,4);g.arrow(r.part1,r.v,C.orange,3,'6 4');g.arrow([0,0],r.v,C.green,3);g.dot(r.v,C.green,6);g.label(r.v,'v=(2,1)',C.green,12,-14);
      return {svg:g.html(),readout:p(`b₁=${vec(r.b1)}，b₂=${vec(r.b2)}`)+p(`<strong>标准坐标 v=(2,1)；新坐标 [v]ᴮ=${vec(r.c)}</strong>`)+p(`分量相加：c₁b₁=${vec(r.part1)}，c₂b₂=${vec(r.part2)}`)+p(`恢复实际向量：${vec(r.part1)}+${vec(r.part2)}=${vec(r.rebuild)}。绿色终点始终不动。`)};
    },
    eigen(s){
      const r=M.eigen(s.mode,s.angle),g=new Plot('eigen','输入单位向量与它的输出方向',[240,195],68);
      g.axisDirection(r.v,C.gray);g.arrow([0,0],r.av,C.orange,4,'8 4');g.arrow([0,0],r.v,C.blue,3);
      g.label(r.v,'v',C.blue,12,22);g.label(r.av,'Av',C.orange,12,-14);
      return {svg:g.html(),readout:p(`A=${matrix(r.A)}，v=${vec(r.v)}，Av=${vec(r.av)}`)+p(`共线指标 = ${f(r.cross,5)}（显示值已四舍五入）。`)+p(r.isEigen?`<strong>这是特征方向：Av=${f(r.lambda)}v，λ=${f(r.lambda)}。</strong>`:'<strong>当前不共线：没有一个标量能把整个 v 同时变成 Av。</strong>')+p(s.mode==='rotate'?'90° 旋转让所有实方向转到垂直方向；共线指标始终是 1。':'精确检查水平或竖直方向；仅仅“看起来很接近”不能代替 Av=λv。')};
    },
    projection(s){
      const r=M.projection(s.t),g=new Plot('projection','候选点到目标的距离与正交条件',[110,285],59);
      g.equation(1,-1,0,'#729aca',2);g.arrow([0,0],r.q,C.green,3);g.line(r.q,r.b,C.orange,3,'7 5');g.dot(r.b,C.ink,6);g.dot(r.q,C.green,6);
      g.label(r.b,'b=(3,1)',C.ink,12,0);g.label(r.q,'q',C.green,-22,-10);
      if(Math.abs(s.t-2)<1e-8){const t=.17;g.line([2-t,2-t],[2,2-2*t],C.orange,2);g.line([2,2-2*t],[2+t,2-t],C.orange,2);}
      return {svg:g.html(),readout:p(`q=${vec(r.q)}，e=b−q=${vec(r.e)}`)+p(`<strong>距离平方 ‖e‖²=${f(r.squared)}；距离 ‖e‖=${f(r.distance)}</strong>`)+p(`e·u=${f(r.orthogonality)}。`)+p(Math.abs(s.t-2)<1e-8?'已达到最近点 p=(2,2)：误差与直线正交，距离平方为 2。':'还不是投影。让 t 接近 2，试着让距离平方继续降低；比较点积何时变成 0。')};
    },
    leastSquares(s){
      const r=M.leastSquares(s.c,s.d),ymin=Math.min(-.7,...r.pred.map(y=>y-.7)),ymax=Math.max(3.2,...r.pred.map(y=>y+.7)),scale=Math.min(62,276/(ymax-ymin));
      const g=new Plot('least','三个观测点与直线之间的竖直残差',[240-scale,24+ymax*scale],scale,['t','y']);
      g.equation(-r.d,1,r.c,C.blue,3);
      r.ts.forEach((t,i)=>{g.line([t,r.pred[i]],[t,r.ys[i]],C.orange,3,'5 4');g.dot([t,r.pred[i]],C.blue,5,true);g.dot([t,r.ys[i]],C.ink,5);g.label([t,r.ys[i]],'P'+(i+1),C.ink,10,-12);});
      const predTicks=r.ts.map(t=>s.c+s.d*t),residualTicks=r.ys.map((y,i)=>6*y-predTicks[i]),squaredTicks=residualTicks.map(v=>v*v);
      const table='<div class="table-wrap"><table><thead><tr><th>t</th><th>观测 y</th><th>预测</th><th>残差 r</th><th>r²</th></tr></thead><tbody>'+r.ts.map((t,i)=>`<tr><td>${t}</td><td>${r.ys[i]}</td><td>${frac(predTicks[i])}</td><td>${frac(residualTicks[i])}</td><td>${frac(squaredTicks[i],36)}</td></tr>`).join('')+'</tbody></table></div>';
      return {svg:g.html(),readout:p(`<strong>预测 y=(${frac(s.c)})+(${frac(s.d)})t；平方误差和=${frac(squaredTicks.reduce((a,b)=>a+b,0),36)}</strong>（约 ${f(r.sse,5)}）`)+table+p(`Σrᵢ=${frac(residualTicks.reduce((a,b)=>a+b,0))}，Σtᵢrᵢ=${frac(residualTicks.reduce((sum,v,i)=>sum+r.ts[i]*v,0))}。`)+p(r.isBest?'达到精确最优参数：c=7/6，d=1/2。两个正交条件同时为 0，误差平方和为 1/6。':'误差正负可能抵消，但平方和不会。观察两条正交条件是否都为 0。')};
    }
  };

  function mount(el){
    const kind=el.dataset.lab,inputs=[...el.querySelectorAll('[data-key]')],stage=el.querySelector('.lab-stage'),out=el.querySelector('.lab-readout'),play=el.querySelector('[data-action=play]');
    const initial=Object.fromEntries(inputs.map(i=>[i.dataset.key,i.type==='range'?Number(i.value):i.value]));
    let state={...initial},frame=0,running=false;
    const playLabel=play?play.textContent:'',reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
    function sync(){inputs.forEach(input=>{const key=input.dataset.key;input.value=state[key];const output=el.querySelector('[data-value="'+key+'"]');if(output){const label=kind==='leastSquares'?frac(state[key]):key==='angle'?f(state[key],1)+'°':kind==='transform'&&key==='t'?Math.round(state[key]*100)+'%':f(state[key],2);output.textContent=label;input.setAttribute('aria-valuetext',label);}});}
    function draw(){const v=views[kind](state);stage.innerHTML=v.svg;out.innerHTML=v.readout;sync();}
    function stop(){if(frame)cancelAnimationFrame(frame);frame=0;running=false;if(play)play.textContent=playLabel;}
    function animate(){
      if(running){stop();return;}
      let key='t',target=1,from=state.t,duration=4200;
      if(kind==='projection'){target=2;duration=2200;}
      else if(kind==='eigen'){key='angle';target=180;duration=7200;from=state.angle>=180?0:state.angle;}
      else if(state.t>=1)from=0;
      if(reduced.matches){state[key]=target;draw();return;}
      running=true;play.textContent='暂停';let start=null;
      const tick=now=>{if(!running)return;if(start===null)start=now;const p=Math.min(1,(now-start)/duration);state[key]=from+(target-from)*p;draw();if(p<1)frame=requestAnimationFrame(tick);else{state[key]=target;draw();stop();}};
      frame=requestAnimationFrame(tick);
    }
    inputs.forEach(input=>input.addEventListener('input',()=>{stop();state[input.dataset.key]=input.type==='range'?Number(input.value):input.value;draw();}));
    el.querySelectorAll('[data-action]').forEach(button=>button.addEventListener('click',()=>{
      const action=button.dataset.action;if(action==='play'){animate();return;}stop();
      if(action==='reset')state={...initial};
      else if(action==='end')state.t=1;
      else if(action==='target'){state.mode='independent';state.c=0;state.d=1;}
      else if(action==='best'){state.c=7;state.d=3;}
      else if(['0','45','90'].includes(action))state.angle=Number(action);
      draw();
    }));
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    function motionNote(){el.querySelector('.lab-motion-note').textContent=(play?(reduced.matches?'系统已减少动态效果：播放按钮直接显示结果。':'动画可暂停，也可用滑块逐步查看。'):'拖动滑块逐步查看。')+'键盘 Tab 选中滑块后，用方向键微调。';}
    if(reduced.addEventListener)reduced.addEventListener('change',()=>{stop();motionNote();});
    motionNote();
    if('IntersectionObserver' in window){new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();},{threshold:0}).observe(el);}
    draw();el.querySelector('.lab-interactive').hidden=false;
  }
  document.querySelectorAll('[data-lab]').forEach(el=>{try{mount(el);}catch(error){const notice=document.createElement('p');notice.className='lab-error';notice.textContent='图解暂时未能加载，可先阅读下方公式解释；刷新页面后再试。';el.insertBefore(notice,el.querySelector('.lab-boundary'));console.error(error);}});
})();
