(function (root) {
  'use strict';
  const M = {
    secant(a, h) { return h === 0 ? null : 2 * a + h; },
    linear(a, h) { return {actual: 2*a*h+h*h, predicted: 2*a*h, error:h*h}; },
    riemann(n, method) {
      let sum=0; const shift = method === 'left' ? 0 : method === 'right' ? 1 : 0.5;
      for (let i=0;i<n;i++) sum += ((i+shift)/n)**2/n;
      return sum;
    },
    euler(n) { return Array.from({length:n+1},(_,k)=>[k/n,(1+1/n)**k]); },
    geometric(r,n) { const total=1/(1-r), remainder=r**n/(1-r); return {sum:total-remainder,total,remainder}; },
    factorial(n) { let v=1; for(let i=2;i<=n;i++)v*=i; return v; },
    taylor(x,n) { let term=1,sum=1;for(let k=1;k<=n;k++){term*=x/k;sum+=term;}return sum; },
    taylorBound(x,n) { return Math.exp(Math.max(0,x))*Math.abs(x)**(n+1)/M.factorial(n+1); },
    path(k,t) { return {x:t,y:k*t,value:k/(1+k*k)}; },
    directional(degrees) { const t=degrees*Math.PI/180;return 2*(Math.cos(t)+Math.sin(t)); },
    saddle(degrees,t) { return t*t*Math.cos(2*degrees*Math.PI/180); },
    patch(r,w,angle=Math.PI/8) { return {approx:r*w*angle,exact:(r*w+w*w/2)*angle}; },
    circulation(r,degrees,direction=1) { return direction*r*r*degrees*Math.PI/180; },
    sphere(r) { return {area:4*Math.PI*r*r,volume:4*Math.PI*r**3/3,flux:4*Math.PI*r**3}; }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports=M;
  else root.CalculusMath=M;
})(typeof globalThis !== 'undefined' ? globalThis : this);
