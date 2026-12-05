/* Pure calculations shared by the diagrams and numerical verification. */
(function (root) {
  'use strict';
  const add=(u,v)=>u.map((x,i)=>x+v[i]);
  const scale=(u,t)=>u.map(x=>x*t);
  const dot=(u,v)=>u.reduce((s,x,i)=>s+x*v[i],0);
  const norm=u=>Math.sqrt(dot(u,u));
  const apply=(A,v)=>A.map(row=>dot(row,v));
  const det=A=>A[0][0]*A[1][1]-A[0][1]*A[1][0];
  const eps=1e-9;
  function elimination(t){return {row:[1+t,-1+t,1+3*t],solution:[2,1]};}
  function span(mode,c,d){const u=[1,0],v=mode==='parallel'?[2,0]:[1,1];return {u,v,cu:scale(u,c),dv:scale(v,d),sum:add(scale(u,c),scale(v,d)),rank:mode==='parallel'?1:2};}
  const transforms={shear:[[1,1],[0,1]],stretch:[[2,0],[0,.5]],reflect:[[-1,0],[0,1]],collapse:[[1,1],[0,0]]};
  function transform(mode,t){const A=transforms[mode];const M=A.map((r,i)=>r.map((x,j)=>(1-t)*(i===j?1:0)+t*x));const determinant=det(M);return {A,M,det:determinant,area:Math.abs(determinant),rank:Math.abs(determinant)<eps?1:2};}
  function nullspace(mode,t){const A=[[1,2],[0,0]],v=[-2,1],p=mode==='zero'?[0,0]:[1,0],x=add(p,scale(v,t));return {A,v,p,x,output:apply(A,x),delta:scale(v,t)};}
  function basis(angle){const r=angle*Math.PI/180,b1=[Math.cos(r),Math.sin(r)],b2=[-Math.sin(r),Math.cos(r)],v=[2,1];const c=[dot(v,b1),dot(v,b2)];return {b1,b2,v,c,part1:scale(b1,c[0]),part2:scale(b2,c[1]),rebuild:add(scale(b1,c[0]),scale(b2,c[1]))};}
  const eigenMatrices={stretch:[[2,0],[0,1]],reflect:[[-1,0],[0,1]],rotate:[[0,-1],[1,0]]};
  function eigen(mode,angle){const A=eigenMatrices[mode],r=angle*Math.PI/180,v=[Math.cos(r),Math.sin(r)],av=apply(A,v);const cross=v[0]*av[1]-v[1]*av[0];return {A,v,av,cross:Math.abs(cross),isEigen:Math.abs(cross)<eps,lambda:dot(v,av)};}
  function projection(t){const b=[3,1],u=[1,1],q=scale(u,t),e=add(b,scale(q,-1));return {b,u,q,e,squared:dot(e,e),distance:norm(e),orthogonality:dot(e,u),best:2};}
  function leastSquares(cTicks,dTicks){const c=cTicks/6,d=dTicks/6,ts=[0,1,2],ys=[1,2,2],pred=ts.map(t=>c+d*t),residual=ys.map((y,i)=>y-pred[i]),squares=residual.map(x=>x*x);return {c,d,ts,ys,pred,residual,squares,sse:squares.reduce((s,x)=>s+x,0),normal:[residual.reduce((s,x)=>s+x,0),dot(ts,residual)],isBest:Math.abs(c-7/6)<eps&&Math.abs(d-.5)<eps};}
  const api={add,scale,dot,norm,apply,det,elimination,span,transform,nullspace,basis,eigen,projection,leastSquares};
  if(typeof module!=='undefined'&&module.exports) module.exports=api; else root.LAMath=api;
})(typeof globalThis!=='undefined'?globalThis:this);
