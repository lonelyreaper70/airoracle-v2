// AirOracle V2 — D3Q19 single-relaxation-time lattice-Boltzmann solver.
// This is a real, low-resolution 3D incompressible-flow approximation, not a visual animation.
// It is intended for learning and qualitative exploration, not certification or design release.
const C=[
[0,0,0],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],
[1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],[1,0,1],[-1,0,-1],
[1,0,-1],[-1,0,1],[0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]
];
const W=[1/3,1/18,1/18,1/18,1/18,1/18,1/18,1/36,1/36,1/36,1/36,1/36,1/36,1/36,1/36,1/36,1/36,1/36,1/36];
const O=[0,2,1,4,3,6,5,8,7,10,9,12,11,14,13,16,15,18,17];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function equilibrium(rho,ux,uy,uz,q){const cu=dot(C[q],[ux,uy,uz]),u2=ux*ux+uy*uy+uz*uz;return W[q]*rho*(1+3*cu+4.5*cu*cu-1.5*u2);}
function insideMeshYZ(y,z,positions){
 const hits=[];
 for(let t=0;t<positions.length;t+=9){
  const y0=positions[t+1],z0=positions[t+2],y1=positions[t+4],z1=positions[t+5],y2=positions[t+7],z2=positions[t+8];
  const den=(y1-y2)*(z0-z2)+(z2-z1)*(y0-y2);if(Math.abs(den)<1e-10)continue;
  const a=((y1-y2)*(z-z2)+(z2-z1)*(y-y2))/den;
  const b=((y2-y0)*(z-z2)+(z0-z2)*(y-y2))/den;
  const c=1-a-b;if(a>=-1e-7&&b>=-1e-7&&c>=-1e-7){
   const x=a*positions[t]+b*positions[t+3]+c*positions[t+6];hits.push(x);
  }
 }
 hits.sort((a,b)=>a-b);return hits;
}
self.onmessage=({data})=>{
 const {positions,bounds,speed,aoa}=data;
 const nx=44,ny=28,nz=28,N=nx*ny*nz,dx=(bounds.max[0]-bounds.min[0]),dy=(bounds.max[1]-bounds.min[1]),dz=(bounds.max[2]-bounds.min[2]);
 const span=Math.max(dx,dy,dz,1),xmin=bounds.min[0]-1.8*span,xmax=bounds.max[0]+2.4*span;
 const ymin=bounds.min[1]-1.25*span,ymax=bounds.max[1]+1.25*span,zmin=bounds.min[2]-1.25*span,zmax=bounds.max[2]+1.25*span;
 const sx=(xmax-xmin)/(nx-1),sy=(ymax-ymin)/(ny-1),sz=(zmax-zmin)/(nz-1);
 const solid=new Uint8Array(N),idx=(x,y,z)=>(z*ny+y)*nx+x;
 // Voxelize the imported STL using ray intersections through each Y-Z column.
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++){
  const hits=insideMeshYZ(ymin+y*sy,zmin+z*sz,positions);
  for(let k=0;k+1<hits.length;k+=2){
   const a=Math.max(1,Math.ceil((hits[k]-xmin)/sx)),b=Math.min(nx-2,Math.floor((hits[k+1]-xmin)/sx));
   for(let x=a;x<=b;x++)solid[idx(x,y,z)]=1;
  }
 }
 // D3Q19 BGK LBM. Low lattice Mach number keeps the incompressible approximation meaningful.
 const uL=.055,rad=aoa*Math.PI/180,ux0=uL*Math.cos(rad),uy0=uL*Math.sin(rad),tau=.56,omega=1/tau;
 let f=new Float32Array(19*N),g=new Float32Array(19*N);
 for(let n=0;n<N;n++)for(let q=0;q<19;q++)f[q*N+n]=equilibrium(1,ux0,uy0,0,q);
 const fluid=(x,y,z)=>x>=0&&x<nx&&y>=0&&y<ny&&z>=0&&z<nz&&!solid[idx(x,y,z)];
 let residual=1;
 for(let step=0;step<850;step++){
  // Pull streaming with halfway bounce-back at the STL and tunnel walls.
  for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
   const n=idx(x,y,z);if(solid[n])continue;
   let rho=0,mx=0,my=0,mz=0;
   for(let q=0;q<19;q++){const v=f[q*N+n];rho+=v;mx+=v*C[q][0];my+=v*C[q][1];mz+=v*C[q][2];}
   if(rho<=0)continue;
   const ux=mx/rho,uy=my/rho,uz=mz/rho;
   for(let q=0;q<19;q++){
    const xx=x-C[q][0],yy=y-C[q][1],zz=z-C[q][2],src=idx(xx,yy,zz);
    const incoming=fluid(xx,yy,zz)?f[q*N+src]:f[O[q]*N+n];
    const eq=equilibrium(rho,ux,uy,uz,q);
    g[q*N+n]=incoming-omega*(incoming-eq);
   }
  }
  // Reconstruct inlet and pressure outlet distributions.
  for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++){
   let n=idx(0,y,z);if(!solid[n])for(let q=0;q<19;q++)g[q*N+n]=equilibrium(1,ux0,uy0,0,q);
   n=idx(nx-1,y,z);if(!solid[n])for(let q=0;q<19;q++)g[q*N+n]=equilibrium(1,ux0,uy0,0,q);
  }
  // No-slip top, bottom and side walls.
  for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
   if(x!==0&&x!==nx-1&&y!==0&&y!==ny-1&&z!==0&&z!==nz-1)continue;
   const n=idx(x,y,z);if(solid[n])continue;
   for(let q=0;q<19;q++)g[q*N+n]=f[O[q]*N+n];
  }
  const tmp=f;f=g;g=tmp;
  if(step%100===0)self.postMessage({type:"progress",step:step+1,total:850});
 }
 const velocity=new Float32Array(N*3),cp=new Float32Array(N),mask=new Uint8Array(N);
 let sum=0,count=0,maxV=0;
 for(let z=1;z<nz-1;z++)for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
  const n=idx(x,y,z);if(solid[n])continue;
  let rho=0,mx=0,my=0,mz=0;
  for(let q=0;q<19;q++){const v=f[q*N+n];rho+=v;mx+=v*C[q][0];my+=v*C[q][1];mz+=v*C[q][2];}
  if(rho<=0)continue;
  const vx=mx/rho,vy=my/rho,vz=mz/rho,mag=Math.hypot(vx,vy,vz);
  velocity[3*n]=vx/uL*speed;velocity[3*n+1]=vy/uL*speed;velocity[3*n+2]=vz/uL*speed;
  cp[n]=(rho-1)/(uL*uL/3*1.5);mask[n]=1;
  if(Number.isFinite(mag)){sum+=Math.abs(mag-uL);count++;maxV=Math.max(maxV,mag/uL*speed);}
 }
 residual=count?sum/count/uL:0;
 self.postMessage({type:"done",nx,ny,nz,xmin,ymin,zmin,sx,sy,sz,velocity,cp,mask,maxVelocity:maxV,residual},[velocity.buffer,cp.buffer,mask.buffer]);
};
