// vendor\allweather.bundle.js
/*! AllWeatherJS v0.3.0
MIT License

Copyright (c) 2026 Max Liebscher and AllWeatherJS contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
 */
var AWX=(()=>{var Lf=Object.defineProperty;var e1=Object.getOwnPropertyDescriptor;var t1=Object.getOwnPropertyNames;var n1=Object.prototype.hasOwnProperty;var mi=(n,e,t)=>()=>{if(t)throw t[0];try{return n&&(e=n(n=0)),e}catch(i){throw t=[i],i}};var Ry=(n,e)=>{for(var t in e)Lf(n,t,{get:e[t],enumerable:!0})},i1=(n,e,t,i)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of t1(e))!n1.call(n,s)&&s!==t&&Lf(n,s,{get:()=>e[s],enumerable:!(i=e1(e,s))||i.enumerable});return n};var s1=n=>i1(Lf({},"__esModule",{value:!0}),n);function r1(n){for(let e=n.length-1;e>=0;--e)if(n[e]>=65535)return!0;return!1}function Qy(n){return ArrayBuffer.isView(n)&&!(n instanceof DataView)}function hl(n){return document.createElementNS("http://www.w3.org/1999/xhtml",n)}function Ip(){let n=hl("canvas");return n.style.display="block",n}function Zr(...n){let e="THREE."+n.shift();na?na("log",e,...n):console.log(e,...n)}function e_(n){let e=n[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=n[1];t&&t.isStackTrace?n[0]+=" "+t.getLocation():n[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return n}function xe(...n){n=e_(n);let e="THREE."+n.shift();if(na)na("warn",e,...n);else{let t=n[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...n)}}function Te(...n){n=e_(n);let e="THREE."+n.shift();if(na)na("error",e,...n);else{let t=n[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...n)}}function an(...n){let e=n.join(" ");e in Cy||(Cy[e]=!0,xe(...n))}function t_(n,e,t){return new Promise(function(i,s){function r(){switch(n.clientWaitSync(e,n.SYNC_FLUSH_COMMANDS_BIT,0)){case n.WAIT_FAILED:s();break;case n.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:i()}}setTimeout(r,t)})}function $s(){let n=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Dn[n&255]+Dn[n>>8&255]+Dn[n>>16&255]+Dn[n>>24&255]+"-"+Dn[e&255]+Dn[e>>8&255]+"-"+Dn[e>>16&15|64]+Dn[e>>24&255]+"-"+Dn[t&63|128]+Dn[t>>8&255]+"-"+Dn[t>>16&255]+Dn[t>>24&255]+Dn[i&255]+Dn[i>>8&255]+Dn[i>>16&255]+Dn[i>>24&255]).toLowerCase()}function yt(n,e,t){return Math.max(e,Math.min(t,n))}function Lp(n,e){return(n%e+e)%e}function o1(n,e,t,i,s){return i+(n-e)*(s-i)/(t-e)}function a1(n,e,t){return n!==e?(t-n)/(e-n):0}function nl(n,e,t){return(1-t)*n+t*e}function l1(n,e,t,i){return nl(n,e,1-Math.exp(-t*i))}function c1(n,e=1){return e-Math.abs(Lp(n,e*2)-e)}function u1(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*(3-2*n))}function h1(n,e,t){return n<=e?0:n>=t?1:(n=(n-e)/(t-e),n*n*n*(n*(n*6-15)+10))}function d1(n,e){return n+Math.floor(Math.random()*(e-n+1))}function f1(n,e){return n+Math.random()*(e-n)}function p1(n){return n*(.5-Math.random())}function m1(n){n!==void 0&&(Ny=n);let e=Ny+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function g1(n){return n*tl}function x1(n){return n*Kr}function y1(n){return(n&n-1)===0&&n!==0}function _1(n){return Math.pow(2,Math.ceil(Math.log(n)/Math.LN2))}function v1(n){return Math.pow(2,Math.floor(Math.log(n)/Math.LN2))}function b1(n,e,t,i,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+i)/2),u=o((e+i)/2),d=r((e-i)/2),h=o((e-i)/2),f=r((i-e)/2),m=o((i-e)/2);switch(s){case"XYX":n.set(a*u,l*d,l*h,a*c);break;case"YZY":n.set(l*h,a*u,l*d,a*c);break;case"ZXZ":n.set(l*d,l*h,a*u,a*c);break;case"XZX":n.set(a*u,l*m,l*f,a*c);break;case"YXY":n.set(l*f,a*u,l*m,a*c);break;case"ZYZ":n.set(l*m,l*f,a*u,a*c);break;default:xe("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Zi(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return n/4294967295;case Uint16Array:return n/65535;case Uint8Array:return n/255;case Int32Array:return Math.max(n/2147483647,-1);case Int16Array:return Math.max(n/32767,-1);case Int8Array:return Math.max(n/127,-1);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function Et(n,e){switch(e.constructor){case Float32Array:return n;case Uint32Array:return Math.round(n*4294967295);case Uint16Array:return Math.round(n*65535);case Uint8Array:return Math.round(n*255);case Int32Array:return Math.round(n*2147483647);case Int16Array:return Math.round(n*32767);case Int8Array:return Math.round(n*127);default:throw new Error("THREE.MathUtils: Invalid component type.")}}function T1(){let n={enabled:!0,workingColorSpace:_r,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===St&&(s.r=qs(s.r),s.g=qs(s.g),s.b=qs(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===St&&(s.r=Ko(s.r),s.g=Ko(s.g),s.b=Ko(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ui?ta:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return an("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),n.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return an("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),n.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],i=[.3127,.329];return n.define({[_r]:{primaries:e,whitePoint:i,transfer:ta,toXYZ:Fy,fromXYZ:Iy,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Un},outputColorSpaceConfig:{drawingBufferColorSpace:Un}},[Un]:{primaries:e,whitePoint:i,transfer:St,toXYZ:Fy,fromXYZ:Iy,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Un}}}),n}function qs(n){return n<.04045?n*.0773993808:Math.pow(n*.9478672986+.0521327014,2.4)}function Ko(n){return n<.0031308?n*12.92:1.055*Math.pow(n,.41666)-.055}function Of(n){return typeof HTMLImageElement<"u"&&n instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&n instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&n instanceof ImageBitmap?Tu.getDataURL(n):n.data?{data:Array.from(n.data),width:n.width,height:n.height,type:n.data.constructor.name}:(xe("Texture: Unable to serialize Texture."),{})}function zf(n,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?n+(e-n)*6*t:t<1/2?e:t<2/3?n+(e-n)*6*(2/3-t):n}function jf(n,e,t,i,s){for(let r=0,o=n.length-3;r<=o;r+=3){Xr.fromArray(n,r);let a=s.x*Math.abs(Xr.x)+s.y*Math.abs(Xr.y)+s.z*Math.abs(Xr.z),l=e.dot(Xr),c=t.dot(Xr),u=i.dot(Xr);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>a)return!1}return!0}function F1(){let n=new ArrayBuffer(4),e=new Float32Array(n),t=new Uint32Array(n),i=new Uint32Array(512),s=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(i[l]=0,i[l|256]=32768,s[l]=24,s[l|256]=24):c<-14?(i[l]=1024>>-c-14,i[l|256]=1024>>-c-14|32768,s[l]=-c-1,s[l|256]=-c-1):c<=15?(i[l]=c+15<<10,i[l|256]=c+15<<10|32768,s[l]=13,s[l|256]=13):c<128?(i[l]=31744,i[l|256]=64512,s[l]=24,s[l|256]=24):(i[l]=31744,i[l|256]=64512,s[l]=13,s[l|256]=13)}let r=new Uint32Array(2048),o=new Uint32Array(64),a=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,u=0;for(;(c&8388608)===0;)c<<=1,u-=8388608;c&=-8388609,u+=947912704,r[l]=c|u}for(let l=1024;l<2048;++l)r[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)o[l]=l<<23;o[31]=1199570944,o[32]=2147483648;for(let l=33;l<63;++l)o[l]=2147483648+(l-32<<23);o[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(a[l]=1024);return{floatView:e,uint32View:t,baseTable:i,shiftTable:s,mantissaTable:r,exponentTable:o,offsetTable:a}}function I1(n){Math.abs(n)>65504&&xe("DataUtils.toHalfFloat(): Value out of range."),n=yt(n,-65504,65504),Ws.floatView[0]=n;let e=Ws.uint32View[0],t=e>>23&511;return Ws.baseTable[t]+((e&8388607)>>Ws.shiftTable[t])}function D1(n){let e=n>>10;return Ws.uint32View[0]=Ws.mantissaTable[Ws.offsetTable[e]+(n&1023)]+Ws.exponentTable[e],Ws.floatView[0]}function V1(n,e,t,i,s,r,o,a){let l;if(e.side===Qt?l=i.intersectTriangle(o,r,s,!0,a):l=i.intersectTriangle(s,r,o,e.side===Pi,a),l===null)return null;fu.copy(a),fu.applyMatrix4(n.matrixWorld);let c=t.ray.origin.distanceTo(fu);return c<t.near||c>t.far?null:{distance:c,point:fu.clone(),object:n}}function pu(n,e,t,i,s,r,o,a,l,c){n.getVertexPosition(a,cu),n.getVertexPosition(l,uu),n.getVertexPosition(c,hu);let u=V1(n,e,t,i,cu,uu,hu,Wy);if(u){let d=new D;gr.getBarycoord(Wy,cu,uu,hu,d),s&&(u.uv=gr.getInterpolatedAttribute(s,a,l,c,d,new Je)),r&&(u.uv1=gr.getInterpolatedAttribute(r,a,l,c,d,new Je)),o&&(u.normal=gr.getInterpolatedAttribute(o,a,l,c,d,new D),u.normal.dot(i.direction)>0&&u.normal.multiplyScalar(-1));let h={a,b:l,c,normal:new D,materialIndex:0};gr.getNormal(cu,uu,hu,h.normal),u.face=h,u.barycoord=d}return u}function co(n){let e={};for(let t in n){e[t]={};for(let i in n[t]){let s=n[t][i];if($y(s))s.isRenderTargetTexture?(xe("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][i]=null):e[t][i]=s.clone();else if(Array.isArray(s))if($y(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][i]=r}else e[t][i]=s.slice();else e[t][i]=s}}return e}function On(n){let e={};for(let t=0;t<n.length;t++){let i=co(n[t]);for(let s in i)e[s]=i[s]}return e}function $y(n){return n&&(n.isColor||n.isMatrix3||n.isMatrix4||n.isVector2||n.isVector3||n.isVector4||n.isTexture||n.isQuaternion)}function H1(n){let e=[];for(let t=0;t<n.length;t++)e.push(n[t].clone());return e}function Up(n){let e=n.getRenderTarget();return e===null?n.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:st.workingColorSpace}function gu(n,e){return!n||n.constructor===e?n:typeof e.BYTES_PER_ELEMENT=="number"?new e(n):Array.prototype.slice.call(n)}function lh(n,e,t,i){let s=eA(i);switch(t){case Ju:return n*e;case eh:return n*e/s.components*s.byteLength;case Cl:return n*e/s.components*s.byteLength;case Nn:return n*e*2/s.components*s.byteLength;case Nl:return n*e*2/s.components*s.byteLength;case Qu:return n*e*3/s.components*s.byteLength;case An:return n*e*4/s.components*s.byteLength;case Pl:return n*e*4/s.components*s.byteLength;case fa:case pa:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case ma:case ga:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Il:case Ll:return Math.max(n,16)*Math.max(e,8)/4;case Fl:case Dl:return Math.max(n,8)*Math.max(e,8)/2;case Ul:case Bl:case Vl:case kl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*8;case Ol:case oo:case zl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Gl:return Math.floor((n+3)/4)*Math.floor((e+3)/4)*16;case Hl:return Math.floor((n+4)/5)*Math.floor((e+3)/4)*16;case Wl:return Math.floor((n+4)/5)*Math.floor((e+4)/5)*16;case $l:return Math.floor((n+5)/6)*Math.floor((e+4)/5)*16;case ql:return Math.floor((n+5)/6)*Math.floor((e+5)/6)*16;case Xl:return Math.floor((n+7)/8)*Math.floor((e+4)/5)*16;case Yl:return Math.floor((n+7)/8)*Math.floor((e+5)/6)*16;case jl:return Math.floor((n+7)/8)*Math.floor((e+7)/8)*16;case Zl:return Math.floor((n+9)/10)*Math.floor((e+4)/5)*16;case Kl:return Math.floor((n+9)/10)*Math.floor((e+5)/6)*16;case Jl:return Math.floor((n+9)/10)*Math.floor((e+7)/8)*16;case Ql:return Math.floor((n+9)/10)*Math.floor((e+9)/10)*16;case ec:return Math.floor((n+11)/12)*Math.floor((e+9)/10)*16;case tc:return Math.floor((n+11)/12)*Math.floor((e+11)/12)*16;case nc:case ic:case sc:return Math.ceil(n/4)*Math.ceil(e/4)*16;case rc:case oc:return Math.ceil(n/4)*Math.ceil(e/4)*8;case ao:case ac:return Math.ceil(n/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function eA(n){switch(n){case ci:case Yu:return{byteLength:1,components:1};case so:case ju:case Wt:return{byteLength:2,components:1};case El:case Rl:return{byteLength:2,components:4};case bi:case da:case ui:return{byteLength:4,components:1};case Zu:case Ku:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${n}.`)}var lp,Bu,cp,up,io,Ou,Qi,Pi,Qt,Bn,ai,Xs,Vu,ku,zu,hp,dp,ps,fp,pp,mp,gp,xp,yp,_p,vp,Jo,Qo,bp,Tp,Sp,Mp,wp,Yy,jy,Zy,Ky,il,sl,rl,yr,ol,al,ll,cl,Gu,Ap,Ep,jn,Hu,Wu,$u,ua,Rp,qu,Xu,Sl,Li,es,Ml,wl,Rr,Ys,ii,ea,Ht,Cp,ha,bt,Al,li,Np,ci,Yu,ju,so,da,bi,ui,Wt,El,Rl,ro,Zu,Ku,Ju,Qu,An,Ki,js,eh,Cl,Nn,Nl,Pl,fa,pa,ma,ga,Fl,Il,Dl,Ll,Ul,Bl,Ol,Vl,kl,oo,zl,Gl,Hl,Wl,$l,ql,Xl,Yl,jl,Zl,Kl,Jl,Ql,ec,tc,nc,ic,sc,rc,oc,ao,ac,ul,vu,_u,ip,sp,rp,op,Jy,lo,th,Ui,Un,_r,ta,St,lc,nh,Pp,mr,bu,ih,cc,sh,Zs,xa,rh,ys,oh,vr,ya,Fp,Wn,Fi,ah,Cy,na,Dp,yi,Dn,Ny,tl,Kr,_s,Vp,Je,Ji,kp,D,Uf,Py,zp,ze,Bf,Fy,Iy,st,Vo,Tu,S1,ia,M1,Vf,wn,Gp,He,Ii,qn,Jr,Qr,Uu,Qe,ko,Xi,w1,A1,cr,Qc,gi,Dy,Ly,br,dl,E1,Uy,zo,Vs,eu,Ka,R1,C1,By,Oy,Vy,ky,N1,Go,kf,si,xr,P1,eo,n_,ur,tu,rt,Ln,_i,Yi,ks,Gf,zs,Ho,Wo,zy,Hf,Wf,$f,qf,Xf,Yf,gr,Tr,Gs,ji,nu,$o,qo,Xo,hr,dr,qr,Ja,iu,su,Xr,Ws,fl,pn,ru,L1,mn,sa,ra,$n,U1,Qa,Zf,Sr,B1,Ci,Kf,Yo,xi,el,Sn,ri,oa,Hn,pl,O1,ms,Hs,Jf,ou,fr,Qf,au,ep,Su,to,Gy,Yr,lu,Hy,cu,uu,hu,tp,du,Wy,fu,ln,Di,gs,np,k1,z1,Ni,jr,G1,mu,aa,la,no,Xn,ca,ml,Mr,xs,i_,W1,$1,Yn,Mu,wu,Au,wr,Eu,Ru,Cu,Nu,vi,Ar,Pu,Fu,Iu,gl,Er,Du,Lu,s_,xl,xu,yu,fs,yl,pr,qy,Xy,Mn,oi,jo,Zo,_l,vl,Bp,q1,Op,X1,Y1,j1,Z1,K1,J1,Q1,ap,Gt,rV,bl,Hp,Tl,ch=mi(()=>{lp=0,Bu=1,cp=2,up=0,io=1,Ou=2,Qi=3,Pi=0,Qt=1,Bn=2,ai=0,Xs=1,Vu=2,ku=3,zu=4,hp=5,dp=6,ps=100,fp=101,pp=102,mp=103,gp=104,xp=200,yp=201,_p=202,vp=203,Jo=204,Qo=205,bp=206,Tp=207,Sp=208,Mp=209,wp=210,Yy=211,jy=212,Zy=213,Ky=214,il=0,sl=1,rl=2,yr=3,ol=4,al=5,ll=6,cl=7,Gu=0,Ap=1,Ep=2,jn=0,Hu=1,Wu=2,$u=3,ua=4,Rp=5,qu=6,Xu=7,Sl=300,Li=301,es=302,Ml=303,wl=304,Rr=306,Ys=1e3,ii=1001,ea=1002,Ht=1003,Cp=1004,ha=1005,bt=1006,Al=1007,li=1008,Np=1008,ci=1009,Yu=1010,ju=1011,so=1012,da=1013,bi=1014,ui=1015,Wt=1016,El=1017,Rl=1018,ro=1020,Zu=35902,Ku=35899,Ju=1021,Qu=1022,An=1023,Ki=1026,js=1027,eh=1028,Cl=1029,Nn=1030,Nl=1031,Pl=1033,fa=33776,pa=33777,ma=33778,ga=33779,Fl=35840,Il=35841,Dl=35842,Ll=35843,Ul=36196,Bl=37492,Ol=37496,Vl=37488,kl=37489,oo=37490,zl=37491,Gl=37808,Hl=37809,Wl=37810,$l=37811,ql=37812,Xl=37813,Yl=37814,jl=37815,Zl=37816,Kl=37817,Jl=37818,Ql=37819,ec=37820,tc=37821,nc=36492,ic=36494,sc=36495,rc=36283,oc=36284,ao=36285,ac=36286,ul=2300,vu=2301,_u=2302,ip=2303,sp=2400,rp=2401,op=2402,Jy=3200,lo=0,th=1,Ui="",Un="srgb",_r="srgb-linear",ta="linear",St="srgb",lc="",nh="rg",Pp="ga",mr=7680,bu=519,ih=512,cc=513,sh=514,Zs=515,xa=516,rh=517,ys=518,oh=519,vr=35044,ya=35048,Fp="300 es",Wn=2e3,Fi=2001,ah={TEXTURE_COMPARE:"depthTextureCompare"};Cy={},na=null;Dp={[il]:sl,[rl]:ll,[ol]:cl,[yr]:al,[sl]:il,[ll]:rl,[cl]:ol,[al]:yr},yi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[e]===void 0&&(i[e]=[]),i[e].indexOf(t)===-1&&i[e].push(t)}hasEventListener(e,t){let i=this._listeners;return i===void 0?!1:i[e]!==void 0&&i[e].indexOf(t)!==-1}removeEventListener(e,t){let i=this._listeners;if(i===void 0)return;let s=i[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let i=t[e.type];if(i!==void 0){e.target=this;let s=i.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},Dn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ny=1234567,tl=Math.PI/180,Kr=180/Math.PI;_s={DEG2RAD:tl,RAD2DEG:Kr,generateUUID:$s,clamp:yt,euclideanModulo:Lp,mapLinear:o1,inverseLerp:a1,lerp:nl,damp:l1,pingpong:c1,smoothstep:u1,smootherstep:h1,randInt:d1,randFloat:f1,randFloatSpread:p1,seededRandom:m1,degToRad:g1,radToDeg:x1,isPowerOfTwo:y1,ceilPowerOfTwo:_1,floorPowerOfTwo:v1,setQuaternionFromProperEuler:b1,normalize:Et,denormalize:Zi},Vp=class Vp{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,i=this.y,s=e.elements;return this.x=s[0]*t+s[3]*i+s[6],this.y=s[1]*t+s[4]*i+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=yt(this.x,e.x,t.x),this.y=yt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=yt(this.x,e,t),this.y=yt(this.y,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(yt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(yt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y;return t*t+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let i=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*i-o*s+e.x,this.y=r*s+o*i+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Vp.prototype.isVector2=!0;Je=Vp,Ji=class{constructor(e=0,t=0,i=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=i,this._w=s}static slerpFlat(e,t,i,s,r,o,a){let l=i[s+0],c=i[s+1],u=i[s+2],d=i[s+3],h=r[o+0],f=r[o+1],m=r[o+2],y=r[o+3];if(d!==y||l!==h||c!==f||u!==m){let x=l*h+c*f+u*m+d*y;x<0&&(h=-h,f=-f,m=-m,y=-y,x=-x);let g=1-a;if(x<.9995){let w=Math.acos(x),E=Math.sin(w);g=Math.sin(g*w)/E,a=Math.sin(a*w)/E,l=l*g+h*a,c=c*g+f*a,u=u*g+m*a,d=d*g+y*a}else{l=l*g+h*a,c=c*g+f*a,u=u*g+m*a,d=d*g+y*a;let w=1/Math.sqrt(l*l+c*c+u*u+d*d);l*=w,c*=w,u*=w,d*=w}}e[t]=l,e[t+1]=c,e[t+2]=u,e[t+3]=d}static multiplyQuaternionsFlat(e,t,i,s,r,o){let a=i[s],l=i[s+1],c=i[s+2],u=i[s+3],d=r[o],h=r[o+1],f=r[o+2],m=r[o+3];return e[t]=a*m+u*d+l*f-c*h,e[t+1]=l*m+u*h+c*d-a*f,e[t+2]=c*m+u*f+a*h-l*d,e[t+3]=u*m-a*d-l*h-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,i,s){return this._x=e,this._y=t,this._z=i,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let i=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(i/2),u=a(s/2),d=a(r/2),h=l(i/2),f=l(s/2),m=l(r/2);switch(o){case"XYZ":this._x=h*u*d+c*f*m,this._y=c*f*d-h*u*m,this._z=c*u*m+h*f*d,this._w=c*u*d-h*f*m;break;case"YXZ":this._x=h*u*d+c*f*m,this._y=c*f*d-h*u*m,this._z=c*u*m-h*f*d,this._w=c*u*d+h*f*m;break;case"ZXY":this._x=h*u*d-c*f*m,this._y=c*f*d+h*u*m,this._z=c*u*m+h*f*d,this._w=c*u*d-h*f*m;break;case"ZYX":this._x=h*u*d-c*f*m,this._y=c*f*d+h*u*m,this._z=c*u*m-h*f*d,this._w=c*u*d+h*f*m;break;case"YZX":this._x=h*u*d+c*f*m,this._y=c*f*d+h*u*m,this._z=c*u*m-h*f*d,this._w=c*u*d-h*f*m;break;case"XZY":this._x=h*u*d-c*f*m,this._y=c*f*d-h*u*m,this._z=c*u*m+h*f*d,this._w=c*u*d+h*f*m;break;default:xe("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let i=t/2,s=Math.sin(i);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,i=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],u=t[6],d=t[10],h=i+a+d;if(h>0){let f=.5/Math.sqrt(h+1);this._w=.25/f,this._x=(u-l)*f,this._y=(r-c)*f,this._z=(o-s)*f}else if(i>a&&i>d){let f=2*Math.sqrt(1+i-a-d);this._w=(u-l)/f,this._x=.25*f,this._y=(s+o)/f,this._z=(r+c)/f}else if(a>d){let f=2*Math.sqrt(1+a-i-d);this._w=(r-c)/f,this._x=(s+o)/f,this._y=.25*f,this._z=(l+u)/f}else{let f=2*Math.sqrt(1+d-i-a);this._w=(o-s)/f,this._x=(r+c)/f,this._y=(l+u)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let i=e.dot(t)+1;return i<1e-8?(i=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=i):(this._x=0,this._y=-e.z,this._z=e.y,this._w=i)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=i),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(yt(this.dot(e),-1,1)))}rotateTowards(e,t){let i=this.angleTo(e);if(i===0)return this;let s=Math.min(1,t/i);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,u=t._w;return this._x=i*u+o*a+s*c-r*l,this._y=s*u+o*l+r*a-i*c,this._z=r*u+o*c+i*l-s*a,this._w=o*u-i*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){let i=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(i=-i,s=-s,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),u=Math.sin(c);l=Math.sin(l*c)/u,t=Math.sin(t*c)/u,this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+i*t,this._y=this._y*l+s*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,i){return this.copy(e).slerp(t,i)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),i=Math.random(),s=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},kp=class kp{constructor(e=0,t=0,i=0){this.x=e,this.y=t,this.z=i}set(e,t,i){return i===void 0&&(i=this.z),this.x=e,this.y=t,this.z=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Py.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Py.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*i+r[6]*s,this.y=r[1]*t+r[4]*i+r[7]*s,this.z=r[2]*t+r[5]*i+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*i+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*i+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*i+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*i+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,i=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*i),u=2*(a*t-r*s),d=2*(r*i-o*t);return this.x=t+l*c+o*d-a*u,this.y=i+l*u+a*c-r*d,this.z=s+l*d+r*u-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,i=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*i+r[8]*s,this.y=r[1]*t+r[5]*i+r[9]*s,this.z=r[2]*t+r[6]*i+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=yt(this.x,e.x,t.x),this.y=yt(this.y,e.y,t.y),this.z=yt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=yt(this.x,e,t),this.y=yt(this.y,e,t),this.z=yt(this.z,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(yt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let i=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-i*l,this.z=i*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let i=e.dot(this)/t;return this.copy(e).multiplyScalar(i)}projectOnPlane(e){return Uf.copy(this).projectOnVector(e),this.sub(Uf)}reflect(e){return this.sub(Uf.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let i=this.dot(e)/t;return Math.acos(yt(i,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,i=this.y-e.y,s=this.z-e.z;return t*t+i*i+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,i){let s=Math.sin(t)*e;return this.x=s*Math.sin(i),this.y=Math.cos(t)*e,this.z=s*Math.cos(i),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,i){return this.x=e*Math.sin(t),this.y=i,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),i=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=i,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,i=Math.sqrt(1-t*t);return this.x=i*Math.cos(e),this.y=t,this.z=i*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};kp.prototype.isVector3=!0;D=kp,Uf=new D,Py=new Ji,zp=class zp{constructor(e,t,i,s,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c)}set(e,t,i,s,r,o,a,l,c){let u=this.elements;return u[0]=e,u[1]=s,u[2]=a,u[3]=t,u[4]=r,u[5]=l,u[6]=i,u[7]=o,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],this}extractBasis(e,t,i){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],u=i[4],d=i[7],h=i[2],f=i[5],m=i[8],y=s[0],x=s[3],g=s[6],w=s[1],E=s[4],b=s[7],A=s[2],S=s[5],R=s[8];return r[0]=o*y+a*w+l*A,r[3]=o*x+a*E+l*S,r[6]=o*g+a*b+l*R,r[1]=c*y+u*w+d*A,r[4]=c*x+u*E+d*S,r[7]=c*g+u*b+d*R,r[2]=h*y+f*w+m*A,r[5]=h*x+f*E+m*S,r[8]=h*g+f*b+m*R,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8];return t*o*u-t*a*c-i*r*u+i*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],d=u*o-a*c,h=a*l-u*r,f=c*r-o*l,m=t*d+i*h+s*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/m;return e[0]=d*y,e[1]=(s*c-u*i)*y,e[2]=(a*i-s*o)*y,e[3]=h*y,e[4]=(u*t-s*l)*y,e[5]=(s*r-a*t)*y,e[6]=f*y,e[7]=(i*l-c*t)*y,e[8]=(o*t-i*r)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,i,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return an("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Bf.makeScale(e,t)),this}rotate(e){return an("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Bf.makeRotation(-e)),this}translate(e,t){return an("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Bf.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,i,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<9;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<9;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e}clone(){return new this.constructor().fromArray(this.elements)}};zp.prototype.isMatrix3=!0;ze=zp,Bf=new ze,Fy=new ze().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Iy=new ze().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);st=T1();Tu=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Vo===void 0&&(Vo=hl("canvas")),Vo.width=e.width,Vo.height=e.height;let s=Vo.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),i=Vo}return i.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=hl("canvas");t.width=e.width,t.height=e.height;let i=t.getContext("2d");i.drawImage(e,0,0,e.width,e.height);let s=i.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=qs(r[o]/255)*255;return i.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let i=0;i<t.length;i++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[i]=Math.floor(qs(t[i]/255)*255):t[i]=qs(t[i]);return{data:t,width:e.width,height:e.height}}else return xe("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},S1=0,ia=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:S1++}),this.uuid=$s(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let i={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Of(s[o].image)):r.push(Of(s[o]))}else r=Of(s);i.url=r}return t||(e.images[this.uuid]=i),i}};M1=0,Vf=new D,wn=class n extends yi{constructor(e=n.DEFAULT_IMAGE,t=n.DEFAULT_MAPPING,i=ii,s=ii,r=bt,o=li,a=An,l=ci,c=n.DEFAULT_ANISOTROPY,u=Ui){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:M1++}),this.uuid=$s(),this.name="",this.source=new ia(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=i,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Je(0,0),this.repeat=new Je(1,1),this.center=new Je(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ze,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(Vf).x}get height(){return this.source.getSize(Vf).y}get depth(){return this.source.getSize(Vf).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let i=e[t];if(i===void 0){xe(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){xe(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&i&&s.isVector2&&i.isVector2||s&&i&&s.isVector3&&i.isVector3||s&&i&&s.isMatrix3&&i.isMatrix3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),t||(e.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Sl)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Ys:e.x=e.x-Math.floor(e.x);break;case ii:e.x=e.x<0?0:1;break;case ea:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case Ys:e.y=e.y-Math.floor(e.y);break;case ii:e.y=e.y<0?0:1;break;case ea:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};wn.DEFAULT_IMAGE=null;wn.DEFAULT_MAPPING=Sl;wn.DEFAULT_ANISOTROPY=1;Gp=class Gp{constructor(e=0,t=0,i=0,s=1){this.x=e,this.y=t,this.z=i,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,i,s){return this.x=e,this.y=t,this.z=i,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,i=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*i+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*i+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*i+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*i+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,i,s,r,l=e.elements,c=l[0],u=l[4],d=l[8],h=l[1],f=l[5],m=l[9],y=l[2],x=l[6],g=l[10];if(Math.abs(u-h)<.01&&Math.abs(d-y)<.01&&Math.abs(m-x)<.01){if(Math.abs(u+h)<.1&&Math.abs(d+y)<.1&&Math.abs(m+x)<.1&&Math.abs(c+f+g-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let E=(c+1)/2,b=(f+1)/2,A=(g+1)/2,S=(u+h)/4,R=(d+y)/4,_=(m+x)/4;return E>b&&E>A?E<.01?(i=0,s=.707106781,r=.707106781):(i=Math.sqrt(E),s=S/i,r=R/i):b>A?b<.01?(i=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),i=S/s,r=_/s):A<.01?(i=.707106781,s=.707106781,r=0):(r=Math.sqrt(A),i=R/r,s=_/r),this.set(i,s,r,t),this}let w=Math.sqrt((x-m)*(x-m)+(d-y)*(d-y)+(h-u)*(h-u));return Math.abs(w)<.001&&(w=1),this.x=(x-m)/w,this.y=(d-y)/w,this.z=(h-u)/w,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=yt(this.x,e.x,t.x),this.y=yt(this.y,e.y,t.y),this.z=yt(this.z,e.z,t.z),this.w=yt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=yt(this.x,e,t),this.y=yt(this.y,e,t),this.z=yt(this.z,e,t),this.w=yt(this.w,e,t),this}clampLength(e,t){let i=this.length();return this.divideScalar(i||1).multiplyScalar(yt(i,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,i){return this.x=e.x+(t.x-e.x)*i,this.y=e.y+(t.y-e.y)*i,this.z=e.z+(t.z-e.z)*i,this.w=e.w+(t.w-e.w)*i,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Gp.prototype.isVector4=!0;He=Gp,Ii=class extends yi{constructor(e=1,t=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:bt,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=i.depth,this.scissor=new He(0,0,e,t),this.scissorTest=!1,this.viewport=new He(0,0,e,t),this.textures=[];let s={width:e,height:t,depth:i.depth},r=new wn(s),o=i.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:bt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,i=1){if(this.width!==e||this.height!==t||this.depth!==i){this.width=e,this.height=t,this.depth=i;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=i,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,i=e.textures.length;t<i;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new ia(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},qn=class extends Ii{constructor(e=1,t=1,i={}){super(e,t,i),this.isWebGLRenderTarget=!0}},Jr=class extends wn{constructor(e=null,t=1,i=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Ht,this.minFilter=Ht,this.wrapR=ii,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},Qr=class extends wn{constructor(e=null,t=1,i=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:i,depth:s},this.magFilter=Ht,this.minFilter=Ht,this.wrapR=ii,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Uu=class Uu{constructor(e,t,i,s,r,o,a,l,c,u,d,h,f,m,y,x){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,i,s,r,o,a,l,c,u,d,h,f,m,y,x)}set(e,t,i,s,r,o,a,l,c,u,d,h,f,m,y,x){let g=this.elements;return g[0]=e,g[4]=t,g[8]=i,g[12]=s,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=u,g[10]=d,g[14]=h,g[3]=f,g[7]=m,g[11]=y,g[15]=x,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Uu().fromArray(this.elements)}copy(e){let t=this.elements,i=e.elements;return t[0]=i[0],t[1]=i[1],t[2]=i[2],t[3]=i[3],t[4]=i[4],t[5]=i[5],t[6]=i[6],t[7]=i[7],t[8]=i[8],t[9]=i[9],t[10]=i[10],t[11]=i[11],t[12]=i[12],t[13]=i[13],t[14]=i[14],t[15]=i[15],this}copyPosition(e){let t=this.elements,i=e.elements;return t[12]=i[12],t[13]=i[13],t[14]=i[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,i){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),i.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(e,t,i){return this.set(e.x,t.x,i.x,0,e.y,t.y,i.y,0,e.z,t.z,i.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,i=e.elements,s=1/ko.setFromMatrixColumn(e,0).length(),r=1/ko.setFromMatrixColumn(e,1).length(),o=1/ko.setFromMatrixColumn(e,2).length();return t[0]=i[0]*s,t[1]=i[1]*s,t[2]=i[2]*s,t[3]=0,t[4]=i[4]*r,t[5]=i[5]*r,t[6]=i[6]*r,t[7]=0,t[8]=i[8]*o,t[9]=i[9]*o,t[10]=i[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,i=e.x,s=e.y,r=e.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),d=Math.sin(r);if(e.order==="XYZ"){let h=o*u,f=o*d,m=a*u,y=a*d;t[0]=l*u,t[4]=-l*d,t[8]=c,t[1]=f+m*c,t[5]=h-y*c,t[9]=-a*l,t[2]=y-h*c,t[6]=m+f*c,t[10]=o*l}else if(e.order==="YXZ"){let h=l*u,f=l*d,m=c*u,y=c*d;t[0]=h+y*a,t[4]=m*a-f,t[8]=o*c,t[1]=o*d,t[5]=o*u,t[9]=-a,t[2]=f*a-m,t[6]=y+h*a,t[10]=o*l}else if(e.order==="ZXY"){let h=l*u,f=l*d,m=c*u,y=c*d;t[0]=h-y*a,t[4]=-o*d,t[8]=m+f*a,t[1]=f+m*a,t[5]=o*u,t[9]=y-h*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let h=o*u,f=o*d,m=a*u,y=a*d;t[0]=l*u,t[4]=m*c-f,t[8]=h*c+y,t[1]=l*d,t[5]=y*c+h,t[9]=f*c-m,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let h=o*l,f=o*c,m=a*l,y=a*c;t[0]=l*u,t[4]=y-h*d,t[8]=m*d+f,t[1]=d,t[5]=o*u,t[9]=-a*u,t[2]=-c*u,t[6]=f*d+m,t[10]=h-y*d}else if(e.order==="XZY"){let h=o*l,f=o*c,m=a*l,y=a*c;t[0]=l*u,t[4]=-d,t[8]=c*u,t[1]=h*d+y,t[5]=o*u,t[9]=f*d-m,t[2]=m*d-f,t[6]=a*u,t[10]=y*d+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(w1,e,A1)}lookAt(e,t,i){let s=this.elements;return gi.subVectors(e,t),gi.lengthSq()===0&&(gi.z=1),gi.normalize(),cr.crossVectors(i,gi),cr.lengthSq()===0&&(Math.abs(i.z)===1?gi.x+=1e-4:gi.z+=1e-4,gi.normalize(),cr.crossVectors(i,gi)),cr.normalize(),Qc.crossVectors(gi,cr),s[0]=cr.x,s[4]=Qc.x,s[8]=gi.x,s[1]=cr.y,s[5]=Qc.y,s[9]=gi.y,s[2]=cr.z,s[6]=Qc.z,s[10]=gi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let i=e.elements,s=t.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],u=i[1],d=i[5],h=i[9],f=i[13],m=i[2],y=i[6],x=i[10],g=i[14],w=i[3],E=i[7],b=i[11],A=i[15],S=s[0],R=s[4],_=s[8],C=s[12],T=s[1],I=s[5],L=s[9],$=s[13],Z=s[2],k=s[6],Y=s[10],j=s[14],te=s[3],ue=s[7],pe=s[11],ye=s[15];return r[0]=o*S+a*T+l*Z+c*te,r[4]=o*R+a*I+l*k+c*ue,r[8]=o*_+a*L+l*Y+c*pe,r[12]=o*C+a*$+l*j+c*ye,r[1]=u*S+d*T+h*Z+f*te,r[5]=u*R+d*I+h*k+f*ue,r[9]=u*_+d*L+h*Y+f*pe,r[13]=u*C+d*$+h*j+f*ye,r[2]=m*S+y*T+x*Z+g*te,r[6]=m*R+y*I+x*k+g*ue,r[10]=m*_+y*L+x*Y+g*pe,r[14]=m*C+y*$+x*j+g*ye,r[3]=w*S+E*T+b*Z+A*te,r[7]=w*R+E*I+b*k+A*ue,r[11]=w*_+E*L+b*Y+A*pe,r[15]=w*C+E*$+b*j+A*ye,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],u=e[2],d=e[6],h=e[10],f=e[14],m=e[3],y=e[7],x=e[11],g=e[15],w=l*f-c*h,E=a*f-c*d,b=a*h-l*d,A=o*f-c*u,S=o*h-l*u,R=o*d-a*u;return t*(y*w-x*E+g*b)-i*(m*w-x*A+g*S)+s*(m*E-y*A+g*R)-r*(m*b-y*S+x*R)}determinantAffine(){let e=this.elements,t=e[0],i=e[4],s=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],u=e[10];return t*(o*u-a*c)-i*(r*u-a*l)+s*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,i){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=i),this}invert(){let e=this.elements,t=e[0],i=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],u=e[8],d=e[9],h=e[10],f=e[11],m=e[12],y=e[13],x=e[14],g=e[15],w=t*a-i*o,E=t*l-s*o,b=t*c-r*o,A=i*l-s*a,S=i*c-r*a,R=s*c-r*l,_=u*y-d*m,C=u*x-h*m,T=u*g-f*m,I=d*x-h*y,L=d*g-f*y,$=h*g-f*x,Z=w*$-E*L+b*I+A*T-S*C+R*_;if(Z===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/Z;return e[0]=(a*$-l*L+c*I)*k,e[1]=(s*L-i*$-r*I)*k,e[2]=(y*R-x*S+g*A)*k,e[3]=(h*S-d*R-f*A)*k,e[4]=(l*T-o*$-c*C)*k,e[5]=(t*$-s*T+r*C)*k,e[6]=(x*b-m*R-g*E)*k,e[7]=(u*R-h*b+f*E)*k,e[8]=(o*L-a*T+c*_)*k,e[9]=(i*T-t*L-r*_)*k,e[10]=(m*S-y*b+g*w)*k,e[11]=(d*b-u*S-f*w)*k,e[12]=(a*C-o*I-l*_)*k,e[13]=(t*I-i*C+s*_)*k,e[14]=(y*E-m*A-x*w)*k,e[15]=(u*A-d*E+h*w)*k,this}scale(e){let t=this.elements,i=e.x,s=e.y,r=e.z;return t[0]*=i,t[4]*=s,t[8]*=r,t[1]*=i,t[5]*=s,t[9]*=r,t[2]*=i,t[6]*=s,t[10]*=r,t[3]*=i,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],i=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,i,s))}makeTranslation(e,t,i){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,i,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),i=Math.sin(e);return this.set(1,0,0,0,0,t,-i,0,0,i,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,0,i,0,0,1,0,0,-i,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),i=Math.sin(e);return this.set(t,-i,0,0,i,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let i=Math.cos(t),s=Math.sin(t),r=1-i,o=e.x,a=e.y,l=e.z,c=r*o,u=r*a;return this.set(c*o+i,c*a-s*l,c*l+s*a,0,c*a+s*l,u*a+i,u*l-s*o,0,c*l-s*a,u*l+s*o,r*l*l+i,0,0,0,0,1),this}makeScale(e,t,i){return this.set(e,0,0,0,0,t,0,0,0,0,i,0,0,0,0,1),this}makeShear(e,t,i,s,r,o){return this.set(1,i,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,i){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,u=o+o,d=a+a,h=r*c,f=r*u,m=r*d,y=o*u,x=o*d,g=a*d,w=l*c,E=l*u,b=l*d,A=i.x,S=i.y,R=i.z;return s[0]=(1-(y+g))*A,s[1]=(f+b)*A,s[2]=(m-E)*A,s[3]=0,s[4]=(f-b)*S,s[5]=(1-(h+g))*S,s[6]=(x+w)*S,s[7]=0,s[8]=(m+E)*R,s[9]=(x-w)*R,s[10]=(1-(h+y))*R,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,i){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),t.identity(),this;let o=ko.set(s[0],s[1],s[2]).length(),a=ko.set(s[4],s[5],s[6]).length(),l=ko.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Xi.copy(this);let c=1/o,u=1/a,d=1/l;return Xi.elements[0]*=c,Xi.elements[1]*=c,Xi.elements[2]*=c,Xi.elements[4]*=u,Xi.elements[5]*=u,Xi.elements[6]*=u,Xi.elements[8]*=d,Xi.elements[9]*=d,Xi.elements[10]*=d,t.setFromRotationMatrix(Xi),i.x=o,i.y=a,i.z=l,this}makePerspective(e,t,i,s,r,o,a=Wn,l=!1){let c=this.elements,u=2*r/(t-e),d=2*r/(i-s),h=(t+e)/(t-e),f=(i+s)/(i-s),m,y;if(l)m=r/(o-r),y=o*r/(o-r);else if(a===Wn)m=-(o+r)/(o-r),y=-2*o*r/(o-r);else if(a===Fi)m=-o/(o-r),y=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=d,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,i,s,r,o,a=Wn,l=!1){let c=this.elements,u=2/(t-e),d=2/(i-s),h=-(t+e)/(t-e),f=-(i+s)/(i-s),m,y;if(l)m=1/(o-r),y=o/(o-r);else if(a===Wn)m=-2/(o-r),y=-(o+r)/(o-r);else if(a===Fi)m=-1/(o-r),y=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=d,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,i=e.elements;for(let s=0;s<16;s++)if(t[s]!==i[s])return!1;return!0}fromArray(e,t=0){for(let i=0;i<16;i++)this.elements[i]=e[i+t];return this}toArray(e=[],t=0){let i=this.elements;return e[t]=i[0],e[t+1]=i[1],e[t+2]=i[2],e[t+3]=i[3],e[t+4]=i[4],e[t+5]=i[5],e[t+6]=i[6],e[t+7]=i[7],e[t+8]=i[8],e[t+9]=i[9],e[t+10]=i[10],e[t+11]=i[11],e[t+12]=i[12],e[t+13]=i[13],e[t+14]=i[14],e[t+15]=i[15],e}};Uu.prototype.isMatrix4=!0;Qe=Uu,ko=new D,Xi=new Qe,w1=new D(0,0,0),A1=new D(1,1,1),cr=new D,Qc=new D,gi=new D,Dy=new Qe,Ly=new Ji,br=class n{constructor(e=0,t=0,i=0,s=n.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=i,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,i,s=this._order){return this._x=e,this._y=t,this._z=i,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,i=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],u=s[9],d=s[2],h=s[6],f=s[10];switch(t){case"XYZ":this._y=Math.asin(yt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-yt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(yt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-yt(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(h,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(yt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-yt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,f),this._y=0);break;default:xe("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,i===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,i){return Dy.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Dy,t,i)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ly.setFromEuler(this),this.setFromQuaternion(Ly,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};br.DEFAULT_ORDER="XYZ";dl=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},E1=0,Uy=new D,zo=new Ji,Vs=new Qe,eu=new D,Ka=new D,R1=new D,C1=new Ji,By=new D(1,0,0),Oy=new D(0,1,0),Vy=new D(0,0,1),ky={type:"added"},N1={type:"removed"},Go={type:"childadded",child:null},kf={type:"childremoved",child:null},si=class n extends yi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:E1++}),this.uuid=$s(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=n.DEFAULT_UP.clone();let e=new D,t=new br,i=new Ji,s=new D(1,1,1);function r(){i.setFromEuler(t,!1)}function o(){t.setFromQuaternion(i,void 0,!1)}t._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Qe},normalMatrix:{value:new ze}}),this.matrix=new Qe,this.matrixWorld=new Qe,this.matrixAutoUpdate=n.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=n.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new dl,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return zo.setFromAxisAngle(e,t),this.quaternion.multiply(zo),this}rotateOnWorldAxis(e,t){return zo.setFromAxisAngle(e,t),this.quaternion.premultiply(zo),this}rotateX(e){return this.rotateOnAxis(By,e)}rotateY(e){return this.rotateOnAxis(Oy,e)}rotateZ(e){return this.rotateOnAxis(Vy,e)}translateOnAxis(e,t){return Uy.copy(e).applyQuaternion(this.quaternion),this.position.add(Uy.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(By,e)}translateY(e){return this.translateOnAxis(Oy,e)}translateZ(e){return this.translateOnAxis(Vy,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Vs.copy(this.matrixWorld).invert())}lookAt(e,t,i){e.isVector3?eu.copy(e):eu.set(e,t,i);let s=this.parent;this.updateWorldMatrix(!0,!1),Ka.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vs.lookAt(Ka,eu,this.up):Vs.lookAt(eu,Ka,this.up),this.quaternion.setFromRotationMatrix(Vs),s&&(Vs.extractRotation(s.matrixWorld),zo.setFromRotationMatrix(Vs),this.quaternion.premultiply(zo.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Te("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ky),Go.child=e,this.dispatchEvent(Go),Go.child=null):Te("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(N1),kf.child=e,this.dispatchEvent(kf),kf.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Vs.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Vs.multiply(e.parent.matrixWorld)),e.applyMatrix4(Vs),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ky),Go.child=e,this.dispatchEvent(Go),Go.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let i=0,s=this.children.length;i<s;i++){let o=this.children[i].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,i=[]){this[e]===t&&i.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,i);return i}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ka,e,R1),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ka,C1,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,i=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*i-r[8]*s,r[13]+=i-r[1]*t-r[5]*i-r[9]*s,r[14]+=s-r[2]*t-r[6]*i-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let i=0,s=t.length;i<s;i++)t[i].updateMatrixWorld(e)}updateWorldMatrix(e,t,i=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}}toJSON(e){let t=e===void 0||typeof e=="string",i={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),this.static!==!1&&(s.static=this.static),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let d=l[c];r(e.shapes,d)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),u=o(e.images),d=o(e.shapes),h=o(e.skeletons),f=o(e.animations),m=o(e.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),u.length>0&&(i.images=u),d.length>0&&(i.shapes=d),h.length>0&&(i.skeletons=h),f.length>0&&(i.animations=f),m.length>0&&(i.nodes=m)}return i.object=s,i;function o(a){let l=[];for(let c in a){let u=a[c];delete u.metadata,l.push(u)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let i=0;i<e.children.length;i++){let s=e.children[i];this.add(s.clone())}return this}};si.DEFAULT_UP=new D(0,1,0);si.DEFAULT_MATRIX_AUTO_UPDATE=!0;si.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;xr=class extends si{constructor(){super(),this.isGroup=!0,this.type="Group"}},P1={type:"move"},eo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new xr,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new xr,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new xr,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let i of e.hand.values())this._getHandJoint(t,i)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,i){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let y of e.hand.values()){let x=t.getJointPose(y,i),g=this._getHandJoint(c,y);x!==null&&(g.matrix.fromArray(x.transform.matrix),g.matrix.decompose(g.position,g.rotation,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=x.radius),g.visible=x!==null}let u=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],h=u.position.distanceTo(d.position),f=.02,m=.005;c.inputState.pinching&&h>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&h<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,i),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(P1)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let i=new xr;i.matrixAutoUpdate=!1,i.visible=!1,e.joints[t.jointName]=i,e.add(i)}return e.joints[t.jointName]}},n_={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ur={h:0,s:0,l:0},tu={h:0,s:0,l:0};rt=class{constructor(e,t,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,i)}set(e,t,i){if(t===void 0&&i===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,i);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Un){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,st.colorSpaceToWorking(this,t),this}setRGB(e,t,i,s=st.workingColorSpace){return this.r=e,this.g=t,this.b=i,st.colorSpaceToWorking(this,s),this}setHSL(e,t,i,s=st.workingColorSpace){if(e=Lp(e,1),t=yt(t,0,1),i=yt(i,0,1),t===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+t):i+t-i*t,o=2*i-r;this.r=zf(o,r,e+1/3),this.g=zf(o,r,e),this.b=zf(o,r,e-1/3)}return st.colorSpaceToWorking(this,s),this}setStyle(e,t=Un){function i(r){r!==void 0&&parseFloat(r)<1&&xe("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:xe("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);xe("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Un){let i=n_[e.toLowerCase()];return i!==void 0?this.setHex(i,t):xe("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=qs(e.r),this.g=qs(e.g),this.b=qs(e.b),this}copyLinearToSRGB(e){return this.r=Ko(e.r),this.g=Ko(e.g),this.b=Ko(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Un){return st.workingToColorSpace(Ln.copy(this),e),Math.round(yt(Ln.r*255,0,255))*65536+Math.round(yt(Ln.g*255,0,255))*256+Math.round(yt(Ln.b*255,0,255))}getHexString(e=Un){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=st.workingColorSpace){st.workingToColorSpace(Ln.copy(this),t);let i=Ln.r,s=Ln.g,r=Ln.b,o=Math.max(i,s,r),a=Math.min(i,s,r),l,c,u=(a+o)/2;if(a===o)l=0,c=0;else{let d=o-a;switch(c=u<=.5?d/(o+a):d/(2-o-a),o){case i:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-i)/d+2;break;case r:l=(i-s)/d+4;break}l/=6}return e.h=l,e.s=c,e.l=u,e}getRGB(e,t=st.workingColorSpace){return st.workingToColorSpace(Ln.copy(this),t),e.r=Ln.r,e.g=Ln.g,e.b=Ln.b,e}getStyle(e=Un){st.workingToColorSpace(Ln.copy(this),e);let t=Ln.r,i=Ln.g,s=Ln.b;return e!==Un?`color(${e} ${t.toFixed(3)} ${i.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(i*255)},${Math.round(s*255)})`}offsetHSL(e,t,i){return this.getHSL(ur),this.setHSL(ur.h+e,ur.s+t,ur.l+i)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,i){return this.r=e.r+(t.r-e.r)*i,this.g=e.g+(t.g-e.g)*i,this.b=e.b+(t.b-e.b)*i,this}lerpHSL(e,t){this.getHSL(ur),e.getHSL(tu);let i=nl(ur.h,tu.h,t),s=nl(ur.s,tu.s,t),r=nl(ur.l,tu.l,t);return this.setHSL(i,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,i=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*i+r[6]*s,this.g=r[1]*t+r[4]*i+r[7]*s,this.b=r[2]*t+r[5]*i+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ln=new rt;rt.NAMES=n_;_i=class extends si{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new br,this.environmentIntensity=1,this.environmentRotation=new br,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},Yi=new D,ks=new D,Gf=new D,zs=new D,Ho=new D,Wo=new D,zy=new D,Hf=new D,Wf=new D,$f=new D,qf=new He,Xf=new He,Yf=new He,gr=class n{constructor(e=new D,t=new D,i=new D){this.a=e,this.b=t,this.c=i}static getNormal(e,t,i,s){s.subVectors(i,t),Yi.subVectors(e,t),s.cross(Yi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,i,s,r){Yi.subVectors(s,t),ks.subVectors(i,t),Gf.subVectors(e,t);let o=Yi.dot(Yi),a=Yi.dot(ks),l=Yi.dot(Gf),c=ks.dot(ks),u=ks.dot(Gf),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;let h=1/d,f=(c*l-a*u)*h,m=(o*u-a*l)*h;return r.set(1-f-m,m,f)}static containsPoint(e,t,i,s){return this.getBarycoord(e,t,i,s,zs)===null?!1:zs.x>=0&&zs.y>=0&&zs.x+zs.y<=1}static getInterpolation(e,t,i,s,r,o,a,l){return this.getBarycoord(e,t,i,s,zs)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,zs.x),l.addScaledVector(o,zs.y),l.addScaledVector(a,zs.z),l)}static getInterpolatedAttribute(e,t,i,s,r,o){return qf.setScalar(0),Xf.setScalar(0),Yf.setScalar(0),qf.fromBufferAttribute(e,t),Xf.fromBufferAttribute(e,i),Yf.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(qf,r.x),o.addScaledVector(Xf,r.y),o.addScaledVector(Yf,r.z),o}static isFrontFacing(e,t,i,s){return Yi.subVectors(i,t),ks.subVectors(e,t),Yi.cross(ks).dot(s)<0}set(e,t,i){return this.a.copy(e),this.b.copy(t),this.c.copy(i),this}setFromPointsAndIndices(e,t,i,s){return this.a.copy(e[t]),this.b.copy(e[i]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,i,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,i),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Yi.subVectors(this.c,this.b),ks.subVectors(this.a,this.b),Yi.cross(ks).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return n.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return n.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,i,s,r){return n.getInterpolation(e,this.a,this.b,this.c,t,i,s,r)}containsPoint(e){return n.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return n.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let i=this.a,s=this.b,r=this.c,o,a;Ho.subVectors(s,i),Wo.subVectors(r,i),Hf.subVectors(e,i);let l=Ho.dot(Hf),c=Wo.dot(Hf);if(l<=0&&c<=0)return t.copy(i);Wf.subVectors(e,s);let u=Ho.dot(Wf),d=Wo.dot(Wf);if(u>=0&&d<=u)return t.copy(s);let h=l*d-u*c;if(h<=0&&l>=0&&u<=0)return o=l/(l-u),t.copy(i).addScaledVector(Ho,o);$f.subVectors(e,r);let f=Ho.dot($f),m=Wo.dot($f);if(m>=0&&f<=m)return t.copy(r);let y=f*c-l*m;if(y<=0&&c>=0&&m<=0)return a=c/(c-m),t.copy(i).addScaledVector(Wo,a);let x=u*m-f*d;if(x<=0&&d-u>=0&&f-m>=0)return zy.subVectors(r,s),a=(d-u)/(d-u+(f-m)),t.copy(s).addScaledVector(zy,a);let g=1/(x+y+h);return o=y*g,a=h*g,t.copy(i).addScaledVector(Ho,o).addScaledVector(Wo,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Tr=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t+=3)this.expandByPoint(ji.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,i=e.count;t<i;t++)this.expandByPoint(ji.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,i=e.length;t<i;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let i=ji.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(i),this.max.copy(e).add(i),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let i=e.geometry;if(i!==void 0){let r=i.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,ji):ji.fromBufferAttribute(r,o),ji.applyMatrix4(e.matrixWorld),this.expandByPoint(ji);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),nu.copy(e.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),nu.copy(i.boundingBox)),nu.applyMatrix4(e.matrixWorld),this.union(nu)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ji),ji.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,i;return e.normal.x>0?(t=e.normal.x*this.min.x,i=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,i=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,i+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,i+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,i+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,i+=e.normal.z*this.min.z),t<=-e.constant&&i>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Ja),iu.subVectors(this.max,Ja),$o.subVectors(e.a,Ja),qo.subVectors(e.b,Ja),Xo.subVectors(e.c,Ja),hr.subVectors(qo,$o),dr.subVectors(Xo,qo),qr.subVectors($o,Xo);let t=[0,-hr.z,hr.y,0,-dr.z,dr.y,0,-qr.z,qr.y,hr.z,0,-hr.x,dr.z,0,-dr.x,qr.z,0,-qr.x,-hr.y,hr.x,0,-dr.y,dr.x,0,-qr.y,qr.x,0];return!jf(t,$o,qo,Xo,iu)||(t=[1,0,0,0,1,0,0,0,1],!jf(t,$o,qo,Xo,iu))?!1:(su.crossVectors(hr,dr),t=[su.x,su.y,su.z],jf(t,$o,qo,Xo,iu))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ji).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ji).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Gs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Gs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Gs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Gs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Gs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Gs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Gs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Gs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Gs),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Gs=[new D,new D,new D,new D,new D,new D,new D,new D],ji=new D,nu=new Tr,$o=new D,qo=new D,Xo=new D,hr=new D,dr=new D,qr=new D,Ja=new D,iu=new D,su=new D,Xr=new D;Ws=F1();fl=class{static toHalfFloat(e){return I1(e)}static fromHalfFloat(e){return D1(e)}},pn=new D,ru=new Je,L1=0,mn=class extends yi{constructor(e,t,i=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:L1++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=i,this.usage=vr,this.updateRanges=[],this.gpuType=ui,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,i){e*=this.itemSize,i*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[i+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,i=this.count;t<i;t++)ru.fromBufferAttribute(this,t),ru.applyMatrix3(e),this.setXY(t,ru.x,ru.y);else if(this.itemSize===3)for(let t=0,i=this.count;t<i;t++)pn.fromBufferAttribute(this,t),pn.applyMatrix3(e),this.setXYZ(t,pn.x,pn.y,pn.z);return this}applyMatrix4(e){for(let t=0,i=this.count;t<i;t++)pn.fromBufferAttribute(this,t),pn.applyMatrix4(e),this.setXYZ(t,pn.x,pn.y,pn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)pn.fromBufferAttribute(this,t),pn.applyNormalMatrix(e),this.setXYZ(t,pn.x,pn.y,pn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)pn.fromBufferAttribute(this,t),pn.transformDirection(e),this.setXYZ(t,pn.x,pn.y,pn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let i=this.array[e*this.itemSize+t];return this.normalized&&(i=Zi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Et(i,this.array)),this.array[e*this.itemSize+t]=i,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Zi(t,this.array)),t}setX(e,t){return this.normalized&&(t=Et(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Zi(t,this.array)),t}setY(e,t){return this.normalized&&(t=Et(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Zi(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Et(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Zi(t,this.array)),t}setW(e,t){return this.normalized&&(t=Et(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,i){return e*=this.itemSize,this.normalized&&(t=Et(t,this.array),i=Et(i,this.array)),this.array[e+0]=t,this.array[e+1]=i,this}setXYZ(e,t,i,s){return e*=this.itemSize,this.normalized&&(t=Et(t,this.array),i=Et(i,this.array),s=Et(s,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e*=this.itemSize,this.normalized&&(t=Et(t,this.array),i=Et(i,this.array),s=Et(s,this.array),r=Et(r,this.array)),this.array[e+0]=t,this.array[e+1]=i,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==vr&&(e.usage=this.usage),e}dispose(){this.dispatchEvent({type:"dispose"})}},sa=class extends mn{constructor(e,t,i){super(new Uint16Array(e),t,i)}},ra=class extends mn{constructor(e,t,i){super(new Uint32Array(e),t,i)}},$n=class extends mn{constructor(e,t,i){super(new Float32Array(e),t,i)}},U1=new Tr,Qa=new D,Zf=new D,Sr=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let i=this.center;t!==void 0?i.copy(t):U1.setFromPoints(e).getCenter(i);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,i.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let i=this.center.distanceToSquared(e);return t.copy(e),i>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Qa.subVectors(e,this.center);let t=Qa.lengthSq();if(t>this.radius*this.radius){let i=Math.sqrt(t),s=(i-this.radius)*.5;this.center.addScaledVector(Qa,s/i),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Zf.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Qa.copy(e.center).add(Zf)),this.expandByPoint(Qa.copy(e.center).sub(Zf))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},B1=0,Ci=new Qe,Kf=new si,Yo=new D,xi=new Tr,el=new Tr,Sn=new D,ri=class n extends yi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:B1++}),this.uuid=$s(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(r1(e)?ra:sa)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,i=0){this.groups.push({start:e,count:t,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new ze().getNormalMatrix(e);i.applyNormalMatrix(r),i.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Ci.makeRotationFromQuaternion(e),this.applyMatrix4(Ci),this}rotateX(e){return Ci.makeRotationX(e),this.applyMatrix4(Ci),this}rotateY(e){return Ci.makeRotationY(e),this.applyMatrix4(Ci),this}rotateZ(e){return Ci.makeRotationZ(e),this.applyMatrix4(Ci),this}translate(e,t,i){return Ci.makeTranslation(e,t,i),this.applyMatrix4(Ci),this}scale(e,t,i){return Ci.makeScale(e,t,i),this.applyMatrix4(Ci),this}lookAt(e){return Kf.lookAt(e),Kf.updateMatrix(),this.applyMatrix4(Kf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Yo).negate(),this.translate(Yo.x,Yo.y,Yo.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let i=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new $n(i,3))}else{let i=Math.min(e.length,t.count);for(let s=0;s<i;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&xe("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Tr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Te("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let i=0,s=t.length;i<s;i++){let r=t[i];xi.setFromBufferAttribute(r),this.morphTargetsRelative?(Sn.addVectors(this.boundingBox.min,xi.min),this.boundingBox.expandByPoint(Sn),Sn.addVectors(this.boundingBox.max,xi.max),this.boundingBox.expandByPoint(Sn)):(this.boundingBox.expandByPoint(xi.min),this.boundingBox.expandByPoint(xi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Te('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Sr);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Te("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let i=this.boundingSphere.center;if(xi.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];el.setFromBufferAttribute(a),this.morphTargetsRelative?(Sn.addVectors(xi.min,el.min),xi.expandByPoint(Sn),Sn.addVectors(xi.max,el.max),xi.expandByPoint(Sn)):(xi.expandByPoint(el.min),xi.expandByPoint(el.max))}xi.getCenter(i);let s=0;for(let r=0,o=e.count;r<o;r++)Sn.fromBufferAttribute(e,r),s=Math.max(s,i.distanceToSquared(Sn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,u=a.count;c<u;c++)Sn.fromBufferAttribute(a,c),l&&(Yo.fromBufferAttribute(e,c),Sn.add(Yo)),s=Math.max(s,i.distanceToSquared(Sn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Te('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Te("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new mn(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[];for(let _=0;_<i.count;_++)a[_]=new D,l[_]=new D;let c=new D,u=new D,d=new D,h=new Je,f=new Je,m=new Je,y=new D,x=new D;function g(_,C,T){c.fromBufferAttribute(i,_),u.fromBufferAttribute(i,C),d.fromBufferAttribute(i,T),h.fromBufferAttribute(r,_),f.fromBufferAttribute(r,C),m.fromBufferAttribute(r,T),u.sub(c),d.sub(c),f.sub(h),m.sub(h);let I=1/(f.x*m.y-m.x*f.y);isFinite(I)&&(y.copy(u).multiplyScalar(m.y).addScaledVector(d,-f.y).multiplyScalar(I),x.copy(d).multiplyScalar(f.x).addScaledVector(u,-m.x).multiplyScalar(I),a[_].add(y),a[C].add(y),a[T].add(y),l[_].add(x),l[C].add(x),l[T].add(x))}let w=this.groups;w.length===0&&(w=[{start:0,count:e.count}]);for(let _=0,C=w.length;_<C;++_){let T=w[_],I=T.start,L=T.count;for(let $=I,Z=I+L;$<Z;$+=3)g(e.getX($+0),e.getX($+1),e.getX($+2))}let E=new D,b=new D,A=new D,S=new D;function R(_){A.fromBufferAttribute(s,_),S.copy(A);let C=a[_];E.copy(C),E.sub(A.multiplyScalar(A.dot(C))).normalize(),b.crossVectors(S,C);let I=b.dot(l[_])<0?-1:1;o.setXYZW(_,E.x,E.y,E.z,I)}for(let _=0,C=w.length;_<C;++_){let T=w[_],I=T.start,L=T.count;for(let $=I,Z=I+L;$<Z;$+=3)R(e.getX($+0)),R(e.getX($+1)),R(e.getX($+2))}this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==t.count)i=new mn(new Float32Array(t.count*3),3),this.setAttribute("normal",i);else for(let h=0,f=i.count;h<f;h++)i.setXYZ(h,0,0,0);let s=new D,r=new D,o=new D,a=new D,l=new D,c=new D,u=new D,d=new D;if(e)for(let h=0,f=e.count;h<f;h+=3){let m=e.getX(h+0),y=e.getX(h+1),x=e.getX(h+2);s.fromBufferAttribute(t,m),r.fromBufferAttribute(t,y),o.fromBufferAttribute(t,x),u.subVectors(o,r),d.subVectors(s,r),u.cross(d),a.fromBufferAttribute(i,m),l.fromBufferAttribute(i,y),c.fromBufferAttribute(i,x),a.add(u),l.add(u),c.add(u),i.setXYZ(m,a.x,a.y,a.z),i.setXYZ(y,l.x,l.y,l.z),i.setXYZ(x,c.x,c.y,c.z)}else for(let h=0,f=t.count;h<f;h+=3)s.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),o.fromBufferAttribute(t,h+2),u.subVectors(o,r),d.subVectors(s,r),u.cross(d),i.setXYZ(h+0,u.x,u.y,u.z),i.setXYZ(h+1,u.x,u.y,u.z),i.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,i=e.count;t<i;t++)Sn.fromBufferAttribute(e,t),Sn.normalize(),e.setXYZ(t,Sn.x,Sn.y,Sn.z)}toNonIndexed(){function e(a,l){let c=a.array,u=a.itemSize,d=a.normalized,h=new c.constructor(l.length*u),f=0,m=0;for(let y=0,x=l.length;y<x;y++){a.isInterleavedBufferAttribute?f=l[y]*a.data.stride+a.offset:f=l[y]*u;for(let g=0;g<u;g++)h[m++]=c[f++]}return new mn(h,u,d)}if(this.index===null)return xe("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new n,i=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,i);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let u=0,d=c.length;u<d;u++){let h=c[u],f=e(h,i);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let i=this.attributes;for(let l in i){let c=i[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let d=0,h=c.length;d<h;d++){let f=c[d];u.push(f.toJSON(e.data))}u.length>0&&(s[l]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let i=e.index;i!==null&&this.setIndex(i.clone());let s=e.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(t))}let r=e.morphAttributes;for(let c in r){let u=[],d=r[c];for(let h=0,f=d.length;h<f;h++)u.push(d[h].clone(t));this.morphAttributes[c]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,u=o.length;c<u;c++){let d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},oa=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=vr,this.updateRanges=[],this.version=0,this.uuid=$s()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,i){e*=this.stride,i*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[i+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=$s()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),i=new this.constructor(t,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=$s()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Hn=new D,pl=class n{constructor(e,t,i,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=i,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,i=this.data.count;t<i;t++)Hn.fromBufferAttribute(this,t),Hn.applyMatrix4(e),this.setXYZ(t,Hn.x,Hn.y,Hn.z);return this}applyNormalMatrix(e){for(let t=0,i=this.count;t<i;t++)Hn.fromBufferAttribute(this,t),Hn.applyNormalMatrix(e),this.setXYZ(t,Hn.x,Hn.y,Hn.z);return this}transformDirection(e){for(let t=0,i=this.count;t<i;t++)Hn.fromBufferAttribute(this,t),Hn.transformDirection(e),this.setXYZ(t,Hn.x,Hn.y,Hn.z);return this}getComponent(e,t){let i=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(i=Zi(i,this.array)),i}setComponent(e,t,i){return this.normalized&&(i=Et(i,this.array)),this.data.array[e*this.data.stride+this.offset+t]=i,this}setX(e,t){return this.normalized&&(t=Et(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Et(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Et(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Et(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Zi(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Zi(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Zi(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Zi(t,this.array)),t}setXY(e,t,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=Et(t,this.array),i=Et(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this}setXYZ(e,t,i,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Et(t,this.array),i=Et(i,this.array),s=Et(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this}setXYZW(e,t,i,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=Et(t,this.array),i=Et(i,this.array),s=Et(s,this.array),r=Et(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=i,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Zr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new mn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new n(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Zr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let i=0;i<this.count;i++){let s=i*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},O1=0,ms=class extends yi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:O1++}),this.uuid=$s(),this.name="",this.type="Material",this.blending=Xs,this.side=Pi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Jo,this.blendDst=Qo,this.blendEquation=ps,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new rt(0,0,0),this.blendAlpha=0,this.depthFunc=yr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=bu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=mr,this.stencilZFail=mr,this.stencilZPass=mr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let i=e[t];if(i===void 0){xe(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){xe(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(i):s&&s.isVector2&&i&&i.isVector2||s&&s.isEuler&&i&&i.isEuler||s&&s.isVector3&&i&&i.isVector3?s.copy(i):this[t]=i}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(i.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(e).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(e).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(e).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(e).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(e).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.shadowSide!==null&&(i.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),this.blending!==Xs&&(i.blending=this.blending),this.side!==Pi&&(i.side=this.side),this.vertexColors===!0&&(i.vertexColors=!0),this.opacity<1&&(i.opacity=this.opacity),this.transparent===!0&&(i.transparent=!0),this.blendSrc!==Jo&&(i.blendSrc=this.blendSrc),this.blendDst!==Qo&&(i.blendDst=this.blendDst),this.blendEquation!==ps&&(i.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(i.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(i.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(i.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(i.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(i.blendAlpha=this.blendAlpha),this.depthFunc!==yr&&(i.depthFunc=this.depthFunc),this.depthTest===!1&&(i.depthTest=this.depthTest),this.depthWrite===!1&&(i.depthWrite=this.depthWrite),this.colorWrite===!1&&(i.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(i.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==bu&&(i.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(i.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(i.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==mr&&(i.stencilFail=this.stencilFail),this.stencilZFail!==mr&&(i.stencilZFail=this.stencilZFail),this.stencilZPass!==mr&&(i.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(i.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(i.rotation=this.rotation),this.polygonOffset===!0&&(i.polygonOffset=!0),this.polygonOffsetFactor!==0&&(i.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(i.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(i.linewidth=this.linewidth),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.dithering===!0&&(i.dithering=!0),this.alphaTest>0&&(i.alphaTest=this.alphaTest),this.alphaHash===!0&&(i.alphaHash=!0),this.alphaToCoverage===!0&&(i.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(i.premultipliedAlpha=!0),this.forceSinglePass===!0&&(i.forceSinglePass=!0),this.allowOverride===!1&&(i.allowOverride=!1),this.wireframe===!0&&(i.wireframe=!0),this.wireframeLinewidth>1&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(i.flatShading=!0),this.visible===!1&&(i.visible=!1),this.toneMapped===!1&&(i.toneMapped=!1),this.fog===!1&&(i.fog=!1),Object.keys(this.userData).length>0&&(i.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new rt().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessRange=e.iridescenceThicknessRange),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let i=e.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new Je().fromArray(i)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Je().fromArray(e.clearcoatNormalScale)),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,i=null;if(t!==null){let s=t.length;i=new Array(s);for(let r=0;r!==s;++r)i[r]=t[r].clone()}return this.clippingPlanes=i,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Hs=new D,Jf=new D,ou=new D,fr=new D,Qf=new D,au=new D,ep=new D,Su=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Hs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let i=t.dot(this.direction);return i<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Hs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Hs.copy(this.origin).addScaledVector(this.direction,t),Hs.distanceToSquared(e))}distanceSqToSegment(e,t,i,s){Jf.copy(e).add(t).multiplyScalar(.5),ou.copy(t).sub(e).normalize(),fr.copy(this.origin).sub(Jf);let r=e.distanceTo(t)*.5,o=-this.direction.dot(ou),a=fr.dot(this.direction),l=-fr.dot(ou),c=fr.lengthSq(),u=Math.abs(1-o*o),d,h,f,m;if(u>0)if(d=o*l-a,h=o*a-l,m=r*u,d>=0)if(h>=-m)if(h<=m){let y=1/u;d*=y,h*=y,f=d*(d+o*h+2*a)+h*(o*d+h+2*l)+c}else h=r,d=Math.max(0,-(o*h+a)),f=-d*d+h*(h+2*l)+c;else h=-r,d=Math.max(0,-(o*h+a)),f=-d*d+h*(h+2*l)+c;else h<=-m?(d=Math.max(0,-(-o*r+a)),h=d>0?-r:Math.min(Math.max(-r,-l),r),f=-d*d+h*(h+2*l)+c):h<=m?(d=0,h=Math.min(Math.max(-r,-l),r),f=h*(h+2*l)+c):(d=Math.max(0,-(o*r+a)),h=d>0?r:Math.min(Math.max(-r,-l),r),f=-d*d+h*(h+2*l)+c);else h=o>0?-r:r,d=Math.max(0,-(o*h+a)),f=-d*d+h*(h+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Jf).addScaledVector(ou,h),f}intersectSphere(e,t){Hs.subVectors(e.center,this.origin);let i=Hs.dot(this.direction),s=Hs.dot(Hs)-i*i,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(e.normal)+e.constant)/t;return i>=0?i:null}intersectPlane(e,t){let i=this.distanceToPlane(e);return i===null?null:this.at(i,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let i,s,r,o,a,l,c=1/this.direction.x,u=1/this.direction.y,d=1/this.direction.z,h=this.origin;return c>=0?(i=(e.min.x-h.x)*c,s=(e.max.x-h.x)*c):(i=(e.max.x-h.x)*c,s=(e.min.x-h.x)*c),u>=0?(r=(e.min.y-h.y)*u,o=(e.max.y-h.y)*u):(r=(e.max.y-h.y)*u,o=(e.min.y-h.y)*u),i>o||r>s||((r>i||isNaN(i))&&(i=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(e.min.z-h.z)*d,l=(e.max.z-h.z)*d):(a=(e.max.z-h.z)*d,l=(e.min.z-h.z)*d),i>l||a>s)||((a>i||i!==i)&&(i=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(i>=0?i:s,t)}intersectsBox(e){return this.intersectBox(e,Hs)!==null}intersectTriangle(e,t,i,s,r){Qf.subVectors(t,e),au.subVectors(i,e),ep.crossVectors(Qf,au);let o=this.direction.dot(ep),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;fr.subVectors(this.origin,e);let l=a*this.direction.dot(au.crossVectors(fr,au));if(l<0)return null;let c=a*this.direction.dot(Qf.cross(fr));if(c<0||l+c>o)return null;let u=-a*fr.dot(ep);return u<0?null:this.at(u/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},to=class extends ms{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new rt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new br,this.combine=Gu,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Gy=new Qe,Yr=new Su,lu=new Sr,Hy=new D,cu=new D,uu=new D,hu=new D,tp=new D,du=new D,Wy=new D,fu=new D,ln=class extends si{constructor(e=new ri,t=new to){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,i=Object.keys(t);if(i.length>0){let s=t[i[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let i=this.geometry,s=i.attributes.position,r=i.morphAttributes.position,o=i.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){du.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let u=a[l],d=r[l];u!==0&&(tp.fromBufferAttribute(d,e),o?du.addScaledVector(tp,u):du.addScaledVector(tp.sub(t),u))}t.add(du)}return t}raycast(e,t){let i=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),lu.copy(i.boundingSphere),lu.applyMatrix4(r),Yr.copy(e.ray).recast(e.near),!(lu.containsPoint(Yr.origin)===!1&&(Yr.intersectSphere(lu,Hy)===null||Yr.origin.distanceToSquared(Hy)>(e.far-e.near)**2))&&(Gy.copy(r).invert(),Yr.copy(e.ray).applyMatrix4(Gy),!(i.boundingBox!==null&&Yr.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(e,t,Yr)))}_computeIntersections(e,t,i){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,d=r.attributes.normal,h=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,y=h.length;m<y;m++){let x=h[m],g=o[x.materialIndex],w=Math.max(x.start,f.start),E=Math.min(a.count,Math.min(x.start+x.count,f.start+f.count));for(let b=w,A=E;b<A;b+=3){let S=a.getX(b),R=a.getX(b+1),_=a.getX(b+2);s=pu(this,g,e,i,c,u,d,S,R,_),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let m=Math.max(0,f.start),y=Math.min(a.count,f.start+f.count);for(let x=m,g=y;x<g;x+=3){let w=a.getX(x),E=a.getX(x+1),b=a.getX(x+2);s=pu(this,o,e,i,c,u,d,w,E,b),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let m=0,y=h.length;m<y;m++){let x=h[m],g=o[x.materialIndex],w=Math.max(x.start,f.start),E=Math.min(l.count,Math.min(x.start+x.count,f.start+f.count));for(let b=w,A=E;b<A;b+=3){let S=b,R=b+1,_=b+2;s=pu(this,g,e,i,c,u,d,S,R,_),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=x.materialIndex,t.push(s))}}else{let m=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let x=m,g=y;x<g;x+=3){let w=x,E=x+1,b=x+2;s=pu(this,o,e,i,c,u,d,w,E,b),s&&(s.faceIndex=Math.floor(x/3),t.push(s))}}}};Di=class extends wn{constructor(e=null,t=1,i=1,s,r,o,a,l,c=Ht,u=Ht,d,h){super(null,o,a,l,c,u,s,r,d,h),this.isDataTexture=!0,this.image={data:e,width:t,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},gs=class extends mn{constructor(e,t,i,s=1){super(e,t,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},np=new D,k1=new D,z1=new ze,Ni=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,i,s){return this.normal.set(e,t,i),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,i){let s=np.subVectors(i,t).cross(k1.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,i=!0){let s=e.delta(np),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),i=this.distanceToPoint(e.end);return t<0&&i>0||i<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let i=t||z1.getNormalMatrix(e),s=this.coplanarPoint(np).applyMatrix4(e),r=this.normal.applyMatrix3(i).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},jr=new Sr,G1=new Je(.5,.5),mu=new D,aa=class{constructor(e=new Ni,t=new Ni,i=new Ni,s=new Ni,r=new Ni,o=new Ni){this.planes=[e,t,i,s,r,o]}set(e,t,i,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(i),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let i=0;i<6;i++)t[i].copy(e.planes[i]);return this}setFromProjectionMatrix(e,t=Wn,i=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],u=r[4],d=r[5],h=r[6],f=r[7],m=r[8],y=r[9],x=r[10],g=r[11],w=r[12],E=r[13],b=r[14],A=r[15];if(s[0].setComponents(c-o,f-u,g-m,A-w).normalize(),s[1].setComponents(c+o,f+u,g+m,A+w).normalize(),s[2].setComponents(c+a,f+d,g+y,A+E).normalize(),s[3].setComponents(c-a,f-d,g-y,A-E).normalize(),i)s[4].setComponents(l,h,x,b).normalize(),s[5].setComponents(c-l,f-h,g-x,A-b).normalize();else if(s[4].setComponents(c-l,f-h,g-x,A-b).normalize(),t===Wn)s[5].setComponents(c+l,f+h,g+x,A+b).normalize();else if(t===Fi)s[5].setComponents(l,h,x,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),jr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),jr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(jr)}intersectsSprite(e){jr.center.set(0,0,0);let t=G1.distanceTo(e.center);return jr.radius=.7071067811865476+t,jr.applyMatrix4(e.matrixWorld),this.intersectsSphere(jr)}intersectsSphere(e){let t=this.planes,i=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(i)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let i=0;i<6;i++){let s=t[i];if(mu.x=s.normal.x>0?e.max.x:e.min.x,mu.y=s.normal.y>0?e.max.y:e.min.y,mu.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(mu)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let i=0;i<6;i++)if(t[i].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},la=class extends wn{constructor(e,t){super({width:e,height:t}),this.isFramebufferTexture=!0,this.magFilter=Ht,this.minFilter=Ht,this.generateMipmaps=!1,this.needsUpdate=!0}},no=class extends wn{constructor(e=[],t=Li,i,s,r,o,a,l,c,u){super(e,t,i,s,r,o,a,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Xn=class extends wn{constructor(e,t,i=bi,s,r,o,a=Ht,l=Ht,c,u=Ki,d=1){if(u!==Ki&&u!==js)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:e,height:t,depth:d};super(h,s,r,o,a,l,u,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new ia(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},ca=class extends Xn{constructor(e,t=bi,i=Li,s,r,o=Ht,a=Ht,l,c=Ki){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,i,s,r,o,a,l,c),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},ml=class extends wn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Mr=class n extends ri{constructor(e=1,t=1,i=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:i,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],u=[],d=[],h=0,f=0;m("z","y","x",-1,-1,i,t,e,o,r,0),m("z","y","x",1,-1,i,t,-e,o,r,1),m("x","z","y",1,1,e,i,t,s,o,2),m("x","z","y",1,-1,e,i,-t,s,o,3),m("x","y","z",1,-1,e,t,i,s,r,4),m("x","y","z",-1,-1,e,t,-i,s,r,5),this.setIndex(l),this.setAttribute("position",new $n(c,3)),this.setAttribute("normal",new $n(u,3)),this.setAttribute("uv",new $n(d,2));function m(y,x,g,w,E,b,A,S,R,_,C){let T=b/R,I=A/_,L=b/2,$=A/2,Z=S/2,k=R+1,Y=_+1,j=0,te=0,ue=new D;for(let pe=0;pe<Y;pe++){let ye=pe*I-$;for(let Ee=0;Ee<k;Ee++){let at=Ee*T-L;ue[y]=at*w,ue[x]=ye*E,ue[g]=Z,c.push(ue.x,ue.y,ue.z),ue[y]=0,ue[x]=0,ue[g]=S>0?1:-1,u.push(ue.x,ue.y,ue.z),d.push(Ee/R),d.push(1-pe/_),j+=1}}for(let pe=0;pe<_;pe++)for(let ye=0;ye<R;ye++){let Ee=h+ye+k*pe,at=h+ye+k*(pe+1),dt=h+(ye+1)+k*(pe+1),ft=h+(ye+1)+k*pe;l.push(Ee,at,ft),l.push(at,dt,ft),te+=6}a.addGroup(f,te,C),f+=te,h+=j}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}},xs=class n extends ri{constructor(e=1,t=1,i=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:i,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(i),l=Math.floor(s),c=a+1,u=l+1,d=e/a,h=t/l,f=[],m=[],y=[],x=[];for(let g=0;g<u;g++){let w=g*h-o;for(let E=0;E<c;E++){let b=E*d-r;m.push(b,-w,0),y.push(0,0,1),x.push(E/a),x.push(1-g/l)}}for(let g=0;g<l;g++)for(let w=0;w<a;w++){let E=w+c*g,b=w+c*(g+1),A=w+1+c*(g+1),S=w+1+c*g;f.push(E,b,S),f.push(b,A,S)}this.setIndex(f),this.setAttribute("position",new $n(m,3)),this.setAttribute("normal",new $n(y,3)),this.setAttribute("uv",new $n(x,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new n(e.width,e.height,e.widthSegments,e.heightSegments)}};i_={clone:co,merge:On},W1=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,$1=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Yn=class extends ms{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=W1,this.fragmentShader=$1,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=co(e.uniforms),this.uniformsGroups=H1(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let i={};for(let s in this.extensions)this.extensions[s]===!0&&(i[s]=!0);return Object.keys(i).length>0&&(t.extensions=i),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let i in e.uniforms){let s=e.uniforms[i];switch(this.uniforms[i]={},s.type){case"t":this.uniforms[i].value=t[s.value]||null;break;case"c":this.uniforms[i].value=new rt().setHex(s.value);break;case"v2":this.uniforms[i].value=new Je().fromArray(s.value);break;case"v3":this.uniforms[i].value=new D().fromArray(s.value);break;case"v4":this.uniforms[i].value=new He().fromArray(s.value);break;case"m3":this.uniforms[i].value=new ze().fromArray(s.value);break;case"m4":this.uniforms[i].value=new Qe().fromArray(s.value);break;default:this.uniforms[i].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let i in e.extensions)this.extensions[i]=e.extensions[i];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Mu=class extends Yn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},wu=class extends ms{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Jy,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Au=class extends ms{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};wr=class{constructor(e,t,i,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(i),this.sampleValues=t,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,i=this._cachedIndex,s=t[i],r=t[i-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=i+2;;){if(s===void 0){if(e<r)break i;return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=s,s=t[++i],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(s=r,r=t[--i-1],e>=r)break e}o=i,i=0;break t}break n}for(;i<o;){let a=i+o>>>1;e<t[a]?o=a:i=a+1}if(s=t[i],r=t[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return i=t.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,s)}return this.interpolate_(i,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,i=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=i[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Eu=class extends wr{constructor(e,t,i,s){super(e,t,i,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:sp,endingEnd:sp}}intervalChanged_(e,t,i){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case rp:r=e,a=2*t-i;break;case op:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case rp:o=e,l=2*i-t;break;case op:o=1,l=i+s[1]-s[0];break;default:o=e-1,l=t}let c=(i-t)*.5,u=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-i),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this._offsetPrev,d=this._offsetNext,h=this._weightPrev,f=this._weightNext,m=(i-t)/(s-t),y=m*m,x=y*m,g=-h*x+2*h*y-h*m,w=(1+h)*x+(-1.5-2*h)*y+(-.5+h)*m+1,E=(-1-f)*x+(1.5+f)*y+.5*m,b=f*x-f*y;for(let A=0;A!==a;++A)r[A]=g*o[u+A]+w*o[c+A]+E*o[l+A]+b*o[d+A];return r}},Ru=class extends wr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=(i-t)/(s-t),d=1-u;for(let h=0;h!==a;++h)r[h]=o[c+h]*d+o[l+h]*u;return r}},Cu=class extends wr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e){return this.copySampleValue_(e-1)}},Nu=class extends wr{interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,u=this.inTangents,d=this.outTangents;if(!u||!d){let m=(i-t)/(s-t),y=1-m;for(let x=0;x!==a;++x)r[x]=o[c+x]*y+o[l+x]*m;return r}let h=a*2,f=e-1;for(let m=0;m!==a;++m){let y=o[c+m],x=o[l+m],g=f*h+m*2,w=d[g],E=d[g+1],b=e*h+m*2,A=u[b],S=u[b+1],R=(i-t)/(s-t),_,C,T,I,L;for(let $=0;$<8;$++){_=R*R,C=_*R,T=1-R,I=T*T,L=I*T;let k=L*t+3*I*R*w+3*T*_*A+C*s-i;if(Math.abs(k)<1e-10)break;let Y=3*I*(w-t)+6*T*R*(A-w)+3*_*(s-A);if(Math.abs(Y)<1e-10)break;R=R-k/Y,R=Math.max(0,Math.min(1,R))}r[m]=L*y+3*I*R*E+3*T*_*S+C*x}return r}},vi=class{constructor(e,t,i,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=gu(t,this.TimeBufferType),this.values=gu(i,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,i;if(t.toJSON!==this.toJSON)i=t.toJSON(e);else{i={name:e.name,times:gu(e.times,Array),values:gu(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(i.interpolation=s)}return i.type=e.ValueTypeName,i}InterpolantFactoryMethodDiscrete(e){return new Cu(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ru(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Eu(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Nu(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case ul:t=this.InterpolantFactoryMethodDiscrete;break;case vu:t=this.InterpolantFactoryMethodLinear;break;case _u:t=this.InterpolantFactoryMethodSmooth;break;case ip:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return xe("KeyframeTrack:",i),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ul;case this.InterpolantFactoryMethodLinear:return vu;case this.InterpolantFactoryMethodSmooth:return _u;case this.InterpolantFactoryMethodBezier:return ip}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let i=0,s=t.length;i!==s;++i)t[i]*=e}return this}trim(e,t){let i=this.times,s=i.length,r=0,o=s-1;for(;r!==s&&i[r]<e;)++r;for(;o!==-1&&i[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Te("KeyframeTrack: Invalid value size in track.",this),e=!1);let i=this.times,s=this.values,r=i.length;r===0&&(Te("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){Te("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){Te("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&Qy(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){Te("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),i=this.getValueSize(),s=this.getInterpolation()===_u,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],u=e[a+1];if(c!==u&&(a!==1||c!==e[0]))if(s)l=!0;else{let d=a*i,h=d-i,f=d+i;for(let m=0;m!==i;++m){let y=t[d+m];if(y!==t[h+m]||y!==t[f+m]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let d=a*i,h=o*i;for(let f=0;f!==i;++f)t[h+f]=t[d+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*i)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),i=this.constructor,s=new i(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};vi.prototype.ValueTypeName="";vi.prototype.TimeBufferType=Float32Array;vi.prototype.ValueBufferType=Float32Array;vi.prototype.DefaultInterpolation=vu;Ar=class extends vi{constructor(e,t,i){super(e,t,i)}};Ar.prototype.ValueTypeName="bool";Ar.prototype.ValueBufferType=Array;Ar.prototype.DefaultInterpolation=ul;Ar.prototype.InterpolantFactoryMethodLinear=void 0;Ar.prototype.InterpolantFactoryMethodSmooth=void 0;Pu=class extends vi{constructor(e,t,i,s){super(e,t,i,s)}};Pu.prototype.ValueTypeName="color";Fu=class extends vi{constructor(e,t,i,s){super(e,t,i,s)}};Fu.prototype.ValueTypeName="number";Iu=class extends wr{constructor(e,t,i,s){super(e,t,i,s)}interpolate_(e,t,i,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-t)/(s-t),c=e*a;for(let u=c+a;c!==u;c+=4)Ji.slerpFlat(r,0,o,c-a,o,c,l);return r}},gl=class extends vi{constructor(e,t,i,s){super(e,t,i,s)}InterpolantFactoryMethodLinear(e){return new Iu(this.times,this.values,this.getValueSize(),e)}};gl.prototype.ValueTypeName="quaternion";gl.prototype.InterpolantFactoryMethodSmooth=void 0;Er=class extends vi{constructor(e,t,i){super(e,t,i)}};Er.prototype.ValueTypeName="string";Er.prototype.ValueBufferType=Array;Er.prototype.DefaultInterpolation=ul;Er.prototype.InterpolantFactoryMethodLinear=void 0;Er.prototype.InterpolantFactoryMethodSmooth=void 0;Du=class extends vi{constructor(e,t,i,s){super(e,t,i,s)}};Du.prototype.ValueTypeName="vector";Lu=class{constructor(e,t,i){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=i,this._abortController=null,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,d){return c.push(u,d),this},this.removeHandler=function(u){let d=c.indexOf(u);return d!==-1&&c.splice(d,2),this},this.getHandler=function(u){for(let d=0,h=c.length;d<h;d+=2){let f=c[d],m=c[d+1];if(f.global&&(f.lastIndex=0),f.test(u))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},s_=new Lu,xl=class{constructor(e){this.manager=e!==void 0?e:s_,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let i=this;return new Promise(function(s,r){i.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};xl.DEFAULT_MATERIAL_NAME="__DEFAULT";xu=new D,yu=new Ji,fs=new D,yl=class extends si{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Qe,this.projectionMatrix=new Qe,this.projectionMatrixInverse=new Qe,this.coordinateSystem=Wn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(xu,yu,fs),fs.x===1&&fs.y===1&&fs.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xu,yu,fs.set(1,1,1)).invert()}updateWorldMatrix(e,t,i=!1){super.updateWorldMatrix(e,t,i),this.matrixWorld.decompose(xu,yu,fs),fs.x===1&&fs.y===1&&fs.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(xu,yu,fs.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},pr=new D,qy=new Je,Xy=new Je,Mn=class extends yl{constructor(e=50,t=1,i=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=i,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Kr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(tl*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Kr*2*Math.atan(Math.tan(tl*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,i){pr.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(pr.x,pr.y).multiplyScalar(-e/pr.z),pr.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(pr.x,pr.y).multiplyScalar(-e/pr.z)}getViewSize(e,t){return this.getViewBounds(e,qy,Xy),t.subVectors(Xy,qy)}setViewOffset(e,t,i,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(tl*.5*this.fov)/this.zoom,i=2*t,s=this.aspect*i,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*i/c,s*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-i,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},oi=class extends yl{constructor(e=-1,t=1,i=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=i,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,i,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=i,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=i-e,o=i+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=u*this.view.offsetY,l=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},jo=-90,Zo=1,_l=class extends si{constructor(e,t,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Mn(jo,Zo,e,t);s.layers=this.layers,this.add(s);let r=new Mn(jo,Zo,e,t);r.layers=this.layers,this.add(r);let o=new Mn(jo,Zo,e,t);o.layers=this.layers,this.add(o);let a=new Mn(jo,Zo,e,t);a.layers=this.layers,this.add(a);let l=new Mn(jo,Zo,e,t);l.layers=this.layers,this.add(l);let c=new Mn(jo,Zo,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[i,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Wn)i.up.set(0,1,0),i.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===Fi)i.up.set(0,-1,0),i.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,u]=this.children,d=e.getRenderTarget(),h=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let y=i.texture.generateMipmaps;i.texture.generateMipmaps=!1;let x=!1;e.isWebGLRenderer===!0?x=e.state.buffers.depth.getReversed():x=e.reversedDepthBuffer,e.setRenderTarget(i,0,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(i,1,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(i,2,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(i,3,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(i,4,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),i.texture.generateMipmaps=y,e.setRenderTarget(i,5,s),x&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(d,h,f),e.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},vl=class extends Mn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},Bp="\\[\\]\\.:\\/",q1=new RegExp("["+Bp+"]","g"),Op="[^"+Bp+"]",X1="[^"+Bp.replace("\\.","")+"]",Y1=/((?:WC+[\/:])*)/.source.replace("WC",Op),j1=/(WCOD+)?/.source.replace("WCOD",X1),Z1=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Op),K1=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Op),J1=new RegExp("^"+Y1+j1+Z1+K1+"$"),Q1=["material","materials","bones","map"],ap=class{constructor(e,t,i){let s=i||Gt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let i=this._targetGroup.nCachedObjects_,s=this._bindings[i];s!==void 0&&s.getValue(e,t)}setValue(e,t){let i=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=i.length;s!==r;++s)i[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,i=e.length;t!==i;++t)e[t].unbind()}},Gt=class n{constructor(e,t,i){this.path=t,this.parsedPath=i||n.parseTrackName(t),this.node=n.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,i){return e&&e.isAnimationObjectGroup?new n.Composite(e,t,i):new n(e,t,i)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(q1,"")}static parseTrackName(e){let t=J1.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let i={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=i.nodeName&&i.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=i.nodeName.substring(s+1);Q1.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,s),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return i}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let i=e.skeleton.getBoneByName(t);if(i!==void 0)return i}if(e.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=i(a.children);if(l)return l}return null},s=i(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)e[t++]=i[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let i=this.resolvedProperty;for(let s=0,r=i.length;s!==r;++s)i[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,i=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=n.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){xe("PropertyBinding: No target node found for track: "+this.path+".");return}if(i){let c=t.objectIndex;switch(i){case"materials":if(!e.material){Te("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Te("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Te("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===c){c=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Te("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Te("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[i]===void 0){Te("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[i]}if(c!==void 0){if(e[c]===void 0){Te("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;Te("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){Te("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Te("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Gt.Composite=ap;Gt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Gt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Gt.prototype.GetterByBindingType=[Gt.prototype._getValue_direct,Gt.prototype._getValue_array,Gt.prototype._getValue_arrayElement,Gt.prototype._getValue_toArray];Gt.prototype.SetterByBindingTypeAndVersioning=[[Gt.prototype._setValue_direct,Gt.prototype._setValue_direct_setNeedsUpdate,Gt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_array,Gt.prototype._setValue_array_setNeedsUpdate,Gt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_arrayElement,Gt.prototype._setValue_arrayElement_setNeedsUpdate,Gt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Gt.prototype._setValue_fromArray,Gt.prototype._setValue_fromArray_setNeedsUpdate,Gt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];rV=new Float32Array(1),bl=class extends oa{constructor(e,t,i=1){super(e,t),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(e){let t=super.clone(e);return t.meshPerAttribute=this.meshPerAttribute,t}toJSON(e){let t=super.toJSON(e);return t.isInstancedInterleavedBuffer=!0,t.meshPerAttribute=this.meshPerAttribute,t}},Hp=class Hp{constructor(e,t,i,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,i,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let i=0;i<4;i++)this.elements[i]=e[i+t];return this}set(e,t,i,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=i,r[3]=s,this}};Hp.prototype.isMatrix2=!0;Tl=Hp;typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"185"}}));typeof window<"u"&&(window.__THREE__?xe("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="185")});function E_(){let n=null,e=!1,t=null,i=null;function s(r,o){t(r,o),i=n.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&n!==null&&(i=n.requestAnimationFrame(s),e=!0)},stop:function(){n!==null&&n.cancelAnimationFrame(i),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){n=r}}}function HA(n){let e=new WeakMap;function t(a,l){let c=a.array,u=a.usage,d=c.byteLength,h=n.createBuffer();n.bindBuffer(l,h),n.bufferData(l,c,u),a.onUploadCallback();let f;if(c instanceof Float32Array)f=n.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=n.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=n.HALF_FLOAT:f=n.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=n.SHORT;else if(c instanceof Uint32Array)f=n.UNSIGNED_INT;else if(c instanceof Int32Array)f=n.INT;else if(c instanceof Int8Array)f=n.BYTE;else if(c instanceof Uint8Array)f=n.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=n.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:d}}function i(a,l,c){let u=l.array,d=l.updateRanges;if(n.bindBuffer(c,a),d.length===0)n.bufferSubData(c,0,u);else{d.sort((f,m)=>f.start-m.start);let h=0;for(let f=1;f<d.length;f++){let m=d[h],y=d[f];y.start<=m.start+m.count+1?m.count=Math.max(m.count,y.start+y.count-m.start):(++h,d[h]=y)}d.length=h+1;for(let f=0,m=d.length;f<m;f++){let y=d[f];n.bufferSubData(c,y.start*u.BYTES_PER_ELEMENT,u,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(n.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=e.get(a);(!u||u.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}function wC(n,e,t,i,s,r){let o=new rt(0),a=s===!0?0:1,l,c,u=null,d=0,h=null;function f(w){let E=w.isScene===!0?w.background:null;if(E&&E.isTexture){let b=w.backgroundBlurriness>0;E=e.get(E,b)}return E}function m(w){let E=!1,b=f(w);b===null?x(o,a):b&&b.isColor&&(x(b,1),E=!0);let A=n.xr.getEnvironmentBlendMode();A==="additive"?t.buffers.color.setClear(0,0,0,1,r):A==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(n.autoClear||E)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),n.clear(n.autoClearColor,n.autoClearDepth,n.autoClearStencil))}function y(w,E){let b=f(E);b&&(b.isCubeTexture||b.mapping===Rr)?(c===void 0&&(c=new ln(new Mr(1,1,1),new Yn({name:"BackgroundCubeMaterial",uniforms:co(bs.backgroundCube.uniforms),vertexShader:bs.backgroundCube.vertexShader,fragmentShader:bs.backgroundCube.fragmentShader,side:Qt,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(A,S,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=b,c.material.uniforms.backgroundBlurriness.value=E.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(MC.makeRotationFromEuler(E.backgroundRotation)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(R_),c.material.toneMapped=st.getTransfer(b.colorSpace)!==St,(u!==b||d!==b.version||h!==n.toneMapping)&&(c.material.needsUpdate=!0,u=b,d=b.version,h=n.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new ln(new xs(2,2),new Yn({name:"BackgroundMaterial",uniforms:co(bs.background.uniforms),vertexShader:bs.background.vertexShader,fragmentShader:bs.background.fragmentShader,side:Pi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=E.backgroundIntensity,l.material.toneMapped=st.getTransfer(b.colorSpace)!==St,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(u!==b||d!==b.version||h!==n.toneMapping)&&(l.material.needsUpdate=!0,u=b,d=b.version,h=n.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function x(w,E){w.getRGB(uh,Up(n)),t.buffers.color.setClear(uh.r,uh.g,uh.b,E,r)}function g(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(w,E=1){o.set(w),a=E,x(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(w){a=w,x(o,a)},render:m,addToRenderList:y,dispose:g}}function AC(n,e){let t=n.getParameter(n.MAX_VERTEX_ATTRIBS),i={},s=h(null),r=s,o=!1;function a(I,L,$,Z,k){let Y=!1,j=d(I,Z,$,L);r!==j&&(r=j,c(r.object)),Y=f(I,Z,$,k),Y&&m(I,Z,$,k),k!==null&&e.update(k,n.ELEMENT_ARRAY_BUFFER),(Y||o)&&(o=!1,b(I,L,$,Z),k!==null&&n.bindBuffer(n.ELEMENT_ARRAY_BUFFER,e.get(k).buffer))}function l(){return n.createVertexArray()}function c(I){return n.bindVertexArray(I)}function u(I){return n.deleteVertexArray(I)}function d(I,L,$,Z){let k=Z.wireframe===!0,Y=i[L.id];Y===void 0&&(Y={},i[L.id]=Y);let j=I.isInstancedMesh===!0?I.id:0,te=Y[j];te===void 0&&(te={},Y[j]=te);let ue=te[$.id];ue===void 0&&(ue={},te[$.id]=ue);let pe=ue[k];return pe===void 0&&(pe=h(l()),ue[k]=pe),pe}function h(I){let L=[],$=[],Z=[];for(let k=0;k<t;k++)L[k]=0,$[k]=0,Z[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:L,enabledAttributes:$,attributeDivisors:Z,object:I,attributes:{},index:null}}function f(I,L,$,Z){let k=r.attributes,Y=L.attributes,j=0,te=$.getAttributes();for(let ue in te)if(te[ue].location>=0){let ye=k[ue],Ee=Y[ue];if(Ee===void 0&&(ue==="instanceMatrix"&&I.instanceMatrix&&(Ee=I.instanceMatrix),ue==="instanceColor"&&I.instanceColor&&(Ee=I.instanceColor)),ye===void 0||ye.attribute!==Ee||Ee&&ye.data!==Ee.data)return!0;j++}return r.attributesNum!==j||r.index!==Z}function m(I,L,$,Z){let k={},Y=L.attributes,j=0,te=$.getAttributes();for(let ue in te)if(te[ue].location>=0){let ye=Y[ue];ye===void 0&&(ue==="instanceMatrix"&&I.instanceMatrix&&(ye=I.instanceMatrix),ue==="instanceColor"&&I.instanceColor&&(ye=I.instanceColor));let Ee={};Ee.attribute=ye,ye&&ye.data&&(Ee.data=ye.data),k[ue]=Ee,j++}r.attributes=k,r.attributesNum=j,r.index=Z}function y(){let I=r.newAttributes;for(let L=0,$=I.length;L<$;L++)I[L]=0}function x(I){g(I,0)}function g(I,L){let $=r.newAttributes,Z=r.enabledAttributes,k=r.attributeDivisors;$[I]=1,Z[I]===0&&(n.enableVertexAttribArray(I),Z[I]=1),k[I]!==L&&(n.vertexAttribDivisor(I,L),k[I]=L)}function w(){let I=r.newAttributes,L=r.enabledAttributes;for(let $=0,Z=L.length;$<Z;$++)L[$]!==I[$]&&(n.disableVertexAttribArray($),L[$]=0)}function E(I,L,$,Z,k,Y,j){j===!0?n.vertexAttribIPointer(I,L,$,k,Y):n.vertexAttribPointer(I,L,$,Z,k,Y)}function b(I,L,$,Z){y();let k=Z.attributes,Y=$.getAttributes(),j=L.defaultAttributeValues;for(let te in Y){let ue=Y[te];if(ue.location>=0){let pe=k[te];if(pe===void 0&&(te==="instanceMatrix"&&I.instanceMatrix&&(pe=I.instanceMatrix),te==="instanceColor"&&I.instanceColor&&(pe=I.instanceColor)),pe!==void 0){let ye=pe.normalized,Ee=pe.itemSize,at=e.get(pe);if(at===void 0)continue;let dt=at.buffer,ft=at.type,ie=at.bytesPerElement,he=ft===n.INT||ft===n.UNSIGNED_INT||pe.gpuType===da;if(pe.isInterleavedBufferAttribute){let W=pe.data,je=W.stride,le=pe.offset;if(W.isInstancedInterleavedBuffer){for(let me=0;me<ue.locationSize;me++)g(ue.location+me,W.meshPerAttribute);I.isInstancedMesh!==!0&&Z._maxInstanceCount===void 0&&(Z._maxInstanceCount=W.meshPerAttribute*W.count)}else for(let me=0;me<ue.locationSize;me++)x(ue.location+me);n.bindBuffer(n.ARRAY_BUFFER,dt);for(let me=0;me<ue.locationSize;me++)E(ue.location+me,Ee/ue.locationSize,ft,ye,je*ie,(le+Ee/ue.locationSize*me)*ie,he)}else{if(pe.isInstancedBufferAttribute){for(let W=0;W<ue.locationSize;W++)g(ue.location+W,pe.meshPerAttribute);I.isInstancedMesh!==!0&&Z._maxInstanceCount===void 0&&(Z._maxInstanceCount=pe.meshPerAttribute*pe.count)}else for(let W=0;W<ue.locationSize;W++)x(ue.location+W);n.bindBuffer(n.ARRAY_BUFFER,dt);for(let W=0;W<ue.locationSize;W++)E(ue.location+W,Ee/ue.locationSize,ft,ye,Ee*ie,Ee/ue.locationSize*W*ie,he)}}else if(j!==void 0){let ye=j[te];if(ye!==void 0)switch(ye.length){case 2:n.vertexAttrib2fv(ue.location,ye);break;case 3:n.vertexAttrib3fv(ue.location,ye);break;case 4:n.vertexAttrib4fv(ue.location,ye);break;default:n.vertexAttrib1fv(ue.location,ye)}}}}w()}function A(){C();for(let I in i){let L=i[I];for(let $ in L){let Z=L[$];for(let k in Z){let Y=Z[k];for(let j in Y)u(Y[j].object),delete Y[j];delete Z[k]}}delete i[I]}}function S(I){if(i[I.id]===void 0)return;let L=i[I.id];for(let $ in L){let Z=L[$];for(let k in Z){let Y=Z[k];for(let j in Y)u(Y[j].object),delete Y[j];delete Z[k]}}delete i[I.id]}function R(I){for(let L in i){let $=i[L];for(let Z in $){let k=$[Z];if(k[I.id]===void 0)continue;let Y=k[I.id];for(let j in Y)u(Y[j].object),delete Y[j];delete k[I.id]}}}function _(I){for(let L in i){let $=i[L],Z=I.isInstancedMesh===!0?I.id:0,k=$[Z];if(k!==void 0){for(let Y in k){let j=k[Y];for(let te in j)u(j[te].object),delete j[te];delete k[Y]}delete $[Z],Object.keys($).length===0&&delete i[L]}}}function C(){T(),o=!0,r!==s&&(r=s,c(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:C,resetDefaultState:T,dispose:A,releaseStatesOfGeometry:S,releaseStatesOfObject:_,releaseStatesOfProgram:R,initAttributes:y,enableAttribute:x,disableUnusedAttributes:w}}function EC(n,e,t){let i;function s(l){i=l}function r(l,c){n.drawArrays(i,l,c),t.update(c,i,1)}function o(l,c,u){u!==0&&(n.drawArraysInstanced(i,l,c,u),t.update(c,i,u))}function a(l,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,u);let h=0;for(let f=0;f<u;f++)h+=c[f];t.update(h,i,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function RC(n,e,t,i){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let R=e.get("EXT_texture_filter_anisotropic");s=n.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(R){return!(R!==An&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(R){let _=R===Wt&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(R!==ci&&i.convert(R)!==n.getParameter(n.IMPLEMENTATION_COLOR_READ_TYPE)&&R!==ui&&!_)}function l(R){if(R==="highp"){if(n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.HIGH_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&n.getShaderPrecisionFormat(n.VERTEX_SHADER,n.MEDIUM_FLOAT).precision>0&&n.getShaderPrecisionFormat(n.FRAGMENT_SHADER,n.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",u=l(c);u!==c&&(xe("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let d=t.logarithmicDepthBuffer===!0,h=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control");t.reversedDepthBuffer===!0&&h===!1&&xe("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let f=n.getParameter(n.MAX_TEXTURE_IMAGE_UNITS),m=n.getParameter(n.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=n.getParameter(n.MAX_TEXTURE_SIZE),x=n.getParameter(n.MAX_CUBE_MAP_TEXTURE_SIZE),g=n.getParameter(n.MAX_VERTEX_ATTRIBS),w=n.getParameter(n.MAX_VERTEX_UNIFORM_VECTORS),E=n.getParameter(n.MAX_VARYING_VECTORS),b=n.getParameter(n.MAX_FRAGMENT_UNIFORM_VECTORS),A=n.getParameter(n.MAX_SAMPLES),S=n.getParameter(n.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:h,maxTextures:f,maxVertexTextures:m,maxTextureSize:y,maxCubemapSize:x,maxAttributes:g,maxVertexUniforms:w,maxVaryings:E,maxFragmentUniforms:b,maxSamples:A,samples:S}}function CC(n){let e=this,t=null,i=0,s=!1,r=!1,o=new Ni,a=new ze,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,h){let f=d.length!==0||h||i!==0||s;return s=h,i=d.length,f},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,h){t=u(d,h,0)},this.setState=function(d,h,f){let m=d.clippingPlanes,y=d.clipIntersection,x=d.clipShadows,g=n.get(d);if(!s||m===null||m.length===0||r&&!x)r?u(null):c();else{let w=r?0:i,E=w*4,b=g.clippingState||null;l.value=b,b=u(m,h,E,f);for(let A=0;A!==E;++A)b[A]=t[A];g.clippingState=b,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=w}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=i>0),e.numPlanes=i,e.numIntersection=0}function u(d,h,f,m){let y=d!==null?d.length:0,x=null;if(y!==0){if(x=l.value,m!==!0||x===null){let g=f+y*4,w=h.matrixWorldInverse;a.getNormalMatrix(w),(x===null||x.length<g)&&(x=new Float32Array(g));for(let E=0,b=f;E!==y;++E,b+=4)o.copy(d[E]).applyMatrix4(w,a),o.normal.toArray(x,b),x[b+3]=o.constant}l.value=x,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,x}}function FC(n){let e=[],t=[],i=[],s=n,r=n-Cr+1+r_.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let l=1/a;o>n-Cr?l=r_[o-n+Cr-1]:o===0&&(l=0),t.push(l);let c=1/(a-2),u=-c,d=1+c,h=[u,u,d,u,d,d,u,u,d,d,u,d],f=6,m=6,y=3,x=2,g=1,w=new Float32Array(y*m*f),E=new Float32Array(x*m*f),b=new Float32Array(g*m*f);for(let S=0;S<f;S++){let R=S%3*2/3-1,_=S>2?0:-1,C=[R,_,0,R+2/3,_,0,R+2/3,_+1,0,R,_,0,R+2/3,_+1,0,R,_+1,0];w.set(C,y*m*S),E.set(h,x*m*S);let T=[S,S,S,S,S,S];b.set(T,g*m*S)}let A=new ri;A.setAttribute("position",new mn(w,y)),A.setAttribute("uv",new mn(E,x)),A.setAttribute("faceIndex",new mn(b,g)),i.push(new ln(A,null)),s>Cr&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function a_(n,e,t){let i=new qn(n,e,t);return i.texture.mapping=Rr,i.texture.name="PMREM.cubeUv",i.scissorTest=!0,i}function _a(n,e,t,i,s){n.viewport.set(e,t,i,s),n.scissor.set(e,t,i,s)}function IC(n,e,t){return new Yn({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:NC,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:mh(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:ai,depthTest:!1,depthWrite:!1})}function DC(n,e,t){let i=new Float32Array(uo),s=new D(0,1,0);return new Yn({name:"SphericalGaussianBlur",defines:{n:uo,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${n}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:i},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:mh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:ai,depthTest:!1,depthWrite:!1})}function l_(){return new Yn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:mh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:ai,depthTest:!1,depthWrite:!1})}function c_(){return new Yn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:mh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ai,depthTest:!1,depthWrite:!1})}function mh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function LC(n){let e=new WeakMap,t=new WeakMap,i=null;function s(h,f=!1){return h==null?null:f?o(h):r(h)}function r(h){if(h&&h.isTexture){let f=h.mapping;if(f===Ml||f===wl)if(e.has(h)){let m=e.get(h).texture;return a(m,h.mapping)}else{let m=h.image;if(m&&m.height>0){let y=new fh(m.height);return y.fromEquirectangularTexture(n,h),e.set(h,y),h.addEventListener("dispose",c),a(y.texture,h.mapping)}else return null}}return h}function o(h){if(h&&h.isTexture){let f=h.mapping,m=f===Ml||f===wl,y=f===Li||f===es;if(m||y){let x=t.get(h),g=x!==void 0?x.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==g)return i===null&&(i=new dh(n)),x=m?i.fromEquirectangular(h,x):i.fromCubemap(h,x),x.texture.pmremVersion=h.pmremVersion,t.set(h,x),x.texture;if(x!==void 0)return x.texture;{let w=h.image;return m&&w&&w.height>0||y&&w&&l(w)?(i===null&&(i=new dh(n)),x=m?i.fromEquirectangular(h):i.fromCubemap(h),x.texture.pmremVersion=h.pmremVersion,t.set(h,x),h.addEventListener("dispose",u),x.texture):null}}}return h}function a(h,f){return f===Ml?h.mapping=Li:f===wl&&(h.mapping=es),h}function l(h){let f=0,m=6;for(let y=0;y<m;y++)h[y]!==void 0&&f++;return f===m}function c(h){let f=h.target;f.removeEventListener("dispose",c);let m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function u(h){let f=h.target;f.removeEventListener("dispose",u);let m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function d(){e=new WeakMap,t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:s,dispose:d}}function UC(n){let e={};function t(i){if(e[i]!==void 0)return e[i];let s=n.getExtension(i);return e[i]=s,s}return{has:function(i){return t(i)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(i){let s=t(i);return s===null&&an("WebGLRenderer: "+i+" extension not supported."),s}}}function BC(n,e,t,i){let s={},r=new WeakMap;function o(d){let h=d.target;h.index!==null&&e.remove(h.index);for(let m in h.attributes)e.remove(h.attributes[m]);h.removeEventListener("dispose",o),delete s[h.id];let f=r.get(h);f&&(e.remove(f),r.delete(h)),i.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,t.memory.geometries--}function a(d,h){return s[h.id]===!0||(h.addEventListener("dispose",o),s[h.id]=!0,t.memory.geometries++),h}function l(d){let h=d.attributes;for(let f in h)e.update(h[f],n.ARRAY_BUFFER)}function c(d){let h=[],f=d.index,m=d.attributes.position,y=0;if(m===void 0)return;if(f!==null){let w=f.array;y=f.version;for(let E=0,b=w.length;E<b;E+=3){let A=w[E+0],S=w[E+1],R=w[E+2];h.push(A,S,S,R,R,A)}}else{let w=m.array;y=m.version;for(let E=0,b=w.length/3-1;E<b;E+=3){let A=E+0,S=E+1,R=E+2;h.push(A,S,S,R,R,A)}}let x=new(m.count>=65535?ra:sa)(h,1);x.version=y;let g=r.get(d);g&&e.remove(g),r.set(d,x)}function u(d){let h=r.get(d);if(h){let f=d.index;f!==null&&h.version<f.version&&c(d)}else c(d);return r.get(d)}return{get:a,update:l,getWireframeAttribute:u}}function OC(n,e,t){let i;function s(d){i=d}let r,o;function a(d){r=d.type,o=d.bytesPerElement}function l(d,h){n.drawElements(i,h,r,d*o),t.update(h,i,1)}function c(d,h,f){f!==0&&(n.drawElementsInstanced(i,h,r,d*o,f),t.update(h,i,f))}function u(d,h,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,h,0,r,d,0,f);let y=0;for(let x=0;x<f;x++)y+=h[x];t.update(y,i,1)}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function VC(n){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(t.calls++,o){case n.TRIANGLES:t.triangles+=a*(r/3);break;case n.LINES:t.lines+=a*(r/2);break;case n.LINE_STRIP:t.lines+=a*(r-1);break;case n.LINE_LOOP:t.lines+=a*r;break;case n.POINTS:t.points+=a*r;break;default:Te("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:i}}function kC(n,e,t){let i=new WeakMap,s=new He;function r(o,a,l){let c=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,d=u!==void 0?u.length:0,h=i.get(a);if(h===void 0||h.count!==d){let C=function(){R.dispose(),i.delete(a),a.removeEventListener("dispose",C)};h!==void 0&&h.texture.dispose();let f=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,y=a.morphAttributes.color!==void 0,x=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],w=a.morphAttributes.color||[],E=0;f===!0&&(E=1),m===!0&&(E=2),y===!0&&(E=3);let b=a.attributes.position.count*E,A=1;b>e.maxTextureSize&&(A=Math.ceil(b/e.maxTextureSize),b=e.maxTextureSize);let S=new Float32Array(b*A*4*d),R=new Jr(S,b,A,d);R.type=ui,R.needsUpdate=!0;let _=E*4;for(let T=0;T<d;T++){let I=x[T],L=g[T],$=w[T],Z=b*A*4*T;for(let k=0;k<I.count;k++){let Y=k*_;f===!0&&(s.fromBufferAttribute(I,k),S[Z+Y+0]=s.x,S[Z+Y+1]=s.y,S[Z+Y+2]=s.z,S[Z+Y+3]=0),m===!0&&(s.fromBufferAttribute(L,k),S[Z+Y+4]=s.x,S[Z+Y+5]=s.y,S[Z+Y+6]=s.z,S[Z+Y+7]=0),y===!0&&(s.fromBufferAttribute($,k),S[Z+Y+8]=s.x,S[Z+Y+9]=s.y,S[Z+Y+10]=s.z,S[Z+Y+11]=$.itemSize===4?s.w:1)}}h={count:d,texture:R,size:new Je(b,A)},i.set(a,h),a.addEventListener("dispose",C)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(n,"morphTexture",o.morphTexture,t);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let m=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(n,"morphTargetBaseInfluence",m),l.getUniforms().setValue(n,"morphTargetInfluences",c)}l.getUniforms().setValue(n,"morphTargetsTexture",h.texture,t),l.getUniforms().setValue(n,"morphTargetsTextureSize",h.size)}return{update:r}}function zC(n,e,t,i,s){let r=new WeakMap;function o(c){let u=s.render.frame,d=c.geometry,h=e.get(c,d);if(r.get(h)!==u&&(e.update(h),r.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(t.update(c.instanceMatrix,n.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,n.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==u&&(f.update(),r.set(f,u))}return h}function a(){r=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),i.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:o,dispose:a}}function HC(n,e,t,i,s,r){let o=new qn(e,t,{type:n,depthBuffer:s,stencilBuffer:r,samples:i?4:0,depthTexture:s?new Xn(e,t):void 0}),a=new qn(e,t,{type:Wt,depthBuffer:!1,stencilBuffer:!1}),l=new ri;l.setAttribute("position",new $n([-1,3,0,-1,-1,0,3,-1,0],3)),l.setAttribute("uv",new $n([0,2,0,0,2,0],2));let c=new Mu({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new ln(l,c),d=new oi(-1,1,1,-1,0,1),h=null,f=null,m=!1,y,x=null,g=[],w=!1;this.setSize=function(E,b){o.setSize(E,b),a.setSize(E,b);for(let A=0;A<g.length;A++){let S=g[A];S.setSize&&S.setSize(E,b)}},this.setEffects=function(E){g=E,w=g.length>0&&g[0].isRenderPass===!0;let b=o.width,A=o.height;for(let S=0;S<g.length;S++){let R=g[S];R.setSize&&R.setSize(b,A)}},this.begin=function(E,b){if(m||E.toneMapping===jn&&g.length===0)return!1;if(x=b,b!==null){let A=b.width,S=b.height;(o.width!==A||o.height!==S)&&this.setSize(A,S)}return w===!1&&E.setRenderTarget(o),y=E.toneMapping,E.toneMapping=jn,!0},this.hasRenderPass=function(){return w},this.end=function(E,b){E.toneMapping=y,m=!0;let A=o,S=a;for(let R=0;R<g.length;R++){let _=g[R];if(_.enabled!==!1&&(_.render(E,S,A,b),_.needsSwap!==!1)){let C=A;A=S,S=C}}if(h!==E.outputColorSpace||f!==E.toneMapping){h=E.outputColorSpace,f=E.toneMapping,c.defines={},st.getTransfer(h)===St&&(c.defines.SRGB_TRANSFER="");let R=GC[f];R&&(c.defines[R]=""),c.needsUpdate=!0}c.uniforms.tDiffuse.value=A.texture,E.setRenderTarget(x),E.render(u,d),x=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){o.depthTexture&&o.depthTexture.dispose(),o.dispose(),a.dispose(),l.dispose(),c.dispose()}}function ba(n,e,t){let i=n[0];if(i<=0||i>0)return n;let s=e*t,r=u_[s];if(r===void 0&&(r=new Float32Array(s),u_[s]=r),e!==0){i.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,n[o].toArray(r,a)}return r}function vn(n,e){if(n.length!==e.length)return!1;for(let t=0,i=n.length;t<i;t++)if(n[t]!==e[t])return!1;return!0}function bn(n,e){for(let t=0,i=e.length;t<i;t++)n[t]=e[t]}function gh(n,e){let t=h_[e];t===void 0&&(t=new Int32Array(e),h_[e]=t);for(let i=0;i!==e;++i)t[i]=n.allocateTextureUnit();return t}function WC(n,e){let t=this.cache;t[0]!==e&&(n.uniform1f(this.addr,e),t[0]=e)}function $C(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vn(t,e))return;n.uniform2fv(this.addr,e),bn(t,e)}}function qC(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(n.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(vn(t,e))return;n.uniform3fv(this.addr,e),bn(t,e)}}function XC(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vn(t,e))return;n.uniform4fv(this.addr,e),bn(t,e)}}function YC(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(vn(t,e))return;n.uniformMatrix2fv(this.addr,!1,e),bn(t,e)}else{if(vn(t,i))return;p_.set(i),n.uniformMatrix2fv(this.addr,!1,p_),bn(t,i)}}function jC(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(vn(t,e))return;n.uniformMatrix3fv(this.addr,!1,e),bn(t,e)}else{if(vn(t,i))return;f_.set(i),n.uniformMatrix3fv(this.addr,!1,f_),bn(t,i)}}function ZC(n,e){let t=this.cache,i=e.elements;if(i===void 0){if(vn(t,e))return;n.uniformMatrix4fv(this.addr,!1,e),bn(t,e)}else{if(vn(t,i))return;d_.set(i),n.uniformMatrix4fv(this.addr,!1,d_),bn(t,i)}}function KC(n,e){let t=this.cache;t[0]!==e&&(n.uniform1i(this.addr,e),t[0]=e)}function JC(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vn(t,e))return;n.uniform2iv(this.addr,e),bn(t,e)}}function QC(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(vn(t,e))return;n.uniform3iv(this.addr,e),bn(t,e)}}function eN(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vn(t,e))return;n.uniform4iv(this.addr,e),bn(t,e)}}function tN(n,e){let t=this.cache;t[0]!==e&&(n.uniform1ui(this.addr,e),t[0]=e)}function nN(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(n.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(vn(t,e))return;n.uniform2uiv(this.addr,e),bn(t,e)}}function iN(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(n.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(vn(t,e))return;n.uniform3uiv(this.addr,e),bn(t,e)}}function sN(n,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(n.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(vn(t,e))return;n.uniform4uiv(this.addr,e),bn(t,e)}}function rN(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s);let r;this.type===n.SAMPLER_2D_SHADOW?(Zp.compareFunction=t.isReversedDepthBuffer()?ys:Zs,r=Zp):r=C_,t.setTexture2D(e||r,s)}function oN(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture3D(e||P_,s)}function aN(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTextureCube(e||F_,s)}function lN(n,e,t){let i=this.cache,s=t.allocateTextureUnit();i[0]!==s&&(n.uniform1i(this.addr,s),i[0]=s),t.setTexture2DArray(e||N_,s)}function cN(n){switch(n){case 5126:return WC;case 35664:return $C;case 35665:return qC;case 35666:return XC;case 35674:return YC;case 35675:return jC;case 35676:return ZC;case 5124:case 35670:return KC;case 35667:case 35671:return JC;case 35668:case 35672:return QC;case 35669:case 35673:return eN;case 5125:return tN;case 36294:return nN;case 36295:return iN;case 36296:return sN;case 35678:case 36198:case 36298:case 36306:case 35682:return rN;case 35679:case 36299:case 36307:return oN;case 35680:case 36300:case 36308:case 36293:return aN;case 36289:case 36303:case 36311:case 36292:return lN}}function uN(n,e){n.uniform1fv(this.addr,e)}function hN(n,e){let t=ba(e,this.size,2);n.uniform2fv(this.addr,t)}function dN(n,e){let t=ba(e,this.size,3);n.uniform3fv(this.addr,t)}function fN(n,e){let t=ba(e,this.size,4);n.uniform4fv(this.addr,t)}function pN(n,e){let t=ba(e,this.size,4);n.uniformMatrix2fv(this.addr,!1,t)}function mN(n,e){let t=ba(e,this.size,9);n.uniformMatrix3fv(this.addr,!1,t)}function gN(n,e){let t=ba(e,this.size,16);n.uniformMatrix4fv(this.addr,!1,t)}function xN(n,e){n.uniform1iv(this.addr,e)}function yN(n,e){n.uniform2iv(this.addr,e)}function _N(n,e){n.uniform3iv(this.addr,e)}function vN(n,e){n.uniform4iv(this.addr,e)}function bN(n,e){n.uniform1uiv(this.addr,e)}function TN(n,e){n.uniform2uiv(this.addr,e)}function SN(n,e){n.uniform3uiv(this.addr,e)}function MN(n,e){n.uniform4uiv(this.addr,e)}function wN(n,e,t){let i=this.cache,s=e.length,r=gh(t,s);vn(i,r)||(n.uniform1iv(this.addr,r),bn(i,r));let o;this.type===n.SAMPLER_2D_SHADOW?o=Zp:o=C_;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function AN(n,e,t){let i=this.cache,s=e.length,r=gh(t,s);vn(i,r)||(n.uniform1iv(this.addr,r),bn(i,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||P_,r[o])}function EN(n,e,t){let i=this.cache,s=e.length,r=gh(t,s);vn(i,r)||(n.uniform1iv(this.addr,r),bn(i,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||F_,r[o])}function RN(n,e,t){let i=this.cache,s=e.length,r=gh(t,s);vn(i,r)||(n.uniform1iv(this.addr,r),bn(i,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||N_,r[o])}function CN(n){switch(n){case 5126:return uN;case 35664:return hN;case 35665:return dN;case 35666:return fN;case 35674:return pN;case 35675:return mN;case 35676:return gN;case 5124:case 35670:return xN;case 35667:case 35671:return yN;case 35668:case 35672:return _N;case 35669:case 35673:return vN;case 5125:return bN;case 36294:return TN;case 36295:return SN;case 36296:return MN;case 35678:case 36198:case 36298:case 36306:case 35682:return wN;case 35679:case 36299:case 36307:return AN;case 35680:case 36300:case 36308:case 36293:return EN;case 36289:case 36303:case 36311:case 36292:return RN}}function m_(n,e){n.seq.push(e),n.map[e.id]=e}function NN(n,e,t){let i=n.name,s=i.length;for(Yp.lastIndex=0;;){let r=Yp.exec(i),o=Yp.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){m_(t,c===void 0?new Kp(a,n,e):new Jp(a,n,e));break}else{let d=t.map[a];d===void 0&&(d=new Qp(a),m_(t,d)),t=d}}}function g_(n,e,t){let i=n.createShader(e);return n.shaderSource(i,t),n.compileShader(i),i}function IN(n,e){let t=n.split(`
`),i=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;i.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return i.join(`
`)}function DN(n){st._getMatrix(x_,st.workingColorSpace,n);let e=`mat3( ${x_.elements.map(t=>t.toFixed(4))} )`;switch(st.getTransfer(n)){case ta:return[e,"LinearTransferOETF"];case St:return[e,"sRGBTransferOETF"];default:return xe("WebGLProgram: Unsupported color space: ",n),[e,"LinearTransferOETF"]}}function y_(n,e,t){let i=n.getShaderParameter(e,n.COMPILE_STATUS),r=(n.getShaderInfoLog(e)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+IN(n.getShaderSource(e),a)}else return r}function LN(n,e){let t=DN(e);return[`vec4 ${n}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function BN(n,e){let t=UN[e];return t===void 0?(xe("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+n+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+n+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function ON(){st.getLuminanceCoefficients(hh);let n=hh.x.toFixed(4),e=hh.y.toFixed(4),t=hh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${n}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function VN(n){return[n.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",n.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(dc).join(`
`)}function kN(n){let e=[];for(let t in n){let i=n[t];i!==!1&&e.push("#define "+t+" "+i)}return e.join(`
`)}function zN(n,e){let t={},i=n.getProgramParameter(e,n.ACTIVE_ATTRIBUTES);for(let s=0;s<i;s++){let r=n.getActiveAttrib(e,s),o=r.name,a=1;r.type===n.FLOAT_MAT2&&(a=2),r.type===n.FLOAT_MAT3&&(a=3),r.type===n.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:n.getAttribLocation(e,o),locationSize:a}}return t}function dc(n){return n!==""}function __(n,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return n.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function v_(n,e){return n.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}function em(n){return n.replace(GN,WN)}function WN(n,e){let t=pt[e];if(t===void 0){let i=HN.get(e);if(i!==void 0)t=pt[i],xe('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,i);else throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">")}return em(t)}function b_(n){return n.replace($N,qN)}function qN(n,e,t,i){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function T_(n){let e=`precision ${n.precision} float;
	precision ${n.precision} int;
	precision ${n.precision} sampler2D;
	precision ${n.precision} samplerCube;
	precision ${n.precision} sampler3D;
	precision ${n.precision} sampler2DArray;
	precision ${n.precision} sampler2DShadow;
	precision ${n.precision} samplerCubeShadow;
	precision ${n.precision} sampler2DArrayShadow;
	precision ${n.precision} isampler2D;
	precision ${n.precision} isampler3D;
	precision ${n.precision} isamplerCube;
	precision ${n.precision} isampler2DArray;
	precision ${n.precision} usampler2D;
	precision ${n.precision} usampler3D;
	precision ${n.precision} usamplerCube;
	precision ${n.precision} usampler2DArray;
	`;return n.precision==="highp"?e+=`
#define HIGH_PRECISION`:n.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:n.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function YN(n){return XN[n.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}function ZN(n){return n.envMap===!1?"ENVMAP_TYPE_CUBE":jN[n.envMapMode]||"ENVMAP_TYPE_CUBE"}function JN(n){return n.envMap===!1?"ENVMAP_MODE_REFLECTION":KN[n.envMapMode]||"ENVMAP_MODE_REFLECTION"}function e2(n){return n.envMap===!1?"ENVMAP_BLENDING_NONE":QN[n.combine]||"ENVMAP_BLENDING_NONE"}function t2(n){let e=n.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,i=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:i,maxMip:t}}function n2(n,e,t,i){let s=n.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=YN(t),c=ZN(t),u=JN(t),d=e2(t),h=t2(t),f=VN(t),m=kN(r),y=s.createProgram(),x,g,w=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(dc).join(`
`),x.length>0&&(x+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m].filter(dc).join(`
`),g.length>0&&(g+=`
`)):(x=[T_(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(dc).join(`
`),g=[T_(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,m,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",t.envMap?"#define "+d:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==jn?"#define TONE_MAPPING":"",t.toneMapping!==jn?pt.tonemapping_pars_fragment:"",t.toneMapping!==jn?BN("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",pt.colorspace_pars_fragment,LN("linearToOutputTexel",t.outputColorSpace),ON(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(dc).join(`
`)),o=em(o),o=__(o,t),o=v_(o,t),a=em(a),a=__(a,t),a=v_(a,t),o=b_(o),a=b_(a),t.isRawShaderMaterial!==!0&&(w=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,g=["#define varying in",t.glslVersion===Fp?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Fp?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let E=w+x+o,b=w+g+a,A=g_(s,s.VERTEX_SHADER,E),S=g_(s,s.FRAGMENT_SHADER,b);s.attachShader(y,A),s.attachShader(y,S),t.index0AttributeName!==void 0?s.bindAttribLocation(y,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function R(I){if(n.debug.checkShaderErrors){let L=s.getProgramInfoLog(y)||"",$=s.getShaderInfoLog(A)||"",Z=s.getShaderInfoLog(S)||"",k=L.trim(),Y=$.trim(),j=Z.trim(),te=!0,ue=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if(te=!1,typeof n.debug.onShaderError=="function")n.debug.onShaderError(s,y,A,S);else{let pe=y_(s,A,"vertex"),ye=y_(s,S,"fragment");Te("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+k+`
`+pe+`
`+ye)}else k!==""?xe("WebGLProgram: Program Info Log:",k):(Y===""||j==="")&&(ue=!1);ue&&(I.diagnostics={runnable:te,programLog:k,vertexShader:{log:Y,prefix:x},fragmentShader:{log:j,prefix:g}})}s.deleteShader(A),s.deleteShader(S),_=new va(s,y),C=zN(s,y)}let _;this.getUniforms=function(){return _===void 0&&R(this),_};let C;this.getAttributes=function(){return C===void 0&&R(this),C};let T=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=s.getProgramParameter(y,PN)),T},this.destroy=function(){i.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=FN++,this.cacheKey=e,this.usedTimes=1,this.program=y,this.vertexShader=A,this.fragmentShader=S,this}function s2(n){return n===Nn||n===oo||n===ao}function r2(n,e,t,i,s,r){let o=new dl,a=new tm,l=new Set,c=[],u=new Map,d=i.logarithmicDepthBuffer,h=i.precision,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(_){return l.add(_),_===0?"uv":`uv${_}`}function y(_,C,T,I,L,$){let Z=I.fog,k=L.geometry,Y=_.isMeshStandardMaterial||_.isMeshLambertMaterial||_.isMeshPhongMaterial?I.environment:null,j=_.isMeshStandardMaterial||_.isMeshLambertMaterial&&!_.envMap||_.isMeshPhongMaterial&&!_.envMap,te=e.get(_.envMap||Y,j),ue=te&&te.mapping===Rr?te.image.height:null,pe=f[_.type];_.precision!==null&&(h=i.getMaxPrecision(_.precision),h!==_.precision&&xe("WebGLProgram.getParameters:",_.precision,"not supported, using",h,"instead."));let ye=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,Ee=ye!==void 0?ye.length:0,at=0;k.morphAttributes.position!==void 0&&(at=1),k.morphAttributes.normal!==void 0&&(at=2),k.morphAttributes.color!==void 0&&(at=3);let dt,ft,ie,he;if(pe){let ke=bs[pe];dt=ke.vertexShader,ft=ke.fragmentShader}else{dt=_.vertexShader,ft=_.fragmentShader;let ke=a.getVertexShaderStage(_),Kt=a.getFragmentShaderStage(_);a.update(_,ke,Kt),ie=ke.id,he=Kt.id}let W=n.getRenderTarget(),je=n.state.buffers.depth.getReversed(),le=L.isInstancedMesh===!0,me=L.isBatchedMesh===!0,ot=!!_.map,tt=!!_.matcap,lt=!!te,De=!!_.aoMap,qe=!!_.lightMap,mt=!!_.bumpMap&&_.wireframe===!1,Bt=!!_.normalMap,Ot=!!_.displacementMap,sn=!!_.emissiveMap,Vt=!!_.metalnessMap,jt=!!_.roughnessMap,O=_.anisotropy>0,ni=_.clearcoat>0,At=_.dispersion>0,P=_.iridescence>0,v=_.sheen>0,G=_.transmission>0,K=O&&!!_.anisotropyMap,ee=ni&&!!_.clearcoatMap,ge=ni&&!!_.clearcoatNormalMap,be=ni&&!!_.clearcoatRoughnessMap,ne=P&&!!_.iridescenceMap,re=P&&!!_.iridescenceThicknessMap,Se=v&&!!_.sheenColorMap,Xe=v&&!!_.sheenRoughnessMap,Re=!!_.specularMap,Me=!!_.specularColorMap,Ke=!!_.specularIntensityMap,nt=G&&!!_.transmissionMap,ct=G&&!!_.thicknessMap,B=!!_.gradientMap,ve=!!_.alphaMap,se=_.alphaTest>0,we=!!_.alphaHash,Fe=!!_.extensions,de=jn;_.toneMapped&&(W===null||W.isXRRenderTarget===!0)&&(de=n.toneMapping);let We={shaderID:pe,shaderType:_.type,shaderName:_.name,vertexShader:dt,fragmentShader:ft,defines:_.defines,customVertexShaderID:ie,customFragmentShaderID:he,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:h,batching:me,batchingColor:me&&L._colorsTexture!==null,instancing:le,instancingColor:le&&L.instanceColor!==null,instancingMorph:le&&L.morphTexture!==null,outputColorSpace:W===null?n.outputColorSpace:W.isXRRenderTarget===!0?W.texture.colorSpace:st.workingColorSpace,alphaToCoverage:!!_.alphaToCoverage,map:ot,matcap:tt,envMap:lt,envMapMode:lt&&te.mapping,envMapCubeUVHeight:ue,aoMap:De,lightMap:qe,bumpMap:mt,normalMap:Bt,displacementMap:Ot,emissiveMap:sn,normalMapObjectSpace:Bt&&_.normalMapType===th,normalMapTangentSpace:Bt&&_.normalMapType===lo,packedNormalMap:Bt&&_.normalMapType===lo&&s2(_.normalMap.format),metalnessMap:Vt,roughnessMap:jt,anisotropy:O,anisotropyMap:K,clearcoat:ni,clearcoatMap:ee,clearcoatNormalMap:ge,clearcoatRoughnessMap:be,dispersion:At,iridescence:P,iridescenceMap:ne,iridescenceThicknessMap:re,sheen:v,sheenColorMap:Se,sheenRoughnessMap:Xe,specularMap:Re,specularColorMap:Me,specularIntensityMap:Ke,transmission:G,transmissionMap:nt,thicknessMap:ct,gradientMap:B,opaque:_.transparent===!1&&_.blending===Xs&&_.alphaToCoverage===!1,alphaMap:ve,alphaTest:se,alphaHash:we,combine:_.combine,mapUv:ot&&m(_.map.channel),aoMapUv:De&&m(_.aoMap.channel),lightMapUv:qe&&m(_.lightMap.channel),bumpMapUv:mt&&m(_.bumpMap.channel),normalMapUv:Bt&&m(_.normalMap.channel),displacementMapUv:Ot&&m(_.displacementMap.channel),emissiveMapUv:sn&&m(_.emissiveMap.channel),metalnessMapUv:Vt&&m(_.metalnessMap.channel),roughnessMapUv:jt&&m(_.roughnessMap.channel),anisotropyMapUv:K&&m(_.anisotropyMap.channel),clearcoatMapUv:ee&&m(_.clearcoatMap.channel),clearcoatNormalMapUv:ge&&m(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:be&&m(_.clearcoatRoughnessMap.channel),iridescenceMapUv:ne&&m(_.iridescenceMap.channel),iridescenceThicknessMapUv:re&&m(_.iridescenceThicknessMap.channel),sheenColorMapUv:Se&&m(_.sheenColorMap.channel),sheenRoughnessMapUv:Xe&&m(_.sheenRoughnessMap.channel),specularMapUv:Re&&m(_.specularMap.channel),specularColorMapUv:Me&&m(_.specularColorMap.channel),specularIntensityMapUv:Ke&&m(_.specularIntensityMap.channel),transmissionMapUv:nt&&m(_.transmissionMap.channel),thicknessMapUv:ct&&m(_.thicknessMap.channel),alphaMapUv:ve&&m(_.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(Bt||O),vertexNormals:!!k.attributes.normal,vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:L.isPoints===!0&&!!k.attributes.uv&&(ot||ve),fog:!!Z,useFog:_.fog===!0,fogExp2:!!Z&&Z.isFogExp2,flatShading:_.wireframe===!1&&(_.flatShading===!0||k.attributes.normal===void 0&&Bt===!1&&(_.isMeshLambertMaterial||_.isMeshPhongMaterial||_.isMeshStandardMaterial||_.isMeshPhysicalMaterial)),sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:je,skinning:L.isSkinnedMesh===!0,hasPositionAttribute:k.attributes.position!==void 0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:Ee,morphTextureStride:at,numDirLights:C.directional.length,numPointLights:C.point.length,numSpotLights:C.spot.length,numSpotLightMaps:C.spotLightMap.length,numRectAreaLights:C.rectArea.length,numHemiLights:C.hemi.length,numDirLightShadows:C.directionalShadowMap.length,numPointLightShadows:C.pointShadowMap.length,numSpotLightShadows:C.spotShadowMap.length,numSpotLightShadowsWithMaps:C.numSpotLightShadowsWithMaps,numLightProbes:C.numLightProbes,numLightProbeGrids:$.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:_.dithering,shadowMapEnabled:n.shadowMap.enabled&&T.length>0,shadowMapType:n.shadowMap.type,toneMapping:de,decodeVideoTexture:ot&&_.map.isVideoTexture===!0&&st.getTransfer(_.map.colorSpace)===St,decodeVideoTextureEmissive:sn&&_.emissiveMap.isVideoTexture===!0&&st.getTransfer(_.emissiveMap.colorSpace)===St,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Bn,flipSided:_.side===Qt,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Fe&&_.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Fe&&_.extensions.multiDraw===!0||me)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return We.vertexUv1s=l.has(1),We.vertexUv2s=l.has(2),We.vertexUv3s=l.has(3),l.clear(),We}function x(_){let C=[];if(_.shaderID?C.push(_.shaderID):(C.push(_.customVertexShaderID),C.push(_.customFragmentShaderID)),_.defines!==void 0)for(let T in _.defines)C.push(T),C.push(_.defines[T]);return _.isRawShaderMaterial===!1&&(g(C,_),w(C,_),C.push(n.outputColorSpace)),C.push(_.customProgramCacheKey),C.join()}function g(_,C){_.push(C.precision),_.push(C.outputColorSpace),_.push(C.envMapMode),_.push(C.envMapCubeUVHeight),_.push(C.mapUv),_.push(C.alphaMapUv),_.push(C.lightMapUv),_.push(C.aoMapUv),_.push(C.bumpMapUv),_.push(C.normalMapUv),_.push(C.displacementMapUv),_.push(C.emissiveMapUv),_.push(C.metalnessMapUv),_.push(C.roughnessMapUv),_.push(C.anisotropyMapUv),_.push(C.clearcoatMapUv),_.push(C.clearcoatNormalMapUv),_.push(C.clearcoatRoughnessMapUv),_.push(C.iridescenceMapUv),_.push(C.iridescenceThicknessMapUv),_.push(C.sheenColorMapUv),_.push(C.sheenRoughnessMapUv),_.push(C.specularMapUv),_.push(C.specularColorMapUv),_.push(C.specularIntensityMapUv),_.push(C.transmissionMapUv),_.push(C.thicknessMapUv),_.push(C.combine),_.push(C.fogExp2),_.push(C.sizeAttenuation),_.push(C.morphTargetsCount),_.push(C.morphAttributeCount),_.push(C.numDirLights),_.push(C.numPointLights),_.push(C.numSpotLights),_.push(C.numSpotLightMaps),_.push(C.numHemiLights),_.push(C.numRectAreaLights),_.push(C.numDirLightShadows),_.push(C.numPointLightShadows),_.push(C.numSpotLightShadows),_.push(C.numSpotLightShadowsWithMaps),_.push(C.numLightProbes),_.push(C.shadowMapType),_.push(C.toneMapping),_.push(C.numClippingPlanes),_.push(C.numClipIntersection),_.push(C.depthPacking)}function w(_,C){o.disableAll(),C.instancing&&o.enable(0),C.instancingColor&&o.enable(1),C.instancingMorph&&o.enable(2),C.matcap&&o.enable(3),C.envMap&&o.enable(4),C.normalMapObjectSpace&&o.enable(5),C.normalMapTangentSpace&&o.enable(6),C.clearcoat&&o.enable(7),C.iridescence&&o.enable(8),C.alphaTest&&o.enable(9),C.vertexColors&&o.enable(10),C.vertexAlphas&&o.enable(11),C.vertexUv1s&&o.enable(12),C.vertexUv2s&&o.enable(13),C.vertexUv3s&&o.enable(14),C.vertexTangents&&o.enable(15),C.anisotropy&&o.enable(16),C.alphaHash&&o.enable(17),C.batching&&o.enable(18),C.dispersion&&o.enable(19),C.batchingColor&&o.enable(20),C.gradientMap&&o.enable(21),C.packedNormalMap&&o.enable(22),C.vertexNormals&&o.enable(23),_.push(o.mask),o.disableAll(),C.fog&&o.enable(0),C.useFog&&o.enable(1),C.flatShading&&o.enable(2),C.logarithmicDepthBuffer&&o.enable(3),C.reversedDepthBuffer&&o.enable(4),C.skinning&&o.enable(5),C.morphTargets&&o.enable(6),C.morphNormals&&o.enable(7),C.morphColors&&o.enable(8),C.premultipliedAlpha&&o.enable(9),C.shadowMapEnabled&&o.enable(10),C.doubleSided&&o.enable(11),C.flipSided&&o.enable(12),C.useDepthPacking&&o.enable(13),C.dithering&&o.enable(14),C.transmission&&o.enable(15),C.sheen&&o.enable(16),C.opaque&&o.enable(17),C.pointsUvs&&o.enable(18),C.decodeVideoTexture&&o.enable(19),C.decodeVideoTextureEmissive&&o.enable(20),C.alphaToCoverage&&o.enable(21),C.numLightProbeGrids>0&&o.enable(22),C.hasPositionAttribute&&o.enable(23),_.push(o.mask)}function E(_){let C=f[_.type],T;if(C){let I=bs[C];T=i_.clone(I.uniforms)}else T=_.uniforms;return T}function b(_,C){let T=u.get(C);return T!==void 0?++T.usedTimes:(T=new n2(n,C,_,s),c.push(T),u.set(C,T)),T}function A(_){if(--_.usedTimes===0){let C=c.indexOf(_);c[C]=c[c.length-1],c.pop(),u.delete(_.cacheKey),_.destroy()}}function S(_){a.remove(_)}function R(){a.dispose()}return{getParameters:y,getProgramCacheKey:x,getUniforms:E,acquireProgram:b,releaseProgram:A,releaseShaderCache:S,programs:c,dispose:R}}function o2(){let n=new WeakMap;function e(o){return n.has(o)}function t(o){let a=n.get(o);return a===void 0&&(a={},n.set(o,a)),a}function i(o){n.delete(o)}function s(o,a,l){n.get(o)[a]=l}function r(){n=new WeakMap}return{has:e,get:t,remove:i,update:s,dispose:r}}function a2(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.material.id!==e.material.id?n.material.id-e.material.id:n.materialVariant!==e.materialVariant?n.materialVariant-e.materialVariant:n.z!==e.z?n.z-e.z:n.id-e.id}function S_(n,e){return n.groupOrder!==e.groupOrder?n.groupOrder-e.groupOrder:n.renderOrder!==e.renderOrder?n.renderOrder-e.renderOrder:n.z!==e.z?e.z-n.z:n.id-e.id}function M_(){let n=[],e=0,t=[],i=[],s=[];function r(){e=0,t.length=0,i.length=0,s.length=0}function o(h){let f=0;return h.isInstancedMesh&&(f+=2),h.isSkinnedMesh&&(f+=1),f}function a(h,f,m,y,x,g){let w=n[e];return w===void 0?(w={id:h.id,object:h,geometry:f,material:m,materialVariant:o(h),groupOrder:y,renderOrder:h.renderOrder,z:x,group:g},n[e]=w):(w.id=h.id,w.object=h,w.geometry=f,w.material=m,w.materialVariant=o(h),w.groupOrder=y,w.renderOrder=h.renderOrder,w.z=x,w.group=g),e++,w}function l(h,f,m,y,x,g){let w=a(h,f,m,y,x,g);m.transmission>0?i.push(w):m.transparent===!0?s.push(w):t.push(w)}function c(h,f,m,y,x,g){let w=a(h,f,m,y,x,g);m.transmission>0?i.unshift(w):m.transparent===!0?s.unshift(w):t.unshift(w)}function u(h,f,m){t.length>1&&t.sort(h||a2),i.length>1&&i.sort(f||S_),s.length>1&&s.sort(f||S_),m&&(t.reverse(),i.reverse(),s.reverse())}function d(){for(let h=e,f=n.length;h<f;h++){let m=n[h];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:i,transparent:s,init:r,push:l,unshift:c,finish:d,sort:u}}function l2(){let n=new WeakMap;function e(i,s){let r=n.get(i),o;return r===void 0?(o=new M_,n.set(i,[o])):s>=r.length?(o=new M_,r.push(o)):o=r[s],o}function t(){n=new WeakMap}return{get:e,dispose:t}}function c2(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new D,color:new rt};break;case"SpotLight":t={position:new D,direction:new D,color:new rt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new rt,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new rt,groundColor:new rt};break;case"RectAreaLight":t={color:new rt,position:new D,halfWidth:new D,halfHeight:new D};break}return n[e.id]=t,t}}}function u2(){let n={};return{get:function(e){if(n[e.id]!==void 0)return n[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Je,shadowCameraNear:1,shadowCameraFar:1e3};break}return n[e.id]=t,t}}}function d2(n,e){return(e.castShadow?2:0)-(n.castShadow?2:0)+(e.map?1:0)-(n.map?1:0)}function f2(n){let e=new c2,t=u2(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)i.probe.push(new D);let s=new D,r=new Qe,o=new Qe;function a(c){let u=0,d=0,h=0;for(let C=0;C<9;C++)i.probe[C].set(0,0,0);let f=0,m=0,y=0,x=0,g=0,w=0,E=0,b=0,A=0,S=0,R=0;c.sort(d2);for(let C=0,T=c.length;C<T;C++){let I=c[C],L=I.color,$=I.intensity,Z=I.distance,k=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===Nn?k=I.shadow.map.texture:k=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)u+=L.r*$,d+=L.g*$,h+=L.b*$;else if(I.isLightProbe){for(let Y=0;Y<9;Y++)i.probe[Y].addScaledVector(I.sh.coefficients[Y],$);R++}else if(I.isDirectionalLight){let Y=e.get(I);if(Y.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let j=I.shadow,te=t.get(I);te.shadowIntensity=j.intensity,te.shadowBias=j.bias,te.shadowNormalBias=j.normalBias,te.shadowRadius=j.radius,te.shadowMapSize=j.mapSize,i.directionalShadow[f]=te,i.directionalShadowMap[f]=k,i.directionalShadowMatrix[f]=I.shadow.matrix,w++}i.directional[f]=Y,f++}else if(I.isSpotLight){let Y=e.get(I);Y.position.setFromMatrixPosition(I.matrixWorld),Y.color.copy(L).multiplyScalar($),Y.distance=Z,Y.coneCos=Math.cos(I.angle),Y.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),Y.decay=I.decay,i.spot[y]=Y;let j=I.shadow;if(I.map&&(i.spotLightMap[A]=I.map,A++,j.updateMatrices(I),I.castShadow&&S++),i.spotLightMatrix[y]=j.matrix,I.castShadow){let te=t.get(I);te.shadowIntensity=j.intensity,te.shadowBias=j.bias,te.shadowNormalBias=j.normalBias,te.shadowRadius=j.radius,te.shadowMapSize=j.mapSize,i.spotShadow[y]=te,i.spotShadowMap[y]=k,b++}y++}else if(I.isRectAreaLight){let Y=e.get(I);Y.color.copy(L).multiplyScalar($),Y.halfWidth.set(I.width*.5,0,0),Y.halfHeight.set(0,I.height*.5,0),i.rectArea[x]=Y,x++}else if(I.isPointLight){let Y=e.get(I);if(Y.color.copy(I.color).multiplyScalar(I.intensity),Y.distance=I.distance,Y.decay=I.decay,I.castShadow){let j=I.shadow,te=t.get(I);te.shadowIntensity=j.intensity,te.shadowBias=j.bias,te.shadowNormalBias=j.normalBias,te.shadowRadius=j.radius,te.shadowMapSize=j.mapSize,te.shadowCameraNear=j.camera.near,te.shadowCameraFar=j.camera.far,i.pointShadow[m]=te,i.pointShadowMap[m]=k,i.pointShadowMatrix[m]=I.shadow.matrix,E++}i.point[m]=Y,m++}else if(I.isHemisphereLight){let Y=e.get(I);Y.skyColor.copy(I.color).multiplyScalar($),Y.groundColor.copy(I.groundColor).multiplyScalar($),i.hemi[g]=Y,g++}}x>0&&(n.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Ce.LTC_FLOAT_1,i.rectAreaLTC2=Ce.LTC_FLOAT_2):(i.rectAreaLTC1=Ce.LTC_HALF_1,i.rectAreaLTC2=Ce.LTC_HALF_2)),i.ambient[0]=u,i.ambient[1]=d,i.ambient[2]=h;let _=i.hash;(_.directionalLength!==f||_.pointLength!==m||_.spotLength!==y||_.rectAreaLength!==x||_.hemiLength!==g||_.numDirectionalShadows!==w||_.numPointShadows!==E||_.numSpotShadows!==b||_.numSpotMaps!==A||_.numLightProbes!==R)&&(i.directional.length=f,i.spot.length=y,i.rectArea.length=x,i.point.length=m,i.hemi.length=g,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.pointShadow.length=E,i.pointShadowMap.length=E,i.spotShadow.length=b,i.spotShadowMap.length=b,i.directionalShadowMatrix.length=w,i.pointShadowMatrix.length=E,i.spotLightMatrix.length=b+A-S,i.spotLightMap.length=A,i.numSpotLightShadowsWithMaps=S,i.numLightProbes=R,_.directionalLength=f,_.pointLength=m,_.spotLength=y,_.rectAreaLength=x,_.hemiLength=g,_.numDirectionalShadows=w,_.numPointShadows=E,_.numSpotShadows=b,_.numSpotMaps=A,_.numLightProbes=R,i.version=h2++)}function l(c,u){let d=0,h=0,f=0,m=0,y=0,x=u.matrixWorldInverse;for(let g=0,w=c.length;g<w;g++){let E=c[g];if(E.isDirectionalLight){let b=i.directional[d];b.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(x),d++}else if(E.isSpotLight){let b=i.spot[f];b.position.setFromMatrixPosition(E.matrixWorld),b.position.applyMatrix4(x),b.direction.setFromMatrixPosition(E.matrixWorld),s.setFromMatrixPosition(E.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(x),f++}else if(E.isRectAreaLight){let b=i.rectArea[m];b.position.setFromMatrixPosition(E.matrixWorld),b.position.applyMatrix4(x),o.identity(),r.copy(E.matrixWorld),r.premultiply(x),o.extractRotation(r),b.halfWidth.set(E.width*.5,0,0),b.halfHeight.set(0,E.height*.5,0),b.halfWidth.applyMatrix4(o),b.halfHeight.applyMatrix4(o),m++}else if(E.isPointLight){let b=i.point[h];b.position.setFromMatrixPosition(E.matrixWorld),b.position.applyMatrix4(x),h++}else if(E.isHemisphereLight){let b=i.hemi[y];b.direction.setFromMatrixPosition(E.matrixWorld),b.direction.transformDirection(x),y++}}}return{setup:a,setupView:l,state:i}}function w_(n){let e=new f2(n),t=[],i=[],s=[];function r(h){d.camera=h,t.length=0,i.length=0,s.length=0}function o(h){t.push(h)}function a(h){i.push(h)}function l(h){s.push(h)}function c(){e.setup(t)}function u(h){e.setupView(t,h)}let d={lightsArray:t,shadowsArray:i,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:d,setupLights:c,setupLightsView:u,pushLight:o,pushShadow:a,pushLightProbeGrid:l}}function p2(n){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new w_(n),e.set(s,[a])):r>=o.length?(a=new w_(n),o.push(a)):a=o[r],a}function i(){e=new WeakMap}return{get:t,dispose:i}}function _2(n,e,t){let i=new aa,s=new Je,r=new Je,o=new He,a=new wu,l=new Au,c={},u=t.maxTextureSize,d={[Pi]:Qt,[Qt]:Pi,[Bn]:Bn},h=new Yn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Je},radius:{value:4}},vertexShader:m2,fragmentShader:g2}),f=h.clone();f.defines.HORIZONTAL_PASS=1;let m=new ri;m.setAttribute("position",new mn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new ln(m,h),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=io;let g=this.type;this.render=function(S,R,_){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||S.length===0)return;this.type===Ou&&(xe("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=io);let C=n.getRenderTarget(),T=n.getActiveCubeFace(),I=n.getActiveMipmapLevel(),L=n.state;L.setBlending(ai),L.buffers.depth.getReversed()===!0?L.buffers.color.setClear(0,0,0,0):L.buffers.color.setClear(1,1,1,1),L.buffers.depth.setTest(!0),L.setScissorTest(!1);let $=g!==this.type;$&&R.traverse(function(Z){Z.material&&(Array.isArray(Z.material)?Z.material.forEach(k=>k.needsUpdate=!0):Z.material.needsUpdate=!0)});for(let Z=0,k=S.length;Z<k;Z++){let Y=S[Z],j=Y.shadow;if(j===void 0){xe("WebGLShadowMap:",Y,"has no shadow.");continue}if(j.autoUpdate===!1&&j.needsUpdate===!1)continue;s.copy(j.mapSize);let te=j.getFrameExtents();s.multiply(te),r.copy(j.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/te.x),s.x=r.x*te.x,j.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/te.y),s.y=r.y*te.y,j.mapSize.y=r.y));let ue=n.state.buffers.depth.getReversed();if(j.camera._reversedDepth=ue,j.map===null||$===!0){if(j.map!==null&&(j.map.depthTexture!==null&&(j.map.depthTexture.dispose(),j.map.depthTexture=null),j.map.dispose()),this.type===Qi){if(Y.isPointLight){xe("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}j.map=new qn(s.x,s.y,{format:Nn,type:Wt,minFilter:bt,magFilter:bt,generateMipmaps:!1}),j.map.texture.name=Y.name+".shadowMap",j.map.depthTexture=new Xn(s.x,s.y,ui),j.map.depthTexture.name=Y.name+".shadowMapDepth",j.map.depthTexture.format=Ki,j.map.depthTexture.compareFunction=null,j.map.depthTexture.minFilter=Ht,j.map.depthTexture.magFilter=Ht}else Y.isPointLight?(j.map=new fh(s.x),j.map.depthTexture=new ca(s.x,bi)):(j.map=new qn(s.x,s.y),j.map.depthTexture=new Xn(s.x,s.y,bi)),j.map.depthTexture.name=Y.name+".shadowMap",j.map.depthTexture.format=Ki,this.type===io?(j.map.depthTexture.compareFunction=ue?ys:Zs,j.map.depthTexture.minFilter=bt,j.map.depthTexture.magFilter=bt):(j.map.depthTexture.compareFunction=null,j.map.depthTexture.minFilter=Ht,j.map.depthTexture.magFilter=Ht);j.camera.updateProjectionMatrix()}let pe=j.map.isWebGLCubeRenderTarget?6:1;for(let ye=0;ye<pe;ye++){if(j.map.isWebGLCubeRenderTarget)n.setRenderTarget(j.map,ye),n.clear();else{ye===0&&(n.setRenderTarget(j.map),n.clear());let Ee=j.getViewport(ye);o.set(r.x*Ee.x,r.y*Ee.y,r.x*Ee.z,r.y*Ee.w),L.viewport(o)}if(Y.isPointLight){let Ee=j.camera,at=j.matrix,dt=Y.distance||Ee.far;dt!==Ee.far&&(Ee.far=dt,Ee.updateProjectionMatrix()),hc.setFromMatrixPosition(Y.matrixWorld),Ee.position.copy(hc),jp.copy(Ee.position),jp.add(x2[ye]),Ee.up.copy(y2[ye]),Ee.lookAt(jp),Ee.updateMatrixWorld(),at.makeTranslation(-hc.x,-hc.y,-hc.z),A_.multiplyMatrices(Ee.projectionMatrix,Ee.matrixWorldInverse),j._frustum.setFromProjectionMatrix(A_,Ee.coordinateSystem,Ee.reversedDepth)}else j.updateMatrices(Y);i=j.getFrustum(),b(R,_,j.camera,Y,this.type)}j.isPointLightShadow!==!0&&this.type===Qi&&w(j,_),j.needsUpdate=!1}g=this.type,x.needsUpdate=!1,n.setRenderTarget(C,T,I)};function w(S,R){let _=e.update(y);h.defines.VSM_SAMPLES!==S.blurSamples&&(h.defines.VSM_SAMPLES=S.blurSamples,f.defines.VSM_SAMPLES=S.blurSamples,h.needsUpdate=!0,f.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new qn(s.x,s.y,{format:Nn,type:Wt})),h.uniforms.shadow_pass.value=S.map.depthTexture,h.uniforms.resolution.value=S.mapSize,h.uniforms.radius.value=S.radius,n.setRenderTarget(S.mapPass),n.clear(),n.renderBufferDirect(R,null,_,h,y,null),f.uniforms.shadow_pass.value=S.mapPass.texture,f.uniforms.resolution.value=S.mapSize,f.uniforms.radius.value=S.radius,n.setRenderTarget(S.map),n.clear(),n.renderBufferDirect(R,null,_,f,y,null)}function E(S,R,_,C){let T=null,I=_.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(I!==void 0)T=I;else if(T=_.isPointLight===!0?l:a,n.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0||R.alphaToCoverage===!0){let L=T.uuid,$=R.uuid,Z=c[L];Z===void 0&&(Z={},c[L]=Z);let k=Z[$];k===void 0&&(k=T.clone(),Z[$]=k,R.addEventListener("dispose",A)),T=k}if(T.visible=R.visible,T.wireframe=R.wireframe,C===Qi?T.side=R.shadowSide!==null?R.shadowSide:R.side:T.side=R.shadowSide!==null?R.shadowSide:d[R.side],T.alphaMap=R.alphaMap,T.alphaTest=R.alphaToCoverage===!0?.5:R.alphaTest,T.map=R.map,T.clipShadows=R.clipShadows,T.clippingPlanes=R.clippingPlanes,T.clipIntersection=R.clipIntersection,T.displacementMap=R.displacementMap,T.displacementScale=R.displacementScale,T.displacementBias=R.displacementBias,T.wireframeLinewidth=R.wireframeLinewidth,T.linewidth=R.linewidth,_.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let L=n.properties.get(T);L.light=_}return T}function b(S,R,_,C,T){if(S.visible===!1)return;if(S.layers.test(R.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&T===Qi)&&(!S.frustumCulled||i.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,S.matrixWorld);let $=e.update(S),Z=S.material;if(Array.isArray(Z)){let k=$.groups;for(let Y=0,j=k.length;Y<j;Y++){let te=k[Y],ue=Z[te.materialIndex];if(ue&&ue.visible){let pe=E(S,ue,C,T);S.onBeforeShadow(n,S,R,_,$,pe,te),n.renderBufferDirect(_,null,$,pe,S,te),S.onAfterShadow(n,S,R,_,$,pe,te)}}}else if(Z.visible){let k=E(S,Z,C,T);S.onBeforeShadow(n,S,R,_,$,k,null),n.renderBufferDirect(_,null,$,k,S,null),S.onAfterShadow(n,S,R,_,$,k,null)}}let L=S.children;for(let $=0,Z=L.length;$<Z;$++)b(L[$],R,_,C,T)}function A(S){S.target.removeEventListener("dispose",A);for(let _ in c){let C=c[_],T=S.target.uuid;T in C&&(C[T].dispose(),delete C[T])}}}function v2(n,e){function t(){let B=!1,ve=new He,se=null,we=new He(0,0,0,0);return{setMask:function(Fe){se!==Fe&&!B&&(n.colorMask(Fe,Fe,Fe,Fe),se=Fe)},setLocked:function(Fe){B=Fe},setClear:function(Fe,de,We,ke,Kt){Kt===!0&&(Fe*=ke,de*=ke,We*=ke),ve.set(Fe,de,We,ke),we.equals(ve)===!1&&(n.clearColor(Fe,de,We,ke),we.copy(ve))},reset:function(){B=!1,se=null,we.set(-1,0,0,0)}}}function i(){let B=!1,ve=!1,se=null,we=null,Fe=null;return{setReversed:function(de){if(ve!==de){let We=e.get("EXT_clip_control");de?We.clipControlEXT(We.LOWER_LEFT_EXT,We.ZERO_TO_ONE_EXT):We.clipControlEXT(We.LOWER_LEFT_EXT,We.NEGATIVE_ONE_TO_ONE_EXT),ve=de;let ke=Fe;Fe=null,this.setClear(ke)}},getReversed:function(){return ve},setTest:function(de){de?W(n.DEPTH_TEST):je(n.DEPTH_TEST)},setMask:function(de){se!==de&&!B&&(n.depthMask(de),se=de)},setFunc:function(de){if(ve&&(de=Dp[de]),we!==de){switch(de){case il:n.depthFunc(n.NEVER);break;case sl:n.depthFunc(n.ALWAYS);break;case rl:n.depthFunc(n.LESS);break;case yr:n.depthFunc(n.LEQUAL);break;case ol:n.depthFunc(n.EQUAL);break;case al:n.depthFunc(n.GEQUAL);break;case ll:n.depthFunc(n.GREATER);break;case cl:n.depthFunc(n.NOTEQUAL);break;default:n.depthFunc(n.LEQUAL)}we=de}},setLocked:function(de){B=de},setClear:function(de){Fe!==de&&(Fe=de,ve&&(de=1-de),n.clearDepth(de))},reset:function(){B=!1,se=null,we=null,Fe=null,ve=!1}}}function s(){let B=!1,ve=null,se=null,we=null,Fe=null,de=null,We=null,ke=null,Kt=null;return{setTest:function(kt){B||(kt?W(n.STENCIL_TEST):je(n.STENCIL_TEST))},setMask:function(kt){ve!==kt&&!B&&(n.stencilMask(kt),ve=kt)},setFunc:function(kt,us,hs){(se!==kt||we!==us||Fe!==hs)&&(n.stencilFunc(kt,us,hs),se=kt,we=us,Fe=hs)},setOp:function(kt,us,hs){(de!==kt||We!==us||ke!==hs)&&(n.stencilOp(kt,us,hs),de=kt,We=us,ke=hs)},setLocked:function(kt){B=kt},setClear:function(kt){Kt!==kt&&(n.clearStencil(kt),Kt=kt)},reset:function(){B=!1,ve=null,se=null,we=null,Fe=null,de=null,We=null,ke=null,Kt=null}}}let r=new t,o=new i,a=new s,l=new WeakMap,c=new WeakMap,u={},d={},h={},f=new WeakMap,m=[],y=null,x=!1,g=null,w=null,E=null,b=null,A=null,S=null,R=null,_=new rt(0,0,0),C=0,T=!1,I=null,L=null,$=null,Z=null,k=null,Y=n.getParameter(n.MAX_COMBINED_TEXTURE_IMAGE_UNITS),j=!1,te=0,ue=n.getParameter(n.VERSION);ue.indexOf("WebGL")!==-1?(te=parseFloat(/^WebGL (\d)/.exec(ue)[1]),j=te>=1):ue.indexOf("OpenGL ES")!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(ue)[1]),j=te>=2);let pe=null,ye={},Ee=n.getParameter(n.SCISSOR_BOX),at=n.getParameter(n.VIEWPORT),dt=new He().fromArray(Ee),ft=new He().fromArray(at);function ie(B,ve,se,we){let Fe=new Uint8Array(4),de=n.createTexture();n.bindTexture(B,de),n.texParameteri(B,n.TEXTURE_MIN_FILTER,n.NEAREST),n.texParameteri(B,n.TEXTURE_MAG_FILTER,n.NEAREST);for(let We=0;We<se;We++)B===n.TEXTURE_3D||B===n.TEXTURE_2D_ARRAY?n.texImage3D(ve,0,n.RGBA,1,1,we,0,n.RGBA,n.UNSIGNED_BYTE,Fe):n.texImage2D(ve+We,0,n.RGBA,1,1,0,n.RGBA,n.UNSIGNED_BYTE,Fe);return de}let he={};he[n.TEXTURE_2D]=ie(n.TEXTURE_2D,n.TEXTURE_2D,1),he[n.TEXTURE_CUBE_MAP]=ie(n.TEXTURE_CUBE_MAP,n.TEXTURE_CUBE_MAP_POSITIVE_X,6),he[n.TEXTURE_2D_ARRAY]=ie(n.TEXTURE_2D_ARRAY,n.TEXTURE_2D_ARRAY,1,1),he[n.TEXTURE_3D]=ie(n.TEXTURE_3D,n.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),W(n.DEPTH_TEST),o.setFunc(yr),mt(!1),Bt(Bu),W(n.CULL_FACE),De(ai);function W(B){u[B]!==!0&&(n.enable(B),u[B]=!0)}function je(B){u[B]!==!1&&(n.disable(B),u[B]=!1)}function le(B,ve){return h[B]!==ve?(n.bindFramebuffer(B,ve),h[B]=ve,B===n.DRAW_FRAMEBUFFER&&(h[n.FRAMEBUFFER]=ve),B===n.FRAMEBUFFER&&(h[n.DRAW_FRAMEBUFFER]=ve),!0):!1}function me(B,ve){let se=m,we=!1;if(B){se=f.get(ve),se===void 0&&(se=[],f.set(ve,se));let Fe=B.textures;if(se.length!==Fe.length||se[0]!==n.COLOR_ATTACHMENT0){for(let de=0,We=Fe.length;de<We;de++)se[de]=n.COLOR_ATTACHMENT0+de;se.length=Fe.length,we=!0}}else se[0]!==n.BACK&&(se[0]=n.BACK,we=!0);we&&n.drawBuffers(se)}function ot(B){return y!==B?(n.useProgram(B),y=B,!0):!1}let tt={[ps]:n.FUNC_ADD,[fp]:n.FUNC_SUBTRACT,[pp]:n.FUNC_REVERSE_SUBTRACT};tt[mp]=n.MIN,tt[gp]=n.MAX;let lt={[xp]:n.ZERO,[yp]:n.ONE,[_p]:n.SRC_COLOR,[Jo]:n.SRC_ALPHA,[wp]:n.SRC_ALPHA_SATURATE,[Sp]:n.DST_COLOR,[bp]:n.DST_ALPHA,[vp]:n.ONE_MINUS_SRC_COLOR,[Qo]:n.ONE_MINUS_SRC_ALPHA,[Mp]:n.ONE_MINUS_DST_COLOR,[Tp]:n.ONE_MINUS_DST_ALPHA,[Yy]:n.CONSTANT_COLOR,[jy]:n.ONE_MINUS_CONSTANT_COLOR,[Zy]:n.CONSTANT_ALPHA,[Ky]:n.ONE_MINUS_CONSTANT_ALPHA};function De(B,ve,se,we,Fe,de,We,ke,Kt,kt){if(B===ai){x===!0&&(je(n.BLEND),x=!1);return}if(x===!1&&(W(n.BLEND),x=!0),B!==hp){if(B!==g||kt!==T){if((w!==ps||A!==ps)&&(n.blendEquation(n.FUNC_ADD),w=ps,A=ps),kt)switch(B){case Xs:n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Vu:n.blendFunc(n.ONE,n.ONE);break;case ku:n.blendFuncSeparate(n.ZERO,n.ONE_MINUS_SRC_COLOR,n.ZERO,n.ONE);break;case zu:n.blendFuncSeparate(n.DST_COLOR,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE);break;default:Te("WebGLState: Invalid blending: ",B);break}else switch(B){case Xs:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE_MINUS_SRC_ALPHA,n.ONE,n.ONE_MINUS_SRC_ALPHA);break;case Vu:n.blendFuncSeparate(n.SRC_ALPHA,n.ONE,n.ONE,n.ONE);break;case ku:Te("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case zu:Te("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Te("WebGLState: Invalid blending: ",B);break}E=null,b=null,S=null,R=null,_.set(0,0,0),C=0,g=B,T=kt}return}Fe=Fe||ve,de=de||se,We=We||we,(ve!==w||Fe!==A)&&(n.blendEquationSeparate(tt[ve],tt[Fe]),w=ve,A=Fe),(se!==E||we!==b||de!==S||We!==R)&&(n.blendFuncSeparate(lt[se],lt[we],lt[de],lt[We]),E=se,b=we,S=de,R=We),(ke.equals(_)===!1||Kt!==C)&&(n.blendColor(ke.r,ke.g,ke.b,Kt),_.copy(ke),C=Kt),g=B,T=!1}function qe(B,ve){B.side===Bn?je(n.CULL_FACE):W(n.CULL_FACE);let se=B.side===Qt;ve&&(se=!se),mt(se),B.blending===Xs&&B.transparent===!1?De(ai):De(B.blending,B.blendEquation,B.blendSrc,B.blendDst,B.blendEquationAlpha,B.blendSrcAlpha,B.blendDstAlpha,B.blendColor,B.blendAlpha,B.premultipliedAlpha),o.setFunc(B.depthFunc),o.setTest(B.depthTest),o.setMask(B.depthWrite),r.setMask(B.colorWrite);let we=B.stencilWrite;a.setTest(we),we&&(a.setMask(B.stencilWriteMask),a.setFunc(B.stencilFunc,B.stencilRef,B.stencilFuncMask),a.setOp(B.stencilFail,B.stencilZFail,B.stencilZPass)),sn(B.polygonOffset,B.polygonOffsetFactor,B.polygonOffsetUnits),B.alphaToCoverage===!0?W(n.SAMPLE_ALPHA_TO_COVERAGE):je(n.SAMPLE_ALPHA_TO_COVERAGE)}function mt(B){I!==B&&(B?n.frontFace(n.CW):n.frontFace(n.CCW),I=B)}function Bt(B){B!==lp?(W(n.CULL_FACE),B!==L&&(B===Bu?n.cullFace(n.BACK):B===cp?n.cullFace(n.FRONT):n.cullFace(n.FRONT_AND_BACK))):je(n.CULL_FACE),L=B}function Ot(B){B!==$&&(j&&n.lineWidth(B),$=B)}function sn(B,ve,se){B?(W(n.POLYGON_OFFSET_FILL),(Z!==ve||k!==se)&&(Z=ve,k=se,o.getReversed()&&(ve=-ve),n.polygonOffset(ve,se))):je(n.POLYGON_OFFSET_FILL)}function Vt(B){B?W(n.SCISSOR_TEST):je(n.SCISSOR_TEST)}function jt(B){B===void 0&&(B=n.TEXTURE0+Y-1),pe!==B&&(n.activeTexture(B),pe=B)}function O(B,ve,se){se===void 0&&(pe===null?se=n.TEXTURE0+Y-1:se=pe);let we=ye[se];we===void 0&&(we={type:void 0,texture:void 0},ye[se]=we),(we.type!==B||we.texture!==ve)&&(pe!==se&&(n.activeTexture(se),pe=se),n.bindTexture(B,ve||he[B]),we.type=B,we.texture=ve)}function ni(){let B=ye[pe];B!==void 0&&B.type!==void 0&&(n.bindTexture(B.type,null),B.type=void 0,B.texture=void 0)}function At(){try{n.compressedTexImage2D(...arguments)}catch(B){Te("WebGLState:",B)}}function P(){try{n.compressedTexImage3D(...arguments)}catch(B){Te("WebGLState:",B)}}function v(){try{n.texSubImage2D(...arguments)}catch(B){Te("WebGLState:",B)}}function G(){try{n.texSubImage3D(...arguments)}catch(B){Te("WebGLState:",B)}}function K(){try{n.compressedTexSubImage2D(...arguments)}catch(B){Te("WebGLState:",B)}}function ee(){try{n.compressedTexSubImage3D(...arguments)}catch(B){Te("WebGLState:",B)}}function ge(){try{n.texStorage2D(...arguments)}catch(B){Te("WebGLState:",B)}}function be(){try{n.texStorage3D(...arguments)}catch(B){Te("WebGLState:",B)}}function ne(){try{n.texImage2D(...arguments)}catch(B){Te("WebGLState:",B)}}function re(){try{n.texImage3D(...arguments)}catch(B){Te("WebGLState:",B)}}function Se(B){return d[B]!==void 0?d[B]:n.getParameter(B)}function Xe(B,ve){d[B]!==ve&&(n.pixelStorei(B,ve),d[B]=ve)}function Re(B){dt.equals(B)===!1&&(n.scissor(B.x,B.y,B.z,B.w),dt.copy(B))}function Me(B){ft.equals(B)===!1&&(n.viewport(B.x,B.y,B.z,B.w),ft.copy(B))}function Ke(B,ve){let se=c.get(ve);se===void 0&&(se=new WeakMap,c.set(ve,se));let we=se.get(B);we===void 0&&(we=n.getUniformBlockIndex(ve,B.name),se.set(B,we))}function nt(B,ve){let we=c.get(ve).get(B);l.get(ve)!==we&&(n.uniformBlockBinding(ve,we,B.__bindingPointIndex),l.set(ve,we))}function ct(){n.disable(n.BLEND),n.disable(n.CULL_FACE),n.disable(n.DEPTH_TEST),n.disable(n.POLYGON_OFFSET_FILL),n.disable(n.SCISSOR_TEST),n.disable(n.STENCIL_TEST),n.disable(n.SAMPLE_ALPHA_TO_COVERAGE),n.blendEquation(n.FUNC_ADD),n.blendFunc(n.ONE,n.ZERO),n.blendFuncSeparate(n.ONE,n.ZERO,n.ONE,n.ZERO),n.blendColor(0,0,0,0),n.colorMask(!0,!0,!0,!0),n.clearColor(0,0,0,0),n.depthMask(!0),n.depthFunc(n.LESS),o.setReversed(!1),n.clearDepth(1),n.stencilMask(4294967295),n.stencilFunc(n.ALWAYS,0,4294967295),n.stencilOp(n.KEEP,n.KEEP,n.KEEP),n.clearStencil(0),n.cullFace(n.BACK),n.frontFace(n.CCW),n.polygonOffset(0,0),n.activeTexture(n.TEXTURE0),n.bindFramebuffer(n.FRAMEBUFFER,null),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),n.useProgram(null),n.lineWidth(1),n.scissor(0,0,n.canvas.width,n.canvas.height),n.viewport(0,0,n.canvas.width,n.canvas.height),n.pixelStorei(n.PACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_ALIGNMENT,4),n.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,!1),n.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),n.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,n.BROWSER_DEFAULT_WEBGL),n.pixelStorei(n.PACK_ROW_LENGTH,0),n.pixelStorei(n.PACK_SKIP_PIXELS,0),n.pixelStorei(n.PACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_ROW_LENGTH,0),n.pixelStorei(n.UNPACK_IMAGE_HEIGHT,0),n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0),n.pixelStorei(n.UNPACK_SKIP_IMAGES,0),u={},d={},pe=null,ye={},h={},f=new WeakMap,m=[],y=null,x=!1,g=null,w=null,E=null,b=null,A=null,S=null,R=null,_=new rt(0,0,0),C=0,T=!1,I=null,L=null,$=null,Z=null,k=null,dt.set(0,0,n.canvas.width,n.canvas.height),ft.set(0,0,n.canvas.width,n.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:W,disable:je,bindFramebuffer:le,drawBuffers:me,useProgram:ot,setBlending:De,setMaterial:qe,setFlipSided:mt,setCullFace:Bt,setLineWidth:Ot,setPolygonOffset:sn,setScissorTest:Vt,activeTexture:jt,bindTexture:O,unbindTexture:ni,compressedTexImage2D:At,compressedTexImage3D:P,texImage2D:ne,texImage3D:re,pixelStorei:Xe,getParameter:Se,updateUBOMapping:Ke,uniformBlockBinding:nt,texStorage2D:ge,texStorage3D:be,texSubImage2D:v,texSubImage3D:G,compressedTexSubImage2D:K,compressedTexSubImage3D:ee,scissor:Re,viewport:Me,reset:ct}}function b2(n,e,t,i,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Je,u=new WeakMap,d=new Set,h,f=new WeakMap,m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(P,v){return m?new OffscreenCanvas(P,v):hl("canvas")}function x(P,v,G){let K=1,ee=At(P);if((ee.width>G||ee.height>G)&&(K=G/Math.max(ee.width,ee.height)),K<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let ge=Math.floor(K*ee.width),be=Math.floor(K*ee.height);h===void 0&&(h=y(ge,be));let ne=v?y(ge,be):h;return ne.width=ge,ne.height=be,ne.getContext("2d").drawImage(P,0,0,ge,be),xe("WebGLRenderer: Texture has been resized from ("+ee.width+"x"+ee.height+") to ("+ge+"x"+be+")."),ne}else return"data"in P&&xe("WebGLRenderer: Image in DataTexture is too big ("+ee.width+"x"+ee.height+")."),P;return P}function g(P){return P.generateMipmaps}function w(P){n.generateMipmap(P)}function E(P){return P.isWebGLCubeRenderTarget?n.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?n.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?n.TEXTURE_2D_ARRAY:n.TEXTURE_2D}function b(P,v,G,K,ee,ge=!1){if(P!==null){if(n[P]!==void 0)return n[P];xe("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let be;K&&(be=e.get("EXT_texture_norm16"),be||xe("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ne=v;if(v===n.RED&&(G===n.FLOAT&&(ne=n.R32F),G===n.HALF_FLOAT&&(ne=n.R16F),G===n.UNSIGNED_BYTE&&(ne=n.R8),G===n.UNSIGNED_SHORT&&be&&(ne=be.R16_EXT),G===n.SHORT&&be&&(ne=be.R16_SNORM_EXT)),v===n.RED_INTEGER&&(G===n.UNSIGNED_BYTE&&(ne=n.R8UI),G===n.UNSIGNED_SHORT&&(ne=n.R16UI),G===n.UNSIGNED_INT&&(ne=n.R32UI),G===n.BYTE&&(ne=n.R8I),G===n.SHORT&&(ne=n.R16I),G===n.INT&&(ne=n.R32I)),v===n.RG&&(G===n.FLOAT&&(ne=n.RG32F),G===n.HALF_FLOAT&&(ne=n.RG16F),G===n.UNSIGNED_BYTE&&(ne=n.RG8),G===n.UNSIGNED_SHORT&&be&&(ne=be.RG16_EXT),G===n.SHORT&&be&&(ne=be.RG16_SNORM_EXT)),v===n.RG_INTEGER&&(G===n.UNSIGNED_BYTE&&(ne=n.RG8UI),G===n.UNSIGNED_SHORT&&(ne=n.RG16UI),G===n.UNSIGNED_INT&&(ne=n.RG32UI),G===n.BYTE&&(ne=n.RG8I),G===n.SHORT&&(ne=n.RG16I),G===n.INT&&(ne=n.RG32I)),v===n.RGB_INTEGER&&(G===n.UNSIGNED_BYTE&&(ne=n.RGB8UI),G===n.UNSIGNED_SHORT&&(ne=n.RGB16UI),G===n.UNSIGNED_INT&&(ne=n.RGB32UI),G===n.BYTE&&(ne=n.RGB8I),G===n.SHORT&&(ne=n.RGB16I),G===n.INT&&(ne=n.RGB32I)),v===n.RGBA_INTEGER&&(G===n.UNSIGNED_BYTE&&(ne=n.RGBA8UI),G===n.UNSIGNED_SHORT&&(ne=n.RGBA16UI),G===n.UNSIGNED_INT&&(ne=n.RGBA32UI),G===n.BYTE&&(ne=n.RGBA8I),G===n.SHORT&&(ne=n.RGBA16I),G===n.INT&&(ne=n.RGBA32I)),v===n.RGB&&(G===n.UNSIGNED_SHORT&&be&&(ne=be.RGB16_EXT),G===n.SHORT&&be&&(ne=be.RGB16_SNORM_EXT),G===n.UNSIGNED_INT_5_9_9_9_REV&&(ne=n.RGB9_E5),G===n.UNSIGNED_INT_10F_11F_11F_REV&&(ne=n.R11F_G11F_B10F)),v===n.RGBA){let re=ge?ta:st.getTransfer(ee);G===n.FLOAT&&(ne=n.RGBA32F),G===n.HALF_FLOAT&&(ne=n.RGBA16F),G===n.UNSIGNED_BYTE&&(ne=re===St?n.SRGB8_ALPHA8:n.RGBA8),G===n.UNSIGNED_SHORT&&be&&(ne=be.RGBA16_EXT),G===n.SHORT&&be&&(ne=be.RGBA16_SNORM_EXT),G===n.UNSIGNED_SHORT_4_4_4_4&&(ne=n.RGBA4),G===n.UNSIGNED_SHORT_5_5_5_1&&(ne=n.RGB5_A1)}return(ne===n.R16F||ne===n.R32F||ne===n.RG16F||ne===n.RG32F||ne===n.RGBA16F||ne===n.RGBA32F)&&e.get("EXT_color_buffer_float"),ne}function A(P,v){let G;return P?v===null||v===bi||v===ro?G=n.DEPTH24_STENCIL8:v===ui?G=n.DEPTH32F_STENCIL8:v===so&&(G=n.DEPTH24_STENCIL8,xe("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):v===null||v===bi||v===ro?G=n.DEPTH_COMPONENT24:v===ui?G=n.DEPTH_COMPONENT32F:v===so&&(G=n.DEPTH_COMPONENT16),G}function S(P,v){return g(P)===!0||P.isFramebufferTexture&&P.minFilter!==Ht&&P.minFilter!==bt?Math.log2(Math.max(v.width,v.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?v.mipmaps.length:1}function R(P){let v=P.target;v.removeEventListener("dispose",R),C(v),v.isVideoTexture&&u.delete(v),v.isHTMLTexture&&d.delete(v)}function _(P){let v=P.target;v.removeEventListener("dispose",_),I(v)}function C(P){let v=i.get(P);if(v.__webglInit===void 0)return;let G=P.source,K=f.get(G);if(K){let ee=K[v.__cacheKey];ee.usedTimes--,ee.usedTimes===0&&T(P),Object.keys(K).length===0&&f.delete(G)}i.remove(P)}function T(P){let v=i.get(P);n.deleteTexture(v.__webglTexture);let G=P.source,K=f.get(G);delete K[v.__cacheKey],o.memory.textures--}function I(P){let v=i.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),i.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(v.__webglFramebuffer[K]))for(let ee=0;ee<v.__webglFramebuffer[K].length;ee++)n.deleteFramebuffer(v.__webglFramebuffer[K][ee]);else n.deleteFramebuffer(v.__webglFramebuffer[K]);v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer[K])}else{if(Array.isArray(v.__webglFramebuffer))for(let K=0;K<v.__webglFramebuffer.length;K++)n.deleteFramebuffer(v.__webglFramebuffer[K]);else n.deleteFramebuffer(v.__webglFramebuffer);if(v.__webglDepthbuffer&&n.deleteRenderbuffer(v.__webglDepthbuffer),v.__webglMultisampledFramebuffer&&n.deleteFramebuffer(v.__webglMultisampledFramebuffer),v.__webglColorRenderbuffer)for(let K=0;K<v.__webglColorRenderbuffer.length;K++)v.__webglColorRenderbuffer[K]&&n.deleteRenderbuffer(v.__webglColorRenderbuffer[K]);v.__webglDepthRenderbuffer&&n.deleteRenderbuffer(v.__webglDepthRenderbuffer)}let G=P.textures;for(let K=0,ee=G.length;K<ee;K++){let ge=i.get(G[K]);ge.__webglTexture&&(n.deleteTexture(ge.__webglTexture),o.memory.textures--),i.remove(G[K])}i.remove(P)}let L=0;function $(){L=0}function Z(){return L}function k(P){L=P}function Y(){let P=L;return P>=s.maxTextures&&xe("WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),L+=1,P}function j(P){let v=[];return v.push(P.wrapS),v.push(P.wrapT),v.push(P.wrapR||0),v.push(P.magFilter),v.push(P.minFilter),v.push(P.anisotropy),v.push(P.internalFormat),v.push(P.format),v.push(P.type),v.push(P.generateMipmaps),v.push(P.premultiplyAlpha),v.push(P.flipY),v.push(P.unpackAlignment),v.push(P.colorSpace),v.join()}function te(P,v){let G=i.get(P);if(P.isVideoTexture&&O(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&G.__version!==P.version){let K=P.image;if(K===null)xe("WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)xe("WebGLRenderer: Texture marked for update but image is incomplete");else{je(G,P,v);return}}else P.isExternalTexture&&(G.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(n.TEXTURE_2D,G.__webglTexture,n.TEXTURE0+v)}function ue(P,v){let G=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&G.__version!==P.version){je(G,P,v);return}else P.isExternalTexture&&(G.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(n.TEXTURE_2D_ARRAY,G.__webglTexture,n.TEXTURE0+v)}function pe(P,v){let G=i.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&G.__version!==P.version){je(G,P,v);return}t.bindTexture(n.TEXTURE_3D,G.__webglTexture,n.TEXTURE0+v)}function ye(P,v){let G=i.get(P);if(P.isCubeDepthTexture!==!0&&P.version>0&&G.__version!==P.version){le(G,P,v);return}t.bindTexture(n.TEXTURE_CUBE_MAP,G.__webglTexture,n.TEXTURE0+v)}let Ee={[Ys]:n.REPEAT,[ii]:n.CLAMP_TO_EDGE,[ea]:n.MIRRORED_REPEAT},at={[Ht]:n.NEAREST,[Cp]:n.NEAREST_MIPMAP_NEAREST,[ha]:n.NEAREST_MIPMAP_LINEAR,[bt]:n.LINEAR,[Al]:n.LINEAR_MIPMAP_NEAREST,[li]:n.LINEAR_MIPMAP_LINEAR},dt={[ih]:n.NEVER,[oh]:n.ALWAYS,[cc]:n.LESS,[Zs]:n.LEQUAL,[sh]:n.EQUAL,[ys]:n.GEQUAL,[xa]:n.GREATER,[rh]:n.NOTEQUAL};function ft(P,v){if(v.type===ui&&e.has("OES_texture_float_linear")===!1&&(v.magFilter===bt||v.magFilter===Al||v.magFilter===ha||v.magFilter===li||v.minFilter===bt||v.minFilter===Al||v.minFilter===ha||v.minFilter===li)&&xe("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),n.texParameteri(P,n.TEXTURE_WRAP_S,Ee[v.wrapS]),n.texParameteri(P,n.TEXTURE_WRAP_T,Ee[v.wrapT]),(P===n.TEXTURE_3D||P===n.TEXTURE_2D_ARRAY)&&n.texParameteri(P,n.TEXTURE_WRAP_R,Ee[v.wrapR]),n.texParameteri(P,n.TEXTURE_MAG_FILTER,at[v.magFilter]),n.texParameteri(P,n.TEXTURE_MIN_FILTER,at[v.minFilter]),v.compareFunction&&(n.texParameteri(P,n.TEXTURE_COMPARE_MODE,n.COMPARE_REF_TO_TEXTURE),n.texParameteri(P,n.TEXTURE_COMPARE_FUNC,dt[v.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(v.magFilter===Ht||v.minFilter!==ha&&v.minFilter!==li||v.type===ui&&e.has("OES_texture_float_linear")===!1)return;if(v.anisotropy>1||i.get(v).__currentAnisotropy){let G=e.get("EXT_texture_filter_anisotropic");n.texParameterf(P,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(v.anisotropy,s.getMaxAnisotropy())),i.get(v).__currentAnisotropy=v.anisotropy}}}function ie(P,v){let G=!1;P.__webglInit===void 0&&(P.__webglInit=!0,v.addEventListener("dispose",R));let K=v.source,ee=f.get(K);ee===void 0&&(ee={},f.set(K,ee));let ge=j(v);if(ge!==P.__cacheKey){ee[ge]===void 0&&(ee[ge]={texture:n.createTexture(),usedTimes:0},o.memory.textures++,G=!0),ee[ge].usedTimes++;let be=ee[P.__cacheKey];be!==void 0&&(ee[P.__cacheKey].usedTimes--,be.usedTimes===0&&T(v)),P.__cacheKey=ge,P.__webglTexture=ee[ge].texture}return G}function he(P,v,G){return Math.floor(Math.floor(P/G)/v)}function W(P,v,G,K){let ge=P.updateRanges;if(ge.length===0)t.texSubImage2D(n.TEXTURE_2D,0,0,0,v.width,v.height,G,K,v.data);else{ge.sort((Xe,Re)=>Xe.start-Re.start);let be=0;for(let Xe=1;Xe<ge.length;Xe++){let Re=ge[be],Me=ge[Xe],Ke=Re.start+Re.count,nt=he(Me.start,v.width,4),ct=he(Re.start,v.width,4);Me.start<=Ke+1&&nt===ct&&he(Me.start+Me.count-1,v.width,4)===nt?Re.count=Math.max(Re.count,Me.start+Me.count-Re.start):(++be,ge[be]=Me)}ge.length=be+1;let ne=t.getParameter(n.UNPACK_ROW_LENGTH),re=t.getParameter(n.UNPACK_SKIP_PIXELS),Se=t.getParameter(n.UNPACK_SKIP_ROWS);t.pixelStorei(n.UNPACK_ROW_LENGTH,v.width);for(let Xe=0,Re=ge.length;Xe<Re;Xe++){let Me=ge[Xe],Ke=Math.floor(Me.start/4),nt=Math.ceil(Me.count/4),ct=Ke%v.width,B=Math.floor(Ke/v.width),ve=nt,se=1;t.pixelStorei(n.UNPACK_SKIP_PIXELS,ct),t.pixelStorei(n.UNPACK_SKIP_ROWS,B),t.texSubImage2D(n.TEXTURE_2D,0,ct,B,ve,se,G,K,v.data)}P.clearUpdateRanges(),t.pixelStorei(n.UNPACK_ROW_LENGTH,ne),t.pixelStorei(n.UNPACK_SKIP_PIXELS,re),t.pixelStorei(n.UNPACK_SKIP_ROWS,Se)}}function je(P,v,G){let K=n.TEXTURE_2D;(v.isDataArrayTexture||v.isCompressedArrayTexture)&&(K=n.TEXTURE_2D_ARRAY),v.isData3DTexture&&(K=n.TEXTURE_3D);let ee=ie(P,v),ge=v.source;t.bindTexture(K,P.__webglTexture,n.TEXTURE0+G);let be=i.get(ge);if(ge.version!==be.__version||ee===!0){if(t.activeTexture(n.TEXTURE0+G),(typeof ImageBitmap<"u"&&v.image instanceof ImageBitmap)===!1){let se=st.getPrimaries(st.workingColorSpace),we=v.colorSpace===Ui?null:st.getPrimaries(v.colorSpace),Fe=v.colorSpace===Ui||se===we?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,Fe)}t.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment);let re=x(v.image,!1,s.maxTextureSize);re=ni(v,re);let Se=r.convert(v.format,v.colorSpace),Xe=r.convert(v.type),Re=b(v.internalFormat,Se,Xe,v.normalized,v.colorSpace,v.isVideoTexture);ft(K,v);let Me,Ke=v.mipmaps,nt=v.isVideoTexture!==!0,ct=be.__version===void 0||ee===!0,B=ge.dataReady,ve=S(v,re);if(v.isDepthTexture)Re=A(v.format===js,v.type),ct&&(nt?t.texStorage2D(n.TEXTURE_2D,1,Re,re.width,re.height):t.texImage2D(n.TEXTURE_2D,0,Re,re.width,re.height,0,Se,Xe,null));else if(v.isDataTexture)if(Ke.length>0){nt&&ct&&t.texStorage2D(n.TEXTURE_2D,ve,Re,Ke[0].width,Ke[0].height);for(let se=0,we=Ke.length;se<we;se++)Me=Ke[se],nt?B&&t.texSubImage2D(n.TEXTURE_2D,se,0,0,Me.width,Me.height,Se,Xe,Me.data):t.texImage2D(n.TEXTURE_2D,se,Re,Me.width,Me.height,0,Se,Xe,Me.data);v.generateMipmaps=!1}else nt?(ct&&t.texStorage2D(n.TEXTURE_2D,ve,Re,re.width,re.height),B&&W(v,re,Se,Xe)):t.texImage2D(n.TEXTURE_2D,0,Re,re.width,re.height,0,Se,Xe,re.data);else if(v.isCompressedTexture)if(v.isCompressedArrayTexture){nt&&ct&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ve,Re,Ke[0].width,Ke[0].height,re.depth);for(let se=0,we=Ke.length;se<we;se++)if(Me=Ke[se],v.format!==An)if(Se!==null)if(nt){if(B)if(v.layerUpdates.size>0){let Fe=lh(Me.width,Me.height,v.format,v.type);for(let de of v.layerUpdates){let We=Me.data.subarray(de*Fe/Me.data.BYTES_PER_ELEMENT,(de+1)*Fe/Me.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,se,0,0,de,Me.width,Me.height,1,Se,We)}v.clearLayerUpdates()}else t.compressedTexSubImage3D(n.TEXTURE_2D_ARRAY,se,0,0,0,Me.width,Me.height,re.depth,Se,Me.data)}else t.compressedTexImage3D(n.TEXTURE_2D_ARRAY,se,Re,Me.width,Me.height,re.depth,0,Me.data,0,0);else xe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else nt?B&&t.texSubImage3D(n.TEXTURE_2D_ARRAY,se,0,0,0,Me.width,Me.height,re.depth,Se,Xe,Me.data):t.texImage3D(n.TEXTURE_2D_ARRAY,se,Re,Me.width,Me.height,re.depth,0,Se,Xe,Me.data)}else{nt&&ct&&t.texStorage2D(n.TEXTURE_2D,ve,Re,Ke[0].width,Ke[0].height);for(let se=0,we=Ke.length;se<we;se++)Me=Ke[se],v.format!==An?Se!==null?nt?B&&t.compressedTexSubImage2D(n.TEXTURE_2D,se,0,0,Me.width,Me.height,Se,Me.data):t.compressedTexImage2D(n.TEXTURE_2D,se,Re,Me.width,Me.height,0,Me.data):xe("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):nt?B&&t.texSubImage2D(n.TEXTURE_2D,se,0,0,Me.width,Me.height,Se,Xe,Me.data):t.texImage2D(n.TEXTURE_2D,se,Re,Me.width,Me.height,0,Se,Xe,Me.data)}else if(v.isDataArrayTexture)if(nt){if(ct&&t.texStorage3D(n.TEXTURE_2D_ARRAY,ve,Re,re.width,re.height,re.depth),B)if(v.layerUpdates.size>0){let se=lh(re.width,re.height,v.format,v.type);for(let we of v.layerUpdates){let Fe=re.data.subarray(we*se/re.data.BYTES_PER_ELEMENT,(we+1)*se/re.data.BYTES_PER_ELEMENT);t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,we,re.width,re.height,1,Se,Xe,Fe)}v.clearLayerUpdates()}else t.texSubImage3D(n.TEXTURE_2D_ARRAY,0,0,0,0,re.width,re.height,re.depth,Se,Xe,re.data)}else t.texImage3D(n.TEXTURE_2D_ARRAY,0,Re,re.width,re.height,re.depth,0,Se,Xe,re.data);else if(v.isData3DTexture)nt?(ct&&t.texStorage3D(n.TEXTURE_3D,ve,Re,re.width,re.height,re.depth),B&&t.texSubImage3D(n.TEXTURE_3D,0,0,0,0,re.width,re.height,re.depth,Se,Xe,re.data)):t.texImage3D(n.TEXTURE_3D,0,Re,re.width,re.height,re.depth,0,Se,Xe,re.data);else if(v.isFramebufferTexture){if(ct)if(nt)t.texStorage2D(n.TEXTURE_2D,ve,Re,re.width,re.height);else{let se=re.width,we=re.height;for(let Fe=0;Fe<ve;Fe++)t.texImage2D(n.TEXTURE_2D,Fe,Re,se,we,0,Se,Xe,null),se>>=1,we>>=1}}else if(v.isHTMLTexture){if("texElementImage2D"in n){let se=n.canvas;if(se.hasAttribute("layoutsubtree")||se.setAttribute("layoutsubtree","true"),re.parentNode!==se){se.appendChild(re),d.add(v),se.onpaint=we=>{let Fe=we.changedElements;for(let de of d)Fe.includes(de.image)&&(de.needsUpdate=!0)},se.requestPaint();return}if(n.texElementImage2D.length===3)n.texElementImage2D(n.TEXTURE_2D,n.RGBA8,re);else{let Fe=n.RGBA,de=n.RGBA,We=n.UNSIGNED_BYTE;n.texElementImage2D(n.TEXTURE_2D,0,Fe,de,We,re)}n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE)}}else if(Ke.length>0){if(nt&&ct){let se=At(Ke[0]);t.texStorage2D(n.TEXTURE_2D,ve,Re,se.width,se.height)}for(let se=0,we=Ke.length;se<we;se++)Me=Ke[se],nt?B&&t.texSubImage2D(n.TEXTURE_2D,se,0,0,Se,Xe,Me):t.texImage2D(n.TEXTURE_2D,se,Re,Se,Xe,Me);v.generateMipmaps=!1}else if(nt){if(ct){let se=At(re);t.texStorage2D(n.TEXTURE_2D,ve,Re,se.width,se.height)}B&&t.texSubImage2D(n.TEXTURE_2D,0,0,0,Se,Xe,re)}else t.texImage2D(n.TEXTURE_2D,0,Re,Se,Xe,re);g(v)&&w(K),be.__version=ge.version,v.onUpdate&&v.onUpdate(v)}P.__version=v.version}function le(P,v,G){if(v.image.length!==6)return;let K=ie(P,v),ee=v.source;t.bindTexture(n.TEXTURE_CUBE_MAP,P.__webglTexture,n.TEXTURE0+G);let ge=i.get(ee);if(ee.version!==ge.__version||K===!0){t.activeTexture(n.TEXTURE0+G);let be=st.getPrimaries(st.workingColorSpace),ne=v.colorSpace===Ui?null:st.getPrimaries(v.colorSpace),re=v.colorSpace===Ui||be===ne?n.NONE:n.BROWSER_DEFAULT_WEBGL;t.pixelStorei(n.UNPACK_FLIP_Y_WEBGL,v.flipY),t.pixelStorei(n.UNPACK_PREMULTIPLY_ALPHA_WEBGL,v.premultiplyAlpha),t.pixelStorei(n.UNPACK_ALIGNMENT,v.unpackAlignment),t.pixelStorei(n.UNPACK_COLORSPACE_CONVERSION_WEBGL,re);let Se=v.isCompressedTexture||v.image[0].isCompressedTexture,Xe=v.image[0]&&v.image[0].isDataTexture,Re=[];for(let de=0;de<6;de++)!Se&&!Xe?Re[de]=x(v.image[de],!0,s.maxCubemapSize):Re[de]=Xe?v.image[de].image:v.image[de],Re[de]=ni(v,Re[de]);let Me=Re[0],Ke=r.convert(v.format,v.colorSpace),nt=r.convert(v.type),ct=b(v.internalFormat,Ke,nt,v.normalized,v.colorSpace),B=v.isVideoTexture!==!0,ve=ge.__version===void 0||K===!0,se=ee.dataReady,we=S(v,Me);ft(n.TEXTURE_CUBE_MAP,v);let Fe;if(Se){B&&ve&&t.texStorage2D(n.TEXTURE_CUBE_MAP,we,ct,Me.width,Me.height);for(let de=0;de<6;de++){Fe=Re[de].mipmaps;for(let We=0;We<Fe.length;We++){let ke=Fe[We];v.format!==An?Ke!==null?B?se&&t.compressedTexSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,We,0,0,ke.width,ke.height,Ke,ke.data):t.compressedTexImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,We,ct,ke.width,ke.height,0,ke.data):xe("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):B?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,We,0,0,ke.width,ke.height,Ke,nt,ke.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,We,ct,ke.width,ke.height,0,Ke,nt,ke.data)}}}else{if(Fe=v.mipmaps,B&&ve){Fe.length>0&&we++;let de=At(Re[0]);t.texStorage2D(n.TEXTURE_CUBE_MAP,we,ct,de.width,de.height)}for(let de=0;de<6;de++)if(Xe){B?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,0,0,Re[de].width,Re[de].height,Ke,nt,Re[de].data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,ct,Re[de].width,Re[de].height,0,Ke,nt,Re[de].data);for(let We=0;We<Fe.length;We++){let Kt=Fe[We].image[de].image;B?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,We+1,0,0,Kt.width,Kt.height,Ke,nt,Kt.data):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,We+1,ct,Kt.width,Kt.height,0,Ke,nt,Kt.data)}}else{B?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,0,0,Ke,nt,Re[de]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,0,ct,Ke,nt,Re[de]);for(let We=0;We<Fe.length;We++){let ke=Fe[We];B?se&&t.texSubImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,We+1,0,0,Ke,nt,ke.image[de]):t.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+de,We+1,ct,Ke,nt,ke.image[de])}}}g(v)&&w(n.TEXTURE_CUBE_MAP),ge.__version=ee.version,v.onUpdate&&v.onUpdate(v)}P.__version=v.version}function me(P,v,G,K,ee,ge){let be=r.convert(G.format,G.colorSpace),ne=r.convert(G.type),re=b(G.internalFormat,be,ne,G.normalized,G.colorSpace),Se=i.get(v),Xe=i.get(G);if(Xe.__renderTarget=v,!Se.__hasExternalTextures){let Re=Math.max(1,v.width>>ge),Me=Math.max(1,v.height>>ge);ee===n.TEXTURE_3D||ee===n.TEXTURE_2D_ARRAY?t.texImage3D(ee,ge,re,Re,Me,v.depth,0,be,ne,null):t.texImage2D(ee,ge,re,Re,Me,0,be,ne,null)}t.bindFramebuffer(n.FRAMEBUFFER,P),jt(v)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,K,ee,Xe.__webglTexture,0,Vt(v)):(ee===n.TEXTURE_2D||ee>=n.TEXTURE_CUBE_MAP_POSITIVE_X&&ee<=n.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&n.framebufferTexture2D(n.FRAMEBUFFER,K,ee,Xe.__webglTexture,ge),t.bindFramebuffer(n.FRAMEBUFFER,null)}function ot(P,v,G){if(n.bindRenderbuffer(n.RENDERBUFFER,P),v.depthBuffer){let K=v.depthTexture,ee=K&&K.isDepthTexture?K.type:null,ge=A(v.stencilBuffer,ee),be=v.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;jt(v)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Vt(v),ge,v.width,v.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,Vt(v),ge,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,ge,v.width,v.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,be,n.RENDERBUFFER,P)}else{let K=v.textures;for(let ee=0;ee<K.length;ee++){let ge=K[ee],be=r.convert(ge.format,ge.colorSpace),ne=r.convert(ge.type),re=b(ge.internalFormat,be,ne,ge.normalized,ge.colorSpace);jt(v)?a.renderbufferStorageMultisampleEXT(n.RENDERBUFFER,Vt(v),re,v.width,v.height):G?n.renderbufferStorageMultisample(n.RENDERBUFFER,Vt(v),re,v.width,v.height):n.renderbufferStorage(n.RENDERBUFFER,re,v.width,v.height)}}n.bindRenderbuffer(n.RENDERBUFFER,null)}function tt(P,v,G){let K=v.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(n.FRAMEBUFFER,P),!(v.depthTexture&&v.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ee=i.get(v.depthTexture);if(ee.__renderTarget=v,(!ee.__webglTexture||v.depthTexture.image.width!==v.width||v.depthTexture.image.height!==v.height)&&(v.depthTexture.image.width=v.width,v.depthTexture.image.height=v.height,v.depthTexture.needsUpdate=!0),K){if(ee.__webglInit===void 0&&(ee.__webglInit=!0,v.depthTexture.addEventListener("dispose",R)),ee.__webglTexture===void 0){ee.__webglTexture=n.createTexture(),t.bindTexture(n.TEXTURE_CUBE_MAP,ee.__webglTexture),ft(n.TEXTURE_CUBE_MAP,v.depthTexture);let Se=r.convert(v.depthTexture.format),Xe=r.convert(v.depthTexture.type),Re;v.depthTexture.format===Ki?Re=n.DEPTH_COMPONENT24:v.depthTexture.format===js&&(Re=n.DEPTH24_STENCIL8);for(let Me=0;Me<6;Me++)n.texImage2D(n.TEXTURE_CUBE_MAP_POSITIVE_X+Me,0,Re,v.width,v.height,0,Se,Xe,null)}}else te(v.depthTexture,0);let ge=ee.__webglTexture,be=Vt(v),ne=K?n.TEXTURE_CUBE_MAP_POSITIVE_X+G:n.TEXTURE_2D,re=v.depthTexture.format===js?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;if(v.depthTexture.format===Ki)jt(v)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,re,ne,ge,0,be):n.framebufferTexture2D(n.FRAMEBUFFER,re,ne,ge,0);else if(v.depthTexture.format===js)jt(v)?a.framebufferTexture2DMultisampleEXT(n.FRAMEBUFFER,re,ne,ge,0,be):n.framebufferTexture2D(n.FRAMEBUFFER,re,ne,ge,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function lt(P){let v=i.get(P),G=P.isWebGLCubeRenderTarget===!0;if(v.__boundDepthTexture!==P.depthTexture){let K=P.depthTexture;if(v.__depthDisposeCallback&&v.__depthDisposeCallback(),K){let ee=()=>{delete v.__boundDepthTexture,delete v.__depthDisposeCallback,K.removeEventListener("dispose",ee)};K.addEventListener("dispose",ee),v.__depthDisposeCallback=ee}v.__boundDepthTexture=K}if(P.depthTexture&&!v.__autoAllocateDepthBuffer)if(G)for(let K=0;K<6;K++)tt(v.__webglFramebuffer[K],P,K);else{let K=P.texture.mipmaps;K&&K.length>0?tt(v.__webglFramebuffer[0],P,0):tt(v.__webglFramebuffer,P,0)}else if(G){v.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[K]),v.__webglDepthbuffer[K]===void 0)v.__webglDepthbuffer[K]=n.createRenderbuffer(),ot(v.__webglDepthbuffer[K],P,!1);else{let ee=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ge=v.__webglDepthbuffer[K];n.bindRenderbuffer(n.RENDERBUFFER,ge),n.framebufferRenderbuffer(n.FRAMEBUFFER,ee,n.RENDERBUFFER,ge)}}else{let K=P.texture.mipmaps;if(K&&K.length>0?t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer[0]):t.bindFramebuffer(n.FRAMEBUFFER,v.__webglFramebuffer),v.__webglDepthbuffer===void 0)v.__webglDepthbuffer=n.createRenderbuffer(),ot(v.__webglDepthbuffer,P,!1);else{let ee=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,ge=v.__webglDepthbuffer;n.bindRenderbuffer(n.RENDERBUFFER,ge),n.framebufferRenderbuffer(n.FRAMEBUFFER,ee,n.RENDERBUFFER,ge)}}t.bindFramebuffer(n.FRAMEBUFFER,null)}function De(P,v,G){let K=i.get(P);v!==void 0&&me(K.__webglFramebuffer,P,P.texture,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,0),G!==void 0&&lt(P)}function qe(P){let v=P.texture,G=i.get(P),K=i.get(v);P.addEventListener("dispose",_);let ee=P.textures,ge=P.isWebGLCubeRenderTarget===!0,be=ee.length>1;if(be||(K.__webglTexture===void 0&&(K.__webglTexture=n.createTexture()),K.__version=v.version,o.memory.textures++),ge){G.__webglFramebuffer=[];for(let ne=0;ne<6;ne++)if(v.mipmaps&&v.mipmaps.length>0){G.__webglFramebuffer[ne]=[];for(let re=0;re<v.mipmaps.length;re++)G.__webglFramebuffer[ne][re]=n.createFramebuffer()}else G.__webglFramebuffer[ne]=n.createFramebuffer()}else{if(v.mipmaps&&v.mipmaps.length>0){G.__webglFramebuffer=[];for(let ne=0;ne<v.mipmaps.length;ne++)G.__webglFramebuffer[ne]=n.createFramebuffer()}else G.__webglFramebuffer=n.createFramebuffer();if(be)for(let ne=0,re=ee.length;ne<re;ne++){let Se=i.get(ee[ne]);Se.__webglTexture===void 0&&(Se.__webglTexture=n.createTexture(),o.memory.textures++)}if(P.samples>0&&jt(P)===!1){G.__webglMultisampledFramebuffer=n.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(n.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let ne=0;ne<ee.length;ne++){let re=ee[ne];G.__webglColorRenderbuffer[ne]=n.createRenderbuffer(),n.bindRenderbuffer(n.RENDERBUFFER,G.__webglColorRenderbuffer[ne]);let Se=r.convert(re.format,re.colorSpace),Xe=r.convert(re.type),Re=b(re.internalFormat,Se,Xe,re.normalized,re.colorSpace,P.isXRRenderTarget===!0),Me=Vt(P);n.renderbufferStorageMultisample(n.RENDERBUFFER,Me,Re,P.width,P.height),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+ne,n.RENDERBUFFER,G.__webglColorRenderbuffer[ne])}n.bindRenderbuffer(n.RENDERBUFFER,null),P.depthBuffer&&(G.__webglDepthRenderbuffer=n.createRenderbuffer(),ot(G.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(n.FRAMEBUFFER,null)}}if(ge){t.bindTexture(n.TEXTURE_CUBE_MAP,K.__webglTexture),ft(n.TEXTURE_CUBE_MAP,v);for(let ne=0;ne<6;ne++)if(v.mipmaps&&v.mipmaps.length>0)for(let re=0;re<v.mipmaps.length;re++)me(G.__webglFramebuffer[ne][re],P,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,re);else me(G.__webglFramebuffer[ne],P,v,n.COLOR_ATTACHMENT0,n.TEXTURE_CUBE_MAP_POSITIVE_X+ne,0);g(v)&&w(n.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(be){for(let ne=0,re=ee.length;ne<re;ne++){let Se=ee[ne],Xe=i.get(Se),Re=n.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(Re=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(Re,Xe.__webglTexture),ft(Re,Se),me(G.__webglFramebuffer,P,Se,n.COLOR_ATTACHMENT0+ne,Re,0),g(Se)&&w(Re)}t.unbindTexture()}else{let ne=n.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(ne=P.isWebGL3DRenderTarget?n.TEXTURE_3D:n.TEXTURE_2D_ARRAY),t.bindTexture(ne,K.__webglTexture),ft(ne,v),v.mipmaps&&v.mipmaps.length>0)for(let re=0;re<v.mipmaps.length;re++)me(G.__webglFramebuffer[re],P,v,n.COLOR_ATTACHMENT0,ne,re);else me(G.__webglFramebuffer,P,v,n.COLOR_ATTACHMENT0,ne,0);g(v)&&w(ne),t.unbindTexture()}P.depthBuffer&&lt(P)}function mt(P){let v=P.textures;for(let G=0,K=v.length;G<K;G++){let ee=v[G];if(g(ee)){let ge=E(P),be=i.get(ee).__webglTexture;t.bindTexture(ge,be),w(ge),t.unbindTexture()}}}let Bt=[],Ot=[];function sn(P){if(P.samples>0){if(jt(P)===!1){let v=P.textures,G=P.width,K=P.height,ee=n.COLOR_BUFFER_BIT,ge=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT,be=i.get(P),ne=v.length>1;if(ne)for(let Se=0;Se<v.length;Se++)t.bindFramebuffer(n.FRAMEBUFFER,be.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Se,n.RENDERBUFFER,null),t.bindFramebuffer(n.FRAMEBUFFER,be.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Se,n.TEXTURE_2D,null,0);t.bindFramebuffer(n.READ_FRAMEBUFFER,be.__webglMultisampledFramebuffer);let re=P.texture.mipmaps;re&&re.length>0?t.bindFramebuffer(n.DRAW_FRAMEBUFFER,be.__webglFramebuffer[0]):t.bindFramebuffer(n.DRAW_FRAMEBUFFER,be.__webglFramebuffer);for(let Se=0;Se<v.length;Se++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(ee|=n.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(ee|=n.STENCIL_BUFFER_BIT)),ne){n.framebufferRenderbuffer(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,be.__webglColorRenderbuffer[Se]);let Xe=i.get(v[Se]).__webglTexture;n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Xe,0)}n.blitFramebuffer(0,0,G,K,0,0,G,K,ee,n.NEAREST),l===!0&&(Bt.length=0,Ot.length=0,Bt.push(n.COLOR_ATTACHMENT0+Se),P.depthBuffer&&P.resolveDepthBuffer===!1&&(Bt.push(ge),Ot.push(ge),n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,Ot)),n.invalidateFramebuffer(n.READ_FRAMEBUFFER,Bt))}if(t.bindFramebuffer(n.READ_FRAMEBUFFER,null),t.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),ne)for(let Se=0;Se<v.length;Se++){t.bindFramebuffer(n.FRAMEBUFFER,be.__webglMultisampledFramebuffer),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0+Se,n.RENDERBUFFER,be.__webglColorRenderbuffer[Se]);let Xe=i.get(v[Se]).__webglTexture;t.bindFramebuffer(n.FRAMEBUFFER,be.__webglFramebuffer),n.framebufferTexture2D(n.DRAW_FRAMEBUFFER,n.COLOR_ATTACHMENT0+Se,n.TEXTURE_2D,Xe,0)}t.bindFramebuffer(n.DRAW_FRAMEBUFFER,be.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&l){let v=P.stencilBuffer?n.DEPTH_STENCIL_ATTACHMENT:n.DEPTH_ATTACHMENT;n.invalidateFramebuffer(n.DRAW_FRAMEBUFFER,[v])}}}function Vt(P){return Math.min(s.maxSamples,P.samples)}function jt(P){let v=i.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&v.__useRenderToTexture!==!1}function O(P){let v=o.render.frame;u.get(P)!==v&&(u.set(P,v),P.update())}function ni(P,v){let G=P.colorSpace,K=P.format,ee=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||G!==_r&&G!==Ui&&(st.getTransfer(G)===St?(K!==An||ee!==ci)&&xe("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Te("WebGLTextures: Unsupported texture color space:",G)),v}function At(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=Y,this.resetTextureUnits=$,this.getTextureUnits=Z,this.setTextureUnits=k,this.setTexture2D=te,this.setTexture2DArray=ue,this.setTexture3D=pe,this.setTextureCube=ye,this.rebindTextures=De,this.setupRenderTarget=qe,this.updateRenderTargetMipmap=mt,this.updateMultisampleRenderTarget=sn,this.setupDepthRenderbuffer=lt,this.setupFrameBufferTexture=me,this.useMultisampledRTT=jt,this.isReversedDepthBuffer=function(){return t.buffers.depth.getReversed()}}function T2(n,e){function t(i,s=Ui){let r,o=st.getTransfer(s);if(i===ci)return n.UNSIGNED_BYTE;if(i===El)return n.UNSIGNED_SHORT_4_4_4_4;if(i===Rl)return n.UNSIGNED_SHORT_5_5_5_1;if(i===Zu)return n.UNSIGNED_INT_5_9_9_9_REV;if(i===Ku)return n.UNSIGNED_INT_10F_11F_11F_REV;if(i===Yu)return n.BYTE;if(i===ju)return n.SHORT;if(i===so)return n.UNSIGNED_SHORT;if(i===da)return n.INT;if(i===bi)return n.UNSIGNED_INT;if(i===ui)return n.FLOAT;if(i===Wt)return n.HALF_FLOAT;if(i===Ju)return n.ALPHA;if(i===Qu)return n.RGB;if(i===An)return n.RGBA;if(i===Ki)return n.DEPTH_COMPONENT;if(i===js)return n.DEPTH_STENCIL;if(i===eh)return n.RED;if(i===Cl)return n.RED_INTEGER;if(i===Nn)return n.RG;if(i===Nl)return n.RG_INTEGER;if(i===Pl)return n.RGBA_INTEGER;if(i===fa||i===pa||i===ma||i===ga)if(o===St)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===fa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===ma)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===ga)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===fa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===pa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===ma)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===ga)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Fl||i===Il||i===Dl||i===Ll)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Fl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Il)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Dl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===Ll)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Ul||i===Bl||i===Ol||i===Vl||i===kl||i===oo||i===zl)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Ul||i===Bl)return o===St?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Ol)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Vl)return r.COMPRESSED_R11_EAC;if(i===kl)return r.COMPRESSED_SIGNED_R11_EAC;if(i===oo)return r.COMPRESSED_RG11_EAC;if(i===zl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Gl||i===Hl||i===Wl||i===$l||i===ql||i===Xl||i===Yl||i===jl||i===Zl||i===Kl||i===Jl||i===Ql||i===ec||i===tc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Gl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Hl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Wl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===$l)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===ql)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Xl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Yl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===jl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Zl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Kl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Jl)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===Ql)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===ec)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===tc)return o===St?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===nc||i===ic||i===sc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(i===nc)return o===St?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===ic)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===sc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===rc||i===oc||i===ao||i===ac)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(i===rc)return r.COMPRESSED_RED_RGTC1_EXT;if(i===oc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ao)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===ac)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===ro?n.UNSIGNED_INT_24_8:n[i]!==void 0?n[i]:null}return{convert:t}}function A2(n,e){function t(x,g){x.matrixAutoUpdate===!0&&x.updateMatrix(),g.value.copy(x.matrix)}function i(x,g){g.color.getRGB(x.fogColor.value,Up(n)),g.isFog?(x.fogNear.value=g.near,x.fogFar.value=g.far):g.isFogExp2&&(x.fogDensity.value=g.density)}function s(x,g,w,E,b){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(x,g):g.isMeshLambertMaterial?(r(x,g),g.envMap&&(x.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(x,g),d(x,g)):g.isMeshPhongMaterial?(r(x,g),u(x,g),g.envMap&&(x.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(x,g),h(x,g),g.isMeshPhysicalMaterial&&f(x,g,b)):g.isMeshMatcapMaterial?(r(x,g),m(x,g)):g.isMeshDepthMaterial?r(x,g):g.isMeshDistanceMaterial?(r(x,g),y(x,g)):g.isMeshNormalMaterial?r(x,g):g.isLineBasicMaterial?(o(x,g),g.isLineDashedMaterial&&a(x,g)):g.isPointsMaterial?l(x,g,w,E):g.isSpriteMaterial?c(x,g):g.isShadowMaterial?(x.color.value.copy(g.color),x.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(x,g){x.opacity.value=g.opacity,g.color&&x.diffuse.value.copy(g.color),g.emissive&&x.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(x.map.value=g.map,t(g.map,x.mapTransform)),g.alphaMap&&(x.alphaMap.value=g.alphaMap,t(g.alphaMap,x.alphaMapTransform)),g.bumpMap&&(x.bumpMap.value=g.bumpMap,t(g.bumpMap,x.bumpMapTransform),x.bumpScale.value=g.bumpScale,g.side===Qt&&(x.bumpScale.value*=-1)),g.normalMap&&(x.normalMap.value=g.normalMap,t(g.normalMap,x.normalMapTransform),x.normalScale.value.copy(g.normalScale),g.side===Qt&&x.normalScale.value.negate()),g.displacementMap&&(x.displacementMap.value=g.displacementMap,t(g.displacementMap,x.displacementMapTransform),x.displacementScale.value=g.displacementScale,x.displacementBias.value=g.displacementBias),g.emissiveMap&&(x.emissiveMap.value=g.emissiveMap,t(g.emissiveMap,x.emissiveMapTransform)),g.specularMap&&(x.specularMap.value=g.specularMap,t(g.specularMap,x.specularMapTransform)),g.alphaTest>0&&(x.alphaTest.value=g.alphaTest);let w=e.get(g),E=w.envMap,b=w.envMapRotation;E&&(x.envMap.value=E,x.envMapRotation.value.setFromMatrix4(w2.makeRotationFromEuler(b)).transpose(),E.isCubeTexture&&E.isRenderTargetTexture===!1&&x.envMapRotation.value.premultiply(I_),x.reflectivity.value=g.reflectivity,x.ior.value=g.ior,x.refractionRatio.value=g.refractionRatio),g.lightMap&&(x.lightMap.value=g.lightMap,x.lightMapIntensity.value=g.lightMapIntensity,t(g.lightMap,x.lightMapTransform)),g.aoMap&&(x.aoMap.value=g.aoMap,x.aoMapIntensity.value=g.aoMapIntensity,t(g.aoMap,x.aoMapTransform))}function o(x,g){x.diffuse.value.copy(g.color),x.opacity.value=g.opacity,g.map&&(x.map.value=g.map,t(g.map,x.mapTransform))}function a(x,g){x.dashSize.value=g.dashSize,x.totalSize.value=g.dashSize+g.gapSize,x.scale.value=g.scale}function l(x,g,w,E){x.diffuse.value.copy(g.color),x.opacity.value=g.opacity,x.size.value=g.size*w,x.scale.value=E*.5,g.map&&(x.map.value=g.map,t(g.map,x.uvTransform)),g.alphaMap&&(x.alphaMap.value=g.alphaMap,t(g.alphaMap,x.alphaMapTransform)),g.alphaTest>0&&(x.alphaTest.value=g.alphaTest)}function c(x,g){x.diffuse.value.copy(g.color),x.opacity.value=g.opacity,x.rotation.value=g.rotation,g.map&&(x.map.value=g.map,t(g.map,x.mapTransform)),g.alphaMap&&(x.alphaMap.value=g.alphaMap,t(g.alphaMap,x.alphaMapTransform)),g.alphaTest>0&&(x.alphaTest.value=g.alphaTest)}function u(x,g){x.specular.value.copy(g.specular),x.shininess.value=Math.max(g.shininess,1e-4)}function d(x,g){g.gradientMap&&(x.gradientMap.value=g.gradientMap)}function h(x,g){x.metalness.value=g.metalness,g.metalnessMap&&(x.metalnessMap.value=g.metalnessMap,t(g.metalnessMap,x.metalnessMapTransform)),x.roughness.value=g.roughness,g.roughnessMap&&(x.roughnessMap.value=g.roughnessMap,t(g.roughnessMap,x.roughnessMapTransform)),g.envMap&&(x.envMapIntensity.value=g.envMapIntensity)}function f(x,g,w){x.ior.value=g.ior,g.sheen>0&&(x.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),x.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(x.sheenColorMap.value=g.sheenColorMap,t(g.sheenColorMap,x.sheenColorMapTransform)),g.sheenRoughnessMap&&(x.sheenRoughnessMap.value=g.sheenRoughnessMap,t(g.sheenRoughnessMap,x.sheenRoughnessMapTransform))),g.clearcoat>0&&(x.clearcoat.value=g.clearcoat,x.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(x.clearcoatMap.value=g.clearcoatMap,t(g.clearcoatMap,x.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(x.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,t(g.clearcoatRoughnessMap,x.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(x.clearcoatNormalMap.value=g.clearcoatNormalMap,t(g.clearcoatNormalMap,x.clearcoatNormalMapTransform),x.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Qt&&x.clearcoatNormalScale.value.negate())),g.dispersion>0&&(x.dispersion.value=g.dispersion),g.iridescence>0&&(x.iridescence.value=g.iridescence,x.iridescenceIOR.value=g.iridescenceIOR,x.iridescenceThicknessMinimum.value=g.iridescenceThicknessRange[0],x.iridescenceThicknessMaximum.value=g.iridescenceThicknessRange[1],g.iridescenceMap&&(x.iridescenceMap.value=g.iridescenceMap,t(g.iridescenceMap,x.iridescenceMapTransform)),g.iridescenceThicknessMap&&(x.iridescenceThicknessMap.value=g.iridescenceThicknessMap,t(g.iridescenceThicknessMap,x.iridescenceThicknessMapTransform))),g.transmission>0&&(x.transmission.value=g.transmission,x.transmissionSamplerMap.value=w.texture,x.transmissionSamplerSize.value.set(w.width,w.height),g.transmissionMap&&(x.transmissionMap.value=g.transmissionMap,t(g.transmissionMap,x.transmissionMapTransform)),x.thickness.value=g.thickness,g.thicknessMap&&(x.thicknessMap.value=g.thicknessMap,t(g.thicknessMap,x.thicknessMapTransform)),x.attenuationDistance.value=g.attenuationDistance,x.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(x.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(x.anisotropyMap.value=g.anisotropyMap,t(g.anisotropyMap,x.anisotropyMapTransform))),x.specularIntensity.value=g.specularIntensity,x.specularColor.value.copy(g.specularColor),g.specularColorMap&&(x.specularColorMap.value=g.specularColorMap,t(g.specularColorMap,x.specularColorMapTransform)),g.specularIntensityMap&&(x.specularIntensityMap.value=g.specularIntensityMap,t(g.specularIntensityMap,x.specularIntensityMapTransform))}function m(x,g){g.matcap&&(x.matcap.value=g.matcap)}function y(x,g){let w=e.get(g).light;x.referencePosition.value.setFromMatrixPosition(w.matrixWorld),x.nearDistance.value=w.shadow.camera.near,x.farDistance.value=w.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:s}}function E2(n,e,t,i){let s={},r={},o=[],a=n.getParameter(n.MAX_UNIFORM_BUFFER_BINDINGS);function l(b,A){let S=A.program;i.uniformBlockBinding(b,S)}function c(b,A){let S=s[b.id];S===void 0&&(x(b),S=u(b),s[b.id]=S,b.addEventListener("dispose",w));let R=A.program;i.updateUBOMapping(b,R);let _=e.render.frame;r[b.id]!==_&&(h(b),r[b.id]=_)}function u(b){let A=d();b.__bindingPointIndex=A;let S=n.createBuffer(),R=b.__size,_=b.usage;return n.bindBuffer(n.UNIFORM_BUFFER,S),n.bufferData(n.UNIFORM_BUFFER,R,_),n.bindBuffer(n.UNIFORM_BUFFER,null),n.bindBufferBase(n.UNIFORM_BUFFER,A,S),S}function d(){for(let b=0;b<a;b++)if(o.indexOf(b)===-1)return o.push(b),b;return Te("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(b){let A=s[b.id],S=b.uniforms,R=b.__cache;n.bindBuffer(n.UNIFORM_BUFFER,A);for(let _=0,C=S.length;_<C;_++){let T=S[_];if(Array.isArray(T))for(let I=0,L=T.length;I<L;I++)f(T[I],_,I,R);else f(T,_,0,R)}n.bindBuffer(n.UNIFORM_BUFFER,null)}function f(b,A,S,R){if(y(b,A,S,R)===!0){let _=b.__offset,C=b.value;if(Array.isArray(C)){let T=0;for(let I=0;I<C.length;I++){let L=C[I],$=g(L);m(L,b.__data,T),typeof L!="number"&&typeof L!="boolean"&&!L.isMatrix3&&!ArrayBuffer.isView(L)&&(T+=$.storage/Float32Array.BYTES_PER_ELEMENT)}}else m(C,b.__data,0);n.bufferSubData(n.UNIFORM_BUFFER,_,b.__data)}}function m(b,A,S){typeof b=="number"||typeof b=="boolean"?A[0]=b:b.isMatrix3?(A[0]=b.elements[0],A[1]=b.elements[1],A[2]=b.elements[2],A[3]=0,A[4]=b.elements[3],A[5]=b.elements[4],A[6]=b.elements[5],A[7]=0,A[8]=b.elements[6],A[9]=b.elements[7],A[10]=b.elements[8],A[11]=0):ArrayBuffer.isView(b)?A.set(new b.constructor(b.buffer,b.byteOffset,A.length)):b.toArray(A,S)}function y(b,A,S,R){let _=b.value,C=A+"_"+S;if(R[C]===void 0)return typeof _=="number"||typeof _=="boolean"?R[C]=_:ArrayBuffer.isView(_)?R[C]=_.slice():R[C]=_.clone(),!0;{let T=R[C];if(typeof _=="number"||typeof _=="boolean"){if(T!==_)return R[C]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(T.equals(_)===!1)return T.copy(_),!0}}return!1}function x(b){let A=b.uniforms,S=0,R=16;for(let C=0,T=A.length;C<T;C++){let I=Array.isArray(A[C])?A[C]:[A[C]];for(let L=0,$=I.length;L<$;L++){let Z=I[L],k=Array.isArray(Z.value)?Z.value:[Z.value];for(let Y=0,j=k.length;Y<j;Y++){let te=k[Y],ue=g(te),pe=S%R,ye=pe%ue.boundary,Ee=pe+ye;S+=ye,Ee!==0&&R-Ee<ue.storage&&(S+=R-Ee),Z.__data=new Float32Array(ue.storage/Float32Array.BYTES_PER_ELEMENT),Z.__offset=S,S+=ue.storage}}}let _=S%R;return _>0&&(S+=R-_),b.__size=S,b.__cache={},this}function g(b){let A={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(A.boundary=4,A.storage=4):b.isVector2?(A.boundary=8,A.storage=8):b.isVector3||b.isColor?(A.boundary=16,A.storage=12):b.isVector4?(A.boundary=16,A.storage=16):b.isMatrix3?(A.boundary=48,A.storage=48):b.isMatrix4?(A.boundary=64,A.storage=64):b.isTexture?xe("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(b)?(A.boundary=16,A.storage=b.byteLength):xe("WebGLRenderer: Unsupported uniform value type.",b),A}function w(b){let A=b.target;A.removeEventListener("dispose",w);let S=o.indexOf(A.__bindingPointIndex);o.splice(S,1),n.deleteBuffer(s[A.id]),delete s[A.id],delete r[A.id]}function E(){for(let b in s)n.deleteBuffer(s[b]);o=[],s={},r={}}return{bind:l,update:c,dispose:E}}function C2(){return vs===null&&(vs=new Di(R2,16,16,Nn,Wt),vs.name="DFG_LUT",vs.minFilter=bt,vs.magFilter=bt,vs.wrapS=ii,vs.wrapT=ii,vs.generateMipmaps=!1,vs.needsUpdate=!0),vs}var WA,$A,qA,XA,YA,jA,ZA,KA,JA,QA,eE,tE,nE,iE,sE,rE,oE,aE,lE,cE,uE,hE,dE,fE,pE,mE,gE,xE,yE,_E,vE,bE,TE,SE,ME,wE,AE,EE,RE,CE,NE,PE,FE,IE,DE,LE,UE,BE,OE,VE,kE,zE,GE,HE,WE,$E,qE,XE,YE,jE,ZE,KE,JE,QE,eR,tR,nR,iR,sR,rR,oR,aR,lR,cR,uR,hR,dR,fR,pR,mR,gR,xR,yR,_R,vR,bR,TR,SR,MR,wR,AR,ER,RR,CR,NR,PR,FR,IR,DR,LR,UR,BR,OR,VR,kR,zR,GR,HR,WR,$R,qR,XR,YR,jR,ZR,KR,JR,QR,eC,tC,nC,iC,sC,rC,oC,aC,lC,cC,uC,hC,dC,fC,pC,mC,gC,xC,yC,_C,vC,bC,TC,SC,pt,Ce,bs,uh,MC,R_,Cr,r_,uo,NC,uc,o_,Wp,$p,qp,Xp,PC,dh,fh,GC,C_,Zp,N_,P_,F_,u_,h_,d_,f_,p_,Kp,Jp,Qp,Yp,va,PN,FN,x_,UN,hh,GN,HN,$N,XN,jN,KN,QN,i2,tm,nm,h2,m2,g2,x2,y2,A_,hc,jp,S2,M2,im,sm,w2,I_,R2,vs,ph,Ts=mi(()=>{ch();ch();WA=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,$A=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,qA=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,XA=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,YA=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,jA=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,ZA=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,KA=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,JA=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,QA=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,eE=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,tE=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,nE=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iE=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,sE=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,rE=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,oE=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,aE=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,lE=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,cE=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,uE=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,hE=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,dE=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,fE=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,pE=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,mE=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,gE=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,xE=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,yE=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,_E=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,vE="gl_FragColor = linearToOutputTexel( gl_FragColor );",bE=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,TE=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,SE=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,ME=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,wE=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,AE=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,EE=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,RE=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,CE=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,NE=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,PE=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,FE=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,IE=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,DE=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,LE=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,UE=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,BE=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,OE=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,VE=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,kE=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,zE=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,GE=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,HE=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,WE=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,$E=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,qE=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,XE=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,YE=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,jE=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ZE=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,KE=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,JE=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,QE=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,eR=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,tR=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,nR=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,iR=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,sR=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,rR=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,oR=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,aR=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,lR=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,cR=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,uR=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,hR=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,dR=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,fR=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,pR=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,mR=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,gR=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,xR=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,yR=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,_R=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,vR=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,bR=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,TR=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,SR=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,MR=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,wR=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,AR=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,ER=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,RR=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,CR=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,NR=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,PR=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,FR=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,IR=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,DR=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,LR=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,UR=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,BR=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,OR=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,VR=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,kR=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,zR=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,GR=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,HR=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,WR=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,$R=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,qR=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,XR=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,YR=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,jR=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ZR=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,KR=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,JR=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,QR=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,eC=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,tC=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,nC=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,iC=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sC=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,rC=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,oC=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,aC=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,lC=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,cC=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,uC=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,hC=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,dC=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,fC=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,pC=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,mC=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,gC=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,xC=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,yC=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,_C=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,vC=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,bC=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,TC=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,SC=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,pt={alphahash_fragment:WA,alphahash_pars_fragment:$A,alphamap_fragment:qA,alphamap_pars_fragment:XA,alphatest_fragment:YA,alphatest_pars_fragment:jA,aomap_fragment:ZA,aomap_pars_fragment:KA,batching_pars_vertex:JA,batching_vertex:QA,begin_vertex:eE,beginnormal_vertex:tE,bsdfs:nE,iridescence_fragment:iE,bumpmap_pars_fragment:sE,clipping_planes_fragment:rE,clipping_planes_pars_fragment:oE,clipping_planes_pars_vertex:aE,clipping_planes_vertex:lE,color_fragment:cE,color_pars_fragment:uE,color_pars_vertex:hE,color_vertex:dE,common:fE,cube_uv_reflection_fragment:pE,defaultnormal_vertex:mE,displacementmap_pars_vertex:gE,displacementmap_vertex:xE,emissivemap_fragment:yE,emissivemap_pars_fragment:_E,colorspace_fragment:vE,colorspace_pars_fragment:bE,envmap_fragment:TE,envmap_common_pars_fragment:SE,envmap_pars_fragment:ME,envmap_pars_vertex:wE,envmap_physical_pars_fragment:UE,envmap_vertex:AE,fog_vertex:EE,fog_pars_vertex:RE,fog_fragment:CE,fog_pars_fragment:NE,gradientmap_pars_fragment:PE,lightmap_pars_fragment:FE,lights_lambert_fragment:IE,lights_lambert_pars_fragment:DE,lights_pars_begin:LE,lights_toon_fragment:BE,lights_toon_pars_fragment:OE,lights_phong_fragment:VE,lights_phong_pars_fragment:kE,lights_physical_fragment:zE,lights_physical_pars_fragment:GE,lights_fragment_begin:HE,lights_fragment_maps:WE,lights_fragment_end:$E,lightprobes_pars_fragment:qE,logdepthbuf_fragment:XE,logdepthbuf_pars_fragment:YE,logdepthbuf_pars_vertex:jE,logdepthbuf_vertex:ZE,map_fragment:KE,map_pars_fragment:JE,map_particle_fragment:QE,map_particle_pars_fragment:eR,metalnessmap_fragment:tR,metalnessmap_pars_fragment:nR,morphinstance_vertex:iR,morphcolor_vertex:sR,morphnormal_vertex:rR,morphtarget_pars_vertex:oR,morphtarget_vertex:aR,normal_fragment_begin:lR,normal_fragment_maps:cR,normal_pars_fragment:uR,normal_pars_vertex:hR,normal_vertex:dR,normalmap_pars_fragment:fR,clearcoat_normal_fragment_begin:pR,clearcoat_normal_fragment_maps:mR,clearcoat_pars_fragment:gR,iridescence_pars_fragment:xR,opaque_fragment:yR,packing:_R,premultiplied_alpha_fragment:vR,project_vertex:bR,dithering_fragment:TR,dithering_pars_fragment:SR,roughnessmap_fragment:MR,roughnessmap_pars_fragment:wR,shadowmap_pars_fragment:AR,shadowmap_pars_vertex:ER,shadowmap_vertex:RR,shadowmask_pars_fragment:CR,skinbase_vertex:NR,skinning_pars_vertex:PR,skinning_vertex:FR,skinnormal_vertex:IR,specularmap_fragment:DR,specularmap_pars_fragment:LR,tonemapping_fragment:UR,tonemapping_pars_fragment:BR,transmission_fragment:OR,transmission_pars_fragment:VR,uv_pars_fragment:kR,uv_pars_vertex:zR,uv_vertex:GR,worldpos_vertex:HR,background_vert:WR,background_frag:$R,backgroundCube_vert:qR,backgroundCube_frag:XR,cube_vert:YR,cube_frag:jR,depth_vert:ZR,depth_frag:KR,distance_vert:JR,distance_frag:QR,equirect_vert:eC,equirect_frag:tC,linedashed_vert:nC,linedashed_frag:iC,meshbasic_vert:sC,meshbasic_frag:rC,meshlambert_vert:oC,meshlambert_frag:aC,meshmatcap_vert:lC,meshmatcap_frag:cC,meshnormal_vert:uC,meshnormal_frag:hC,meshphong_vert:dC,meshphong_frag:fC,meshphysical_vert:pC,meshphysical_frag:mC,meshtoon_vert:gC,meshtoon_frag:xC,points_vert:yC,points_frag:_C,shadow_vert:vC,shadow_frag:bC,sprite_vert:TC,sprite_frag:SC},Ce={common:{diffuse:{value:new rt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ze},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ze}},envmap:{envMap:{value:null},envMapRotation:{value:new ze},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ze}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ze}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ze},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ze},normalScale:{value:new Je(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ze},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ze}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ze}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ze}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new rt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new D},probesMax:{value:new D},probesResolution:{value:new D}},points:{diffuse:{value:new rt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0},uvTransform:{value:new ze}},sprite:{diffuse:{value:new rt(16777215)},opacity:{value:1},center:{value:new Je(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ze},alphaMap:{value:null},alphaMapTransform:{value:new ze},alphaTest:{value:0}}},bs={basic:{uniforms:On([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.fog]),vertexShader:pt.meshbasic_vert,fragmentShader:pt.meshbasic_frag},lambert:{uniforms:On([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,Ce.lights,{emissive:{value:new rt(0)},envMapIntensity:{value:1}}]),vertexShader:pt.meshlambert_vert,fragmentShader:pt.meshlambert_frag},phong:{uniforms:On([Ce.common,Ce.specularmap,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,Ce.lights,{emissive:{value:new rt(0)},specular:{value:new rt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:pt.meshphong_vert,fragmentShader:pt.meshphong_frag},standard:{uniforms:On([Ce.common,Ce.envmap,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.roughnessmap,Ce.metalnessmap,Ce.fog,Ce.lights,{emissive:{value:new rt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:pt.meshphysical_vert,fragmentShader:pt.meshphysical_frag},toon:{uniforms:On([Ce.common,Ce.aomap,Ce.lightmap,Ce.emissivemap,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.gradientmap,Ce.fog,Ce.lights,{emissive:{value:new rt(0)}}]),vertexShader:pt.meshtoon_vert,fragmentShader:pt.meshtoon_frag},matcap:{uniforms:On([Ce.common,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,Ce.fog,{matcap:{value:null}}]),vertexShader:pt.meshmatcap_vert,fragmentShader:pt.meshmatcap_frag},points:{uniforms:On([Ce.points,Ce.fog]),vertexShader:pt.points_vert,fragmentShader:pt.points_frag},dashed:{uniforms:On([Ce.common,Ce.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:pt.linedashed_vert,fragmentShader:pt.linedashed_frag},depth:{uniforms:On([Ce.common,Ce.displacementmap]),vertexShader:pt.depth_vert,fragmentShader:pt.depth_frag},normal:{uniforms:On([Ce.common,Ce.bumpmap,Ce.normalmap,Ce.displacementmap,{opacity:{value:1}}]),vertexShader:pt.meshnormal_vert,fragmentShader:pt.meshnormal_frag},sprite:{uniforms:On([Ce.sprite,Ce.fog]),vertexShader:pt.sprite_vert,fragmentShader:pt.sprite_frag},background:{uniforms:{uvTransform:{value:new ze},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:pt.background_vert,fragmentShader:pt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ze}},vertexShader:pt.backgroundCube_vert,fragmentShader:pt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:pt.cube_vert,fragmentShader:pt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:pt.equirect_vert,fragmentShader:pt.equirect_frag},distance:{uniforms:On([Ce.common,Ce.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:pt.distance_vert,fragmentShader:pt.distance_frag},shadow:{uniforms:On([Ce.lights,Ce.fog,{color:{value:new rt(0)},opacity:{value:1}}]),vertexShader:pt.shadow_vert,fragmentShader:pt.shadow_frag}};bs.physical={uniforms:On([bs.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ze},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ze},clearcoatNormalScale:{value:new Je(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ze},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ze},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ze},sheen:{value:0},sheenColor:{value:new rt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ze},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ze},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ze},transmissionSamplerSize:{value:new Je},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ze},attenuationDistance:{value:0},attenuationColor:{value:new rt(0)},specularColor:{value:new rt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ze},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ze},anisotropyVector:{value:new Je},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ze}}]),vertexShader:pt.meshphysical_vert,fragmentShader:pt.meshphysical_frag};uh={r:0,b:0,g:0},MC=new Qe,R_=new ze;R_.set(-1,0,0,0,1,0,0,0,1);Cr=4,r_=[.125,.215,.35,.446,.526,.582],uo=20,NC=256,uc=new oi,o_=new rt,Wp=null,$p=0,qp=0,Xp=!1,PC=new D,dh=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(e,t=0,i=.1,s=100,r={}){let{size:o=256,position:a=PC}=r;Wp=this._renderer.getRenderTarget(),$p=this._renderer.getActiveCubeFace(),qp=this._renderer.getActiveMipmapLevel(),Xp=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,i,s,l,a),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=c_(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=l_(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(Wp,$p,qp),this._renderer.xr.enabled=Xp,e.scissorTest=!1,_a(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===Li||e.mapping===es?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Wp=this._renderer.getRenderTarget(),$p=this._renderer.getActiveCubeFace(),qp=this._renderer.getActiveMipmapLevel(),Xp=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let i=t||this._allocateTargets();return this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,i={magFilter:bt,minFilter:bt,generateMipmaps:!1,type:Wt,format:An,colorSpace:_r,depthBuffer:!1},s=a_(e,t,i);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=a_(e,t,i);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=FC(r)),this._blurMaterial=DC(r,e,t),this._ggxMaterial=IC(r,e,t)}return s}_compileMaterial(e){let t=new ln(new ri,e);this._renderer.compile(t,uc)}_sceneToCubeUV(e,t,i,s,r){let l=new Mn(90,1,t,i),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],d=this._renderer,h=d.autoClear,f=d.toneMapping;d.getClearColor(o_),d.toneMapping=jn,d.autoClear=!1,d.state.buffers.depth.getReversed()&&(d.setRenderTarget(s),d.clearDepth(),d.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new ln(new Mr,new to({name:"PMREM.Background",side:Qt,depthWrite:!1,depthTest:!1})));let y=this._backgroundBox,x=y.material,g=!1,w=e.background;w?w.isColor&&(x.color.copy(w),e.background=null,g=!0):(x.color.copy(o_),g=!0);for(let E=0;E<6;E++){let b=E%3;b===0?(l.up.set(0,c[E],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+u[E],r.y,r.z)):b===1?(l.up.set(0,0,c[E]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+u[E],r.z)):(l.up.set(0,c[E],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+u[E]));let A=this._cubeSize;_a(s,b*A,E>2?A:0,A,A),d.setRenderTarget(s),g&&d.render(y,l),d.render(e,l)}d.toneMapping=f,d.autoClear=h,e.background=w}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===Li||e.mapping===es;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=c_()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=l_());let r=s?this._cubemapMaterial:this._equirectMaterial,o=this._lodMeshes[0];o.material=r;let a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;_a(t,0,0,3*l,2*l),i.setRenderTarget(t),i.render(o,uc)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget,o=this._ggxMaterial,a=this._lodMeshes[i];a.material=o;let l=o.uniforms,c=i/(this._lodMeshes.length-1),u=t/(this._lodMeshes.length-1),d=Math.sqrt(c*c-u*u),h=0+c*1.25,f=d*h,{_lodMax:m}=this,y=this._sizeLods[i],x=3*y*(i>m-Cr?i-m+Cr:0),g=4*(this._cubeSize-y);l.envMap.value=e.texture,l.roughness.value=f,l.mipInt.value=m-t,_a(r,x,g,3*y,2*y),s.setRenderTarget(r),s.render(a,uc),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=m-i,_a(e,x,g,3*y,2*y),s.setRenderTarget(e),s.render(a,uc)}_blur(e,t,i,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,i,s,"latitudinal",r),this._halfBlur(o,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&Te("blur direction must be either latitudinal or longitudinal!");let u=3,d=this._lodMeshes[s];d.material=c;let h=c.uniforms,f=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*uo-1),y=r/m,x=isFinite(r)?1+Math.floor(u*y):uo;x>uo&&xe(`sigmaRadians, ${r}, is too large and will clip, as it requested ${x} samples when the maximum is set to ${uo}`);let g=[],w=0;for(let R=0;R<uo;++R){let _=R/y,C=Math.exp(-_*_/2);g.push(C),R===0?w+=C:R<x&&(w+=2*C)}for(let R=0;R<g.length;R++)g[R]=g[R]/w;h.envMap.value=e.texture,h.samples.value=x,h.weights.value=g,h.latitudinal.value=o==="latitudinal",a&&(h.poleAxis.value=a);let{_lodMax:E}=this;h.dTheta.value=m,h.mipInt.value=E-i;let b=this._sizeLods[s],A=3*b*(s>E-Cr?s-E+Cr:0),S=4*(this._cubeSize-b);_a(t,A,S,3*b,2*b),l.setRenderTarget(t),l.render(d,uc)}};fh=class extends qn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let i={width:e,height:e,depth:1},s=[i,i,i,i,i,i];this.texture=new no(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Mr(5,5,5),r=new Yn({name:"CubemapFromEquirect",uniforms:co(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Qt,blending:ai});r.uniforms.tEquirect.value=t;let o=new ln(s,r),a=t.minFilter;return t.minFilter===li&&(t.minFilter=bt),new _l(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,i=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,i,s);e.setRenderTarget(r)}};GC={[Hu]:"LINEAR_TONE_MAPPING",[Wu]:"REINHARD_TONE_MAPPING",[$u]:"CINEON_TONE_MAPPING",[ua]:"ACES_FILMIC_TONE_MAPPING",[qu]:"AGX_TONE_MAPPING",[Xu]:"NEUTRAL_TONE_MAPPING",[Rp]:"CUSTOM_TONE_MAPPING"};C_=new wn,Zp=new Xn(1,1),N_=new Jr,P_=new Qr,F_=new no,u_=[],h_=[],d_=new Float32Array(16),f_=new Float32Array(9),p_=new Float32Array(4);Kp=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.setValue=cN(t.type)}},Jp=class{constructor(e,t,i){this.id=e,this.addr=i,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=CN(t.type)}},Qp=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,i){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],i)}}},Yp=/(\w+)(\])?(\[|\.)?/g;va=class{constructor(e,t){this.seq=[],this.map={};let i=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);NN(a,l,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,i,s){let r=this.map[t];r!==void 0&&r.setValue(e,i,s)}setOptional(e,t,i){let s=t[i];s!==void 0&&this.setValue(e,i,s)}static upload(e,t,i,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let i=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&i.push(o)}return i}};PN=37297,FN=0;x_=new ze;UN={[Hu]:"Linear",[Wu]:"Reinhard",[$u]:"Cineon",[ua]:"ACESFilmic",[qu]:"AgX",[Xu]:"Neutral",[Rp]:"Custom"};hh=new D;GN=/^[ \t]*#include +<([\w\d./]+)>/gm;HN=new Map;$N=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;XN={[io]:"SHADOWMAP_TYPE_PCF",[Qi]:"SHADOWMAP_TYPE_VSM"};jN={[Li]:"ENVMAP_TYPE_CUBE",[es]:"ENVMAP_TYPE_CUBE",[Rr]:"ENVMAP_TYPE_CUBE_UV"};KN={[es]:"ENVMAP_MODE_REFRACTION"};QN={[Gu]:"ENVMAP_BLENDING_MULTIPLY",[Ap]:"ENVMAP_BLENDING_MIX",[Ep]:"ENVMAP_BLENDING_ADD"};i2=0,tm=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,i){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(i)===!1&&(s.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let i of t)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,i=t.get(e);return i===void 0&&(i=new Set,t.set(e,i)),i}_getShaderStage(e){let t=this.shaderCache,i=t.get(e);return i===void 0&&(i=new nm(e),t.set(e,i)),i}},nm=class{constructor(e){this.id=i2++,this.code=e,this.usedTimes=0}};h2=0;m2=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,g2=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,x2=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],y2=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],A_=new Qe,hc=new D,jp=new D;S2=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,M2=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,im=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let i=new ml(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,i=new Yn({vertexShader:S2,fragmentShader:M2,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ln(new xs(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},sm=class extends yi{constructor(e,t){super();let i=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,u=null,d=null,h=null,f=null,m=null,y=typeof XRWebGLBinding<"u",x=new im,g={},w=t.getContextAttributes(),E=null,b=null,A=[],S=[],R=new Je,_=null,C=new Mn;C.viewport=new He;let T=new Mn;T.viewport=new He;let I=[C,T],L=new vl,$=null,Z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ie){let he=A[ie];return he===void 0&&(he=new eo,A[ie]=he),he.getTargetRaySpace()},this.getControllerGrip=function(ie){let he=A[ie];return he===void 0&&(he=new eo,A[ie]=he),he.getGripSpace()},this.getHand=function(ie){let he=A[ie];return he===void 0&&(he=new eo,A[ie]=he),he.getHandSpace()};function k(ie){let he=S.indexOf(ie.inputSource);if(he===-1)return;let W=A[he];W!==void 0&&(W.update(ie.inputSource,ie.frame,c||o),W.dispatchEvent({type:ie.type,data:ie.inputSource}))}function Y(){s.removeEventListener("select",k),s.removeEventListener("selectstart",k),s.removeEventListener("selectend",k),s.removeEventListener("squeeze",k),s.removeEventListener("squeezestart",k),s.removeEventListener("squeezeend",k),s.removeEventListener("end",Y),s.removeEventListener("inputsourceschange",j);for(let ie=0;ie<A.length;ie++){let he=S[ie];he!==null&&(S[ie]=null,A[ie].disconnect(he))}$=null,Z=null,x.reset();for(let ie in g)delete g[ie];e.setRenderTarget(E),f=null,h=null,d=null,s=null,b=null,ft.stop(),i.isPresenting=!1,e.setPixelRatio(_),e.setSize(R.width,R.height,!1),i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ie){r=ie,i.isPresenting===!0&&xe("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ie){a=ie,i.isPresenting===!0&&xe("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(ie){c=ie},this.getBaseLayer=function(){return h!==null?h:f},this.getBinding=function(){return d===null&&y&&(d=new XRWebGLBinding(s,t)),d},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(ie){if(s=ie,s!==null){if(E=e.getRenderTarget(),s.addEventListener("select",k),s.addEventListener("selectstart",k),s.addEventListener("selectend",k),s.addEventListener("squeeze",k),s.addEventListener("squeezestart",k),s.addEventListener("squeezeend",k),s.addEventListener("end",Y),s.addEventListener("inputsourceschange",j),w.xrCompatible!==!0&&await t.makeXRCompatible(),_=e.getPixelRatio(),e.getSize(R),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let W=null,je=null,le=null;w.depth&&(le=w.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,W=w.stencil?js:Ki,je=w.stencil?ro:bi);let me={colorFormat:t.RGBA8,depthFormat:le,scaleFactor:r};d=this.getBinding(),h=d.createProjectionLayer(me),s.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),b=new qn(h.textureWidth,h.textureHeight,{format:An,type:ci,depthTexture:new Xn(h.textureWidth,h.textureHeight,je,void 0,void 0,void 0,void 0,void 0,void 0,W),stencilBuffer:w.stencil,colorSpace:e.outputColorSpace,samples:w.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{let W={antialias:w.antialias,alpha:!0,depth:w.depth,stencil:w.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(s,t,W),s.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),b=new qn(f.framebufferWidth,f.framebufferHeight,{format:An,type:ci,colorSpace:e.outputColorSpace,stencilBuffer:w.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),ft.setContext(s),ft.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function j(ie){for(let he=0;he<ie.removed.length;he++){let W=ie.removed[he],je=S.indexOf(W);je>=0&&(S[je]=null,A[je].disconnect(W))}for(let he=0;he<ie.added.length;he++){let W=ie.added[he],je=S.indexOf(W);if(je===-1){for(let me=0;me<A.length;me++)if(me>=S.length){S.push(W),je=me;break}else if(S[me]===null){S[me]=W,je=me;break}if(je===-1)break}let le=A[je];le&&le.connect(W)}}let te=new D,ue=new D;function pe(ie,he,W){te.setFromMatrixPosition(he.matrixWorld),ue.setFromMatrixPosition(W.matrixWorld);let je=te.distanceTo(ue),le=he.projectionMatrix.elements,me=W.projectionMatrix.elements,ot=le[14]/(le[10]-1),tt=le[14]/(le[10]+1),lt=(le[9]+1)/le[5],De=(le[9]-1)/le[5],qe=(le[8]-1)/le[0],mt=(me[8]+1)/me[0],Bt=ot*qe,Ot=ot*mt,sn=je/(-qe+mt),Vt=sn*-qe;if(he.matrixWorld.decompose(ie.position,ie.quaternion,ie.scale),ie.translateX(Vt),ie.translateZ(sn),ie.matrixWorld.compose(ie.position,ie.quaternion,ie.scale),ie.matrixWorldInverse.copy(ie.matrixWorld).invert(),le[10]===-1)ie.projectionMatrix.copy(he.projectionMatrix),ie.projectionMatrixInverse.copy(he.projectionMatrixInverse);else{let jt=ot+sn,O=tt+sn,ni=Bt-Vt,At=Ot+(je-Vt),P=lt*tt/O*jt,v=De*tt/O*jt;ie.projectionMatrix.makePerspective(ni,At,P,v,jt,O),ie.projectionMatrixInverse.copy(ie.projectionMatrix).invert()}}function ye(ie,he){he===null?ie.matrixWorld.copy(ie.matrix):ie.matrixWorld.multiplyMatrices(he.matrixWorld,ie.matrix),ie.matrixWorldInverse.copy(ie.matrixWorld).invert()}this.updateCamera=function(ie){if(s===null)return;let he=ie.near,W=ie.far;x.texture!==null&&(x.depthNear>0&&(he=x.depthNear),x.depthFar>0&&(W=x.depthFar)),L.near=T.near=C.near=he,L.far=T.far=C.far=W,($!==L.near||Z!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),$=L.near,Z=L.far),L.layers.mask=ie.layers.mask|6,C.layers.mask=L.layers.mask&-5,T.layers.mask=L.layers.mask&-3;let je=ie.parent,le=L.cameras;ye(L,je);for(let me=0;me<le.length;me++)ye(le[me],je);le.length===2?pe(L,C,T):L.projectionMatrix.copy(C.projectionMatrix),Ee(ie,L,je)};function Ee(ie,he,W){W===null?ie.matrix.copy(he.matrixWorld):(ie.matrix.copy(W.matrixWorld),ie.matrix.invert(),ie.matrix.multiply(he.matrixWorld)),ie.matrix.decompose(ie.position,ie.quaternion,ie.scale),ie.updateMatrixWorld(!0),ie.projectionMatrix.copy(he.projectionMatrix),ie.projectionMatrixInverse.copy(he.projectionMatrixInverse),ie.isPerspectiveCamera&&(ie.fov=Kr*2*Math.atan(1/ie.projectionMatrix.elements[5]),ie.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(h===null&&f===null))return l},this.setFoveation=function(ie){l=ie,h!==null&&(h.fixedFoveation=ie),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=ie)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(L)},this.getCameraTexture=function(ie){return g[ie]};let at=null;function dt(ie,he){if(u=he.getViewerPose(c||o),m=he,u!==null){let W=u.views;f!==null&&(e.setRenderTargetFramebuffer(b,f.framebuffer),e.setRenderTarget(b));let je=!1;W.length!==L.cameras.length&&(L.cameras.length=0,je=!0);for(let tt=0;tt<W.length;tt++){let lt=W[tt],De=null;if(f!==null)De=f.getViewport(lt);else{let mt=d.getViewSubImage(h,lt);De=mt.viewport,tt===0&&(e.setRenderTargetTextures(b,mt.colorTexture,mt.depthStencilTexture),e.setRenderTarget(b))}let qe=I[tt];qe===void 0&&(qe=new Mn,qe.layers.enable(tt),qe.viewport=new He,I[tt]=qe),qe.matrix.fromArray(lt.transform.matrix),qe.matrix.decompose(qe.position,qe.quaternion,qe.scale),qe.projectionMatrix.fromArray(lt.projectionMatrix),qe.projectionMatrixInverse.copy(qe.projectionMatrix).invert(),qe.viewport.set(De.x,De.y,De.width,De.height),tt===0&&(L.matrix.copy(qe.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),je===!0&&L.cameras.push(qe)}let le=s.enabledFeatures;if(le&&le.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){d=i.getBinding();let tt=d.getDepthInformation(W[0]);tt&&tt.isValid&&tt.texture&&x.init(tt,s.renderState)}if(le&&le.includes("camera-access")&&y){e.state.unbindTexture(),d=i.getBinding();for(let tt=0;tt<W.length;tt++){let lt=W[tt].camera;if(lt){let De=g[lt];De||(De=new ml,g[lt]=De);let qe=d.getCameraImage(lt);De.sourceTexture=qe}}}}for(let W=0;W<A.length;W++){let je=S[W],le=A[W];je!==null&&le!==void 0&&le.update(je,he,c||o)}at&&at(ie,he),he.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:he}),m=null}let ft=new E_;ft.setAnimationLoop(dt),this.setAnimationLoop=function(ie){at=ie},this.dispose=function(){}}},w2=new Qe,I_=new ze;I_.set(-1,0,0,0,1,0,0,0,1);R2=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),vs=null;ph=class{constructor(e={}){let{canvas:t=Ip(),context:i=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:d=!1,reversedDepthBuffer:h=!1,outputBufferType:f=ci}=e;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=o;let y=f,x=new Set([Pl,Nl,Cl]),g=new Set([ci,bi,so,ro,El,Rl]),w=new Uint32Array(4),E=new Int32Array(4),b=new D,A=null,S=null,R=[],_=[],C=null;this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=jn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,I=!1,L=null,$=null,Z=null,k=null;this._outputColorSpace=Un;let Y=0,j=0,te=null,ue=-1,pe=null,ye=new He,Ee=new He,at=null,dt=new rt(0),ft=0,ie=t.width,he=t.height,W=1,je=null,le=null,me=new He(0,0,ie,he),ot=new He(0,0,ie,he),tt=!1,lt=new aa,De=!1,qe=!1,mt=new Qe,Bt=new D,Ot=new He,sn={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Vt=!1;function jt(){return te===null?W:1}let O=i;function ni(M,z){return t.getContext(M,z)}try{let M={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:d};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"185"}`),t.addEventListener("webglcontextlost",Kt,!1),t.addEventListener("webglcontextrestored",kt,!1),t.addEventListener("webglcontextcreationerror",us,!1),O===null){let z="webgl2";if(O=ni(z,M),O===null)throw ni(z)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}}catch(M){throw Te("WebGLRenderer: "+M.message),M}let At,P,v,G,K,ee,ge,be,ne,re,Se,Xe,Re,Me,Ke,nt,ct,B,ve,se,we,Fe,de;function We(){At=new UC(O),At.init(),we=new T2(O,At),P=new RC(O,At,e,we),v=new v2(O,At),P.reversedDepthBuffer&&h&&v.buffers.depth.setReversed(!0),$=O.createFramebuffer(),Z=O.createFramebuffer(),k=O.createFramebuffer(),G=new VC(O),K=new o2,ee=new b2(O,At,v,K,P,we,G),ge=new LC(T),be=new HA(O),Fe=new AC(O,be),ne=new BC(O,be,G,Fe),re=new zC(O,ne,be,Fe,G),B=new kC(O,P,ee),Ke=new CC(K),Se=new r2(T,ge,At,P,Fe,Ke),Xe=new A2(T,K),Re=new l2,Me=new p2(At),ct=new wC(T,ge,v,re,m,l),nt=new _2(T,re,P),de=new E2(O,G,P,v),ve=new EC(O,At,G),se=new OC(O,At,G),G.programs=Se.programs,T.capabilities=P,T.extensions=At,T.properties=K,T.renderLists=Re,T.shadowMap=nt,T.state=v,T.info=G}We(),y!==ci&&(C=new HC(y,t.width,t.height,a,s,r));let ke=new sm(T,O);this.xr=ke,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let M=At.get("WEBGL_lose_context");M&&M.loseContext()},this.forceContextRestore=function(){let M=At.get("WEBGL_lose_context");M&&M.restoreContext()},this.getPixelRatio=function(){return W},this.setPixelRatio=function(M){M!==void 0&&(W=M,this.setSize(ie,he,!1))},this.getSize=function(M){return M.set(ie,he)},this.setSize=function(M,z,Q=!0){if(ke.isPresenting){xe("WebGLRenderer: Can't change size while VR device is presenting.");return}ie=M,he=z,t.width=Math.floor(M*W),t.height=Math.floor(z*W),Q===!0&&(t.style.width=M+"px",t.style.height=z+"px"),C!==null&&C.setSize(t.width,t.height),this.setViewport(0,0,M,z)},this.getDrawingBufferSize=function(M){return M.set(ie*W,he*W).floor()},this.setDrawingBufferSize=function(M,z,Q){ie=M,he=z,W=Q,t.width=Math.floor(M*Q),t.height=Math.floor(z*Q),this.setViewport(0,0,M,z)},this.setEffects=function(M){if(y===ci){Te("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(M){for(let z=0;z<M.length;z++)if(M[z].isOutputPass===!0){xe("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(M||[])},this.getCurrentViewport=function(M){return M.copy(ye)},this.getViewport=function(M){return M.copy(me)},this.setViewport=function(M,z,Q,q){M.isVector4?me.set(M.x,M.y,M.z,M.w):me.set(M,z,Q,q),v.viewport(ye.copy(me).multiplyScalar(W).round())},this.getScissor=function(M){return M.copy(ot)},this.setScissor=function(M,z,Q,q){M.isVector4?ot.set(M.x,M.y,M.z,M.w):ot.set(M,z,Q,q),v.scissor(Ee.copy(ot).multiplyScalar(W).round())},this.getScissorTest=function(){return tt},this.setScissorTest=function(M){v.setScissorTest(tt=M)},this.setOpaqueSort=function(M){je=M},this.setTransparentSort=function(M){le=M},this.getClearColor=function(M){return M.copy(ct.getClearColor())},this.setClearColor=function(){ct.setClearColor(...arguments)},this.getClearAlpha=function(){return ct.getClearAlpha()},this.setClearAlpha=function(){ct.setClearAlpha(...arguments)},this.clear=function(M=!0,z=!0,Q=!0){let q=0;if(M){let X=!1;if(te!==null){let Pe=te.texture.format;X=x.has(Pe)}if(X){let Pe=te.texture.type,Be=g.has(Pe),Ne=ct.getClearColor(),Ge=ct.getClearAlpha(),Ye=Ne.r,ut=Ne.g,gt=Ne.b;Be?(w[0]=Ye,w[1]=ut,w[2]=gt,w[3]=Ge,O.clearBufferuiv(O.COLOR,0,w)):(E[0]=Ye,E[1]=ut,E[2]=gt,E[3]=Ge,O.clearBufferiv(O.COLOR,0,E))}else q|=O.COLOR_BUFFER_BIT}z&&(q|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Q&&(q|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),q!==0&&O.clear(q)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(M){M.setRenderer(this),L=M},this.dispose=function(){t.removeEventListener("webglcontextlost",Kt,!1),t.removeEventListener("webglcontextrestored",kt,!1),t.removeEventListener("webglcontextcreationerror",us,!1),ct.dispose(),Re.dispose(),Me.dispose(),K.dispose(),ge.dispose(),re.dispose(),Fe.dispose(),de.dispose(),Se.dispose(),ke.dispose(),ke.removeEventListener("sessionstart",vy),ke.removeEventListener("sessionend",by),$r.stop()};function Kt(M){M.preventDefault(),Zr("WebGLRenderer: Context Lost."),I=!0}function kt(){Zr("WebGLRenderer: Context Restored."),I=!1;let M=G.autoReset,z=nt.enabled,Q=nt.autoUpdate,q=nt.needsUpdate,X=nt.type;We(),G.autoReset=M,nt.enabled=z,nt.autoUpdate=Q,nt.needsUpdate=q,nt.type=X}function us(M){Te("WebGLRenderer: A WebGL context could not be created. Reason: ",M.statusMessage)}function hs(M){let z=M.target;z.removeEventListener("dispose",hs),Xw(z)}function Xw(M){Yw(M),K.remove(M)}function Yw(M){let z=K.get(M).programs;z!==void 0&&(z.forEach(function(Q){Se.releaseProgram(Q)}),M.isShaderMaterial&&Se.releaseShaderCache(M))}this.renderBufferDirect=function(M,z,Q,q,X,Pe){z===null&&(z=sn);let Be=X.isMesh&&X.matrixWorld.determinantAffine()<0,Ne=Kw(M,z,Q,q,X);v.setMaterial(q,Be);let Ge=Q.index,Ye=1;if(q.wireframe===!0){if(Ge=ne.getWireframeAttribute(Q),Ge===void 0)return;Ye=2}let ut=Q.drawRange,gt=Q.attributes.position,Ze=ut.start*Ye,Pt=(ut.start+ut.count)*Ye;Pe!==null&&(Ze=Math.max(Ze,Pe.start*Ye),Pt=Math.min(Pt,(Pe.start+Pe.count)*Ye)),Ge!==null?(Ze=Math.max(Ze,0),Pt=Math.min(Pt,Ge.count)):gt!=null&&(Ze=Math.max(Ze,0),Pt=Math.min(Pt,gt.count));let rn=Pt-Ze;if(rn<0||rn===1/0)return;Fe.setup(X,q,Ne,Q,Ge);let Jt,It=ve;if(Ge!==null&&(Jt=be.get(Ge),It=se,It.setIndex(Jt)),X.isMesh)q.wireframe===!0?(v.setLineWidth(q.wireframeLinewidth*jt()),It.setMode(O.LINES)):It.setMode(O.TRIANGLES);else if(X.isLine){let In=q.linewidth;In===void 0&&(In=1),v.setLineWidth(In*jt()),X.isLineSegments?It.setMode(O.LINES):X.isLineLoop?It.setMode(O.LINE_LOOP):It.setMode(O.LINE_STRIP)}else X.isPoints?It.setMode(O.POINTS):X.isSprite&&It.setMode(O.TRIANGLES);if(X.isBatchedMesh)if(At.get("WEBGL_multi_draw"))It.renderMultiDraw(X._multiDrawStarts,X._multiDrawCounts,X._multiDrawCount);else{let In=X._multiDrawStarts,Ue=X._multiDrawCounts,pi=X._multiDrawCount,Tt=Ge?be.get(Ge).bytesPerElement:1,Ri=K.get(q).currentProgram.getUniforms();for(let ds=0;ds<pi;ds++)Ri.setValue(O,"_gl_DrawID",ds),It.render(In[ds]/Tt,Ue[ds])}else if(X.isInstancedMesh)It.renderInstances(Ze,rn,X.count);else if(Q.isInstancedBufferGeometry){let In=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,Ue=Math.min(Q.instanceCount,In);It.renderInstances(Ze,rn,Ue)}else It.render(Ze,rn)};function _y(M,z,Q){M.transparent===!0&&M.side===Bn&&M.forceSinglePass===!1?(M.side=Qt,M.needsUpdate=!0,Jc(M,z,Q),M.side=Pi,M.needsUpdate=!0,Jc(M,z,Q),M.side=Bn):Jc(M,z,Q)}this.compile=function(M,z,Q=null){Q===null&&(Q=M),S=Me.get(Q),S.init(z),_.push(S),Q.traverseVisible(function(X){X.isLight&&X.layers.test(z.layers)&&(S.pushLight(X),X.castShadow&&S.pushShadow(X))}),M!==Q&&M.traverseVisible(function(X){X.isLight&&X.layers.test(z.layers)&&(S.pushLight(X),X.castShadow&&S.pushShadow(X))}),S.setupLights();let q=new Set;return M.traverse(function(X){if(!(X.isMesh||X.isPoints||X.isLine||X.isSprite))return;let Pe=X.material;if(Pe)if(Array.isArray(Pe))for(let Be=0;Be<Pe.length;Be++){let Ne=Pe[Be];_y(Ne,Q,X),q.add(Ne)}else _y(Pe,Q,X),q.add(Pe)}),S=_.pop(),q},this.compileAsync=function(M,z,Q=null){let q=this.compile(M,z,Q);return new Promise(X=>{function Pe(){if(q.forEach(function(Be){K.get(Be).currentProgram.isReady()&&q.delete(Be)}),q.size===0){X(M);return}setTimeout(Pe,10)}At.get("KHR_parallel_shader_compile")!==null?Pe():setTimeout(Pe,10)})};let If=null;function jw(M){If&&If(M)}function vy(){$r.stop()}function by(){$r.start()}let $r=new E_;$r.setAnimationLoop(jw),typeof self<"u"&&$r.setContext(self),this.setAnimationLoop=function(M){If=M,ke.setAnimationLoop(M),M===null?$r.stop():$r.start()},ke.addEventListener("sessionstart",vy),ke.addEventListener("sessionend",by),this.render=function(M,z){if(z!==void 0&&z.isCamera!==!0){Te("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(I===!0)return;L!==null&&L.renderStart(M,z);let Q=ke.enabled===!0&&ke.isPresenting===!0,q=C!==null&&(te===null||Q)&&C.begin(T,te);if(M.matrixWorldAutoUpdate===!0&&M.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),ke.enabled===!0&&ke.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(ke.cameraAutoUpdate===!0&&ke.updateCamera(z),z=ke.getCamera()),M.isScene===!0&&M.onBeforeRender(T,M,z,te),S=Me.get(M,_.length),S.init(z),S.state.textureUnits=ee.getTextureUnits(),_.push(S),mt.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),lt.setFromProjectionMatrix(mt,Wn,z.reversedDepth),qe=this.localClippingEnabled,De=Ke.init(this.clippingPlanes,qe),A=Re.get(M,R.length),A.init(),R.push(A),ke.enabled===!0&&ke.isPresenting===!0){let Be=T.xr.getDepthSensingMesh();Be!==null&&Df(Be,z,-1/0,T.sortObjects)}Df(M,z,0,T.sortObjects),A.finish(),T.sortObjects===!0&&A.sort(je,le,z.reversedDepth),Vt=ke.enabled===!1||ke.isPresenting===!1||ke.hasDepthSensing()===!1,Vt&&ct.addToRenderList(A,M),this.info.render.frame++,this.info.autoReset===!0&&this.info.reset(),De===!0&&Ke.beginShadows();let X=S.state.shadowsArray;if(nt.render(X,M,z),De===!0&&Ke.endShadows(),(q&&C.hasRenderPass())===!1){let Be=A.opaque,Ne=A.transmissive;if(S.setupLights(),z.isArrayCamera){let Ge=z.cameras;if(Ne.length>0)for(let Ye=0,ut=Ge.length;Ye<ut;Ye++){let gt=Ge[Ye];Sy(Be,Ne,M,gt)}Vt&&ct.render(M);for(let Ye=0,ut=Ge.length;Ye<ut;Ye++){let gt=Ge[Ye];Ty(A,M,gt,gt.viewport)}}else Ne.length>0&&Sy(Be,Ne,M,z),Vt&&ct.render(M),Ty(A,M,z)}te!==null&&j===0&&(ee.updateMultisampleRenderTarget(te),ee.updateRenderTargetMipmap(te)),q&&C.end(T),M.isScene===!0&&M.onAfterRender(T,M,z),Fe.resetDefaultState(),ue=-1,pe=null,_.pop(),_.length>0?(S=_[_.length-1],ee.setTextureUnits(S.state.textureUnits),De===!0&&Ke.setGlobalState(T.clippingPlanes,S.state.camera)):S=null,R.pop(),R.length>0?A=R[R.length-1]:A=null,L!==null&&L.renderEnd()};function Df(M,z,Q,q){if(M.visible===!1)return;if(M.layers.test(z.layers)){if(M.isGroup)Q=M.renderOrder;else if(M.isLOD)M.autoUpdate===!0&&M.update(z);else if(M.isLightProbeGrid)S.pushLightProbeGrid(M);else if(M.isLight)S.pushLight(M),M.castShadow&&S.pushShadow(M);else if(M.isSprite){if(!M.frustumCulled||lt.intersectsSprite(M)){q&&Ot.setFromMatrixPosition(M.matrixWorld).applyMatrix4(mt);let Be=re.update(M),Ne=M.material;Ne.visible&&A.push(M,Be,Ne,Q,Ot.z,null)}}else if((M.isMesh||M.isLine||M.isPoints)&&(!M.frustumCulled||lt.intersectsObject(M))){let Be=re.update(M),Ne=M.material;if(q&&(M.boundingSphere!==void 0?(M.boundingSphere===null&&M.computeBoundingSphere(),Ot.copy(M.boundingSphere.center)):(Be.boundingSphere===null&&Be.computeBoundingSphere(),Ot.copy(Be.boundingSphere.center)),Ot.applyMatrix4(M.matrixWorld).applyMatrix4(mt)),Array.isArray(Ne)){let Ge=Be.groups;for(let Ye=0,ut=Ge.length;Ye<ut;Ye++){let gt=Ge[Ye],Ze=Ne[gt.materialIndex];Ze&&Ze.visible&&A.push(M,Be,Ze,Q,Ot.z,gt)}}else Ne.visible&&A.push(M,Be,Ne,Q,Ot.z,null)}}let Pe=M.children;for(let Be=0,Ne=Pe.length;Be<Ne;Be++)Df(Pe[Be],z,Q,q)}function Ty(M,z,Q,q){let{opaque:X,transmissive:Pe,transparent:Be}=M;S.setupLightsView(Q),De===!0&&Ke.setGlobalState(T.clippingPlanes,Q),q&&v.viewport(ye.copy(q)),X.length>0&&Kc(X,z,Q),Pe.length>0&&Kc(Pe,z,Q),Be.length>0&&Kc(Be,z,Q),v.buffers.depth.setTest(!0),v.buffers.depth.setMask(!0),v.buffers.color.setMask(!0),v.setPolygonOffset(!1)}function Sy(M,z,Q,q){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[q.id]===void 0){let Ze=At.has("EXT_color_buffer_half_float")||At.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[q.id]=new qn(1,1,{generateMipmaps:!0,type:Ze?Wt:ci,minFilter:li,samples:Math.max(4,P.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:st.workingColorSpace})}let Pe=S.state.transmissionRenderTarget[q.id],Be=q.viewport||ye;Pe.setSize(Be.z*T.transmissionResolutionScale,Be.w*T.transmissionResolutionScale);let Ne=T.getRenderTarget(),Ge=T.getActiveCubeFace(),Ye=T.getActiveMipmapLevel();T.setRenderTarget(Pe),T.getClearColor(dt),ft=T.getClearAlpha(),ft<1&&T.setClearColor(16777215,.5),T.clear(),Vt&&ct.render(Q);let ut=T.toneMapping;T.toneMapping=jn;let gt=q.viewport;if(q.viewport!==void 0&&(q.viewport=void 0),S.setupLightsView(q),De===!0&&Ke.setGlobalState(T.clippingPlanes,q),Kc(M,Q,q),ee.updateMultisampleRenderTarget(Pe),ee.updateRenderTargetMipmap(Pe),At.has("WEBGL_multisampled_render_to_texture")===!1){let Ze=!1;for(let Pt=0,rn=z.length;Pt<rn;Pt++){let Jt=z[Pt],{object:It,geometry:In,material:Ue,group:pi}=Jt;if(Ue.side===Bn&&It.layers.test(q.layers)){let Tt=Ue.side;Ue.side=Qt,Ue.needsUpdate=!0,My(It,Q,q,In,Ue,pi),Ue.side=Tt,Ue.needsUpdate=!0,Ze=!0}}Ze===!0&&(ee.updateMultisampleRenderTarget(Pe),ee.updateRenderTargetMipmap(Pe))}T.setRenderTarget(Ne,Ge,Ye),T.setClearColor(dt,ft),gt!==void 0&&(q.viewport=gt),T.toneMapping=ut}function Kc(M,z,Q){let q=z.isScene===!0?z.overrideMaterial:null;for(let X=0,Pe=M.length;X<Pe;X++){let Be=M[X],{object:Ne,geometry:Ge,group:Ye}=Be,ut=Be.material;ut.allowOverride===!0&&q!==null&&(ut=q),Ne.layers.test(Q.layers)&&My(Ne,z,Q,Ge,ut,Ye)}}function My(M,z,Q,q,X,Pe){M.onBeforeRender(T,z,Q,q,X,Pe),M.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,M.matrixWorld),M.normalMatrix.getNormalMatrix(M.modelViewMatrix),X.onBeforeRender(T,z,Q,q,M,Pe),X.transparent===!0&&X.side===Bn&&X.forceSinglePass===!1?(X.side=Qt,X.needsUpdate=!0,T.renderBufferDirect(Q,z,q,X,M,Pe),X.side=Pi,X.needsUpdate=!0,T.renderBufferDirect(Q,z,q,X,M,Pe),X.side=Bn):T.renderBufferDirect(Q,z,q,X,M,Pe),M.onAfterRender(T,z,Q,q,X,Pe)}function Jc(M,z,Q){z.isScene!==!0&&(z=sn);let q=K.get(M),X=S.state.lights,Pe=S.state.shadowsArray,Be=X.state.version,Ne=Se.getParameters(M,X.state,Pe,z,Q,S.state.lightProbeGridArray),Ge=Se.getProgramCacheKey(Ne),Ye=q.programs;q.environment=M.isMeshStandardMaterial||M.isMeshLambertMaterial||M.isMeshPhongMaterial?z.environment:null,q.fog=z.fog;let ut=M.isMeshStandardMaterial||M.isMeshLambertMaterial&&!M.envMap||M.isMeshPhongMaterial&&!M.envMap;q.envMap=ge.get(M.envMap||q.environment,ut),q.envMapRotation=q.environment!==null&&M.envMap===null?z.environmentRotation:M.envMapRotation,Ye===void 0&&(M.addEventListener("dispose",hs),Ye=new Map,q.programs=Ye);let gt=Ye.get(Ge);if(gt!==void 0){if(q.currentProgram===gt&&q.lightsStateVersion===Be)return Ay(M,Ne),gt}else Ne.uniforms=Se.getUniforms(M),L!==null&&M.isNodeMaterial&&L.build(M,Q,Ne),M.onBeforeCompile(Ne,T),gt=Se.acquireProgram(Ne,Ge),Ye.set(Ge,gt),q.uniforms=Ne.uniforms;let Ze=q.uniforms;return(!M.isShaderMaterial&&!M.isRawShaderMaterial||M.clipping===!0)&&(Ze.clippingPlanes=Ke.uniform),Ay(M,Ne),q.needsLights=Qw(M),q.lightsStateVersion=Be,q.needsLights&&(Ze.ambientLightColor.value=X.state.ambient,Ze.lightProbe.value=X.state.probe,Ze.directionalLights.value=X.state.directional,Ze.directionalLightShadows.value=X.state.directionalShadow,Ze.spotLights.value=X.state.spot,Ze.spotLightShadows.value=X.state.spotShadow,Ze.rectAreaLights.value=X.state.rectArea,Ze.ltc_1.value=X.state.rectAreaLTC1,Ze.ltc_2.value=X.state.rectAreaLTC2,Ze.pointLights.value=X.state.point,Ze.pointLightShadows.value=X.state.pointShadow,Ze.hemisphereLights.value=X.state.hemi,Ze.directionalShadowMatrix.value=X.state.directionalShadowMatrix,Ze.spotLightMatrix.value=X.state.spotLightMatrix,Ze.spotLightMap.value=X.state.spotLightMap,Ze.pointShadowMatrix.value=X.state.pointShadowMatrix),q.lightProbeGrid=S.state.lightProbeGridArray.length>0,q.currentProgram=gt,q.uniformsList=null,gt}function wy(M){if(M.uniformsList===null){let z=M.currentProgram.getUniforms();M.uniformsList=va.seqWithValue(z.seq,M.uniforms)}return M.uniformsList}function Ay(M,z){let Q=K.get(M);Q.outputColorSpace=z.outputColorSpace,Q.batching=z.batching,Q.batchingColor=z.batchingColor,Q.instancing=z.instancing,Q.instancingColor=z.instancingColor,Q.instancingMorph=z.instancingMorph,Q.skinning=z.skinning,Q.morphTargets=z.morphTargets,Q.morphNormals=z.morphNormals,Q.morphColors=z.morphColors,Q.morphTargetsCount=z.morphTargetsCount,Q.numClippingPlanes=z.numClippingPlanes,Q.numIntersection=z.numClipIntersection,Q.vertexAlphas=z.vertexAlphas,Q.vertexTangents=z.vertexTangents,Q.toneMapping=z.toneMapping}function Zw(M,z){if(M.length===0)return null;if(M.length===1)return M[0].texture!==null?M[0]:null;b.setFromMatrixPosition(z.matrixWorld);for(let Q=0,q=M.length;Q<q;Q++){let X=M[Q];if(X.texture!==null&&X.boundingBox.containsPoint(b))return X}return null}function Kw(M,z,Q,q,X){z.isScene!==!0&&(z=sn),ee.resetTextureUnits();let Pe=z.fog,Be=q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial?z.environment:null,Ne=te===null?T.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:st.workingColorSpace,Ge=q.isMeshStandardMaterial||q.isMeshLambertMaterial&&!q.envMap||q.isMeshPhongMaterial&&!q.envMap,Ye=ge.get(q.envMap||Be,Ge),ut=q.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,gt=!!Q.attributes.tangent&&(!!q.normalMap||q.anisotropy>0),Ze=!!Q.morphAttributes.position,Pt=!!Q.morphAttributes.normal,rn=!!Q.morphAttributes.color,Jt=jn;q.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(Jt=T.toneMapping);let It=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,In=It!==void 0?It.length:0,Ue=K.get(q),pi=S.state.lights;if(De===!0&&(qe===!0||M!==pe)){let zt=M===pe&&q.id===ue;Ke.setState(q,M,zt)}let Tt=!1;q.version===Ue.__version?(Ue.needsLights&&Ue.lightsStateVersion!==pi.state.version||Ue.outputColorSpace!==Ne||X.isBatchedMesh&&Ue.batching===!1||!X.isBatchedMesh&&Ue.batching===!0||X.isBatchedMesh&&Ue.batchingColor===!0&&X.colorTexture===null||X.isBatchedMesh&&Ue.batchingColor===!1&&X.colorTexture!==null||X.isInstancedMesh&&Ue.instancing===!1||!X.isInstancedMesh&&Ue.instancing===!0||X.isSkinnedMesh&&Ue.skinning===!1||!X.isSkinnedMesh&&Ue.skinning===!0||X.isInstancedMesh&&Ue.instancingColor===!0&&X.instanceColor===null||X.isInstancedMesh&&Ue.instancingColor===!1&&X.instanceColor!==null||X.isInstancedMesh&&Ue.instancingMorph===!0&&X.morphTexture===null||X.isInstancedMesh&&Ue.instancingMorph===!1&&X.morphTexture!==null||Ue.envMap!==Ye||q.fog===!0&&Ue.fog!==Pe||Ue.numClippingPlanes!==void 0&&(Ue.numClippingPlanes!==Ke.numPlanes||Ue.numIntersection!==Ke.numIntersection)||Ue.vertexAlphas!==ut||Ue.vertexTangents!==gt||Ue.morphTargets!==Ze||Ue.morphNormals!==Pt||Ue.morphColors!==rn||Ue.toneMapping!==Jt||Ue.morphTargetsCount!==In||!!Ue.lightProbeGrid!=S.state.lightProbeGridArray.length>0)&&(Tt=!0):(Tt=!0,Ue.__version=q.version);let Ri=Ue.currentProgram;Tt===!0&&(Ri=Jc(q,z,X),L&&q.isNodeMaterial&&L.onUpdateProgram(q,Ri,Ue));let ds=!1,or=!1,Bo=!1,Dt=Ri.getUniforms(),on=Ue.uniforms;if(v.useProgram(Ri.program)&&(ds=!0,or=!0,Bo=!0),q.id!==ue&&(ue=q.id,or=!0),Ue.needsLights){let zt=Zw(S.state.lightProbeGridArray,X);Ue.lightProbeGrid!==zt&&(Ue.lightProbeGrid=zt,or=!0)}if(ds||pe!==M){v.buffers.depth.getReversed()&&M.reversedDepth!==!0&&(M._reversedDepth=!0,M.updateProjectionMatrix()),Dt.setValue(O,"projectionMatrix",M.projectionMatrix),Dt.setValue(O,"viewMatrix",M.matrixWorldInverse);let lr=Dt.map.cameraPosition;lr!==void 0&&lr.setValue(O,Bt.setFromMatrixPosition(M.matrixWorld)),P.logarithmicDepthBuffer&&Dt.setValue(O,"logDepthBufFC",2/(Math.log(M.far+1)/Math.LN2)),(q.isMeshPhongMaterial||q.isMeshToonMaterial||q.isMeshLambertMaterial||q.isMeshBasicMaterial||q.isMeshStandardMaterial||q.isShaderMaterial)&&Dt.setValue(O,"isOrthographic",M.isOrthographicCamera===!0),pe!==M&&(pe=M,or=!0,Bo=!0)}if(Ue.needsLights&&(pi.state.directionalShadowMap.length>0&&Dt.setValue(O,"directionalShadowMap",pi.state.directionalShadowMap,ee),pi.state.spotShadowMap.length>0&&Dt.setValue(O,"spotShadowMap",pi.state.spotShadowMap,ee),pi.state.pointShadowMap.length>0&&Dt.setValue(O,"pointShadowMap",pi.state.pointShadowMap,ee)),X.isSkinnedMesh){Dt.setOptional(O,X,"bindMatrix"),Dt.setOptional(O,X,"bindMatrixInverse");let zt=X.skeleton;zt&&(zt.boneTexture===null&&zt.computeBoneTexture(),Dt.setValue(O,"boneTexture",zt.boneTexture,ee))}X.isBatchedMesh&&(Dt.setOptional(O,X,"batchingTexture"),Dt.setValue(O,"batchingTexture",X._matricesTexture,ee),Dt.setOptional(O,X,"batchingIdTexture"),Dt.setValue(O,"batchingIdTexture",X._indirectTexture,ee),Dt.setOptional(O,X,"batchingColorTexture"),X._colorsTexture!==null&&Dt.setValue(O,"batchingColorTexture",X._colorsTexture,ee));let ar=Q.morphAttributes;if((ar.position!==void 0||ar.normal!==void 0||ar.color!==void 0)&&B.update(X,Q,Ri),(or||Ue.receiveShadow!==X.receiveShadow)&&(Ue.receiveShadow=X.receiveShadow,Dt.setValue(O,"receiveShadow",X.receiveShadow)),(q.isMeshStandardMaterial||q.isMeshLambertMaterial||q.isMeshPhongMaterial)&&q.envMap===null&&z.environment!==null&&(on.envMapIntensity.value=z.environmentIntensity),on.dfgLUT!==void 0&&(on.dfgLUT.value=C2()),or){if(Dt.setValue(O,"toneMappingExposure",T.toneMappingExposure),Ue.needsLights&&Jw(on,Bo),Pe&&q.fog===!0&&Xe.refreshFogUniforms(on,Pe),Xe.refreshMaterialUniforms(on,q,W,he,S.state.transmissionRenderTarget[M.id]),Ue.needsLights&&Ue.lightProbeGrid){let zt=Ue.lightProbeGrid;on.probesSH.value=zt.texture,on.probesMin.value.copy(zt.boundingBox.min),on.probesMax.value.copy(zt.boundingBox.max),on.probesResolution.value.copy(zt.resolution)}va.upload(O,wy(Ue),on,ee)}if(q.isShaderMaterial&&q.uniformsNeedUpdate===!0&&(va.upload(O,wy(Ue),on,ee),q.uniformsNeedUpdate=!1),q.isSpriteMaterial&&Dt.setValue(O,"center",X.center),Dt.setValue(O,"modelViewMatrix",X.modelViewMatrix),Dt.setValue(O,"normalMatrix",X.normalMatrix),Dt.setValue(O,"modelMatrix",X.matrixWorld),q.uniformsGroups!==void 0){let zt=q.uniformsGroups;for(let lr=0,Oo=zt.length;lr<Oo;lr++){let Ey=zt[lr];de.update(Ey,Ri),de.bind(Ey,Ri)}}return Ri}function Jw(M,z){M.ambientLightColor.needsUpdate=z,M.lightProbe.needsUpdate=z,M.directionalLights.needsUpdate=z,M.directionalLightShadows.needsUpdate=z,M.pointLights.needsUpdate=z,M.pointLightShadows.needsUpdate=z,M.spotLights.needsUpdate=z,M.spotLightShadows.needsUpdate=z,M.rectAreaLights.needsUpdate=z,M.hemisphereLights.needsUpdate=z}function Qw(M){return M.isMeshLambertMaterial||M.isMeshToonMaterial||M.isMeshPhongMaterial||M.isMeshStandardMaterial||M.isShadowMaterial||M.isShaderMaterial&&M.lights===!0}this.getActiveCubeFace=function(){return Y},this.getActiveMipmapLevel=function(){return j},this.getRenderTarget=function(){return te},this.setRenderTargetTextures=function(M,z,Q){let q=K.get(M);q.__autoAllocateDepthBuffer=M.resolveDepthBuffer===!1,q.__autoAllocateDepthBuffer===!1&&(q.__useRenderToTexture=!1),K.get(M.texture).__webglTexture=z,K.get(M.depthTexture).__webglTexture=q.__autoAllocateDepthBuffer?void 0:Q,q.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(M,z){let Q=K.get(M);Q.__webglFramebuffer=z,Q.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(M,z=0,Q=0){te=M,Y=z,j=Q;let q=null,X=!1,Pe=!1;if(M){let Ne=K.get(M);if(Ne.__useDefaultFramebuffer!==void 0){v.bindFramebuffer(O.FRAMEBUFFER,Ne.__webglFramebuffer),ye.copy(M.viewport),Ee.copy(M.scissor),at=M.scissorTest,v.viewport(ye),v.scissor(Ee),v.setScissorTest(at),ue=-1;return}else if(Ne.__webglFramebuffer===void 0)ee.setupRenderTarget(M);else if(Ne.__hasExternalTextures)ee.rebindTextures(M,K.get(M.texture).__webglTexture,K.get(M.depthTexture).__webglTexture);else if(M.depthBuffer){let ut=M.depthTexture;if(Ne.__boundDepthTexture!==ut){if(ut!==null&&K.has(ut)&&(M.width!==ut.image.width||M.height!==ut.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ee.setupDepthRenderbuffer(M)}}let Ge=M.texture;(Ge.isData3DTexture||Ge.isDataArrayTexture||Ge.isCompressedArrayTexture)&&(Pe=!0);let Ye=K.get(M).__webglFramebuffer;M.isWebGLCubeRenderTarget?(Array.isArray(Ye[z])?q=Ye[z][Q]:q=Ye[z],X=!0):M.samples>0&&ee.useMultisampledRTT(M)===!1?q=K.get(M).__webglMultisampledFramebuffer:Array.isArray(Ye)?q=Ye[Q]:q=Ye,ye.copy(M.viewport),Ee.copy(M.scissor),at=M.scissorTest}else ye.copy(me).multiplyScalar(W).floor(),Ee.copy(ot).multiplyScalar(W).floor(),at=tt;if(Q!==0&&(q=$),v.bindFramebuffer(O.FRAMEBUFFER,q)&&v.drawBuffers(M,q),v.viewport(ye),v.scissor(Ee),v.setScissorTest(at),X){let Ne=K.get(M.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+z,Ne.__webglTexture,Q)}else if(Pe){let Ne=z;for(let Ge=0;Ge<M.textures.length;Ge++){let Ye=K.get(M.textures[Ge]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+Ge,Ye.__webglTexture,Q,Ne)}}else if(M!==null&&Q!==0){let Ne=K.get(M.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Ne.__webglTexture,Q)}ue=-1},this.readRenderTargetPixels=function(M,z,Q,q,X,Pe,Be,Ne=0){if(!(M&&M.isWebGLRenderTarget)){Te("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ge=K.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Be!==void 0&&(Ge=Ge[Be]),Ge){v.bindFramebuffer(O.FRAMEBUFFER,Ge);try{let Ye=M.textures[Ne],ut=Ye.format,gt=Ye.type;if(M.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+Ne),!P.textureFormatReadable(ut)){Te("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!P.textureTypeReadable(gt)){Te("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=M.width-q&&Q>=0&&Q<=M.height-X&&O.readPixels(z,Q,q,X,we.convert(ut),we.convert(gt),Pe)}finally{let Ye=te!==null?K.get(te).__webglFramebuffer:null;v.bindFramebuffer(O.FRAMEBUFFER,Ye)}}},this.readRenderTargetPixelsAsync=async function(M,z,Q,q,X,Pe,Be,Ne=0){if(!(M&&M.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ge=K.get(M).__webglFramebuffer;if(M.isWebGLCubeRenderTarget&&Be!==void 0&&(Ge=Ge[Be]),Ge)if(z>=0&&z<=M.width-q&&Q>=0&&Q<=M.height-X){v.bindFramebuffer(O.FRAMEBUFFER,Ge);let Ye=M.textures[Ne],ut=Ye.format,gt=Ye.type;if(M.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+Ne),!P.textureFormatReadable(ut))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!P.textureTypeReadable(gt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ze=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,Ze),O.bufferData(O.PIXEL_PACK_BUFFER,Pe.byteLength,O.STREAM_READ),O.readPixels(z,Q,q,X,we.convert(ut),we.convert(gt),0);let Pt=te!==null?K.get(te).__webglFramebuffer:null;v.bindFramebuffer(O.FRAMEBUFFER,Pt);let rn=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await t_(O,rn,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,Ze),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,Pe),O.deleteBuffer(Ze),O.deleteSync(rn),Pe}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(M,z=null,Q=0){let q=Math.pow(2,-Q),X=Math.floor(M.image.width*q),Pe=Math.floor(M.image.height*q),Be=z!==null?z.x:0,Ne=z!==null?z.y:0;ee.setTexture2D(M,0),O.copyTexSubImage2D(O.TEXTURE_2D,Q,0,0,Be,Ne,X,Pe),v.unbindTexture()},this.copyTextureToTexture=function(M,z,Q=null,q=null,X=0,Pe=0){let Be,Ne,Ge,Ye,ut,gt,Ze,Pt,rn,Jt=M.isCompressedTexture?M.mipmaps[Pe]:M.image;if(Q!==null)Be=Q.max.x-Q.min.x,Ne=Q.max.y-Q.min.y,Ge=Q.isBox3?Q.max.z-Q.min.z:1,Ye=Q.min.x,ut=Q.min.y,gt=Q.isBox3?Q.min.z:0;else{let on=Math.pow(2,-X);Be=Math.floor(Jt.width*on),Ne=Math.floor(Jt.height*on),M.isDataArrayTexture?Ge=Jt.depth:M.isData3DTexture?Ge=Math.floor(Jt.depth*on):Ge=1,Ye=0,ut=0,gt=0}q!==null?(Ze=q.x,Pt=q.y,rn=q.z):(Ze=0,Pt=0,rn=0);let It=we.convert(z.format),In=we.convert(z.type),Ue;z.isData3DTexture?(ee.setTexture3D(z,0),Ue=O.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(ee.setTexture2DArray(z,0),Ue=O.TEXTURE_2D_ARRAY):(ee.setTexture2D(z,0),Ue=O.TEXTURE_2D),v.activeTexture(O.TEXTURE0),v.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,z.flipY),v.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),v.pixelStorei(O.UNPACK_ALIGNMENT,z.unpackAlignment);let pi=v.getParameter(O.UNPACK_ROW_LENGTH),Tt=v.getParameter(O.UNPACK_IMAGE_HEIGHT),Ri=v.getParameter(O.UNPACK_SKIP_PIXELS),ds=v.getParameter(O.UNPACK_SKIP_ROWS),or=v.getParameter(O.UNPACK_SKIP_IMAGES);v.pixelStorei(O.UNPACK_ROW_LENGTH,Jt.width),v.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Jt.height),v.pixelStorei(O.UNPACK_SKIP_PIXELS,Ye),v.pixelStorei(O.UNPACK_SKIP_ROWS,ut),v.pixelStorei(O.UNPACK_SKIP_IMAGES,gt);let Bo=M.isDataArrayTexture||M.isData3DTexture,Dt=z.isDataArrayTexture||z.isData3DTexture;if(M.isDepthTexture){let on=K.get(M),ar=K.get(z),zt=K.get(on.__renderTarget),lr=K.get(ar.__renderTarget);v.bindFramebuffer(O.READ_FRAMEBUFFER,zt.__webglFramebuffer),v.bindFramebuffer(O.DRAW_FRAMEBUFFER,lr.__webglFramebuffer);for(let Oo=0;Oo<Ge;Oo++)Bo&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,K.get(M).__webglTexture,X,gt+Oo),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,K.get(z).__webglTexture,Pe,rn+Oo)),O.blitFramebuffer(Ye,ut,Be,Ne,Ze,Pt,Be,Ne,O.DEPTH_BUFFER_BIT,O.NEAREST);v.bindFramebuffer(O.READ_FRAMEBUFFER,null),v.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(X!==0||M.isRenderTargetTexture||K.has(M)){let on=K.get(M),ar=K.get(z);v.bindFramebuffer(O.READ_FRAMEBUFFER,Z),v.bindFramebuffer(O.DRAW_FRAMEBUFFER,k);for(let zt=0;zt<Ge;zt++)Bo?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,on.__webglTexture,X,gt+zt):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,on.__webglTexture,X),Dt?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,ar.__webglTexture,Pe,rn+zt):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,ar.__webglTexture,Pe),X!==0?O.blitFramebuffer(Ye,ut,Be,Ne,Ze,Pt,Be,Ne,O.COLOR_BUFFER_BIT,O.NEAREST):Dt?O.copyTexSubImage3D(Ue,Pe,Ze,Pt,rn+zt,Ye,ut,Be,Ne):O.copyTexSubImage2D(Ue,Pe,Ze,Pt,Ye,ut,Be,Ne);v.bindFramebuffer(O.READ_FRAMEBUFFER,null),v.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else Dt?M.isDataTexture||M.isData3DTexture?O.texSubImage3D(Ue,Pe,Ze,Pt,rn,Be,Ne,Ge,It,In,Jt.data):z.isCompressedArrayTexture?O.compressedTexSubImage3D(Ue,Pe,Ze,Pt,rn,Be,Ne,Ge,It,Jt.data):O.texSubImage3D(Ue,Pe,Ze,Pt,rn,Be,Ne,Ge,It,In,Jt):M.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,Pe,Ze,Pt,Be,Ne,It,In,Jt.data):M.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,Pe,Ze,Pt,Jt.width,Jt.height,It,Jt.data):O.texSubImage2D(O.TEXTURE_2D,Pe,Ze,Pt,Be,Ne,It,In,Jt);v.pixelStorei(O.UNPACK_ROW_LENGTH,pi),v.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Tt),v.pixelStorei(O.UNPACK_SKIP_PIXELS,Ri),v.pixelStorei(O.UNPACK_SKIP_ROWS,ds),v.pixelStorei(O.UNPACK_SKIP_IMAGES,or),Pe===0&&z.generateMipmaps&&O.generateMipmap(Ue),v.unbindTexture()},this.initRenderTarget=function(M){K.get(M).__webglFramebuffer===void 0&&ee.setupRenderTarget(M)},this.initTexture=function(M){M.isCubeTexture?ee.setTextureCube(M,0):M.isData3DTexture?ee.setTexture3D(M,0):M.isDataArrayTexture||M.isCompressedArrayTexture?ee.setTexture2DArray(M,0):ee.setTexture2D(M,0),v.unbindTexture()},this.resetState=function(){Y=0,j=0,te=null,v.reset(),Fe.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Wn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=st._getDrawingBufferColorSpace(e),t.unpackColorSpace=st._getUnpackColorSpace()}}});function q2(n){let e=[n],{width:t,data:i}=n;if(!Number.isInteger(t)||t<1||n.height!==t||n.depth!==t||!(i instanceof Uint8Array)||i.length!==2*t**3)throw new TypeError("Expected a cubic RG8 noise field");for(;t>1;){let s=Math.floor(t/2),r=2*t,o=t*r,a=new Uint8Array(2*s**3),l=0;for(let c=0;c<s;c++)for(let u=0;u<s;u++)for(let d=0;d<s;d++)for(let h=0;h<2;h++){if(t===3){let x=0;for(let g=h;g<i.length;g+=2)x+=i[g];a[l++]=Math.round(x/27);continue}let f=2*(o*c+r*u+d*2)+h,m=f+o,y=i[f]+i[f+2]+i[f+r]+i[f+r+2]+i[m]+i[m+2]+i[m+r]+i[m+r+2];a[l++]=y+4>>3}e.push({data:a,width:s,height:s,depth:s}),t=s,i=a}return e}function hv(n,e){if(!n.generateMipmaps)return;n.mipmaps=q2(n.image),n.generateMipmaps=!1,n.unpackAlignment=1;let t=n.onUpdate;n.onUpdate=function(i){e(i.mipmaps),t&&t.call(this,i)}}function dv(n,e){hv(e,t=>{let i=n.getContext();for(let s=1;s<t.length;s++){let{width:r,data:o}=t[s];i.texSubImage3D(i.TEXTURE_3D,s,0,0,0,r,r,r,i.RG,i.UNSIGNED_BYTE,o)}})}function fv(n,e){hv(e,t=>{let{backend:i}=n,{texture:s}=i.get(e);for(let r=1;r<t.length;r++){let{width:o,data:a}=t[r];i.device.queue.writeTexture({texture:s,mipLevel:r},a,{bytesPerRow:o*2,rowsPerImage:o},[o,o,o])}})}var bm=mi(()=>{});function x3(n){let e=/(?:at\s+(.+?)\s+\()?(?:(.+?)@)?([^@\s()]+):(\d+):(\d+)/;return n.split(`
`).map(t=>{let i=t.match(e);if(!i)return null;let s=i[1]||i[2]||"",r=i[3].split("?")[0],o=parseInt(i[4],10),a=parseInt(i[5],10),l=r.split("/").pop();return{fn:s,file:l,line:o,column:a}}).filter(t=>t&&!g3.some(i=>i.test(t.file)))}function Qx(n,e=0){let t=3735928559^e,i=1103547991^e;if(Array.isArray(n))for(let s=0,r;s<n.length;s++)r=n[s],t=Math.imul(t^r,2654435761),i=Math.imul(i^r,1597334677);else for(let s=0,r;s<n.length;s++)r=n.charCodeAt(s),t=Math.imul(t^r,2654435761),i=Math.imul(i^r,1597334677);return t=Math.imul(t^t>>>16,2246822507),t^=Math.imul(i^i>>>13,3266489909),i=Math.imul(i^i>>>16,2246822507),i^=Math.imul(t^t>>>13,3266489909),4294967296*(2097151&i)+(t>>>0)}function _3(n){return y3.get(n)}function td(n){if(/[iu]?vec\d/.test(n))return n.startsWith("ivec")?Int32Array:n.startsWith("uvec")?Uint32Array:Float32Array;if(/mat\d/.test(n)||/float/.test(n))return Float32Array;if(/uint/.test(n))return Uint32Array;if(/int/.test(n))return Int32Array;throw new Error(`THREE.NodeUtils: Unsupported type: ${n}`)}function Pb(n){if(/float|int|uint|bool/.test(n))return 1;if(/vec2/.test(n))return 2;if(/vec3/.test(n))return 3;if(/vec4/.test(n)||/mat2/.test(n))return 4;if(/mat3/.test(n))return 9;if(/mat4/.test(n))return 16;Te(`TSL: Unsupported type: ${n}`,new nn)}function v3(n){if(/float|int|uint|bool/.test(n))return 1;if(/vec2/.test(n))return 2;if(/vec3/.test(n))return 3;if(/vec4/.test(n)||/mat2/.test(n))return 4;if(/mat3/.test(n))return 12;if(/mat4/.test(n))return 16;Te(`TSL: Unsupported type: ${n}`,new nn)}function b3(n){if(/float|int|uint|bool/.test(n))return 1;if(/vec2/.test(n))return 2;if(/vec3/.test(n)||/vec4/.test(n))return 4;if(/mat2/.test(n))return 2;if(/mat3/.test(n)||/mat4/.test(n))return 4;Te(`TSL: Unsupported type: ${n}`,new nn)}function Lr(n){if(n==null)return null;let e=typeof n;return n.isNode===!0?"node":e==="number"?"float":e==="boolean"?"bool":e==="string"?"string":e==="function"?"shader":n.isVector2===!0?"vec2":n.isVector3===!0?"vec3":n.isVector4===!0?"vec4":n.isMatrix2===!0?"mat2":n.isMatrix3===!0?"mat3":n.isMatrix4===!0?"mat4":n.isColor===!0?"color":n instanceof ArrayBuffer?"ArrayBuffer":null}function n0(n,...e){let t=n?n.slice(-4):void 0;return e.length===1&&(t==="vec2"?e=[e[0],e[0]]:t==="vec3"?e=[e[0],e[0],e[0]]:t==="vec4"&&(e=[e[0],e[0],e[0],e[0]])),n==="color"?new rt(...e):t==="vec2"?new Je(...e):t==="vec3"?new D(...e):t==="vec4"?new He(...e):t==="mat2"?new Tl(...e):t==="mat3"?new ze(...e):t==="mat4"?new Qe(...e):n==="bool"?e[0]||!1:n==="float"||n==="int"||n==="uint"?e[0]||0:n==="string"?e[0]||"":n==="ArrayBuffer"?M3(e[0]):null}function T3(n){let e=Kv.get(n);return e===void 0&&(e={},Kv.set(n,e)),e}function S3(n){let e="",t=new Uint8Array(n);for(let i=0;i<t.length;i++)e+=String.fromCharCode(t[i]);return btoa(e)}function M3(n){return Uint8Array.from(atob(n),e=>e.charCodeAt(0)).buffer}function J(n,e){if(ng.has(n)){xe(`TSL: Redefinition of method chaining '${n}'.`);return}if(typeof e!="function")throw new Error(`THREE.TSL: Node element ${n} is not a function`);ng.set(n,e),n!=="assign"&&(Le.prototype[n]=function(...t){return this.isStackNode?this.addToStack(e(...t)):e(this,...t)},Le.prototype[n+"Assign"]=function(...t){return this.isStackNode?this.assign(t[0],e(...t)):this.assign(e(this,...t))})}function Fh(n,e,t){Nc[n]=Nc[e]=Nc[t]={get(){this._cache=this._cache||{};let o=this._cache[n];return o===void 0&&(o=new id(this,n),this._cache[n]=o),o},set(o){this[n].assign(Ie(o))}};let i=n.toUpperCase(),s=e.toUpperCase(),r=t.toUpperCase();Le.prototype["set"+i]=Le.prototype["set"+s]=Le.prototype["set"+r]=function(o){let a=Qv(n);return new Qm(this,a,Ie(o))},Le.prototype["flip"+i]=Le.prototype["flip"+s]=Le.prototype["flip"+r]=function(){let o=Qv(n);return new eg(this,o)}}function Db(n){return n[0]&&(n[0].isNode||Object.getPrototypeOf(n[0])!==Object.prototype)}function U3(n){let e;return Od(n),Db(n)?e=[...n]:e=n[0],e}function B3(n){let e=0;return Od(n),new Proxy(n,{get:(t,i,s)=>{let r;if(i==="length")return r=n.length,r;if(Symbol.iterator===i)r=function*(){for(let o of n)yield Ie(o)};else{if(n.length>0)if(Object.getPrototypeOf(n[0])===Object.prototype){let o=n[0];o[i]===void 0?r=o[e++]:r=Reflect.get(o,i,s)}else n[0]instanceof Le&&(n[i]===void 0?r=n[e++]:r=Reflect.get(n,i,s));else r=Reflect.get(t,i,s);r=Ie(r)}return r}})}function Oa(n){return n&&n.isNode&&n.traverse(e=>{e.isConstNode&&(n=e.value)}),!!n}function Ia(n,e){return new sg(n,e)}function U(n,e=null){let t=new og(n,e);return new Proxy(()=>{},{apply(i,s,r){return t.call(...r)},get(i,s,r){return Reflect.get(t,s,r)},set(i,s,r,o){return Reflect.set(t,s,r,o)}})}function Vd(n){return Vr&&Vr.addToStack(n),n}function JT(n,e,t=null){return Gr(t,{getShadow:({light:i,shadowColorNode:s})=>e===i?s.mul(n):s})}function QT(n,e=null){return Gr(e,{getAO:(t,{material:i})=>i.transparent===!0?t:t!==null?t.mul(n):n})}function eS(n,e){return xe('TSL: "label()" has been deprecated. Use "setName()" instead.'),A0(n,e)}function nb(n,e){let t=tb.get(n);return t===void 0&&(t=new oa(n,e),tb.set(n,t)),t}function Wd(n,e=null,t=0,i=0,s=vr,r=!1){return e==="mat3"||e===null&&n.itemSize===9?Ei(new Rs(n,"vec3",9,0).setUsage(s).setInstanced(r),new Rs(n,"vec3",9,3).setUsage(s).setInstanced(r),new Rs(n,"vec3",9,6).setUsage(s).setInstanced(r)):e==="mat4"||e===null&&n.itemSize===16?Br(new Rs(n,"vec4",16,0).setUsage(s).setInstanced(r),new Rs(n,"vec4",16,4).setUsage(s).setInstanced(r),new Rs(n,"vec4",16,8).setUsage(s).setInstanced(r),new Rs(n,"vec4",16,12).setUsage(s).setInstanced(r)):new Rs(n,e,t,i).setUsage(s)}function pS(n,e=!0){return xe('TSL: "cache()" has been deprecated. Use "isolate()" instead.'),I0(n).setParent(e)}function gS(n,e,t,i=N(0),s=N(1)){return D0(n,e,t,i,s,!0)}function bS(n,e="",t=null){return n=Ie(n),n.before(new Rg(n,e,t))}function AP(n){xe("TSL: AddNodeElement has been removed in favor of tree-shaking. Trying add",n)}function hM(n,e){let t,i=Math.max(e.count,1);if(e.isStorageInstancedBufferAttribute===!0)t=Or(e,"mat4",i).element(rs);else if(i*16*4<=n.getUniformBufferLimit())t=$a(e.array,"mat4",i).element(rs);else{let o=qg.get(e);o||(o=new bl(e.array,16,1),qg.set(e,o));let a=e.usage===ya?P0:$d,l=[a(o,"vec4",16,0),a(o,"vec4",16,4),a(o,"vec4",16,8),a(o,"vec4",16,12)];t=Br(...l)}return t}function XF(n,e,t){let i=Xg.get(n);if(i===void 0){let s=e.clone();i={previousInstanceMatrix:s,node:hM(t,s)},Xg.set(n,i)}return i.node}function X0(n,e,t,i,s,r){let o=n.element(s.x),a=n.element(s.y),l=n.element(s.z),c=n.element(s.w),u=t.mul(e),d=hn(o.mul(r.x).mul(u),a.mul(r.y).mul(u),l.mul(r.z).mul(u),c.mul(r.w).mul(u));return i.mul(d).xyz}function mM(n,e,t,i,s,r,o){let a=n.element(r.x),l=n.element(r.y),c=n.element(r.z),u=n.element(r.w),d=hn(o.x.mul(a),o.y.mul(l),o.z.mul(c),o.w.mul(u));d=s.mul(d).mul(i);let h=d.transformDirection(e).xyz,f=d.transformDirection(t).xyz;return{skinNormal:h,skinTangent:f}}function gM(n,e,t,i,s){let r=n.skeleton,o=fd.get(r);if(o===void 0){r.update();let a=new Float32Array(r.boneMatrices);o={previousBoneMatrices:a,node:$a(a,"mat4",r.bones.length)},fd.set(r,o)}return X0(o.node,Eo,e,t,i,s)}function JF(n){let e=n.morphAttributes.position!==void 0,t=n.morphAttributes.normal!==void 0,i=n.morphAttributes.color!==void 0,s=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,r=s!==void 0?s.length:0,o=Dm.get(n);if(o===void 0||o.count!==r){let g=function(){y.dispose(),Dm.delete(n),n.removeEventListener("dispose",g)};o!==void 0&&o.texture.dispose();let a=n.morphAttributes.position||[],l=n.morphAttributes.normal||[],c=n.morphAttributes.color||[],u=0;e===!0&&(u=1),t===!0&&(u=2),i===!0&&(u=3);let d=n.attributes.position.count*u,h=1,f=4096;d>f&&(h=Math.ceil(d/f),d=f);let m=new Float32Array(d*h*4*r),y=new Jr(m,d,h,r);y.type=ui,y.needsUpdate=!0;let x=u*4;for(let w=0;w<r;w++){let E=a[w],b=l[w],A=c[w],S=d*h*4*w;for(let R=0;R<E.count;R++){let _=R*x;e===!0&&(Ti.fromBufferAttribute(E,R),m[S+_+0]=Ti.x,m[S+_+1]=Ti.y,m[S+_+2]=Ti.z,m[S+_+3]=0),t===!0&&(Ti.fromBufferAttribute(b,R),m[S+_+4]=Ti.x,m[S+_+5]=Ti.y,m[S+_+6]=Ti.z,m[S+_+7]=0),i===!0&&(Ti.fromBufferAttribute(A,R),m[S+_+8]=Ti.x,m[S+_+9]=Ti.y,m[S+_+10]=Ti.z,m[S+_+11]=A.itemSize===4?Ti.w:1)}}o={count:r,texture:y,stride:u,size:new Je(d,h)},Dm.set(n,o),n.addEventListener("dispose",g)}return o}function II(n){let e=[],t=[],i=[],s=n,r=n-Ur+1+vb.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let l=1/a;o>n-Ur?l=vb[o-n+Ur-1]:o===0&&(l=0),t.push(l);let c=1/(a-2),u=-c,d=1+c,h=[u,u,d,u,d,d,u,u,d,d,u,d],f=6,m=6,y=3,x=2,g=1,w=new Float32Array(y*m*f),E=new Float32Array(x*m*f),b=new Float32Array(g*m*f);for(let S=0;S<f;S++){let R=S%3*2/3-1,_=S>2?0:-1,C=[R,_,0,R+2/3,_,0,R+2/3,_+1,0,R,_,0,R+2/3,_+1,0,R,_+1,0],T=FI[S];w.set(C,y*m*T),E.set(h,x*m*T);let I=[T,T,T,T,T,T];b.set(I,g*m*T)}let A=new ri;A.setAttribute("position",new mn(w,y)),A.setAttribute("uv",new mn(E,x)),A.setAttribute("faceIndex",new mn(b,g)),i.push(new ln(A,null)),s>Ur&&s--}return{lodMeshes:i,sizeLods:e,sigmas:t}}function Tb(n,e,t){let i={magFilter:bt,minFilter:bt,generateMipmaps:!1,type:Wt,format:An,colorSpace:_r,depthBuffer:t},s=new Ii(n,e,i);return s.texture.mapping=Rr,s.texture.name="PMREM.cubeUv",s.texture.isPMREMTexture=!0,s.scissorTest=!0,s}function tf(n){let e=new Us;return e.depthTest=!1,e.depthWrite=!1,e.blending=ai,e.name=`PMREM_${n}`,e}function DI(n,e,t){let i=Vn(new Array(_o).fill(0)),s=$e(new D(0,1,0)),r=$e(0),o=N(_o),a=$e(0),l=$e(1),c=Xt(),u=$e(0),d=N(1/e),h=N(1/t),f=N(n),m={n:o,latitudinal:a,weights:i,poleAxis:s,outputDirection:ef,dTheta:r,samples:l,envMap:c,mipInt:u,CUBEUV_TEXEL_WIDTH:d,CUBEUV_TEXEL_HEIGHT:h,CUBEUV_MAX_MIP:f},y=tf("blur");return y.fragmentNode=BM({...m,latitudinal:a.equal(1)}),gd.set(y,m),y}function LI(n,e,t){let i=Xt(),s=$e(0),r=$e(0),o=N(1/e),a=N(1/t),l=N(n),c={envMap:i,roughness:s,mipInt:r,CUBEUV_TEXEL_WIDTH:o,CUBEUV_TEXEL_HEIGHT:a,CUBEUV_MAX_MIP:l},u=tf("ggx");return u.fragmentNode=OM({...c,N_immutable:ef,GGX_SAMPLES:oe(CI)}),gd.set(u,c),u}function Sb(n){let e=tf("cubemap");return e.fragmentNode=zi(n,ef),e}function Mb(n){let e=tf("equirect");return e.fragmentNode=Xt(n,EM(ef),0),e}function UI(n){let e=Math.log2(n)-2,t=1/n;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:t,maxMip:e}}function BI(n,e,t){let i=OI(e),s=i.get(n);if((s!==void 0?s.pmremVersion:-1)!==n.pmremVersion){let o=n.image;if(n.isCubeTexture)if(VI(o))s=t.fromCubemap(n,s);else return null;else if(kI(o))s=t.fromEquirectangular(n,s);else return null;if(s.pmremVersion=n.pmremVersion,i.has(n)===!1){let a=()=>{n.removeEventListener("dispose",a);let l=i.get(n);l!==void 0&&(l.dispose(),i.delete(n))};n.addEventListener("dispose",a)}i.set(n,s)}return s.texture}function OI(n){let e=wb.get(n);return e===void 0&&(e=new WeakMap,wb.set(n,e)),e}function VI(n){if(n==null)return!1;let e=0,t=6;for(let i=0;i<t;i++)n[i]!==void 0&&e++;return e===t}function kI(n){return n==null?!1:n.height>0}function VM(n,e=null,t=null){if(e&&e.isNode){let i=e;e=()=>i}return new xd(new Map([[n,e]]),t)}function kM(n,e=null){let t=new Map;for(let[i,s]of n){let r=s!==null?typeof s=="function"?s:()=>s:null;t.set(i,r)}return new xd(t,e)}function $I(n){return Object.entries(n).map(([e,t])=>typeof t=="string"?{name:e,type:t,atomic:!1}:{name:e,type:t.type,atomic:t.atomic||!1})}function zM(n,e){for(let t=0;t<n.length;t++)if(n[t].name===e)return t;return-1}function vD(n,e=null){return Gr(e,{getUV:typeof n=="function"?n:()=>n})}function jM(n){let e=Ab.get(n);return e===void 0&&(e={},Ab.set(n,e)),e}function Eb(n,e=0){let t=jM(n),i=t[e];return i===void 0&&(t[e]=i=new Qe,t[e].copy(n.matrixWorld)),i}function ty(n){let e,t=n.context.getViewZ;return t!==void 0&&(e=t(this)),(e||Tn.z).negate()}function sf(n){Zh=Zh||new WeakMap;let e=Zh.get(n);return e===void 0&&Zh.set(n,e={}),e}function iy(n){let e=sf(n);return e.shadowMatrix||(e.shadowMatrix=$e("mat4").setGroup(it).onRenderUpdate(t=>((n.castShadow!==!0||t.renderer.shadowMap.enabled===!1)&&(n.shadow.camera.coordinateSystem!==t.camera.coordinateSystem&&(n.shadow.camera.coordinateSystem=t.camera.coordinateSystem,n.shadow.camera.updateProjectionMatrix()),n.shadow.updateMatrices(n)),n.shadow.matrix)))}function vU(n,e=bo){let t=iy(n).mul(e);return t.xyz.div(t.w)}function KM(n){let e=sf(n);return e.position||(e.position=$e(new D).setGroup(it).onRenderUpdate((t,i)=>i.value.setFromMatrixPosition(n.matrixWorld)))}function JM(n){let e=sf(n);return e.targetPosition||(e.targetPosition=$e(new D).setGroup(it).onRenderUpdate((t,i)=>i.value.setFromMatrixPosition(n.target.matrixWorld)))}function bU(n){let e=sf(n);return e.viewPosition||(e.viewPosition=$e(new D).setGroup(it).onRenderUpdate(({camera:t},i)=>{i.value=i.value||new D,i.value.setFromMatrixPosition(n.matrixWorld),i.value.applyMatrix4(t.matrixWorldInverse)}))}function CU(n,e={}){return e.toneMapping=n.toneMapping,e.toneMappingExposure=n.toneMappingExposure,e.outputColorSpace=n.outputColorSpace,e.renderTarget=n.getRenderTarget(),e.activeCubeFace=n.getActiveCubeFace(),e.activeMipmapLevel=n.getActiveMipmapLevel(),e.renderObjectFunction=n.getRenderObjectFunction(),e.pixelRatio=n.getPixelRatio(),e.mrt=n.getMRT(),e.clearColor=n.getClearColor(e.clearColor||new rt),e.clearAlpha=n.getClearAlpha(),e.autoClear=n.autoClear,e.scissorTest=n.getScissorTest(),e}function NU(n,e){return e=CU(n,e),n.setMRT(null),n.setRenderObjectFunction(null),n.setClearColor(0,1),n.autoClear=!0,e}function PU(n,e){n.toneMapping=e.toneMapping,n.toneMappingExposure=e.toneMappingExposure,n.outputColorSpace=e.outputColorSpace,n.setRenderTarget(e.renderTarget,e.activeCubeFace,e.activeMipmapLevel),n.setRenderObjectFunction(e.renderObjectFunction),n.setPixelRatio(e.pixelRatio),n.setMRT(e.mrt),n.setClearColor(e.clearColor,e.clearAlpha),n.autoClear=e.autoClear,n.setScissorTest(e.scissorTest)}function FU(n,e={}){return e.background=n.background,e.backgroundNode=n.backgroundNode,e.overrideMaterial=n.overrideMaterial,e}function IU(n,e){return e=FU(n,e),n.background=null,n.backgroundNode=null,n.overrideMaterial=null,e}function DU(n,e){n.background=e.background,n.backgroundNode=e.backgroundNode,n.overrideMaterial=e.overrideMaterial}function LU(n,e,t){return t=NU(n,t),t=IU(e,t),t}function UU(n,e,t){PU(n,t),DU(e,t)}var m3,Yv,jv,Zv,Km,g3,nn,e0,t0,Nb,y3,Kv,Na,xt,w3,Cs,Fb,A3,E3,Wa,R3,C3,Le,nr,nd,Yt,Jm,N3,id,Qm,eg,Fc,Jv,Wi,tg,Vr,ng,P3,Qv,Nc,Ss,Ms,ws,F3,I3,D3,Ib,L3,ig,sg,O3,V3,k3,Lb,i0,s0,r0,Ud,Bd,eb,rg,_n,Ub,Ie,Cc,Od,vo,ht,fe,ce,o0,z3,og,ag,Bb,Ve,G3,Ob,N,F,oe,Ai,_e,qt,a0,Vb,V,l0,No,c0,Oe,u0,h0,kb,kd,Ei,Br,zb,Gb,H3,W3,vt,sr,Po,Jn,$3,lg,Hb,q3,X3,Y3,j3,Z3,Wb,K3,J3,cg,$b,Jh,Da,Q3,eP,tP,nP,La,Qh,ug,iP,sP,rP,oP,aP,lP,cP,hg,sd,qb,zd,uP,it,Xb,So,$e,rd,Yb,dg,jb,fg,Zb,hP,Zt,hn,_t,et,Fs,Gd,Kb,Jb,Qb,d0,eT,tT,nT,iT,sT,rT,oT,aT,lT,cT,uT,hT,dT,fT,pT,mT,H,f0,dP,od,fP,pP,mP,gT,xT,yT,_T,vT,Va,p0,tr,ei,m0,Ns,Hd,di,os,Qn,bT,ns,TT,ST,MT,wT,AT,ET,RT,g0,CT,Ft,x0,ad,y0,NT,_0,v0,PT,FT,b0,T0,IT,DT,LT,$i,xn,Mo,UT,BT,OT,qi,ir,Gi,VT,kT,zT,GT,HT,WT,$T,S0,Ut,Is,M0,qT,Ds,w0,XT,YT,jT,ZT,gP,xP,pg,kn,Ic,Gr,KT,A0,mg,E0,tS,nS,iS,gg,Ua,xg,Fo,sS,rS,oS,R0,yP,Dc,aS,C0,_P,vP,yg,_g,lS,vg,cS,uS,tb,Rs,N0,bP,$d,P0,yn,hS,rs,TP,SP,MP,dS,bg,F0,fS,Tg,I0,Sg,mS,D0,Mg,Mi,xS,wP,L0,yS,wg,_S,Ag,vS,Eg,Rg,ld,Hi,Mt,Cg,wo,Ng,U0,cd,B0,as,EP,Xt,RP,en,CP,NP,PP,Lc,$a,Pg,Fg,Vn,Ig,Hr,bc,Tc,Pn,TS,Io,ka,Do,Ba,SS,MS,FP,IP,Am,Ih,Em,Dh,Rm,Lh,Cm,Uh,Nm,Bh,Pm,Oh,Fm,Vh,Wr,Ir,Dr,ss,wS,Lo,qd,DP,LP,UP,ib,dn,BP,OP,VP,kP,zP,GP,fi,HP,er,WP,$P,qP,XP,AS,YP,Ao,ES,jP,ZP,RS,hi,tn,Eo,bo,CS,Tn,wi,Dg,NS,O0,qa,KP,V0,Gn,PS,Uc,JP,Rn,Xd,FS,k0,z0,QP,eF,tF,Im,IS,nF,ud,DS,LS,US,BS,OS,Lg,G0,zi,iF,Ug,za,cn,VS,Bg,yo,kS,sF,rF,zS,GS,HS,WS,$S,Og,Vg,sb,qS,oF,aF,Yd,kr,jd,XS,Zd,lF,cF,YS,uF,H0,jS,hF,dF,ZS,KS,kg,fF,pF,zg,Gg,mF,gF,Hg,W0,rb,ae,JS,QS,xF,eM,tM,yF,_F,vF,bF,TF,SF,MF,nM,wF,AF,EF,RF,CF,NF,PF,FF,IF,DF,LF,UF,BF,OF,VF,iM,sM,rM,hd,oM,kF,zF,aM,lM,Pa,cM,ti,Xa,zc,GF,uM,HF,WF,$F,Wg,qF,$g,Or,qg,ob,Xg,$0,dM,fM,YF,jF,q0,pM,dd,fd,xM,ZF,Yg,Ct,KF,yM,Dm,Ti,ab,lb,_M,pd,jg,Zg,vM,Kg,fo,Ga,QF,bM,eI,tI,Lm,Jg,Y0,ls,To,nI,TM,j0,SM,Kd,Jd,iI,MM,Z0,md,sI,Ls,rI,oI,aI,lI,cb,ub,cI,Qg,wM,Us,ed,ex,AM,xo,hb,uI,E4,R4,EM,tx,RM,hI,CM,dI,NM,fI,PM,pI,mI,gI,xI,As,yI,_I,Qd,FM,nx,IM,ix,db,fb,pb,mb,gb,DM,vI,C4,N4,xb,sx,kh,Um,zh,Bm,Gh,Om,yb,bI,_b,TI,SI,MI,wI,LM,UM,Bc,Vm,BM,AI,EI,RI,OM,Ur,vb,_o,CI,Sc,NI,bb,km,zm,Gm,PI,gd,FI,Hm,ef,rx,wb,ox,zI,GI,ax,K0,P4,F4,I4,lx,xd,cx,HI,ux,WI,hx,dx,qI,yd,XI,_d,YI,jI,fx,GM,Ro,HM,ZI,WM,KI,JI,Hh,cs,QI,eD,tD,nD,px,iD,sD,rD,Oc,oD,aD,lD,Vc,cD,uD,hD,Qs,dD,fD,mx,pD,Fn,Ya,mD,$M,gD,xD,yD,_D,bD,TD,SD,MD,wD,qM,AD,Ea,po,Ra,Wm,Mc,Wh,Es,wc,$h,Ac,qh,vd,ED,Xh,gx,xx,RD,$m,yx,CD,bd,ND,_x,XM,PD,Fa,FD,ID,J0,is,vx,DD,bx,Tx,LD,UD,Sx,BD,qm,OD,VD,kD,Td,YM,zD,Mx,GD,HD,wx,Q0,WD,$D,Ax,qD,Ab,Ex,XD,YD,jD,ZD,KD,JD,QD,eL,tL,nL,ey,iL,sL,Yh,Rx,rL,jh,Sd,Md,Bs,oL,aL,lL,Cx,cL,uL,hL,dL,fL,pL,mL,gL,xL,yL,_L,Lt,nf,vL,bL,TL,Nx,ZM,SL,ML,wL,AL,EL,RL,mo,go,Px,CL,Fx,Gc,NL,PL,FL,IL,DL,Ix,ny,LL,UL,BL,Dx,Lx,OL,fn,VL,Os,kL,zL,GL,HL,WL,$L,qL,XL,YL,Ae,jL,ZL,KL,JL,QL,eU,tU,nU,iU,sU,rU,oU,aU,lU,cU,uU,hU,dU,fU,pU,mU,gU,xU,yU,_U,Zh,TU,SU,MU,wU,AU,EU,Xm,Ec,Ux,RU,Bx,sy,wd,QM,ew,tw,nw,iw,sw,Rb,Ca,rw,BU,OU,VU,Ym,Kh,Ad,kU,zU,Cb,Rc,jm,GU,HU,WU,$U,ow,aw,qU,Ox,XU,lw,YU,jU,ZU,Pc,Ed,un,$t,KU,JU,cw,QU,eB,uw,tB,nB,En,iB,sB,Vi,rB,oB,aB,hw,lB,dw,Si,fw,Hc,zn,Ps,cB,uB,hB,dB,fB,wt,pB,mB,ki,gB,xB,ry,yB,_B,Wc,vB,bB,TB,SB,MB,wB,AB,EB,RB,rf,Rd,of,CB,NB,PB,FB,ja,IB,DB,LB,UB,BB,OB,VB,kB,oy,zB,GB,HB,WB,$B,pw,mw,qB,XB,YB,gw,jB,ZB,KB,JB,QB,eO,tO,nO,iO,sO,rO,oO,aO,lO,cO,uO,hO,dO,fO,pO,mO,gO,xO,yO,_O,vO,bO,TO,SO,MO,wO,AO,EO,RO,CO,NO,PO,FO,p,Vx,kx,D4,L4,Zm,Cd,zr,Co,Nd,zx,Gx,Pd,Hx,Fd,Id,kc,U4,B4,O4,V4,k4,z4,G4,H4,W4,$4,Wx,Ha,$x,qx,Xx,Yx,Dd,q4,X4,Y4,j4,Z4,K4,J4,Q4,e5,t5,n5,i5,s5,r5,o5,IO,a5,l5,DO,c5,u5,h5,jx,Zx,d5,f5,p5,m5,Ld,g5,x5,y5,Kx,Jx,_5,v5,b5,T5,S5,M5,w5,A5,E5,R5,ay=mi(()=>{ch();m3=["alphaMap","alphaTest","anisotropy","anisotropyMap","anisotropyRotation","aoMap","aoMapIntensity","attenuationColor","attenuationDistance","bumpMap","clearcoat","clearcoatMap","clearcoatNormalMap","clearcoatNormalScale","clearcoatRoughness","color","dispersion","displacementMap","emissive","emissiveIntensity","emissiveMap","envMap","envMapIntensity","envMapRotation","gradientMap","ior","iridescence","iridescenceIOR","iridescenceMap","iridescenceThicknessMap","lightMap","lightMapIntensity","map","matcap","metalness","metalnessMap","normalMap","normalScale","opacity","roughness","roughnessMap","sheen","sheenColor","sheenColorMap","sheenRoughnessMap","shininess","specular","specularColor","specularColorMap","specularIntensity","specularIntensityMap","specularMap","thickness","transmission","transmissionMap"],Yv=new WeakMap,jv=new WeakMap,Zv=new WeakMap,Km=class{constructor(e){this.renderObjects=new WeakMap,this.hasNode=this.containsNode(e),this.hasAnimation=e.object.isSkinnedMesh===!0,this.refreshUniforms=m3,this.renderId=0}firstInitialization(e){return this.renderObjects.has(e)===!1?(this.getRenderObjectData(e),!0):!1}needsVelocity(e){let t=e.getMRT();return t!==null&&t.has("velocity")}getRenderObjectData(e){let t=this.renderObjects.get(e);if(t===void 0){let{geometry:i,object:s}=e;if(t={geometryId:i.id,worldMatrix:s.matrixWorld.clone()},s.center&&(t.center=s.center.clone()),s.morphTargetInfluences&&(t.morphTargetInfluences=s.morphTargetInfluences.slice()),e.bundle!==null&&(t.version=e.bundle.version),e.material.transmission>0){let{width:a,height:l}=e.context;t.bufferWidth=a,t.bufferHeight=l}let{environmentIntensity:r,environmentRotation:o}=e.scene;t.environmentIntensity=r,t.environmentRotation=o.clone(),t.lights=this.getLightsData(e.lightsNode.getLights(),[]),this.renderObjects.set(e,t)}return t}getAttributesData(e){let t={};for(let i in e){let s=e[i];t[i]={id:s.isInterleavedBufferAttribute?s.data.uuid:s.id,version:s.isInterleavedBufferAttribute?s.data.version:s.version}}return t}containsNode(e){let t=e.material;for(let i in t)if(t[i]&&t[i].isNode)return!0;return!!(e.context.modelViewMatrix||e.context.modelNormalViewMatrix||e.context.getAO||e.context.getShadow)}getGeometryData(e){let t=Zv.get(e);return t===void 0&&(t={_renderId:-1,_equal:!1,attributes:this.getAttributesData(e.attributes),indexId:e.index?e.index.id:null,indexVersion:e.index?e.index.version:null,drawRange:{start:e.drawRange.start,count:e.drawRange.count}},Zv.set(e,t)),t}getMaterialData(e){let t=jv.get(e);if(t===void 0){t={_renderId:-1,_equal:!1};for(let i of this.refreshUniforms){let s=e[i];s!=null&&(typeof s=="object"&&s.clone!==void 0?s.isTexture===!0?t[i]={id:s.id,version:0}:t[i]=s.clone():t[i]=s)}jv.set(e,t)}return t}equals(e,t,i){let{object:s,material:r,geometry:o}=e,a=this.getRenderObjectData(e);if(a.worldMatrix.equals(s.matrixWorld)!==!0)return a.worldMatrix.copy(s.matrixWorld),!1;let l=this.getMaterialData(e.material);if(l._renderId!==i){l._renderId=i;for(let d in l){let h=l[d],f=r[d];if(d!=="_renderId"&&d!=="_equal"){if(h.equals!==void 0){if(h.equals(f)===!1)return h.copy(f),l._equal=!1,!1}else if(f.isTexture===!0){if(h.id!==f.id||h.version!==f.version)return h.id=f.id,h.version=f.version,l._equal=!1,!1}else if(h!==f)return l[d]=f,l._equal=!1,!1}}if(l.transmission>0){let{width:d,height:h}=e.context;if(a.bufferWidth!==d||a.bufferHeight!==h)return a.bufferWidth=d,a.bufferHeight=h,l._equal=!1,!1}l._equal=!0}else if(l._equal===!1)return!1;if(a.geometryId!==o.id)return a.geometryId=o.id,!1;let c=this.getGeometryData(e.geometry);if(c._renderId!==i){c._renderId=i;let d=o.attributes,h=c.attributes,f=0,m=0;for(let b in d)f++;for(let b in h){m++;let A=h[b],S=d[b];if(S===void 0)return delete h[b],c._equal=!1,!1;let R=S.isInterleavedBufferAttribute?S.data.uuid:S.id,_=S.isInterleavedBufferAttribute?S.data.version:S.version;if(A.id!==R||A.version!==_)return A.id=R,A.version=_,c._equal=!1,!1}if(m!==f)return c.attributes=this.getAttributesData(d),c._equal=!1,!1;let y=o.index,x=c.indexId,g=c.indexVersion,w=y?y.id:null,E=y?y.version:null;if(x!==w||g!==E)return c.indexId=w,c.indexVersion=E,c._equal=!1,!1;if(c.drawRange.start!==o.drawRange.start||c.drawRange.count!==o.drawRange.count)return c.drawRange.start=o.drawRange.start,c.drawRange.count=o.drawRange.count,c._equal=!1,!1;c._equal=!0}else if(c._equal===!1)return!1;if(a.morphTargetInfluences){let d=!1;for(let h=0;h<a.morphTargetInfluences.length;h++)a.morphTargetInfluences[h]!==s.morphTargetInfluences[h]&&(a.morphTargetInfluences[h]=s.morphTargetInfluences[h],d=!0);if(d)return!1}if(a.lights){for(let d=0;d<t.length;d++)if(a.lights[d].map!==t[d].map)return!1}let u=e.scene;return u.environment!==null&&r.envMap===null&&(a.environmentIntensity!==u.environmentIntensity||a.environmentRotation.equals(u.environmentRotation)===!1)?(a.environmentIntensity=u.environmentIntensity,a.environmentRotation.copy(u.environmentRotation),!1):a.center&&a.center.equals(s.center)===!1?(a.center.copy(s.center),!1):(e.bundle!==null&&(a.version=e.bundle.version),!0)}getLightsData(e,t){t.length=0;for(let i of e)i.isSpotLight===!0&&i.map!==null&&t.push({map:i.map.version});return t}getLights(e,t){let i=Yv.get(e);return i===void 0&&(i={renderId:-1,lightsData:[]},Yv.set(e,i)),i.renderId===t||(i.renderId=t,this.getLightsData(e.getLights(),i.lightsData)),i.lightsData}needsRefresh(e,t){if(this.hasNode||this.hasAnimation||this.firstInitialization(e)||this.needsVelocity(t.renderer))return!0;let{renderId:i}=t;if(this.renderId!==i)return this.renderId=i,!0;let s=e.object.static===!0,r=e.bundle!==null&&e.bundle.static===!0&&this.getRenderObjectData(e).version===e.bundle.version;if(s||r)return!1;let o=this.getLights(e.lightsNode,i);return this.equals(e,o,i)!==!0}},g3=[/^StackTrace\.js$/,/^TSLCore\.js$/,/^.*Node\.js$/,/^three\.webgpu.*\.js$/];nn=class{constructor(e=null){this.isStackTrace=!0,this.stack=x3(e||new Error().stack)}getLocation(){if(this.stack.length===0)return"[Unknown location]";let e=this.stack[0],t=e.fn;return`${t?`"${t}()" at `:""}"${e.file}:${e.line}"`}getError(e){if(this.stack.length===0)return e;let t=this.stack.map(i=>{let s=`${i.file}:${i.line}:${i.column}`;return i.fn?`    at ${i.fn} (${s})`:`    at ${s}`}).join(`
`);return`${e}
${t}`}};e0=n=>Qx(n),t0=n=>Qx(n),Nb=(...n)=>Qx(n),y3=new Map([[1,"float"],[2,"vec2"],[3,"vec3"],[4,"vec4"],[9,"mat3"],[16,"mat4"]]),Kv=new WeakMap;Na={VERTEX:"vertex",FRAGMENT:"fragment"},xt={NONE:"none",FRAME:"frame",RENDER:"render",OBJECT:"object"},w3={BOOLEAN:"bool",INTEGER:"int",FLOAT:"float",VECTOR2:"vec2",VECTOR3:"vec3",VECTOR4:"vec4",MATRIX2:"mat2",MATRIX3:"mat3",MATRIX4:"mat4"},Cs={READ_ONLY:"readOnly",WRITE_ONLY:"writeOnly",READ_WRITE:"readWrite"},Fb=["fragment","vertex"],A3=["setup","analyze","generate"],E3=[...Fb,"compute"],Wa=["x","y","z","w"],R3={analyze:"setup",generate:"analyze"},C3=0,Le=class n extends yi{static get type(){return"Node"}constructor(e=null){super(),this.nodeType=e,this.updateType=xt.NONE,this.updateBeforeType=xt.NONE,this.updateAfterType=xt.NONE,this.version=0,this.name="",this.global=!1,this.parents=!1,this.isNode=!0,this._beforeNodes=null,this._cacheKey=null,this._uuid=null,this._cacheKeyVersion=0,this.id=C3++,this.stackTrace=null,n.captureStackTrace===!0&&(this.stackTrace=new nn)}set needsUpdate(e){e===!0&&this.version++}get uuid(){return this._uuid===null&&(this._uuid=_s.generateUUID()),this._uuid}get type(){return this.constructor.type}onUpdate(e,t){return this.updateType=t,this.update=e.bind(this),this}onFrameUpdate(e){return this.onUpdate(e,xt.FRAME)}onRenderUpdate(e){return this.onUpdate(e,xt.RENDER)}onObjectUpdate(e){return this.onUpdate(e,xt.OBJECT)}onReference(e){return this.updateReference=e.bind(this),this}updateReference(){return this}isGlobal(){return this.global}*getChildren(){for(let{childNode:e}of this._getChildren())yield e}dispose(){this.dispatchEvent({type:"dispose"})}traverse(e){e(this);for(let t of this.getChildren())t.traverse(e)}_getChildren(e=new Set){let t=[];e.add(this);for(let i of Object.getOwnPropertyNames(this)){let s=this[i];if(!(i.startsWith("_")===!0||e.has(s))){if(Array.isArray(s)===!0)for(let r=0;r<s.length;r++){let o=s[r];o&&o.isNode===!0&&t.push({property:i,index:r,childNode:o})}else if(s&&s.isNode===!0)t.push({property:i,childNode:s});else if(s&&Object.getPrototypeOf(s)===Object.prototype)for(let r in s){if(r.startsWith("_")===!0)continue;let o=s[r];o&&o.isNode===!0&&t.push({property:i,index:r,childNode:o})}}}return t}getCacheKey(e=!1,t=null){if(e=e||this.version!==this._cacheKeyVersion,e===!0||this._cacheKey===null){t===null&&(t=new Set);let i=[];for(let{property:s,childNode:r}of this._getChildren(t))i.push(e0(s.slice(0,-4)),r.getCacheKey(e,t));this._cacheKey=Nb(t0(i),this.customCacheKey()),this._cacheKeyVersion=this.version}return this._cacheKey}customCacheKey(){return this.id}getScope(){return this}getHash(){return String(this.id)}getUpdateType(){return this.updateType}getUpdateBeforeType(){return this.updateBeforeType}getUpdateAfterType(){return this.updateAfterType}getElementType(e){let t=this.getNodeType(e);return e.getElementType(t)}getMemberType(){return"void"}getNodeType(e,t=null){let i=e.getDataFromNode(this),s;return t!==null?(i.typeFromOutput=i.typeFromOutput||{},s=i.typeFromOutput[t],s===void 0&&(s=this.generateNodeType(e,t),i.typeFromOutput[t]=s)):(s=i.type,s===void 0&&(s=this.generateNodeType(e),i.type=s)),s}generateNodeType(e,t=null){let i=e.getNodeProperties(this);return i.outputNode?i.outputNode.getNodeType(e,t):this.nodeType}getShared(e){let t=this.getHash(e),i=e.getNodeFromHash(t),s=null;if(i&&i!==this)s=i;else if(e.context.overrideNodes){let r=e.context.overrideNodes.get(this);if(r){let o=e.getDataFromNode(this);o.isOverwritten!==!0?(o.isOverwritten=!0,s=r(e).overrideNode(this,null),o.sharedNode=s):s=o.sharedNode}}return s||this}getArrayCount(){return null}setup(e){let t=e.getNodeProperties(this),i=0;for(let s of this.getChildren())t["node"+i++]=s;return t.outputNode||null}analyze(e,t=null){let i=e.increaseUsage(this);if(this.parents===!0){let s=e.getDataFromNode(this,"any");s.stages=s.stages||{},s.stages[e.shaderStage]=s.stages[e.shaderStage]||[],s.stages[e.shaderStage].push(t)}if(i===1){let s=e.getNodeProperties(this);for(let r of Object.values(s))r&&r.isNode===!0&&r.build(e,this)}}generate(e,t){let{outputNode:i}=e.getNodeProperties(this);if(i&&i.isNode===!0)return i.build(e,t)}updateBefore(){xe("Abstract function.")}updateAfter(){xe("Abstract function.")}update(){xe("Abstract function.")}before(e){return this._beforeNodes===null&&(this._beforeNodes=[]),this._beforeNodes.push(e),this}build(e,t=null){let i=this.getShared(e);if(this!==i)return i.build(e,t);if(this._beforeNodes!==null){let l=this._beforeNodes;this._beforeNodes=null;for(let c of l)c.build(e,t);this._beforeNodes=l}let s=e.getDataFromNode(this);s.buildStages=s.buildStages||{},s.buildStages[e.buildStage]=!0;let r=R3[e.buildStage];if(r&&s.buildStages[r]!==!0){let l=e.getBuildStage();e.setBuildStage(r),this.build(e),e.setBuildStage(l)}e.addChain(this);let o=null,a=e.getBuildStage();if(a==="setup"){e.addNode(this),this.updateReference(e);let l=e.getNodeProperties(this);if(l.initialized!==!0){l.initialized=!0,l.outputNode=this.setup(e)||l.outputNode||null;for(let c of Object.values(l))if(c&&c.isNode===!0){if(c.parents===!0){let u=e.getNodeProperties(c);u.parents=u.parents||[],u.parents.push(this)}c.build(e)}e.addSequentialNode(this)}o=l.outputNode}else if(a==="analyze")this.analyze(e,t);else if(a==="generate"){if(this.generate.length<2){let c=this.getNodeType(e),u=e.getDataFromNode(this);o=u.snippet,o===void 0?u.generated===void 0?(u.generated=!0,o=this.generate(e)||"",u.snippet=o):(xe("Node: Recursion detected.",this),o="/* Recursion detected. */"):u.flowCodes!==void 0&&e.context.nodeBlock!==void 0&&e.addFlowCodeHierarchy(this,e.context.nodeBlock),o=e.format(o,c,t)}else o=this.generate(e,t)||"";o===""&&t!==null&&t!=="void"&&t!=="OutputType"&&(Te(`TSL: Invalid generated code, expected a "${t}".`),o=e.generateConst(t))}return e.removeChain(this),o}getSerializeChildren(){return this._getChildren()}serialize(e){let t=this.getSerializeChildren(),i={};for(let{property:s,index:r,childNode:o}of t)r!==void 0?(i[s]===void 0&&(i[s]=Number.isInteger(r)?[]:{}),i[s][r]=o.toJSON(e.meta).uuid):i[s]=o.toJSON(e.meta).uuid;Object.keys(i).length>0&&(e.inputNodes=i)}deserialize(e){if(e.inputNodes!==void 0){let t=e.meta.nodes;for(let i in e.inputNodes)if(Array.isArray(e.inputNodes[i])){let s=[];for(let r of e.inputNodes[i])s.push(t[r]);this[i]=s}else if(typeof e.inputNodes[i]=="object"){let s={};for(let r in e.inputNodes[i]){let o=e.inputNodes[i][r];s[r]=t[o]}this[i]=s}else{let s=e.inputNodes[i];this[i]=t[s]}}}toJSON(e){let{uuid:t,type:i}=this,s=e===void 0||typeof e=="string";s&&(e={textures:{},images:{},nodes:{}});let r=e.nodes[t];r===void 0&&(r={uuid:t,type:i,meta:e,metadata:{version:4.7,type:"Node",generator:"Node.toJSON"}},s!==!0&&(e.nodes[r.uuid]=r),this.serialize(r),delete r.meta);function o(a){let l=[];for(let c in a){let u=a[c];delete u.metadata,l.push(u)}return l}if(s){let a=o(e.textures),l=o(e.images),c=o(e.nodes);a.length>0&&(r.textures=a),l.length>0&&(r.images=l),c.length>0&&(r.nodes=c)}return r}};Le.captureStackTrace=!1;nr=class extends Le{static get type(){return"ArrayElementNode"}constructor(e,t){super(),this.node=e,this.indexNode=t,this.isArrayElementNode=!0}generateNodeType(e){return this.node.getElementType(e)}getMemberType(e,t){return this.node.getMemberType(e,t)}generate(e){let t=this.indexNode.getNodeType(e),i=this.node.build(e),s=this.indexNode.build(e,!e.isVector(t)&&e.isInteger(t)?t:"uint");return`${i}[ ${s} ]`}},nd=class extends Le{static get type(){return"ConvertNode"}constructor(e,t){super(),this.node=e,this.convertTo=t}generateNodeType(e){let t=this.node.getNodeType(e),i=null;for(let s of this.convertTo.split("|"))(i===null||e.getTypeLength(t)===e.getTypeLength(s))&&(i=s);return i}serialize(e){super.serialize(e),e.convertTo=this.convertTo}deserialize(e){super.deserialize(e),this.convertTo=e.convertTo}generate(e,t){let i=this.node,s=this.getNodeType(e),r=i.build(e,s);return e.format(r,s,t)}},Yt=class extends Le{static get type(){return"TempNode"}constructor(e=null){super(e),this.isTempNode=!0}hasDependencies(e){return e.getDataFromNode(this).usageCount>1}build(e,t){if(e.getBuildStage()==="generate"){let s=e.getVectorType(this.getNodeType(e,t)),r=e.getDataFromNode(this);if(r.propertyName!==void 0)return e.format(r.propertyName,s,t);if(s!=="void"&&t!=="void"&&this.hasDependencies(e)){let o=super.build(e,s),a=e.getVarFromNode(this,null,s),l=e.getPropertyName(a);return e.addLineFlowCode(`${l} = ${o}`,this),r.snippet=o,r.propertyName=l,e.format(r.propertyName,s,t)}}return super.build(e,t)}},Jm=class extends Yt{static get type(){return"JoinNode"}constructor(e=[],t=null){super(t),this.nodes=e}generateNodeType(e){return this.nodeType!==null?e.getVectorType(this.nodeType):e.getTypeFromLength(this.nodes.reduce((t,i)=>t+e.getTypeLength(i.getNodeType(e)),0))}generate(e,t){let i=this.getNodeType(e),s=e.getTypeLength(i),r=this.nodes,o=e.getComponentType(i),a=[],l=0;for(let u of r){if(l>=s){Te(`TSL: Length of parameters exceeds maximum length of function '${i}()' type.`,this.stackTrace);break}let d=u.getNodeType(e),h=e.getTypeLength(d),f;if(l+h>s&&(Te(`TSL: Length of '${i}()' data exceeds maximum length of output type.`,this.stackTrace),h=s-l,d=e.getTypeFromLength(h)),l+=h,f=u.build(e,d),e.getComponentType(d)!==o){let y=e.getTypeFromLength(h,o);f=e.format(f,d,y)}a.push(f)}let c=`${e.getType(i)}( ${a.join(", ")} )`;return e.format(c,i,t)}},N3=Wa.join(""),id=class extends Le{static get type(){return"SplitNode"}constructor(e,t="x"){super(),this.node=e,this.components=t,this.isSplitNode=!0}getVectorLength(){let e=this.components.length;for(let t of this.components)e=Math.max(Wa.indexOf(t)+1,e);return e}getComponentType(e){return e.getComponentType(this.node.getNodeType(e))}generateNodeType(e){return e.getTypeFromLength(this.components.length,this.getComponentType(e))}getScope(){return this.node.getScope()}generate(e,t){let i=this.node,s=e.getTypeLength(i.getNodeType(e)),r=null;if(s>1){let o=null;this.getVectorLength()>=s&&(o=e.getTypeFromLength(this.getVectorLength(),this.getComponentType(e)));let l=i.build(e,o);this.components.length===s&&this.components===N3.slice(0,this.components.length)?r=e.format(l,o,t):r=e.format(`${l}.${this.components}`,this.getNodeType(e),t)}else r=i.build(e,t);return r}serialize(e){super.serialize(e),e.components=this.components}deserialize(e){super.deserialize(e),this.components=e.components}},Qm=class extends Yt{static get type(){return"SetNode"}constructor(e,t,i){super(),this.sourceNode=e,this.components=t,this.targetNode=i}generateNodeType(e){return this.sourceNode.getNodeType(e)}generate(e){let{sourceNode:t,components:i,targetNode:s}=this,r=this.getNodeType(e),o=e.getComponentType(s.getNodeType(e)),a=e.getTypeFromLength(i.length,o),l=s.build(e,a),c=t.build(e,r),u=e.getTypeLength(r),d=[];for(let h=0;h<u;h++){let f=Wa[h];f===i[0]?(d.push(l),h+=i.length-1):d.push(c+"."+f)}return`${e.getType(r)}( ${d.join(", ")} )`}},eg=class extends Yt{static get type(){return"FlipNode"}constructor(e,t){super(),this.sourceNode=e,this.components=t}generateNodeType(e){return this.sourceNode.getNodeType(e)}generate(e){let{components:t,sourceNode:i}=this,s=this.getNodeType(e),r=i.build(e),o=e.getVarFromNode(this),a=e.getPropertyName(o);e.addLineFlowCode(a+" = "+r,this);let l=e.getTypeLength(s),c=[],u=0;for(let d=0;d<l;d++){let h=Wa[d];h===t[u]?(c.push("1.0 - "+(a+"."+h)),u++):c.push(a+"."+h)}return`${e.getType(s)}( ${c.join(", ")} )`}},Fc=class extends Le{static get type(){return"InputNode"}constructor(e,t=null){super(t),this.isInputNode=!0,this.value=e,this.precision=null}generateNodeType(){return this.nodeType===null?Lr(this.value):this.nodeType}getInputType(e){return this.getNodeType(e)}setPrecision(e){return this.precision=e,this}serialize(e){super.serialize(e),e.value=this.value,this.value&&this.value.toArray&&(e.value=this.value.toArray()),e.valueType=Lr(this.value),e.nodeType=this.nodeType,e.valueType==="ArrayBuffer"&&(e.value=S3(e.value)),e.precision=this.precision}deserialize(e){super.deserialize(e),this.nodeType=e.nodeType,this.value=Array.isArray(e.value)?n0(e.valueType,...e.value):e.value,this.precision=e.precision||null,this.value&&this.value.fromArray&&(this.value=this.value.fromArray(e.value))}generate(){xe("Abstract function.")}},Jv=/float|u?int/,Wi=class extends Fc{static get type(){return"ConstNode"}constructor(e,t=null){super(e,t),this.isConstNode=!0}generateConst(e){return e.generateConst(this.getNodeType(e),this.value)}generate(e,t){let i=this.getNodeType(e);return Jv.test(i)&&Jv.test(t)?e.generateConst(t,this.value):e.format(this.generateConst(e),i,t)}},tg=class extends Le{static get type(){return"MemberNode"}constructor(e,t){super(),this.structNode=e,this.property=t,this.isMemberNode=!0}hasMember(e){return this.structNode.isMemberNode&&this.structNode.hasMember(e)===!1?!1:this.structNode.getMemberType(e,this.property)!=="void"}generateNodeType(e){return this.hasMember(e)===!1?"float":this.structNode.getMemberType(e,this.property)}getMemberType(e,t){if(this.hasMember(e)===!1)return"float";let i=this.getNodeType(e);return e.getStructTypeNode(i).getMemberType(e,t)}generate(e){if(this.hasMember(e)===!1){xe(`TSL: Member "${this.property}" does not exist in struct.`,this.stackTrace);let i=this.getNodeType(e);return e.generateConst(i)}return this.structNode.build(e)+"."+this.property}},Vr=null,ng=new Map;P3=n=>n.replace(/r|s/g,"x").replace(/g|t/g,"y").replace(/b|p/g,"z").replace(/a|q/g,"w"),Qv=n=>P3(n).split("").sort().join("");Le.prototype.assign=function(...n){if(this.isStackNode!==!0)return Vr!==null?Vr.assign(this,...n):Te("TSL: No stack defined for assign operation. Make sure the assign is inside a Fn().",new nn),this;{let e=ng.get("assign");return this.addToStack(e(...n))}};Le.prototype.toVarIntent=function(){return this};Le.prototype.get=function(n){return new tg(this,n)};Nc={};Ss=["x","y","z","w"],Ms=["r","g","b","a"],ws=["s","t","p","q"];for(let n=0;n<4;n++){let e=Ss[n],t=Ms[n],i=ws[n];Fh(e,t,i);for(let s=0;s<4;s++){e=Ss[n]+Ss[s],t=Ms[n]+Ms[s],i=ws[n]+ws[s],Fh(e,t,i);for(let r=0;r<4;r++){e=Ss[n]+Ss[s]+Ss[r],t=Ms[n]+Ms[s]+Ms[r],i=ws[n]+ws[s]+ws[r],Fh(e,t,i);for(let o=0;o<4;o++)e=Ss[n]+Ss[s]+Ss[r]+Ss[o],t=Ms[n]+Ms[s]+Ms[r]+Ms[o],i=ws[n]+ws[s]+ws[r]+ws[o],Fh(e,t,i)}}}for(let n=0;n<32;n++)Nc[n]={get(){this._cache=this._cache||{};let e=this._cache[n];return e===void 0&&(e=new nr(this,new Wi(n,"uint")),this._cache[n]=e),e},set(e){this[n].assign(Ie(e))}};Object.defineProperties(Le.prototype,Nc);F3=function(n,e=null){let t=Lr(n);return t==="node"?n:e===null&&(t==="float"||t==="boolean")||t&&t!=="shader"&&t!=="string"?Ie(rg(n,e)):t==="shader"?n.isFn?n:U(n):n},I3=function(n,e=null){for(let t in n)n[t]=Ie(n[t],e);return n},D3=function(n,e=null){let t=n.length;for(let i=0;i<t;i++)n[i]=Ie(n[i],e);return n},Ib=function(n,e=null,t=null,i=null){function s(u){return i!==null?(u=Ie(Object.assign(u,i)),i.intent===!0&&(u=u.toVarIntent())):u=Ie(u),u}let r,o=e,a,l;function c(u){let d;return o?d=/[a-z]/i.test(o)?o+"()":o:d=n.type,a!==void 0&&u.length<a?(Te(`TSL: "${d}" parameter length is less than minimum required.`,new nn),u.concat(new Array(a-u.length).fill(0))):l!==void 0&&u.length>l?(Te(`TSL: "${d}" parameter length exceeds limit.`,new nn),u.slice(0,l)):u}return e===null?r=(...u)=>s(new n(...vo(c(u)))):t!==null?(t=Ie(t),r=(...u)=>s(new n(e,...vo(c(u)),t))):r=(...u)=>s(new n(e,...vo(c(u)))),r.setParameterLength=(...u)=>(u.length===1?a=l=u[0]:u.length===2&&([a,l]=u),r),r.setName=u=>(o=u,r),r},L3=function(n,...e){return new n(...vo(e))},ig=class extends Le{constructor(e,t){super(),this.shaderNode=e,this.rawInputs=t,this.isShaderCallNodeInternal=!0}generateNodeType(e){return this.shaderNode.nodeType||this.getOutputNode(e).getNodeType(e)}getElementType(e){return this.getOutputNode(e).getElementType(e)}getMemberType(e,t){return this.getOutputNode(e).getMemberType(e,t)}call(e){let{shaderNode:t,rawInputs:i}=this,s=e.getNodeProperties(t),r=e.getClosestSubBuild(t.subBuilds)||"",o=r||"default";if(s[o])return s[o];let a=e.subBuildFn,l=e.fnCall;e.subBuildFn=r,e.fnCall=this;let c=null;if(t.layout){if(i){let h=t.layout.inputs;if(Db(i)){let f=i;for(let m=0;m<h.length;m++){let y=f[m];y&&y.isNode&&y.build(e)}}else{let f=i[0];for(let m of h){let y=f[m.name];y&&y.isNode&&y.build(e)}}}let u=e.buildFunctionNode(t);e.addInclude(u);let d=i?U3(i):null;c=u.call(d)}else{let u=new Proxy(e,{get:(y,x,g)=>{let w;return Symbol.iterator===x?w=function*(){yield void 0}:w=Reflect.get(y,x,g),w}}),d=i?B3(i):null,h=Array.isArray(i)?i.length>0:i!==null,f=t.jsFunc,m=h||f.length>1?f(d,u):f(u);c=Ie(m)}return e.subBuildFn=a,e.fnCall=l,t.once&&(s[o]=c),c}setupOutput(e){return e.addStack(),e.stack.outputNode=this.call(e),e.removeStack()}getOutputNode(e){let t=e.getNodeProperties(this),i=e.getSubBuildOutput(this);return t[i]=t[i]||this.setupOutput(e),t[i].subBuild=e.getClosestSubBuild(this),t[i]}build(e,t=null){let i=null,s=e.getBuildStage(),r=e.getNodeProperties(this),o=e.getSubBuildOutput(this),a=this.getOutputNode(e),l=e.fnCall;if(e.fnCall=this,s==="setup"){let c=e.getSubBuildProperty("initialized",this);if(r[c]!==!0&&(r[c]=!0,r[o]=this.getOutputNode(e),r[o].build(e),this.shaderNode.subBuilds))for(let u of e.chaining){let d=e.getDataFromNode(u,"any");d.subBuilds=d.subBuilds||new Set;for(let h of this.shaderNode.subBuilds)d.subBuilds.add(h)}i=r[o]}else s==="analyze"?a.build(e,t):s==="generate"&&(i=a.build(e,t)||"");return e.fnCall=l,i}};sg=class extends Le{constructor(e,t){super(t),this.jsFunc=e,this.layout=null,this.global=!0,this.once=!1}setLayout(e){return this.layout=e,this}getLayout(){return this.layout}call(e=null){return new ig(this,e)}setup(){return this.call()}},O3=[!1,!0],V3=[0,1,2,3],k3=[-1,-2],Lb=[.5,1.5,1/3,1e-6,1e6,Math.PI,Math.PI*2,1/Math.PI,2/Math.PI,1/(Math.PI*2),Math.PI/2],i0=new Map;for(let n of O3)i0.set(n,new Wi(n));s0=new Map;for(let n of V3)s0.set(n,new Wi(n,"uint"));r0=new Map([...s0].map(n=>new Wi(n.value,"int")));for(let n of k3)r0.set(n,new Wi(n,"int"));Ud=new Map([...r0].map(n=>new Wi(n.value)));for(let n of Lb)Ud.set(n,new Wi(n));for(let n of Lb)Ud.set(-n,new Wi(-n));Bd={bool:i0,uint:s0,ints:r0,float:Ud},eb=new Map([...i0,...Ud]),rg=(n,e)=>eb.has(n)?eb.get(n):n.isNode===!0?n:new Wi(n,e),_n=function(n,e=null){return(...t)=>{for(let s of t)if(s===void 0)return Te(`TSL: Invalid parameter for the type "${n}".`,new nn),new Wi(0,n);if((t.length===0||!["bool","float","int","uint"].includes(n)&&t.every(s=>{let r=typeof s;return r!=="object"&&r!=="function"}))&&(t=[n0(n,...t)]),t.length===1&&e!==null&&e.has(t[0]))return Cc(e.get(t[0]));if(t.length===1){let s=rg(t[0],n);return s.nodeType===n?Cc(s):Cc(new nd(s,n))}let i=t.map(s=>rg(s));return Cc(new Jm(i,n))}};Ub=n=>n!=null?n.nodeType||n.convertTo||(typeof n=="string"?n:null):null;Ie=(n,e=null)=>F3(n,e),Cc=(n,e=null)=>Ie(n,e).toVarIntent(),Od=(n,e=null)=>new I3(n,e),vo=(n,e=null)=>new D3(n,e),ht=(n,e=null,t=null,i=null)=>new Ib(n,e,t,i),fe=(n,...e)=>new L3(n,...e),ce=(n,e=null,t=null,i={})=>new Ib(n,e,t,{...i,intent:!0}),o0=(n,e)=>new Proxy(n,{get(t,i,s){return Reflect.get(e,i,s)},set(t,i,s){return Reflect.set(e,i,s)}}),z3=0,og=class extends Le{constructor(e,t=null){super();let i=null;t!==null&&(typeof t=="object"?i=t.return:(typeof t=="string"?i=t:Te("TSL: Invalid layout type.",new nn),t=null)),this.shaderNode=new Ia(e,i),t!==null&&this.setLayout(t),this.isFn=!0}setLayout(e){let t=this.shaderNode.nodeType;if(typeof e.inputs!="object"){let i={name:"fn"+z3++,type:t,inputs:[]};for(let s in e)s!=="return"&&i.inputs.push({name:s,type:e[s]});e=i}return this.shaderNode.setLayout(e),this}generateNodeType(e){return this.shaderNode.getNodeType(e)||"float"}call(...e){let t=this.shaderNode.call(e);return this.shaderNode.nodeType==="void"&&t.toStack(),t.toVarIntent()}once(e=null){return this.shaderNode.once=!0,this.shaderNode.subBuilds=e,this}generate(e){let t=this.getNodeType(e);return Te('TSL: "Fn()" was declared but not invoked. Try calling it like "Fn()( ...params )".',this.stackTrace),e.generateConst(t)}};ag=n=>{Vr=n},Bb=()=>Vr,Ve=(...n)=>Vr.If(...n),G3=(...n)=>Vr.Switch(...n);J("toStack",Vd);Ob=new _n("color"),N=new _n("float",Bd.float),F=new _n("int",Bd.ints),oe=new _n("uint",Bd.uint),Ai=new _n("bool",Bd.bool),_e=new _n("vec2"),qt=new _n("ivec2"),a0=new _n("uvec2"),Vb=new _n("bvec2"),V=new _n("vec3"),l0=new _n("ivec3"),No=new _n("uvec3"),c0=new _n("bvec3"),Oe=new _n("vec4"),u0=new _n("ivec4"),h0=new _n("uvec4"),kb=new _n("bvec4"),kd=new _n("mat2"),Ei=new _n("mat3"),Br=new _n("mat4");J("toColor",Ob);J("toFloat",N);J("toInt",F);J("toUint",oe);J("toBool",Ai);J("toVec2",_e);J("toIVec2",qt);J("toUVec2",a0);J("toBVec2",Vb);J("toVec3",V);J("toIVec3",l0);J("toUVec3",No);J("toBVec3",c0);J("toVec4",Oe);J("toIVec4",u0);J("toUVec4",h0);J("toBVec4",kb);J("toMat2",kd);J("toMat3",Ei);J("toMat4",Br);zb=ht(nr).setParameterLength(2),Gb=(n,e)=>new nd(Ie(n),e),H3=(n,e)=>new id(Ie(n),e);J("element",zb);J("convert",Gb);W3=n=>(xe("TSL: append() has been renamed to Stack().",new nn),Vd(n));J("append",n=>(xe("TSL: .append() has been renamed to .toStack().",new nn),Vd(n)));vt=class extends Le{static get type(){return"PropertyNode"}constructor(e,t=null,i=!1,s=null){super(e),this.name=t,this.varying=i,this.placeholderNode=Ie(s),this.isPropertyNode=!0,this.global=!0}getNodeType(e){let t=super.getNodeType(e);return t==="output"?e.getOutputType():t}customCacheKey(){return e0(this.type+":"+(this.name||"")+":"+(this.varying?"1":"0"))}getHash(e){return this.name||super.getHash(e)}generate(e){let t;if(this.varying===!0)t=e.getVaryingFromNode(this,this.name),t.needsInterpolation=!0;else if(t=e.getVarFromNode(this,this.name),this.placeholderNode!==null&&e.hasWriteUsage(this)===!1){let i=this.placeholderNode.build(e,this.getNodeType(e));e.addLineFlowCode(`${e.getPropertyName(t)} = ${i}`,this)}return e.getPropertyName(t)}},sr=(n,e,t=null)=>new vt(n,e,!1,t),Po=(n,e,t=null)=>new vt(n,e,!0,t),Jn=fe(vt,"vec4","DiffuseColor"),$3=fe(vt,"vec3","DiffuseContribution"),lg=fe(vt,"vec3","EmissiveColor"),Hb=fe(vt,"float","Roughness"),q3=fe(vt,"float","Metalness"),X3=fe(vt,"float","Clearcoat"),Y3=fe(vt,"float","ClearcoatRoughness"),j3=fe(vt,"vec3","Sheen"),Z3=fe(vt,"float","SheenRoughness"),Wb=fe(vt,"float","Iridescence"),K3=fe(vt,"float","IridescenceIOR"),J3=fe(vt,"float","IridescenceThickness"),cg=fe(vt,"float","AlphaT"),$b=fe(vt,"float","Anisotropy"),Jh=fe(vt,"vec3","AnisotropyT"),Da=fe(vt,"vec3","AnisotropyB"),Q3=fe(vt,"color","SpecularColor"),eP=fe(vt,"color","SpecularColorBlended"),tP=fe(vt,"float","SpecularF90"),nP=fe(vt,"float","Shininess"),La=fe(vt,"output","Output"),Qh=fe(vt,"float","dashSize"),ug=fe(vt,"float","gapSize"),iP=fe(vt,"float","pointWidth"),sP=fe(vt,"float","IOR"),rP=fe(vt,"float","Transmission"),oP=fe(vt,"float","Thickness"),aP=fe(vt,"float","AttenuationDistance"),lP=fe(vt,"color","AttenuationColor"),cP=fe(vt,"float","Dispersion"),hg=fe(vt,"float","AmbientOcclusion",!1,1),sd=class extends Le{static get type(){return"UniformGroupNode"}constructor(e,t=!1,i=1,s=null){super("string"),this.name=e,this.shared=t,this.order=i,this.updateType=s,this.isUniformGroup=!0}update(){this.needsUpdate=!0}serialize(e){super.serialize(e),e.name=this.name,e.version=this.version,e.shared=this.shared}deserialize(e){super.deserialize(e),this.name=e.name,this.version=e.version,this.shared=e.shared}},qb=(n,e=1,t=null)=>new sd(n,!1,e,t),zd=(n,e=0,t=null)=>new sd(n,!0,e,t),uP=zd("frame",0,xt.FRAME),it=zd("render",0,xt.RENDER),Xb=qb("object",1,xt.OBJECT),So=class extends Fc{static get type(){return"UniformNode"}constructor(e,t=null){super(e,t),this.isUniformNode=!0,this.name="",this.groupNode=Xb}setName(e){return this.name=e,this}label(e){return xe('TSL: "label()" has been deprecated. Use "setName()" instead.',new nn),this.setName(e)}setGroup(e){return this.groupNode=e,this}getGroup(){return this.groupNode}getUniformHash(e){return this.getHash(e)}onUpdate(e,t){return e=e.bind(this),super.onUpdate(i=>{let s=e(i,this);s!==void 0&&(this.value=s)},t)}getInputType(e){let t=super.getInputType(e);return t==="bool"&&(t="uint"),t}generate(e,t){let i=this.getNodeType(e),s=this.getUniformHash(e),r=e.getNodeFromHash(s);r===void 0&&(e.setHashNode(this,s),r=this);let o=r.getInputType(e),a=e.getUniformFromNode(r,o,e.shaderStage,this.name||e.context.nodeName),l=e.getPropertyName(a);e.context.nodeName!==void 0&&delete e.context.nodeName;let c=l;if(i==="bool"){let u=e.getDataFromNode(this),d=u.propertyName;if(d===void 0){let h=e.getVarFromNode(this,null,"bool");d=e.getPropertyName(h),u.propertyName=d,c=e.format(l,o,i),e.addLineFlowCode(`${d} = ${c}`,this)}c=d}return e.format(c,i,t)}},$e=(n,e)=>{let t=Ub(e||n);if(t===n&&(n=n0(t)),n&&n.isNode===!0){let i=n.value;n.traverse(s=>{s.isConstNode===!0&&(i=s.value)}),n=i}return new So(n,t)},rd=class extends Yt{static get type(){return"ArrayNode"}constructor(e,t,i=null){super(e),this.count=t,this.values=i,this.isArrayNode=!0}getArrayCount(){return this.count}generateNodeType(e){return this.nodeType===null?this.values[0].getNodeType(e):this.nodeType}getElementType(e){return this.getNodeType(e)}getMemberType(e,t){return this.nodeType===null?this.values[0].getMemberType(e,t):super.getMemberType(e,t)}generate(e){let t=this.getNodeType(e);return e.generateArray(t,this.count,this.values)}},Yb=(...n)=>{let e;if(n.length===1){let t=n[0];e=new rd(null,t.length,t)}else{let t=n[0],i=n[1];e=new rd(t,i)}return Ie(e)};J("toArray",(n,e)=>Yb(Array(e).fill(n)));dg=class extends Yt{static get type(){return"AssignNode"}constructor(e,t){super(),this.targetNode=e,this.sourceNode=t,this.isAssignNode=!0}hasDependencies(){return!1}generateNodeType(e,t){return t!=="void"?this.targetNode.getNodeType(e):"void"}needsSplitAssign(e){let{targetNode:t}=this;if(e.isAvailable("swizzleAssign")===!1&&t.isSplitNode&&t.components.length>1){let i=e.getTypeLength(t.node.getNodeType(e));return Wa.join("").slice(0,i)!==t.components}return!1}setup(e){let{targetNode:t,sourceNode:i}=this,s=t.getScope(),r=e.getDataFromNode(s);r.assign=!0;let o=e.getNodeProperties(this);o.sourceNode=i,o.targetNode=t.context({assign:!0})}generate(e,t){let{targetNode:i,sourceNode:s}=e.getNodeProperties(this),r=this.needsSplitAssign(e),o=i.build(e),a=i.getNodeType(e),l=s.build(e,a),c=s.getNodeType(e),u=e.getDataFromNode(this),d;if(u.initialized===!0)t!=="void"&&(d=o);else if(r){let h=e.getVarFromNode(this,null,a),f=e.getPropertyName(h);e.addLineFlowCode(`${f} = ${l}`,this);let m=i.node,x=m.node.context({assign:!0}).build(e);for(let g=0;g<m.components.length;g++){let w=m.components[g];e.addLineFlowCode(`${x}.${w} = ${f}[ ${g} ]`,this)}t!=="void"&&(d=o)}else d=`${o} = ${l}`,(t==="void"||c==="void")&&(e.addLineFlowCode(d,this),t!=="void"&&(d=o));return u.initialized=!0,e.format(d,a,t)}},jb=ht(dg).setParameterLength(2);J("assign",jb);fg=class extends Yt{static get type(){return"FunctionCallNode"}constructor(e=null,t={}){super(),this.functionNode=e,this.parameters=t}setParameters(e){return this.parameters=e,this}getParameters(){return this.parameters}generateNodeType(e){return this.functionNode.getNodeType(e)}getMemberType(e,t){return this.functionNode.getMemberType(e,t)}generate(e){let t=[],i=this.functionNode,s=i.getInputs(e),r=this.parameters,o=(l,c)=>{let u=c.type,d=u==="pointer",h;return d?h="&"+l.build(e):h=l.build(e,u),h};if(Array.isArray(r)){if(r.length>s.length)Te("TSL: The number of provided parameters exceeds the expected number of inputs in 'Fn()'."),r.length=s.length;else if(r.length<s.length)for(Te("TSL: The number of provided parameters is less than the expected number of inputs in 'Fn()'.");r.length<s.length;)r.push(N(0));for(let l=0;l<r.length;l++)t.push(o(r[l],s[l]))}else for(let l of s){let c=r[l.name];c!==void 0?t.push(o(c,l)):(Te(`TSL: Input '${l.name}' not found in 'Fn()'.`),t.push(o(N(0),l)))}return`${i.build(e,"property")}( ${t.join(", ")} )`}},Zb=(n,...e)=>(e=e.length>1||e[0]&&e[0].isNode===!0?vo(e):Od(e[0]),new fg(Ie(n),e));J("call",Zb);hP={"==":"equal","!=":"notEqual","<":"lessThan",">":"greaterThan","<=":"lessThanEqual",">=":"greaterThanEqual","%":"mod"},Zt=class n extends Yt{static get type(){return"OperatorNode"}constructor(e,t,i,...s){if(super(),s.length>0){let r=new n(e,t,i);for(let o=0;o<s.length-1;o++)r=new n(e,r,s[o]);t=r,i=s[s.length-1]}this.op=e,this.aNode=t,this.bNode=i,this.isOperatorNode=!0}getOperatorMethod(e,t){return e.getMethod(hP[this.op],t)}generateNodeType(e,t=null){let i=this.op,s=this.aNode,r=this.bNode,o=s.getNodeType(e),a=r?r.getNodeType(e):null;if(o==="void"||a==="void")return t||"void";if(i==="%")return o;if(i==="~"||i==="&"||i==="|"||i==="^"||i===">>"||i==="<<")return e.getIntegerType(o);if(i==="&&"||i==="||"||i==="^^")return"bool";if(i==="!"){let l=e.getTypeLength(o);return l>1?`bvec${l}`:"bool"}else if(i==="=="||i==="!="||i==="<"||i===">"||i==="<="||i===">="){let l=Math.max(e.getTypeLength(o),e.getTypeLength(a));return l>1?`bvec${l}`:"bool"}else{if(e.isMatrix(o)){if(a==="float")return o;if(e.isVector(a))return e.getVectorFromMatrix(o);if(e.isMatrix(a))return o}else if(e.isMatrix(a)){if(o==="float")return a;if(e.isVector(o))return e.getVectorFromMatrix(a)}return e.getTypeLength(a)>e.getTypeLength(o)?a:o}}generate(e,t){let i=this.op,{aNode:s,bNode:r}=this,o=this.getNodeType(e,t),a=null,l=null;o!=="void"?(a=s.getNodeType(e),l=r?r.getNodeType(e):null,i==="<"||i===">"||i==="<="||i===">="||i==="=="||i==="!="?e.isVector(a)?l=a:e.isVector(l)?a=l:a!==l&&(a=l="float"):i===">>"||i==="<<"?(a=o,l=e.changeComponentType(l,"uint")):i==="%"?(a=o,l=e.isInteger(a)&&e.isInteger(l)?l:a):e.isMatrix(a)?l==="float"?l="float":e.isVector(l)?l=e.getVectorFromMatrix(a):e.isMatrix(l)||(a=l=o):e.isMatrix(l)?a==="float"?a="float":e.isVector(a)?a=e.getVectorFromMatrix(l):a=l=o:a=l=o):a=l=o;let c=s.build(e,a),u=r?r.build(e,l):null,d=e.getFunctionOperator(i);if(t!=="void"){let h=e.renderer.coordinateSystem===Wn;if(i==="=="||i==="!="||i==="<"||i===">"||i==="<="||i===">=")return h?e.isVector(a)?e.format(`${this.getOperatorMethod(e,t)}( ${c}, ${u} )`,o,t):e.format(`( ${c} ${i} ${u} )`,o,t):e.format(`( ${c} ${i} ${u} )`,o,t);if(i==="%")return e.isInteger(l)?e.format(`( ${c} % ${u} )`,o,t):e.format(`${this.getOperatorMethod(e,o)}( ${c}, ${u} )`,o,t);if(i==="!")return h&&e.isVector(a)?e.format(`not( ${c} )`,t):e.format(`( ${i} ${c} )`,a,t);if(i==="~")return e.format(`( ${i} ${c} )`,a,t);if(d)return e.format(`${d}( ${c}, ${u} )`,o,t);if(e.isMatrix(a)&&l==="float")return e.format(`( ${u} ${i} ${c} )`,o,t);if(a==="float"&&e.isMatrix(l))return e.format(`${c} ${i} ${u}`,o,t);{let f=`( ${c} ${i} ${u} )`;return!h&&o==="bool"&&e.isVector(a)&&e.isVector(l)&&(f=`all${f}`),e.format(f,o,t)}}else if(a!=="void")return d?e.format(`${d}( ${c}, ${u} )`,o,t):e.isMatrix(a)&&l==="float"?e.format(`${u} ${i} ${c}`,o,t):e.format(`${c} ${i} ${u}`,o,t)}serialize(e){super.serialize(e),e.op=this.op}deserialize(e){super.deserialize(e),this.op=e.op}},hn=ce(Zt,"+").setParameterLength(2,1/0).setName("add"),_t=ce(Zt,"-").setParameterLength(2,1/0).setName("sub"),et=ce(Zt,"*").setParameterLength(2,1/0).setName("mul"),Fs=ce(Zt,"/").setParameterLength(2,1/0).setName("div"),Gd=ce(Zt,"%").setParameterLength(2).setName("mod"),Kb=ce(Zt,"==").setParameterLength(2).setName("equal"),Jb=ce(Zt,"!=").setParameterLength(2).setName("notEqual"),Qb=ce(Zt,"<").setParameterLength(2).setName("lessThan"),d0=ce(Zt,">").setParameterLength(2).setName("greaterThan"),eT=ce(Zt,"<=").setParameterLength(2).setName("lessThanEqual"),tT=ce(Zt,">=").setParameterLength(2).setName("greaterThanEqual"),nT=ce(Zt,"&&").setParameterLength(2,1/0).setName("and"),iT=ce(Zt,"||").setParameterLength(2,1/0).setName("or"),sT=ce(Zt,"!").setParameterLength(1).setName("not"),rT=ce(Zt,"^^").setParameterLength(2).setName("xor"),oT=ce(Zt,"&").setParameterLength(2).setName("bitAnd"),aT=ce(Zt,"~").setParameterLength(1).setName("bitNot"),lT=ce(Zt,"|").setParameterLength(2).setName("bitOr"),cT=ce(Zt,"^").setParameterLength(2).setName("bitXor"),uT=ce(Zt,"<<").setParameterLength(2).setName("shiftLeft"),hT=ce(Zt,">>").setParameterLength(2).setName("shiftRight"),dT=U(([n])=>(n.addAssign(1),n)),fT=U(([n])=>(n.subAssign(1),n)),pT=U(([n])=>{let e=F(n).toConst();return n.addAssign(1),e}),mT=U(([n])=>{let e=F(n).toConst();return n.subAssign(1),e});J("add",hn);J("sub",_t);J("mul",et);J("div",Fs);J("mod",Gd);J("equal",Kb);J("notEqual",Jb);J("lessThan",Qb);J("greaterThan",d0);J("lessThanEqual",eT);J("greaterThanEqual",tT);J("and",nT);J("or",iT);J("not",sT);J("xor",rT);J("bitAnd",oT);J("bitNot",aT);J("bitOr",lT);J("bitXor",cT);J("shiftLeft",uT);J("shiftRight",hT);J("incrementBefore",dT);J("decrementBefore",fT);J("increment",pT);J("decrement",mT);H=class n extends Yt{static get type(){return"MathNode"}constructor(e,t,i=null,s=null){if(super(),(e===n.MAX||e===n.MIN)&&arguments.length>3){let r=new n(e,t,i);for(let o=3;o<arguments.length-1;o++)r=new n(e,r,arguments[o]);t=r,i=arguments[arguments.length-1],s=null}this.method=e,this.aNode=t,this.bNode=i,this.cNode=s,this.isMathNode=!0}getInputType(e){let t=this.aNode.getNodeType(e),i=this.bNode?this.bNode.getNodeType(e):null,s=this.cNode?this.cNode.getNodeType(e):null,r=e.isMatrix(t)?0:e.getTypeLength(t),o=e.isMatrix(i)?0:e.getTypeLength(i),a=e.isMatrix(s)?0:e.getTypeLength(s);return r>o&&r>a?t:o>a?i:a>r?s:t}generateNodeType(e){let t=this.method;return t===n.LENGTH||t===n.DISTANCE||t===n.DOT?"float":t===n.CROSS?"vec3":t===n.ALL||t===n.ANY?"bool":t===n.EQUALS?e.changeComponentType(this.aNode.getNodeType(e),"bool"):this.getInputType(e)}setup(e){let{aNode:t,bNode:i,method:s}=this,r=null;if(s===n.ONE_MINUS)r=_t(1,t);else if(s===n.RECIPROCAL)r=Fs(1,t);else if(s===n.DIFFERENCE)r=Ft(_t(t,i));else if(s===n.TRANSFORM_DIRECTION){let o,a;e.isMatrix(t.getNodeType(e))?(o=t,a=i):(o=i,a=t),r=di(et(o,Oe(V(a),0)).xyz)}return r!==null?r:super.setup(e)}generate(e,t){if(e.getNodeProperties(this).outputNode)return super.generate(e,t);let s=this.method,r=this.getNodeType(e),o=this.getInputType(e),a=this.aNode,l=this.bNode,c=this.cNode,u=e.renderer.coordinateSystem;if(s===n.NEGATE)return e.format("( - "+a.build(e,o)+" )",r,t);{let d=[];return s===n.CROSS?d.push(a.build(e,r),l.build(e,r)):u===Wn&&s===n.STEP?d.push(a.build(e,e.getTypeLength(a.getNodeType(e))===1?"float":o),l.build(e,o)):u===Wn&&(s===n.MIN||s===n.MAX)?d.push(a.build(e,o),l.build(e,e.getTypeLength(l.getNodeType(e))===1?"float":o)):s===n.REFRACT?d.push(a.build(e,o),l.build(e,o),c.build(e,"float")):s===n.MIX?d.push(a.build(e,o),l.build(e,o),c.build(e,e.getTypeLength(c.getNodeType(e))===1?"float":o)):(u===Fi&&s===n.ATAN&&l!==null&&(s="atan2"),e.shaderStage!=="fragment"&&(s===n.DFDX||s===n.DFDY)&&(xe(`TSL: '${s}' is not supported in the ${e.shaderStage} stage.`,this.stackTrace),s="/*"+s+"*/"),d.push(a.build(e,o)),l!==null&&d.push(l.build(e,o)),c!==null&&d.push(c.build(e,o))),e.format(`${e.getMethod(s,r)}( ${d.join(", ")} )`,r,t)}}serialize(e){super.serialize(e),e.method=this.method}deserialize(e){super.deserialize(e),this.method=e.method}};H.ALL="all";H.ANY="any";H.RADIANS="radians";H.DEGREES="degrees";H.EXP="exp";H.EXP2="exp2";H.LOG="log";H.LOG2="log2";H.SQRT="sqrt";H.INVERSE_SQRT="inversesqrt";H.FLOOR="floor";H.CEIL="ceil";H.NORMALIZE="normalize";H.FRACT="fract";H.SIN="sin";H.SINH="sinh";H.COS="cos";H.COSH="cosh";H.TAN="tan";H.TANH="tanh";H.ASIN="asin";H.ASINH="asinh";H.ACOS="acos";H.ACOSH="acosh";H.ATAN="atan";H.ATANH="atanh";H.ABS="abs";H.SIGN="sign";H.LENGTH="length";H.NEGATE="negate";H.ONE_MINUS="oneMinus";H.DFDX="dFdx";H.DFDY="dFdy";H.ROUND="round";H.RECIPROCAL="reciprocal";H.TRUNC="trunc";H.FWIDTH="fwidth";H.TRANSPOSE="transpose";H.DETERMINANT="determinant";H.INVERSE="inverse";H.EQUALS="equals";H.MIN="min";H.MAX="max";H.STEP="step";H.REFLECT="reflect";H.DISTANCE="distance";H.DIFFERENCE="difference";H.DOT="dot";H.CROSS="cross";H.POW="pow";H.TRANSFORM_DIRECTION="transformDirection";H.MIX="mix";H.CLAMP="clamp";H.REFRACT="refract";H.SMOOTHSTEP="smoothstep";H.FACEFORWARD="faceforward";f0=N(1e-6),dP=N(1e6),od=N(Math.PI),fP=N(Math.PI*2),pP=N(Math.PI*2),mP=N(Math.PI*.5),gT=ce(H,H.ALL).setParameterLength(1),xT=ce(H,H.ANY).setParameterLength(1),yT=ce(H,H.RADIANS).setParameterLength(1),_T=ce(H,H.DEGREES).setParameterLength(1),vT=ce(H,H.EXP).setParameterLength(1),Va=ce(H,H.EXP2).setParameterLength(1),p0=ce(H,H.LOG).setParameterLength(1),tr=ce(H,H.LOG2).setParameterLength(1),ei=ce(H,H.SQRT).setParameterLength(1),m0=ce(H,H.INVERSE_SQRT).setParameterLength(1),Ns=ce(H,H.FLOOR).setParameterLength(1),Hd=ce(H,H.CEIL).setParameterLength(1),di=ce(H,H.NORMALIZE).setParameterLength(1),os=ce(H,H.FRACT).setParameterLength(1),Qn=ce(H,H.SIN).setParameterLength(1),bT=ce(H,H.SINH).setParameterLength(1),ns=ce(H,H.COS).setParameterLength(1),TT=ce(H,H.COSH).setParameterLength(1),ST=ce(H,H.TAN).setParameterLength(1),MT=ce(H,H.TANH).setParameterLength(1),wT=ce(H,H.ASIN).setParameterLength(1),AT=ce(H,H.ASINH).setParameterLength(1),ET=ce(H,H.ACOS).setParameterLength(1),RT=ce(H,H.ACOSH).setParameterLength(1),g0=ce(H,H.ATAN).setParameterLength(1,2),CT=ce(H,H.ATANH).setParameterLength(1),Ft=ce(H,H.ABS).setParameterLength(1),x0=ce(H,H.SIGN).setParameterLength(1),ad=ce(H,H.LENGTH).setParameterLength(1),y0=ce(H,H.NEGATE).setParameterLength(1),NT=ce(H,H.ONE_MINUS).setParameterLength(1),_0=ce(H,H.DFDX).setParameterLength(1),v0=ce(H,H.DFDY).setParameterLength(1),PT=ce(H,H.ROUND).setParameterLength(1),FT=ce(H,H.RECIPROCAL).setParameterLength(1),b0=ce(H,H.TRUNC).setParameterLength(1),T0=ce(H,H.FWIDTH).setParameterLength(1),IT=ce(H,H.TRANSPOSE).setParameterLength(1),DT=ce(H,H.DETERMINANT).setParameterLength(1),LT=ce(H,H.INVERSE).setParameterLength(1),$i=ce(H,H.MIN).setParameterLength(2,1/0),xn=ce(H,H.MAX).setParameterLength(2,1/0),Mo=ce(H,H.STEP).setParameterLength(2),UT=ce(H,H.REFLECT).setParameterLength(2),BT=ce(H,H.DISTANCE).setParameterLength(2),OT=ce(H,H.DIFFERENCE).setParameterLength(2),qi=ce(H,H.DOT).setParameterLength(2),ir=ce(H,H.CROSS).setParameterLength(2),Gi=ce(H,H.POW).setParameterLength(2),VT=n=>et(n,n),kT=n=>et(n,n,n),zT=n=>et(n,n,n,n),GT=ce(H,H.TRANSFORM_DIRECTION).setParameterLength(2),HT=(n,e)=>di(et(e,Oe(V(n),0)).xyz),WT=(n,e)=>di(Oe(V(n),0).mul(e).xyz),$T=n=>et(x0(n),Gi(Ft(n),1/3)),S0=n=>qi(n,n),Ut=ce(H,H.MIX).setParameterLength(3),Is=(n,e=0,t=1)=>new H(H.CLAMP,Ie(n),Ie(e),Ie(t)),M0=n=>Is(n),qT=ce(H,H.REFRACT).setParameterLength(3),Ds=ce(H,H.SMOOTHSTEP).setParameterLength(3),w0=ce(H,H.FACEFORWARD).setParameterLength(3),XT=U(([n])=>{let i=43758.5453,s=qi(n.xy,_e(12.9898,78.233)),r=Gd(s,od);return os(Qn(r).mul(i))}),YT=(n,e,t)=>Ut(e,t,n),jT=(n,e,t)=>Ds(e,t,n),ZT=(n,e)=>Mo(e,n),gP=w0,xP=m0;J("all",gT);J("any",xT);J("radians",yT);J("degrees",_T);J("exp",vT);J("exp2",Va);J("log",p0);J("log2",tr);J("sqrt",ei);J("inverseSqrt",m0);J("floor",Ns);J("ceil",Hd);J("normalize",di);J("fract",os);J("sin",Qn);J("sinh",bT);J("cos",ns);J("cosh",TT);J("tan",ST);J("tanh",MT);J("asin",wT);J("asinh",AT);J("acos",ET);J("acosh",RT);J("atan",g0);J("atanh",CT);J("abs",Ft);J("sign",x0);J("length",ad);J("lengthSq",S0);J("negate",y0);J("oneMinus",NT);J("dFdx",_0);J("dFdy",v0);J("round",PT);J("reciprocal",FT);J("trunc",b0);J("fwidth",T0);J("min",$i);J("max",xn);J("step",ZT);J("reflect",UT);J("distance",BT);J("dot",qi);J("cross",ir);J("pow",Gi);J("pow2",VT);J("pow3",kT);J("pow4",zT);J("transformDirection",GT);J("transformNormalByViewMatrix",HT);J("transformNormalByInverseViewMatrix",WT);J("mix",YT);J("clamp",Is);J("refract",qT);J("smoothstep",jT);J("faceForward",w0);J("difference",OT);J("saturate",M0);J("cbrt",$T);J("transpose",IT);J("determinant",DT);J("inverse",LT);J("rand",XT);pg=class extends Le{static get type(){return"ConditionalNode"}constructor(e,t,i=null){super(),this.condNode=e,this.ifNode=t,this.elseNode=i}generateNodeType(e){let{ifNode:t,elseNode:i}=e.getNodeProperties(this);if(t===void 0)return e.flowBuildStage(this,"setup"),this.getNodeType(e);let s=t.getNodeType(e);if(i!==null){let r=i.getNodeType(e);if(e.getTypeLength(r)>e.getTypeLength(s))return r}return s}setup(e){let t=this.condNode,i=this.ifNode.isolate(),s=this.elseNode?this.elseNode.isolate():null,r=e.context.nodeBlock;e.getDataFromNode(i).parentNodeBlock=r,s!==null&&(e.getDataFromNode(s).parentNodeBlock=r);let o=e.context.uniformFlow,a=e.getNodeProperties(this);a.condNode=t,a.ifNode=o?i:i.context({nodeBlock:i}),a.elseNode=s?o?s:s.context({nodeBlock:s}):null}generate(e,t){let i=this.getNodeType(e),s=e.getDataFromNode(this);if(s.nodeProperty!==void 0)return s.nodeProperty;let{condNode:r,ifNode:o,elseNode:a}=e.getNodeProperties(this),l=e.currentFunctionNode,c=t!=="void",u=c?sr(i).build(e):"";s.nodeProperty=u;let d=r.build(e,"bool");if(e.context.uniformFlow&&a!==null){let m=o.build(e,i),y=a.build(e,i),x=e.getTernary(d,m,y);return e.format(x,i,t)}e.addFlowCode(`
${e.tab}if ( ${d} ) {

`).addFlowTab();let f=o.build(e,i);if(f&&(c?f=u+" = "+f+";":(f="return "+f+";",l===null&&(xe("TSL: Return statement used in an inline 'Fn()'. Define a layout struct to allow return values.",this.stackTrace),f="// "+f))),e.removeFlowTab().addFlowCode(e.tab+"	"+f+`

`+e.tab+"}"),a!==null){e.addFlowCode(` else {

`).addFlowTab();let m=a.build(e,i);m&&(c?m=u+" = "+m+";":(m="return "+m+";",l===null&&(xe("TSL: Return statement used in an inline 'Fn()'. Define a layout struct to allow return values.",this.stackTrace),m="// "+m))),e.removeFlowTab().addFlowCode(e.tab+"	"+m+`

`+e.tab+`}

`)}else e.addFlowCode(`

`);return e.format(u,i,t)}},kn=ht(pg).setParameterLength(2,3);J("select",kn);Ic=class extends Le{static get type(){return"ContextNode"}constructor(e=null,t={}){super(),this.isContextNode=!0,this.node=e,this.value=t}getScope(){return this.node.getScope()}generateNodeType(e){return this.node.getNodeType(e)}getFlowContextData(){let e=[];return this.traverse(t=>{t.isContextNode===!0&&e.push(t.value)}),Object.assign({},...e)}getMemberType(e,t){return this.node.getMemberType(e,t)}analyze(e){let t=e.addContext(this.value);this.node.build(e),e.setContext(t)}setup(e){let t=e.addContext(this.value);this.node.build(e),e.setContext(t)}generate(e,t){let i=e.addContext(this.value),s=this.node.build(e,t);return e.setContext(i),s}},Gr=(n=null,e={})=>{let t=n;return(t===null||t.isNode!==!0)&&(e=t||e,t=null),new Ic(t,e)},KT=n=>Gr(n,{uniformFlow:!0}),A0=(n,e)=>Gr(n,{nodeName:e});J("context",Gr);J("label",eS);J("uniformFlow",KT);J("setName",A0);J("builtinShadowContext",(n,e,t)=>JT(e,t,n));J("builtinAOContext",(n,e)=>QT(e,n));mg=class extends Le{static get type(){return"VarNode"}constructor(e,t=null,i=!1){super(),this.node=e,this.name=t,this.global=!0,this.isVarNode=!0,this.readOnly=i,this.parents=!0,this.intent=!1}setIntent(e){return this.intent=e,this}isIntent(e){return e.getDataFromNode(this).forceDeclaration===!0?!1:this.intent}getIntent(){return this.intent}getMemberType(e,t){return this.node.getMemberType(e,t)}getElementType(e){return this.node.getElementType(e)}generateNodeType(e){return this.node.getNodeType(e)}getArrayCount(e){return this.node.getArrayCount(e)}isAssign(e){return e.getDataFromNode(this).assign}build(...e){let t=e[0],i=this.getShared(t);if(this!==i)return i.build(...e);if(this._hasStack(t)===!1&&t.buildStage==="setup"&&(t.context.nodeLoop||t.context.nodeBlock)){let s=!1;if(this.node.isShaderCallNodeInternal&&this.node.shaderNode.getLayout()===null&&t.fnCall&&t.fnCall.shaderNode&&t.getDataFromNode(this.node.shaderNode).hasLoop){let a=t.getDataFromNode(this);a.forceDeclaration=!0,s=!0}let r=t.getBaseStack();s?r.addToStackBefore(this):r.addToStack(this)}return this.isIntent(t)&&this.isAssign(t)!==!0?this.node.build(...e):super.build(...e)}generate(e){let{node:t,name:i,readOnly:s}=this,{renderer:r}=e,o=r.backend.isWebGPUBackend===!0,a=!1,l=!1;s&&(a=e.isDeterministic(t),l=o?s:a);let c=this.getNodeType(e);if(c=="void")return this.isIntent(e)!==!0&&Te('TSL: ".toVar()" can not be used with void type.',this.stackTrace),t.build(e);let u=e.getVectorType(c),d=t.build(e,u),h=e.getVarFromNode(this,i,u,void 0,l),f=e.getPropertyName(h),m=f;if(l)if(o)m=a?`const ${f}`:`let ${f}`;else{let y=t.getArrayCount(e);m=`const ${e.getVar(h.type,f,y)}`}return e.addLineFlowCode(`${m} = ${d}`,this),f}_hasStack(e){return e.getDataFromNode(this).stack!==void 0}},E0=ht(mg),tS=(n,e=null)=>E0(n,e).toStack(),nS=(n,e=null)=>E0(n,e,!0).toStack(),iS=n=>E0(n).setIntent(!0).toStack();J("toVar",tS);J("toConst",nS);J("toVarIntent",iS);gg=class extends Le{static get type(){return"SubBuild"}constructor(e,t,i=null){super(i),this.node=e,this.name=t,this.isSubBuildNode=!0}generateNodeType(e){if(this.nodeType!==null)return this.nodeType;e.addSubBuild(this.name);let t=this.node.getNodeType(e);return e.removeSubBuild(),t}build(e,...t){e.addSubBuild(this.name);let i=this.node.build(e,...t);return e.removeSubBuild(),i}},Ua=(n,e,t=null)=>new gg(Ie(n),e,t),xg=class extends Le{static get type(){return"VaryingNode"}constructor(e,t=null){super(),this.node=Ua(e,"VERTEX"),this.name=t,this.isVaryingNode=!0,this.interpolationType=null,this.interpolationSampling=null,this.global=!0}setInterpolation(e,t=null){return this.interpolationType=e,this.interpolationSampling=t,this}getHash(e){return this.name||super.getHash(e)}generateNodeType(e){return this.node.getNodeType(e)}setupVarying(e){let t=e.getNodeProperties(this),i=t.varying;if(i===void 0){let s=this.name,r=this.getNodeType(e),o=this.interpolationType,a=this.interpolationSampling;t.varying=i=e.getVaryingFromNode(this,s,r,o,a),t.node=Ua(this.node,"VERTEX")}return i.needsInterpolation||(i.needsInterpolation=e.shaderStage==="fragment"),i}setup(e){this.setupVarying(e),e.flowNodeFromShaderStage(Na.VERTEX,this.node)}analyze(e){this.setupVarying(e),e.flowNodeFromShaderStage(Na.VERTEX,this.node)}generate(e){let t=e.getSubBuildProperty("property",e.currentStack),i=e.getNodeProperties(this),s=this.setupVarying(e);if(i[t]===void 0){let r=this.getNodeType(e),o=e.getPropertyName(s,Na.VERTEX);if(e.shaderStage===Na.VERTEX){let a=i.node.build(e,r);e.addLineFlowCode(`${o} = ${a}`,this)}else e.flowNodeFromShaderStage(Na.VERTEX,i.node,r,o);i[t]=o}return e.getPropertyName(s)}},Fo=ht(xg).setParameterLength(1,2),sS=n=>Fo(n);J("toVarying",Fo);J("toVertexStage",sS);rS=U(([n])=>{let e=n.mul(.9478672986).add(.0521327014).pow(2.4),t=n.mul(.0773993808),i=n.lessThanEqual(.04045);return Ut(e,t,i)}).setLayout({name:"sRGBTransferEOTF",type:"vec3",inputs:[{name:"color",type:"vec3"}]}),oS=U(([n])=>{let e=n.pow(.41666).mul(1.055).sub(.055),t=n.mul(12.92),i=n.lessThanEqual(.0031308);return Ut(e,t,i)}).setLayout({name:"sRGBTransferOETF",type:"vec3",inputs:[{name:"color",type:"vec3"}]}),R0="WorkingColorSpace",yP="OutputColorSpace",Dc=class extends Yt{static get type(){return"ColorSpaceNode"}constructor(e,t,i){super("vec4"),this.colorNode=e,this.source=t,this.target=i}resolveColorSpace(e,t){return t===R0?st.workingColorSpace:t===yP?e.context.outputColorSpace||e.renderer.outputColorSpace:t}setup(e){let{colorNode:t}=this,i=this.resolveColorSpace(e,this.source),s=this.resolveColorSpace(e,this.target),r=t;return st.enabled===!1||i===s||!i||!s||(st.getTransfer(i)===St&&(r=Oe(rS(r.rgb),r.a)),st.getPrimaries(i)!==st.getPrimaries(s)&&(r=Oe(Ei(st._getMatrix(new ze,i,s)).mul(r.rgb),r.a)),st.getTransfer(s)===St&&(r=Oe(oS(r.rgb),r.a))),r}},aS=(n,e)=>new Dc(Ie(n),R0,e),C0=(n,e)=>new Dc(Ie(n),e,R0),_P=(n,e,t)=>new Dc(Ie(n),e,t);J("workingToColorSpace",aS);J("colorSpaceToWorking",C0);vP=class extends nr{static get type(){return"ReferenceElementNode"}constructor(e,t){super(e,t),this.referenceNode=e,this.isReferenceElementNode=!0}generateNodeType(){return this.referenceNode.uniformType}generate(e){let t=super.generate(e),i=this.referenceNode.getNodeType(),s=this.getNodeType();return e.format(t,i,s)}},yg=class extends Le{static get type(){return"ReferenceBaseNode"}constructor(e,t,i=null,s=null){super(),this.property=e,this.uniformType=t,this.object=i,this.count=s,this.properties=e.split("."),this.reference=i,this.node=null,this.group=null,this.updateType=xt.OBJECT}setGroup(e){return this.group=e,this}element(e){return new vP(this,Ie(e))}setNodeType(e){let t=$e(null,e);this.group!==null&&t.setGroup(this.group),this.node=t}generateNodeType(e){return this.node===null&&(this.updateReference(e),this.updateValue()),this.node.getNodeType(e)}getValueFromReference(e=this.reference){let{properties:t}=this,i=e[t[0]];for(let s=1;s<t.length;s++)i=i[t[s]];return i}updateReference(e){return this.reference=this.object!==null?this.object:e.object,this.reference}setup(){return this.updateValue(),this.node}update(){this.updateValue()}updateValue(){this.node===null&&this.setNodeType(this.uniformType);let e=this.getValueFromReference();Array.isArray(e)?this.node.array=e:this.node.value=e}},_g=class extends yg{static get type(){return"RendererReferenceNode"}constructor(e,t,i=null){super(e,t,i),this.renderer=i,this.setGroup(it)}updateReference(e){return this.reference=this.renderer!==null?this.renderer:e.renderer,this.reference}},lS=(n,e,t=null)=>new _g(n,e,t),vg=class extends Yt{static get type(){return"ToneMappingNode"}constructor(e,t=uS,i=null){super("vec3"),this._toneMapping=e,this.exposureNode=t,this.colorNode=i}customCacheKey(){return Nb(this._toneMapping)}setToneMapping(e){return this._toneMapping=e,this}getToneMapping(){return this._toneMapping}setup(e){let t=this.colorNode||e.context.color,i=this._toneMapping;if(i===jn)return t;let s=null,r=e.renderer.library.getToneMappingFunction(i);return r!==null?s=Oe(r(t.rgb,this.exposureNode),t.a):(Te("ToneMappingNode: Unsupported Tone Mapping configuration.",i),s=t),s}},cS=(n,e,t)=>new vg(n,Ie(e),Ie(t)),uS=lS("toneMappingExposure","float");J("toneMapping",(n,e,t)=>cS(e,t,n));tb=new WeakMap;Rs=class extends Fc{static get type(){return"BufferAttributeNode"}constructor(e,t=null,i=0,s=0){super(e,t),this.isBufferNode=!0,this.bufferType=t,this.bufferStride=i,this.bufferOffset=s,this.usage=vr,this.instanced=!1,this.attribute=null,this.global=!0,e&&e.isBufferAttribute===!0&&e.itemSize<=4&&(this.attribute=e,this.usage=e.usage,this.instanced=e.isInstancedBufferAttribute)}getHash(e){let t;if(this.bufferStride===0&&this.bufferOffset===0){let i=e.globalCache.getData(this.value);i===void 0&&(i={node:this},e.globalCache.setData(this.value,i)),t=i.node.id}else t=this.id;return String(t)}generateNodeType(e){return this.bufferType===null&&(this.bufferType=e.getTypeFromAttribute(this.attribute)),this.bufferType}setup(e){if(this.attribute!==null)return;let t=this.getNodeType(e),i=e.getTypeLength(t),s=this.value,r=this.bufferStride||i,o=this.bufferOffset,a;s.isInterleavedBuffer===!0?a=s:s.isBufferAttribute===!0?a=nb(s.array,r):a=nb(s,r);let l=new pl(a,i,o);a.setUsage(this.usage),this.attribute=l,this.attribute.isInstancedBufferAttribute=this.instanced}generate(e){let t=this.getNodeType(e),i=e.context.nodeName;i!==void 0&&delete e.context.nodeName;let s=e.getBufferAttributeFromNode(this,t,i),r=e.getPropertyName(s),o=null;if(e.shaderStage==="vertex"||e.shaderStage==="compute")this.name=r,o=r;else{let a;i&&(a=i+"Varying"),o=Fo(this,a).build(e,t)}return o}getInputType(){return"bufferAttribute"}setUsage(e){return this.usage=e,this.attribute&&this.attribute.isBufferAttribute===!0&&(this.attribute.usage=e),this}setInstanced(e){return this.instanced=e,this}};N0=(n,e=null,t=0,i=0)=>Wd(n,e,t,i),bP=(n,e=null,t=0,i=0)=>Wd(n,e,t,i,ya),$d=(n,e=null,t=0,i=0)=>Wd(n,e,t,i,vr,!0),P0=(n,e=null,t=0,i=0)=>Wd(n,e,t,i,ya,!0);J("toAttribute",n=>N0(n.value));yn=class n extends Le{static get type(){return"IndexNode"}constructor(e){super("uint"),this.scope=e,this.isIndexNode=!0}generate(e){let t=this.getNodeType(e),i=this.scope,s;if(i===n.VERTEX)s=e.getVertexIndex();else if(i===n.INSTANCE)s=e.getInstanceIndex();else if(i===n.DRAW)s=e.getDrawIndex();else if(i===n.INVOCATION_LOCAL)s=e.getInvocationLocalIndex();else if(i===n.INVOCATION_SUBGROUP)s=e.getInvocationSubgroupIndex();else if(i===n.SUBGROUP)s=e.getSubgroupIndex();else throw new Error("THREE.IndexNode: Unknown scope: "+i);let r;return e.shaderStage==="vertex"||e.shaderStage==="compute"?r=s:r=Fo(this).build(e,t),r}};yn.VERTEX="vertex";yn.INSTANCE="instance";yn.SUBGROUP="subgroup";yn.INVOCATION_LOCAL="invocationLocal";yn.INVOCATION_SUBGROUP="invocationSubgroup";yn.DRAW="draw";hS=fe(yn,yn.VERTEX),rs=fe(yn,yn.INSTANCE),TP=fe(yn,yn.SUBGROUP),SP=fe(yn,yn.INVOCATION_SUBGROUP),MP=fe(yn,yn.INVOCATION_LOCAL),dS=fe(yn,yn.DRAW),bg=class extends Le{static get type(){return"ComputeNode"}constructor(e,t){super("void"),this.isComputeNode=!0,this.computeNode=e,this.workgroupSize=t,this.count=null,this.dispatchSize=null,this.version=1,this.name="",this.updateBeforeType=xt.OBJECT,this.onInitFunction=null,this.countNode=null}dispose(){this.dispatchEvent({type:"dispose"})}setName(e){return this.name=e,this}label(e){return xe('TSL: "label()" has been deprecated. Use "setName()" instead.',new nn),this.setName(e)}onInit(e){return this.onInitFunction=e,this}updateBefore({renderer:e}){e.compute(this)}setup(e){this.count!==null&&this.countNode===null&&(this.countNode=$e(this.count,"uint").onObjectUpdate(()=>this.count));let t=this.computeNode.build(e);if(t){let i=e.getNodeProperties(this);i.outputComputeNode=t.outputNode,t.outputNode=null}return t}generate(e,t){let{shaderStage:i}=e;if(i==="compute"){let s=this.computeNode.build(e,"void");if(s!==""&&e.addLineFlowCode(s,this),this.count!==null&&e.allowEarlyReturns===!0){let r=this.countNode.build(e,"uint"),o=rs.build(e,"uint");e.flow.code=`${e.tab}if ( ${o} >= ${r} ) { return; }

${e.flow.code}`}}else{let r=e.getNodeProperties(this).outputComputeNode;if(r)return r.build(e,t)}}},F0=(n,e=[64])=>{(e.length===0||e.length>3)&&Te("TSL: compute() workgroupSize must have 1, 2, or 3 elements",new nn);for(let t=0;t<e.length;t++){let i=e[t];(typeof i!="number"||i<=0||!Number.isInteger(i))&&Te(`TSL: compute() workgroupSize element at index [ ${t} ] must be a positive integer`,new nn)}for(;e.length<3;)e.push(1);return new bg(Ie(n),e)},fS=(n,e,t)=>{let i=F0(n,t);return typeof e=="number"?i.count=e:i.dispatchSize=e,i};J("compute",fS);J("computeKernel",F0);Tg=class extends Le{static get type(){return"IsolateNode"}constructor(e,t=!0){super(),this.node=e,this.parent=t,this.isIsolateNode=!0}generateNodeType(e){let t=e.getCache(),i=e.getCacheFromNode(this,this.parent);e.setCache(i);let s=this.node.getNodeType(e);return e.setCache(t),s}build(e,...t){let i=e.getCache(),s=e.getCacheFromNode(this,this.parent);e.setCache(s);let r=this.node.build(e,...t);return e.setCache(i),r}setParent(e){return this.parent=e,this}getParent(){return this.parent}},I0=n=>new Tg(Ie(n));J("cache",pS);J("isolate",I0);Sg=class extends Le{static get type(){return"BypassNode"}constructor(e,t){super(),this.isBypassNode=!0,this.outputNode=e,this.callNode=t}generateNodeType(e){return this.outputNode.getNodeType(e)}generate(e){let t=this.callNode.build(e,"void");return t!==""&&e.addLineFlowCode(t,this),this.outputNode.build(e)}},mS=ht(Sg).setParameterLength(2);J("bypass",mS);D0=U(([n,e,t,i=N(0),s=N(1),r=Ai(!1)])=>{let o=n.sub(e).div(t.sub(e));return Oa(r)&&(o=o.clamp()),o.mul(s.sub(i)).add(i)});J("remap",D0);J("remapClamp",gS);Mg=class extends Le{static get type(){return"ExpressionNode"}constructor(e="",t="void"){super(t),this.snippet=e}generate(e,t){let i=this.getNodeType(e),s=this.snippet;if(i==="void")e.addLineFlowCode(s,this);else return e.format(s,i,t)}},Mi=ht(Mg).setParameterLength(1,2),xS=n=>(n?kn(n,Mi("discard")):Mi("discard")).toStack(),wP=()=>Mi("return").toStack();J("discard",xS);L0=U(([n])=>Oe(n.rgb.mul(n.a),n.a),{color:"vec4",return:"vec4"}),yS=U(([n])=>n.a.equal(0).select(Oe(0),Oe(n.rgb.div(n.a),n.a)),{color:"vec4",return:"vec4"}),wg=class extends Yt{static get type(){return"RenderOutputNode"}constructor(e,t,i){super("vec4"),this.colorNode=e,this._toneMapping=t,this.outputColorSpace=i,this.isRenderOutputNode=!0}setToneMapping(e){return this._toneMapping=e,this}getToneMapping(){return this._toneMapping}setup({context:e}){let t=this.colorNode||e.color;t=Oe(t.rgb,t.a.clamp(0,1)),t=yS(t);let i=(this._toneMapping!==null?this._toneMapping:e.toneMapping)||jn,s=(this.outputColorSpace!==null?this.outputColorSpace:e.outputColorSpace)||Ui;return i!==jn&&(t=t.toneMapping(i)),s!==Ui&&s!==st.workingColorSpace&&(t=t.workingToColorSpace(s)),t=L0(t),t}},_S=(n,e=null,t=null)=>new wg(Ie(n),e,t);J("renderOutput",_S);Ag=class extends Yt{static get type(){return"DebugNode"}constructor(e,t=null){super(),this.node=e,this.callback=t}generateNodeType(e){return this.node.getNodeType(e)}setup(e){return this.node.build(e)}analyze(e){return this.node.build(e)}generate(e){let t=this.callback,i=this.node.build(e);if(t!==null)t(e,i);else{let s="--- TSL debug - "+e.shaderStage+" shader ---",r="-".repeat(s.length),o="";o+="// #"+s+`#
`,o+=e.flow.code.replace(/^\t/mg,"")+`
`,o+="/* ... */ "+i+` /* ... */
`,o+="// #"+r+`#
`,Zr(o)}return i}},vS=(n,e=null)=>new Ag(Ie(n),e).toStack();J("debug",vS);Eg=class extends yi{constructor(){super(),this._renderer=null,this.currentFrame=null}get nodeFrame(){return this._renderer._nodes.nodeFrame}setRenderer(e){return this._renderer=e,this}getRenderer(){return this._renderer}init(){}begin(){}finish(){}inspect(){}computeAsync(){}beginCompute(){}finishCompute(){}beginRender(){}finishRender(){}copyTextureToTexture(){}copyFramebufferToTexture(){}},Rg=class extends Le{static get type(){return"InspectorNode"}constructor(e,t="",i=null){super(),this.node=e,this.name=t,this.callback=i,this.updateType=xt.FRAME,this.isInspectorNode=!0}getName(){return this.name||this.node.name}update(e){e.renderer.inspector.inspect(this)}generateNodeType(e){return this.node.getNodeType(e)}setup(e){let t=this.node;return e.context.inspector===!0&&this.callback!==null&&(t=this.callback(t)),e.renderer.backend.isWebGPUBackend!==!0&&e.renderer.inspector.constructor!==Eg&&an('TSL: ".toInspector()" is only available with WebGPU.'),t}};J("toInspector",bS);ld=class extends Le{static get type(){return"AttributeNode"}constructor(e,t=null){super(t),this.global=!0,this._attributeName=e}getHash(e){return this.getAttributeName(e)}generateNodeType(e){let t=this.nodeType;if(t===null){let i=this.getAttributeName(e);if(e.hasGeometryAttribute(i)){let s=e.geometry.getAttribute(i);t=e.getTypeFromAttribute(s)}else t="float"}return t}setAttributeName(e){return this._attributeName=e,this}getAttributeName(){return this._attributeName}generate(e){let t=this.getAttributeName(e),i=this.getNodeType(e);if(e.hasGeometryAttribute(t)===!0){let r=e.geometry.getAttribute(t),o=e.getTypeFromAttribute(r),a=e.getAttribute(t,o);return e.shaderStage==="vertex"?e.format(a.name,o,i):Fo(this).build(e,i)}else return xe(`AttributeNode: Vertex attribute "${t}" not found on geometry.`),e.generateConst(i)}serialize(e){super.serialize(e),e.global=this.global,e._attributeName=this._attributeName}deserialize(e){super.deserialize(e),this.global=e.global,this._attributeName=e._attributeName}},Hi=(n,e=null)=>new ld(n,e),Mt=(n=0)=>Hi("uv"+(n>0?n:""),"vec2"),Cg=class extends Le{static get type(){return"TextureSizeNode"}constructor(e,t=null){super("uvec2"),this.isTextureSizeNode=!0,this.textureNode=e,this.levelNode=t}generate(e,t){let i=this.textureNode.build(e,"property"),s=this.levelNode===null?"0":this.levelNode.build(e,"int");return e.format(`${e.getMethod("textureDimensions")}( ${i}, ${s} )`,this.getNodeType(e),t)}},wo=ht(Cg).setParameterLength(1,2),Ng=class extends So{static get type(){return"MaxMipLevelNode"}constructor(e){super(0),this._textureNode=e,this.updateType=xt.FRAME}get textureNode(){return this._textureNode}get texture(){return this._textureNode.value}update(){let e=this.texture,t=e.images,i=t&&t.length>0?t[0]&&t[0].image||t[0]:e.image;if(i&&i.width!==void 0){let{width:s,height:r}=i;this.value=Math.log2(Math.max(s,r))}}},U0=ht(Ng).setParameterLength(1),cd=class extends Error{constructor(e,t=null){super(e),this.name="NodeError",this.stackTrace=t}},B0=new wn,as=class extends So{static get type(){return"TextureNode"}constructor(e=B0,t=null,i=null,s=null){super(e),this.isTextureNode=!0,this.uvNode=t,this.levelNode=i,this.biasNode=s,this.compareNode=null,this.depthNode=null,this.gradNode=null,this.gatherNode=null,this.offsetNode=null,this.sampler=!0,this.updateMatrix=!1,this.updateType=xt.NONE,this.referenceNode=null,this._value=e,this._matrixUniform=null,this._flipYUniform=null,this.setUpdateMatrix(t===null)}set value(e){this.referenceNode?this.referenceNode.value=e:this._value=e}get value(){return this.referenceNode?this.referenceNode.value:this._value}getUniformHash(){return this.value.uuid}generateNodeType(){return this.value.isDepthTexture===!0?this.gatherNode===null?"float":"vec4":this.value.type===bi?"uvec4":this.value.type===da?"ivec4":"vec4"}getInputType(){return"texture"}getDefaultUV(){return Mt(this.value.channel)}updateReference(){return this.value}getTransformedUV(e){return this._matrixUniform===null&&(this._matrixUniform=$e(this.value.matrix)),this._matrixUniform.mul(V(e,1)).xy}setUpdateMatrix(e){return this.updateMatrix=e,this}setupUV(e,t){return e.isFlipY()&&(this._flipYUniform===null&&(this._flipYUniform=$e(!1)),t=t.toVar(),this.sampler?t=this._flipYUniform.select(t.flipY(),t):t=this._flipYUniform.select(t.setY(F(wo(this,this.levelNode).y).sub(t.y).sub(1)),t)),t}setup(e){let t=e.getNodeProperties(this);t.referenceNode=this.referenceNode;let i=this.value;if(!i||i.isTexture!==!0)throw new cd("THREE.TSL: `texture( value )` function expects a valid instance of THREE.Texture().",this.stackTrace);let s=U(()=>{let l=this.uvNode;return(l===null||e.context.forceUVContext===!0)&&e.context.getUV&&(l=e.context.getUV(this,e)),l||(l=this.getDefaultUV()),this.updateMatrix===!0&&(l=this.getTransformedUV(l)),l=this.setupUV(e,l),this.updateType=this._matrixUniform!==null||this._flipYUniform!==null?xt.OBJECT:xt.NONE,l})(),r=this.levelNode;r===null&&e.context.getTextureLevel&&(r=e.context.getTextureLevel(this));let o=null,a=null;if(this.compareNode!==null)if(e.renderer.hasCompatibility(ah.TEXTURE_COMPARE))o=this.compareNode;else{let l=i.compareFunction;l===null||l===cc||l===Zs||l===xa||l===ys?a=this.compareNode:(o=this.compareNode,an('TSL: Only "LessCompare", "LessEqualCompare", "GreaterCompare" and "GreaterEqualCompare" are supported for depth texture comparison fallback.'))}t.uvNode=s,t.levelNode=r,t.biasNode=this.biasNode,t.compareNode=o,t.compareStepNode=a,t.gradNode=this.gradNode,t.gatherNode=this.gatherNode,t.depthNode=this.depthNode,t.offsetNode=this.offsetNode}generateUV(e,t){return t.build(e,this.sampler===!0?"vec2":"ivec2")}generateOffset(e,t){return t.build(e,"ivec2")}generateSnippet(e,t,i,s,r,o,a,l,c,u,d){let h=this.value,f;return r?f=e.generateTextureBias(h,t,i,r,o,u):l?f=e.generateTextureGrad(h,t,i,l,o,u):c?a?f=e.generateTextureGatherCompare(h,t,i,a,o,u,d):f=e.generateTextureGather(h,t,i,c,o,u,d):a?f=e.generateTextureCompare(h,t,i,a,o,u):this.sampler===!1?f=e.generateTextureLoad(h,t,i,s,o,u):s?f=e.generateTextureLevel(h,t,i,s,o,u):f=e.generateTexture(h,t,i,o,u),f}generate(e,t){let i=this.value,s=e.getNodeProperties(this),r=super.generate(e,"property");if(/^sampler/.test(t))return r+"_sampler";if(e.isReference(t))return r;{let o=e.getDataFromNode(this),a=this.getNodeType(e),l=o.propertyName;if(l===void 0){let{uvNode:u,levelNode:d,biasNode:h,compareNode:f,compareStepNode:m,depthNode:y,gradNode:x,gatherNode:g,offsetNode:w}=s,E=this.generateUV(e,u),b=d?d.build(e,"float"):null,A=h?h.build(e,"float"):null,S=y?y.build(e,"int"):null,R=f?f.build(e,"float"):null,_=m?m.build(e,"float"):null,C=x?[x[0].build(e,"vec2"),x[1].build(e,"vec2")]:null,T=g?g.build(e,"int"):null,I=w?this.generateOffset(e,w):null,L=this._flipYUniform?this._flipYUniform.build(e,"bool"):null;T&&(a="vec4");let $=S;$===null&&i.isArrayTexture&&this.isTexture3DNode!==!0&&($="0");let Z=e.getVarFromNode(this);l=e.getPropertyName(Z);let k=this.generateSnippet(e,r,E,b,A,$,R,C,T,I,L);if(_!==null){let Y=i.compareFunction;Y===xa||Y===ys?k=Mo(Mi(k,a),Mi(_,"float")).build(e,a):k=Mo(Mi(_,"float"),Mi(k,a)).build(e,a)}e.addLineFlowCode(`${l} = ${k}`,this),o.snippet=k,o.propertyName=l}let c=l;return e.needsToWorkingColorSpace(i)&&(c=C0(Mi(c,a),i.colorSpace).setup(e).build(e,a)),e.format(c,a,t)}}setSampler(e){return this.sampler=e,this}getSampler(){return this.sampler}sample(e){let t=this.clone();return t.uvNode=Ie(e),t.referenceNode=this.getBase(),Ie(t)}load(e){return this.sample(e).setSampler(!1)}blur(e){let t=this.clone();t.biasNode=Ie(e).mul(U0(t)),t.referenceNode=this.getBase();let i=t.value;return t.generateMipmaps===!1&&(i&&i.generateMipmaps===!1||i.minFilter===Ht||i.magFilter===Ht)&&(xe("TSL: texture().blur() requires mipmaps and sampling. Use .generateMipmaps=true and .minFilter/.magFilter=THREE.LinearFilter in the Texture."),t.biasNode=null),Ie(t)}level(e){let t=this.clone();return t.levelNode=Ie(e),t.referenceNode=this.getBase(),Ie(t)}size(e){return wo(this,e)}bias(e){let t=this.clone();return t.biasNode=Ie(e),t.referenceNode=this.getBase(),Ie(t)}getBase(){return this.referenceNode?this.referenceNode.getBase():this}compare(e){let t=this.clone();return t.compareNode=Ie(e),t.referenceNode=this.getBase(),Ie(t)}grad(e,t){let i=this.clone();return i.gradNode=[Ie(e),Ie(t)],i.referenceNode=this.getBase(),Ie(i)}gather(e=0){let t=this.clone();return t.gatherNode=Ie(e),t.referenceNode=this.getBase(),Ie(t)}depth(e){let t=this.clone();return t.depthNode=Ie(e),t.referenceNode=this.getBase(),Ie(t)}offset(e){let t=this.clone();return t.offsetNode=Ie(e),t.referenceNode=this.getBase(),Ie(t)}serialize(e){super.serialize(e),e.value=this.value.toJSON(e.meta).uuid,e.sampler=this.sampler,e.updateMatrix=this.updateMatrix,e.updateType=this.updateType}deserialize(e){super.deserialize(e),this.value=e.meta.textures[e.value],this.sampler=e.sampler,this.updateMatrix=e.updateMatrix,this.updateType=e.updateType}update(){let e=this.value,t=this._matrixUniform;t!==null&&(t.value=e.matrix),e.matrixAutoUpdate===!0&&e.updateMatrix();let i=this._flipYUniform;i!==null&&(i.value=e.image instanceof ImageBitmap&&e.flipY===!0||e.isRenderTargetTexture===!0||e.isFramebufferTexture===!0||e.isDepthTexture===!0)}clone(){let e=new this.constructor(this.value,this.uvNode,this.levelNode,this.biasNode);return e.sampler=this.sampler,e.depthNode=this.depthNode,e.compareNode=this.compareNode,e.gradNode=this.gradNode,e.gatherNode=this.gatherNode,e.offsetNode=this.offsetNode,e}},EP=ht(as).setParameterLength(1,4).setName("texture"),Xt=(n=B0,e=null,t=null,i=null)=>{let s;return n&&n.isTextureNode===!0?(s=Ie(n.clone()),s.referenceNode=n.getBase(),e!==null&&(s.uvNode=Ie(e)),t!==null&&(s.levelNode=Ie(t)),i!==null&&(s.biasNode=Ie(i))):s=EP(n,e,t,i),s},RP=(n=B0)=>Xt(n),en=(...n)=>Xt(...n).setSampler(!1),CP=(n,e,t)=>Xt(n,e).level(t),NP=n=>(n.isNode===!0?n:Xt(n)).convert("sampler"),PP=n=>(n.isNode===!0?n:Xt(n)).convert("samplerComparison"),Lc=class extends So{static get type(){return"BufferNode"}constructor(e,t,i=0){super(e,t),this.isBufferNode=!0,this.bufferType=t,this.bufferCount=i,this.updateRanges=[]}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}getElementType(e){return this.getNodeType(e)}getInputType(){return"buffer"}},$a=(n,e,t)=>new Lc(n,e,t),Pg=class extends nr{static get type(){return"UniformArrayElementNode"}constructor(e,t){super(e,t),this.isArrayBufferElementNode=!0}generate(e){let t=super.generate(e),i=this.getNodeType(e),s=this.node.getPaddedType();return e.format(t,s,i)}},Fg=class extends Lc{static get type(){return"UniformArrayNode"}constructor(e,t=null){super(null),this.array=e,this.elementType=t===null?Lr(e[0]):t,this.paddedType=this.getPaddedType(),this.updateType=xt.RENDER,this.isArrayBufferNode=!0}generateNodeType(){return this.paddedType}getElementType(){return this.elementType}getPaddedType(){let e=this.elementType,t="vec4";return e==="mat2"?t="mat2":/mat/.test(e)===!0?t="mat4":e.charAt(0)==="i"?t="ivec4":e.charAt(0)==="u"&&(t="uvec4"),t}update(){let{array:e,value:t}=this,i=this.elementType;if(i==="float"||i==="int"||i==="uint")for(let s=0;s<e.length;s++){let r=s*4;t[r]=e[s]}else if(i==="color")for(let s=0;s<e.length;s++){let r=s*4,o=e[s];t[r]=o.r,t[r+1]=o.g,t[r+2]=o.b||0}else if(i==="mat2")for(let s=0;s<e.length;s++){let r=s*4,o=e[s];t[r]=o.elements[0],t[r+1]=o.elements[1],t[r+2]=o.elements[2],t[r+3]=o.elements[3]}else if(i==="mat3")for(let s=0;s<e.length;s++){let r=s*16,o=e[s];t[r]=o.elements[0],t[r+1]=o.elements[1],t[r+2]=o.elements[2],t[r+4]=o.elements[3],t[r+5]=o.elements[4],t[r+6]=o.elements[5],t[r+8]=o.elements[6],t[r+9]=o.elements[7],t[r+10]=o.elements[8],t[r+15]=1}else if(i==="mat4")for(let s=0;s<e.length;s++){let r=s*16,o=e[s];for(let a=0;a<o.elements.length;a++)t[r+a]=o.elements[a]}else for(let s=0;s<e.length;s++){let r=s*4,o=e[s];t[r]=o.x,t[r+1]=o.y,t[r+2]=o.z||0,t[r+3]=o.w||0}}setup(e){let t=this.array.length,i=this.elementType,s=Float32Array,r=this.paddedType,o=e.getTypeLength(r);return i.charAt(0)==="i"&&(s=Int32Array),i.charAt(0)==="u"&&(s=Uint32Array),this.value=new s(t*o),this.bufferCount=t,this.bufferType=r,this.update(),super.setup(e)}element(e){return new Pg(this,Ie(e))}},Vn=(n,e)=>new Fg(n,e),Ig=class extends Le{constructor(e){super("float"),this.name=e,this.isBuiltinNode=!0}generate(){return this.name}},Hr=ht(Ig).setParameterLength(1),Pn=class n extends Le{static get type(){return"ScreenNode"}constructor(e){super(),this.scope=e,this._output=null,this.isViewportNode=!0}generateNodeType(){return this.scope===n.DPR?"float":this.scope===n.VIEWPORT?"vec4":"vec2"}getUpdateType(){let e=xt.NONE;return(this.scope===n.SIZE||this.scope===n.VIEWPORT||this.scope===n.DPR)&&(e=xt.RENDER),this.updateType=e,e}update({renderer:e}){let t=e.getRenderTarget();this.scope===n.VIEWPORT?t!==null?Tc.copy(t.viewport):(e.getViewport(Tc),Tc.multiplyScalar(e.getPixelRatio())):this.scope===n.DPR?this._output.value=e.getPixelRatio():t!==null?(bc.width=t.width,bc.height=t.height):e.getDrawingBufferSize(bc)}setup(){let e=this.scope,t=null;return e===n.SIZE?t=$e(bc||(bc=new Je)):e===n.VIEWPORT?t=$e(Tc||(Tc=new He)):e===n.DPR?t=$e(1):t=_e(Do.div(ka)),this._output=t,t}generate(e){if(this.scope===n.COORDINATE){let t=e.getFragCoord();if(e.isFlipY()){let i=e.getNodeProperties(ka).outputNode.build(e);t=`${e.getType("vec2")}( ${t}.x, ${i}.y - ${t}.y )`}return t}return super.generate(e)}};Pn.COORDINATE="coordinate";Pn.VIEWPORT="viewport";Pn.SIZE="size";Pn.UV="uv";Pn.DPR="dpr";TS=fe(Pn,Pn.DPR),Io=fe(Pn,Pn.UV),ka=fe(Pn,Pn.SIZE),Do=fe(Pn,Pn.COORDINATE),Ba=fe(Pn,Pn.VIEWPORT),SS=Ba.zw,MS=Do.sub(Ba.xy),FP=MS.div(SS),IP=U(()=>(xe('TSL: "viewportResolution" is deprecated. Use "screenSize" instead.',new nn),ka),"vec2").once()(),Am=null,Ih=null,Em=null,Dh=null,Rm=null,Lh=null,Cm=null,Uh=null,Nm=null,Bh=null,Pm=null,Oh=null,Fm=null,Vh=null,Wr=$e(0,"uint").setName("u_cameraIndex").setGroup(zd("cameraIndex")).toVarying("v_cameraIndex"),Ir=$e("float").setName("cameraNear").setGroup(it).onRenderUpdate(({camera:n})=>n.near),Dr=$e("float").setName("cameraFar").setGroup(it).onRenderUpdate(({camera:n})=>n.far),ss=U(({camera:n})=>{let e;if(n.isArrayCamera&&n.cameras.length>0){let t=[];for(let i of n.cameras)t.push(i.projectionMatrix);Ih===null?Ih=Vn(t).setGroup(it).setName("cameraProjectionMatrices"):Ih.array=t,e=Ih.element(n.isMultiViewCamera?Hr("gl_ViewID_OVR"):Wr)}else Am===null&&(Am=$e(n.projectionMatrix).setName("cameraProjectionMatrix").setGroup(it).onRenderUpdate(({camera:t})=>t.projectionMatrix)),e=Am;return e}).once()(),wS=U(({camera:n})=>{let e;if(n.isArrayCamera&&n.cameras.length>0){let t=[];for(let i of n.cameras)t.push(i.projectionMatrixInverse);Dh===null?Dh=Vn(t).setGroup(it).setName("cameraProjectionMatricesInverse"):Dh.array=t,e=Dh.element(n.isMultiViewCamera?Hr("gl_ViewID_OVR"):Wr)}else Em===null&&(Em=$e(n.projectionMatrixInverse).setName("cameraProjectionMatrixInverse").setGroup(it).onRenderUpdate(({camera:t})=>t.projectionMatrixInverse)),e=Em;return e}).once()(),Lo=U(({camera:n})=>{let e;if(n.isArrayCamera&&n.cameras.length>0){let t=[];for(let i of n.cameras)t.push(i.matrixWorldInverse);Lh===null?Lh=Vn(t).setGroup(it).setName("cameraViewMatrices"):Lh.array=t,e=Lh.element(n.isMultiViewCamera?Hr("gl_ViewID_OVR"):Wr)}else Rm===null&&(Rm=$e(n.matrixWorldInverse).setName("cameraViewMatrix").setGroup(it).onRenderUpdate(({camera:t})=>t.matrixWorldInverse)),e=Rm;return e}).once()(),qd=U(({camera:n})=>{let e;if(n.isArrayCamera&&n.cameras.length>0){let t=[];for(let i of n.cameras)t.push(i.matrixWorld);Uh===null?Uh=Vn(t).setGroup(it).setName("cameraWorldMatrices"):Uh.array=t,e=Uh.element(n.isMultiViewCamera?Hr("gl_ViewID_OVR"):Wr)}else Cm===null&&(Cm=$e(n.matrixWorld).setName("cameraWorldMatrix").setGroup(it).onRenderUpdate(({camera:t})=>t.matrixWorld)),e=Cm;return e}).once()(),DP=U(({camera:n})=>{let e;if(n.isArrayCamera&&n.cameras.length>0){let t=[];for(let i of n.cameras)t.push(i.normalMatrix);Bh===null?Bh=Vn(t).setGroup(it).setName("cameraNormalMatrices"):Bh.array=t,e=Bh.element(n.isMultiViewCamera?Hr("gl_ViewID_OVR"):Wr)}else Nm===null&&(Nm=$e(n.normalMatrix).setName("cameraNormalMatrix").setGroup(it).onRenderUpdate(({camera:t})=>t.normalMatrix)),e=Nm;return e}).once()(),LP=U(({camera:n})=>{let e;if(n.isArrayCamera&&n.cameras.length>0){let t=[];for(let i=0,s=n.cameras.length;i<s;i++)t.push(new D);Oh===null?Oh=Vn(t).setGroup(it).setName("cameraPositions").onRenderUpdate(({camera:i},s)=>{let r=i.cameras,o=s.array;for(let a=0,l=r.length;a<l;a++)o[a].setFromMatrixPosition(r[a].matrixWorld)}):Oh.array=t,e=Oh.element(n.isMultiViewCamera?Hr("gl_ViewID_OVR"):Wr)}else Pm===null&&(Pm=$e(new D).setName("cameraPosition").setGroup(it).onRenderUpdate(({camera:t},i)=>i.value.setFromMatrixPosition(t.matrixWorld))),e=Pm;return e}).once()(),UP=U(({camera:n})=>{let e;if(n.isArrayCamera&&n.cameras.length>0){let t=[];for(let i of n.cameras)t.push(i.viewport);Vh===null?Vh=Vn(t,"vec4").setGroup(it).setName("cameraViewports"):Vh.array=t,e=Vh.element(Wr)}else Fm===null&&(Fm=Oe(0,0,ka.x,ka.y).toConst("cameraViewport")),e=Fm;return e}).once()(),ib=new Sr,dn=class n extends Le{static get type(){return"Object3DNode"}constructor(e,t=null){super(),this.scope=e,this.object3d=t,this.updateType=xt.OBJECT,this.uniformNode=new So(null)}generateNodeType(){let e=this.scope;if(e===n.WORLD_MATRIX)return"mat4";if(e===n.POSITION||e===n.VIEW_POSITION||e===n.DIRECTION||e===n.SCALE)return"vec3";if(e===n.RADIUS)return"float"}update(e){let t=this.object3d,i=this.uniformNode,s=this.scope;if(s===n.WORLD_MATRIX)i.value=t.matrixWorld;else if(s===n.POSITION)i.value=i.value||new D,i.value.setFromMatrixPosition(t.matrixWorld);else if(s===n.SCALE)i.value=i.value||new D,i.value.setFromMatrixScale(t.matrixWorld);else if(s===n.DIRECTION)i.value=i.value||new D,t.getWorldDirection(i.value);else if(s===n.VIEW_POSITION){let r=e.camera;i.value=i.value||new D,i.value.setFromMatrixPosition(t.matrixWorld),i.value.applyMatrix4(r.matrixWorldInverse)}else if(s===n.RADIUS){let r=e.object.geometry;r.boundingSphere===null&&r.computeBoundingSphere(),ib.copy(r.boundingSphere).applyMatrix4(t.matrixWorld),i.value=ib.radius}}generate(e){let t=this.scope;return t===n.WORLD_MATRIX?this.uniformNode.nodeType="mat4":t===n.POSITION||t===n.VIEW_POSITION||t===n.DIRECTION||t===n.SCALE?this.uniformNode.nodeType="vec3":t===n.RADIUS&&(this.uniformNode.nodeType="float"),this.uniformNode.build(e)}serialize(e){super.serialize(e),e.scope=this.scope}deserialize(e){super.deserialize(e),this.scope=e.scope}};dn.WORLD_MATRIX="worldMatrix";dn.POSITION="position";dn.SCALE="scale";dn.VIEW_POSITION="viewPosition";dn.DIRECTION="direction";dn.RADIUS="radius";BP=ht(dn,dn.DIRECTION).setParameterLength(1),OP=ht(dn,dn.WORLD_MATRIX).setParameterLength(1),VP=ht(dn,dn.POSITION).setParameterLength(1),kP=ht(dn,dn.SCALE).setParameterLength(1),zP=ht(dn,dn.VIEW_POSITION).setParameterLength(1),GP=ht(dn,dn.RADIUS).setParameterLength(1),fi=class extends dn{static get type(){return"ModelNode"}constructor(e){super(e)}update(e){this.object3d=e.object,super.update(e)}},HP=fe(fi,fi.DIRECTION),er=fe(fi,fi.WORLD_MATRIX),WP=fe(fi,fi.POSITION),$P=fe(fi,fi.SCALE),qP=fe(fi,fi.VIEW_POSITION),XP=fe(fi,fi.RADIUS),AS=$e(new ze).onObjectUpdate(({object:n},e)=>e.value.getNormalMatrix(n.matrixWorld)),YP=$e(new Qe).onObjectUpdate(({object:n},e)=>e.value.copy(n.matrixWorld).invert()),Ao=U(n=>n.context.modelViewMatrix||ES).once()().toVar("modelViewMatrix"),ES=Lo.mul(er),jP=U(n=>(n.context.isHighPrecisionModelViewMatrix=!0,$e("mat4").onObjectUpdate(({object:e,camera:t})=>e.modelViewMatrix.multiplyMatrices(t.matrixWorldInverse,e.matrixWorld)))).once()().toVar("highpModelViewMatrix"),ZP=U(n=>{let e=n.context.isHighPrecisionModelViewMatrix;return $e("mat3").onObjectUpdate(({object:t,camera:i})=>(e!==!0&&t.modelViewMatrix.multiplyMatrices(i.matrixWorldInverse,t.matrixWorld),t.normalMatrix.getNormalMatrix(t.modelViewMatrix)))}).once()().toVar("highpModelNormalViewMatrix"),RS=U(n=>n.shaderStage!=="fragment"?(an("TSL: `clipSpace` is only available in fragment stage."),Oe()):n.context.clipSpace.toVarying("v_clipSpace")).once()(),hi=Hi("position","vec3"),tn=hi.toVarying("positionLocal"),Eo=hi.toVarying("positionPrevious"),bo=U(n=>er.mul(tn).xyz.toVarying(n.getSubBuildProperty("v_positionWorld")),"vec3").once(["POSITION"])(),CS=U(()=>tn.transformDirection(er).toVarying("v_positionWorldDirection").normalize().toVar("positionWorldDirection"),"vec3").once(["POSITION"])(),Tn=U(n=>{if(n.shaderStage==="fragment"&&n.material.vertexNode){let e=wS.mul(RS);return e.xyz.div(e.w).toVar("positionView")}return n.context.setupPositionView().toVarying("v_positionView")},"vec3").once(["POSITION","VERTEX"])(),wi=U(n=>{let e;return n.camera.isOrthographicCamera?e=V(0,0,1):e=Tn.negate().toVarying("v_positionViewDirection").normalize(),e.toVar("positionViewDirection")},"vec3").once(["POSITION"])(),Dg=class extends Le{static get type(){return"FrontFacingNode"}constructor(){super("bool"),this.isFrontFacingNode=!0}generate(e){if(e.shaderStage!=="fragment")return"true";let{material:t}=e;return t.side===Qt?"false":e.getFrontFacing()}},NS=fe(Dg),O0=N(NS).mul(2).sub(1),qa=U(([n],{material:e})=>{let t=e.side;return t===Qt?n=n.mul(-1):t===Bn&&(n=n.mul(O0)),n}),KP=n=>(an('TSL: "directionToFaceDirection()" has been renamed to "negateOnBackSide()".'),qa(n)),V0=Hi("normal","vec3"),Gn=U(n=>n.geometry.hasAttribute("normal")===!1?(xe('TSL: Vertex attribute "normal" not found on geometry.'),V(0,1,0)):V0,"vec3").once()().toVar("normalLocal"),PS=Tn.dFdx().cross(Tn.dFdy()).normalize().toVar("normalFlat"),Uc=U(n=>{let e;return n.isFlatShading()?e=PS:e=z0(Gn).toVarying("v_normalViewGeometry").normalize(),e},"vec3").once()().toVar("normalViewGeometry"),JP=U(n=>{let e=Uc.transformNormalByInverseViewMatrix(Lo);return n.isFlatShading()!==!0&&(e=e.toVarying("v_normalWorldGeometry")),e.normalize().toVar("normalWorldGeometry")},"vec3").once()(),Rn=U(n=>{let e;return n.subBuildFn==="NORMAL"||n.subBuildFn==="VERTEX"?(e=Uc,n.isFlatShading()!==!0&&(e=qa(e))):e=n.context.setupNormal().context({getUV:null,getTextureLevel:null}),e},"vec3").once(["NORMAL","VERTEX"])().toVar("normalView"),Xd=Rn.transformNormalByInverseViewMatrix(Lo).toVar("normalWorld"),FS=U(({subBuildFn:n,context:e})=>{let t;return n==="NORMAL"||n==="VERTEX"?t=Rn:t=e.setupClearcoatNormal().context({getUV:null,getTextureLevel:null}),t},"vec3").once(["NORMAL","VERTEX"])().toVar("clearcoatNormalView"),k0=U(([n,e=er])=>Ei(e).inverse().transpose().mul(n).normalize());J("transformNormal",k0);z0=U(([n],e)=>{let t=e.context.modelNormalViewMatrix;return t?n.transformNormalByViewMatrix(t):AS.mul(n).transformNormalByViewMatrix(Lo)}),QP=U(()=>(xe('TSL: "transformedNormalView" is deprecated. Use "normalView" instead.'),Rn)).once(["NORMAL","VERTEX"])(),eF=U(()=>(xe('TSL: "transformedNormalWorld" is deprecated. Use "normalWorld" instead.'),Xd)).once(["NORMAL","VERTEX"])(),tF=U(()=>(xe('TSL: "transformedClearcoatNormalView" is deprecated. Use "clearcoatNormalView" instead.'),FS)).once(["NORMAL","VERTEX"])(),Im=new Qe,IS=$e(0).onReference(({material:n})=>n).onObjectUpdate(({material:n})=>n.refractionRatio),nF=$e(1).onReference(({material:n})=>n).onObjectUpdate(function({material:n,scene:e}){return n.envMap?n.envMapIntensity:e.environmentIntensity}),ud=$e(new Qe).onReference(function(n){return n.material}).onObjectUpdate(function({material:n,scene:e}){let i=(e.environment!==null||e.environmentNode&&e.environmentNode.isNode)&&n.envMap===null?e.environmentRotation:n.envMapRotation;return i?Im.makeRotationFromEuler(i).transpose():Im.identity(),Im}),DS=wi.negate().reflect(Rn),LS=wi.negate().refract(Rn,IS),US=DS.transformDirection(qd).toVar("reflectVector"),BS=LS.transformDirection(qd).toVar("refractVector"),OS=new no,Lg=class extends as{static get type(){return"CubeTextureNode"}constructor(e,t=null,i=null,s=null){super(e,t,i,s),this.isCubeTextureNode=!0}getInputType(){return this.value.isDepthTexture===!0?"cubeDepthTexture":"cubeTexture"}getDefaultUV(){let e=this.value;return e.mapping===Li?US:e.mapping===es?BS:(Te('CubeTextureNode: Mapping "%s" not supported.',e.mapping),V(0,0,0))}setUpdateMatrix(){}setupUV(e,t){let i=this.value;return i.isDepthTexture===!0?e.renderer.coordinateSystem===Fi?V(t.x,t.y.negate(),t.z):t:(t=ud.mul(t),(e.renderer.coordinateSystem===Fi||!i.isRenderTargetTexture)&&(t=V(t.x.negate(),t.yz)),t)}generateUV(e,t){return t.build(e,this.sampler===!0?"vec3":"ivec3")}},G0=ht(Lg).setParameterLength(1,4).setName("cubeTexture"),zi=(n=OS,e=null,t=null,i=null)=>{let s;return n&&n.isCubeTextureNode===!0?(s=Ie(n.clone()),s.referenceNode=n,e!==null&&(s.uvNode=Ie(e)),t!==null&&(s.levelNode=Ie(t)),i!==null&&(s.biasNode=Ie(i))):s=G0(n,e,t,i),s},iF=(n=OS)=>G0(n),Ug=class extends nr{static get type(){return"ReferenceElementNode"}constructor(e,t){super(e,t),this.referenceNode=e,this.isReferenceElementNode=!0}generateNodeType(){return this.referenceNode.uniformType}generate(e){let t=super.generate(e),i=this.referenceNode.getNodeType(e),s=this.getNodeType(e);return e.format(t,i,s)}},za=class extends Le{static get type(){return"ReferenceNode"}constructor(e,t,i=null,s=null){super(),this.property=e,this.uniformType=t,this.object=i,this.count=s,this.properties=e.split("."),this.reference=i,this.node=null,this.group=null,this.name=null,this.updateType=xt.OBJECT}element(e){return new Ug(this,Ie(e))}setGroup(e){return this.group=e,this}setName(e){return this.name=e,this}label(e){return xe('TSL: "label()" has been deprecated. Use "setName()" instead.'),this.setName(e)}setNodeType(e){let t=null;this.count!==null?t=$a(null,e,this.count):Array.isArray(this.getValueFromReference())?(t=Vn(null,e),t.updateType=xt.OBJECT):e==="texture"?t=Xt(null):e==="cubeTexture"?t=zi(null):t=$e(null,e),this.group!==null&&t.setGroup(this.group),this.name!==null&&t.setName(this.name),this.node=t}generateNodeType(e){return this.node===null&&(this.updateReference(e),this.updateValue()),this.node.getNodeType(e)}getValueFromReference(e=this.reference){let{properties:t}=this,i=e[t[0]];for(let s=1;s<t.length;s++)i=i[t[s]];return i}updateReference(e){return this.reference=this.object!==null?this.object:e.object,this.reference}setup(){return this.updateValue(),this.node}update(){this.updateValue()}updateValue(){this.node===null&&this.setNodeType(this.uniformType);let e=this.getValueFromReference();Array.isArray(e)?this.node.array=e:this.node.value=e}},cn=(n,e,t)=>new za(n,e,t),VS=(n,e,t,i)=>new za(n,e,i,t),Bg=class extends za{static get type(){return"MaterialReferenceNode"}constructor(e,t,i=null){super(e,t,i),this.material=i,this.isMaterialReferenceNode=!0}updateReference(e){return this.reference=this.material!==null?this.material:e.material,this.reference}},yo=(n,e,t=null)=>new Bg(n,e,t),kS=Mt(),sF=Tn.dFdx(),rF=Tn.dFdy(),zS=kS.dFdx(),GS=kS.dFdy(),HS=Rn,WS=rF.cross(HS),$S=HS.cross(sF),Og=WS.mul(zS.x).add($S.mul(GS.x)),Vg=WS.mul(zS.y).add($S.mul(GS.y)),sb=Og.dot(Og).max(Vg.dot(Vg)),qS=sb.equal(0).select(0,sb.inverseSqrt()),oF=Og.mul(qS).toVar("tangentViewFrame"),aF=Vg.mul(qS).toVar("bitangentViewFrame"),Yd=Hi("tangent","vec4"),kr=Yd.xyz.toVar("tangentLocal"),jd=U(n=>{let e;return n.subBuildFn==="VERTEX"||n.geometry.hasAttribute("tangent")?e=Ao.mul(Oe(kr,0)).xyz.toVarying("v_tangentView").normalize():e=oF,n.isFlatShading()!==!0&&(e=qa(e)),e},"vec3").once(["NORMAL","VERTEX"])().toVar("tangentView"),XS=jd.transformDirection(qd).toVarying("v_tangentWorld").normalize().toVar("tangentWorld"),Zd=U(([n,e],t)=>{let i=n.mul(Yd.w).xyz;return t.subBuildFn==="NORMAL"&&t.isFlatShading()!==!0&&(i=i.toVarying(e)),i}).once(["NORMAL"]),lF=Zd(V0.cross(Yd),"v_bitangentGeometry").normalize().toVar("bitangentGeometry"),cF=Zd(Gn.cross(kr),"v_bitangentLocal").normalize().toVar("bitangentLocal"),YS=U(n=>{let e;return n.subBuildFn==="VERTEX"||n.geometry.hasAttribute("tangent")?e=Zd(Rn.cross(jd),"v_bitangentView").normalize():e=aF,n.isFlatShading()!==!0&&(e=qa(e)),e},"vec3").once(["NORMAL","VERTEX"])().toVar("bitangentView"),uF=Zd(Xd.cross(XS),"v_bitangentWorld").normalize().toVar("bitangentWorld"),H0=Ei(jd,YS,Rn).toVar("TBNViewMatrix"),jS=wi.mul(H0),hF=(n,e)=>n.sub(jS.mul(e)),dF=U(()=>{let n=Da.cross(wi);return n=n.cross(Da).normalize(),n=Ut(n,Rn,$b.mul(Hb.oneMinus()).oneMinus().pow2().pow2()).normalize(),n}).once()(),ZS=n=>Ie(n).mul(.5).add(.5),KS=n=>Ie(n).mul(2).sub(1),kg=n=>V(n,ei(M0(N(1).sub(qi(n,n))))),fF=n=>(an('TSL: "directionToColor()" has been renamed to "packNormalToRGB()".'),ZS(n)),pF=n=>(an('TSL: "colorToDirection()" has been renamed to "unpackRGBToNormal()".'),KS(n)),zg=class extends Yt{static get type(){return"NormalMapNode"}constructor(e,t=null){super("vec3"),this.node=e,this.scaleNode=t,this.normalMapType=lo,this.unpackNormalMode=lc}setup(e){let{normalMapType:t,scaleNode:i,unpackNormalMode:s}=this,r=this.node.mul(2).sub(1);if(t===lo?s===nh?r=kg(r.xy):s===Pp?r=kg(r.yw):s!==lc&&Te(`THREE.NodeMaterial: Unexpected unpack normal mode: ${s}`):s!==lc&&Te(`THREE.NodeMaterial: Normal map type '${t}' is not compatible with unpack normal mode '${s}'`),i!==null){let a=i;e.isFlatShading()===!0&&(a=qa(a)),r=V(r.xy.mul(a),r.z)}let o=null;return t===th?o=z0(r):t===lo?o=H0.mul(r).normalize():(Te(`NodeMaterial: Unsupported normal map type: ${t}`),o=Rn),o}},Gg=ht(zg).setParameterLength(1,2),mF=U(({textureNode:n,bumpScale:e})=>{let t=s=>n.isolate().context({getUV:r=>s(r.uvNode||Mt()),forceUVContext:!0}),i=N(t(s=>s));return _e(N(t(s=>s.add(s.dFdx()))).sub(i),N(t(s=>s.add(s.dFdy()))).sub(i)).mul(e)}),gF=U(n=>{let{surf_pos:e,surf_norm:t,dHdxy:i}=n,s=e.dFdx().normalize(),r=e.dFdy().normalize(),o=t,a=r.cross(o),l=o.cross(s),c=s.dot(a).mul(O0),u=c.sign().mul(i.x.mul(a).add(i.y.mul(l)));return c.abs().mul(t).sub(u).normalize()}),Hg=class extends Yt{static get type(){return"BumpMapNode"}constructor(e,t=null){super("vec3"),this.textureNode=e,this.scaleNode=t}setup(e){if(e.material.wireframe===!0)return Rn;let t=this.scaleNode!==null?this.scaleNode:1,i=mF({textureNode:this.textureNode,bumpScale:t});return gF({surf_pos:Tn,surf_norm:Rn,dHdxy:i})}},W0=ht(Hg).setParameterLength(1,2),rb=new Map,ae=class n extends Le{static get type(){return"MaterialNode"}constructor(e){super(),this.scope=e}getCache(e,t){let i=rb.get(e);return i===void 0&&(i=yo(e,t),rb.set(e,i)),i}getFloat(e){return this.getCache(e,"float")}getColor(e){return this.getCache(e,"color")}getTexture(e){return this.getCache(e==="map"?"map":e+"Map","texture")}setup(e){let t=e.context.material,i=this.scope,s=null;if(i===n.COLOR){let r=t.color!==void 0?this.getColor(i):V();t.map&&t.map.isTexture===!0?s=r.mul(this.getTexture("map")):s=r}else if(i===n.OPACITY){let r=this.getFloat(i);t.alphaMap&&t.alphaMap.isTexture===!0?s=r.mul(this.getTexture("alpha")):s=r}else if(i===n.SPECULAR_STRENGTH)t.specularMap&&t.specularMap.isTexture===!0?s=this.getTexture("specular").r:s=N(1);else if(i===n.SPECULAR_INTENSITY){let r=this.getFloat(i);t.specularIntensityMap&&t.specularIntensityMap.isTexture===!0?s=r.mul(this.getTexture(i).a):s=r}else if(i===n.SPECULAR_COLOR){let r=this.getColor(i);t.specularColorMap&&t.specularColorMap.isTexture===!0?s=r.mul(this.getTexture(i).rgb):s=r}else if(i===n.ROUGHNESS){let r=this.getFloat(i);t.roughnessMap&&t.roughnessMap.isTexture===!0?s=r.mul(this.getTexture(i).g):s=r}else if(i===n.METALNESS){let r=this.getFloat(i);t.metalnessMap&&t.metalnessMap.isTexture===!0?s=r.mul(this.getTexture(i).b):s=r}else if(i===n.EMISSIVE){let r=this.getFloat("emissiveIntensity"),o=this.getColor(i).mul(r);t.emissiveMap&&t.emissiveMap.isTexture===!0?s=o.mul(this.getTexture(i)):s=o}else if(i===n.NORMAL)t.normalMap?(s=Gg(this.getTexture("normal"),this.getCache("normalScale","vec2")),s.normalMapType=t.normalMapType,(t.normalMap.format==Nn||t.normalMap.format==ao||t.normalMap.format==oo)&&(s.unpackNormalMode=nh)):t.bumpMap?s=W0(this.getTexture("bump").r,this.getFloat("bumpScale")):s=Rn;else if(i===n.CLEARCOAT){let r=this.getFloat(i);t.clearcoatMap&&t.clearcoatMap.isTexture===!0?s=r.mul(this.getTexture(i).r):s=r}else if(i===n.CLEARCOAT_ROUGHNESS){let r=this.getFloat(i);t.clearcoatRoughnessMap&&t.clearcoatRoughnessMap.isTexture===!0?s=r.mul(this.getTexture(i).r):s=r}else if(i===n.CLEARCOAT_NORMAL)t.clearcoatNormalMap?s=Gg(this.getTexture(i),this.getCache(i+"Scale","vec2")):s=Rn;else if(i===n.SHEEN){let r=this.getColor("sheenColor").mul(this.getFloat("sheen"));t.sheenColorMap&&t.sheenColorMap.isTexture===!0?s=r.mul(this.getTexture("sheenColor").rgb):s=r}else if(i===n.SHEEN_ROUGHNESS){let r=this.getFloat(i);t.sheenRoughnessMap&&t.sheenRoughnessMap.isTexture===!0?s=r.mul(this.getTexture(i).a):s=r,s=s.clamp(1e-4,1)}else if(i===n.ANISOTROPY)if(t.anisotropyMap&&t.anisotropyMap.isTexture===!0){let r=this.getTexture(i);s=kd(Pa.x,Pa.y,Pa.y.negate(),Pa.x).mul(r.rg.mul(2).sub(_e(1)).normalize().mul(r.b))}else s=Pa;else if(i===n.IRIDESCENCE_THICKNESS){let r=cn("1","float",t.iridescenceThicknessRange);if(t.iridescenceThicknessMap){let o=cn("0","float",t.iridescenceThicknessRange);s=r.sub(o).mul(this.getTexture(i).g).add(o)}else s=r}else if(i===n.TRANSMISSION){let r=this.getFloat(i);t.transmissionMap?s=r.mul(this.getTexture(i).r):s=r}else if(i===n.THICKNESS){let r=this.getFloat(i);t.thicknessMap?s=r.mul(this.getTexture(i).g):s=r}else if(i===n.IOR)s=this.getFloat(i);else if(i===n.LIGHT_MAP)t.lightMap?s=this.getTexture(i).rgb.mul(this.getFloat("lightMapIntensity")):s=V(0);else if(i===n.AO)t.aoMap?s=this.getTexture(i).r.sub(1).mul(this.getFloat("aoMapIntensity")).add(1):s=N(1);else if(i===n.LINE_DASH_OFFSET)s=t.dashOffset?this.getFloat(i):N(0);else{let r=this.getNodeType(e);s=this.getCache(i,r)}return s}};ae.ALPHA_TEST="alphaTest";ae.COLOR="color";ae.OPACITY="opacity";ae.SHININESS="shininess";ae.SPECULAR="specular";ae.SPECULAR_STRENGTH="specularStrength";ae.SPECULAR_INTENSITY="specularIntensity";ae.SPECULAR_COLOR="specularColor";ae.REFLECTIVITY="reflectivity";ae.ROUGHNESS="roughness";ae.METALNESS="metalness";ae.NORMAL="normal";ae.CLEARCOAT="clearcoat";ae.CLEARCOAT_ROUGHNESS="clearcoatRoughness";ae.CLEARCOAT_NORMAL="clearcoatNormal";ae.EMISSIVE="emissive";ae.ROTATION="rotation";ae.SHEEN="sheen";ae.SHEEN_ROUGHNESS="sheenRoughness";ae.ANISOTROPY="anisotropy";ae.IRIDESCENCE="iridescence";ae.IRIDESCENCE_IOR="iridescenceIOR";ae.IRIDESCENCE_THICKNESS="iridescenceThickness";ae.IOR="ior";ae.TRANSMISSION="transmission";ae.THICKNESS="thickness";ae.ATTENUATION_DISTANCE="attenuationDistance";ae.ATTENUATION_COLOR="attenuationColor";ae.LINE_SCALE="scale";ae.LINE_DASH_SIZE="dashSize";ae.LINE_GAP_SIZE="gapSize";ae.LINE_WIDTH="linewidth";ae.LINE_DASH_OFFSET="dashOffset";ae.POINT_SIZE="size";ae.DISPERSION="dispersion";ae.LIGHT_MAP="light";ae.AO="ao";JS=fe(ae,ae.ALPHA_TEST),QS=fe(ae,ae.COLOR),xF=fe(ae,ae.SHININESS),eM=fe(ae,ae.EMISSIVE),tM=fe(ae,ae.OPACITY),yF=fe(ae,ae.SPECULAR),_F=fe(ae,ae.SPECULAR_INTENSITY),vF=fe(ae,ae.SPECULAR_COLOR),bF=fe(ae,ae.SPECULAR_STRENGTH),TF=fe(ae,ae.REFLECTIVITY),SF=fe(ae,ae.ROUGHNESS),MF=fe(ae,ae.METALNESS),nM=fe(ae,ae.NORMAL),wF=fe(ae,ae.CLEARCOAT),AF=fe(ae,ae.CLEARCOAT_ROUGHNESS),EF=fe(ae,ae.CLEARCOAT_NORMAL),RF=fe(ae,ae.ROTATION),CF=fe(ae,ae.SHEEN),NF=fe(ae,ae.SHEEN_ROUGHNESS),PF=fe(ae,ae.ANISOTROPY),FF=fe(ae,ae.IRIDESCENCE),IF=fe(ae,ae.IRIDESCENCE_IOR),DF=fe(ae,ae.IRIDESCENCE_THICKNESS),LF=fe(ae,ae.TRANSMISSION),UF=fe(ae,ae.THICKNESS),BF=fe(ae,ae.IOR),OF=fe(ae,ae.ATTENUATION_DISTANCE),VF=fe(ae,ae.ATTENUATION_COLOR),iM=fe(ae,ae.LINE_SCALE),sM=fe(ae,ae.LINE_DASH_SIZE),rM=fe(ae,ae.LINE_GAP_SIZE),hd=fe(ae,ae.LINE_WIDTH),oM=fe(ae,ae.LINE_DASH_OFFSET),kF=fe(ae,ae.POINT_SIZE),zF=fe(ae,ae.DISPERSION),aM=fe(ae,ae.LIGHT_MAP),lM=fe(ae,ae.AO),Pa=$e(new Je).onReference(function(n){return n.material}).onRenderUpdate(function({material:n}){this.value.set(n.anisotropy*Math.cos(n.anisotropyRotation),n.anisotropy*Math.sin(n.anisotropyRotation))}),cM=U(n=>n.context.setupModelViewProjection(),"vec4").once()().toVarying("v_modelViewProjection"),ti=class n extends Le{static get type(){return"EventNode"}constructor(e,t){super("void"),this.eventType=e,this.callback=t,e===n.OBJECT?this.updateType=xt.OBJECT:e===n.MATERIAL?this.updateType=xt.RENDER:e===n.FRAME?this.updateType=xt.FRAME:e===n.BEFORE_OBJECT?this.updateBeforeType=xt.OBJECT:e===n.BEFORE_MATERIAL?this.updateBeforeType=xt.RENDER:e===n.BEFORE_FRAME&&(this.updateBeforeType=xt.FRAME)}update(e){this.callback(e)}updateBefore(e){this.callback(e)}};ti.OBJECT="object";ti.MATERIAL="material";ti.FRAME="frame";ti.BEFORE_OBJECT="beforeObject";ti.BEFORE_MATERIAL="beforeMaterial";ti.BEFORE_FRAME="beforeFrame";Xa=(n,e)=>new ti(n,e).toStack(),zc=n=>Xa(ti.OBJECT,n),GF=n=>Xa(ti.MATERIAL,n),uM=n=>Xa(ti.FRAME,n),HF=n=>Xa(ti.BEFORE_OBJECT,n),WF=n=>Xa(ti.BEFORE_MATERIAL,n),$F=n=>Xa(ti.BEFORE_FRAME,n),Wg=class extends nr{static get type(){return"StorageArrayElementNode"}constructor(e,t){super(e,t),this.isStorageArrayElementNode=!0}set storageBufferNode(e){this.node=e}get storageBufferNode(){return this.node}getMemberType(e,t){let i=this.storageBufferNode.structTypeNode;return i?i.getMemberType(e,t):"void"}setup(e){return e.isAvailable("storageBuffer")===!1&&this.node.isPBO===!0&&e.setupPBO(this.node),super.setup(e)}generate(e,t){let i,s=e.isContextAssign();if(e.isAvailable("storageBuffer")===!1?this.node.isPBO===!0&&s!==!0&&(this.node.value.isInstancedBufferAttribute||e.shaderStage!=="compute")?i=e.generatePBO(this):i=this.node.build(e):i=super.generate(e),s!==!0){let r=this.getNodeType(e);i=e.format(i,r,t)}return i}},qF=ht(Wg).setParameterLength(2),$g=class extends Lc{static get type(){return"StorageBufferNode"}constructor(e,t=null,i=0){let s,r=null;t&&t.isStructTypeNode?(s="struct",r=t,(e.isStorageBufferAttribute||e.isStorageInstancedBufferAttribute)&&(i=e.count)):t===null&&(e.isStorageBufferAttribute||e.isStorageInstancedBufferAttribute)?(s=_3(e.itemSize),i=e.count):s=t,super(e,s,i),this.isStorageBufferNode=!0,this.structTypeNode=r,this.access=Cs.READ_WRITE,this.isAtomic=!1,this.isPBO=!1,this._attribute=null,this._varying=null,this.global=!0,e.isStorageBufferAttribute!==!0&&e.isStorageInstancedBufferAttribute!==!0&&(e.isInstancedBufferAttribute?e.isStorageInstancedBufferAttribute=!0:e.isStorageBufferAttribute=!0)}getHash(e){let t;if(this.bufferCount===0){let i=e.globalCache.getData(this.value);i===void 0&&(i={node:this},e.globalCache.setData(this.value,i)),t=i.node.id}else t=this.id;return String(t)}getInputType(){return this.value.isIndirectStorageBufferAttribute?"indirectStorageBuffer":"storageBuffer"}element(e){return qF(this,e)}setPBO(e){return this.isPBO=e,this}getPBO(){return this.isPBO}setAccess(e){return this.access=e,this}toReadOnly(){return this.setAccess(Cs.READ_ONLY)}setAtomic(e){return this.isAtomic=e,this}toAtomic(){return this.setAtomic(!0)}getAttributeData(){return this._attribute===null&&(this._attribute=N0(this.value),this._varying=Fo(this._attribute)),{attribute:this._attribute,varying:this._varying}}generateNodeType(e){if(this.structTypeNode!==null)return this.structTypeNode.getNodeType(e);if(e.isAvailable("storageBuffer")||e.isAvailable("indirectStorageBuffer"))return super.generateNodeType(e);let{attribute:t}=this.getAttributeData();return t.getNodeType(e)}getMemberType(e,t){return this.structTypeNode!==null?this.structTypeNode.getMemberType(e,t):"void"}generate(e){if(this.structTypeNode!==null&&this.structTypeNode.build(e),e.isAvailable("storageBuffer")||e.isAvailable("indirectStorageBuffer"))return super.generate(e);let{attribute:t,varying:i}=this.getAttributeData(),s=i.build(e);return e.registerTransform(s,t),s}},Or=(n,e=null,t=0)=>new $g(n,e,t),qg=new WeakMap,ob=new WeakMap,Xg=new WeakMap;$0=Po("vec3","vInstanceColor"),dM=U(([n,e=null],t)=>{let i=n.isStorageInstancedBufferAttribute===!0,s=e&&e.isStorageInstancedBufferAttribute===!0,r=hM(t,n),o=null;i||Math.max(n.count,1)*16*4>t.getUniformBufferLimit()&&(o=qg.get(n));let a=null,l=null;if(e)if(s)a=Or(e,"vec3",Math.max(e.count,1)).element(rs);else{let u=ob.get(e);u||(u=new gs(e.array,3),ob.set(e,u)),l=u;let d=e.usage===ya?P0:$d;a=V(d(u,"vec3",3,0))}(o!==null||l!==null)&&uM(()=>{o!==null&&(o.clearUpdateRanges(),o.updateRanges.push(...n.updateRanges),n.version!==o.version&&(o.version=n.version)),e&&l!==null&&(l.clearUpdateRanges(),l.updateRanges.push(...e.updateRanges),e.version!==l.version&&(l.version=e.version))});let c=r.mul(tn).xyz;if(tn.assign(c),t.needsPreviousData()){let u=t.object;zc(({object:h})=>{Xg.get(h).previousInstanceMatrix.array.set(n.array)});let d=XF(u,n,t);Eo.assign(d.mul(Eo).xyz)}if(t.hasGeometryAttribute("normal")){let u=k0(Gn,r);Gn.assign(u)}a!==null&&$0.assign(a)},"void"),fM=U(([n])=>{let{instanceMatrix:e,instanceColor:t}=n;dM(e,t)},"void"),YF=U(([n,e])=>{let t=F(wo(en(n),0).x).toConst(),i=F(e),s=i.mod(t).toConst(),r=i.div(t).toConst();return en(n,qt(s,r))}),jF=U(([n,e])=>{let t=F(wo(en(n),0).x).toConst(),i=F(e).mod(t).toConst(),s=F(e).div(t).toConst();return en(n,qt(i,s)).x}),q0=Po("vec4","vBatchColor"),pM=U(([n],e)=>{let t=e.getDrawIndex()===null?rs:dS,i=jF(n._indirectTexture,F(t)),s=n._matricesTexture,r=F(wo(en(s),0).x).toConst(),o=N(i).mul(4).toInt().toConst(),a=o.mod(r).toConst(),l=o.div(r).toConst(),c=Br(en(s,qt(a,l)),en(s,qt(a.add(1),l)),en(s,qt(a.add(2),l)),en(s,qt(a.add(3),l))),u=n._colorsTexture;if(u!==null){let m=YF(u,i);q0.assign(m)}let d=Ei(c);tn.assign(c.mul(tn));let h=Gn.div(V(d[0].dot(d[0]),d[1].dot(d[1]),d[2].dot(d[2]))),f=d.mul(h).xyz;Gn.assign(f),e.hasGeometryAttribute("tangent")&&kr.mulAssign(d)},"void"),dd=new WeakMap,fd=new WeakMap;xM=U(([n],e)=>{let t=Hi("skinIndex","uvec4"),i=Hi("skinWeight","vec4"),s=cn("bindMatrix","mat4"),r=cn("bindMatrixInverse","mat4"),o=VS("skeleton.boneMatrices","mat4",n.skeleton.bones.length);if(zc(({object:l,frameId:c})=>{let u=l.skeleton;if(dd.get(u)!==c){dd.set(u,c);let d=fd.get(u);d!==void 0&&d.previousBoneMatrices.set(u.boneMatrices),u.update()}}),e.needsPreviousData()){let l=gM(n,s,r,t,i);Eo.assign(l)}let a=X0(o,tn,s,r,t,i);if(tn.assign(a),e.hasGeometryAttribute("normal")){let{skinNormal:l,skinTangent:c}=mM(o,Gn,kr,s,r,t,i);Gn.assign(l),e.hasGeometryAttribute("tangent")&&kr.assign(c)}},"void"),ZF=U(([n,e=null],t)=>{let i=Or(new gs(n.geometry.getAttribute("position").array,3),"vec3").setPBO(!0).toReadOnly().element(rs).toVar(),s=Or(new gs(new Uint32Array(n.geometry.getAttribute("skinIndex").array),4),"uvec4").setPBO(!0).toReadOnly().element(rs).toVar(),r=Or(new gs(n.geometry.getAttribute("skinWeight").array,4),"vec4").setPBO(!0).toReadOnly().element(rs).toVar(),o=$e(n.bindMatrix,"mat4"),a=$e(n.bindMatrixInverse,"mat4"),l=$a(n.skeleton.boneMatrices,"mat4",n.skeleton.bones.length),c=n.skeleton;if(zc(({frameId:d})=>{if(dd.get(c)!==d){dd.set(c,d);let h=fd.get(c);h!==void 0&&h.previousBoneMatrices.set(c.boneMatrices),c.update()}}),t.needsPreviousData()){let d=gM(n,o,a,s,r);Eo.assign(d)}let u=X0(l,i,o,a,s,r);if(e!==null&&e.assign(u),t.hasGeometryAttribute("normal")){let{skinNormal:d,skinTangent:h}=mM(l,Gn,kr,o,a,s,r);Gn.assign(d),t.hasGeometryAttribute("tangent")&&kr.assign(h)}return u}),Yg=class extends Le{static get type(){return"LoopNode"}constructor(e=[]){super("void"),this.params=e}getVarName(e){return String.fromCharCode(105+e)}getProperties(e){let t=e.getNodeProperties(this);if(t.stackNode!==void 0)return t;let i={};for(let a=0,l=this.params.length-1;a<l;a++){let c=this.params[a],u=c.isNode!==!0&&c.name||this.getVarName(a),d=c.isNode!==!0&&c.type||"int";i[u]=Mi(u,d)}let s=e.addStack(),r=this.params[this.params.length-1](i);t.returnsNode=r.context({nodeLoop:r}),t.stackNode=s;let o=this.params[0];if(o.isNode!==!0&&typeof o.update=="function"){let a=U(this.params[0].update)(i);t.updateNode=a.context({nodeLoop:a})}return e.removeStack(),t}setup(e){if(this.getProperties(e),e.fnCall){let t=e.getDataFromNode(e.fnCall.shaderNode);t.hasLoop=!0}}generate(e){let t=this.getProperties(e),i=this.params,s=t.stackNode;for(let o=0,a=i.length-1;o<a;o++){let l=i[o],c=!1,u=null,d=null,h=null,f=null,m=null,y=null;l.isNode?l.getNodeType(e)==="bool"?(c=!0,f="bool",d=l.build(e,f)):(f="int",h=this.getVarName(o),u="0",d=l.build(e,f),m="<"):(f=l.type||"int",h=l.name||this.getVarName(o),u=l.start,d=l.end,m=l.condition,y=l.update,typeof u=="number"?u=e.generateConst(f,u):u&&u.isNode&&(u=u.build(e,f)),typeof d=="number"?d=e.generateConst(f,d):d&&d.isNode&&(d=d.build(e,f)),u!==void 0&&d===void 0?(u=u+" - 1",d="0",m=">="):d!==void 0&&u===void 0&&(u="0",m="<"),m===void 0&&(Number(u)>Number(d)?m=">=":m="<"));let x;if(c)x=`while ( ${d} )`;else{let g={start:u,end:d},w=g.start,E=g.end,b,A=()=>m.includes("<")?"+=":"-=";if(y!=null)switch(typeof y){case"function":b=e.flowStagesNode(t.updateNode,"void").code.replace(/\t|;/g,"");break;case"number":b=h+" "+A()+" "+e.generateConst(f,y);break;case"string":b=h+" "+y;break;default:y.isNode?b=h+" "+A()+" "+y.build(e):(Te("TSL: 'Loop( { update: ... } )' is not a function, string or number.",this.stackTrace),b="break /* invalid update */")}else f==="int"||f==="uint"?y=m.includes("<")?"++":"--":y=A()+" 1.",b=h+" "+y;let S=e.getVar(f,h)+" = "+w,R=h+" "+m+" "+E;x=`for ( ${S}; ${R}; ${b} )`}e.addFlowCode((o===0?`
`:"")+e.tab+x+` {

`).addFlowTab()}let r=s.build(e,"void");t.returnsNode.build(e,"void"),e.removeFlowTab().addFlowCode(`
`+e.tab+r);for(let o=0,a=this.params.length-1;o<a;o++)e.addFlowCode((o===0?"":e.tab)+`}

`).removeFlowTab();e.addFlowTab()}},Ct=(...n)=>new Yg(vo(n,"int")).toStack(),KF=()=>Mi("continue").toStack(),yM=()=>Mi("break").toStack(),Dm=new WeakMap,Ti=new He,ab=new WeakMap,lb=U(({bufferMap:n,influence:e,stride:t,width:i,depth:s,offset:r})=>{let o=F(hS).mul(t).add(r),a=o.div(i),l=o.sub(a.mul(i));return en(n,qt(l,a)).depth(s).xyz.mul(e)});_M=U(([n])=>{let{geometry:e}=n,t=e.morphAttributes.position!==void 0,i=e.hasAttribute("normal")&&e.morphAttributes.normal!==void 0,s=e.morphAttributes.position||e.morphAttributes.normal||e.morphAttributes.color,r=s!==void 0?s.length:0;if(r===0)return;let o=ab.get(n);(o===void 0||o.count!==r)&&(o={base:$e(1),influences:n.morphTargetInfluences?Vn(n.morphTargetInfluences,"float"):null,count:r},ab.set(n,o));let{base:a,influences:l}=o,{texture:c,stride:u,size:d}=JF(e);t===!0&&tn.mulAssign(a),i===!0&&Gn.mulAssign(a);let h=F(d.width);Ct(r,({i:f})=>{let m=N(0).toVar();n.count>1&&n.morphTexture!==null&&n.morphTexture!==void 0?m.assign(en(n.morphTexture,qt(F(f).add(1),F(rs))).r):m.assign(l.element(f).toVar()),Ve(m.notEqual(0),()=>{t===!0&&tn.addAssign(lb({bufferMap:c,influence:m,stride:u,width:h,depth:f,offset:F(0)})),i===!0&&Gn.addAssign(lb({bufferMap:c,influence:m,stride:u,width:h,depth:f,offset:F(1)}))})}),zc(({object:f})=>{let{base:m,influences:y}=o;f.geometry.morphTargetsRelative?m.value=1:m.value=1-f.morphTargetInfluences.reduce((x,g)=>x+g,0),y&&(y.array=f.morphTargetInfluences,y.update())})},"void"),pd=class extends Le{static get type(){return"LightingNode"}constructor(){super("vec3"),this.isLightingNode=!0}},jg=class extends pd{static get type(){return"AONode"}constructor(e=null){super(),this.aoNode=e}setup(e){e.context.ambientOcclusion.mulAssign(this.aoNode)}},Zg=class extends Ic{static get type(){return"LightingContextNode"}constructor(e,t=null,i=[],s=null,r=null){super(e),this.lightingModel=t,this.materialLightings=i,this.backdropNode=s,this.backdropAlphaNode=r,this._value=null}getContext(){let{materialLightings:e,backdropNode:t,backdropAlphaNode:i}=this,s=V().toVar("directDiffuse"),r=V().toVar("directSpecular"),o=V().toVar("indirectDiffuse"),a=V().toVar("indirectSpecular"),l={directDiffuse:s,directSpecular:r,indirectDiffuse:o,indirectSpecular:a};return{radiance:V().toVar("radiance"),irradiance:V().toVar("irradiance"),iblIrradiance:V().toVar("iblIrradiance"),ambientOcclusion:N(1).toVar("ambientOcclusion"),reflectedLight:l,materialLightings:e,backdrop:t,backdropAlpha:i}}setup(e){return this.value=this._value||(this._value=this.getContext()),this.value.lightingModel=this.lightingModel||e.context.lightingModel,super.setup(e)}},vM=ht(Zg),Kg=class extends pd{static get type(){return"IrradianceNode"}constructor(e){super(),this.node=e}setup(e){e.context.irradiance.addAssign(this.node)}},fo=new Je,Ga=class extends as{static get type(){return"ViewportTextureNode"}constructor(e=Io,t=null,i=null){let s=null;i===null?(s=new la,s.minFilter=li,i=s):s=i,super(i,e,t),this.generateMipmaps=!1,this.defaultFramebuffer=s,this.isOutputTextureNode=!0,this.updateBeforeType=xt.RENDER,this._cacheTextures=new WeakMap}getTextureForReference(e=null){let t,i;if(this.referenceNode?(t=this.referenceNode.defaultFramebuffer,i=this.referenceNode._cacheTextures):(t=this.defaultFramebuffer,i=this._cacheTextures),e===null)return t;if(i.has(e)===!1){let s=t.clone();i.set(e,s)}return i.get(e)}updateReference(e){let t=e.renderer,i=t.getRenderTarget(),s=t.getCanvasTarget(),r=i||s;return this.value=this.getTextureForReference(r),this.value}updateBefore(e){let t=e.renderer,i=t.getRenderTarget(),s=t.getCanvasTarget(),r=i||s;r===null?t.getDrawingBufferSize(fo):r.getDrawingBufferSize?r.getDrawingBufferSize(fo):fo.set(r.width,r.height);let o=this.getTextureForReference(r);(o.image.width!==fo.width||o.image.height!==fo.height)&&(o.image.width=fo.width,o.image.height=fo.height,o.needsUpdate=!0);let a=o.generateMipmaps;o.generateMipmaps=this.generateMipmaps,t.copyFramebufferToTexture(o),o.generateMipmaps=a}clone(){let e=new this.constructor(this.uvNode,this.levelNode,this.value);return e.generateMipmaps=this.generateMipmaps,e}},QF=ht(Ga).setParameterLength(0,3),bM=ht(Ga,null,null,{generateMipmaps:!0}).setParameterLength(0,3),eI=bM(),tI=(n=Io,e=null)=>eI.sample(n,e),Lm=null,Jg=class extends Ga{static get type(){return"ViewportDepthTextureNode"}constructor(e=Io,t=null,i=null){i===null&&(Lm===null&&(Lm=new Xn),i=Lm),super(e,t,i)}},Y0=ht(Jg).setParameterLength(0,3),ls=class n extends Le{static get type(){return"ViewportDepthNode"}constructor(e,t=null){super("float"),this.scope=e,this.valueNode=t,this.isViewportDepthNode=!0}generate(e){let{scope:t}=this;return t===n.DEPTH_BASE?e.getFragDepth():super.generate(e)}setup({camera:e}){let{scope:t}=this,i=this.valueNode,s=null;if(t===n.DEPTH_BASE)i!==null&&(s=MM().assign(i));else if(t===n.DEPTH)e.isPerspectiveCamera?s=j0(Tn.z,Ir,Dr):s=To(Tn.z,Ir,Dr);else if(t===n.LINEAR_DEPTH)if(i!==null)if(e.isPerspectiveCamera){let r=Kd(i,Ir,Dr);s=To(r,Ir,Dr)}else s=i;else s=To(Tn.z,Ir,Dr);return s}};ls.DEPTH_BASE="depthBase";ls.DEPTH="depth";ls.LINEAR_DEPTH="linearDepth";To=(n,e,t)=>n.add(e).div(e.sub(t)),nI=(n,e,t)=>n.add(t).div(t.sub(e)),TM=U(([n,e,t],i)=>i.renderer.reversedDepthBuffer===!0?t.sub(e).mul(n).sub(t):e.sub(t).mul(n).sub(e)),j0=(n,e,t)=>e.add(n).mul(t).div(t.sub(e).mul(n)),SM=(n,e,t)=>e.mul(n.add(t)).div(n.mul(e.sub(t))),Kd=U(([n,e,t],i)=>i.renderer.reversedDepthBuffer===!0?e.mul(t).div(e.sub(t).mul(n).sub(e)):e.mul(t).div(t.sub(e).mul(n).sub(t))),Jd=(n,e,t)=>{e=e.max(1e-6).toVar();let i=tr(n.negate().div(e)),s=tr(t.div(e));return i.div(s)},iI=(n,e,t)=>{let i=n.mul(p0(t.div(e)));return N(Math.E).pow(i).mul(e).negate()},MM=ht(ls,ls.DEPTH_BASE),Z0=fe(ls,ls.DEPTH),md=ht(ls,ls.LINEAR_DEPTH).setParameterLength(0,1),sI=md(Y0());Z0.assign=n=>MM(n);Ls=class n extends Le{static get type(){return"ClippingNode"}constructor(e=n.DEFAULT){super(),this.scope=e}setup(e){super.setup(e);let t=e.clippingContext,{intersectionPlanes:i,unionPlanes:s}=t;return this.hardwareClipping=e.hardwareClipping,this.scope===n.ALPHA_TO_COVERAGE?this.setupAlphaToCoverage(i,s):this.scope===n.HARDWARE?this.setupHardwareClipping(s,e):this.setupDefault(i,s)}setupAlphaToCoverage(e,t){return U(()=>{let i=N().toVar("distanceToPlane"),s=N().toVar("distanceToGradient"),r=N(1).toVar("clipOpacity"),o=t.length;if(this.hardwareClipping===!1&&o>0){let l=Vn(t).setGroup(it);Ct(o,({i:c})=>{let u=l.element(c);i.assign(Tn.dot(u.xyz).negate().add(u.w)),s.assign(i.fwidth().div(2)),r.mulAssign(Ds(s.negate(),s,i))})}let a=e.length;if(a>0){let l=Vn(e).setGroup(it),c=N(1).toVar("intersectionClipOpacity");Ct(a,({i:u})=>{let d=l.element(u);i.assign(Tn.dot(d.xyz).negate().add(d.w)),s.assign(i.fwidth().div(2)),c.mulAssign(Ds(s.negate(),s,i).oneMinus())}),r.mulAssign(c.oneMinus())}Jn.a.mulAssign(r),Jn.a.equal(0).discard()})()}setupDefault(e,t){return U(()=>{let i=t.length;if(this.hardwareClipping===!1&&i>0){let r=Vn(t).setGroup(it);Ct(i,({i:o})=>{let a=r.element(o);Tn.dot(a.xyz).greaterThan(a.w).discard()})}let s=e.length;if(s>0){let r=Vn(e).setGroup(it),o=Ai(!0).toVar("clipped");Ct(s,({i:a})=>{let l=r.element(a);o.assign(Tn.dot(l.xyz).greaterThan(l.w).and(o))}),o.discard()}})()}setupHardwareClipping(e,t){let i=e.length;return t.enableHardwareClipping(i),U(()=>{let s=Vn(e).setGroup(it),r=Hr(t.getClipDistance());Ct(i,({i:o})=>{let a=s.element(o),l=Tn.dot(a.xyz).sub(a.w).negate();r.element(o).assign(l)})})()}};Ls.ALPHA_TO_COVERAGE="alphaToCoverage";Ls.DEFAULT="default";Ls.HARDWARE="hardware";rI=()=>new Ls,oI=()=>new Ls(Ls.ALPHA_TO_COVERAGE),aI=()=>new Ls(Ls.HARDWARE),lI=.05,cb=U(([n])=>os(et(1e4,Qn(et(17,n.x).add(et(.1,n.y)))).mul(hn(.1,Ft(Qn(et(13,n.y).add(n.x))))))),ub=U(([n])=>cb(_e(cb(n.xy),n.z))),cI=U(([n])=>{let e=xn(ad(_0(n.xyz)),ad(v0(n.xyz))),t=N(1).div(N(lI).mul(e)).toVar("pixScale"),i=_e(Va(Ns(tr(t))),Va(Hd(tr(t)))),s=_e(ub(Ns(i.x.mul(n.xyz))),ub(Ns(i.y.mul(n.xyz)))),r=os(tr(t)),o=hn(et(r.oneMinus(),s.x),et(r,s.y)),a=$i(r,r.oneMinus()),l=V(o.mul(o).div(et(2,a).mul(_t(1,a))),o.sub(et(.5,a)).div(_t(1,a)),_t(1,_t(1,o).mul(_t(1,o)).div(et(2,a).mul(_t(1,a))))),c=o.lessThan(a.oneMinus()).select(o.lessThan(a).select(l.x,l.y),l.z);return Is(c,1e-6,1)}).setLayout({name:"getAlphaHashThreshold",type:"float",inputs:[{name:"position",type:"vec3"}]}),Qg=class extends ld{static get type(){return"VertexColorNode"}constructor(e){super(null,"vec4"),this.isVertexColorNode=!0,this.index=e}getAttributeName(){let e=this.index;return"color"+(e>0?e:"")}generate(e){let t=this.getAttributeName(e),i=e.hasGeometryAttribute(t),s;return i===!0?s=super.generate(e):s=e.generateConst(this.nodeType,new He(1,1,1,1)),s}serialize(e){super.serialize(e),e.index=this.index}deserialize(e){super.deserialize(e),this.index=e.index}},wM=(n=0)=>new Qg(n),Us=class extends ms{static get type(){return"NodeMaterial"}get type(){return this.constructor.type}set type(e){}constructor(){super(),this.isNodeMaterial=!0,this.fog=!0,this.lights=!1,this.lightsNode=null,this.envNode=null,this.aoNode=null,this.colorNode=null,this.normalNode=null,this.opacityNode=null,this.backdropNode=null,this.backdropAlphaNode=null,this.alphaTestNode=null,this.maskNode=null,this.maskShadowNode=null,this.positionNode=null,this.geometryNode=null,this.depthNode=null,this.receivedShadowPositionNode=null,this.castShadowPositionNode=null,this.receivedShadowNode=null,this.castShadowNode=null,this.outputNode=null,this.mrtNode=null,this.fragmentNode=null,this.vertexNode=null,this.contextNode=null}_getNodeChildren(){let e=[];for(let t of Object.getOwnPropertyNames(this)){if(t.startsWith("_")===!0)continue;let i=this[t];i&&i.isNode===!0&&e.push({property:t,childNode:i})}return e}customProgramCacheKey(){let e=[];for(let{property:t,childNode:i}of this._getNodeChildren())e.push(e0(t.slice(0,-4)),i.getCacheKey());return this.type+t0(e)}build(e){this.setup(e)}setupObserver(e){return new Km(e)}setup(e){e.context.setupNormal=()=>Ua(this.setupNormal(e),"NORMAL","vec3"),e.context.setupPositionView=()=>this.setupPositionView(e),e.context.setupModelViewProjection=()=>this.setupModelViewProjection(e);let t=e.renderer,i=t.getRenderTarget();e.addStack();let s=this.setupVertex(e),r=Ua(this.vertexNode||s,"VERTEX");e.context.clipSpace=r,e.stack.outputNode=r,this.setupHardwareClipping(e),this.geometryNode!==null&&(e.stack.outputNode=e.stack.outputNode.bypass(this.geometryNode)),e.addFlow("vertex",e.removeStack()),e.addStack();let o,a=this.setupClipping(e);if((this.depthWrite===!0||this.depthTest===!0)&&(i!==null?i.depthBuffer===!0&&this.setupDepth(e):t.depth===!0&&this.setupDepth(e)),this.fragmentNode===null){this.setupDiffuseColor(e),this.setupAmbientOcclusion(e),this.setupVariants(e);let l=this.setupLighting(e);a!==null&&e.stack.addToStack(a);let c=Oe(l,Jn.a).max(0);o=this.setupOutput(e,c),La.assign(o);let u=this.outputNode!==null;if(u&&(o=this.outputNode),e.context.getOutput&&(o=e.context.getOutput(o,e)),i!==null){let d=t.getMRT(),h=this.mrtNode;d!==null?(u&&La.assign(o),o=d,h!==null&&(o=d.merge(h))):h!==null&&(o=h)}}else{let l=this.fragmentNode;l.isOutputStructNode!==!0&&(l=l.convert(e.getOutputType())),o=this.setupOutput(e,l)}e.stack.outputNode=o,e.addFlow("fragment",e.removeStack()),e.observer=this.setupObserver(e)}setupClipping(e){if(e.clippingContext===null)return null;let{unionPlanes:t,intersectionPlanes:i}=e.clippingContext,s=null;if(t.length>0||i.length>0){let r=e.renderer.currentSamples;this.alphaToCoverage&&r>1?s=oI():e.stack.addToStack(rI())}return s}setupHardwareClipping(e){if(e.hardwareClipping=!1,e.clippingContext===null)return;let t=e.clippingContext.unionPlanes.length;t>0&&t<=8&&e.isAvailable("clipDistance")&&(e.stack.addToStack(aI()),e.hardwareClipping=!0)}setupDepth(e){let{renderer:t,camera:i}=e,s=this.depthNode;if(s===null){let r=t.getMRT();r&&r.has("depth")?s=r.get("depth"):t.logarithmicDepthBuffer===!0&&(i.isPerspectiveCamera?s=Jd(Tn.z,Ir,Dr):s=To(Tn.z,Ir,Dr))}s!==null&&Z0.assign(s).toStack()}setupPositionView(){return Ao.mul(tn).xyz}setupModelViewProjection(){return ss.mul(Tn)}setupVertex(e){return e.addStack(),this.setupPosition(e),e.context.position=e.removeStack(),cM}setupPosition(e){let{object:t,geometry:i}=e;if((i.morphAttributes.position||i.morphAttributes.normal||i.morphAttributes.color)&&_M(t),t.isSkinnedMesh===!0&&xM(t),this.displacementMap){let s=yo("displacementMap","texture"),r=yo("displacementScale","float"),o=yo("displacementBias","float");tn.addAssign(Gn.normalize().mul(s.x.mul(r).add(o)))}return t.isBatchedMesh&&pM(t),t.isInstancedMesh&&t.instanceMatrix&&t.instanceMatrix.isInstancedBufferAttribute===!0&&fM(t),this.positionNode!==null&&tn.assign(Ua(this.positionNode,"POSITION","vec3")),tn}setupDiffuseColor(e){let{object:t,geometry:i}=e;this.maskNode!==null&&Ai(this.maskNode).not().discard();let s=this.colorNode?Oe(this.colorNode):QS;this.vertexColors===!0&&i.hasAttribute("color")&&(s=s.mul(wM())),t.instanceColor&&(s=$0.mul(s)),t.isBatchedMesh&&t._colorsTexture&&(s=q0.mul(s)),Jn.assign(s);let r=this.opacityNode?N(this.opacityNode):tM;Jn.a.assign(Jn.a.mul(r));let o=null;(this.alphaTestNode!==null||this.alphaTest>0)&&(o=this.alphaTestNode!==null?N(this.alphaTestNode):JS,this.alphaToCoverage===!0?(Jn.a=Ds(o,o.add(T0(Jn.a)),Jn.a),Jn.a.lessThanEqual(0).discard()):Jn.a.lessThanEqual(o).discard()),this.alphaHash===!0&&Jn.a.lessThan(cI(tn)).discard(),e.isOpaque()&&Jn.a.assign(1)}setupVariants(){}setupOutgoingLight(){return this.lights===!0?V(0):Jn.rgb}setupNormal(){return this.normalNode?V(this.normalNode):nM}setupEnvironment(){let e=null;return this.envNode?e=this.envNode:this.envMap&&(e=this.envMap.isCubeTexture?yo("envMap","cubeTexture"):yo("envMap","texture")),e}setupLightMap(e){let t=null;return e.material.lightMap&&(t=new Kg(aM)),t}setupMaterialLightings(e){let t=[];if(e.renderer.lighting.enabled===!1)return t;let i=this.setupEnvironment(e);i&&i.isLightingNode&&t.push(i);let s=this.setupLightMap(e);return s&&s.isLightingNode&&t.push(s),e.context.ambientOcclusion&&t.push(new jg(e.context.ambientOcclusion)),t}setupAmbientOcclusion(e){let t=this.aoNode;t===null&&e.material.aoMap&&(t=lM),e.context.getAO&&(t=e.context.getAO(t,e)),t!==null&&(hg.assign(t),e.context.ambientOcclusion=hg)}setupLightingModel(){}setupLighting(e){let{material:t}=e,{backdropNode:i,backdropAlphaNode:s,emissiveNode:r}=this,o=this.lights===!0||this.lightsNode!==null,a=this.lights===!0?this.setupMaterialLightings(e):[],l=o?this.lightsNode||e.lightsNode:null,c=this.setupOutgoingLight(e);if(l&&(a.length>0||l.getScope().hasLights)){let u=this.setupLightingModel(e)||null;c=vM(l,u,a,i,s)}else i!==null&&(c=V(s!==null?Ut(c,i,s):i));return(r&&r.isNode===!0||t.emissive&&t.emissive.isColor===!0)&&(lg.assign(V(r||eM)),c=c.add(lg)),c}setupFog(e,t){let i=e.fogNode;return i&&(La.assign(t),t=Oe(i.toVar())),t}setupPremultipliedAlpha(e,t){return L0(t)}setupOutput(e,t){return this.fog===!0&&(t=this.setupFog(e,t)),this.premultipliedAlpha===!0&&(t=this.setupPremultipliedAlpha(e,t)),t}setDefaultValues(e){for(let i in e){let s=e[i];this[i]===void 0&&(this[i]=s,s&&s.clone&&(this[i]=s.clone()))}let t=Object.getOwnPropertyDescriptors(e.constructor.prototype);for(let i in t)Object.getOwnPropertyDescriptor(this.constructor.prototype,i)===void 0&&t[i].get!==void 0&&Object.defineProperty(this.constructor.prototype,i,t[i])}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{},nodes:{}});let i=ms.prototype.toJSON.call(this,e);i.inputNodes={};for(let{property:r,childNode:o}of this._getNodeChildren())i.inputNodes[r]=o.toJSON(e).uuid;function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images),a=s(e.nodes);r.length>0&&(i.textures=r),o.length>0&&(i.images=o),a.length>0&&(i.nodes=a)}return i}copy(e){let t=Object.getOwnPropertyDescriptors(this.constructor.prototype);for(let i in t)if(t[i].set!==void 0&&e[i]!==void 0){let s=e[i];this[i]&&this[i].copy!==void 0?this[i].copy(s):this[i]=s}for(let i in this)if(!/^(?:is[A-Z]|_)|^(?:id|uuid|version|type|userData|clippingPlanes)$/.test(i)&&this[i]!==void 0&&e[i]!==void 0){let s=e[i];this[i]&&this[i].copy!==void 0?this[i].copy(s):this[i]=s}return this.clippingPlanes=e.clippingPlanes?e.clippingPlanes.map(i=>i.clone()):null,this.userData=JSON.parse(JSON.stringify(e.userData)),this}},ed=Po("vec3","worldStart"),ex=Po("vec3","worldEnd"),AM=Po("float","lineDistance"),xo=Po("vec4","worldPos"),hb=U(({start:n,end:e})=>{let t=ss.element(2).element(2),i=ss.element(3).element(2);return t.greaterThan(0).select(i.negate().div(t.add(1)),i.mul(-.5).div(t)).sub(n.z).div(e.z.sub(n.z))},{start:"vec4",end:"vec4",return:"float"}),uI=U(({p1:n,p2:e,p3:t,p4:i})=>{let s=n.sub(t),r=i.sub(t),o=e.sub(n),a=s.dot(r),l=r.dot(o),c=s.dot(o),u=r.dot(r),h=o.dot(o).mul(u).sub(l.mul(l)),m=a.mul(l).sub(c.mul(u)).div(h).clamp(),y=a.add(l.mul(m)).div(u).clamp();return _e(m,y)},{p1:"vec3",p2:"vec3",p3:"vec3",p4:"vec3",return:"vec2"}),E4=U(({material:n})=>{let e=n._useDash,t=n._useWorldUnits,i=Hi("instanceStart"),s=Hi("instanceEnd"),r=Oe(Ao.mul(Oe(i,1))).toVar("start"),o=Oe(Ao.mul(Oe(s,1))).toVar("end"),a,l;e&&(a=N(Hi("instanceDistanceStart")).toVar("distanceStart"),l=N(Hi("instanceDistanceEnd")).toVar("distanceEnd")),t&&(ed.assign(r.xyz),ex.assign(o.xyz));let c=Ba.z.div(Ba.w),u=ss.element(2).element(3).equal(-1);if(Ve(u,()=>{Ve(r.z.lessThan(0).and(o.z.greaterThan(0)),()=>{let g=hb({start:r,end:o});o.assign(Oe(Ut(r.xyz,o.xyz,g),o.w)),e&&l.assign(Ut(a,l,g))}).ElseIf(o.z.lessThan(0).and(r.z.greaterThanEqual(0)),()=>{let g=hb({start:o,end:r});r.assign(Oe(Ut(o.xyz,r.xyz,g),r.w)),e&&a.assign(Ut(l,a,g))})}),e){let g=n.dashScaleNode?N(n.dashScaleNode):iM,w=n.offsetNode?N(n.offsetNode):oM,E=hi.y.lessThan(.5).select(g.mul(a),g.mul(l));E=E.add(w),AM.assign(E)}let d=ss.mul(r),h=ss.mul(o),f=d.xyz.div(d.w),m=h.xyz.div(h.w),y=m.xy.sub(f.xy).toVar();y.x.assign(y.x.mul(c)),y.assign(y.normalize());let x=Oe().toVar();if(t){let g=o.xyz.sub(r.xyz).normalize(),w=Ut(r.xyz,o.xyz,.5).normalize(),E=g.cross(w).normalize(),b=g.cross(E);xo.assign(hi.y.lessThan(.5).select(r,o));let A=hd.mul(.5);xo.addAssign(Oe(hi.x.lessThan(0).select(E.mul(A),E.mul(A).negate()),0)),e||(xo.addAssign(Oe(hi.y.lessThan(.5).select(g.mul(A).negate(),g.mul(A)),0)),xo.addAssign(Oe(b.mul(A),0)),Ve(hi.y.greaterThan(1).or(hi.y.lessThan(0)),()=>{xo.subAssign(Oe(b.mul(2).mul(A),0))})),x.assign(ss.mul(xo));let S=V().toVar();S.assign(hi.y.lessThan(.5).select(f,m)),x.z.assign(S.z.mul(x.w))}else{let g=_e(y.y,y.x.negate()).toVar("offset");y.x.assign(y.x.div(c)),g.x.assign(g.x.div(c)),g.assign(hi.x.lessThan(0).select(g.negate(),g)),Ve(hi.y.lessThan(0),()=>{g.assign(g.sub(y))}).ElseIf(hi.y.greaterThan(1),()=>{g.assign(g.add(y))}),g.assign(g.mul(hd)),g.assign(g.div(Ba.w.div(TS))),x.assign(hi.y.lessThan(.5).select(d,h)),g.assign(g.mul(x.w)),x.assign(x.add(Oe(g,0,0)))}return x})(),R4=U(({material:n,renderer:e})=>{let t=n._useAlphaToCoverage,i=n._useDash,s=n._useWorldUnits,r=Mt();if(i){let a=n.dashSizeNode?N(n.dashSizeNode):sM,l=n.gapSizeNode?N(n.gapSizeNode):rM;Qh.assign(a),ug.assign(l),r.y.lessThan(-1).or(r.y.greaterThan(1)).discard(),AM.mod(Qh.add(ug)).greaterThan(Qh).discard()}let o=N(1).toVar("alpha");if(s){let a=xo.xyz.normalize().mul(1e5),l=ex.sub(ed),c=uI({p1:ed,p2:ex,p3:V(0,0,0),p4:a}),u=ed.add(l.mul(c.x)),d=a.mul(c.y),m=u.sub(d).length().div(hd);if(!i)if(t&&e.currentSamples>0){let y=m.fwidth();o.assign(Ds(y.negate().add(.5),y.add(.5),m).oneMinus())}else m.greaterThan(.5).discard()}else if(t&&e.currentSamples>0){let a=r.x,l=r.y.greaterThan(0).select(r.y.sub(1),r.y.add(1)),c=a.mul(a).add(l.mul(l)),u=N(c.fwidth()).toVar("dlen");Ve(r.y.abs().greaterThan(1),()=>{o.assign(Ds(u.oneMinus(),u.add(1),c).oneMinus())})}else Ve(r.y.abs().greaterThan(1),()=>{let a=r.x,l=r.y.greaterThan(0).select(r.y.sub(1),r.y.add(1));a.mul(a).add(l.mul(l)).greaterThan(1).discard()});return o})(),EM=U(([n=CS])=>{let e=n.z.atan(n.x).mul(1/(Math.PI*2)).add(.5),t=n.y.clamp(-1,1).asin().mul(1/Math.PI).add(.5);return _e(e,t)}),tx=U(([n=Mt()])=>{let e=n.x.sub(.5).mul(Math.PI*2),t=n.y.sub(.5).mul(Math.PI),i=t.cos(),s=i.mul(e.cos()),r=t.sin(),o=i.mul(e.sin());return V(s,r,o)}),RM=U(({f0:n,f90:e,dotVH:t})=>{let i=t.mul(-5.55473).sub(6.98316).mul(t).exp2();return n.mul(i.oneMinus()).add(e.mul(i))}),hI=U(n=>n.diffuseColor.mul(1/Math.PI)),CM=U(n=>{if(n.geometry.hasAttribute("normal")===!1)return N(0);let e=Uc.dFdx().abs().max(Uc.dFdy().abs());return e.x.max(e.y).max(e.z)}),dI=U(n=>{let{roughness:e}=n,t=CM(),i=e.max(.0525);return i=i.add(t),i=i.min(1),i}),NM=U(({alpha:n,dotNL:e,dotNV:t})=>{let i=n.pow2(),s=e.mul(i.add(i.oneMinus().mul(t.pow2())).sqrt()),r=t.mul(i.add(i.oneMinus().mul(e.pow2())).sqrt());return Fs(.5,s.add(r).max(f0))}).setLayout({name:"V_GGX_SmithCorrelated",type:"float",inputs:[{name:"alpha",type:"float"},{name:"dotNL",type:"float"},{name:"dotNV",type:"float"}]}),fI=U(({alphaT:n,alphaB:e,dotTV:t,dotBV:i,dotTL:s,dotBL:r,dotNV:o,dotNL:a})=>{let l=a.mul(V(n.mul(t),e.mul(i),o).length()),c=o.mul(V(n.mul(s),e.mul(r),a).length());return Fs(.5,l.add(c).max(f0))}).setLayout({name:"V_GGX_SmithCorrelated_Anisotropic",type:"float",inputs:[{name:"alphaT",type:"float",qualifier:"in"},{name:"alphaB",type:"float",qualifier:"in"},{name:"dotTV",type:"float",qualifier:"in"},{name:"dotBV",type:"float",qualifier:"in"},{name:"dotTL",type:"float",qualifier:"in"},{name:"dotBL",type:"float",qualifier:"in"},{name:"dotNV",type:"float",qualifier:"in"},{name:"dotNL",type:"float",qualifier:"in"}]}),PM=U(({alpha:n,dotNH:e})=>{let t=n.pow2(),i=e.pow2().mul(t.oneMinus()).oneMinus();return t.div(i.pow2()).mul(1/Math.PI)}).setLayout({name:"D_GGX",type:"float",inputs:[{name:"alpha",type:"float"},{name:"dotNH",type:"float"}]}),pI=N(1/Math.PI),mI=U(({alphaT:n,alphaB:e,dotNH:t,dotTH:i,dotBH:s})=>{let r=n.mul(e),o=V(e.mul(i),n.mul(s),r.mul(t)),a=o.dot(o),l=r.div(a);return pI.mul(r.mul(l.pow2()))}).setLayout({name:"D_GGX_Anisotropic",type:"float",inputs:[{name:"alphaT",type:"float",qualifier:"in"},{name:"alphaB",type:"float",qualifier:"in"},{name:"dotNH",type:"float",qualifier:"in"},{name:"dotTH",type:"float",qualifier:"in"},{name:"dotBH",type:"float",qualifier:"in"}]}),gI=U(({lightDirection:n,f0:e,f90:t,roughness:i,f:s,normalView:r=Rn,USE_IRIDESCENCE:o,USE_ANISOTROPY:a})=>{let l=i.pow2(),c=n.add(wi).normalize(),u=r.dot(n).clamp(),d=r.dot(wi).clamp(),h=r.dot(c).clamp(),f=wi.dot(c).clamp(),m=RM({f0:e,f90:t,dotVH:f}),y,x;if(Oa(o)&&(m=Wb.mix(m,s)),Oa(a)){let g=Jh.dot(n),w=Jh.dot(wi),E=Jh.dot(c),b=Da.dot(n),A=Da.dot(wi),S=Da.dot(c);y=fI({alphaT:cg,alphaB:l,dotTV:w,dotBV:A,dotTL:g,dotBL:b,dotNV:d,dotNL:u}),x=mI({alphaT:cg,alphaB:l,dotNH:h,dotTH:E,dotBH:S})}else y=NM({alpha:l,dotNL:u,dotNV:d}),x=PM({alpha:l,dotNH:h});return m.mul(y).mul(x)}),xI=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),As=null,yI=U(({roughness:n,dotNV:e})=>{As===null&&(As=new Di(xI,16,16,Nn,Wt),As.name="DFG_LUT",As.minFilter=bt,As.magFilter=bt,As.wrapS=ii,As.wrapT=ii,As.generateMipmaps=!1,As.needsUpdate=!0);let t=_e(n,e);return Xt(As,t).rg}),_I=U(({f:n,f90:e,dotVH:t})=>{let i=t.oneMinus().saturate(),s=i.mul(i),r=i.mul(s,s).clamp(0,.9999);return n.sub(V(e).mul(r)).div(r.oneMinus())}).setLayout({name:"Schlick_to_F0",type:"vec3",inputs:[{name:"f",type:"vec3"},{name:"f90",type:"float"},{name:"dotVH",type:"float"}]}),Qd=1/6,FM=n=>et(Qd,et(n,et(n,n.negate().add(3)).sub(3)).add(1)),nx=n=>et(Qd,et(n,et(n,et(3,n).sub(6))).add(4)),IM=n=>et(Qd,et(n,et(n,et(-3,n).add(3)).add(3)).add(1)),ix=n=>et(Qd,Gi(n,3)),db=n=>FM(n).add(nx(n)),fb=n=>IM(n).add(ix(n)),pb=n=>hn(-1,nx(n).div(FM(n).add(nx(n)))),mb=n=>hn(1,ix(n).div(IM(n).add(ix(n)))),gb=(n,e,t)=>{let i=n.uvNode,s=et(i,e.zw).add(.5),r=Ns(s),o=os(s),a=db(o.x),l=fb(o.x),c=pb(o.x),u=mb(o.x),d=pb(o.y),h=mb(o.y),f=_e(r.x.add(c),r.y.add(d)).sub(.5).mul(e.xy),m=_e(r.x.add(u),r.y.add(d)).sub(.5).mul(e.xy),y=_e(r.x.add(c),r.y.add(h)).sub(.5).mul(e.xy),x=_e(r.x.add(u),r.y.add(h)).sub(.5).mul(e.xy),g=db(o.y).mul(hn(a.mul(n.sample(f).level(t)),l.mul(n.sample(m).level(t)))),w=fb(o.y).mul(hn(a.mul(n.sample(y).level(t)),l.mul(n.sample(x).level(t))));return g.add(w)},DM=U(([n,e])=>{let t=_e(n.size(F(e))),i=_e(n.size(F(e.add(1)))),s=Fs(1,t),r=Fs(1,i),o=gb(n,Oe(s,t),Ns(e)),a=gb(n,Oe(r,i),Hd(e));return os(e).mix(o,a)}),vI=U(([n,e])=>{let t=e.mul(U0(n));return DM(n,t)}),C4=V(.04),N4=N(1),xb=N(1),sx=N(-2),kh=N(.8),Um=N(-1),zh=N(.4),Bm=N(2),Gh=N(.305),Om=N(3),yb=N(.21),bI=N(4),_b=N(4),TI=N(16),SI=U(([n])=>{let e=V(Ft(n)).toVar(),t=N(-1).toVar();return Ve(e.x.greaterThan(e.z),()=>{Ve(e.x.greaterThan(e.y),()=>{t.assign(kn(n.x.greaterThan(0),0,3))}).Else(()=>{t.assign(kn(n.y.greaterThan(0),1,4))})}).Else(()=>{Ve(e.z.greaterThan(e.y),()=>{t.assign(kn(n.z.greaterThan(0),2,5))}).Else(()=>{t.assign(kn(n.y.greaterThan(0),1,4))})}),t}).setLayout({name:"getFace",type:"float",inputs:[{name:"direction",type:"vec3"}]}),MI=U(([n,e])=>{let t=_e().toVar();return Ve(e.equal(0),()=>{t.assign(_e(n.z,n.y).div(Ft(n.x)))}).ElseIf(e.equal(1),()=>{t.assign(_e(n.x.negate(),n.z.negate()).div(Ft(n.y)))}).ElseIf(e.equal(2),()=>{t.assign(_e(n.x.negate(),n.y).div(Ft(n.z)))}).ElseIf(e.equal(3),()=>{t.assign(_e(n.z.negate(),n.y).div(Ft(n.x)))}).ElseIf(e.equal(4),()=>{t.assign(_e(n.x.negate(),n.z).div(Ft(n.y)))}).Else(()=>{t.assign(_e(n.x,n.y).div(Ft(n.z)))}),et(.5,t.add(1))}).setLayout({name:"getUV",type:"vec2",inputs:[{name:"direction",type:"vec3"},{name:"face",type:"float"}]}),wI=U(([n])=>{let e=N(0).toVar();return Ve(n.greaterThanEqual(kh),()=>{e.assign(xb.sub(n).mul(Um.sub(sx)).div(xb.sub(kh)).add(sx))}).ElseIf(n.greaterThanEqual(zh),()=>{e.assign(kh.sub(n).mul(Bm.sub(Um)).div(kh.sub(zh)).add(Um))}).ElseIf(n.greaterThanEqual(Gh),()=>{e.assign(zh.sub(n).mul(Om.sub(Bm)).div(zh.sub(Gh)).add(Bm))}).ElseIf(n.greaterThanEqual(yb),()=>{e.assign(Gh.sub(n).mul(bI.sub(Om)).div(Gh.sub(yb)).add(Om))}).Else(()=>{e.assign(N(-2).mul(tr(et(1.16,n))))}),e}).setLayout({name:"roughnessToMip",type:"float",inputs:[{name:"roughness",type:"float"}]}),LM=U(([n,e])=>{let t=n.toVar();t.assign(et(2,t).sub(1));let i=V(t,1).toVar();return Ve(e.equal(0),()=>{i.assign(i.zyx)}).ElseIf(e.equal(1),()=>{i.assign(i.xzy),i.xz.mulAssign(-1)}).ElseIf(e.equal(2),()=>{i.x.mulAssign(-1)}).ElseIf(e.equal(3),()=>{i.assign(i.zyx),i.xz.mulAssign(-1)}).ElseIf(e.equal(4),()=>{i.assign(i.xzy),i.xy.mulAssign(-1)}).ElseIf(e.equal(5),()=>{i.z.mulAssign(-1)}),i}).setLayout({name:"getDirection",type:"vec3",inputs:[{name:"uv",type:"vec2"},{name:"face",type:"float"}]}),UM=U(([n,e,t,i,s,r])=>{let o=N(t),a=V(e),l=Is(wI(o),sx,r),c=os(l),u=Ns(l),d=V(Bc(n,a,u,i,s,r)).toVar();return Ve(c.notEqual(0),()=>{let h=V(Bc(n,a,u.add(1),i,s,r)).toVar();d.assign(Ut(d,h,c))}),d}),Bc=U(([n,e,t,i,s,r])=>{let o=N(t).toVar(),a=V(e),l=N(SI(a)).toVar(),c=N(xn(_b.sub(o),0)).toVar();o.assign(xn(o,_b));let u=N(Va(o)).toVar(),d=_e(MI(a,l).mul(u.sub(2)).add(1)).toVar();return Ve(l.greaterThan(2),()=>{d.y.addAssign(u),l.subAssign(3)}),d.x.addAssign(l.mul(u)),d.x.addAssign(c.mul(et(3,TI))),d.y.addAssign(et(4,Va(r).sub(u))),d.x.mulAssign(i),d.y.mulAssign(s),n.sample(d).grad(_e(),_e())}),Vm=U(({envMap:n,mipInt:e,outputDirection:t,theta:i,axis:s,CUBEUV_TEXEL_WIDTH:r,CUBEUV_TEXEL_HEIGHT:o,CUBEUV_MAX_MIP:a})=>{let l=ns(i),c=t.mul(l).add(s.cross(t).mul(Qn(i))).add(s.mul(s.dot(t).mul(l.oneMinus())));return Bc(n,c,e,r,o,a)}),BM=U(({n,latitudinal:e,poleAxis:t,outputDirection:i,weights:s,samples:r,dTheta:o,mipInt:a,envMap:l,CUBEUV_TEXEL_WIDTH:c,CUBEUV_TEXEL_HEIGHT:u,CUBEUV_MAX_MIP:d})=>{let h=V(kn(e,t,ir(t,i))).toVar();Ve(h.equal(V(0)),()=>{h.assign(V(i.z,0,i.x.negate()))}),h.assign(di(h));let f=V().toVar();return f.addAssign(s.element(0).mul(Vm({theta:0,axis:h,outputDirection:i,mipInt:a,envMap:l,CUBEUV_TEXEL_WIDTH:c,CUBEUV_TEXEL_HEIGHT:u,CUBEUV_MAX_MIP:d}))),Ct({start:F(1),end:n},({i:m})=>{Ve(m.greaterThanEqual(r),()=>{yM()});let y=N(o.mul(N(m))).toVar();f.addAssign(s.element(m).mul(Vm({theta:y.mul(-1),axis:h,outputDirection:i,mipInt:a,envMap:l,CUBEUV_TEXEL_WIDTH:c,CUBEUV_TEXEL_HEIGHT:u,CUBEUV_MAX_MIP:d}))),f.addAssign(s.element(m).mul(Vm({theta:y,axis:h,outputDirection:i,mipInt:a,envMap:l,CUBEUV_TEXEL_WIDTH:c,CUBEUV_TEXEL_HEIGHT:u,CUBEUV_MAX_MIP:d})))}),Oe(f,1)}),AI=U(([n])=>{let e=oe(n).toVar();return e.assign(e.shiftLeft(oe(16)).bitOr(e.shiftRight(oe(16)))),e.assign(e.bitAnd(oe(1431655765)).shiftLeft(oe(1)).bitOr(e.bitAnd(oe(2863311530)).shiftRight(oe(1)))),e.assign(e.bitAnd(oe(858993459)).shiftLeft(oe(2)).bitOr(e.bitAnd(oe(3435973836)).shiftRight(oe(2)))),e.assign(e.bitAnd(oe(252645135)).shiftLeft(oe(4)).bitOr(e.bitAnd(oe(4042322160)).shiftRight(oe(4)))),e.assign(e.bitAnd(oe(16711935)).shiftLeft(oe(8)).bitOr(e.bitAnd(oe(4278255360)).shiftRight(oe(8)))),N(e).mul(23283064365386963e-26)}),EI=U(([n,e])=>_e(N(n).div(N(e)),AI(n))),RI=U(([n,e,t])=>{let i=t.mul(t).toConst(),s=V(1,0,0).toConst(),r=ir(e,s).toConst(),o=ei(n.x).toConst(),a=et(2,3.14159265359).mul(n.y).toConst(),l=o.mul(ns(a)).toConst(),c=o.mul(Qn(a)).toVar(),u=et(.5,e.z.add(1)).toConst();c.assign(u.oneMinus().mul(ei(l.mul(l).oneMinus())).add(u.mul(c)));let d=s.mul(l).add(r.mul(c)).add(e.mul(ei(xn(0,l.mul(l).add(c.mul(c)).oneMinus()))));return di(V(i.mul(d.x),i.mul(d.y),xn(0,d.z)))}),OM=U(({roughness:n,mipInt:e,envMap:t,N_immutable:i,GGX_SAMPLES:s,CUBEUV_TEXEL_WIDTH:r,CUBEUV_TEXEL_HEIGHT:o,CUBEUV_MAX_MIP:a})=>{let l=V(i).toVar(),c=V(0).toVar(),u=N(0).toVar();return Ve(n.lessThan(.001),()=>{c.assign(Bc(t,l,e,r,o,a))}).Else(()=>{let d=kn(Ft(l.z).lessThan(.999),V(0,0,1),V(1,0,0)),h=di(ir(d,l)).toVar(),f=ir(l,h).toVar();Ct({start:oe(0),end:s},({i:m})=>{let y=EI(m,s),x=RI(y,V(0,0,1),n),g=di(h.mul(x.x).add(f.mul(x.y)).add(l.mul(x.z))),w=di(g.mul(qi(l,g).mul(2)).sub(l)),E=xn(qi(l,w),0);Ve(E.greaterThan(0),()=>{let b=Bc(t,w,e,r,o,a);c.addAssign(b.mul(E)),u.addAssign(E)})}),Ve(u.greaterThan(0),()=>{c.assign(c.div(u))})}),Oe(c,1)}),Ur=4,vb=[.125,.215,.35,.446,.526,.582],_o=20,CI=512,Sc=new oi(-1,1,1,-1,0,1),NI=new Mn(90,1),bb=new rt,km=null,zm=0,Gm=0,PI=new D,gd=new WeakMap,FI=[3,1,5,0,4,2],Hm=LM(Mt(),Hi("faceIndex")).normalize(),ef=V(Hm.x,Hm.y,Hm.z),rx=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._blurMaterial=null,this._ggxMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._backgroundBox=null}get _hasInitialized(){return this._renderer.hasInitialized()}fromScene(e,t=0,i=.1,s=100,r={}){let{size:o=256,position:a=PI,renderTarget:l=null}=r;if(this._setSize(o),this._hasInitialized===!1)throw new Error('THREE.PMREMGenerator: .fromScene() called before the backend is initialized. Use "await renderer.init();" before using this method.');km=this._renderer.getRenderTarget(),zm=this._renderer.getActiveCubeFace(),Gm=this._renderer.getActiveMipmapLevel();let c=l||this._allocateTarget(!0);return this._init(c),this._sceneToCubeUV(e,i,s,c,a),t>0&&this._blur(c,0,0,t),this._applyPMREM(c),this._cleanup(c),c}async fromSceneAsync(e,t=0,i=.1,s=100,r={}){return an('PMREMGenerator: ".fromSceneAsync()" is deprecated. Use "await renderer.init()" instead.'),await this._renderer.init(),this.fromScene(e,t,i,s,r)}fromEquirectangular(e,t=null){if(this._hasInitialized===!1)throw new Error('THREE.PMREMGenerator: .fromEquirectangular() called before the backend is initialized. Use "await renderer.init();" before using this method.');return this._fromTexture(e,t)}async fromEquirectangularAsync(e,t=null){return an('PMREMGenerator: ".fromEquirectangularAsync()" is deprecated. Use "await renderer.init()" instead.'),await this._renderer.init(),this._fromTexture(e,t)}fromCubemap(e,t=null){if(this._hasInitialized===!1)throw new Error('THREE.PMREMGenerator: .fromCubemap() called before the backend is initialized. Use "await renderer.init();" before using this method.');return this._fromTexture(e,t)}async fromCubemapAsync(e,t=null){return an('PMREMGenerator: ".fromCubemapAsync()" is deprecated. Use "await renderer.init()" instead.'),await this._renderer.init(),this._fromTexture(e,t)}async compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Sb(),await this._compileMaterial(this._cubemapMaterial))}async compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Mb(),await this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSizeFromTexture(e){e.mapping===Li||e.mapping===es?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4)}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodMeshes.length;e++)this._lodMeshes[e].geometry.dispose()}_cleanup(e){this._renderer.setRenderTarget(km,zm,Gm),e.scissorTest=!1,this._setViewport(e,0,0,e.width,e.height)}_fromTexture(e,t){this._setSizeFromTexture(e),km=this._renderer.getRenderTarget(),zm=this._renderer.getActiveCubeFace(),Gm=this._renderer.getActiveMipmapLevel();let i=t||this._allocateTarget(!1);return this._init(i),this._textureToCubeUV(e,i),this._applyPMREM(i),this._cleanup(i),i}_allocateTarget(e){let t=3*Math.max(this._cubeSize,112),i=4*this._cubeSize;return Tb(t,i,e)}_init(e){if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e.width||this._pingPongRenderTarget.height!==e.height){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Tb(e.width,e.height);let{_lodMax:t}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=II(t)),this._blurMaterial=DI(t,e.width,e.height),this._ggxMaterial=LI(t,e.width,e.height)}}async _compileMaterial(e){let t=new ln(new ri,e);await this._renderer.compile(t,Sc)}_sceneToCubeUV(e,t,i,s,r){let o=NI;o.near=t,o.far=i;let a=[1,1,1,1,-1,1],l=[1,-1,1,-1,1,-1],c=this._renderer,u=c.autoClear;c.getClearColor(bb),c.autoClear=!1,this._backgroundBox===null&&(this._backgroundBox=new ln(new Mr,new to({name:"PMREM.Background",side:Qt,depthWrite:!1,depthTest:!1})));let d=this._backgroundBox,h=d.material,f=!1,m=e.background;m?m.isColor&&(h.color.copy(m),e.background=null,f=!0):(h.color.copy(bb),f=!0),c.setRenderTarget(s),c.clear(),f&&c.render(d,o);for(let y=0;y<6;y++){let x=y%3;x===0?(o.up.set(0,a[y],0),o.position.set(r.x,r.y,r.z),o.lookAt(r.x+l[y],r.y,r.z)):x===1?(o.up.set(0,0,a[y]),o.position.set(r.x,r.y,r.z),o.lookAt(r.x,r.y+l[y],r.z)):(o.up.set(0,a[y],0),o.position.set(r.x,r.y,r.z),o.lookAt(r.x,r.y,r.z+l[y]));let g=this._cubeSize;this._setViewport(s,x*g,y>2?g:0,g,g),c.render(e,o)}c.autoClear=u,e.background=m}_textureToCubeUV(e,t){let i=this._renderer,s=e.mapping===Li||e.mapping===es;s?this._cubemapMaterial===null&&(this._cubemapMaterial=Sb(e)):this._equirectMaterial===null&&(this._equirectMaterial=Mb(e));let r=s?this._cubemapMaterial:this._equirectMaterial;r.fragmentNode.value=e;let o=this._lodMeshes[0];o.material=r;let a=this._cubeSize;this._setViewport(t,0,0,3*a,2*a),i.setRenderTarget(t),i.render(o,Sc)}_applyPMREM(e){let t=this._renderer,i=t.autoClear;t.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(e,r-1,r);t.autoClear=i}_applyGGXFilter(e,t,i){let s=this._renderer,r=this._pingPongRenderTarget,o=this._ggxMaterial,a=this._lodMeshes[i];a.material=o;let l=gd.get(o),c=i/(this._lodMeshes.length-1),u=t/(this._lodMeshes.length-1),d=Math.sqrt(c*c-u*u),h=0+c*1.25,f=d*h,{_lodMax:m}=this,y=this._sizeLods[i],x=3*y*(i>m-Ur?i-m+Ur:0),g=4*(this._cubeSize-y);e.texture.frame=(e.texture.frame||0)+1,l.envMap.value=e.texture,l.roughness.value=f,l.mipInt.value=m-t,this._setViewport(r,x,g,3*y,2*y),s.setRenderTarget(r),s.render(a,Sc),r.texture.frame=(r.texture.frame||0)+1,l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=m-i,this._setViewport(e,x,g,3*y,2*y),s.setRenderTarget(e),s.render(a,Sc)}_blur(e,t,i,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,i,s,"latitudinal",r),this._halfBlur(o,e,i,i,s,"longitudinal",r)}_halfBlur(e,t,i,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&Te("blur direction must be either latitudinal or longitudinal!");let u=3,d=this._lodMeshes[s];d.material=c;let h=gd.get(c),f=this._sizeLods[i]-1,m=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*_o-1),y=r/m,x=isFinite(r)?1+Math.floor(u*y):_o;x>_o&&xe(`sigmaRadians, ${r}, is too large and will clip, as it requested ${x} samples when the maximum is set to ${_o}`);let g=[],w=0;for(let R=0;R<_o;++R){let _=R/y,C=Math.exp(-_*_/2);g.push(C),R===0?w+=C:R<x&&(w+=2*C)}for(let R=0;R<g.length;R++)g[R]=g[R]/w;e.texture.frame=(e.texture.frame||0)+1,h.envMap.value=e.texture,h.samples.value=x,h.weights.array=g,h.latitudinal.value=o==="latitudinal"?1:0,a&&(h.poleAxis.value=a);let{_lodMax:E}=this;h.dTheta.value=m,h.mipInt.value=E-i;let b=this._sizeLods[s],A=3*b*(s>E-Ur?s-E+Ur:0),S=4*(this._cubeSize-b);this._setViewport(t,A,S,3*b,2*b),l.setRenderTarget(t),l.render(d,Sc)}_setViewport(e,t,i,s,r){this._renderer.isWebGLRenderer?(e.viewport.set(t,e.height-r-i,s,r),e.scissor.set(t,e.height-r-i,s,r)):(e.viewport.set(t,i,s,r),e.scissor.set(t,i,s,r))}};wb=new WeakMap;ox=class extends Yt{static get type(){return"PMREMNode"}constructor(e,t=null,i=null){super("vec3"),this._value=e,this._pmrem=null,this.uvNode=t,this.levelNode=i,this._generator=null;let s=new wn;s.isRenderTargetTexture=!0,this._texture=Xt(s),this._width=$e(0),this._height=$e(0),this._maxMip=$e(0),this.updateBeforeType=xt.RENDER}set value(e){this._value=e,this._pmrem=null}get value(){return this._value}updateFromTexture(e){let t=UI(e.image.height);this._texture.value=e,this._width.value=t.texelWidth,this._height.value=t.texelHeight,this._maxMip.value=t.maxMip}updateBefore(e){let t=this._pmrem,i=t?t.pmremVersion:-1,s=this._value;i!==s.pmremVersion&&(s.isPMREMTexture===!0||s.mapping===Rr?t=s:t=BI(s,e.renderer,this._generator),t!==null&&(this._pmrem=t,this.updateFromTexture(t)))}setup(e){this._generator===null&&(this._generator=new rx(e.renderer)),this.updateBefore(e);let t=this.uvNode;t===null&&e.context.getUV&&(t=e.context.getUV(this,e)),t=this._pmrem.isRenderTargetTexture?ud.mul(V(t.x,t.y.negate(),t.z)):ud.mul(t);let i=this.levelNode;return i===null&&e.context.getTextureLevel&&(i=e.context.getTextureLevel(this)),UM(this._texture,t,i,this._width,this._height,this._maxMip)}dispose(){super.dispose(),this._generator!==null&&this._generator.dispose()}};zI=ht(ox).setParameterLength(1,3),GI=U(()=>{let n=V(wi.z,0,wi.x.negate()).normalize(),e=wi.cross(n);return _e(n.dot(Rn),e.dot(Rn)).mul(.495).add(.5)}).once(["NORMAL","VERTEX"])().toVar("matcapUV"),ax=class extends Yt{static get type(){return"RotateNode"}constructor(e,t){super(),this.positionNode=e,this.rotationNode=t}generateNodeType(e){return this.positionNode.getNodeType(e)}setup(e){let{rotationNode:t,positionNode:i}=this;if(this.getNodeType(e)==="vec2"){let r=t.cos(),o=t.sin();return kd(r,o,o.negate(),r).mul(i)}else{let r=t,o=Br(Oe(1,0,0,0),Oe(0,ns(r.x),Qn(r.x).negate(),0),Oe(0,Qn(r.x),ns(r.x),0),Oe(0,0,0,1)),a=Br(Oe(ns(r.y),0,Qn(r.y),0),Oe(0,1,0,0),Oe(Qn(r.y).negate(),0,ns(r.y),0),Oe(0,0,0,1)),l=Br(Oe(ns(r.z),Qn(r.z).negate(),0,0),Oe(Qn(r.z),ns(r.z),0,0),Oe(0,0,1,0),Oe(0,0,0,1));return o.mul(a).mul(l).mul(Oe(i,1)).xyz}}},K0=ht(ax).setParameterLength(2),P4=sr("vec3"),F4=sr("vec3"),I4=sr("vec3"),lx=class{constructor(){this.weakMaps={}}_getWeakMap(e){let t=e.length,i=this.weakMaps[t];return i===void 0&&(i=new WeakMap,this.weakMaps[t]=i),i}get(e){let t=this._getWeakMap(e);for(let i=0;i<e.length-1;i++)if(t=t.get(e[i]),t===void 0)return;return t.get(e[e.length-1])}set(e,t){let i=this._getWeakMap(e);for(let s=0;s<e.length-1;s++){let r=e[s];i.has(r)===!1&&i.set(r,new WeakMap),i=i.get(r)}return i.set(e[e.length-1],t),this}delete(e){let t=this._getWeakMap(e);for(let i=0;i<e.length-1;i++)if(t=t.get(e[i]),t===void 0)return!1;return t.delete(e[e.length-1])}},xd=class extends Ic{static get type(){return"OverrideContextNode"}constructor(e,t=null){super(t,{overrideNodes:e}),this.isOverrideContextNode=!0}getFlowContextData(){let e=[];this.traverse(s=>{s.isOverrideContextNode===!0&&e.push(s.value.overrideNodes)});let t=new Map(e.flatMap(s=>Array.from(s.entries()))),i=super.getFlowContextData();return i.overrideNodes=t,i}};J("overrideNode",(n,e,t)=>VM(e,t,n));J("overrideNodes",(n,e)=>kM(e,n));cx=class extends vt{static get type(){return"ParameterNode"}constructor(e,t=null){super(e,t),this.isParameterNode=!0}getMemberType(e,t){let i=this.getNodeType(e),s=e.getStructTypeNode(i),r;return s!==null?r=s.getMemberType(e,t):(Te(`TSL: Member "${t}" not found in struct "${i}".`,new nn),r="float"),r}getHash(){return String(this.id)}generate(){return this.name}},HI=(n,e)=>new cx(n,e),ux=class extends Le{static get type(){return"StackNode"}constructor(e=null){super(),this.nodes=[],this.outputNode=null,this.parent=e,this._currentCond=null,this._expressionNode=null,this._currentNode=null,this._nodeDataLibrary=new Map,this.isStackNode=!0}getElementType(e){return this.outputNode?this.outputNode.getElementType(e):"void"}generateNodeType(e){return this.outputNode?this.outputNode.getNodeType(e):"void"}getMemberType(e,t){return this.outputNode?this.outputNode.getMemberType(e,t):"void"}addToStack(e,t=-1){if(e.isNode!==!0)return Te("TSL: Invalid node added to stack.",new nn),this;if(t===-1)if(this._currentNode){let i=this._nodeDataLibrary.get(this._currentNode);i===void 0&&(i={delta:0},this._nodeDataLibrary.set(this._currentNode,i)),i.delta++,t=this.nodes.indexOf(this._currentNode)+i.delta}else t=this.nodes.length;return this.nodes.splice(t,0,e),this}addToStackBefore(e){let t=this._currentNode?this.nodes.indexOf(this._currentNode):0;return this.addToStack(e,t)}If(e,t){let i=new Ia(t);return this._currentCond=kn(e,i),this.addToStack(this._currentCond)}ElseIf(e,t){let i=new Ia(t),s=kn(e,i);return this._currentCond.elseNode=s,this._currentCond=s,this}Else(e){return this._currentCond.elseNode=new Ia(e),this}Switch(e){return this._expressionNode=Ie(e),this}Case(...e){let t=[];if(e.length>=2)for(let a=0;a<e.length-1;a++)t.push(this._expressionNode.equal(Ie(e[a])));else Te("TSL: Invalid parameter length. Case() requires at least two parameters.",new nn);let i=e[e.length-1],s=new Ia(i),r=t[0];for(let a=1;a<t.length;a++)r=r.or(t[a]);let o=kn(r,s);return this._currentCond===null?(this._currentCond=o,this.addToStack(this._currentCond)):(this._currentCond.elseNode=o,this._currentCond=o,this)}Default(e){return this.Else(e),this}setup(e){let t=e.getNodeProperties(this),i=0;for(let s of this.getChildren())s.isVarNode&&s.isIntent(e)&&s.isAssign(e)!==!0||(t["node"+i++]=s);return t.outputNode||null}build(e,...t){let i=Bb(),s=e.buildStage;ag(this),e.setActiveStack(this);for(let o=0;o<this.nodes.length;o++){let a=this.nodes[o],l=this._currentNode;if(this._currentNode=a,!(a.isVarNode&&a.isIntent(e)&&a.isAssign(e)!==!0)){if(s==="setup")a.build(e);else if(s==="analyze")a.build(e,this);else if(s==="generate"){let c=e.getDataFromNode(a,"any").stages,u=c&&c[e.shaderStage];if(a.isVarNode&&u&&u.length===1&&u[0]&&u[0].isStackNode)continue;a.build(e,"void")}this._currentNode=l}}let r;if(this.outputNode){let o=this.outputNode.build(e,...t);(e.buildStage!=="generate"||this.outputNode.getNodeType(e)!=="void")&&(r=o)}else r=super.build(e,...t);return ag(i),e.removeActiveStack(this),r}},WI=ht(ux).setParameterLength(0,1);hx=class extends Le{static get type(){return"StructTypeNode"}constructor(e,t=null){super("struct"),this.membersLayout=$I(e),this.name=t,this.isStructTypeNode=!0}getLength(){let e=1,t=0;for(let i of this.membersLayout){let s=i.type,r=v3(s),o=b3(s);e=Math.max(e,o);let l=t%e%o;l!==0&&(t+=o-l),t+=r}return Math.ceil(t/e)*e}getMemberType(e,t){let i=this.membersLayout.find(s=>s.name===t);return i?i.type:"void"}generateNodeType(e){return e.getStructTypeFromNode(this,this.membersLayout,this.name).name}setup(e){e.getStructTypeFromNode(this,this.membersLayout,this.name),e.addInclude(this)}generate(e){return this.getNodeType(e)}},dx=class extends Le{static get type(){return"StructNode"}constructor(e,t){super("vec3"),this.structTypeNode=e,this.values=t,this.isStructNode=!0}generateNodeType(e){return this.structTypeNode.getNodeType(e)}getMemberType(e,t){return this.structTypeNode.getMemberType(e,t)}_getChildren(){let e=super._getChildren(),t=e.find(i=>i.childNode===this.structTypeNode);return e.splice(e.indexOf(t),1),e.push(t),e}generate(e){let t=e.getVarFromNode(this),i=t.type,s=e.getPropertyName(t);return e.addLineFlowCode(`${s} = ${e.generateStruct(i,this.structTypeNode.membersLayout,this.values)}`,this),t.name}},qI=(n,e=null)=>{let t=new hx(n,e);return o0((...s)=>{let r=null;if(s.length>0)if(s[0].isNode){r={};let o=Object.keys(n);for(let a=0;a<s.length;a++)r[o[a]]=s[a]}else r=s[0];return new dx(t,r)},t)},yd=class extends Le{static get type(){return"OutputStructNode"}constructor(...e){super(),this.members=e,this.isOutputStructNode=!0}generateNodeType(){return"OutputType"}generate(e){let t=e.getDataFromNode(this);if(t.membersLayout===void 0){let o=this.members,a=[];for(let l=0;l<o.length;l++){let c="m"+l,u=o[l].getNodeType(e);a.push({name:c,type:u,index:l})}t.membersLayout=a,t.structType=e.getOutputStructTypeFromNode(this,t.membersLayout)}let i=e.getOutputStructName(),s=this.members,r=i!==""?i+".":"";for(let o=0;o<s.length;o++){let a=s[o].build(e,t.membersLayout[o].type);e.addLineFlowCode(`${r}m${o} = ${a}`,this)}return i}},XI=ht(yd),_d=class{constructor(e=Xs){this.blending=e,this.blendSrc=Jo,this.blendDst=Qo,this.blendEquation=ps,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.premultiplyAlpha=!1}copy(e){return this.blending=e.blending,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.premultiplyAlpha=e.premultiplyAlpha,this}clone(){return new this.constructor().copy(this)}},YI=new _d(ai),jI=new _d(dp);fx=class extends yd{static get type(){return"MRTNode"}constructor(e){super(),this.outputNodes=e,this.blendModes={output:jI},this.isMRTNode=!0}setBlendMode(e,t){return this.blendModes[e]=t,this}getBlendMode(e){return this.blendModes[e]||YI}has(e){return this.outputNodes[e]!==void 0}get(e){return this.outputNodes[e]}merge(e){let t={...this.outputNodes,...e.outputNodes},i={...this.blendModes,...e.blendModes},s=GM(t);return s.blendings=i,s}setup(e){let t=this.outputNodes,i=e.renderer.getRenderTarget(),s=[],r=i.textures;for(let o in t){let a=zM(r,o);if(a===-1)continue;let l=e.getOutputType(a);s[a]=t[o].convert(l)}return this.members=s,super.setup(e)}},GM=ht(fx),Ro=class extends Yt{static get type(){return"BitcastNode"}constructor(e,t,i=null){super(),this.valueNode=e,this.conversionType=t,this.inputType=i,this.isBitcastNode=!0}generateNodeType(e){if(this.inputType!==null){let t=this.valueNode.getNodeType(e),i=e.getTypeLength(t);return e.getTypeFromLength(i,this.conversionType)}return this.conversionType}generate(e){let t=this.getNodeType(e),i="";if(this.inputType!==null){let s=this.valueNode.getNodeType(e);i=e.getTypeLength(s)===1?this.inputType:e.changeComponentType(s,this.inputType)}else i=this.valueNode.getNodeType(e);return`${e.getBitcastMethod(t,i)}( ${this.valueNode.build(e,i)} )`}},HM=ce(Ro).setParameterLength(2),ZI=n=>new Ro(n,"int","float"),WM=n=>new Ro(n,"uint","float"),KI=n=>new Ro(n,"float","int"),JI=n=>new Ro(n,"float","uint"),Hh={},cs=class n extends H{static get type(){return"BitcountNode"}constructor(e,t){super(e,t),this.isBitcountNode=!0}_resolveElementType(e,t,i){i==="int"?t.assign(HM(e,"uint")):t.assign(e)}_returnDataNode(e){switch(e){case"uint":return oe;case"int":return F;case"uvec2":return a0;case"uvec3":return No;case"uvec4":return h0;case"ivec2":return qt;case"ivec3":return l0;case"ivec4":return u0}}_createTrailingZerosBaseLayout(e,t){let i=this._returnDataNode(t);return U(([r])=>{let o=oe(0);this._resolveElementType(r,o,t);let a=N(o.bitAnd(y0(o))),c=WM(a).shiftRight(23).sub(127);return i(c)}).setLayout({name:e,type:t,inputs:[{name:"value",type:t}]})}_createLeadingZerosBaseLayout(e,t){let i=this._returnDataNode(t);return U(([r])=>{Ve(r.equal(oe(0)),()=>oe(32));let o=oe(0),a=oe(0);return this._resolveElementType(r,o,t),Ve(o.shiftRight(16).equal(0),()=>{a.addAssign(16),o.shiftLeftAssign(16)}),Ve(o.shiftRight(24).equal(0),()=>{a.addAssign(8),o.shiftLeftAssign(8)}),Ve(o.shiftRight(28).equal(0),()=>{a.addAssign(4),o.shiftLeftAssign(4)}),Ve(o.shiftRight(30).equal(0),()=>{a.addAssign(2),o.shiftLeftAssign(2)}),Ve(o.shiftRight(31).equal(0),()=>{a.addAssign(1)}),i(a)}).setLayout({name:e,type:t,inputs:[{name:"value",type:t}]})}_createOneBitsBaseLayout(e,t){let i=this._returnDataNode(t);return U(([r])=>{let o=oe(0);this._resolveElementType(r,o,t),o.assign(o.sub(o.shiftRight(oe(1)).bitAnd(oe(1431655765)))),o.assign(o.bitAnd(oe(858993459)).add(o.shiftRight(oe(2)).bitAnd(oe(858993459))));let a=o.add(o.shiftRight(oe(4))).bitAnd(oe(252645135)).mul(oe(16843009)).shiftRight(oe(24));return i(a)}).setLayout({name:e,type:t,inputs:[{name:"value",type:t}]})}_createMainLayout(e,t,i,s){let r=this._returnDataNode(t);return U(([a])=>{if(i===1)return r(s(a));{let l=r(0),c=["x","y","z","w"];for(let u=0;u<i;u++){let d=c[u];l[d].assign(s(a[d]))}return l}}).setLayout({name:e,type:t,inputs:[{name:"value",type:t}]})}setup(e){let{method:t,aNode:i}=this,{renderer:s}=e;if(s.backend.isWebGPUBackend)return super.setup(e);let r=this.getInputType(e),o=e.getElementType(r),a=e.getTypeLength(r),l=`${t}_base_${o}`,c=`${t}_${r}`,u=Hh[l];if(u===void 0){switch(t){case n.COUNT_LEADING_ZEROS:{u=this._createLeadingZerosBaseLayout(l,o);break}case n.COUNT_TRAILING_ZEROS:{u=this._createTrailingZerosBaseLayout(l,o);break}case n.COUNT_ONE_BITS:{u=this._createOneBitsBaseLayout(l,o);break}}Hh[l]=u}let d=Hh[c];return d===void 0&&(d=this._createMainLayout(c,r,a,u),Hh[c]=d),U(()=>d(i))()}};cs.COUNT_TRAILING_ZEROS="countTrailingZeros";cs.COUNT_LEADING_ZEROS="countLeadingZeros";cs.COUNT_ONE_BITS="countOneBits";QI=ce(cs,cs.COUNT_TRAILING_ZEROS).setParameterLength(1),eD=ce(cs,cs.COUNT_LEADING_ZEROS).setParameterLength(1),tD=ce(cs,cs.COUNT_ONE_BITS).setParameterLength(1),nD=U(([n])=>{let e=n.toUint().mul(747796405).add(2891336453),t=e.shiftRight(e.shiftRight(28).add(4)).bitXor(e).mul(277803737);return t.shiftRight(22).bitXor(t).toFloat().mul(1/2**32)}),px=(n,e)=>Gi(et(4,n.mul(_t(1,n))),e),iD=(n,e)=>n.lessThan(.5)?px(n.mul(2),e).div(2):_t(1,px(et(_t(1,n),2),e).div(2)),sD=(n,e,t)=>Gi(Fs(Gi(n,e),hn(Gi(n,e),Gi(_t(1,n),t))),1/e),rD=(n,e)=>Qn(od.mul(e.mul(n).sub(1))).div(od.mul(e.mul(n).sub(1))),Oc=class extends Yt{static get type(){return"PackFloatNode"}constructor(e,t){super(),this.vectorNode=t,this.encoding=e,this.isPackFloatNode=!0}generateNodeType(){return"uint"}generate(e){let t=this.vectorNode.getNodeType(e);return`${e.getFloatPackingMethod(this.encoding)}(${this.vectorNode.build(e,t)})`}},oD=ce(Oc,"snorm").setParameterLength(1),aD=ce(Oc,"unorm").setParameterLength(1),lD=ce(Oc,"float16").setParameterLength(1),Vc=class extends Yt{static get type(){return"UnpackFloatNode"}constructor(e,t){super(),this.uintNode=t,this.encoding=e,this.isUnpackFloatNode=!0}generateNodeType(){return"vec2"}generate(e){let t=this.uintNode.getNodeType(e);return`${e.getFloatUnpackingMethod(this.encoding)}(${this.uintNode.build(e,t)})`}},cD=ce(Vc,"snorm").setParameterLength(1),uD=ce(Vc,"unorm").setParameterLength(1),hD=ce(Vc,"float16").setParameterLength(1),Qs=U(([n])=>n.fract().sub(.5).abs()).setLayout({name:"tri",type:"float",inputs:[{name:"x",type:"float"}]}),dD=U(([n])=>V(Qs(n.z.add(Qs(n.y.mul(1)))),Qs(n.z.add(Qs(n.x.mul(1)))),Qs(n.y.add(Qs(n.x.mul(1)))))).setLayout({name:"tri3",type:"vec3",inputs:[{name:"p",type:"vec3"}]}),fD=U(([n,e,t])=>{let i=V(n).toVar(),s=N(1.4).toVar(),r=N(0).toVar(),o=V(i).toVar();return Ct({start:N(0),end:N(3),type:"float",condition:"<="},()=>{let a=V(dD(o.mul(2))).toVar();i.addAssign(a.add(t.mul(N(.1).mul(e)))),o.mulAssign(1.8),s.mulAssign(1.5),i.mulAssign(1.2);let l=N(Qs(i.z.add(Qs(i.x.add(Qs(i.y)))))).toVar();r.addAssign(l.div(s)),o.addAssign(.14)}),r}).setLayout({name:"triNoise3D",type:"float",inputs:[{name:"position",type:"vec3"},{name:"speed",type:"float"},{name:"time",type:"float"}]}),mx=class extends Le{static get type(){return"FunctionOverloadingNode"}constructor(e=[],...t){super(),this.functionNodes=e,this.parametersNodes=t,this._candidateFn=null,this.global=!0}generateNodeType(e){return this.getCandidateFn(e).shaderNode.layout.type}getCandidateFn(e){let t=this.parametersNodes,i=this._candidateFn;if(i===null){let s=null,r=-1;for(let o of this.functionNodes){let l=o.shaderNode.layout;if(l===null)throw new Error("THREE.FunctionOverloadingNode: FunctionNode must be a layout.");let c=l.inputs;if(t.length===c.length){let u=0;for(let d=0;d<t.length;d++){let h=t[d],f=c[d];h.getNodeType(e)===f.type&&u++}u>r&&(s=o,r=u)}}this._candidateFn=i=s}return i}setup(e){return this.getCandidateFn(e)(...this.parametersNodes)}},pD=ht(mx),Fn=n=>(...e)=>pD(n,...e),Ya=$e(0).setGroup(it).onRenderUpdate(n=>n.time),mD=$e(0).setGroup(it).onRenderUpdate(n=>n.deltaTime),$M=$e(0,"uint").setGroup(it).onRenderUpdate(n=>n.frameId),gD=(n=Ya)=>n.add(.75).mul(Math.PI*2).sin().mul(.5).add(.5),xD=(n=Ya)=>n.fract().round(),yD=(n=Ya)=>n.add(.5).fract().mul(2).sub(1).abs(),_D=(n=Ya)=>n.fract();bD=U(([n,e,t=_e(.5)])=>K0(n.sub(t),e).add(t)),TD=U(([n,e,t=_e(.5)])=>{let i=n.sub(t),s=i.dot(i),o=s.mul(s).mul(e);return n.add(i.mul(o))}),SD=U(({position:n=null,horizontal:e=!0,vertical:t=!1})=>{let i;n!==null?(i=er.toVar(),i[3][0]=n.x,i[3][1]=n.y,i[3][2]=n.z):i=er;let s=Lo.mul(i);return Oa(e)&&(s[0][0]=er[0].length(),s[0][1]=0,s[0][2]=0),Oa(t)&&(s[1][0]=0,s[1][1]=er[1].length(),s[1][2]=0),s[2][0]=0,s[2][1]=0,s[2][2]=1,ss.mul(s).mul(tn)}),MD=U(([n=null])=>{let e=md();return md(Y0(n)).sub(e).lessThan(0).select(Io,n)}),wD=U(([n,e=Mt(),t=N(0)])=>{let i=n.x,s=n.y,r=t.mod(i.mul(s)).floor(),o=r.mod(i),a=s.sub(r.add(1).div(i).ceil()),l=n.reciprocal(),c=_e(o,a);return e.add(c).mul(l)}),qM=U(([n,e=null,t=null,i=N(1),s=tn,r=Gn])=>{let o=r.abs().normalize();o=o.div(o.dot(V(1)));let a=s.yz.mul(i),l=s.zx.mul(i),c=s.xy.mul(i),u=n.value,d=e!==null?e.value:u,h=t!==null?t.value:u,f=Xt(u,a).mul(o.x),m=Xt(d,l).mul(o.y),y=Xt(h,c).mul(o.z);return hn(f,m,y)}),AD=(...n)=>qM(...n),Ea=new Ni,po=new D,Ra=new D,Wm=new D,Mc=new Qe,Wh=new D(0,0,-1),Es=new He,wc=new D,$h=new D,Ac=new He,qh=new Je,vd=new Ii,ED=Io.flipX();vd.depthTexture=new Xn(1,1);Xh=!1,gx=class n extends as{static get type(){return"ReflectorNode"}constructor(e={}){super(e.defaultTexture||vd.texture,ED),this._reflectorBaseNode=e.reflector||new xx(this,e),this._depthNode=null,this.setUpdateMatrix(!1)}get reflector(){return this._reflectorBaseNode}get target(){return this._reflectorBaseNode.target}getDepthNode(){if(this._depthNode===null){if(this._reflectorBaseNode.depth!==!0)throw new Error("THREE.ReflectorNode: Depth node can only be requested when the reflector is created with { depth: true }. ");this._depthNode=new n({defaultTexture:vd.depthTexture,reflector:this._reflectorBaseNode})}return this._depthNode}setup(e){return e.object.isQuadMesh||this._reflectorBaseNode.build(e),super.setup(e)}clone(){let e=new this.constructor(this.reflectorNode);return e.uvNode=this.uvNode,e.levelNode=this.levelNode,e.biasNode=this.biasNode,e.sampler=this.sampler,e.depthNode=this.depthNode,e.compareNode=this.compareNode,e.gradNode=this.gradNode,e.gatherNode=this.gatherNode,e.offsetNode=this.offsetNode,e._reflectorBaseNode=this._reflectorBaseNode,e}dispose(){super.dispose(),this._reflectorBaseNode.dispose()}},xx=class extends Le{static get type(){return"ReflectorBaseNode"}constructor(e,t={}){super();let{target:i=new si,resolutionScale:s=1,generateMipmaps:r=!1,bounces:o=!0,depth:a=!1,samples:l=0}=t;this.textureNode=e,this.target=i,this.resolutionScale=s,t.resolution!==void 0&&(an('ReflectorNode: The "resolution" parameter has been renamed to "resolutionScale".'),this.resolutionScale=t.resolution),this.generateMipmaps=r,this.bounces=o,this.depth=a,this.samples=l,this.updateBeforeType=o?xt.RENDER:xt.FRAME,this.virtualCameras=new WeakMap,this.renderTargets=new Map,this.forceUpdate=!1,this.hasOutput=!1}_updateResolution(e,t){let i=this.resolutionScale;t.getDrawingBufferSize(qh),e.setSize(Math.round(qh.width*i),Math.round(qh.height*i))}setup(e){return this._updateResolution(vd,e.renderer),super.setup(e)}dispose(){super.dispose();for(let e of this.renderTargets.values())e.dispose()}getVirtualCamera(e){let t=this.virtualCameras.get(e);return t===void 0&&(t=e.clone(),this.virtualCameras.set(e,t)),t}getRenderTarget(e){let t=this.renderTargets.get(e);return t===void 0&&(t=new Ii(0,0,{type:Wt,samples:this.samples}),this.generateMipmaps===!0&&(t.texture.minFilter=Np,t.texture.generateMipmaps=!0),this.depth===!0&&(t.depthTexture=new Xn),this.renderTargets.set(e,t)),t}updateBefore(e){if(this.bounces===!1&&Xh)return!1;Xh=!0;let{scene:t,camera:i,renderer:s,material:r}=e,{target:o}=this,a=this.getVirtualCamera(i),l=this.getRenderTarget(a);s.getDrawingBufferSize(qh),this._updateResolution(l,s),Ra.setFromMatrixPosition(o.matrixWorld),Wm.setFromMatrixPosition(i.matrixWorld),Mc.extractRotation(o.matrixWorld),po.set(0,0,1),po.applyMatrix4(Mc),wc.subVectors(Ra,Wm);let c=wc.dot(po)>0,u=!1;if(c===!0&&this.forceUpdate===!1){if(this.hasOutput===!1){Xh=!1;return}u=!0}wc.reflect(po).negate(),wc.add(Ra),Mc.extractRotation(i.matrixWorld),Wh.set(0,0,-1),Wh.applyMatrix4(Mc),Wh.add(Wm),$h.subVectors(Ra,Wh),$h.reflect(po).negate(),$h.add(Ra),a.coordinateSystem=i.coordinateSystem,a.position.copy(wc),a.up.set(0,1,0),a.up.applyMatrix4(Mc),a.up.reflect(po),a.lookAt($h),a.near=i.near,a.far=i.far,a.updateMatrixWorld(),a.projectionMatrix.copy(i.projectionMatrix),Ea.setFromNormalAndCoplanarPoint(po,Ra),Ea.applyMatrix4(a.matrixWorldInverse),Es.set(Ea.normal.x,Ea.normal.y,Ea.normal.z,Ea.constant);let d=a.projectionMatrix;Ac.x=(Math.sign(Es.x)+d.elements[8])/d.elements[0],Ac.y=(Math.sign(Es.y)+d.elements[9])/d.elements[5],Ac.z=-1,Ac.w=(1+d.elements[10])/d.elements[14],Es.multiplyScalar(1/Es.dot(Ac));let h=0;d.elements[2]=Es.x,d.elements[6]=Es.y,d.elements[10]=s.coordinateSystem===Fi?Es.z-h:Es.z+1-h,d.elements[14]=Es.w,this.textureNode.value=l.texture,this.depth===!0&&(this.textureNode.getDepthNode().value=l.depthTexture),r.visible=!1;let f=s.getRenderTarget(),m=s.getMRT(),y=s.autoClear;s.setMRT(null),s.setRenderTarget(l),s.autoClear=!0;let x=t.name;t.name=(t.name||"Scene")+" [ Reflector ]",u?(s.clear(),this.hasOutput=!1):(s.render(t,a),this.hasOutput=!0),t.name=x,s.setMRT(m),s.setRenderTarget(f),s.autoClear=y,r.visible=!0,Xh=!1,this.forceUpdate=!1}get resolution(){return an('ReflectorNode: The "resolution" property has been renamed to "resolutionScale".'),this.resolutionScale}set resolution(e){an('ReflectorNode: The "resolution" property has been renamed to "resolutionScale".'),this.resolutionScale=e}},RD=n=>new gx(n),$m=new oi(-1,1,1,-1,0,1),yx=class extends ri{constructor(e=!1){super();let t=e===!1?[0,-1,0,1,2,1]:[0,2,0,0,2,0];this.setAttribute("position",new $n([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new $n(t,2))}},CD=new yx,bd=class extends ln{constructor(e=null){super(CD,e),this.camera=$m,this.isQuadMesh=!0}async renderAsync(e){an('QuadMesh: "renderAsync()" has been deprecated. Use "render()" and "await renderer.init();" when creating the renderer.'),await e.init(),e.render(this,$m)}render(e){e.render(this,$m)}},ND=new Je,_x=class extends as{static get type(){return"RTTNode"}constructor(e,t=null,i=null,s={type:Wt}){let r=new Ii(t,i,s);super(r.texture,Mt()),this.isRTTNode=!0,this.node=e,this.width=t,this.height=i,this.renderTarget=r,this.textureNeedsUpdate=!0,this.autoUpdate=!0,this._resolutionScale=1,this._rttNode=null,this._quadMesh=new bd(new Us),this.updateBeforeType=xt.RENDER}get autoResize(){return this.width===null}setup(e){return this._rttNode=this.node.context(e.getSharedContext()),this._quadMesh.material.name="RTT",this._quadMesh.material.needsUpdate=!0,super.setup(e)}setSize(e,t){let i=Math.floor(e*this._resolutionScale),s=Math.floor(t*this._resolutionScale);this.renderTarget.setSize(i,s),this.textureNeedsUpdate=!0}setResolutionScale(e){return this._resolutionScale=e,this.autoResize===!1&&this.setSize(this.width,this.height),this}getResolutionScale(){return this._resolutionScale}updateBefore({renderer:e}){if(this.textureNeedsUpdate===!1&&this.autoUpdate===!1)return;this.textureNeedsUpdate=!1;let t=e.getRenderTarget();if(this.autoResize===!0){let s=e.getDrawingBufferSize(ND),r=Math.floor(s.width*this._resolutionScale),o=Math.floor(s.height*this._resolutionScale);(r!==this.renderTarget.width||o!==this.renderTarget.height)&&(this.renderTarget.setSize(r,o),this.textureNeedsUpdate=!0)}let i="RTT";this.node.name&&(i=this.node.name+" [ "+i+" ]"),this._quadMesh.material.fragmentNode=this._rttNode,this._quadMesh.name=i,e.setRenderTarget(this.renderTarget),this._quadMesh.render(e),e.setRenderTarget(t)}clone(){let e=new as(this.value,this.uvNode,this.levelNode);return e.sampler=this.sampler,e.referenceNode=this,e}},XM=(n,...e)=>new _x(Ie(n),...e),PD=(n,...e)=>n.isSampleNode||n.isTextureNode?n:n.isPassNode?n.getTextureNode():XM(n,...e),Fa=U(([n,e,t],i)=>{let s;i.renderer.coordinateSystem===Fi?(n=_e(n.x,n.y.oneMinus()).mul(2).sub(1),s=Oe(V(n,e),1)):s=Oe(V(n.x,n.y.oneMinus(),e).mul(2).sub(1),1);let r=Oe(t.mul(s));return r.xyz.div(r.w)}),FD=U(([n,e])=>{let t=e.mul(Oe(n,1)),i=t.xy.div(t.w).mul(.5).add(.5).toVar();return _e(i.x,i.y.oneMinus())}),ID=U(([n,e,t])=>{let i=wo(en(e)),s=qt(n.mul(i)).toVar(),r=en(e,s).toVar(),o=en(e,s.sub(qt(2,0))).toVar(),a=en(e,s.sub(qt(1,0))).toVar(),l=en(e,s.add(qt(1,0))).toVar(),c=en(e,s.add(qt(2,0))).toVar(),u=en(e,s.add(qt(0,2))).toVar(),d=en(e,s.add(qt(0,1))).toVar(),h=en(e,s.sub(qt(0,1))).toVar(),f=en(e,s.sub(qt(0,2))).toVar(),m=Ft(_t(N(2).mul(a).sub(o),r)).toVar(),y=Ft(_t(N(2).mul(l).sub(c),r)).toVar(),x=Ft(_t(N(2).mul(d).sub(u),r)).toVar(),g=Ft(_t(N(2).mul(h).sub(f),r)).toVar(),w=Fa(n,r,t).toVar(),E=m.lessThan(y).select(w.sub(Fa(n.sub(_e(N(1).div(i.x),0)),a,t)),w.negate().add(Fa(n.add(_e(N(1).div(i.x),0)),l,t))),b=x.lessThan(g).select(w.sub(Fa(n.add(_e(0,N(1).div(i.y))),d,t)),w.negate().add(Fa(n.sub(_e(0,N(1).div(i.y))),h,t)));return di(ir(E,b))}),J0=U(([n])=>os(N(52.9829189).mul(os(qi(n,_e(.06711056,.00583715)))))).setLayout({name:"interleavedGradientNoise",type:"float",inputs:[{name:"position",type:"vec2"}]}),is=U(([n,e,t])=>{let i=N(2.399963229728653),s=ei(N(n).add(.5).div(N(e))),r=N(n).mul(i).add(t);return _e(ns(r),Qn(r)).mul(s)}).setLayout({name:"vogelDiskSample",type:"vec2",inputs:[{name:"sampleIndex",type:"int"},{name:"samplesCount",type:"int"},{name:"phi",type:"float"}]}),vx=class extends Le{static get type(){return"SampleNode"}constructor(e,t=null){super(),this.callback=e,this.uvNode=t,this.isSampleNode=!0}setup(){return this.sample(Mt())}sample(e){return this.callback(e)}},DD=(n,e=null)=>new vx(n,Ie(e)),bx=class extends gs{constructor(e,t,i=Float32Array){let s=ArrayBuffer.isView(e)?e:new i(e*t);super(s,t),this.isStorageInstancedBufferAttribute=!0}},Tx=class extends mn{constructor(e,t,i=Float32Array){let s=ArrayBuffer.isView(e)?e:new i(e*t);super(s,t),this.isStorageBufferAttribute=!0}},LD=(n,e="float")=>{let t,i;e.isStructTypeNode===!0?(t=e.getLength(),i=td("float")):(t=Pb(e),i=td(e));let s=new Tx(n,t,i);return Or(s,e,n)},UD=(n,e="float")=>{let t,i;e.isStructTypeNode===!0?(t=e.getLength(),i=td("float")):(t=Pb(e),i=td(e));let s=new bx(n,t,i);return Or(s,e,s.count)},Sx=class extends Le{static get type(){return"PointUVNode"}constructor(){super("vec2"),this.isPointUVNode=!0}generate(){return"vec2( gl_PointCoord.x, 1.0 - gl_PointCoord.y )"}},BD=fe(Sx),qm=new Qe,OD=$e(0).setGroup(it).onRenderUpdate(({scene:n})=>n.backgroundBlurriness),VD=$e(1).setGroup(it).onRenderUpdate(({scene:n})=>n.backgroundIntensity),kD=$e(new Qe).setGroup(it).onRenderUpdate(({scene:n})=>{let e=n.background;return e!==null&&e.isTexture&&e.mapping!==Sl||n.backgroundNode&&n.backgroundNode.isNode?qm.makeRotationFromEuler(n.backgroundRotation).transpose():qm.identity(),qm}),Td=class extends as{static get type(){return"StorageTextureNode"}constructor(e,t,i=null){super(e,t),this.storeNode=i,this.mipLevel=0,this.isStorageTextureNode=!0,this.access=Cs.WRITE_ONLY}getInputType(){return"storageTexture"}getTransformedUV(e){return e}setup(e){super.setup(e);let t=e.getNodeProperties(this);return t.storeNode=this.storeNode,t}setAccess(e){return this.access=e,this}setMipLevel(e){return this.mipLevel=e,this}generate(e,t){return this.storeNode!==null?(this.generateStore(e),""):super.generate(e,t)}generateSnippet(e,t,i,s,r,o,a,l,c){let u=this.value;return e.generateStorageTextureLoad(u,t,i,s,o,c)}toReadWrite(){return this.setAccess(Cs.READ_WRITE)}toReadOnly(){return this.setAccess(Cs.READ_ONLY)}toWriteOnly(){return this.setAccess(Cs.WRITE_ONLY)}store(e,t){let i=this.clone();return i.referenceNode=this.getBase(),i.uvNode=e,i.storeNode=t,t!==null&&i.toStack(),i}generateStore(e){let t=e.getNodeProperties(this),{uvNode:i,storeNode:s,depthNode:r}=t,o=super.generate(e,"property"),a=i.build(e,this.value.is3DTexture===!0?"uvec3":"uvec2"),l=s.build(e,"vec4"),c=r?r.build(e,"int"):null,u=e.generateTextureStore(this.value,o,a,c,l);e.addLineFlowCode(u,this)}clone(){let e=super.clone();return e.storeNode=this.storeNode,e.mipLevel=this.mipLevel,e.access=this.access,e}},YM=ht(Td).setParameterLength(1,3),zD=(n,e,t)=>{let i;return n.isStorageTextureNode===!0?i=n.store(e,t):(i=YM(n,e,t),t!==null&&i.toStack()),i},Mx=class extends Td{static get type(){return"StorageTexture3DNode"}constructor(e,t,i=null){super(e,t,i),this.isStorageTexture3DNode=!0}getDefaultUV(){return V(.5,.5,.5)}setUpdateMatrix(){}generateUV(e,t){return t.build(e,this.sampler===!0?"vec3":"ivec3")}generateOffset(e,t){return t.build(e,"ivec3")}},GD=ht(Mx).setParameterLength(1,3),HD=U(({texture:n,uv:e})=>{let i=V().toVar();return Ve(e.x.lessThan(1e-4),()=>{i.assign(V(1,0,0))}).ElseIf(e.y.lessThan(1e-4),()=>{i.assign(V(0,1,0))}).ElseIf(e.z.lessThan(1e-4),()=>{i.assign(V(0,0,1))}).ElseIf(e.x.greaterThan(1-1e-4),()=>{i.assign(V(-1,0,0))}).ElseIf(e.y.greaterThan(1-1e-4),()=>{i.assign(V(0,-1,0))}).ElseIf(e.z.greaterThan(1-1e-4),()=>{i.assign(V(0,0,-1))}).Else(()=>{let r=n.sample(e.add(V(-.01,0,0))).r.sub(n.sample(e.add(V(.01,0,0))).r),o=n.sample(e.add(V(0,-.01,0))).r.sub(n.sample(e.add(V(0,.01,0))).r),a=n.sample(e.add(V(0,0,-.01))).r.sub(n.sample(e.add(V(0,0,.01))).r);i.assign(V(r,o,a))}),i.normalize()}),wx=class extends as{static get type(){return"Texture3DNode"}constructor(e,t=null,i=null){super(e,t,i),this.isTexture3DNode=!0}getInputType(){return"texture3D"}getDefaultUV(){return V(.5,.5,.5)}setUpdateMatrix(){}generateUV(e,t){return t.build(e,this.sampler===!0?"vec3":"ivec3")}generateOffset(e,t){return t.build(e,"ivec3")}normal(e){return HD({texture:this,uv:e})}},Q0=ht(wx).setParameterLength(1,3),WD=(...n)=>Q0(...n).setSampler(!1),$D=(n,e,t)=>Q0(n,e).level(t),Ax=class extends za{static get type(){return"UserDataNode"}constructor(e,t,i=null){super(e,t,i),this.userData=i}updateReference(e){return this.reference=this.userData!==null?this.userData:e.object.userData,this.reference}},qD=(n,e,t)=>new Ax(n,e,t),Ab=new WeakMap,Ex=class extends Yt{static get type(){return"VelocityNode"}constructor(){super("vec2"),this.projectionMatrix=null,this.updateType=xt.OBJECT,this.updateAfterType=xt.OBJECT,this.previousModelWorldMatrix=$e(new Qe),this.previousProjectionMatrix=$e(new Qe).setGroup(it),this.previousCameraViewMatrix=$e(new Qe)}setProjectionMatrix(e){this.projectionMatrix=e}update({frameId:e,camera:t,object:i}){let s=Eb(i);this.previousModelWorldMatrix.value.copy(s);let r=jM(t);r.frameId!==e&&(r.frameId=e,r.previousProjectionMatrix===void 0?(r.previousProjectionMatrix=new Qe,r.previousCameraViewMatrix=new Qe,r.currentProjectionMatrix=new Qe,r.currentCameraViewMatrix=new Qe,r.previousProjectionMatrix.copy(this.projectionMatrix||t.projectionMatrix),r.previousCameraViewMatrix.copy(t.matrixWorldInverse)):(r.previousProjectionMatrix.copy(r.currentProjectionMatrix),r.previousCameraViewMatrix.copy(r.currentCameraViewMatrix)),r.currentProjectionMatrix.copy(this.projectionMatrix||t.projectionMatrix),r.currentCameraViewMatrix.copy(t.matrixWorldInverse),this.previousProjectionMatrix.value.copy(r.previousProjectionMatrix),this.previousCameraViewMatrix.value.copy(r.previousCameraViewMatrix))}updateAfter({object:e}){Eb(e).copy(e.matrixWorld)}setup(){let e=this.projectionMatrix===null?ss:$e(this.projectionMatrix),t=this.previousCameraViewMatrix.mul(this.previousModelWorldMatrix),i=e.mul(Ao).mul(tn),s=this.previousProjectionMatrix.mul(t).mul(Eo),r=i.xy.div(i.w),o=s.xy.div(s.w);return _t(r,o)}};XD=fe(Ex),YD=U(([n,e])=>$i(1,n.oneMinus().div(e)).oneMinus()).setLayout({name:"blendBurn",type:"vec3",inputs:[{name:"base",type:"vec3"},{name:"blend",type:"vec3"}]}),jD=U(([n,e])=>$i(n.div(e.oneMinus()),1)).setLayout({name:"blendDodge",type:"vec3",inputs:[{name:"base",type:"vec3"},{name:"blend",type:"vec3"}]}),ZD=U(([n,e])=>n.oneMinus().mul(e.oneMinus()).oneMinus()).setLayout({name:"blendScreen",type:"vec3",inputs:[{name:"base",type:"vec3"},{name:"blend",type:"vec3"}]}),KD=U(([n,e])=>Ut(n.mul(2).mul(e),n.oneMinus().mul(2).mul(e.oneMinus()).oneMinus(),Mo(.5,n))).setLayout({name:"blendOverlay",type:"vec3",inputs:[{name:"base",type:"vec3"},{name:"blend",type:"vec3"}]}),JD=U(([n,e])=>{let t=e.a.add(n.a.mul(e.a.oneMinus()));return Oe(e.rgb.mul(e.a).add(n.rgb.mul(n.a).mul(e.a.oneMinus())).div(t),t)}).setLayout({name:"blendColor",type:"vec4",inputs:[{name:"base",type:"vec4"},{name:"blend",type:"vec4"}]}),QD=U(([n])=>ey(n.rgb)),eL=U(([n,e=N(1)])=>e.mix(ey(n.rgb),n.rgb).max(0)),tL=U(([n,e=N(0)])=>{let t=hn(n.r,n.g,n.b).div(3),i=n.r.max(n.g.max(n.b)),s=i.sub(t).mul(e).mul(-3);return Ut(n.rgb,i,s).max(0)}),nL=U(([n,e=N(1)])=>{let t=V(.57735,.57735,.57735),i=e.cos();return V(n.rgb.mul(i).add(t.cross(n.rgb).mul(e.sin()).add(t.mul(qi(t,n.rgb).mul(i.oneMinus()))))).max(0)}),ey=(n,e=V(st.getLuminanceCoefficients(new D)))=>qi(n,e),iL=U(([n,e=V(1),t=V(0),i=V(1),s=N(1),r=V(st.getLuminanceCoefficients(new D,_r))])=>{let o=n.rgb.dot(V(r)),a=xn(n.rgb.mul(e).add(t),0),l=a.pow(i);return Ve(a.r.greaterThan(0),()=>{a.r.assign(l.r)}),Ve(a.g.greaterThan(0),()=>{a.g.assign(l.g)}),Ve(a.b.greaterThan(0),()=>{a.b.assign(l.b)}),a.assign(o.add(a.sub(o).mul(s)).max(0)),Oe(a.rgb,n.a)}),sL=U(([n,e])=>n.mul(e).floor().div(e)),Yh=null,Rx=class extends Ga{static get type(){return"ViewportSharedTextureNode"}constructor(e=Io,t=null){Yh===null&&(Yh=new la),super(e,t,Yh)}getTextureForReference(){return Yh}updateReference(){return this}},rL=ht(Rx).setParameterLength(0,2),jh=new Je,Sd=class extends as{static get type(){return"PassTextureNode"}constructor(e,t){super(t),this.passNode=e,this.isPassTextureNode=!0,this.setUpdateMatrix(!1)}setup(e){let t=e.getNodeProperties(this);return t.passNode=this.passNode,super.setup(e)}clone(){return new this.constructor(this.passNode,this.value)}},Md=class extends Sd{static get type(){return"PassMultipleTextureNode"}constructor(e,t,i=!1){super(e,null),this.textureName=t,this.previousTexture=i,this.isPassMultipleTextureNode=!0}updateTexture(){this.value=this.previousTexture?this.passNode.getPreviousTexture(this.textureName):this.passNode.getTexture(this.textureName)}setup(e){return this.updateTexture(),super.setup(e)}clone(){let e=new this.constructor(this.passNode,this.textureName,this.previousTexture);return e.uvNode=this.uvNode,e.levelNode=this.levelNode,e.biasNode=this.biasNode,e.sampler=this.sampler,e.depthNode=this.depthNode,e.compareNode=this.compareNode,e.gradNode=this.gradNode,e.gatherNode=this.gatherNode,e.offsetNode=this.offsetNode,e}},Bs=class n extends Yt{static get type(){return"PassNode"}constructor(e,t,i,s={}){super("vec4"),this.scope=e,this.scene=t,this.camera=i,this.options=s,this._width=1,this._height=1;let r=new Ii(this._width,this._height,{type:Wt,...s});r.texture.name="output";let o=null;(this.scope===n.DEPTH||s.depthBuffer!==!1)&&(o=new Xn,o.isRenderTargetTexture=!0,o.name="depth",r.depthTexture=o),this.renderTarget=r,this.overrideMaterial=null,this.transparent=!0,this.opaque=!0,this.contextNode=null,this._contextNodeCache=null,this._textures={output:r.texture},o!==null&&(this._textures.depth=o),this._textureNodes={},this._linearDepthNodes={},this._viewZNodes={},this._previousTextures={},this._previousTextureNodes={},this._cameraNear=$e(0),this._cameraFar=$e(0),this._mrt=null,this._layers=null,this._resolutionScale=1,this._viewport=null,this._scissor=null,this.isPassNode=!0,this.updateBeforeType=xt.FRAME,this.global=!0}setResolutionScale(e){return this._resolutionScale=e,this}getResolutionScale(){return this._resolutionScale}setResolution(e){return xe("PassNode: .setResolution() is deprecated. Use .setResolutionScale() instead."),this.setResolutionScale(e)}getResolution(){return xe("PassNode: .getResolution() is deprecated. Use .getResolutionScale() instead."),this.getResolutionScale()}setLayers(e){return this._layers=e,this}getLayers(){return this._layers}setMRT(e){return this._mrt=e,this}getMRT(){return this._mrt}getTexture(e){let t=this._textures[e];if(t===void 0){if(e==="depth")throw new Error("THREE.PassNode: Depth texture is not available for this pass.");t=this.renderTarget.texture.clone(),t.name=e,this._textures[e]=t,this.renderTarget.textures.push(t)}return t}getPreviousTexture(e){let t=this._previousTextures[e];return t===void 0&&(t=this.getTexture(e).clone(),this._previousTextures[e]=t),t}toggleTexture(e){let t=this._previousTextures[e];if(t!==void 0){let i=this._textures[e],s=this.renderTarget.textures.indexOf(i);this.renderTarget.textures[s]=t,this._textures[e]=t,this._previousTextures[e]=i,this._textureNodes[e].updateTexture(),this._previousTextureNodes[e].updateTexture()}}getTextureNode(e="output"){let t=this._textureNodes[e];return t===void 0&&(t=new Md(this,e),t.updateTexture(),this._textureNodes[e]=t),t}getPreviousTextureNode(e="output"){let t=this._previousTextureNodes[e];return t===void 0&&(this._textureNodes[e]===void 0&&this.getTextureNode(e),t=new Md(this,e,!0),t.updateTexture(),this._previousTextureNodes[e]=t),t}getViewZNode(e="depth"){let t=this._viewZNodes[e];if(t===void 0){let i=this._cameraNear,s=this._cameraFar;this._viewZNodes[e]=t=Kd(this.getTextureNode(e),i,s)}return t}getLinearDepthNode(e="depth"){let t=this._linearDepthNodes[e];if(t===void 0){let i=this._cameraNear,s=this._cameraFar,r=this.getViewZNode(e);this._linearDepthNodes[e]=t=To(r,i,s)}return t}async compileAsync(e){let t=e.getRenderTarget(),i=e.getMRT();e.setRenderTarget(this.renderTarget),e.setMRT(this._mrt),await e.compileAsync(this.scene,this.camera),e.setRenderTarget(t),e.setMRT(i)}setup({renderer:e}){return this.renderTarget.samples=this.options.samples===void 0?e.samples:this.options.samples,this.renderTarget.texture.type=e.getOutputBufferType(),e.reversedDepthBuffer===!0&&this.renderTarget.depthTexture!==null&&(this.renderTarget.depthTexture.type=ui),this.scope===n.COLOR?this.getTextureNode():this.getLinearDepthNode()}updateBefore(e){let{renderer:t}=e,{scene:i}=this,s,r=t.getOutputRenderTarget();r&&r.isXRRenderTarget===!0?(s=t.xr.getCamera(),t.xr.updateCamera(s),jh.set(r.width,r.height)):(s=this.camera,t.getDrawingBufferSize(jh)),this.setSize(jh.width,jh.height);let o=t.getRenderTarget(),a=t.getMRT(),l=t.autoClear,c=t.transparent,u=t.opaque,d=s.layers.mask,h=t.contextNode,f=i.overrideMaterial;this._cameraNear.value=s.near,this._cameraFar.value=s.far,this._layers!==null&&(s.layers.mask=this._layers.mask);for(let y in this._previousTextures)this.toggleTexture(y);this.overrideMaterial!==null&&(i.overrideMaterial=this.overrideMaterial),t.setRenderTarget(this.renderTarget),t.setMRT(this._mrt),t.autoClear=!0,t.transparent=this.transparent,t.opaque=this.opaque,this.contextNode!==null&&((this._contextNodeCache===null||this._contextNodeCache.version!==this.version)&&(this._contextNodeCache={version:this.version,context:Gr({...t.contextNode.getFlowContextData(),...this.contextNode.getFlowContextData()})}),t.contextNode=this._contextNodeCache.context);let m=i.name;i.name=this.name?this.name:i.name,t.render(i,s),i.name=m,i.overrideMaterial=f,t.setRenderTarget(o),t.setMRT(a),t.autoClear=l,t.transparent=c,t.opaque=u,t.contextNode=h,s.layers.mask=d}setSize(e,t){this._width=e,this._height=t;let i=Math.floor(this._width*this._resolutionScale),s=Math.floor(this._height*this._resolutionScale);this.renderTarget.setSize(i,s),this._scissor!==null?(this.renderTarget.scissor.copy(this._scissor).multiplyScalar(this._resolutionScale).floor(),this.renderTarget.scissorTest=!0):this.renderTarget.scissorTest=!1,this._viewport!==null&&this.renderTarget.viewport.copy(this._viewport).multiplyScalar(this._resolutionScale).floor()}setScissor(e,t,i,s){e===null?this._scissor=null:(this._scissor===null&&(this._scissor=new He),e.isVector4?this._scissor.copy(e):this._scissor.set(e,t,i,s))}setViewport(e,t,i,s){e===null?this._viewport=null:(this._viewport===null&&(this._viewport=new He),e.isVector4?this._viewport.copy(e):this._viewport.set(e,t,i,s))}dispose(){this.renderTarget.dispose()}};Bs.COLOR="color";Bs.DEPTH="depth";oL=(n,e,t)=>new Bs(Bs.COLOR,n,e,t),aL=(n,e)=>new Sd(n,e),lL=(n,e,t)=>new Bs(Bs.DEPTH,n,e,t),Cx=class extends Bs{static get type(){return"ToonOutlinePassNode"}constructor(e,t,i,s,r){super(Bs.COLOR,e,t),this.colorNode=i,this.thicknessNode=s,this.alphaNode=r,this._materialCache=new WeakMap,this.name="Outline Pass"}updateBefore(e){let{renderer:t}=e,i=t.getRenderObjectFunction();t.setRenderObjectFunction((s,r,o,a,l,c,u,d)=>{if((l.isMeshToonMaterial||l.isMeshToonNodeMaterial)&&l.wireframe===!1){let h=this._getOutlineMaterial(l);t.renderObject(s,r,o,a,h,c,u,d)}t.renderObject(s,r,o,a,l,c,u,d)}),super.updateBefore(e),t.setRenderObjectFunction(i)}_createMaterial(){let e=new Us;e.isMeshToonOutlineMaterial=!0,e.name="Toon_Outline",e.side=Qt;let t=Gn.negate(),i=ss.mul(Ao),s=N(1),r=i.mul(Oe(tn,1)),o=i.mul(Oe(tn.add(t),1)),a=di(r.sub(o));return e.vertexNode=r.add(a.mul(this.thicknessNode).mul(r.w).mul(s)),e.colorNode=Oe(this.colorNode,this.alphaNode),e}_getOutlineMaterial(e){let t=this._materialCache.get(e);return t===void 0&&(t=this._createMaterial(),this._materialCache.set(e,t)),t}},cL=(n,e,t=new rt(0,0,0),i=.003,s=1)=>new Cx(n,e,Ie(t),Ie(i),Ie(s)),uL=U(([n,e])=>n.mul(e).clamp()).setLayout({name:"linearToneMapping",type:"vec3",inputs:[{name:"color",type:"vec3"},{name:"exposure",type:"float"}]}),hL=U(([n,e])=>(n=n.mul(e),n.div(n.add(1)).clamp())).setLayout({name:"reinhardToneMapping",type:"vec3",inputs:[{name:"color",type:"vec3"},{name:"exposure",type:"float"}]}),dL=U(([n,e])=>{n=n.mul(e),n=n.sub(.004).max(0);let t=n.mul(n.mul(6.2).add(.5)),i=n.mul(n.mul(6.2).add(1.7)).add(.06);return t.div(i).pow(2.2)}).setLayout({name:"cineonToneMapping",type:"vec3",inputs:[{name:"color",type:"vec3"},{name:"exposure",type:"float"}]}),fL=U(([n])=>{let e=n.mul(n.add(.0245786)).sub(90537e-9),t=n.mul(n.add(.432951).mul(.983729)).add(.238081);return e.div(t)}),pL=U(([n,e])=>{let t=Ei(.59719,.35458,.04823,.076,.90834,.01566,.0284,.13383,.83777),i=Ei(1.60475,-.53108,-.07367,-.10208,1.10813,-.00605,-.00327,-.07276,1.07602);return n=n.mul(e).div(.6),n=t.mul(n),n=fL(n),n=i.mul(n),n.clamp()}).setLayout({name:"acesFilmicToneMapping",type:"vec3",inputs:[{name:"color",type:"vec3"},{name:"exposure",type:"float"}]}),mL=Ei(V(1.6605,-.1246,-.0182),V(-.5876,1.1329,-.1006),V(-.0728,-.0083,1.1187)),gL=Ei(V(.6274,.0691,.0164),V(.3293,.9195,.088),V(.0433,.0113,.8956)),xL=U(([n])=>{let e=V(n).toVar(),t=V(e.mul(e)).toVar(),i=V(t.mul(t)).toVar();return N(15.5).mul(i.mul(t)).sub(et(40.14,i.mul(e))).add(et(31.96,i).sub(et(6.868,t.mul(e))).add(et(.4298,t).add(et(.1191,e).sub(.00232))))}),yL=U(([n,e])=>{let t=V(n).toVar(),i=Ei(V(.856627153315983,.137318972929847,.11189821299995),V(.0951212405381588,.761241990602591,.0767994186031903),V(.0482516061458583,.101439036467562,.811302368396859)),s=Ei(V(1.1271005818144368,-.1413297634984383,-.14132976349843826),V(-.11060664309660323,1.157823702216272,-.11060664309660294),V(-.016493938717834573,-.016493938717834257,1.2519364065950405)),r=N(-12.47393),o=N(4.026069);return t.mulAssign(e),t.assign(gL.mul(t)),t.assign(i.mul(t)),t.assign(xn(t,1e-10)),t.assign(tr(t)),t.assign(t.sub(r).div(o.sub(r))),t.assign(Is(t,0,1)),t.assign(xL(t)),t.assign(s.mul(t)),t.assign(Gi(xn(V(0),t),V(2.2))),t.assign(mL.mul(t)),t.assign(Is(t,0,1)),t}).setLayout({name:"agxToneMapping",type:"vec3",inputs:[{name:"color",type:"vec3"},{name:"exposure",type:"float"}]}),_L=U(([n,e])=>{let t=N(.76),i=N(.15);n=n.mul(e);let s=$i(n.r,$i(n.g,n.b)),r=kn(s.lessThan(.08),s.sub(et(6.25,s.mul(s))),.04);n.subAssign(r);let o=xn(n.r,xn(n.g,n.b));Ve(o.lessThan(t),()=>n);let a=_t(1,t),l=_t(1,a.mul(a).div(o.add(a.sub(t))));n.mulAssign(l.div(o));let c=_t(1,Fs(1,i.mul(o.sub(l)).add(1)));return Ut(n,V(l),c)}).setLayout({name:"neutralToneMapping",type:"vec3",inputs:[{name:"color",type:"vec3"},{name:"exposure",type:"float"}]}),Lt=class extends Le{static get type(){return"CodeNode"}constructor(e="",t=[],i=""){super("code"),this.isCodeNode=!0,this.global=!0,this.code=e,this.includes=t,this.language=i}setIncludes(e){return this.includes=e,this}getIncludes(){return this.includes}generate(e){let t=this.getIncludes(e);for(let s of t)s.build(e);let i=e.getCodeFromNode(this,this.getNodeType(e));return i.code=this.code,i.code}serialize(e){super.serialize(e),e.code=this.code,e.language=this.language}deserialize(e){super.deserialize(e),this.code=e.code,this.language=e.language}},nf=ht(Lt).setParameterLength(1,3),vL=(n,e)=>nf(n,e,"js"),bL=(n,e)=>nf(n,e,"wgsl"),TL=(n,e)=>nf(n,e,"glsl"),Nx=class extends Lt{static get type(){return"FunctionNode"}constructor(e="",t=[],i=""){super(e,t,i)}generateNodeType(e){return this.getNodeFunction(e).type}getMemberType(e,t){let i=this.getNodeType(e);return e.getStructTypeNode(i).getMemberType(e,t)}getInputs(e){return this.getNodeFunction(e).inputs}getNodeFunction(e){let t=e.getDataFromNode(this),i=t.nodeFunction;return i===void 0&&(i=e.parser.parseFunction(this.code),t.nodeFunction=i),i}generate(e,t){super.generate(e);let i=this.getNodeFunction(e),s=i.name,r=i.type,o=e.getCodeFromNode(this,r);s!==""&&(o.name=s);let a=e.getPropertyName(o),l=this.getNodeFunction(e).getCode(a);return o.code=l+`
`,t==="property"?a:e.format(`${a}()`,r,t)}},ZM=(n,e=[],t="")=>{let i=new Nx(n,e,t);return o0((...r)=>i.call(...r),i)},SL=(n,e)=>ZM(n,e,"glsl"),ML=(n,e)=>ZM(n,e,"wgsl");wL=U(([n,e],t)=>{let i=ty(t);return Ds(n,e,i)}),AL=U(([n],e)=>{let t=ty(e);return n.mul(n,t,t).negate().exp().oneMinus()}),EL=U(([n,e],t)=>{let i=ty(t),r=e.sub(bo.y).max(0).toConst().mul(i).toConst();return n.mul(n,r,r).negate().exp().oneMinus()}),RL=U(([n,e])=>Oe(e.toFloat().mix(La.rgb,n.toVec3()),La.a)),mo=null,go=null,Px=class extends Le{static get type(){return"RangeNode"}constructor(e=N(),t=N()){super(),this.minNode=e,this.maxNode=t}getVectorLength(e){let t=this.getConstNode(this.minNode),i=this.getConstNode(this.maxNode),s=e.getTypeLength(Lr(t.value)),r=e.getTypeLength(Lr(i.value));return s>r?s:r}generateNodeType(e){return e.object.count>1?e.getTypeFromLength(this.getVectorLength(e)):"float"}getConstNode(e){let t=null;if(e.traverse(i=>{i.isConstNode===!0&&(t=i)}),t===null)throw new cd('THREE.TSL: No "ConstNode" found in node graph.',this.stackTrace);return t}setup(e){let t=e.object,i=null;if(t.count>1){let s=this.getConstNode(this.minNode),r=this.getConstNode(this.maxNode),o=s.value,a=r.value,l=e.getTypeLength(Lr(o)),c=e.getTypeLength(Lr(a));mo=mo||new He,go=go||new He,mo.setScalar(0),go.setScalar(0),l===1?mo.setScalar(o):o.isColor?mo.set(o.r,o.g,o.b,1):mo.set(o.x,o.y,o.z||0,o.w||0),c===1?go.setScalar(a):a.isColor?go.set(a.r,a.g,a.b,1):go.set(a.x,a.y,a.z||0,a.w||0);let u=4,d=u*t.count,h=new Float32Array(d);for(let y=0;y<d;y++){let x=y%u,g=mo.getComponent(x),w=go.getComponent(x);h[y]=_s.lerp(g,w,Math.random())}let f=this.getNodeType(e);if(t.count*4*4<=e.getUniformBufferLimit())i=$a(h,"vec4",t.count).element(rs).convert(f);else{let y=new gs(h,4);e.geometry.setAttribute("__range"+this.id,y),i=$d(y).convert(f)}}else i=N(0);return i}},CL=ht(Px).setParameterLength(2),Fx=class extends Le{static get type(){return"ComputeBuiltinNode"}constructor(e,t){super(t),this._builtinName=e}getHash(e){return this.getBuiltinName(e)}generateNodeType(){return this.nodeType}setBuiltinName(e){return this._builtinName=e,this}getBuiltinName(){return this._builtinName}hasBuiltin(e){return e.hasBuiltin(this._builtinName)}generate(e,t){let i=this.getBuiltinName(e),s=this.getNodeType(e);return e.shaderStage==="compute"?e.format(i,s,t):(xe(`ComputeBuiltinNode: Compute built-in value ${i} can not be accessed in the ${e.shaderStage} stage`),e.generateConst(s))}serialize(e){super.serialize(e),e.global=this.global,e._builtinName=this._builtinName}deserialize(e){super.deserialize(e),this.global=e.global,this._builtinName=e._builtinName}},Gc=(n,e)=>new Fx(n,e),NL=Gc("numWorkgroups","uvec3"),PL=Gc("workgroupId","uvec3"),FL=Gc("globalId","uvec3"),IL=Gc("localId","uvec3"),DL=Gc("subgroupSize","uint"),Ix=class extends Le{constructor(e){super(),this.scope=e,this.isBarrierNode=!0}setup(e){e.allowEarlyReturns=!1,e.allowGlobalVariables=!1}generate(e){let{scope:t}=this,{renderer:i}=e;i.backend.isWebGLBackend===!0?e.addFlowCode(`	// ${t}Barrier 
`):e.addLineFlowCode(`${t}Barrier()`,this)}},ny=ht(Ix),LL=()=>ny("workgroup").toStack(),UL=()=>ny("storage").toStack(),BL=()=>ny("texture").toStack(),Dx=class extends nr{constructor(e,t){super(e,t),this.isWorkgroupInfoElementNode=!0}generate(e,t){let i,s=e.isContextAssign();if(i=super.generate(e),s!==!0){let r=this.getNodeType(e);i=e.format(i,r,t)}return i}},Lx=class extends Le{constructor(e,t,i=0){super(t),this.bufferType=t,this.bufferCount=i,this.isWorkgroupInfoNode=!0,this.elementType=t,this.scope=e,this.name=""}setName(e){return this.name=e,this}label(e){return xe('TSL: "label()" has been deprecated. Use "setName()" instead.',new nn),this.setName(e)}setScope(e){return this.scope=e,this}getElementType(){return this.elementType}getInputType(){return`${this.scope}Array`}element(e){return new Dx(this,e)}generate(e){let t=this.name!==""?this.name:`${this.scope}Array_${this.id}`;return e.getScopedArray(t,this.scope.toLowerCase(),this.bufferType,this.bufferCount)}},OL=(n,e)=>new Lx("Workgroup",n,e),fn=class extends Le{static get type(){return"AtomicFunctionNode"}constructor(e,t,i){super("uint"),this.method=e,this.pointerNode=t,this.valueNode=i,this.parents=!0}getInputType(e){return this.pointerNode.getNodeType(e)}generateNodeType(e){return this.getInputType(e)}generate(e){let t=e.getNodeProperties(this),i=t.parents,s=this.method,r=this.getNodeType(e),o=this.getInputType(e),a=this.pointerNode,l=this.valueNode,c=[];c.push(`&${a.build(e,o)}`),l!==null&&c.push(l.build(e,o));let u=`${e.getMethod(s,r)}( ${c.join(", ")} )`;if(i?i.length===1&&i[0].isStackNode===!0:!1)e.addLineFlowCode(u,this);else return t.constNode===void 0&&(t.constNode=Mi(u,r).toConst()),t.constNode.build(e)}};fn.ATOMIC_LOAD="atomicLoad";fn.ATOMIC_STORE="atomicStore";fn.ATOMIC_ADD="atomicAdd";fn.ATOMIC_SUB="atomicSub";fn.ATOMIC_MAX="atomicMax";fn.ATOMIC_MIN="atomicMin";fn.ATOMIC_AND="atomicAnd";fn.ATOMIC_OR="atomicOr";fn.ATOMIC_XOR="atomicXor";VL=ht(fn),Os=(n,e,t)=>VL(n,e,t).toStack(),kL=n=>Os(fn.ATOMIC_LOAD,n,null),zL=(n,e)=>Os(fn.ATOMIC_STORE,n,e),GL=(n,e)=>Os(fn.ATOMIC_ADD,n,e),HL=(n,e)=>Os(fn.ATOMIC_SUB,n,e),WL=(n,e)=>Os(fn.ATOMIC_MAX,n,e),$L=(n,e)=>Os(fn.ATOMIC_MIN,n,e),qL=(n,e)=>Os(fn.ATOMIC_AND,n,e),XL=(n,e)=>Os(fn.ATOMIC_OR,n,e),YL=(n,e)=>Os(fn.ATOMIC_XOR,n,e),Ae=class n extends Yt{static get type(){return"SubgroupFunctionNode"}constructor(e,t=null,i=null){super(),this.method=e,this.aNode=t,this.bNode=i}getInputType(e){let t=this.aNode?this.aNode.getNodeType(e):null,i=this.bNode?this.bNode.getNodeType(e):null,s=e.isMatrix(t)?0:e.getTypeLength(t),r=e.isMatrix(i)?0:e.getTypeLength(i);return s>r?t:i}generateNodeType(e){let t=this.method;return t===n.SUBGROUP_ELECT?"bool":t===n.SUBGROUP_BALLOT?"uvec4":this.getInputType(e)}generate(e,t){let i=this.method,s=this.getNodeType(e),r=this.getInputType(e),o=this.aNode,a=this.bNode,l=[];if(i===n.SUBGROUP_BROADCAST||i===n.SUBGROUP_SHUFFLE||i===n.QUAD_BROADCAST){let u=a.getNodeType(e);l.push(o.build(e,s),a.build(e,u==="float"?"int":s))}else i===n.SUBGROUP_SHUFFLE_XOR||i===n.SUBGROUP_SHUFFLE_DOWN||i===n.SUBGROUP_SHUFFLE_UP?l.push(o.build(e,s),a.build(e,"uint")):(o!==null&&l.push(o.build(e,r)),a!==null&&l.push(a.build(e,r)));let c=l.length===0?"()":`( ${l.join(", ")} )`;return e.format(`${e.getMethod(i,s)}${c}`,s,t)}serialize(e){super.serialize(e),e.method=this.method}deserialize(e){super.deserialize(e),this.method=e.method}};Ae.SUBGROUP_ELECT="subgroupElect";Ae.SUBGROUP_BALLOT="subgroupBallot";Ae.SUBGROUP_ADD="subgroupAdd";Ae.SUBGROUP_INCLUSIVE_ADD="subgroupInclusiveAdd";Ae.SUBGROUP_EXCLUSIVE_AND="subgroupExclusiveAdd";Ae.SUBGROUP_MUL="subgroupMul";Ae.SUBGROUP_INCLUSIVE_MUL="subgroupInclusiveMul";Ae.SUBGROUP_EXCLUSIVE_MUL="subgroupExclusiveMul";Ae.SUBGROUP_AND="subgroupAnd";Ae.SUBGROUP_OR="subgroupOr";Ae.SUBGROUP_XOR="subgroupXor";Ae.SUBGROUP_MIN="subgroupMin";Ae.SUBGROUP_MAX="subgroupMax";Ae.SUBGROUP_ALL="subgroupAll";Ae.SUBGROUP_ANY="subgroupAny";Ae.SUBGROUP_BROADCAST_FIRST="subgroupBroadcastFirst";Ae.QUAD_SWAP_X="quadSwapX";Ae.QUAD_SWAP_Y="quadSwapY";Ae.QUAD_SWAP_DIAGONAL="quadSwapDiagonal";Ae.SUBGROUP_BROADCAST="subgroupBroadcast";Ae.SUBGROUP_SHUFFLE="subgroupShuffle";Ae.SUBGROUP_SHUFFLE_XOR="subgroupShuffleXor";Ae.SUBGROUP_SHUFFLE_UP="subgroupShuffleUp";Ae.SUBGROUP_SHUFFLE_DOWN="subgroupShuffleDown";Ae.QUAD_BROADCAST="quadBroadcast";jL=ce(Ae,Ae.SUBGROUP_ELECT).setParameterLength(0),ZL=ce(Ae,Ae.SUBGROUP_BALLOT).setParameterLength(1),KL=ce(Ae,Ae.SUBGROUP_ADD).setParameterLength(1),JL=ce(Ae,Ae.SUBGROUP_INCLUSIVE_ADD).setParameterLength(1),QL=ce(Ae,Ae.SUBGROUP_EXCLUSIVE_AND).setParameterLength(1),eU=ce(Ae,Ae.SUBGROUP_MUL).setParameterLength(1),tU=ce(Ae,Ae.SUBGROUP_INCLUSIVE_MUL).setParameterLength(1),nU=ce(Ae,Ae.SUBGROUP_EXCLUSIVE_MUL).setParameterLength(1),iU=ce(Ae,Ae.SUBGROUP_AND).setParameterLength(1),sU=ce(Ae,Ae.SUBGROUP_OR).setParameterLength(1),rU=ce(Ae,Ae.SUBGROUP_XOR).setParameterLength(1),oU=ce(Ae,Ae.SUBGROUP_MIN).setParameterLength(1),aU=ce(Ae,Ae.SUBGROUP_MAX).setParameterLength(1),lU=ce(Ae,Ae.SUBGROUP_ALL).setParameterLength(0),cU=ce(Ae,Ae.SUBGROUP_ANY).setParameterLength(0),uU=ce(Ae,Ae.SUBGROUP_BROADCAST_FIRST).setParameterLength(2),hU=ce(Ae,Ae.QUAD_SWAP_X).setParameterLength(1),dU=ce(Ae,Ae.QUAD_SWAP_Y).setParameterLength(1),fU=ce(Ae,Ae.QUAD_SWAP_DIAGONAL).setParameterLength(1),pU=ce(Ae,Ae.SUBGROUP_BROADCAST).setParameterLength(2),mU=ce(Ae,Ae.SUBGROUP_SHUFFLE).setParameterLength(2),gU=ce(Ae,Ae.SUBGROUP_SHUFFLE_XOR).setParameterLength(2),xU=ce(Ae,Ae.SUBGROUP_SHUFFLE_UP).setParameterLength(2),yU=ce(Ae,Ae.SUBGROUP_SHUFFLE_DOWN).setParameterLength(2),_U=ce(Ae,Ae.QUAD_BROADCAST).setParameterLength(1);TU=n=>Lo.transformDirection(KM(n).sub(JM(n))),SU=sr("vec3","totalDiffuse"),MU=sr("vec3","totalSpecular"),wU=sr("vec3","outgoingLight"),AU=n=>n.sort((e,t)=>e.id-t.id),EU=(n,e)=>{for(let t of e)if(t.isAnalyticLightNode&&t.light.id===n)return t;return null},Xm=new WeakMap,Ec=[],Ux=class extends Le{static get type(){return"LightsNode"}constructor(){super("vec3"),this.totalDiffuseNode=SU,this.totalSpecularNode=MU,this.outgoingLightNode=wU,this._lights=[],this.global=!0}customCacheKey(){let e=this._lights;for(let i=0;i<e.length;i++){let s=e[i];if(Ec.push(s.id),Ec.push(s.castShadow?1:0),s.isSpotLight===!0){let r=s.map!==null?s.map.id:-1,o=s.colorNode?s.colorNode.getCacheKey():-1;Ec.push(r,o)}}let t=t0(Ec);return Ec.length=0,t}getHash(e){let t=e.getDataFromNode(this);if(t.lightNodesHash===void 0){let i=this.setupLightsNode(e);t.lightNodes=i;let s=[];for(let r of i)s.push(r.getHash());t.lightNodesHash="lights-"+s.join(",")}return t.lightNodesHash}analyze(e){let t=e.getNodeProperties(this);for(let i of t.nodes)i.build(e);t.outputNode.build(e)}setupLightsNode(e){let t=e.getDataFromNode(this),i=[],s=t.lightNodes||null,r=e.context.materialLightings,o=AU([...r,...this._lights]),a=e.renderer.library;for(let l of o)if(l.isNode)i.push(l);else{let c=null;if(s!==null&&(c=EU(l.id,s)),c===null){let u=a.getLightNodeClass(l.constructor);if(u===null){xe(`LightsNode.setupNodeLights: Light node not found for ${l.constructor.name}`);continue}Xm.has(l)===!1&&Xm.set(l,new u(l)),c=Xm.get(l)}i.push(c)}return i}setupDirectLight(e,t,i){let{lightingModel:s,reflectedLight:r}=e.context;s.direct({...i,lightNode:t,reflectedLight:r},e)}setupDirectRectAreaLight(e,t,i){let{lightingModel:s,reflectedLight:r}=e.context;s.directRectArea({...i,lightNode:t,reflectedLight:r},e)}setupLights(e,t){for(let i of t)i.build(e)}getLightNodes(e){let t=e.getDataFromNode(this);return t.lightNodes===void 0&&(t.lightNodes=this.setupLightsNode(e)),t.lightNodes}setup(e){let t=e.lightsNode;e.lightsNode=this;let i=this.outgoingLightNode,s=e.context,r=s.lightingModel,o=e.getNodeProperties(this);if(r){let{totalDiffuseNode:a,totalSpecularNode:l}=this;s.outgoingLight=i;let c=e.addStack();o.nodes=c.nodes,r.start(e);let{backdrop:u,backdropAlpha:d}=s,{directDiffuse:h,directSpecular:f,indirectDiffuse:m,indirectSpecular:y}=s.reflectedLight,x=h.add(m);u!==null&&(d!==null?x=V(d.mix(x,u)):x=V(u)),a.assign(x),l.assign(f.add(y)),i.assign(a.add(l)),r.finish(e),i=i.bypass(e.removeStack())}else o.nodes=[];return e.lightsNode=t,i}setLights(e){return this._lights=e,this}getLights(){return this._lights}get hasLights(){return this._lights.length>0}},RU=(n=[])=>new Ux().setLights(n),Bx=class extends Le{static get type(){return"ShadowBaseNode"}constructor(e){super(),this.light=e,this.updateBeforeType=xt.RENDER,this.isShadowBaseNode=!0}setupShadowPosition({context:e,material:t}){sy.assign(t.receivedShadowPositionNode||e.shadowPositionWorld||bo)}},sy=sr("vec3","shadowPositionWorld");wd=new WeakMap,QM=U(({depthTexture:n,shadowCoord:e,depthLayer:t})=>{let i=Xt(n,e.xy).setName("t_basic");return n.isArrayTexture&&(i=i.depth(t)),i.compare(e.z)}),ew=U(({depthTexture:n,shadowCoord:e,shadow:t,depthLayer:i})=>{let s=(u,d)=>{let h=Xt(n,u);return n.isArrayTexture&&(h=h.depth(i)),h.compare(d)},r=cn("mapSize","vec2",t).setGroup(it),o=cn("radius","float",t).setGroup(it),a=_e(1).div(r),l=o.mul(a.x),c=J0(Do.xy).mul(6.28318530718);return hn(s(e.xy.add(is(0,5,c).mul(l)),e.z),s(e.xy.add(is(1,5,c).mul(l)),e.z),s(e.xy.add(is(2,5,c).mul(l)),e.z),s(e.xy.add(is(3,5,c).mul(l)),e.z),s(e.xy.add(is(4,5,c).mul(l)),e.z)).mul(1/5)}),tw=U(({depthTexture:n,shadowCoord:e,shadow:t,depthLayer:i})=>{let s=cn("mapSize","vec2",t).setGroup(it),r=_e(1).div(s),o=e.xy,a=os(o.mul(s).add(.5)).toConst();o.subAssign(a.sub(.5).mul(r));let l=f=>{let m=Xt(n,o).offset(f).gather();return n.isArrayTexture&&(m=m.depth(i)),m.compare(e.z)},c=l(qt(-1,1)).toConst(),u=l(qt(1,1)).toConst(),d=l(qt(-1,-1)).toConst(),h=l(qt(1,-1)).toConst();return hn(Ut(c.x,u.y,a.x).add(c.y).add(u.x).mul(a.y),Ut(c.w,u.z,a.x).add(c.z).add(u.w),Ut(d.x,h.y,a.x).add(d.y).add(h.x),Ut(d.w,h.z,a.x).add(d.z).add(h.w).mul(a.y.oneMinus())).mul(1/9)}),nw=U(({depthTexture:n,shadowCoord:e,depthLayer:t},i)=>{let s=Xt(n).sample(e.xy);n.isArrayTexture&&(s=s.depth(t)),s=s.rg;let r=s.x,o=xn(1e-7,s.y.mul(s.y)),a=i.renderer.reversedDepthBuffer?Mo(r,e.z):Mo(e.z,r),l=N(1).toVar();return Ve(a.notEqual(1),()=>{let c=e.z.sub(r),u=o.div(o.add(c.mul(c)));u=Is(_t(u,.3).div(.65)),l.assign(xn(a,u))}),l}),iw=n=>{let e=wd.get(n);return e===void 0&&(e=new Us,e.colorNode=Oe(0,0,0,1),e.isShadowPassMaterial=!0,e.name="ShadowMaterial",e.blending=ai,e.fog=!1,wd.set(n,e)),e},sw=n=>{let e=wd.get(n);e!==void 0&&(e.dispose(),wd.delete(n))},Rb=new lx,Ca=[],rw=(n,e,t,i)=>{Ca[0]=n,Ca[1]=e;let s=Rb.get(Ca);return(s===void 0||s.shadowType!==t||s.useVelocity!==i)&&(s=(r,o,a,l,c,u,d,h,f)=>{(r.castShadow===!0||r.receiveShadow&&t===Qi)&&(i&&(T3(r).useVelocity=!0),r.onBeforeShadow(n,r,a,e.camera,l,o.overrideMaterial,u),n.renderObject(r,o,a,l,c,u,d,h,f),r.onAfterShadow(n,r,a,e.camera,l,o.overrideMaterial,u))},s.shadowType=t,s.useVelocity=i,Rb.set(Ca,s)),Ca[0]=null,Ca[1]=null,s},BU=U(({samples:n,radius:e,size:t,shadowPass:i,depthLayer:s})=>{let r=N(0).toVar("meanVertical"),o=N(0).toVar("squareMeanVertical"),a=n.lessThanEqual(N(1)).select(N(0),N(2).div(n.sub(1))),l=n.lessThanEqual(N(1)).select(N(0),N(-1));Ct({start:F(0),end:F(n),type:"int",condition:"<"},({i:u})=>{let d=l.add(N(u).mul(a)),h=i.sample(hn(Do.xy,_e(0,d).mul(e)).div(t));i.value.isArrayTexture&&(h=h.depth(s)),h=h.x,r.addAssign(h),o.addAssign(h.mul(h))}),r.divAssign(n),o.divAssign(n);let c=ei(o.sub(r.mul(r)).max(0));return _e(r,c)}),OU=U(({samples:n,radius:e,size:t,shadowPass:i,depthLayer:s})=>{let r=N(0).toVar("meanHorizontal"),o=N(0).toVar("squareMeanHorizontal"),a=n.lessThanEqual(N(1)).select(N(0),N(2).div(n.sub(1))),l=n.lessThanEqual(N(1)).select(N(0),N(-1));Ct({start:F(0),end:F(n),type:"int",condition:"<"},({i:u})=>{let d=l.add(N(u).mul(a)),h=i.sample(hn(Do.xy,_e(d,0).mul(e)).div(t));i.value.isArrayTexture&&(h=h.depth(s)),r.addAssign(h.x),o.addAssign(hn(h.y.mul(h.y),h.x.mul(h.x)))}),r.divAssign(n),o.divAssign(n);let c=ei(o.sub(r.mul(r)).max(0));return _e(r,c)}),VU=[QM,ew,tw,nw],Kh=new bd,Ad=class extends Bx{static get type(){return"ShadowNode"}constructor(e,t=null){super(e),this.shadow=t||e.shadow,this.shadowMap=null,this.vsmShadowMapVertical=null,this.vsmShadowMapHorizontal=null,this.vsmMaterialVertical=null,this.vsmMaterialHorizontal=null,this._node=null,this._currentShadowType=null,this._cameraFrameId=new WeakMap,this.isShadowNode=!0,this.depthLayer=0}setupShadowFilter(e,{filterFn:t,depthTexture:i,shadowCoord:s,shadow:r,depthLayer:o}){let a=s.x.greaterThanEqual(0).and(s.x.lessThanEqual(1)).and(s.y.greaterThanEqual(0)).and(s.y.lessThanEqual(1)).and(s.z.lessThanEqual(1)),l=t({depthTexture:i,shadowCoord:s,shadow:r,depthLayer:o});return a.select(l,N(1))}setupShadowCoord(e,t){let{shadow:i}=this,{renderer:s}=e,r=i.biasNode||cn("bias","float",i).setGroup(it),o=t,a;if(i.camera.isOrthographicCamera||s.logarithmicDepthBuffer!==!0)o=o.xyz.div(o.w),a=o.z;else{let l=o.w;o=o.xy.div(l);let c=cn("near","float",i.camera).setGroup(it),u=cn("far","float",i.camera).setGroup(it);a=Jd(l.negate(),c,u)}return o=V(o.x,o.y.oneMinus(),s.reversedDepthBuffer?a.sub(r):a.add(r)),o}getShadowFilterFn(e){return VU[e]}setupRenderTarget(e,t){let i=new Xn(e.mapSize.width,e.mapSize.height);i.name="ShadowDepthTexture",i.compareFunction=t.renderer.reversedDepthBuffer?ys:Zs;let s=t.createRenderTarget(e.mapSize.width,e.mapSize.height);return s.texture.name="ShadowMap",s.texture.type=e.mapType,s.depthTexture=i,{shadowMap:s,depthTexture:i}}setupShadow(e){let{renderer:t,camera:i}=e,{light:s,shadow:r}=this,{depthTexture:o,shadowMap:a}=this.setupRenderTarget(r,e),l=t.shadowMap.type,c=t.hasCompatibility(ah.TEXTURE_COMPARE);if((l===io||l===Ou)&&c?(o.minFilter=bt,o.magFilter=bt):(o.minFilter=Ht,o.magFilter=Ht),r.camera.coordinateSystem=i.coordinateSystem,r.camera.updateProjectionMatrix(),l===Qi&&r.isPointLightShadow!==!0){o.compareFunction=null,a.depth>1?(a._vsmShadowMapVertical||(a._vsmShadowMapVertical=e.createRenderTarget(r.mapSize.width,r.mapSize.height,{format:Nn,type:Wt,depth:a.depth,depthBuffer:!1}),a._vsmShadowMapVertical.texture.name="VSMVertical"),this.vsmShadowMapVertical=a._vsmShadowMapVertical,a._vsmShadowMapHorizontal||(a._vsmShadowMapHorizontal=e.createRenderTarget(r.mapSize.width,r.mapSize.height,{format:Nn,type:Wt,depth:a.depth,depthBuffer:!1}),a._vsmShadowMapHorizontal.texture.name="VSMHorizontal"),this.vsmShadowMapHorizontal=a._vsmShadowMapHorizontal):(this.vsmShadowMapVertical=e.createRenderTarget(r.mapSize.width,r.mapSize.height,{format:Nn,type:Wt,depthBuffer:!1}),this.vsmShadowMapHorizontal=e.createRenderTarget(r.mapSize.width,r.mapSize.height,{format:Nn,type:Wt,depthBuffer:!1}));let S=Xt(o);o.isArrayTexture&&(S=S.depth(this.depthLayer));let R=Xt(this.vsmShadowMapVertical.texture);o.isArrayTexture&&(R=R.depth(this.depthLayer));let _=cn("blurSamples","float",r).setGroup(it),C=cn("radius","float",r).setGroup(it),T=cn("mapSize","vec2",r).setGroup(it),I=this.vsmMaterialVertical||(this.vsmMaterialVertical=new Us);I.fragmentNode=BU({samples:_,radius:C,size:T,shadowPass:S,depthLayer:this.depthLayer}).context(e.getSharedContext()),I.name="VSMVertical",I=this.vsmMaterialHorizontal||(this.vsmMaterialHorizontal=new Us),I.fragmentNode=OU({samples:_,radius:C,size:T,shadowPass:R,depthLayer:this.depthLayer}).context(e.getSharedContext()),I.name="VSMHorizontal"}let u=cn("intensity","float",r).setGroup(it),d=cn("normalBias","float",r).setGroup(it),h=iy(s),f=Xd.mul(d),m;!t.highPrecision||e.material.receivedShadowPositionNode||e.context.shadowPositionWorld?m=h.mul(sy.add(f)):m=$e("mat4").onObjectUpdate(({object:R},_)=>_.value.multiplyMatrices(h.value,R.matrixWorld)).mul(tn).add(h.mul(Oe(f,0)));let y=this.setupShadowCoord(e,m),x=r.filterNode||this.getShadowFilterFn(t.shadowMap.type)||null;if(x===null)throw new Error("THREE.WebGPURenderer: Shadow map type not supported yet.");let g=l===Qi&&r.isPointLightShadow!==!0?this.vsmShadowMapHorizontal.texture:o,w=this.setupShadowFilter(e,{filterFn:x,shadowTexture:a.texture,depthTexture:g,shadowCoord:y,shadow:r,depthLayer:this.depthLayer}),E;t.shadowMap.transmitted===!0&&(a.texture.isCubeTexture?E=zi(a.texture,y.xyz):(E=Xt(a.texture,y),o.isArrayTexture&&(E=E.depth(this.depthLayer))));let b;E?b=Ut(1,w.rgb.mix(E,1),u.mul(E.a)).toVar():b=Ut(1,w,u).toVar(),this.shadowMap=a,this.shadow.map=a;let A=`${this.light.type} Shadow [ ${this.light.name||"ID: "+this.light.id} ]`;return E&&b.toInspector(`${A} / Color`,()=>this.shadowMap.texture.isCubeTexture?zi(this.shadowMap.texture,tx()):Xt(this.shadowMap.texture)),b.toInspector(`${A} / Depth`,()=>{let S=cn("near","float",this.shadow.camera),R=cn("far","float",this.shadow.camera),_;this.shadowMap.texture.isCubeTexture?_=zi(this.shadowMap.depthTexture,tx()).r:_=Xt(this.shadowMap.depthTexture).r;let C;return this.shadow.camera.isPerspectiveCamera?C=Kd(_,S,R):C=TM(_,S,R),C=To(C,S,R),C.oneMinus()})}setup(e){if(e.renderer.shadowMap.enabled!==!1)return U(()=>{let t=e.renderer.shadowMap.type;this._currentShadowType!==t&&(this._reset(),this._node=null);let i=this._node;return this.setupShadowPosition(e),i===null&&(this._node=i=this.setupShadow(e),this._currentShadowType=t),e.material.receivedShadowNode&&(i=e.material.receivedShadowNode(i)),i})()}renderShadow(e){let{shadow:t,shadowMap:i,light:s}=this,{renderer:r,scene:o}=e;t.updateMatrices(s),i.setSize(t.mapSize.width,t.mapSize.height,i.depth);let a=o.name;o.name=`Shadow Map [ ${s.name||"ID: "+s.id} ]`,r.render(o,t.camera),o.name=a}updateShadow(e){let{shadowMap:t,light:i,shadow:s}=this,{renderer:r,scene:o,camera:a}=e,l=r.shadowMap.type,c=t.depthTexture.version;this._depthVersionCached=c;let u=s.camera.layers.mask;(s.camera.layers.mask&4294967294)===0&&(s.camera.layers.mask=a.layers.mask);let d=r.getRenderObjectFunction(),h=r.getMRT(),f=h?h.has("velocity"):!1;Ym=LU(r,o,Ym),o.overrideMaterial=iw(i),r.setRenderObjectFunction(rw(r,s,l,f)),r.setClearColor(0,0),r.setRenderTarget(t),this.renderShadow(e),r.setRenderObjectFunction(d),l===Qi&&s.isPointLightShadow!==!0&&this.vsmPass(r),s.camera.layers.mask=u,UU(r,o,Ym)}vsmPass(e){let{shadow:t}=this,i=this.shadowMap.depth;this.vsmShadowMapVertical.setSize(t.mapSize.width,t.mapSize.height,i),this.vsmShadowMapHorizontal.setSize(t.mapSize.width,t.mapSize.height,i),e.setRenderTarget(this.vsmShadowMapVertical),Kh.material=this.vsmMaterialVertical,Kh.render(e),e.setRenderTarget(this.vsmShadowMapHorizontal),Kh.material=this.vsmMaterialHorizontal,Kh.render(e)}dispose(){this._reset(),super.dispose()}_reset(){this._currentShadowType=null,sw(this.light),this.shadowMap&&(this.shadowMap.dispose(),this.shadowMap=null),this.vsmShadowMapVertical!==null&&(this.vsmShadowMapVertical.dispose(),this.vsmShadowMapVertical=null,this.vsmMaterialVertical.dispose(),this.vsmMaterialVertical=null),this.vsmShadowMapHorizontal!==null&&(this.vsmShadowMapHorizontal.dispose(),this.vsmShadowMapHorizontal=null,this.vsmMaterialHorizontal.dispose(),this.vsmMaterialHorizontal=null)}updateBefore(e){let{shadow:t}=this,i=t.needsUpdate||t.autoUpdate;i&&(this._cameraFrameId[e.camera]===e.frameId&&(i=!1),this._cameraFrameId[e.camera]=e.frameId),i&&(this.updateShadow(e),this.shadowMap.depthTexture.version===this._depthVersionCached&&(t.needsUpdate=!1))}},kU=(n,e)=>new Ad(n,e),zU=new rt,Cb=new Qe,Rc=new D,jm=new D,GU=[new D(1,0,0),new D(-1,0,0),new D(0,-1,0),new D(0,1,0),new D(0,0,1),new D(0,0,-1)],HU=[new D(0,-1,0),new D(0,-1,0),new D(0,0,-1),new D(0,0,1),new D(0,-1,0),new D(0,-1,0)],WU=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],$U=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],ow=U(({depthTexture:n,bd3D:e,dp:t})=>zi(n,e).compare(t)),aw=U(({depthTexture:n,bd3D:e,dp:t,shadow:i})=>{let s=cn("radius","float",i).setGroup(it),r=cn("mapSize","vec2",i).setGroup(it),o=s.div(r.x),a=Ft(e),l=di(ir(e,a.x.greaterThan(a.z).select(V(0,1,0),V(1,0,0)))),c=ir(e,l),u=J0(Do.xy).mul(6.28318530718),d=is(0,5,u),h=is(1,5,u),f=is(2,5,u),m=is(3,5,u),y=is(4,5,u);return zi(n,e.add(l.mul(d.x).add(c.mul(d.y)).mul(o))).compare(t).add(zi(n,e.add(l.mul(h.x).add(c.mul(h.y)).mul(o))).compare(t)).add(zi(n,e.add(l.mul(f.x).add(c.mul(f.y)).mul(o))).compare(t)).add(zi(n,e.add(l.mul(m.x).add(c.mul(m.y)).mul(o))).compare(t)).add(zi(n,e.add(l.mul(y.x).add(c.mul(y.y)).mul(o))).compare(t)).mul(1/5)}),qU=U(({filterFn:n,depthTexture:e,shadowCoord:t,shadow:i},s)=>{let r=t.xyz.toConst(),o=r.abs().toConst(),a=o.x.max(o.y).max(o.z),l=$e("float").setGroup(it).onRenderUpdate(()=>i.camera.near),c=$e("float").setGroup(it).onRenderUpdate(()=>i.camera.far),u=cn("bias","float",i).setGroup(it),d=N(1).toVar();return Ve(a.sub(c).lessThanEqual(0).and(a.sub(l).greaterThanEqual(0)),()=>{let h;s.renderer.reversedDepthBuffer?(h=SM(a.negate(),l,c),h.subAssign(u)):s.renderer.logarithmicDepthBuffer?(h=Jd(a.negate(),l,c),h.addAssign(u)):(h=j0(a.negate(),l,c),h.addAssign(u));let f=r.normalize();d.assign(n({depthTexture:e,bd3D:f,dp:h,shadow:i}))}),d}),Ox=class extends Ad{static get type(){return"PointShadowNode"}constructor(e,t=null){super(e,t)}getShadowFilterFn(e){return e===up?ow:aw}setupShadowCoord(e,t){return t}setupShadowFilter(e,{filterFn:t,depthTexture:i,shadowCoord:s,shadow:r}){return qU({filterFn:t,depthTexture:i,shadowCoord:s,shadow:r})}setupRenderTarget(e,t){let i=new ca(e.mapSize.width);i.name="PointShadowDepthTexture",i.compareFunction=t.renderer.reversedDepthBuffer?ys:Zs;let s=t.createCubeRenderTarget(e.mapSize.width);return s.texture.name="PointShadowMap",s.depthTexture=i,{shadowMap:s,depthTexture:i}}renderShadow(e){let{shadow:t,shadowMap:i,light:s}=this,{renderer:r,scene:o}=e,a=t.camera,l=t.matrix,c=r.coordinateSystem===Fi,u=c?GU:WU,d=c?HU:$U;i.setSize(t.mapSize.width,t.mapSize.width);let h=r.autoClear,f=r.getClearColor(zU),m=r.getClearAlpha();r.autoClear=!1,r.setClearColor(t.clearColor,t.clearAlpha);for(let y=0;y<6;y++){r.setRenderTarget(i,y),r.clear();let x=s.distance||a.far;x!==a.far&&(a.far=x,a.updateProjectionMatrix()),Rc.setFromMatrixPosition(s.matrixWorld),a.position.copy(Rc),jm.copy(a.position),jm.add(u[y]),a.up.copy(d[y]),a.lookAt(jm),a.updateMatrixWorld(),l.makeTranslation(-Rc.x,-Rc.y,-Rc.z),Cb.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),t._frustum.setFromProjectionMatrix(Cb,a.coordinateSystem,a.reversedDepth);let g=o.name;o.name=`Point Light Shadow [ ${s.name||"ID: "+s.id} ] - Face ${y+1}`,r.render(o,a),o.name=g}r.autoClear=h,r.setClearColor(f,m)}},XU=(n,e)=>new Ox(n,e),lw=U(({lightDistance:n,cutoffDistance:e,decayExponent:t})=>{let i=n.pow(t).max(.01).reciprocal();return e.greaterThan(0).select(i.mul(n.div(e).pow4().oneMinus().clamp().pow2()),i)}),YU=({color:n,lightVector:e,cutoffDistance:t,decayExponent:i})=>{let s=e.normalize(),r=e.length(),o=lw({lightDistance:r,cutoffDistance:t,decayExponent:i}),a=n.mul(o);return{lightDirection:s,lightColor:a}},jU=U(([n=Mt()])=>{let e=n.mul(2),t=e.x.floor(),i=e.y.floor();return t.add(i).mod(2).sign()}),ZU=U(([n=Mt()],{renderer:e,material:t})=>{let i=S0(n.mul(2).sub(1)),s;if(t.alphaToCoverage&&e.currentSamples>0){let r=N(i.fwidth()).toVar();s=Ds(r.oneMinus(),r.add(1),i).oneMinus()}else s=kn(i.greaterThan(1),0,1);return s}),Pc=U(([n,e,t])=>{let i=N(t).toVar(),s=N(e).toVar(),r=Ai(n).toVar();return kn(r,s,i).uniformFlow()}).setLayout({name:"mx_select",type:"float",inputs:[{name:"b",type:"bool"},{name:"t",type:"float"},{name:"f",type:"float"}]}),Ed=U(([n,e])=>{let t=Ai(e).toVar(),i=N(n).toVar();return kn(t,i.negate(),i).uniformFlow()}).setLayout({name:"mx_negate_if",type:"float",inputs:[{name:"val",type:"float"},{name:"b",type:"bool"}]}),un=U(([n])=>{let e=N(n).toVar();return F(Ns(e))}).setLayout({name:"mx_floor",type:"int",inputs:[{name:"x",type:"float"}]}),$t=U(([n,e])=>{let t=N(n).toVar();return e.assign(un(t)),t.sub(N(e))}),KU=U(([n,e,t,i,s,r])=>{let o=N(r).toVar(),a=N(s).toVar(),l=N(i).toVar(),c=N(t).toVar(),u=N(e).toVar(),d=N(n).toVar(),h=N(_t(1,a)).toVar();return _t(1,o).mul(d.mul(h).add(u.mul(a))).add(o.mul(c.mul(h).add(l.mul(a))))}).setLayout({name:"mx_bilerp_0",type:"float",inputs:[{name:"v0",type:"float"},{name:"v1",type:"float"},{name:"v2",type:"float"},{name:"v3",type:"float"},{name:"s",type:"float"},{name:"t",type:"float"}]}),JU=U(([n,e,t,i,s,r])=>{let o=N(r).toVar(),a=N(s).toVar(),l=V(i).toVar(),c=V(t).toVar(),u=V(e).toVar(),d=V(n).toVar(),h=N(_t(1,a)).toVar();return _t(1,o).mul(d.mul(h).add(u.mul(a))).add(o.mul(c.mul(h).add(l.mul(a))))}).setLayout({name:"mx_bilerp_1",type:"vec3",inputs:[{name:"v0",type:"vec3"},{name:"v1",type:"vec3"},{name:"v2",type:"vec3"},{name:"v3",type:"vec3"},{name:"s",type:"float"},{name:"t",type:"float"}]}),cw=Fn([KU,JU]),QU=U(([n,e,t,i,s,r,o,a,l,c,u])=>{let d=N(u).toVar(),h=N(c).toVar(),f=N(l).toVar(),m=N(a).toVar(),y=N(o).toVar(),x=N(r).toVar(),g=N(s).toVar(),w=N(i).toVar(),E=N(t).toVar(),b=N(e).toVar(),A=N(n).toVar(),S=N(_t(1,f)).toVar(),R=N(_t(1,h)).toVar();return N(_t(1,d)).toVar().mul(R.mul(A.mul(S).add(b.mul(f))).add(h.mul(E.mul(S).add(w.mul(f))))).add(d.mul(R.mul(g.mul(S).add(x.mul(f))).add(h.mul(y.mul(S).add(m.mul(f))))))}).setLayout({name:"mx_trilerp_0",type:"float",inputs:[{name:"v0",type:"float"},{name:"v1",type:"float"},{name:"v2",type:"float"},{name:"v3",type:"float"},{name:"v4",type:"float"},{name:"v5",type:"float"},{name:"v6",type:"float"},{name:"v7",type:"float"},{name:"s",type:"float"},{name:"t",type:"float"},{name:"r",type:"float"}]}),eB=U(([n,e,t,i,s,r,o,a,l,c,u])=>{let d=N(u).toVar(),h=N(c).toVar(),f=N(l).toVar(),m=V(a).toVar(),y=V(o).toVar(),x=V(r).toVar(),g=V(s).toVar(),w=V(i).toVar(),E=V(t).toVar(),b=V(e).toVar(),A=V(n).toVar(),S=N(_t(1,f)).toVar(),R=N(_t(1,h)).toVar();return N(_t(1,d)).toVar().mul(R.mul(A.mul(S).add(b.mul(f))).add(h.mul(E.mul(S).add(w.mul(f))))).add(d.mul(R.mul(g.mul(S).add(x.mul(f))).add(h.mul(y.mul(S).add(m.mul(f))))))}).setLayout({name:"mx_trilerp_1",type:"vec3",inputs:[{name:"v0",type:"vec3"},{name:"v1",type:"vec3"},{name:"v2",type:"vec3"},{name:"v3",type:"vec3"},{name:"v4",type:"vec3"},{name:"v5",type:"vec3"},{name:"v6",type:"vec3"},{name:"v7",type:"vec3"},{name:"s",type:"float"},{name:"t",type:"float"},{name:"r",type:"float"}]}),uw=Fn([QU,eB]),tB=U(([n,e,t])=>{let i=N(t).toVar(),s=N(e).toVar(),r=oe(n).toVar(),o=oe(r.bitAnd(oe(7))).toVar(),a=N(Pc(o.lessThan(oe(4)),s,i)).toVar(),l=N(et(2,Pc(o.lessThan(oe(4)),i,s))).toVar();return Ed(a,Ai(o.bitAnd(oe(1)))).add(Ed(l,Ai(o.bitAnd(oe(2)))))}).setLayout({name:"mx_gradient_float_0",type:"float",inputs:[{name:"hash",type:"uint"},{name:"x",type:"float"},{name:"y",type:"float"}]}),nB=U(([n,e,t,i])=>{let s=N(i).toVar(),r=N(t).toVar(),o=N(e).toVar(),a=oe(n).toVar(),l=oe(a.bitAnd(oe(15))).toVar(),c=N(Pc(l.lessThan(oe(8)),o,r)).toVar(),u=N(Pc(l.lessThan(oe(4)),r,Pc(l.equal(oe(12)).or(l.equal(oe(14))),o,s))).toVar();return Ed(c,Ai(l.bitAnd(oe(1)))).add(Ed(u,Ai(l.bitAnd(oe(2)))))}).setLayout({name:"mx_gradient_float_1",type:"float",inputs:[{name:"hash",type:"uint"},{name:"x",type:"float"},{name:"y",type:"float"},{name:"z",type:"float"}]}),En=Fn([tB,nB]),iB=U(([n,e,t])=>{let i=N(t).toVar(),s=N(e).toVar(),r=No(n).toVar();return V(En(r.x,s,i),En(r.y,s,i),En(r.z,s,i))}).setLayout({name:"mx_gradient_vec3_0",type:"vec3",inputs:[{name:"hash",type:"uvec3"},{name:"x",type:"float"},{name:"y",type:"float"}]}),sB=U(([n,e,t,i])=>{let s=N(i).toVar(),r=N(t).toVar(),o=N(e).toVar(),a=No(n).toVar();return V(En(a.x,o,r,s),En(a.y,o,r,s),En(a.z,o,r,s))}).setLayout({name:"mx_gradient_vec3_1",type:"vec3",inputs:[{name:"hash",type:"uvec3"},{name:"x",type:"float"},{name:"y",type:"float"},{name:"z",type:"float"}]}),Vi=Fn([iB,sB]),rB=U(([n])=>{let e=N(n).toVar();return et(.6616,e)}).setLayout({name:"mx_gradient_scale2d_0",type:"float",inputs:[{name:"v",type:"float"}]}),oB=U(([n])=>{let e=N(n).toVar();return et(.982,e)}).setLayout({name:"mx_gradient_scale3d_0",type:"float",inputs:[{name:"v",type:"float"}]}),aB=U(([n])=>{let e=V(n).toVar();return et(.6616,e)}).setLayout({name:"mx_gradient_scale2d_1",type:"vec3",inputs:[{name:"v",type:"vec3"}]}),hw=Fn([rB,aB]),lB=U(([n])=>{let e=V(n).toVar();return et(.982,e)}).setLayout({name:"mx_gradient_scale3d_1",type:"vec3",inputs:[{name:"v",type:"vec3"}]}),dw=Fn([oB,lB]),Si=U(([n,e])=>{let t=F(e).toVar(),i=oe(n).toVar();return i.shiftLeft(t).bitOr(i.shiftRight(F(32).sub(t)))}).setLayout({name:"mx_rotl32",type:"uint",inputs:[{name:"x",type:"uint"},{name:"k",type:"int"}]}),fw=U(([n,e,t])=>{n.subAssign(t),n.bitXorAssign(Si(t,F(4))),t.addAssign(e),e.subAssign(n),e.bitXorAssign(Si(n,F(6))),n.addAssign(t),t.subAssign(e),t.bitXorAssign(Si(e,F(8))),e.addAssign(n),n.subAssign(t),n.bitXorAssign(Si(t,F(16))),t.addAssign(e),e.subAssign(n),e.bitXorAssign(Si(n,F(19))),n.addAssign(t),t.subAssign(e),t.bitXorAssign(Si(e,F(4))),e.addAssign(n)}),Hc=U(([n,e,t])=>{let i=oe(t).toVar(),s=oe(e).toVar(),r=oe(n).toVar();return i.bitXorAssign(s),i.subAssign(Si(s,F(14))),r.bitXorAssign(i),r.subAssign(Si(i,F(11))),s.bitXorAssign(r),s.subAssign(Si(r,F(25))),i.bitXorAssign(s),i.subAssign(Si(s,F(16))),r.bitXorAssign(i),r.subAssign(Si(i,F(4))),s.bitXorAssign(r),s.subAssign(Si(r,F(14))),i.bitXorAssign(s),i.subAssign(Si(s,F(24))),i}).setLayout({name:"mx_bjfinal",type:"uint",inputs:[{name:"a",type:"uint"},{name:"b",type:"uint"},{name:"c",type:"uint"}]}),zn=U(([n])=>{let e=oe(n).toVar();return N(e).div(N(oe(F(4294967295))))}).setLayout({name:"mx_bits_to_01",type:"float",inputs:[{name:"bits",type:"uint"}]}),Ps=U(([n])=>{let e=N(n).toVar();return e.mul(e).mul(e).mul(e.mul(e.mul(6).sub(15)).add(10))}).setLayout({name:"mx_fade",type:"float",inputs:[{name:"t",type:"float"}]}),cB=U(([n])=>{let e=F(n).toVar(),t=oe(oe(1)).toVar(),i=oe(oe(F(3735928559)).add(t.shiftLeft(oe(2))).add(oe(13))).toVar();return Hc(i.add(oe(e)),i,i)}).setLayout({name:"mx_hash_int_0",type:"uint",inputs:[{name:"x",type:"int"}]}),uB=U(([n,e])=>{let t=F(e).toVar(),i=F(n).toVar(),s=oe(oe(2)).toVar(),r=oe().toVar(),o=oe().toVar(),a=oe().toVar();return r.assign(o.assign(a.assign(oe(F(3735928559)).add(s.shiftLeft(oe(2))).add(oe(13))))),r.addAssign(oe(i)),o.addAssign(oe(t)),Hc(r,o,a)}).setLayout({name:"mx_hash_int_1",type:"uint",inputs:[{name:"x",type:"int"},{name:"y",type:"int"}]}),hB=U(([n,e,t])=>{let i=F(t).toVar(),s=F(e).toVar(),r=F(n).toVar(),o=oe(oe(3)).toVar(),a=oe().toVar(),l=oe().toVar(),c=oe().toVar();return a.assign(l.assign(c.assign(oe(F(3735928559)).add(o.shiftLeft(oe(2))).add(oe(13))))),a.addAssign(oe(r)),l.addAssign(oe(s)),c.addAssign(oe(i)),Hc(a,l,c)}).setLayout({name:"mx_hash_int_2",type:"uint",inputs:[{name:"x",type:"int"},{name:"y",type:"int"},{name:"z",type:"int"}]}),dB=U(([n,e,t,i])=>{let s=F(i).toVar(),r=F(t).toVar(),o=F(e).toVar(),a=F(n).toVar(),l=oe(oe(4)).toVar(),c=oe().toVar(),u=oe().toVar(),d=oe().toVar();return c.assign(u.assign(d.assign(oe(F(3735928559)).add(l.shiftLeft(oe(2))).add(oe(13))))),c.addAssign(oe(a)),u.addAssign(oe(o)),d.addAssign(oe(r)),fw(c,u,d),c.addAssign(oe(s)),Hc(c,u,d)}).setLayout({name:"mx_hash_int_3",type:"uint",inputs:[{name:"x",type:"int"},{name:"y",type:"int"},{name:"z",type:"int"},{name:"xx",type:"int"}]}),fB=U(([n,e,t,i,s])=>{let r=F(s).toVar(),o=F(i).toVar(),a=F(t).toVar(),l=F(e).toVar(),c=F(n).toVar(),u=oe(oe(5)).toVar(),d=oe().toVar(),h=oe().toVar(),f=oe().toVar();return d.assign(h.assign(f.assign(oe(F(3735928559)).add(u.shiftLeft(oe(2))).add(oe(13))))),d.addAssign(oe(c)),h.addAssign(oe(l)),f.addAssign(oe(a)),fw(d,h,f),d.addAssign(oe(o)),h.addAssign(oe(r)),Hc(d,h,f)}).setLayout({name:"mx_hash_int_4",type:"uint",inputs:[{name:"x",type:"int"},{name:"y",type:"int"},{name:"z",type:"int"},{name:"xx",type:"int"},{name:"yy",type:"int"}]}),wt=Fn([cB,uB,hB,dB,fB]),pB=U(([n,e])=>{let t=F(e).toVar(),i=F(n).toVar(),s=oe(wt(i,t)).toVar(),r=No().toVar();return r.x.assign(s.bitAnd(F(255))),r.y.assign(s.shiftRight(F(8)).bitAnd(F(255))),r.z.assign(s.shiftRight(F(16)).bitAnd(F(255))),r}).setLayout({name:"mx_hash_vec3_0",type:"uvec3",inputs:[{name:"x",type:"int"},{name:"y",type:"int"}]}),mB=U(([n,e,t])=>{let i=F(t).toVar(),s=F(e).toVar(),r=F(n).toVar(),o=oe(wt(r,s,i)).toVar(),a=No().toVar();return a.x.assign(o.bitAnd(F(255))),a.y.assign(o.shiftRight(F(8)).bitAnd(F(255))),a.z.assign(o.shiftRight(F(16)).bitAnd(F(255))),a}).setLayout({name:"mx_hash_vec3_1",type:"uvec3",inputs:[{name:"x",type:"int"},{name:"y",type:"int"},{name:"z",type:"int"}]}),ki=Fn([pB,mB]),gB=U(([n])=>{let e=_e(n).toVar(),t=F().toVar(),i=F().toVar(),s=N($t(e.x,t)).toVar(),r=N($t(e.y,i)).toVar(),o=N(Ps(s)).toVar(),a=N(Ps(r)).toVar(),l=N(cw(En(wt(t,i),s,r),En(wt(t.add(F(1)),i),s.sub(1),r),En(wt(t,i.add(F(1))),s,r.sub(1)),En(wt(t.add(F(1)),i.add(F(1))),s.sub(1),r.sub(1)),o,a)).toVar();return hw(l)}).setLayout({name:"mx_perlin_noise_float_0",type:"float",inputs:[{name:"p",type:"vec2"}]}),xB=U(([n])=>{let e=V(n).toVar(),t=F().toVar(),i=F().toVar(),s=F().toVar(),r=N($t(e.x,t)).toVar(),o=N($t(e.y,i)).toVar(),a=N($t(e.z,s)).toVar(),l=N(Ps(r)).toVar(),c=N(Ps(o)).toVar(),u=N(Ps(a)).toVar(),d=N(uw(En(wt(t,i,s),r,o,a),En(wt(t.add(F(1)),i,s),r.sub(1),o,a),En(wt(t,i.add(F(1)),s),r,o.sub(1),a),En(wt(t.add(F(1)),i.add(F(1)),s),r.sub(1),o.sub(1),a),En(wt(t,i,s.add(F(1))),r,o,a.sub(1)),En(wt(t.add(F(1)),i,s.add(F(1))),r.sub(1),o,a.sub(1)),En(wt(t,i.add(F(1)),s.add(F(1))),r,o.sub(1),a.sub(1)),En(wt(t.add(F(1)),i.add(F(1)),s.add(F(1))),r.sub(1),o.sub(1),a.sub(1)),l,c,u)).toVar();return dw(d)}).setLayout({name:"mx_perlin_noise_float_1",type:"float",inputs:[{name:"p",type:"vec3"}]}),ry=Fn([gB,xB]),yB=U(([n])=>{let e=_e(n).toVar(),t=F().toVar(),i=F().toVar(),s=N($t(e.x,t)).toVar(),r=N($t(e.y,i)).toVar(),o=N(Ps(s)).toVar(),a=N(Ps(r)).toVar(),l=V(cw(Vi(ki(t,i),s,r),Vi(ki(t.add(F(1)),i),s.sub(1),r),Vi(ki(t,i.add(F(1))),s,r.sub(1)),Vi(ki(t.add(F(1)),i.add(F(1))),s.sub(1),r.sub(1)),o,a)).toVar();return hw(l)}).setLayout({name:"mx_perlin_noise_vec3_0",type:"vec3",inputs:[{name:"p",type:"vec2"}]}),_B=U(([n])=>{let e=V(n).toVar(),t=F().toVar(),i=F().toVar(),s=F().toVar(),r=N($t(e.x,t)).toVar(),o=N($t(e.y,i)).toVar(),a=N($t(e.z,s)).toVar(),l=N(Ps(r)).toVar(),c=N(Ps(o)).toVar(),u=N(Ps(a)).toVar(),d=V(uw(Vi(ki(t,i,s),r,o,a),Vi(ki(t.add(F(1)),i,s),r.sub(1),o,a),Vi(ki(t,i.add(F(1)),s),r,o.sub(1),a),Vi(ki(t.add(F(1)),i.add(F(1)),s),r.sub(1),o.sub(1),a),Vi(ki(t,i,s.add(F(1))),r,o,a.sub(1)),Vi(ki(t.add(F(1)),i,s.add(F(1))),r.sub(1),o,a.sub(1)),Vi(ki(t,i.add(F(1)),s.add(F(1))),r,o.sub(1),a.sub(1)),Vi(ki(t.add(F(1)),i.add(F(1)),s.add(F(1))),r.sub(1),o.sub(1),a.sub(1)),l,c,u)).toVar();return dw(d)}).setLayout({name:"mx_perlin_noise_vec3_1",type:"vec3",inputs:[{name:"p",type:"vec3"}]}),Wc=Fn([yB,_B]),vB=U(([n])=>{let e=N(n).toVar(),t=F(un(e)).toVar();return zn(wt(t))}).setLayout({name:"mx_cell_noise_float_0",type:"float",inputs:[{name:"p",type:"float"}]}),bB=U(([n])=>{let e=_e(n).toVar(),t=F(un(e.x)).toVar(),i=F(un(e.y)).toVar();return zn(wt(t,i))}).setLayout({name:"mx_cell_noise_float_1",type:"float",inputs:[{name:"p",type:"vec2"}]}),TB=U(([n])=>{let e=V(n).toVar(),t=F(un(e.x)).toVar(),i=F(un(e.y)).toVar(),s=F(un(e.z)).toVar();return zn(wt(t,i,s))}).setLayout({name:"mx_cell_noise_float_2",type:"float",inputs:[{name:"p",type:"vec3"}]}),SB=U(([n])=>{let e=Oe(n).toVar(),t=F(un(e.x)).toVar(),i=F(un(e.y)).toVar(),s=F(un(e.z)).toVar(),r=F(un(e.w)).toVar();return zn(wt(t,i,s,r))}).setLayout({name:"mx_cell_noise_float_3",type:"float",inputs:[{name:"p",type:"vec4"}]}),MB=Fn([vB,bB,TB,SB]),wB=U(([n])=>{let e=N(n).toVar(),t=F(un(e)).toVar();return V(zn(wt(t,F(0))),zn(wt(t,F(1))),zn(wt(t,F(2))))}).setLayout({name:"mx_cell_noise_vec3_0",type:"vec3",inputs:[{name:"p",type:"float"}]}),AB=U(([n])=>{let e=_e(n).toVar(),t=F(un(e.x)).toVar(),i=F(un(e.y)).toVar();return V(zn(wt(t,i,F(0))),zn(wt(t,i,F(1))),zn(wt(t,i,F(2))))}).setLayout({name:"mx_cell_noise_vec3_1",type:"vec3",inputs:[{name:"p",type:"vec2"}]}),EB=U(([n])=>{let e=V(n).toVar(),t=F(un(e.x)).toVar(),i=F(un(e.y)).toVar(),s=F(un(e.z)).toVar();return V(zn(wt(t,i,s,F(0))),zn(wt(t,i,s,F(1))),zn(wt(t,i,s,F(2))))}).setLayout({name:"mx_cell_noise_vec3_2",type:"vec3",inputs:[{name:"p",type:"vec3"}]}),RB=U(([n])=>{let e=Oe(n).toVar(),t=F(un(e.x)).toVar(),i=F(un(e.y)).toVar(),s=F(un(e.z)).toVar(),r=F(un(e.w)).toVar();return V(zn(wt(t,i,s,r,F(0))),zn(wt(t,i,s,r,F(1))),zn(wt(t,i,s,r,F(2))))}).setLayout({name:"mx_cell_noise_vec3_3",type:"vec3",inputs:[{name:"p",type:"vec4"}]}),rf=Fn([wB,AB,EB,RB]),Rd=U(([n,e,t,i])=>{let s=N(i).toVar(),r=N(t).toVar(),o=F(e).toVar(),a=V(n).toVar(),l=N(0).toVar(),c=N(1).toVar();return Ct(o,()=>{l.addAssign(c.mul(ry(a))),c.mulAssign(s),a.mulAssign(r)}),l}).setLayout({name:"mx_fractal_noise_float",type:"float",inputs:[{name:"p",type:"vec3"},{name:"octaves",type:"int"},{name:"lacunarity",type:"float"},{name:"diminish",type:"float"}]}),of=U(([n,e,t,i])=>{let s=N(i).toVar(),r=N(t).toVar(),o=F(e).toVar(),a=V(n).toVar(),l=V(0).toVar(),c=N(1).toVar();return Ct(o,()=>{l.addAssign(c.mul(Wc(a))),c.mulAssign(s),a.mulAssign(r)}),l}).setLayout({name:"mx_fractal_noise_vec3",type:"vec3",inputs:[{name:"p",type:"vec3"},{name:"octaves",type:"int"},{name:"lacunarity",type:"float"},{name:"diminish",type:"float"}]}),CB=U(([n,e,t,i])=>{let s=N(i).toVar(),r=N(t).toVar(),o=F(e).toVar(),a=V(n).toVar();return _e(Rd(a,o,r,s),Rd(a.add(V(F(19),F(193),F(17))),o,r,s))}).setLayout({name:"mx_fractal_noise_vec2",type:"vec2",inputs:[{name:"p",type:"vec3"},{name:"octaves",type:"int"},{name:"lacunarity",type:"float"},{name:"diminish",type:"float"}]}),NB=U(([n,e,t,i])=>{let s=N(i).toVar(),r=N(t).toVar(),o=F(e).toVar(),a=V(n).toVar(),l=V(of(a,o,r,s)).toVar(),c=N(Rd(a.add(V(F(19),F(193),F(17))),o,r,s)).toVar();return Oe(l,c)}).setLayout({name:"mx_fractal_noise_vec4",type:"vec4",inputs:[{name:"p",type:"vec3"},{name:"octaves",type:"int"},{name:"lacunarity",type:"float"},{name:"diminish",type:"float"}]}),PB=U(([n,e,t,i,s,r,o])=>{let a=F(o).toVar(),l=N(r).toVar(),c=F(s).toVar(),u=F(i).toVar(),d=F(t).toVar(),h=F(e).toVar(),f=_e(n).toVar(),m=V(rf(_e(h.add(u),d.add(c)))).toVar(),y=_e(m.x,m.y).toVar();y.subAssign(.5),y.mulAssign(l),y.addAssign(.5);let x=_e(_e(N(h),N(d)).add(y)).toVar(),g=_e(x.sub(f)).toVar();return Ve(a.equal(F(2)),()=>Ft(g.x).add(Ft(g.y))),Ve(a.equal(F(3)),()=>xn(Ft(g.x),Ft(g.y))),qi(g,g)}).setLayout({name:"mx_worley_distance_0",type:"float",inputs:[{name:"p",type:"vec2"},{name:"x",type:"int"},{name:"y",type:"int"},{name:"xoff",type:"int"},{name:"yoff",type:"int"},{name:"jitter",type:"float"},{name:"metric",type:"int"}]}),FB=U(([n,e,t,i,s,r,o,a,l])=>{let c=F(l).toVar(),u=N(a).toVar(),d=F(o).toVar(),h=F(r).toVar(),f=F(s).toVar(),m=F(i).toVar(),y=F(t).toVar(),x=F(e).toVar(),g=V(n).toVar(),w=V(rf(V(x.add(f),y.add(h),m.add(d)))).toVar();w.subAssign(.5),w.mulAssign(u),w.addAssign(.5);let E=V(V(N(x),N(y),N(m)).add(w)).toVar(),b=V(E.sub(g)).toVar();return Ve(c.equal(F(2)),()=>Ft(b.x).add(Ft(b.y)).add(Ft(b.z))),Ve(c.equal(F(3)),()=>xn(Ft(b.x),Ft(b.y),Ft(b.z))),qi(b,b)}).setLayout({name:"mx_worley_distance_1",type:"float",inputs:[{name:"p",type:"vec3"},{name:"x",type:"int"},{name:"y",type:"int"},{name:"z",type:"int"},{name:"xoff",type:"int"},{name:"yoff",type:"int"},{name:"zoff",type:"int"},{name:"jitter",type:"float"},{name:"metric",type:"int"}]}),ja=Fn([PB,FB]),IB=U(([n,e,t])=>{let i=F(t).toVar(),s=N(e).toVar(),r=_e(n).toVar(),o=F().toVar(),a=F().toVar(),l=_e($t(r.x,o),$t(r.y,a)).toVar(),c=N(1e6).toVar();return Ct({start:-1,end:F(1),name:"x",condition:"<="},({x:u})=>{Ct({start:-1,end:F(1),name:"y",condition:"<="},({y:d})=>{let h=N(ja(l,u,d,o,a,s,i)).toVar();c.assign($i(c,h))})}),Ve(i.equal(F(0)),()=>{c.assign(ei(c))}),c}).setLayout({name:"mx_worley_noise_float_0",type:"float",inputs:[{name:"p",type:"vec2"},{name:"jitter",type:"float"},{name:"metric",type:"int"}]}),DB=U(([n,e,t])=>{let i=F(t).toVar(),s=N(e).toVar(),r=_e(n).toVar(),o=F().toVar(),a=F().toVar(),l=_e($t(r.x,o),$t(r.y,a)).toVar(),c=_e(1e6,1e6).toVar();return Ct({start:-1,end:F(1),name:"x",condition:"<="},({x:u})=>{Ct({start:-1,end:F(1),name:"y",condition:"<="},({y:d})=>{let h=N(ja(l,u,d,o,a,s,i)).toVar();Ve(h.lessThan(c.x),()=>{c.y.assign(c.x),c.x.assign(h)}).ElseIf(h.lessThan(c.y),()=>{c.y.assign(h)})})}),Ve(i.equal(F(0)),()=>{c.assign(ei(c))}),c}).setLayout({name:"mx_worley_noise_vec2_0",type:"vec2",inputs:[{name:"p",type:"vec2"},{name:"jitter",type:"float"},{name:"metric",type:"int"}]}),LB=U(([n,e,t])=>{let i=F(t).toVar(),s=N(e).toVar(),r=_e(n).toVar(),o=F().toVar(),a=F().toVar(),l=_e($t(r.x,o),$t(r.y,a)).toVar(),c=V(1e6,1e6,1e6).toVar();return Ct({start:-1,end:F(1),name:"x",condition:"<="},({x:u})=>{Ct({start:-1,end:F(1),name:"y",condition:"<="},({y:d})=>{let h=N(ja(l,u,d,o,a,s,i)).toVar();Ve(h.lessThan(c.x),()=>{c.z.assign(c.y),c.y.assign(c.x),c.x.assign(h)}).ElseIf(h.lessThan(c.y),()=>{c.z.assign(c.y),c.y.assign(h)}).ElseIf(h.lessThan(c.z),()=>{c.z.assign(h)})})}),Ve(i.equal(F(0)),()=>{c.assign(ei(c))}),c}).setLayout({name:"mx_worley_noise_vec3_0",type:"vec3",inputs:[{name:"p",type:"vec2"},{name:"jitter",type:"float"},{name:"metric",type:"int"}]}),UB=U(([n,e,t])=>{let i=F(t).toVar(),s=N(e).toVar(),r=V(n).toVar(),o=F().toVar(),a=F().toVar(),l=F().toVar(),c=V($t(r.x,o),$t(r.y,a),$t(r.z,l)).toVar(),u=N(1e6).toVar();return Ct({start:-1,end:F(1),name:"x",condition:"<="},({x:d})=>{Ct({start:-1,end:F(1),name:"y",condition:"<="},({y:h})=>{Ct({start:-1,end:F(1),name:"z",condition:"<="},({z:f})=>{let m=N(ja(c,d,h,f,o,a,l,s,i)).toVar();u.assign($i(u,m))})})}),Ve(i.equal(F(0)),()=>{u.assign(ei(u))}),u}).setLayout({name:"mx_worley_noise_float_1",type:"float",inputs:[{name:"p",type:"vec3"},{name:"jitter",type:"float"},{name:"metric",type:"int"}]}),BB=Fn([IB,UB]),OB=U(([n,e,t])=>{let i=F(t).toVar(),s=N(e).toVar(),r=V(n).toVar(),o=F().toVar(),a=F().toVar(),l=F().toVar(),c=V($t(r.x,o),$t(r.y,a),$t(r.z,l)).toVar(),u=_e(1e6,1e6).toVar();return Ct({start:-1,end:F(1),name:"x",condition:"<="},({x:d})=>{Ct({start:-1,end:F(1),name:"y",condition:"<="},({y:h})=>{Ct({start:-1,end:F(1),name:"z",condition:"<="},({z:f})=>{let m=N(ja(c,d,h,f,o,a,l,s,i)).toVar();Ve(m.lessThan(u.x),()=>{u.y.assign(u.x),u.x.assign(m)}).ElseIf(m.lessThan(u.y),()=>{u.y.assign(m)})})})}),Ve(i.equal(F(0)),()=>{u.assign(ei(u))}),u}).setLayout({name:"mx_worley_noise_vec2_1",type:"vec2",inputs:[{name:"p",type:"vec3"},{name:"jitter",type:"float"},{name:"metric",type:"int"}]}),VB=Fn([DB,OB]),kB=U(([n,e,t])=>{let i=F(t).toVar(),s=N(e).toVar(),r=V(n).toVar(),o=F().toVar(),a=F().toVar(),l=F().toVar(),c=V($t(r.x,o),$t(r.y,a),$t(r.z,l)).toVar(),u=V(1e6,1e6,1e6).toVar();return Ct({start:-1,end:F(1),name:"x",condition:"<="},({x:d})=>{Ct({start:-1,end:F(1),name:"y",condition:"<="},({y:h})=>{Ct({start:-1,end:F(1),name:"z",condition:"<="},({z:f})=>{let m=N(ja(c,d,h,f,o,a,l,s,i)).toVar();Ve(m.lessThan(u.x),()=>{u.z.assign(u.y),u.y.assign(u.x),u.x.assign(m)}).ElseIf(m.lessThan(u.y),()=>{u.z.assign(u.y),u.y.assign(m)}).ElseIf(m.lessThan(u.z),()=>{u.z.assign(m)})})})}),Ve(i.equal(F(0)),()=>{u.assign(ei(u))}),u}).setLayout({name:"mx_worley_noise_vec3_1",type:"vec3",inputs:[{name:"p",type:"vec3"},{name:"jitter",type:"float"},{name:"metric",type:"int"}]}),oy=Fn([LB,kB]),zB=U(([n,e,t,i,s,r,o,a,l,c,u])=>{let d=F(n).toVar(),h=_e(e).toVar(),f=_e(t).toVar(),m=_e(i).toVar(),y=N(s).toVar(),x=N(r).toVar(),g=N(o).toVar(),w=Ai(a).toVar(),E=F(l).toVar(),b=N(c).toVar(),A=N(u).toVar(),S=h.mul(f).add(m),R=N(0).toVar();return Ve(d.equal(F(0)),()=>{R.assign(Wc(S))}),Ve(d.equal(F(1)),()=>{R.assign(rf(S))}),Ve(d.equal(F(2)),()=>{R.assign(oy(S,y,F(0)))}),Ve(d.equal(F(3)),()=>{R.assign(of(V(S,0),E,b,A))}),R.assign(R.mul(g.sub(x)).add(x)),Ve(w,()=>{R.assign(Is(R,x,g))}),R}).setLayout({name:"mx_unifiednoise2d",type:"float",inputs:[{name:"noiseType",type:"int"},{name:"texcoord",type:"vec2"},{name:"freq",type:"vec2"},{name:"offset",type:"vec2"},{name:"jitter",type:"float"},{name:"outmin",type:"float"},{name:"outmax",type:"float"},{name:"clampoutput",type:"bool"},{name:"octaves",type:"int"},{name:"lacunarity",type:"float"},{name:"diminish",type:"float"}]}),GB=U(([n,e,t,i,s,r,o,a,l,c,u])=>{let d=F(n).toVar(),h=V(e).toVar(),f=V(t).toVar(),m=V(i).toVar(),y=N(s).toVar(),x=N(r).toVar(),g=N(o).toVar(),w=Ai(a).toVar(),E=F(l).toVar(),b=N(c).toVar(),A=N(u).toVar(),S=h.mul(f).add(m),R=N(0).toVar();return Ve(d.equal(F(0)),()=>{R.assign(Wc(S))}),Ve(d.equal(F(1)),()=>{R.assign(rf(S))}),Ve(d.equal(F(2)),()=>{R.assign(oy(S,y,F(0)))}),Ve(d.equal(F(3)),()=>{R.assign(of(S,E,b,A))}),R.assign(R.mul(g.sub(x)).add(x)),Ve(w,()=>{R.assign(Is(R,x,g))}),R}).setLayout({name:"mx_unifiednoise3d",type:"float",inputs:[{name:"noiseType",type:"int"},{name:"position",type:"vec3"},{name:"freq",type:"vec3"},{name:"offset",type:"vec3"},{name:"jitter",type:"float"},{name:"outmin",type:"float"},{name:"outmax",type:"float"},{name:"clampoutput",type:"bool"},{name:"octaves",type:"int"},{name:"lacunarity",type:"float"},{name:"diminish",type:"float"}]}),HB=U(([n])=>{let e=n.y,t=n.z,i=V().toVar();return Ve(e.lessThan(1e-4),()=>{i.assign(V(t,t,t))}).Else(()=>{let s=n.x;s=s.sub(Ns(s)).mul(6).toVar();let r=F(b0(s)),o=s.sub(N(r)),a=t.mul(e.oneMinus()),l=t.mul(e.mul(o).oneMinus()),c=t.mul(e.mul(o.oneMinus()).oneMinus());Ve(r.equal(F(0)),()=>{i.assign(V(t,c,a))}).ElseIf(r.equal(F(1)),()=>{i.assign(V(l,t,a))}).ElseIf(r.equal(F(2)),()=>{i.assign(V(a,t,c))}).ElseIf(r.equal(F(3)),()=>{i.assign(V(a,l,t))}).ElseIf(r.equal(F(4)),()=>{i.assign(V(c,a,t))}).Else(()=>{i.assign(V(t,a,l))})}),i}).setLayout({name:"mx_hsvtorgb",type:"vec3",inputs:[{name:"hsv",type:"vec3"}]}),WB=U(([n])=>{let e=V(n).toVar(),t=N(e.x).toVar(),i=N(e.y).toVar(),s=N(e.z).toVar(),r=N($i(t,$i(i,s))).toVar(),o=N(xn(t,xn(i,s))).toVar(),a=N(o.sub(r)).toVar(),l=N().toVar(),c=N().toVar(),u=N().toVar();return u.assign(o),Ve(o.greaterThan(0),()=>{c.assign(a.div(o))}).Else(()=>{c.assign(0)}),Ve(c.lessThanEqual(0),()=>{l.assign(0)}).Else(()=>{Ve(t.greaterThanEqual(o),()=>{l.assign(i.sub(s).div(a))}).ElseIf(i.greaterThanEqual(o),()=>{l.assign(hn(2,s.sub(t).div(a)))}).Else(()=>{l.assign(hn(4,t.sub(i).div(a)))}),l.mulAssign(1/6),Ve(l.lessThan(0),()=>{l.addAssign(1)})}),V(l,c,u)}).setLayout({name:"mx_rgbtohsv",type:"vec3",inputs:[{name:"c",type:"vec3"}]}),$B=U(([n])=>{let e=V(n).toVar(),t=c0(d0(e,V(.04045))).toVar(),i=V(e.div(12.92)).toVar(),s=V(Gi(xn(e.add(V(.055)),V(0)).div(1.055),V(2.4))).toVar();return Ut(i,s,t)}).setLayout({name:"mx_srgb_texture_to_lin_rec709",type:"vec3",inputs:[{name:"color",type:"vec3"}]}),pw=(n,e)=>{n=N(n),e=N(e);let t=_e(e.dFdx(),e.dFdy()).length().mul(.7071067811865476);return Ds(n.sub(t),n.add(t),e)},mw=(n,e,t,i)=>Ut(n,e,t[i].clamp()),qB=(n,e,t=Mt())=>mw(n,e,t,"x"),XB=(n,e,t=Mt())=>mw(n,e,t,"y"),YB=(n,e,t,i,s=Mt())=>{let r=s.x.clamp(),o=s.y.clamp(),a=Ut(n,e,r),l=Ut(t,i,r);return Ut(a,l,o)},gw=(n,e,t,i,s)=>Ut(n,e,pw(t,i[s])),jB=(n,e,t,i=Mt())=>gw(n,e,t,i,"x"),ZB=(n,e,t,i=Mt())=>gw(n,e,t,i,"y"),KB=(n=1,e=0,t=Mt())=>t.mul(n).add(e),JB=(n,e=1)=>(n=N(n),n.abs().pow(e).mul(n.sign())),QB=(n,e=1,t=.5)=>N(n).sub(t).mul(e).add(t),eO=(n=Mt(),e=1,t=0)=>ry(n.convert("vec2|vec3")).mul(e).add(t),tO=(n=Mt(),e=1,t=0)=>Wc(n.convert("vec2|vec3")).mul(e).add(t),nO=(n=Mt(),e=1,t=0)=>(n=n.convert("vec2|vec3"),Oe(Wc(n),ry(n.add(_e(19,73)))).mul(e).add(t)),iO=(n,e=Mt(),t=_e(1,1),i=_e(0,0),s=1,r=0,o=1,a=!1,l=1,c=2,u=.5)=>zB(n,e.convert("vec2|vec3"),t,i,s,r,o,a,l,c,u),sO=(n,e=Mt(),t=_e(1,1),i=_e(0,0),s=1,r=0,o=1,a=!1,l=1,c=2,u=.5)=>GB(n,e.convert("vec2|vec3"),t,i,s,r,o,a,l,c,u),rO=(n=Mt(),e=1)=>BB(n.convert("vec2|vec3"),e,F(1)),oO=(n=Mt(),e=1)=>VB(n.convert("vec2|vec3"),e,F(1)),aO=(n=Mt(),e=1)=>oy(n.convert("vec2|vec3"),e,F(1)),lO=(n=Mt())=>MB(n.convert("vec2|vec3")),cO=(n=Mt(),e=3,t=2,i=.5,s=1)=>Rd(n,F(e),t,i).mul(s),uO=(n=Mt(),e=3,t=2,i=.5,s=1)=>CB(n,F(e),t,i).mul(s),hO=(n=Mt(),e=3,t=2,i=.5,s=1)=>of(n,F(e),t,i).mul(s),dO=(n=Mt(),e=3,t=2,i=.5,s=1)=>NB(n,F(e),t,i).mul(s),fO=(n,e=N(0))=>hn(n,e),pO=(n,e=N(0))=>_t(n,e),mO=(n,e=N(1))=>et(n,e),gO=(n,e=N(1))=>Fs(n,e),xO=(n,e=N(1))=>Gd(n,e),yO=(n,e=N(1))=>Gi(n,e),_O=(n=N(0),e=N(1))=>g0(n,e),vO=()=>Ya,bO=()=>$M,TO=(n,e=N(1))=>_t(e,n),SO=(n,e,t,i)=>n.greaterThan(e).mix(t,i),MO=(n,e,t,i)=>n.greaterThanEqual(e).mix(t,i),wO=(n,e,t,i)=>n.equal(e).mix(t,i),AO=(n,e=null)=>{if(typeof e=="string"){let t={x:0,r:0,y:1,g:1,z:2,b:2,w:3,a:3},i=e.replace(/^out/,"").toLowerCase();if(t[i]!==void 0)return n.element(t[i])}if(typeof e=="number")return n.element(e);if(typeof e=="string"&&e.length===1){let t={x:0,r:0,y:1,g:1,z:2,b:2,w:3,a:3};if(t[e]!==void 0)return n.element(t[e])}return n},EO=(n,e=_e(.5,.5),t=_e(1,1),i=N(0),s=_e(0,0))=>{let r=n;if(e&&(r=r.sub(e)),t&&(r=r.mul(t)),i){let o=i.mul(Math.PI/180),a=o.cos(),l=o.sin();r=_e(r.x.mul(a).sub(r.y.mul(l)),r.x.mul(l).add(r.y.mul(a)))}return e&&(r=r.add(e)),s&&(r=r.add(s)),r},RO=(n,e)=>{n=_e(n),e=N(e);let t=e.mul(Math.PI/180);return K0(n,t)},CO=(n,e,t)=>{n=V(n),e=N(e),t=V(t);let i=e.mul(Math.PI/180),s=t.normalize(),r=i.cos(),o=i.sin(),a=N(1).sub(r);return n.mul(r).add(s.cross(n).mul(o)).add(s.mul(s.dot(n)).mul(a))},NO=(n,e)=>(n=V(n),e=N(e),W0(n,e)),PO=U(([n,e,t])=>{let i=di(n).toVar(),s=_t(N(.5).mul(e.sub(t)),bo).div(i).toVar(),r=_t(N(-.5).mul(e.sub(t)),bo).div(i).toVar(),o=V().toVar();o.x=i.x.greaterThan(N(0)).select(s.x,r.x),o.y=i.y.greaterThan(N(0)).select(s.y,r.y),o.z=i.z.greaterThan(N(0)).select(s.z,r.z);let a=$i(o.x,o.y,o.z).toVar();return bo.add(i.mul(a)).toVar().sub(t)}),FO=U(([n,e])=>{let t=n.x,i=n.y,s=n.z,r=e.element(0).mul(.886227);return r=r.add(e.element(1).mul(2*.511664).mul(i)),r=r.add(e.element(2).mul(2*.511664).mul(s)),r=r.add(e.element(3).mul(2*.511664).mul(t)),r=r.add(e.element(4).mul(2*.429043).mul(t).mul(i)),r=r.add(e.element(5).mul(2*.429043).mul(i).mul(s)),r=r.add(e.element(6).mul(s.mul(s).mul(.743125).sub(.247708))),r=r.add(e.element(7).mul(2*.429043).mul(t).mul(s)),r=r.add(e.element(8).mul(.429043).mul(et(t,t).sub(et(i,i)))),r}),p=Object.freeze({__proto__:null,BRDF_GGX:gI,BRDF_Lambert:hI,BasicPointShadowFilter:ow,BasicShadowFilter:QM,Break:yM,Const:nS,Continue:KF,DFGLUT:yI,D_GGX:PM,Discard:xS,EPSILON:f0,F_Schlick:RM,Fn:U,HALF_PI:mP,INFINITY:dP,If:Ve,Loop:Ct,NodeAccess:Cs,NodeShaderStage:Na,NodeType:w3,NodeUpdateType:xt,OnBeforeFrameUpdate:$F,OnBeforeMaterialUpdate:WF,OnBeforeObjectUpdate:HF,OnFrameUpdate:uM,OnMaterialUpdate:GF,OnObjectUpdate:zc,PCFShadowFilter:ew,PCFSoftShadowFilter:tw,PI:od,PI2:fP,PointShadowFilter:aw,Return:wP,Schlick_to_F0:_I,ShaderNode:Ia,Stack:Vd,Switch:G3,TBNViewMatrix:H0,TWO_PI:pP,VSMShadowFilter:nw,V_GGX_SmithCorrelated:NM,Var:tS,VarIntent:iS,abs:Ft,acesFilmicToneMapping:pL,acos:ET,acosh:RT,add:hn,addMethodChaining:J,addNodeElement:AP,agxToneMapping:yL,all:gT,alphaT:cg,ambientOcclusion:hg,and:nT,anisotropy:$b,anisotropyB:Da,anisotropyT:Jh,any:xT,append:W3,array:Yb,asin:wT,asinh:AT,assign:jb,atan:g0,atanh:CT,atomicAdd:GL,atomicAnd:qL,atomicFunc:Os,atomicLoad:kL,atomicMax:WL,atomicMin:$L,atomicOr:XL,atomicStore:zL,atomicSub:HL,atomicXor:YL,attenuationColor:lP,attenuationDistance:aP,attribute:Hi,attributeArray:LD,backgroundBlurriness:OD,backgroundIntensity:VD,backgroundRotation:kD,batch:pM,batchColor:q0,bentNormalView:dF,billboarding:SD,bitAnd:oT,bitNot:aT,bitOr:lT,bitXor:cT,bitangentGeometry:lF,bitangentLocal:cF,bitangentView:YS,bitangentWorld:uF,bitcast:HM,blendBurn:YD,blendColor:JD,blendDodge:jD,blendOverlay:KD,blendScreen:ZD,blur:BM,bool:Ai,buffer:$a,bufferAttribute:N0,builtin:Hr,builtinAOContext:QT,builtinShadowContext:JT,bumpMap:W0,bvec2:Vb,bvec3:c0,bvec4:kb,bypass:mS,cache:pS,call:Zb,cameraFar:Dr,cameraIndex:Wr,cameraNear:Ir,cameraNormalMatrix:DP,cameraPosition:LP,cameraProjectionMatrix:ss,cameraProjectionMatrixInverse:wS,cameraViewMatrix:Lo,cameraViewport:UP,cameraWorldMatrix:qd,cbrt:$T,cdl:iL,ceil:Hd,checker:jU,cineonToneMapping:dL,clamp:Is,clearcoat:X3,clearcoatNormalView:FS,clearcoatRoughness:Y3,clipSpace:RS,code:nf,color:Ob,colorSpaceToWorking:C0,colorToDirection:pF,compute:fS,computeKernel:F0,computeSkinning:ZF,context:Gr,convert:Gb,convertColorSpace:_P,convertToTexture:PD,cos:ns,cosh:TT,countLeadingZeros:eD,countOneBits:tD,countTrailingZeros:QI,cross:ir,cubeTexture:zi,cubeTextureBase:G0,dFdx:_0,dFdy:v0,dashSize:Qh,debug:vS,decrement:mT,decrementBefore:fT,defaultBuildStages:A3,defaultShaderStages:Fb,defined:Oa,degrees:_T,deltaTime:mD,densityFogFactor:AL,depth:Z0,depthPass:lL,determinant:DT,difference:OT,diffuseColor:Jn,diffuseContribution:$3,directPointLight:YU,directionToColor:fF,directionToFaceDirection:KP,dispersion:cP,disposeShadowMaterial:sw,distance:BT,div:Fs,dot:qi,drawIndex:dS,dynamicBufferAttribute:bP,element:zb,emissive:lg,equal:Kb,equirectDirection:tx,equirectUV:EM,exp:vT,exp2:Va,exponentialHeightFogFactor:EL,expression:Mi,faceDirection:O0,faceForward:w0,faceforward:gP,float:N,floatBitsToInt:ZI,floatBitsToUint:WM,floor:Ns,fog:RL,fract:os,frameGroup:uP,frameId:$M,frontFacing:NS,fwidth:T0,gain:iD,gapSize:ug,getConstNodeType:Ub,getCurrentStack:Bb,getDirection:LM,getDistanceAttenuation:lw,getGeometryRoughness:CM,getNormalFromDepth:ID,getParallaxCorrectNormal:PO,getRoughness:dI,getScreenPosition:FD,getShIrradianceAt:FO,getShadowMaterial:iw,getShadowRenderObjectFunction:rw,getTextureIndex:zM,getViewPosition:Fa,ggxConvolution:OM,globalId:FL,glsl:TL,glslFn:SL,grayscale:QD,greaterThan:d0,greaterThanEqual:tT,hash:nD,highpModelNormalViewMatrix:ZP,highpModelViewMatrix:jP,hue:nL,increment:pT,incrementBefore:dT,inspector:bS,instance:dM,instanceColor:$0,instanceIndex:rs,instancedArray:UD,instancedBufferAttribute:$d,instancedDynamicBufferAttribute:P0,instancedMesh:fM,int:F,intBitsToFloat:KI,interleavedGradientNoise:J0,inverse:LT,inverseSqrt:m0,inversesqrt:xP,invocationLocalIndex:MP,invocationSubgroupIndex:SP,ior:sP,iridescence:Wb,iridescenceIOR:K3,iridescenceThickness:J3,isolate:I0,ivec2:qt,ivec3:l0,ivec4:u0,js:vL,label:eS,length:ad,lengthSq:S0,lessThan:Qb,lessThanEqual:eT,lightPosition:KM,lightProjectionUV:vU,lightShadowMatrix:iy,lightTargetDirection:TU,lightTargetPosition:JM,lightViewPosition:bU,lightingContext:vM,lights:RU,linearDepth:md,linearToneMapping:uL,localId:IL,log:p0,log2:tr,logarithmicDepthToViewZ:iI,luminance:ey,mat2:kd,mat3:Ei,mat4:Br,matcapUV:GI,materialAO:lM,materialAlphaTest:JS,materialAnisotropy:PF,materialAnisotropyVector:Pa,materialAttenuationColor:VF,materialAttenuationDistance:OF,materialClearcoat:wF,materialClearcoatNormal:EF,materialClearcoatRoughness:AF,materialColor:QS,materialDispersion:zF,materialEmissive:eM,materialEnvIntensity:nF,materialEnvRotation:ud,materialIOR:BF,materialIridescence:FF,materialIridescenceIOR:IF,materialIridescenceThickness:DF,materialLightMap:aM,materialLineDashOffset:oM,materialLineDashSize:sM,materialLineGapSize:rM,materialLineScale:iM,materialLineWidth:hd,materialMetalness:MF,materialNormal:nM,materialOpacity:tM,materialPointSize:kF,materialReference:yo,materialReflectivity:TF,materialRefractionRatio:IS,materialRotation:RF,materialRoughness:SF,materialSheen:CF,materialSheenRoughness:NF,materialShininess:xF,materialSpecular:yF,materialSpecularColor:vF,materialSpecularIntensity:_F,materialSpecularStrength:bF,materialThickness:UF,materialTransmission:LF,max:xn,maxMipLevel:U0,mediumpModelViewMatrix:ES,metalness:q3,min:$i,mix:Ut,mixElement:YT,mod:Gd,modelDirection:HP,modelNormalMatrix:AS,modelPosition:WP,modelRadius:XP,modelScale:$P,modelViewMatrix:Ao,modelViewPosition:qP,modelViewProjection:cM,modelWorldMatrix:er,modelWorldMatrixInverse:YP,morphReference:_M,mrt:GM,mul:et,mx_aastep:pw,mx_add:fO,mx_atan2:_O,mx_cell_noise_float:lO,mx_contrast:QB,mx_divide:gO,mx_fractal_noise_float:cO,mx_fractal_noise_vec2:uO,mx_fractal_noise_vec3:hO,mx_fractal_noise_vec4:dO,mx_frame:bO,mx_heighttonormal:NO,mx_hsvtorgb:HB,mx_ifequal:wO,mx_ifgreater:SO,mx_ifgreatereq:MO,mx_invert:TO,mx_modulo:xO,mx_multiply:mO,mx_noise_float:eO,mx_noise_vec3:tO,mx_noise_vec4:nO,mx_place2d:EO,mx_power:yO,mx_ramp4:YB,mx_ramplr:qB,mx_ramptb:XB,mx_rgbtohsv:WB,mx_rotate2d:RO,mx_rotate3d:CO,mx_safepower:JB,mx_separate:AO,mx_splitlr:jB,mx_splittb:ZB,mx_srgb_texture_to_lin_rec709:$B,mx_subtract:pO,mx_timer:vO,mx_transform_uv:KB,mx_unifiednoise2d:iO,mx_unifiednoise3d:sO,mx_worley_noise_float:rO,mx_worley_noise_vec2:oO,mx_worley_noise_vec3:aO,negate:y0,negateOnBackSide:qa,neutralToneMapping:_L,nodeArray:vo,nodeImmutable:fe,nodeObject:Ie,nodeObjectIntent:Cc,nodeObjects:Od,nodeProxy:ht,nodeProxyConstructor:o0,nodeProxyIntent:ce,normalFlat:PS,normalGeometry:V0,normalLocal:Gn,normalMap:Gg,normalView:Rn,normalViewGeometry:Uc,normalWorld:Xd,normalWorldGeometry:JP,normalize:di,not:sT,notEqual:Jb,numWorkgroups:NL,objectDirection:BP,objectGroup:Xb,objectPosition:VP,objectRadius:GP,objectScale:kP,objectViewPosition:zP,objectWorldMatrix:OP,oneMinus:NT,or:iT,orthographicDepthToViewZ:TM,oscSawtooth:_D,oscSine:gD,oscSquare:xD,oscTriangle:yD,output:La,outputStruct:XI,overloadingFn:Fn,overrideNode:VM,overrideNodes:kM,packHalf2x16:lD,packNormalToRGB:ZS,packSnorm2x16:oD,packUnorm2x16:aD,parabola:px,parallaxDirection:jS,parallaxUV:hF,parameter:HI,pass:oL,passTexture:aL,pcurve:sD,perspectiveDepthToViewZ:Kd,pmremTexture:zI,pointShadow:XU,pointUV:BD,pointWidth:iP,positionGeometry:hi,positionLocal:tn,positionPrevious:Eo,positionView:Tn,positionViewDirection:wi,positionWorld:bo,positionWorldDirection:CS,posterize:sL,pow:Gi,pow2:VT,pow3:kT,pow4:zT,premultiplyAlpha:L0,property:sr,quadBroadcast:_U,quadSwapDiagonal:fU,quadSwapX:hU,quadSwapY:dU,radians:yT,rand:XT,range:CL,rangeFogFactor:wL,reciprocal:FT,reference:cn,referenceBuffer:VS,reflect:UT,reflectVector:US,reflectView:DS,reflector:RD,refract:qT,refractVector:BS,refractView:LS,reinhardToneMapping:hL,remap:D0,remapClamp:gS,renderGroup:it,renderOutput:_S,rendererReference:lS,replaceDefaultUV:vD,rotate:K0,rotateUV:bD,roughness:Hb,round:PT,rtt:XM,sRGBTransferEOTF:rS,sRGBTransferOETF:oS,sample:DD,sampler:NP,samplerComparison:PP,saturate:M0,saturation:eL,screenCoordinate:Do,screenDPR:TS,screenSize:ka,screenUV:Io,select:kn,setCurrentStack:ag,setName:A0,shaderStages:E3,shadow:kU,shadowPositionWorld:sy,shapeCircle:ZU,sharedUniformGroup:zd,sheen:j3,sheenRoughness:Z3,shiftLeft:uT,shiftRight:hT,shininess:nP,sign:x0,sin:Qn,sinc:rD,sinh:bT,skinning:xM,smoothstep:Ds,smoothstepElement:jT,specularColor:Q3,specularColorBlended:eP,specularF90:tP,spherizeUV:TD,split:H3,spritesheetUV:wD,sqrt:ei,stack:WI,step:Mo,stepElement:ZT,storage:Or,storageBarrier:UL,storageTexture:YM,storageTexture3D:GD,struct:qI,sub:_t,subBuild:Ua,subgroupAdd:KL,subgroupAll:lU,subgroupAnd:iU,subgroupAny:cU,subgroupBallot:ZL,subgroupBroadcast:pU,subgroupBroadcastFirst:uU,subgroupElect:jL,subgroupExclusiveAdd:QL,subgroupExclusiveMul:nU,subgroupInclusiveAdd:JL,subgroupInclusiveMul:tU,subgroupIndex:TP,subgroupMax:aU,subgroupMin:oU,subgroupMul:eU,subgroupOr:sU,subgroupShuffle:mU,subgroupShuffleDown:yU,subgroupShuffleUp:xU,subgroupShuffleXor:gU,subgroupSize:DL,subgroupXor:rU,tan:ST,tangentGeometry:Yd,tangentLocal:kr,tangentView:jd,tangentWorld:XS,tanh:MT,texture:Xt,texture3D:Q0,texture3DLevel:$D,texture3DLoad:WD,textureBarrier:BL,textureBicubic:vI,textureBicubicLevel:DM,textureCubeUV:UM,textureLevel:CP,textureLoad:en,textureSize:wo,textureStore:zD,thickness:oP,time:Ya,toneMapping:cS,toneMappingExposure:uS,toonOutlinePass:cL,transformDirection:GT,transformNormal:k0,transformNormalByInverseViewMatrix:WT,transformNormalByViewMatrix:HT,transformNormalToView:z0,transformedClearcoatNormalView:tF,transformedNormalView:QP,transformedNormalWorld:eF,transmission:rP,transpose:IT,triNoise3D:fD,triplanarTexture:AD,triplanarTextures:qM,trunc:b0,uint:oe,uintBitsToFloat:JI,uniform:$e,uniformArray:Vn,uniformCubeTexture:iF,uniformFlow:KT,uniformGroup:qb,uniformTexture:RP,unpackHalf2x16:hD,unpackNormal:kg,unpackRGBToNormal:KS,unpackSnorm2x16:cD,unpackUnorm2x16:uD,unpremultiplyAlpha:yS,userData:qD,uv:Mt,uvec2:a0,uvec3:No,uvec4:h0,varying:Fo,varyingProperty:Po,vec2:_e,vec3:V,vec4:Oe,vectorComponents:Wa,velocity:XD,vertexColor:wM,vertexIndex:hS,vertexStage:sS,vibrance:tL,viewZToLogarithmicDepth:Jd,viewZToOrthographicDepth:To,viewZToPerspectiveDepth:j0,viewZToReversedOrthographicDepth:nI,viewZToReversedPerspectiveDepth:SM,viewport:Ba,viewportCoordinate:MS,viewportDepthTexture:Y0,viewportLinearDepth:sI,viewportMipTexture:bM,viewportOpaqueMipTexture:tI,viewportResolution:IP,viewportSafeUV:MD,viewportSharedTexture:rL,viewportSize:SS,viewportTexture:QF,viewportUV:FP,vogelDiskSample:is,wgsl:bL,wgslFn:ML,workgroupArray:OL,workgroupBarrier:LL,workgroupId:PL,workingToColorSpace:aS,xor:rT}),Vx=class{constructor(e,t,i=null,s="",r=!1){this.type=e,this.name=t,this.count=i,this.qualifier=s,this.isConst=r}};Vx.isNodeFunctionInput=!0;kx=class{constructor(e,t,i="",s=""){this.type=e,this.inputs=t,this.name=i,this.precision=s}getCode(){xe("Abstract function.")}};kx.isNodeFunction=!0;D4={[Pi]:Qt,[Qt]:Pi,[Bn]:Bn},L4={bitcast_int_uint:new Lt("uint tsl_bitcast_int_to_uint ( int x ) { return floatBitsToUint( intBitsToFloat ( x ) ); }"),bitcast_uint_int:new Lt("uint tsl_bitcast_uint_to_int ( uint x ) { return floatBitsToInt( uintBitsToFloat ( x ) ); }"),textureGather:new Lt(`
vec4 tsl_textureGather( const int comp, sampler2D map, vec2 coord, ivec2 offset, bool flipY ) {
	if ( flipY ) offset.y = - offset.y;
	vec2 size = vec2( textureSize( map, 0 ) );
	vec2 st = floor( coord * size + vec2( offset ) - 0.5 );
	vec4 ij = vec4( st + 0.5, st + 1.5 ) / size.xyxy;
	vec4 ret = vec4(
		textureLod( map, ij.xw, 0.0 )[ comp ],
		textureLod( map, ij.zw, 0.0 )[ comp ],
		textureLod( map, ij.zy, 0.0 )[ comp ],
		textureLod( map, ij.xy, 0.0 )[ comp ]
	);
	return flipY ? ret.wzyx : ret;
}
`),textureGatherArray:new Lt(`
vec4 tsl_textureGather_array( const int comp, sampler2DArray map, vec3 coord, ivec2 offset, bool flipY ) {
	if ( flipY ) offset.y = - offset.y;
	vec2 size = vec2( textureSize( map, 0 ).xy );
	vec2 st = floor( coord.xy * size + vec2( offset ) - 0.5 );
	vec4 ij = vec4( st + 0.5, st + 1.5 ) / size.xyxy;
	vec4 ret = vec4(
		textureLod( map, vec3( ij.xw, coord.z ), 0.0 )[ comp ],
		textureLod( map, vec3( ij.zw, coord.z ), 0.0 )[ comp ],
		textureLod( map, vec3( ij.zy, coord.z ), 0.0 )[ comp ],
		textureLod( map, vec3( ij.xy, coord.z ), 0.0 )[ comp ]
	);
	return flipY ? ret.wzyx : ret;
}
`),textureGatherCompare:new Lt(`
vec4 tsl_textureGatherCompare( sampler2DShadow map, vec2 coord, ivec2 offset, float ref, bool flipY ) {
	if ( flipY ) offset.y = - offset.y;
	vec2 size = vec2( textureSize( map, 0 ) );
	vec2 st = floor( coord * size + vec2( offset ) - 0.5 );
	vec4 ij = vec4( st + 0.5, st + 1.5 ) / size.xyxy;
	vec4 ret = vec4(
		textureLod( map, vec3( ij.xw, ref ), 0.0 ),
		textureLod( map, vec3( ij.zw, ref ), 0.0 ),
		textureLod( map, vec3( ij.zy, ref ), 0.0 ),
		textureLod( map, vec3( ij.xy, ref ), 0.0 )
	);
	return flipY ? ret.wzyx : ret;
}
`),textureGatherCompareArray:new Lt(`
vec4 tsl_textureGatherCompare_array( sampler2DArrayShadow map, vec3 coord, ivec2 offset, float ref, bool flipY ) {
	if ( flipY ) offset.y = - offset.y;
	vec2 size = vec2( textureSize( map, 0 ).xy );
	vec2 st = floor( coord.xy * size + vec2( offset ) - 0.5 );
	vec4 ij = vec4( st + 0.5, st + 1.5 ) / size.xyxy;
	vec4 ret = vec4(
		texture( map, vec4( ij.xw, coord.z, ref ) ),
		texture( map, vec4( ij.zw, coord.z, ref ) ),
		texture( map, vec4( ij.zy, coord.z, ref ) ),
		texture( map, vec4( ij.xy, coord.z, ref ) )
	);
	return flipY ? ret.wzyx : ret;
}
`)},Zm=typeof self<"u"&&self.GPUShaderStage?self.GPUShaderStage:{VERTEX:1,FRAGMENT:2,COMPUTE:4},Cd=class{constructor(){this.label="",this.layout=null,this.entries=[]}reset(){this.label="",this.layout=null,this.entries.length=0}},zr=class{constructor(){this.label="",this.size=0,this.usage=0,this.mappedAtCreation=!1}reset(){this.label="",this.size=0,this.usage=0,this.mappedAtCreation=!1}},Co=class{constructor(){this.label=""}reset(){this.label=""}},Nd=class{constructor(){this.label="",this.colorFormats=null,this.depthStencilFormat=void 0,this.sampleCount=1,this.depthReadOnly=!1,this.stencilReadOnly=!1}reset(){this.label="",this.colorFormats=null,this.depthStencilFormat=void 0,this.sampleCount=1,this.depthReadOnly=!1,this.stencilReadOnly=!1}},zx=class{constructor(){this.view=null,this.depthSlice=void 0,this.resolveTarget=void 0,this.clearValue=void 0,this.loadOp=void 0,this.storeOp=void 0}reset(){this.view=null,this.depthSlice=void 0,this.resolveTarget=void 0,this.clearValue=void 0,this.loadOp=void 0,this.storeOp=void 0}},Gx=class{constructor(){this.label="",this.colorAttachments=[],this.depthStencilAttachment=void 0,this.occlusionQuerySet=void 0,this.timestampWrites=void 0,this.maxDrawCount=5e7}reset(){this.label="",this.colorAttachments.length=0,this.depthStencilAttachment=void 0,this.occlusionQuerySet=void 0,this.timestampWrites=void 0,this.maxDrawCount=5e7}},Pd=class{constructor(){this.label="",this.layout=null,this.vertex=null,this.primitive={},this.depthStencil=void 0,this.multisample=new Hx,this.fragment=null}reset(){this.label="",this.layout=null,this.vertex=null,this.primitive={},this.depthStencil=void 0,this.multisample.reset(),this.fragment=null}},Hx=class{constructor(){this.count=1,this.mask=4294967295,this.alphaToCoverageEnabled=!1}reset(){this.count=1,this.mask=4294967295,this.alphaToCoverageEnabled=!1}},Fd=class{constructor(){this.label="",this.code="",this.compilationHints=[]}reset(){this.label="",this.code="",this.compilationHints.length=0}},Id=class{constructor(){this.label="",this.size={width:0,height:1,depthOrArrayLayers:1},this.mipLevelCount=1,this.sampleCount=1,this.dimension="2d",this.format=void 0,this.usage=void 0,this.viewFormats=[],this.textureBindingViewDimension=void 0}reset(){this.label="",this.size.width=0,this.size.height=1,this.size.depthOrArrayLayers=1,this.mipLevelCount=1,this.sampleCount=1,this.dimension="2d",this.format=void 0,this.usage=void 0,this.viewFormats.length=0,this.textureBindingViewDimension=void 0}},kc=class{constructor(){this.label="",this.format=void 0,this.dimension=void 0,this.usage=0,this.aspect="all",this.baseMipLevel=0,this.mipLevelCount=void 0,this.baseArrayLayer=0,this.arrayLayerCount=void 0,this.swizzle="rgba"}reset(){this.label="",this.format=void 0,this.dimension=void 0,this.usage=0,this.aspect="all",this.baseMipLevel=0,this.mipLevelCount=void 0,this.baseArrayLayer=0,this.arrayLayerCount=void 0,this.swizzle="rgba"}},U4=new Cd,B4=new zr,O4=new Co,V4=new Nd,k4=new Gx,z4=new Pd,G4=new zx,H4=new Fd,W4=new Id,$4=new kc,Wx=class{constructor(){this.label="",this.addressModeU="clamp-to-edge",this.addressModeV="clamp-to-edge",this.addressModeW="clamp-to-edge",this.magFilter="nearest",this.minFilter="nearest",this.mipmapFilter="nearest",this.lodMinClamp=0,this.lodMaxClamp=32,this.compare=void 0,this.maxAnisotropy=1}reset(){this.label="",this.addressModeU="clamp-to-edge",this.addressModeV="clamp-to-edge",this.addressModeW="clamp-to-edge",this.magFilter="nearest",this.minFilter="nearest",this.mipmapFilter="nearest",this.lodMinClamp=0,this.lodMaxClamp=32,this.compare=void 0,this.maxAnisotropy=1}},Ha=class{constructor(){this.texture=null,this.mipLevel=0,this.origin={x:0,y:0,z:0},this.aspect="all"}reset(){this.texture=null,this.mipLevel=0,this.origin.x=0,this.origin.y=0,this.origin.z=0,this.aspect="all"}},$x=class{constructor(){this.buffer=null,this.offset=0,this.bytesPerRow=void 0,this.rowsPerImage=void 0}reset(){this.buffer=null,this.offset=0,this.bytesPerRow=void 0,this.rowsPerImage=void 0}},qx=class{constructor(){this.offset=0,this.bytesPerRow=void 0,this.rowsPerImage=void 0}reset(){this.offset=0,this.bytesPerRow=void 0,this.rowsPerImage=void 0}},Xx=class{constructor(){this.source=null,this.origin={x:0,y:0},this.flipY=!1}reset(){this.source=null,this.origin.x=0,this.origin.y=0,this.flipY=!1}},Yx=class extends Ha{constructor(){super(),this.colorSpace="srgb",this.premultipliedAlpha=!1}reset(){super.reset(),this.colorSpace="srgb",this.premultipliedAlpha=!1}},Dd=class{constructor(){this.width=0,this.height=1,this.depthOrArrayLayers=1}reset(){this.width=0,this.height=1,this.depthOrArrayLayers=1}},q4=new zr,X4=new Co,Y4=new Wx,j4=new Ha,Z4=new $x,K4=new qx,J4=new Xx,Q4=new Yx,e5=new Id,t5=new Dd,n5={[ih]:"never",[cc]:"less",[sh]:"equal",[Zs]:"less-equal",[xa]:"greater",[ys]:"greater-equal",[oh]:"always",[rh]:"not-equal"},i5={[Cs.READ_ONLY]:"read",[Cs.WRITE_ONLY]:"write",[Cs.READ_WRITE]:"read_write"},s5={[Ys]:"repeat",[ii]:"clamp",[ea]:"mirror"},r5={vertex:Zm.VERTEX,fragment:Zm.FRAGMENT,compute:Zm.COMPUTE},o5={tsl_xor:new Lt("fn tsl_xor( a : bool, b : bool ) -> bool { return ( a || b ) && !( a && b ); }"),mod_float:new Lt("fn tsl_mod_float( x : f32, y : f32 ) -> f32 { return x - y * floor( x / y ); }"),mod_vec2:new Lt("fn tsl_mod_vec2( x : vec2f, y : vec2f ) -> vec2f { return x - y * floor( x / y ); }"),mod_vec3:new Lt("fn tsl_mod_vec3( x : vec3f, y : vec3f ) -> vec3f { return x - y * floor( x / y ); }"),mod_vec4:new Lt("fn tsl_mod_vec4( x : vec4f, y : vec4f ) -> vec4f { return x - y * floor( x / y ); }"),equals_bool:new Lt("fn tsl_equals_bool( a : bool, b : bool ) -> bool { return a == b; }"),equals_bvec2:new Lt("fn tsl_equals_bvec2( a : vec2f, b : vec2f ) -> vec2<bool> { return vec2<bool>( a.x == b.x, a.y == b.y ); }"),equals_bvec3:new Lt("fn tsl_equals_bvec3( a : vec3f, b : vec3f ) -> vec3<bool> { return vec3<bool>( a.x == b.x, a.y == b.y, a.z == b.z ); }"),equals_bvec4:new Lt("fn tsl_equals_bvec4( a : vec4f, b : vec4f ) -> vec4<bool> { return vec4<bool>( a.x == b.x, a.y == b.y, a.z == b.z, a.w == b.w ); }"),repeatWrapping_float:new Lt("fn tsl_repeatWrapping_float( coord: f32 ) -> f32 { return fract( coord ); }"),mirrorWrapping_float:new Lt("fn tsl_mirrorWrapping_float( coord: f32 ) -> f32 { let mirrored = fract( coord * 0.5 ) * 2.0; return 1.0 - abs( 1.0 - mirrored ); }"),clampWrapping_float:new Lt("fn tsl_clampWrapping_float( coord: f32 ) -> f32 { return clamp( coord, 0.0, 1.0 ); }"),inverse_mat2:new Lt(`
fn tsl_inverse_mat2( m : mat2x2<f32> ) -> mat2x2<f32> {

	let det = m[ 0 ][ 0 ] * m[ 1 ][ 1 ] - m[ 0 ][ 1 ] * m[ 1 ][ 0 ];

	return mat2x2<f32>(
		m[ 1 ][ 1 ], - m[ 0 ][ 1 ],
		- m[ 1 ][ 0 ], m[ 0 ][ 0 ]
	) * ( 1.0 / det );

}
`),inverse_mat3:new Lt(`
fn tsl_inverse_mat3( m : mat3x3<f32> ) -> mat3x3<f32> {

	let a00 = m[ 0 ][ 0 ]; let a01 = m[ 0 ][ 1 ]; let a02 = m[ 0 ][ 2 ];
	let a10 = m[ 1 ][ 0 ]; let a11 = m[ 1 ][ 1 ]; let a12 = m[ 1 ][ 2 ];
	let a20 = m[ 2 ][ 0 ]; let a21 = m[ 2 ][ 1 ]; let a22 = m[ 2 ][ 2 ];

	let b01 = a22 * a11 - a12 * a21;
	let b11 = - a22 * a10 + a12 * a20;
	let b21 = a21 * a10 - a11 * a20;

	let det = a00 * b01 + a01 * b11 + a02 * b21;

	return mat3x3<f32>(
		b01, ( - a22 * a01 + a02 * a21 ), ( a12 * a01 - a02 * a11 ),
		b11, ( a22 * a00 - a02 * a20 ), ( - a12 * a00 + a02 * a10 ),
		b21, ( - a21 * a00 + a01 * a20 ), ( a11 * a00 - a01 * a10 )
	) * ( 1.0 / det );

}
`),inverse_mat4:new Lt(`
fn tsl_inverse_mat4( m : mat4x4<f32> ) -> mat4x4<f32> {

	let a00 = m[ 0 ][ 0 ]; let a01 = m[ 0 ][ 1 ]; let a02 = m[ 0 ][ 2 ]; let a03 = m[ 0 ][ 3 ];
	let a10 = m[ 1 ][ 0 ]; let a11 = m[ 1 ][ 1 ]; let a12 = m[ 1 ][ 2 ]; let a13 = m[ 1 ][ 3 ];
	let a20 = m[ 2 ][ 0 ]; let a21 = m[ 2 ][ 1 ]; let a22 = m[ 2 ][ 2 ]; let a23 = m[ 2 ][ 3 ];
	let a30 = m[ 3 ][ 0 ]; let a31 = m[ 3 ][ 1 ]; let a32 = m[ 3 ][ 2 ]; let a33 = m[ 3 ][ 3 ];

	let b00 = a00 * a11 - a01 * a10;
	let b01 = a00 * a12 - a02 * a10;
	let b02 = a00 * a13 - a03 * a10;
	let b03 = a01 * a12 - a02 * a11;
	let b04 = a01 * a13 - a03 * a11;
	let b05 = a02 * a13 - a03 * a12;
	let b06 = a20 * a31 - a21 * a30;
	let b07 = a20 * a32 - a22 * a30;
	let b08 = a20 * a33 - a23 * a30;
	let b09 = a21 * a32 - a22 * a31;
	let b10 = a21 * a33 - a23 * a31;
	let b11 = a22 * a33 - a23 * a32;

	let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06;

	return mat4x4<f32>(
		a11 * b11 - a12 * b10 + a13 * b09,
		a02 * b10 - a01 * b11 - a03 * b09,
		a31 * b05 - a32 * b04 + a33 * b03,
		a22 * b04 - a21 * b05 - a23 * b03,
		a12 * b08 - a10 * b11 - a13 * b07,
		a00 * b11 - a02 * b08 + a03 * b07,
		a32 * b02 - a30 * b05 - a33 * b01,
		a20 * b05 - a22 * b02 + a23 * b01,
		a10 * b10 - a11 * b08 + a13 * b06,
		a01 * b08 - a00 * b10 - a03 * b06,
		a30 * b04 - a31 * b02 + a33 * b00,
		a21 * b02 - a20 * b04 - a23 * b00,
		a11 * b07 - a10 * b09 - a12 * b06,
		a00 * b09 - a01 * b07 + a02 * b06,
		a31 * b01 - a30 * b03 - a32 * b00,
		a20 * b03 - a21 * b01 + a22 * b00
	) * ( 1.0 / det );

}
`),biquadraticTexture:new Lt(`
fn tsl_biquadraticTexture( map : texture_2d<f32>, coord : vec2f, iRes : vec2u, level : u32 ) -> vec4f {

	let res = vec2f( iRes );

	let uvScaled = coord * res;
	let uvWrapping = ( ( uvScaled % res ) + res ) % res;

	// https://www.shadertoy.com/view/WtyXRy

	let uv = uvWrapping - 0.5;
	let iuv = floor( uv );
	let f = fract( uv );

	let rg1 = textureLoad( map, vec2u( iuv + vec2( 0.5, 0.5 ) ) % iRes, level );
	let rg2 = textureLoad( map, vec2u( iuv + vec2( 1.5, 0.5 ) ) % iRes, level );
	let rg3 = textureLoad( map, vec2u( iuv + vec2( 0.5, 1.5 ) ) % iRes, level );
	let rg4 = textureLoad( map, vec2u( iuv + vec2( 1.5, 1.5 ) ) % iRes, level );

	return mix( mix( rg1, rg2, f.x ), mix( rg3, rg4, f.x ), f.y );

}
`),biquadraticTextureArray:new Lt(`
fn tsl_biquadraticTexture_array( map : texture_2d_array<f32>, coord : vec2f, iRes : vec2u, layer : u32, level : u32 ) -> vec4f {

	let res = vec2f( iRes );

	let uvScaled = coord * res;
	let uvWrapping = ( ( uvScaled % res ) + res ) % res;

	// https://www.shadertoy.com/view/WtyXRy

	let uv = uvWrapping - 0.5;
	let iuv = floor( uv );
	let f = fract( uv );

	let rg1 = textureLoad( map, vec2u( iuv + vec2( 0.5, 0.5 ) ) % iRes, layer, level );
	let rg2 = textureLoad( map, vec2u( iuv + vec2( 1.5, 0.5 ) ) % iRes, layer, level );
	let rg3 = textureLoad( map, vec2u( iuv + vec2( 0.5, 1.5 ) ) % iRes, layer, level );
	let rg4 = textureLoad( map, vec2u( iuv + vec2( 1.5, 1.5 ) ) % iRes, layer, level );

	return mix( mix( rg1, rg2, f.x ), mix( rg3, rg4, f.x ), f.y );

}
`)},IO="";(typeof navigator<"u"&&/Firefox|Deno/g.test(navigator.userAgent))!==!0&&(IO+=`diagnostic( off, derivative_uniformity );
`);a5=new zr,l5=new Co,DO=new Map([[Int8Array,["sint8","snorm8"]],[Uint8Array,["uint8","unorm8"]],[Int16Array,["sint16","snorm16"]],[Uint16Array,["uint16","unorm16"]],[Int32Array,["sint32","snorm32"]],[Uint32Array,["uint32","unorm32"]],[Float32Array,["float32"]]]);typeof Float16Array<"u"&&DO.set(Float16Array,["float16"]);c5=new Cd,u5=new zr,h5=new kc,jx=class{constructor(){this.label="",this.layout=null,this.compute=null}reset(){this.label="",this.layout=null,this.compute=null}},Zx=class{constructor(){this.label="",this.bindGroupLayouts=null}reset(){this.label="",this.bindGroupLayouts=null}},d5=new jx,f5=new Zx,p5=new Nd,m5=new Pd,Ld=class{constructor(){this.label="",this.type=void 0,this.count=0}reset(){this.label="",this.type=void 0,this.count=0}},g5=new zr,x5=new Co,y5=new Ld,Kx=class{constructor(){this.label="",this.timestampWrites=void 0}reset(){this.label="",this.timestampWrites=void 0}},Jx=class{constructor(){this.querySet=null,this.beginningOfPassWriteIndex=void 0,this.endOfPassWriteIndex=void 0}reset(){this.querySet=null,this.beginningOfPassWriteIndex=void 0,this.endOfPassWriteIndex=void 0}},_5=new zr,v5=new Co,b5=new Kx,T5=new Ld,S5=new Fd,M5=new Jx,w5=new Ha,A5=new Ha,E5=new kc,R5=new Dd});var P5,F5,I5,D5,L5,U5,B5,O5,V5,k5,z5,G5,H5,W5,$5,q5,X5,Y5,j5,Z5,K5,J5,Q5,e6,t6,n6,i6,s6,r6,o6,a6,l6,c6,u6,h6,d6,f6,p6,m6,g6,x6,y6,_6,v6,b6,T6,S6,M6,w6,A6,E6,R6,C6,N6,P6,F6,I6,D6,L6,U6,B6,O6,V6,k6,z6,G6,H6,W6,$6,q6,X6,Y6,j6,Z6,K6,J6,Q6,e8,t8,n8,i8,s8,r8,o8,a8,l8,c8,u8,h8,d8,f8,p8,m8,g8,x8,y8,_8,v8,b8,T8,S8,M8,w8,A8,E8,R8,C8,N8,P8,F8,I8,D8,L8,U8,B8,O8,V8,xw,k8,z8,G8,H8,W8,$8,q8,X8,Y8,j8,Z8,K8,J8,Q8,eH,tH,nH,iH,sH,rH,oH,aH,lH,cH,uH,hH,dH,fH,pH,mH,gH,xH,yH,_H,vH,bH,TH,SH,MH,wH,AH,EH,RH,CH,NH,PH,FH,IH,DH,LH,UH,BH,OH,VH,kH,zH,GH,HH,WH,$H,qH,XH,YH,jH,ZH,KH,JH,QH,eW,tW,nW,iW,sW,rW,oW,aW,lW,cW,uW,hW,dW,fW,pW,mW,gW,xW,yW,_W,vW,bW,TW,SW,MW,wW,AW,EW,RW,CW,NW,PW,FW,IW,DW,LW,UW,BW,OW,VW,kW,zW,GW,HW,WW,$W,qW,XW,YW,jW,ZW,KW,JW,QW,e9,t9,n9,i9,s9,r9,o9,a9,l9,c9,u9,h9,d9,f9,p9,m9,g9,x9,y9,_9,v9,b9,T9,S9,M9,w9,A9,E9,R9,C9,N9,P9,F9,I9,D9,L9,U9,B9,O9,V9,k9,z9,G9,H9,W9,$9,q9,X9,Y9,j9,Z9,K9,J9,Q9,e$,t$,n$,i$,s$,r$,o$,a$,l$,c$,u$,h$,d$,f$,p$,m$,g$,x$,y$,_$,v$,b$,T$,S$,M$,w$,A$,E$,R$,C$,N$,P$,F$,I$,D$,L$,U$,B$,O$,V$,k$,z$,G$,H$,W$,$$,q$,X$,Y$,j$,Z$,K$,J$,Q$,e7,t7,n7,i7,s7,r7,o7,a7,l7,c7,u7,h7,d7,f7,p7,m7,g7,x7,y7,_7,v7,b7,T7,S7,M7,w7,A7,E7,R7,C7,N7,P7,F7,I7,D7,L7,U7,B7,O7,V7,k7,z7,G7,H7,W7,$7,q7,X7,Y7,j7,Z7,K7,J7,Q7,eq,tq,nq,iq,sq,rq,oq,aq,lq,cq,uq,hq,dq,fq,pq,mq,gq,xq,yq,_q,vq,bq,Tq,Sq,Mq,wq,Aq,Eq,Rq,Cq,Nq,Pq,Fq,Iq,Dq,Lq,Uq,af,Bq,Oq,Vq,kq,zq,Gq,Hq,Wq,$q,qq,Xq,Yq,jq,Zq,Kq,Jq,Qq,eX,tX,nX,iX,sX,rX,oX,aX,lX,cX,uX,hX,dX,fX,pX,mX,gX,xX,yX,_X,vX,bX,TX,SX,MX,yw,wX,AX,EX,RX,CX,NX,PX,FX,IX,DX,LX,UX,BX,OX,VX,kX,zX,GX,HX,WX,$X,qX,XX,YX,jX,ZX,KX,JX,QX,eY,tY,nY,iY,sY,rY,oY,aY,lY,cY,uY,hY,dY,fY,pY,mY,gY,xY,yY,_Y,vY,bY,TY,SY,MY,wY,AY,EY,RY,CY,NY,PY,FY,IY,DY,LY,UY,BY,OY,VY,kY,zY,GY,HY,_w,vw,WY,$Y,qY,XY,YY,jY,ZY,KY,JY,QY,ej,tj,nj,ij,sj,rj,oj,aj,lj,cj,uj,hj,dj,fj,pj,mj,gj,xj,yj,bw,_j,vj,bj,Tj,Sj,Mj,wj,Aj,Ej,Rj,Cj,Tw,Nj,Pj,Fj,Ij,Dj,Lj,Uj,ly,Bj,Oj,Vj,kj,zj,Gj,Hj,Wj,$j,qj,Xj,Yj,jj,Zj,Kj,Jj,Qj,eZ,tZ,nZ,iZ,sZ,rZ,oZ,Sw,aZ,lZ,cZ,uZ,hZ,Mw=mi(()=>{ay();P5=p.BRDF_GGX,F5=p.BRDF_Lambert,I5=p.BasicPointShadowFilter,D5=p.BasicShadowFilter,L5=p.Break,U5=p.Const,B5=p.Continue,O5=p.DFGLUT,V5=p.D_GGX,k5=p.Discard,z5=p.EPSILON,G5=p.F_Schlick,H5=p.Fn,W5=p.INFINITY,$5=p.If,q5=p.Loop,X5=p.NodeAccess,Y5=p.NodeShaderStage,j5=p.NodeType,Z5=p.NodeUpdateType,K5=p.PCFShadowFilter,J5=p.PCFSoftShadowFilter,Q5=p.PI,e6=p.PI2,t6=p.TWO_PI,n6=p.HALF_PI,i6=p.PointShadowFilter,s6=p.Return,r6=p.Schlick_to_F0,o6=p.ShaderNode,a6=p.Stack,l6=p.Switch,c6=p.TBNViewMatrix,u6=p.VSMShadowFilter,h6=p.V_GGX_SmithCorrelated,d6=p.Var,f6=p.VarIntent,p6=p.abs,m6=p.acesFilmicToneMapping,g6=p.acos,x6=p.acosh,y6=p.add,_6=p.addMethodChaining,v6=p.addNodeElement,b6=p.agxToneMapping,T6=p.all,S6=p.alphaT,M6=p.ambientOcclusion,w6=p.and,A6=p.anisotropy,E6=p.anisotropyB,R6=p.anisotropyT,C6=p.any,N6=p.append,P6=p.array,F6=p.asin,I6=p.asinh,D6=p.assign,L6=p.atan,U6=p.atanh,B6=p.atomicAdd,O6=p.atomicAnd,V6=p.atomicFunc,k6=p.atomicLoad,z6=p.atomicMax,G6=p.atomicMin,H6=p.atomicOr,W6=p.atomicStore,$6=p.atomicSub,q6=p.atomicXor,X6=p.attenuationColor,Y6=p.attenuationDistance,j6=p.attribute,Z6=p.attributeArray,K6=p.backgroundBlurriness,J6=p.backgroundIntensity,Q6=p.backgroundRotation,e8=p.batch,t8=p.bentNormalView,n8=p.billboarding,i8=p.bitAnd,s8=p.bitNot,r8=p.bitOr,o8=p.bitXor,a8=p.bitangentGeometry,l8=p.bitangentLocal,c8=p.bitangentView,u8=p.bitangentWorld,h8=p.bitcast,d8=p.blendBurn,f8=p.blendColor,p8=p.blendDodge,m8=p.blendOverlay,g8=p.blendScreen,x8=p.blur,y8=p.bool,_8=p.buffer,v8=p.bufferAttribute,b8=p.bumpMap,T8=p.builtin,S8=p.builtinAOContext,M8=p.builtinShadowContext,w8=p.bvec2,A8=p.bvec3,E8=p.bvec4,R8=p.bypass,C8=p.cache,N8=p.call,P8=p.cameraFar,F8=p.cameraIndex,I8=p.cameraNear,D8=p.cameraNormalMatrix,L8=p.cameraPosition,U8=p.cameraProjectionMatrix,B8=p.cameraProjectionMatrixInverse,O8=p.cameraViewMatrix,V8=p.cameraViewport,xw=p.cameraWorldMatrix,k8=p.cbrt,z8=p.cdl,G8=p.ceil,H8=p.checker,W8=p.cineonToneMapping,$8=p.clamp,q8=p.clearcoat,X8=p.clearcoatNormalView,Y8=p.clearcoatRoughness,j8=p.clipSpace,Z8=p.code,K8=p.color,J8=p.colorSpaceToWorking,Q8=p.colorToDirection,eH=p.compute,tH=p.computeKernel,nH=p.computeSkinning,iH=p.context,sH=p.convert,rH=p.convertColorSpace,oH=p.convertToTexture,aH=p.countLeadingZeros,lH=p.countOneBits,cH=p.countTrailingZeros,uH=p.cos,hH=p.cosh,dH=p.cross,fH=p.cubeTexture,pH=p.cubeTextureBase,mH=p.dFdx,gH=p.dFdy,xH=p.dashSize,yH=p.debug,_H=p.decrement,vH=p.decrementBefore,bH=p.defaultBuildStages,TH=p.defaultShaderStages,SH=p.defined,MH=p.degrees,wH=p.deltaTime,AH=p.densityFog,EH=p.densityFogFactor,RH=p.depth,CH=p.depthPass,NH=p.determinant,PH=p.difference,FH=p.diffuseColor,IH=p.directPointLight,DH=p.directionToColor,LH=p.directionToFaceDirection,UH=p.dispersion,BH=p.distance,OH=p.div,VH=p.dot,kH=p.drawIndex,zH=p.dynamicBufferAttribute,GH=p.element,HH=p.emissive,WH=p.equal,$H=p.equirectDirection,qH=p.equirectUV,XH=p.exp,YH=p.exp2,jH=p.exponentialHeightFogFactor,ZH=p.expression,KH=p.faceDirection,JH=p.faceForward,QH=p.faceforward,eW=p.float,tW=p.floatBitsToInt,nW=p.floatBitsToUint,iW=p.floor,sW=p.fog,rW=p.fract,oW=p.frameGroup,aW=p.frameId,lW=p.frontFacing,cW=p.fwidth,uW=p.gain,hW=p.gapSize,dW=p.getConstNodeType,fW=p.getCurrentStack,pW=p.getDirection,mW=p.getDistanceAttenuation,gW=p.getGeometryRoughness,xW=p.getNormalFromDepth,yW=p.interleavedGradientNoise,_W=p.vogelDiskSample,vW=p.getParallaxCorrectNormal,bW=p.getRoughness,TW=p.getScreenPosition,SW=p.getShIrradianceAt,MW=p.getShadowMaterial,wW=p.getShadowRenderObjectFunction,AW=p.getTextureIndex,EW=p.getViewPosition,RW=p.globalId,CW=p.glsl,NW=p.glslFn,PW=p.grayscale,FW=p.greaterThan,IW=p.greaterThanEqual,DW=p.hash,LW=p.highpModelNormalViewMatrix,UW=p.highpModelViewMatrix,BW=p.hue,OW=p.increment,VW=p.incrementBefore,kW=p.instance,zW=p.instanceIndex,GW=p.instancedArray,HW=p.instancedBufferAttribute,WW=p.instancedDynamicBufferAttribute,$W=p.instancedMesh,qW=p.int,XW=p.intBitsToFloat,YW=p.inverse,jW=p.inverseSqrt,ZW=p.inversesqrt,KW=p.invocationLocalIndex,JW=p.invocationSubgroupIndex,QW=p.ior,e9=p.iridescence,t9=p.iridescenceIOR,n9=p.iridescenceThickness,i9=p.ivec2,s9=p.ivec3,r9=p.ivec4,o9=p.js,a9=p.label,l9=p.length,c9=p.lengthSq,u9=p.lessThan,h9=p.lessThanEqual,d9=p.lightPosition,f9=p.lightProjectionUV,p9=p.lightShadowMatrix,m9=p.lightTargetDirection,g9=p.lightTargetPosition,x9=p.lightViewPosition,y9=p.lightingContext,_9=p.lights,v9=p.linearDepth,b9=p.linearToneMapping,T9=p.localId,S9=p.log,M9=p.log2,w9=p.logarithmicDepthToViewZ,A9=p.luminance,E9=p.mat2,R9=p.mat3,C9=p.mat4,N9=p.matcapUV,P9=p.materialAO,F9=p.materialAlphaTest,I9=p.materialAnisotropy,D9=p.materialAnisotropyVector,L9=p.materialAttenuationColor,U9=p.materialAttenuationDistance,B9=p.materialClearcoat,O9=p.materialClearcoatNormal,V9=p.materialClearcoatRoughness,k9=p.materialColor,z9=p.materialDispersion,G9=p.materialEmissive,H9=p.materialEnvIntensity,W9=p.materialEnvRotation,$9=p.materialIOR,q9=p.materialIridescence,X9=p.materialIridescenceIOR,Y9=p.materialIridescenceThickness,j9=p.materialLightMap,Z9=p.materialLineDashOffset,K9=p.materialLineDashSize,J9=p.materialLineGapSize,Q9=p.materialLineScale,e$=p.materialLineWidth,t$=p.materialMetalness,n$=p.materialNormal,i$=p.materialOpacity,s$=p.materialPointSize,r$=p.materialReference,o$=p.materialReflectivity,a$=p.materialRefractionRatio,l$=p.materialRotation,c$=p.materialRoughness,u$=p.materialSheen,h$=p.materialSheenRoughness,d$=p.materialShininess,f$=p.materialSpecular,p$=p.materialSpecularColor,m$=p.materialSpecularIntensity,g$=p.materialSpecularStrength,x$=p.materialThickness,y$=p.materialTransmission,_$=p.max,v$=p.maxMipLevel,b$=p.mediumpModelViewMatrix,T$=p.metalness,S$=p.min,M$=p.mix,w$=p.mixElement,A$=p.mod,E$=p.modelDirection,R$=p.modelNormalMatrix,C$=p.modelPosition,N$=p.modelRadius,P$=p.modelScale,F$=p.modelViewMatrix,I$=p.modelViewPosition,D$=p.modelViewProjection,L$=p.modelWorldMatrix,U$=p.modelWorldMatrixInverse,B$=p.morphReference,O$=p.mrt,V$=p.mul,k$=p.mx_aastep,z$=p.mx_add,G$=p.mx_atan2,H$=p.mx_cell_noise_float,W$=p.mx_contrast,$$=p.mx_divide,q$=p.mx_fractal_noise_float,X$=p.mx_fractal_noise_vec2,Y$=p.mx_fractal_noise_vec3,j$=p.mx_fractal_noise_vec4,Z$=p.mx_frame,K$=p.mx_heighttonormal,J$=p.mx_hsvtorgb,Q$=p.mx_ifequal,e7=p.mx_ifgreater,t7=p.mx_ifgreatereq,n7=p.mx_invert,i7=p.mx_modulo,s7=p.mx_multiply,r7=p.mx_noise_float,o7=p.mx_noise_vec3,a7=p.mx_noise_vec4,l7=p.mx_place2d,c7=p.mx_power,u7=p.mx_ramp4,h7=p.mx_ramplr,d7=p.mx_ramptb,f7=p.mx_rgbtohsv,p7=p.mx_rotate2d,m7=p.mx_rotate3d,g7=p.mx_safepower,x7=p.mx_separate,y7=p.mx_splitlr,_7=p.mx_splittb,v7=p.mx_srgb_texture_to_lin_rec709,b7=p.mx_subtract,T7=p.mx_timer,S7=p.mx_transform_uv,M7=p.mx_unifiednoise2d,w7=p.mx_unifiednoise3d,A7=p.mx_worley_noise_float,E7=p.mx_worley_noise_vec2,R7=p.mx_worley_noise_vec3,C7=p.negate,N7=p.negateOnBackSide,P7=p.neutralToneMapping,F7=p.nodeArray,I7=p.nodeImmutable,D7=p.nodeObject,L7=p.nodeObjectIntent,U7=p.nodeObjects,B7=p.nodeProxy,O7=p.nodeProxyIntent,V7=p.normalFlat,k7=p.normalGeometry,z7=p.normalLocal,G7=p.normalMap,H7=p.normalView,W7=p.normalViewGeometry,$7=p.normalWorld,q7=p.normalWorldGeometry,X7=p.normalize,Y7=p.not,j7=p.notEqual,Z7=p.numWorkgroups,K7=p.objectDirection,J7=p.objectGroup,Q7=p.objectPosition,eq=p.objectRadius,tq=p.objectScale,nq=p.objectViewPosition,iq=p.objectWorldMatrix,sq=p.OnBeforeObjectUpdate,rq=p.OnBeforeMaterialUpdate,oq=p.OnObjectUpdate,aq=p.OnMaterialUpdate,lq=p.oneMinus,cq=p.or,uq=p.orthographicDepthToViewZ,hq=p.oscSawtooth,dq=p.oscSine,fq=p.oscSquare,pq=p.oscTriangle,mq=p.output,gq=p.outputStruct,xq=p.overloadingFn,yq=p.overrideNode,_q=p.overrideNodes,vq=p.packHalf2x16,bq=p.packSnorm2x16,Tq=p.packUnorm2x16,Sq=p.packNormalToRGB,Mq=p.parabola,wq=p.parallaxDirection,Aq=p.parallaxUV,Eq=p.parameter,Rq=p.pass,Cq=p.passTexture,Nq=p.pcurve,Pq=p.perspectiveDepthToViewZ,Fq=p.pmremTexture,Iq=p.pointShadow,Dq=p.pointUV,Lq=p.pointWidth,Uq=p.positionGeometry,af=p.positionLocal,Bq=p.positionPrevious,Oq=p.positionView,Vq=p.positionViewDirection,kq=p.positionWorld,zq=p.positionWorldDirection,Gq=p.posterize,Hq=p.pow,Wq=p.pow2,$q=p.pow3,qq=p.pow4,Xq=p.premultiplyAlpha,Yq=p.property,jq=p.radians,Zq=p.rand,Kq=p.range,Jq=p.rangeFog,Qq=p.rangeFogFactor,eX=p.reciprocal,tX=p.reference,nX=p.referenceBuffer,iX=p.reflect,sX=p.reflectVector,rX=p.reflectView,oX=p.reflector,aX=p.refract,lX=p.refractVector,cX=p.refractView,uX=p.reinhardToneMapping,hX=p.remap,dX=p.remapClamp,fX=p.renderGroup,pX=p.renderOutput,mX=p.rendererReference,gX=p.replaceDefaultUV,xX=p.rotate,yX=p.rotateUV,_X=p.roughness,vX=p.round,bX=p.rtt,TX=p.sRGBTransferEOTF,SX=p.sRGBTransferOETF,MX=p.sample,yw=p.sampler,wX=p.samplerComparison,AX=p.saturate,EX=p.saturation,RX=p.screen,CX=p.screenCoordinate,NX=p.screenDPR,PX=p.screenSize,FX=p.screenUV,IX=p.select,DX=p.setCurrentStack,LX=p.setName,UX=p.shaderStages,BX=p.shadow,OX=p.shadowPositionWorld,VX=p.shapeCircle,kX=p.sharedUniformGroup,zX=p.sheen,GX=p.sheenRoughness,HX=p.shiftLeft,WX=p.shiftRight,$X=p.shininess,qX=p.sign,XX=p.sin,YX=p.sinh,jX=p.sinc,ZX=p.skinning,KX=p.smoothstep,JX=p.smoothstepElement,QX=p.specularColor,eY=p.specularF90,tY=p.spherizeUV,nY=p.split,iY=p.spritesheetUV,sY=p.sqrt,rY=p.stack,oY=p.step,aY=p.stepElement,lY=p.storage,cY=p.storageBarrier,uY=p.storageTexture,hY=p.storageTexture3D,dY=p.struct,fY=p.sub,pY=p.subgroupAdd,mY=p.subgroupAll,gY=p.subgroupAnd,xY=p.subgroupAny,yY=p.subgroupBallot,_Y=p.subgroupBroadcast,vY=p.subgroupBroadcastFirst,bY=p.subBuild,TY=p.subgroupElect,SY=p.subgroupExclusiveAdd,MY=p.subgroupExclusiveMul,wY=p.subgroupInclusiveAdd,AY=p.subgroupInclusiveMul,EY=p.subgroupIndex,RY=p.subgroupMax,CY=p.subgroupMin,NY=p.subgroupMul,PY=p.subgroupOr,FY=p.subgroupShuffle,IY=p.subgroupShuffleDown,DY=p.subgroupShuffleUp,LY=p.subgroupShuffleXor,UY=p.subgroupSize,BY=p.subgroupXor,OY=p.tan,VY=p.tanh,kY=p.tangentGeometry,zY=p.tangentLocal,GY=p.tangentView,HY=p.tangentWorld,_w=p.texture,vw=p.texture3D,WY=p.textureBarrier,$Y=p.textureBicubic,qY=p.textureBicubicLevel,XY=p.textureCubeUV,YY=p.textureLoad,jY=p.textureSize,ZY=p.textureLevel,KY=p.textureStore,JY=p.thickness,QY=p.time,ej=p.toneMapping,tj=p.toneMappingExposure,nj=p.toonOutlinePass,ij=p.transformDirection,sj=p.transformNormal,rj=p.transformNormalByInverseViewMatrix,oj=p.transformNormalByViewMatrix,aj=p.transformNormalToView,lj=p.transformedClearcoatNormalView,cj=p.transformedNormalView,uj=p.transformedNormalWorld,hj=p.transmission,dj=p.transpose,fj=p.triNoise3D,pj=p.triplanarTexture,mj=p.triplanarTextures,gj=p.trunc,xj=p.uint,yj=p.uintBitsToFloat,bw=p.uniform,_j=p.uniformArray,vj=p.uniformCubeTexture,bj=p.uniformGroup,Tj=p.uniformFlow,Sj=p.uniformTexture,Mj=p.unpackHalf2x16,wj=p.unpackSnorm2x16,Aj=p.unpackUnorm2x16,Ej=p.unpackRGBToNormal,Rj=p.unpremultiplyAlpha,Cj=p.userData,Tw=p.uv,Nj=p.uvec2,Pj=p.uvec3,Fj=p.uvec4,Ij=p.varying,Dj=p.varyingProperty,Lj=p.vec2,Uj=p.vec3,ly=p.vec4,Bj=p.vectorComponents,Oj=p.velocity,Vj=p.vertexColor,kj=p.vertexIndex,zj=p.vertexStage,Gj=p.vibrance,Hj=p.viewZToLogarithmicDepth,Wj=p.viewZToOrthographicDepth,$j=p.viewZToPerspectiveDepth,qj=p.viewZToReversedOrthographicDepth,Xj=p.viewZToReversedPerspectiveDepth,Yj=p.viewport,jj=p.viewportCoordinate,Zj=p.viewportDepthTexture,Kj=p.viewportLinearDepth,Jj=p.viewportMipTexture,Qj=p.viewportOpaqueMipTexture,eZ=p.viewportResolution,tZ=p.viewportSafeUV,nZ=p.viewportSharedTexture,iZ=p.viewportSize,sZ=p.viewportTexture,rZ=p.viewportUV,oZ=p.wgsl,Sw=p.wgslFn,aZ=p.workgroupArray,lZ=p.workgroupBarrier,cZ=p.workgroupId,uZ=p.workingToColorSpace,hZ=p.xor});function $c(n){return n.isFunctionDeclaration!==!0&&n.isFor!==!0&&n.isWhile!==!0&&n.isConditional!==!0&&n.isSwitch!==!0&&n.isStructDefinition!==!0}function cy(n){return/^(void|bool|float|u?int|mat[234]|mat[234]x[234]|(u|i|b)?vec[234])$/.test(n)}function lf(n){if(/^(i?int)$/.test(n))return"float";let e=/^(i|u)?vec([234])$/.exec(n);return e?"vec"+e[2]:n}var cf=mi(()=>{});var Nt,uf,hf,Za,df,ff,pf,mf,gf,qc,Xc,xf,yf,Yc,_f,jc,vf,bf,Tf,Uo,Sf,Mf,Zc,wf,Af,Ef,Rf,Cf,Nf,uy=mi(()=>{cf();Nt=class{constructor(){this.isASTNode=!0,this.linker={reference:null,accesses:[],assignments:[]},this.parent=null}get isNumericExpression(){return!1}get hasAssignment(){return this.isAssignment===!0?!0:this.parent===null?!1:this.parent.hasAssignment}getType(){return this.type||null}getProgram(){let e=this;for(;e.parent!==null;)e=e.parent;return e.isProgram===!0?e:null}getParent(e=[]){return this.parent===null?e:(e.push(this.parent),this.parent.getParent(e))}initialize(){for(let e in this)if(this[e]&&this[e].isASTNode)this[e].parent=this;else if(Array.isArray(this[e])){let t=this[e];for(let i of t)i&&i.isASTNode&&(i.parent=this)}}},uf=class extends Nt{constructor(e){super(),this.comment=e,this.isComment=!0,this.initialize()}},hf=class extends Nt{constructor(e=[]){super(),this.body=e,this.structTypes=new Map,this.isProgram=!0,this.initialize()}},Za=class extends Nt{constructor(e,t,i=null,s=null,r=!1){super(),this.type=e,this.name=t,this.value=i,this.next=s,this.immutable=r,this.isVariableDeclaration=!0,this.initialize()}get isAssignment(){return this.value!==null}},df=class extends Nt{constructor(e,t){super(),this.type=e,this.name=t,this.isUniform=!0,this.initialize()}},ff=class extends Nt{constructor(e,t){super(),this.type=e,this.name=t,this.isVarying=!0,this.initialize()}},pf=class extends Nt{constructor(e,t,i=null,s=!0){super(),this.type=e,this.name=t,this.qualifier=i,this.immutable=s,this.isFunctionParameter=!0,this.initialize()}},mf=class extends Nt{constructor(e,t,i=[],s=[]){super(),this.type=e,this.name=t,this.params=i,this.body=s,this.isFunctionDeclaration=!0,this.initialize()}},gf=class extends Nt{constructor(e,t,i){super(),this.cond=e,this.left=t,this.right=i,this.isTernary=!0,this.initialize()}},qc=class extends Nt{constructor(e,t,i){super(),this.type=e,this.left=t,this.right=i,this.isOperator=!0,this.initialize()}get isAssignment(){return/^(=|\+=|-=|\*=|\/=|%=|<<=|>>=|>>>=|&=|\^=|\|=)$/.test(this.type)}get isNumericExpression(){return!!(this.left.isNumericExpression&&this.right.isNumericExpression)}getType(){let e=this.left.getType(),t=this.right.getType();return e===t?e:lf(e)===lf(t)?lf(e):null}},Xc=class extends Nt{constructor(e,t,i=!1){super(),this.type=e,this.expression=t,this.after=i,this.isUnary=!0,this.initialize()}get isAssignment(){return/^(\+\+|--)$/.test(this.type)}get isNumericExpression(){return!!this.expression.isNumber}},xf=class extends Nt{constructor(e,t="float"){super(),this.type=t,this.value=e,this.isNumber=!0,this.initialize()}get isNumericExpression(){return!0}},yf=class extends Nt{constructor(e){super(),this.value=e,this.isString=!0,this.initialize()}},Yc=class extends Nt{constructor(e=null,t=[]){super(),this.cond=e,this.body=t,this.elseConditional=null,this.isConditional=!0,this.initialize()}},_f=class extends Nt{constructor(e,t=[]){super(),this.name=e,this.params=t,this.isFunctionCall=!0,this.initialize()}},jc=class extends Nt{constructor(e){super(),this.value=e,this.isReturn=!0,this.initialize()}},vf=class extends Nt{constructor(){super(),this.isDiscard=!0,this.initialize()}},bf=class extends Nt{constructor(){super(),this.isContinue=!0,this.initialize()}},Tf=class extends Nt{constructor(){super(),this.isBreak=!0,this.initialize()}},Uo=class extends Nt{constructor(e){super(),this.property=e,this.isAccessor=!0,this.initialize()}getType(){return this.linker.reference?this.linker.reference.getType():super.getType()}},Sf=class extends Nt{constructor(e){super(),this.value=e,this.isStaticElement=!0,this.initialize()}},Mf=class extends Nt{constructor(e){super(),this.value=e,this.isDynamicElement=!0,this.initialize()}},Zc=class extends Nt{constructor(e,t=[]){super(),this.object=e,this.elements=t,this.isAccessorElements=!0,this.initialize()}},wf=class extends Nt{constructor(e,t,i,s=[]){super(),this.initialization=e,this.condition=t,this.afterthought=i,this.body=s,this.isFor=!0,this.initialize()}},Af=class extends Nt{constructor(e,t=[]){super(),this.condition=e,this.body=t,this.isWhile=!0,this.initialize()}},Ef=class extends Nt{constructor(e,t){super(),this.discriminant=e,this.cases=t,this.isSwitch=!0,this.initialize()}},Rf=class extends Nt{constructor(e,t=null){super(),this.body=e,this.conditions=t,this.isDefault=t===null,this.isSwitchCase=!0,this.initialize()}},Cf=class{constructor(e,t){this.type=e,this.name=t,this.isStructMember=!0}},Nf=class extends Nt{constructor(e,t=[]){super(),this.name=e,this.members=t,this.isStructDefinition=!0,this.initialize()}}});function KO(n){return OO[n]||n}function hy(n){return n==="("||n==="["||n==="{"?1:n===")"||n==="]"||n==="}"?-1:0}var ww,LO,UO,BO,OO,VO,kO,zO,GO,HO,WO,$O,qO,XO,YO,jO,ZO,Cn,Aw,dy,fy,Ew,Rw=mi(()=>{uy();cf();ww=["+","-","~","!","++","--"],LO=["*","/","%","+","-","<<",">>"],UO=[[","],["=","+=","-=","*=","/=","%=","^=","&=","|=","<<=",">>="],["?"],["||"],["^^"],["&&"],["|"],["^"],["&"],["==","!="],["<",">","<=",">="],["<<",">>"],["+","-"],["*","/","%"]],BO=["=","+=","-=","*=","/=","%=","^=","&=","|=","<<=",">>=",",","?",":"],OO={inversesqrt:"inverseSqrt"},VO=["sampler1D","sampler2D","sampler2DArray","sampler2DShadow","sampler2DArrayShadow","isampler2D","isampler2DArray","usampler2D","usampler2DArray"],kO=["samplerCube","samplerCubeShadow","usamplerCube","isamplerCube"],zO=["sampler3D","isampler3D","usampler3D"],GO=/^((\t| )\n*)+/,HO=/^\n+/,WO=/^\/\*[\s\S]*?\*\//,$O=/^\/\/.*?(?=\n|$)/,qO=/^((0x\w+)|(\.?\d+\.?\d*((e-?\d+)|\w)?))/,XO=/^(\"((?:[^"\\]|\\.)*)\")/,YO=/^(\'((?:[^'\\]|\\.)*)\')/,jO=/^[A-Za-z](\w|\.)*/,ZO=new RegExp("^(\\"+["<<=",">>=","++","--","<<",">>","+=","-=","*=","/=","%=","&=","^^","^=","|=","<=",">=","==","!=","&&","||","(",")","[","]","{","}",".",",",";","!","=","~","*","/","%","+","-","<",">","&","^","|","?",":","#"].join("$").split("").join("\\").replace(/\\\$/g,"|")+")");Cn=class n{constructor(e,t,i,s){this.tokenizer=e,this.type=t,this.str=i,this.pos=s,this.isTag=!1,this.tags=null}get endPos(){return this.pos+this.str.length}get isNumber(){return this.type===n.NUMBER}get isString(){return this.type===n.STRING}get isLiteral(){return this.type===n.LITERAL}get isOperator(){return this.type===n.OPERATOR}};Cn.LINE="line";Cn.COMMENT="comment";Cn.NUMBER="number";Cn.STRING="string";Cn.LITERAL="literal";Cn.OPERATOR="operator";Aw=[{type:Cn.LINE,regexp:HO,isTag:!0},{type:Cn.COMMENT,regexp:WO,isTag:!0},{type:Cn.COMMENT,regexp:$O,isTag:!0},{type:Cn.NUMBER,regexp:qO},{type:Cn.STRING,regexp:XO,group:2},{type:Cn.STRING,regexp:YO,group:2},{type:Cn.LITERAL,regexp:jO},{type:Cn.OPERATOR,regexp:ZO}],dy=class{constructor(e){this.source=e,this.position=0,this.tokens=[]}tokenize(){let e=this.readToken();for(;e;)this.tokens.push(e),e=this.readToken();return this}skip(...e){let t=this.source.slice(this.position),i=e.length;for(;i--;){let s=e[i].exec(t),r=s?s[0].length:0;r>0&&(this.position+=r,t=this.source.slice(this.position),i=e.length)}return t}nextToken(){let e=this.skip(GO);for(var t=0;t<Aw.length;t++){let i=Aw[t],s=i.regexp.exec(e);if(s){let r=new Cn(this,i.type,s[i.group||0],this.position);return r.isTag=i.isTag,this.position+=s[0].length,r}}}readToken(){let e=this.nextToken();if(e&&e.isTag){let t=[];for(;e.isTag;)if(t.push(e),e=this.nextToken(),!e)return;e.tags=t}return e}},fy=class{constructor(){this.index=0,this.tokenizer=null,this.keywords=[],this.structTypes=new Map,this.addPolyfill("gl_FragCoord","vec3 gl_FragCoord = vec3( screenCoordinate.x, screenCoordinate.y.oneMinus(), screenCoordinate.z );")}addPolyfill(e,t){return this.keywords.push({name:e,polyfill:t}),this}get tokens(){return this.tokenizer.tokens}readToken(){return this.tokens[this.index++]}getToken(e=0){return this.tokens[this.index+e]}getTokensUntil(e,t,i=0){let s=[],r=0;for(let o=i;o<t.length;o++){let a=t[o];if(r+=hy(a.str),s.push(a),r===0&&a.str===e)break}return s}readTokensUntil(e){let t=this.getTokensUntil(e,this.tokens,this.index);return this.index+=t.length,t}parseExpressionFromTokens(e){if(e.length===0)return null;let t=e[0],i=e[e.length-1],s=0;for(let r of UO){let o=(l,c=!1)=>{let u=e[l];if(s+=hy(u.str),!(!u.isOperator||l===0||l===e.length-1)&&!(c&&LO.includes(e[l-1].str))){if(s===0&&r.includes(u.str)){let d=u.str;if(d==="?"){let h=e.slice(0,l),f=this.getTokensUntil(":",e,l+1).slice(0,-1),m=e.slice(l+f.length+2),y=this.parseExpressionFromTokens(h),x=this.parseExpressionFromTokens(f),g=this.parseExpressionFromTokens(m);return new gf(y,x,g)}else{let h=this.parseExpressionFromTokens(e.slice(0,l)),f=this.parseExpressionFromTokens(e.slice(l+1,e.length));return new qc(d,h,f)}}if(c){if(s>0)return this.parseExpressionFromTokens(e.slice(l))}else if(s<0)return this.parseExpressionFromTokens(e.slice(0,l))}};if(r.some(l=>BO.includes(l)))for(let l=0;l<e.length;l++){let c=o(l);if(c)return c}else for(let l=e.length-1;l>=0;l--){let c=o(l,!0);if(c)return c}}if(t.isOperator){for(let r of ww)if(t.str===r){let o=this.parseExpressionFromTokens(e.slice(1));return new Xc(r,o)}}if(i.isOperator){for(let r of ww)if(i.str===r){let o=this.parseExpressionFromTokens(e.slice(0,e.length-1));return new Xc(r,o,!0)}}if(t.str==="("){let r=this.getTokensUntil(")",e),o=this.parseExpressionFromTokens(r.slice(1,r.length-1)),a=e[r.length];if(a){let l=e.slice(r.length+1),c=this.parseExpressionFromTokens(l);return new qc(a.str,o,c)}return o}if(t.isNumber){let r,o=/^(0x)/.test(t.str);o?r="int":/u$|U$/.test(t.str)?r="uint":/f|e|\./.test(t.str)?r="float":r="int";let a=t.str.replace(/u|U|i$/,"");return o===!1&&(a=a.replace(/f$/,"")),new xf(a,r)}else{if(t.isString)return new yf(t.str);if(t.isLiteral){if(t.str==="return")return new jc(this.parseExpressionFromTokens(e.slice(1)));if(t.str==="discard")return new vf;if(t.str==="continue")return new bf;if(t.str==="break")return new Tf;let r=e[1];if(r){if(r.str==="("){let o=this.getTokensUntil(")",e,1).slice(1,-1),a=this.parseFunctionParametersFromTokens(o),l=new _f(KO(t.str),a),c=e.slice(3+o.length);if(c.length>0){let u=this.parseAccessorElementsFromTokens(c);return new Zc(l,u)}return l}else if(r.str==="["){let o=this.parseAccessorElementsFromTokens(e.slice(1));return new Zc(new Uo(t.str),o)}}return new Uo(t.str)}}}parseAccessorElementsFromTokens(e){let t=[],i=e;for(;i.length>0;){let s=i[0];if(s.str==="["){let r=this.getTokensUntil("]",i),o=this.parseExpressionFromTokens(r.slice(1,r.length-1));i=i.slice(r.length),t.push(new Mf(o))}else if(s.str==="."){let r=i.slice(1,2),o=this.parseExpressionFromTokens(r);i=i.slice(2),t.push(new Sf(o))}else{console.error("Unknown accessor expression",s);break}}return t}parseFunctionParametersFromTokens(e){if(e.length===0)return[];let t=this.parseExpressionFromTokens(e),i=[],s=t;for(;s.type===",";)i.push(s.left),s=s.right;return i.push(s),i}parseExpression(){let e=this.readTokensUntil(";");return this.parseExpressionFromTokens(e.slice(0,e.length-1))}parseFunctionParams(e){let t=[];for(let i=0;i<e.length;i++){let s=e[i].str==="const";s&&i++;let r=e[i].str;/^(in|out|inout)$/.test(r)?i++:r=null;let o=e[i++].str,a=e[i++].str;if(t.push(new pf(o,a,r,s)),e[i]&&e[i].str!==",")throw new Error('THREE.GLSLDecoder: Expected ","')}return t}parseFunction(){let e=this.readToken().str,t=this.readToken().str,i=this.readTokensUntil(")"),s=this.parseFunctionParams(i.slice(1,i.length-1)),r=this.parseBlock();return new mf(e,t,s,r)}parseVariablesFromToken(e,t){let i=0,s=e[0].str==="const";s&&i++,t=t||e[i++].str;let r=e[i++].str,o=e[i],a=null,l=null;if(o){let u=this.getTokensUntil(",",e,i);if(u[0].str==="="){let h=u.slice(1);h[h.length-1].str===","&&h.pop(),a=this.parseExpressionFromTokens(h)}let d=e.slice(u.length+(i-1));d[0]&&d[0].str===","&&(l=this.parseVariablesFromToken(d.slice(1),t))}return new Za(t,r,a,l,s)}parseVariables(){let e=this.readTokensUntil(";");return this.parseVariablesFromToken(e.slice(0,e.length-1))}parseUniform(){let e=this.readTokensUntil(";"),t=e[1].str,i=e[2].str;return VO.includes(t)?t="texture":kO.includes(t)?t="cubeTexture":zO.includes(t)&&(t="texture3D"),new df(t,i)}parseVarying(){let e=this.readTokensUntil(";"),t=e[1].str,i=e[2].str;return new ff(t,i)}parseStructDefinition(){let e=this.readTokensUntil(";"),t=e[1].str;if(e[2].str!=="{")throw new Error("THREE.GLSLDecoder: Expected '{' after struct name ");let i=[];for(let r=3;r<e.length-2;r+=3){let o=e[r],a=e[r+1];if(o.type!="literal"||a.type!="literal")throw new Error("THREE.GLSLDecoder: Invalid struct declaration");if(e[r+2].str!==";")throw new Error("THREE.GLSLDecoder: Missing ';' after struct member name");let l=new Cf(o.str,a.str);i.push(l)}if(e[e.length-2].str!=="}")throw new Error("THREE.GLSLDecoder: Missing closing '}' for struct "+t);let s=new Nf(t,i);return this.structTypes.set(t,s),s}parseReturn(){this.readToken();let e=this.parseExpression();return new jc(e)}parseWhile(){this.readToken();let e=this.readTokensUntil(")").slice(1,-1),t=this.parseExpressionFromTokens(e),i;return this.getToken().str==="{"?i=this.parseBlock():i=[this.parseExpression()],new Af(t,i)}parseFor(){this.readToken();let e=this.readTokensUntil(")").slice(1,-1),t=this.getTokensUntil(";",e,0).slice(0,-1),i=this.getTokensUntil(";",e,t.length+1).slice(0,-1),s=e.slice(t.length+i.length+2),r,o=t[0];o&&(cy(o.str)||this.structTypes.has(o.str))?r=this.parseVariablesFromToken(t):r=this.parseExpressionFromTokens(t);let a=this.parseExpressionFromTokens(i),l=this.parseExpressionFromTokens(s),c;return this.getToken().str==="{"?c=this.parseBlock():c=[this.parseExpression()],new wf(r,a,l,c)}parseSwitch(){this.readToken();let e=this.readTokensUntil(")"),t=this.parseExpressionFromTokens(e.slice(1,-1));if(this.getToken().str!=="{")throw new Error("THREE.GLSLDecoder: Expected '{' after switch(...) ");this.readToken();let i=this.parseSwitchCases();return new Ef(t,i)}parseSwitchCases(){let e=[],t=this.getToken(),i=null,s=r=>r.str==="case"||r.str==="default";for(;s(t);){if(this.readToken(),t.str==="case"){let r=this.readTokensUntil(":"),o=this.parseExpressionFromTokens(r.slice(0,-1));i=i||[],i.push(o)}else this.readTokensUntil(":"),i=null;t=this.getToken(),!s(t)&&(e.push(new Rf(this.parseBlock(),i)),t=this.getToken(),i=null)}return e}parseIf(){let e=()=>{this.readToken();let r=this.readTokensUntil(")");return this.parseExpressionFromTokens(r.slice(1,r.length-1))},t=()=>{let r;return this.getToken().str==="{"?r=this.parseBlock():r=[this.parseExpression()],r},i=new Yc(e(),t()),s=i;for(;this.getToken()&&this.getToken().str==="else";){this.readToken();let r=s,o=null;this.getToken().str==="if"&&(o=e()),s=new Yc(o,t()),s.parent=r,r.elseConditional=s}return i}parseBlock(){let e=[];this.getToken().str==="{"&&this.readToken();let i=0;for(;this.index<this.tokens.length;){let s=this.getToken(),r=null;if(i+=hy(s.str),i===0&&(s.str==="case"||s.str==="default"))return e;if(i<0)return this.readToken(),e;if(s.tags){let o=null;for(let a of s.tags)if(a.type===Cn.COMMENT){let l=a.str.replace(/\t/g,"");!o||o.isComment!==!0?(o=new uf(l),e.push(o)):o.comment+=`
`+l}}(s.isLiteral||s.isOperator)&&(s.str==="const"?r=this.parseVariables():s.str==="uniform"?r=this.parseUniform():s.str==="varying"?r=this.parseVarying():s.str==="struct"?r=this.parseStructDefinition():cy(s.str)||this.structTypes.has(s.str)?this.getToken(2).str==="("?r=this.parseFunction():r=this.parseVariables():s.str==="return"?r=this.parseReturn():s.str==="if"?r=this.parseIf():s.str==="for"?r=this.parseFor():s.str==="while"?r=this.parseWhile():s.str==="switch"?r=this.parseSwitch():r=this.parseExpression()),r?e.push(r):this.index++}return e}parse(e){let t="";for(let r of this.keywords)new RegExp(`(^|\\b)${r.name}($|\\b)`,"gm").test(e)&&(t+=r.polyfill+`
`);t&&(t=`// Polyfills

`+t+`
`),this.index=0,this.tokenizer=new dy(t+e).tokenize();let i=this.parseBlock(),s=new hf(i);return s.structTypes=this.structTypes,s}},Ew=fy});var Cw,Nw,py,Pw,Fw=mi(()=>{uy();cf();Cw={float:"f32",int:"i32",uint:"u32",bool:"bool",vec2:"vec2f",ivec2:"vec2i",uvec2:"vec2u",bvec2:"vec2b",vec3:"vec3f",ivec3:"vec3i",uvec3:"vec3u",bvec3:"vec3b",vec4:"vec4f",ivec4:"vec4i",uvec4:"vec4u",bvec4:"vec4b",mat3:"mat3x3<f32>",mat4:"mat4x4<f32>",texture:"texture_2d<f32>",textureCube:"texture_cube<f32>",texture3D:"texture_3d<f32>"},Nw={abs:"abs",acos:"acos",asin:"asin",atan:"atan",atan2:"atan2",ceil:"ceil",clamp:"clamp",cos:"cos",cross:"cross",degrees:"degrees",distance:"distance",dot:"dot",exp:"exp",exp2:"exp2",faceforward:"faceForward",floor:"floor",fract:"fract",inverse:"inverse",inversesqrt:"inverseSqrt",length:"length",log:"log",log2:"log2",max:"max",min:"min",mix:"mix",normalize:"normalize",pow:"pow",radians:"radians",reflect:"reflect",refract:"refract",round:"round",sign:"sign",sin:"sin",smoothstep:"smoothstep",sqrt:"sqrt",step:"step",tan:"tan",transpose:"transpose",trunc:"trunc",dFdx:"dpdx",dFdy:"dpdy",fwidth:"fwidth",texture:"textureSample",texture2D:"textureSample",texture3D:"textureSample",textureCube:"textureSample",textureLod:"textureSampleLevel",texelFetch:"textureLoad",textureGrad:"textureSampleGrad",floatBitsToInt:"bitcast<i32>",floatBitsToUint:"bitcast<u32>",intBitsToFloat:"bitcast<f32>",uintBitsToFloat:"bitcast<f32>"},py=class{constructor(){this.tab="",this.functions=new Map,this.uniforms=[],this.varyings=[],this.structs=new Map,this.polyfills=new Map,this.groupIndex=0}getWgslType(e){return Cw[e]||e}emitExpression(e){if(!e)return"";let t;if(e.isAccessor){let i=this.uniforms.find(s=>s.name===e.property);if(i&&!i.type.includes("texture"))return`uniforms.${e.property}`;t=e.property}else if(e.isNumber)t=e.value,e.type==="float"&&!t.includes(".")&&(t+=".0");else if(e.isOperator){let i=this.emitExpression(e.left),s=this.emitExpression(e.right);t=`${i} ${e.type} ${s}`,e.parent.isAssignment!==!0&&e.parent.isOperator&&(t=`( ${t} )`)}else if(e.isFunctionCall){let i=Nw[e.name]||e.name;if(i==="mod"){let s=e.params.map(a=>this.emitExpression(a)),r=e.params.map(a=>a.getType()),o="mod_"+r.join("_");this.polyfills.has(o)===!1&&this.polyfills.set(o,`fn ${o}( x: ${this.getWgslType(r[0])}, y: ${this.getWgslType(r[1])} ) -> ${this.getWgslType(r[0])} {

	return x - y * floor( x / y );

}`),t=`${o}( ${s.join(", ")} )`}else if(i.startsWith("bitcast")){let s=e.params.map(o=>this.emitExpression(o)).join(","),r=e.params.map(o=>o.getType());if(/.*vec[234]/.test(r[0])){let o=i.substring(8,i.length-1);t=`bitcast<${r[0].substring(-1)}<${o}>>`}else t=i;t+=`( ${s} )`}else if(i.startsWith("texture"))t=this.emitTextureAccess(e);else{let s=e.params.map(r=>this.emitExpression(r));Cw[i]?t=this.getWgslType(i):t=i,s.length>0?t+="( "+s.join(", ")+" )":t+="()"}}else if(e.isReturn)t="return",e.value&&(t+=" "+this.emitExpression(e.value));else if(e.isDiscard)t="discard";else if(e.isBreak)e.parent.isSwitchCase!==!0&&(t="break");else if(e.isContinue)t="continue";else if(e.isAccessorElements){t=this.emitExpression(e.object);for(let i of e.elements){let s=this.emitExpression(i.value);i.isStaticElement?t+="."+s:i.isDynamicElement&&(t+=`[${s}]`)}}else if(e.isFor)t=this.emitFor(e);else if(e.isWhile)t=this.emitWhile(e);else if(e.isSwitch)t=this.emitSwitch(e);else if(e.isVariableDeclaration)t=this.emitVariables(e);else{if(e.isUniform)return this.uniforms.push(e),"";if(e.isVarying)return this.varyings.push(e),"";if(e.isStructDefinition)t=this.emitStructDefinition(e);else if(e.isTernary){let i=this.emitExpression(e.cond),s=this.emitExpression(e.left);t=`select( ${this.emitExpression(e.right)}, ${s}, ${i} )`}else if(e.isConditional)t=this.emitConditional(e);else if(e.isUnary){let i=this.emitExpression(e.expression);if(e.type==="++"||e.type==="--"){let s=e.type==="++"?"+":"-";t=`${i} = ${i} ${s} 1`}else t=`${e.type}${i}`}else console.warn("Unknown node type in WGSL Encoder:",e),t=`/* unknown node: ${e.constructor.name} */`}return t}emitTextureAccess(e){let t=Nw[e.name],i=this.emitExpression(e.params[0]),s=this.emitExpression(e.params[1]),r=`${i}_sampler`,o;switch(e.name){case"texture":case"texture2D":case"texture3D":case"textureCube":if(o=`${t}(${i}, ${r}, ${s}`,e.params.length===3){let h=this.emitExpression(e.params[2]);o=`textureSampleBias(${i}, ${r}, ${s}, ${h})`}else o+=")";break;case"textureLod":let a=this.emitExpression(e.params[2]);o=`${t}(${i}, ${r}, ${s}, ${a})`;break;case"textureGrad":let l=this.emitExpression(e.params[2]),c=this.emitExpression(e.params[3]);o=`${t}(${i}, ${r}, ${s}, ${l}, ${c})`;break;case"texelFetch":let u=this.emitExpression(e.params[1]),d=e.params.length>2?this.emitExpression(e.params[2]):"0";o=`${t}(${i}, ${u}, ${d})`;break;default:o=`/* unsupported texture op: ${e.name} */`}return o}emitBody(e){let t="";this.tab+="	";for(let i of e){if(t+=this.emitExtraLine(i,e),i.isComment){t+=this.emitComment(i,e);continue}let s=this.emitExpression(i);s&&(t+=this.tab+s,!s.endsWith("}")&&!s.endsWith("{")&&(t+=";"),t+=`
`)}return this.tab=this.tab.slice(0,-1),t.slice(0,-1)}emitConditional(e){let t=this.emitExpression(e.cond),i=this.emitBody(e.body),s=`if ( ${t} ) {

${i}

${this.tab}}`,r=e;for(;r.elseConditional;){r=r.elseConditional;let o=this.emitBody(r.body);if(r.cond){let a=this.emitExpression(r.cond);s+=` else if ( ${a} ) {

${o}

${this.tab}}`}else s+=` else {

${o}

${this.tab}}`}return s}emitFor(e){let t=this.emitExpression(e.initialization),i=this.emitExpression(e.condition),s=this.emitExpression(e.afterthought),r=this.emitBody(e.body);return`for ( ${t}; ${i}; ${s} ) {

${r}

${this.tab}}`}emitWhile(e){let t=this.emitExpression(e.condition),i=this.emitBody(e.body);return`while ( ${t} ) {

${i}

${this.tab}}`}emitSwitch(e){let i=`switch ( ${this.emitExpression(e.discriminant)} ) {

`;this.tab+="	";for(let s of e.cases){let r=this.emitBody(s.body);if(s.isDefault)i+=`${this.tab}default: {

${r}

${this.tab}}

`;else{let o=s.conditions.map(a=>this.emitExpression(a)).join(", ");i+=`${this.tab}case ${o}: {

${r}

${this.tab}}

`}}return this.tab=this.tab.slice(0,-1),i+=`${this.tab}}`,i}emitVariables(e){let t=[],i=e;for(;i;){let s=this.getWgslType(i.type),r="";i.value&&(r=` = ${this.emitExpression(i.value)}`);let o;i.linker&&(i.linker.assignments.length>0?o="var":i.value&&i.value.isNumericExpression?o="const":o="let"),t.push(`${o} ${i.name}: ${s}${r}`),i=i.next}return t.join(`;
`+this.tab)}emitStructDefinition(e){let{name:t,members:i}=e,s=`struct ${t} {
`;for(let r=0;r<i.length;r+=1){let o=i[r];s+=`${this.tab}	${o.name}: ${this.getWgslType(o.type)}`;let a=r!=i.length-1?`,
`:`
`;s+=a}return s+=this.tab+"}",s}emitFunction(e){let t=e.name,i=this.getWgslType(e.type),s=[],r=[...e.body];for(let c of e.params){let u=c.name,d=this.getWgslType(c.type);if(c.qualifier==="inout"||c.qualifier==="out"){d=`ptr<function, ${d}>`,s.push(`${u}: ${d}`);continue}if(c.linker&&c.linker.assignments.length>0){let h=`${u}_in`;s.push(`${h}: ${d}`);let f=new Uo(h);f.isAccessor=!0,f.property=h;let m=new Za(c.type,c.name,f);m.linker={assignments:[!0]},r.unshift(m)}else s.push(`${u}: ${d}`)}let o=s.length>0?" "+s.join(", ")+" ":"",a=i&&i!=="void"?` -> ${i}`:"",l=this.emitBody(r);return`fn ${t}(${o})${a} {

${l}

${this.tab}}`}emitComment(e,t){let i=t.indexOf(e),s=t[i-1],r=t[i+1],o="";return s&&$c(s)&&(o+=`
`),o+=this.tab+e.comment.replace(/\n/g,`
`+this.tab)+`
`,r&&$c(r)&&(o+=`
`),o}emitExtraLine(e,t){let i=t.indexOf(e),s=t[i-1];if(s===void 0)return"";if(e.isReturn)return`
`;let r=$c(s),o=$c(e);return r!==o||!r&&!o?`
`:""}emit(e){let t=`// Three.js Transpiler r185

`,i="",s="",r="";for(let o of e.body)o.isFunctionDeclaration?this.functions.set(o.name,o):o.isUniform?this.uniforms.push(o):o.isVarying&&this.varyings.push(o);if(this.uniforms.length>0){let o=0,a=[],l=[];for(let c of this.uniforms)c.type.includes("texture")?(l.push(`@group(${this.groupIndex}) @binding(${o++}) var ${c.name}: ${this.getWgslType(c.type)};`),l.push(`@group(${this.groupIndex}) @binding(${o++}) var ${c.name}_sampler: sampler;`)):a.push(`	${c.name}: ${this.getWgslType(c.type)},`);a.length>0&&(i+=`struct Uniforms {
`,i+=a.join(`
`),i+=`
};
`,i+=`@group(${this.groupIndex}) @binding(${o++}) var<uniform> uniforms: Uniforms;

`),i+=l.join(`
`)+`

`}if(this.varyings.length>0){i+=`struct Varyings {
`;let o=0;for(let a of this.varyings)i+=`	@location(${o++}) ${a.name}: ${this.getWgslType(a.type)},
`;i+=`};

`}for(let o of e.body)s+=this.emitExtraLine(o,e.body),o.isFunctionDeclaration?s+=this.emitFunction(o)+`
`:o.isComment?s+=this.emitComment(o,e.body):!o.isUniform&&!o.isVarying&&(s+=this.emitExpression(o)+`;
`);for(let o of this.polyfills.values())r=`${o}

`;return t+r+i+s.trimEnd()+`
`}},Pw=py});var my,gy,Iw,Dw=mi(()=>{my=class{constructor(e,t=null){this.node=e,this.parent=t,this.properties={}}setProperty(e,t){this.properties[e]=t}getProperty(e){let t=this.properties[e];return t===void 0&&this.parent!==null&&(t=this.parent.getProperty(e)),t}},gy=class{constructor(){this.block=null}addBlock(e){this.block=new my(e,this.block)}removeBlock(e){if(this.block===null||this.block.node!==e)throw new Error("THREE.Linker: No block to remove or block mismatch.");this.block=this.block.parent}processVariables(e){this.block.setProperty(e.name,e),e.value&&this.processExpression(e.value)}processUniform(e){this.block.setProperty(e.name,e)}processVarying(e){this.block.setProperty(e.name,e)}evalProperty(e){let t="";return e.isAccessor&&(t+=e.property),t}processExpression(e){if(e.isAccessor){let t=this.block.getProperty(this.evalProperty(e));t&&(e.linker.reference=t,t.linker.accesses.push(e))}else if(!(e.isNumber||e.isString)){if(e.isOperator){if(this.processExpression(e.left),this.processExpression(e.right),e.isAssignment){let t=this.block.getProperty(this.evalProperty(e.left));t&&t.linker.assignments.push(e)}}else if(e.isFunctionCall)for(let t of e.params)this.processExpression(t);else if(e.isReturn)e.value&&this.processExpression(e.value);else if(!(e.isDiscard||e.isBreak||e.isContinue)){if(e.isAccessorElements){this.processExpression(e.object);for(let t of e.elements)this.processExpression(t.value)}else if(e.isDynamicElement||e.isStaticElement)this.processExpression(e.value);else if(e.isFor||e.isWhile)this.processForWhile(e);else if(e.isSwitch)this.processSwitch(e);else if(e.isVariableDeclaration)this.processVariables(e);else if(e.isUniform)this.processUniform(e);else if(e.isVarying)this.processVarying(e);else if(e.isTernary)this.processExpression(e.cond),this.processExpression(e.left),this.processExpression(e.right);else if(e.isConditional)this.processConditional(e);else if(e.isUnary&&(this.processExpression(e.expression),e.isAssignment)){e.parent.hasAssignment!==!0&&(e.after=!1);let t=this.block.getProperty(this.evalProperty(e.expression));t&&t.linker.assignments.push(e)}}}}processBody(e){for(let t of e)this.processExpression(t)}processConditional(e){this.processExpression(e.cond),this.processBody(e.body);let t=e;for(;t.elseConditional;)t.elseConditional.cond&&this.processExpression(t.elseConditional.cond),this.processBody(t.elseConditional.body),t=t.elseConditional}processForWhile(e){e.initialization&&this.processExpression(e.initialization),e.condition&&this.processExpression(e.condition),e.afterthought&&this.processExpression(e.afterthought),this.processBody(e.body)}processSwitch(e){this.processExpression(e.discriminant);for(let t of e.cases){if(t.isDefault!==!0)for(let i of t.conditions)this.processExpression(i);this.processBody(t.body)}}processFunction(e){this.addBlock(e);for(let t of e.params)this.block.setProperty(t.name,t);this.processBody(e.body),this.removeBlock(e)}process(e){this.addBlock(e);for(let t of e.body)t.isFunctionDeclaration?this.processFunction(t):this.processExpression(t);this.removeBlock(e)}},Iw=gy});var xy,Lw,Uw=mi(()=>{Dw();xy=class{constructor(e,t){this.decoder=e,this.encoder=t,this.linker=new Iw}parse(e){let t=this.decoder.parse(e);return this.linker.process(t),this.encoder.emit(t)}},Lw=xy});function JO(n,e){let t=[],i=[];for(let{name:a,type:l}of e)t.push(a+": "+Pf[l],a+"Sampler: sampler"),i.push(a,a+"Sampler");if(!e.length)return{code:n,signatures:t,values:i};let s=Array.from(n.matchAll(/\bfn\s+(\w+)\s*\(/g),a=>a[1]),r=new RegExp("(\\bfn\\s+)?\\b("+s.join("|")+")\\s*\\(\\s*","g");return{code:n.replace(r,(a,l,c,u)=>a+(l?t:i).join(", ")+(n[u+a.length]===")"?"":", ")),signatures:t,values:i}}function Ow(n,e){let t=Bw.get(e);if(t?.source===n)return t.program;let i=[],s=n.replace(/\/\/[^\n]*|#include[^\n]*|precision highp float;|highp /g,"").replace(/uniform\s+(\w+)\s+([^;]+);/g,(b,A,S)=>S.split(",").map(R=>{let _=R.trim();if(!Pf[A])throw new TypeError("Unknown sky input type "+A);return i.push({name:_,type:A}),"uniform "+A+" "+_+";"}).join(`
`)).replace(/gl_FragCoord\.xy/g,"(floor(uvSky/pixelSize)+.5)");e==="display"&&i.push({name:"aspect",type:"float"},{name:"tanFov",type:"float"},{name:"toSky",type:"mat3"},{name:"cameraWorld",type:"mat4"});let r=i.filter(b=>b.type.startsWith("sampler")),o=i.filter(b=>!b.type.startsWith("sampler")),a=new Lw(new Ew,new yy).parse(s),l=a.match(/struct Varyings\s*\{[^}]*\};/);if(!l||!/\bfn\s+main\s*\(/.test(a))throw new Error("Unsupported Three.js WGSL encoder output for sky pass "+e);let c=a.slice(l.index+l[0].length).replace(/\buniforms\./g,"").replace(/\bmain\s*\(/g,"skyBody(").replace(/\bgl_FragColor\b/g,"skyResult").replace(/mat3x3(?:f|<f32>)\(\s*cameraBasis\s*\)/g,"mat3x3f(cameraBasis[0].xyz, cameraBasis[1].xyz, cameraBasis[2].xyz)"),u=c.indexOf("fn "),d=c.slice(0,u).replace(/\blet /g,"const ")+c.slice(u).replace(/\b(?:let|const) /g,"var "),{code:h,signatures:f,values:m}=JO(d,r),y=["screenUV: vec2f",...o.map(b=>"input_"+b.name+": "+Pf[b.type]),...f],x=o.map(b=>"var<private> "+b.name+": "+Pf[b.type]+";"),g=o.map(b=>b.name+" = input_"+b.name+";");e==="display"?(x.push("var<private> skyCoord: vec3f;","var<private> worldRay: vec3f;"),g.push("let ray = vec3f((screenUV * 2. - 1.) * vec2f(aspect, 1.) * tanFov, -1.);","skyCoord = toSky * ray;","worldRay = (cameraWorld * vec4f(ray, 0.)).xyz;")):(x.push("var<private> uvSky: vec2f;"),g.push("uvSky = screenUV;"));let E={wgsl:["fn weather_"+e+"("+y.join(", ")+") -> vec4f {",...g,"skyBody("+m.join(", ")+");","return skyResult;","}","var<private> skyResult: vec4f;",...x,h].join(`
`),controls:o,images:r};return Bw.set(e,{source:n,program:E}),E}var yy,Pf,Bw,Vw=mi(()=>{Rw();Fw();Uw();yy=class extends Pw{emitTextureAccess(e){let[t,i,s="0."]=e.params.map(r=>this.emitExpression(r));return"textureSampleLevel("+t+", "+t+"Sampler, "+i+", "+s+")"}},Pf={float:"f32",int:"i32",vec2:"vec2f",vec3:"vec3f",vec4:"vec4f",mat3:"mat3x3f",mat4:"mat4x4f",sampler2D:"texture_2d<f32>",sampler3D:"texture_3d<f32>"},Bw=new Map});var kw={};Ry(kw,{createSkyBackend:()=>eV});function QO(n,e,t,i){let{wgsl:s,controls:r,images:o}=Ow(t,i),a=[Tw()],l=[];for(let{name:h,type:f}of r){if(h==="cameraWorld"){a.push(xw);continue}let m=e[h];if(!m)throw new TypeError("Missing "+i+" uniform "+h);let y=bw(m.value,m.value?.isColor?"color":f);l.push({node:y,ref:m}),a.push(y)}let c;for(let{name:h,type:f}of o){let m=e[h];if(!m)throw new TypeError("Missing "+i+" texture "+h);!m.value&&!c&&(c=new Di(new Uint8Array(4),1,1),c.minFilter=c.magFilter=bt,c.needsUpdate=!0),h==="cloudNoise"&&fv(n,m.value);let y=f==="sampler3D"?vw(m.value):_w(m.value??c);l.push({node:y,ref:m}),a.push(y,yw(y))}let u=new Us;u.name="AllWeatherJS "+i,u.depthWrite=u.depthTest=!1,u.side=Bn,u.vertexNode=i==="display"?ly(af.xy,n.reversedDepthBuffer?0:1,1):ly(af.x,af.y.negate(),0,1),u.fragmentNode=Sw(s)(...a),c&&u.addEventListener("dispose",()=>c.dispose());let d=new ln(new xs(2,2),u);return d.frustumCulled=!1,d.onBeforeRender=()=>{for(let{node:h,ref:f}of l)h.value=f.value??c},d}async function eV(n){if(!n.backend?.isWebGPUBackend)throw new TypeError("Expected the native WebGPU backend");return{maxTextureSize:n.backend.device.limits.maxTextureDimension2D,target:e=>new Ii(1,1,e),makePass:(e,t,i,s)=>QO(n,e,t,s)}}var zw=mi(()=>{Ts();ay();Mw();Vw();bm()});var iV={};Ry(iV,{ACESFilmicToneMapping:()=>ua,Color:()=>rt,PerspectiveCamera:()=>Mn,SRGBColorSpace:()=>Un,Scene:()=>_i,Vector3:()=>D,WebGLRenderer:()=>ph,airPerspective:()=>bv,airShafts:()=>_c,createWeather:()=>tv,createWeatherSky:()=>qw,nextWeather:()=>pc,prepareSky:()=>Ah,presets:()=>gc,shadowLookup:()=>yc});Ts();var xh=Object.freeze([.247,.685]),yh=Object.freeze([.48,-.41]),fc=Object.freeze([-152,-271,44]);function D_(n,e){if(!(n instanceof Uint8Array)||!Number.isInteger(e)||e<8||n.length!==e*e*4)throw RangeError("Expected an RGBA8 weather map");for(let t=0;t<e;t++){let i=t*e,s=(t+e-1)%e*e,r=(t+1)%e*e,o=(t+e-2)%e*e,a=(t+2)%e*e;for(let l=0;l<e;l++){let c=(l+e-1)%e,u=(l+1)%e,d=6*n[4*(i+l)]+4*(n[4*(i+c)]+n[4*(i+u)])+4*(n[4*(s+l)]+n[4*(r+l)])+2*(n[4*(s+c)]+n[4*(r+u)]+n[4*(s+u)]+n[4*(r+c)])+n[4*(o+c)]+n[4*(a+u)];n[4*(i+l)+3]=d+16>>5}}return n}function N2(n,e,t,i){let s=n.width,r=n.data,o=((e+yh[0]*t)/52428.8+xh[0])*s-.5,a=((i+yh[1]*t)/52428.8+xh[1])*s-.5,l=Math.floor(o),c=Math.floor(a),u=o-l,d=a-c,h=l-s*Math.floor(l/s),f=c-s*Math.floor(c/s),m=4*h+3,y=h===s-1?3:m+4,x=4*s*f,g=f===s-1?0:x+4*s;return((r[x+m]*(1-u)+r[x+y]*u)*(1-d)+(r[g+m]*(1-u)+r[g+y]*u)*d)/255}var Ks=23;function L_(n,e,t,i,s,r){return N2(n,e+i.x+fc[0]-s*Ks,307+i.y+fc[1],t+i.z+fc[2]-r*Ks)}var _h=.348,om=.611;function U_(n){let e=Math.min(1,Math.max(0,(n-_h)/(om-_h)));return e*e*(3-2*e)}var P2=(n,e)=>{let t=Math.sin(n*127.1+e*311.7)*43758.5453;return t-Math.floor(t)},B_=(n,e,t)=>{let i=c=>c-t*Math.floor((c+t*.5)/t),s=(c,u)=>P2(i(c),i(u)),r=Math.floor(n),o=Math.floor(e),a=n-r,l=e-o;return a=a*a*(3-2*a),l=l*l*(3-2*l),(s(r,o)*(1-a)+s(r+1,o)*a)*(1-l)+(s(r,o+1)*(1-a)+s(r+1,o+1)*a)*l},vh;function bh(){if(vh)return vh;let n=new Uint8Array(512*512*4);for(let e=0;e<512;e++)for(let t=0;t<512;t++){let i=(t+.5)*32-8192,s=(e+.5)*32-8192,r=(e*512+t)*4;n[r]=Math.round(255*(B_(i*77/16384,s*77/16384,77)*.7+B_(i*158/16384+21,s*158/16384+21,158)*.3))}D_(n,512);for(let e=0;e<512;e++)for(let t=0;t<512;t++){let i=(e*512+t)*4,s=n[(e*512+(t+1&511))*4]-n[(e*512+(t+511&511))*4],r=n[((e+1&511)*512+t)*4]-n[((e+511&511)*512+t)*4];n[i+1]=Math.min(255,Math.max(0,128+s)),n[i+2]=Math.min(255,Math.max(0,128+r))}return vh={width:512,height:512,data:n},vh}var am=n=>Number.isFinite(n)&&Number.isFinite(Math.fround(n)),lm=(n,e)=>am(n)&&n>0&&Number.isFinite(Math.fround(e/n));function O_(n){if(n===void 0)return null;let{x:e,z:t,width:i,depth:s}=n??{};if(!am(e)||!am(t)||!lm(i,2)||!lm(s,2))throw new RangeError("Expected cloudscape x, z and positive width and depth");return Object.freeze({x:e,z:t,across:2/i,along:2/s})}function V_(n,e){if(n==null)return null;if(typeof n!="object"||Array.isArray(n))throw new TypeError("Expected a cloudscape");let{bearing:t=0,spacing:i=320,development:s=.35,streets:r=.3,shelf:o=0,cirrus:a=.25,ripples:l=0,stratus:c=0}=n;if(!lm(i,320))throw new RangeError("Expected positive cloud spacing in metres");let u=[s,r,o,a,l,c];if(!Number.isFinite(t)||u.some(h=>!Number.isFinite(h)||h<0||h>1))throw new RangeError("Invalid cloudscape direction or layer weight");let d=t%360*Math.PI/180;return Object.freeze({originX:e.x,originZ:e.z,axisX:Math.cos(d),axisZ:Math.sin(d),spacing:i,development:s,streets:r,shelf:o,cirrus:a,ripples:l,stratus:c,shower:O_(n.shower),opening:O_(n.opening)})}function k_(n,e,t){let i=n.cloudscape,s=i.shower,r=e+(n.flow.x-i.originX)-s.x-n.windX*Ks,o=t+(n.flow.z-i.originZ)-s.z-n.windZ*Ks,a=(r*i.axisX+o*i.axisZ)*s.across,l=(r*i.axisZ-o*i.axisX)*s.along,c=Math.max(0,Math.min(1,(1-a*a-l*l)/.84));return c*c*(3-2*c)}function pc({season:n,hour:e,day:t,weather:i},s){let r=Math.imul(s+1,73244475)^Math.imul(t+23,668265261)^Math.imul(n+1,295559667);r=Math.imul(r^r>>>16,2146121005),r=Math.imul(r^r>>>15,2221713035);let o=((r^r>>>16)>>>0)/4294967296;if(i==="storm"||i==="rain"||i==="snow")return"cloudy";if(i==="fog")return e>=7&&e<=14?"clear":"cloudy";let l=e<8.5||e>21?[.19,.25,.49,.32][n]??.22:0;if(o<l)return"fog";if(i!=="cloudy")return"cloudy";let c=[.36,.51,.49,.46][n]??.4,u=(o-l)/(1-l);return u<c?n===3?"snow":n===0&&u<.11?"storm":"rain":u>.86?"clear":"fair"}var z_=[.005802,.013558,.0331],G_=[65e-5,.001881,85e-6],F2=.003996,H_=.00444,Sa=n=>n*n,W_=n=>Math.max(0,Math.min(1,n));function $_(n){return[Math.exp(-n/8),Math.exp(-n/1.2),Math.max(0,1-Math.abs(n-25)/15)]}function q_(n,e){let t=41731600-n*n,i=n*e;return Math.sqrt(i*i+t)-i}function X_(n,e,t){return Math.sqrt(n*n+t*(t+2*n*e))-6360}function Y_(n){return Math.sqrt(1-Sa(6360/n))}function mc(n,e,t=64){let i=6360+n;if(e<-Y_(i))return[0,0,0];let s=q_(i,e),r=Math.max(0,-e*i),o=0,a=0,l=0;function c(u,d){if(u<=0)return;let h=Math.ceil(t*u/s);for(let f=0;f<h;f++){let m=u*(2*f+1)/(h*h),y=r+d*(u*Sa(f/h)+m*.5),[x,g,w]=$_(X_(i,e,y));o+=x*m,a+=g*m,l+=w*m}}return c(r,-1),c(s-r,1),z_.map((u,d)=>Math.exp(-o*u-a*H_-l*G_[d]))}var Nr;function j_(n,e){if(!Nr){Nr=new Float32Array(82);for(let o=0;o<41;o++){let[a,l,c]=mc(.42,Sa(o/40),96);Nr[o*2]=l/a,Nr[o*2+1]=c/a}}let t=Math.sqrt(W_(e))*40,i=Math.min(39,Math.floor(t)),s=i*2,r=t-i;return n.r=1,n.g=Nr[s]*(1-r)+Nr[s+2]*r,n.b=Nr[s+1]*(1-r)+Nr[s+3]*r,n}function I2(n,e){let t=[],i=q_(6360,n),s=[1,1,1];for(let r=0;r<e;r++){let o=i*(2*r+1)/(e*e),a=i*Sa(r/e)+o*.5,l=X_(6360,n,a),[c,u,d]=$_(l),h={height:l,t:a,ratio:1/(l+6360),shadow:-Y_(l+6360),source:[]};for(let f=0;f<3;f++){let m=c*z_[f],y=m+u*H_+d*G_[f],x=-Math.expm1(-o*y),g=s[f]*x/y;h.source.push(m*g,u*F2*g),s[f]*=1-x}t.push(h)}return t}function D2(n){for(let t of n){t.grid=new Float64Array(294),t.scale=9216/(1-t.shadow);for(let i=0;i<=96;i++){let s=i*i/t.scale+t.shadow;t.grid.set(mc(t.height,s,48),3*i)}}}function L2(n,e,t){let i=3*(1+t*t)/(16*Math.PI),s=.78,r=i*2*(1-s*s)/((2+s*s)*Math.pow(1+s*s-2*s*t,1.5)),o=[0,0,0];for(let a of n){let l=(6360*e+a.t*t)*a.ratio;if(l<a.shadow)continue;let c=a.source;if(a.grid){let u=Math.sqrt((l-a.shadow)*a.scale),d=Math.floor(u),h=u-d,f=1-h;for(let m=0;m<3;m++){let y=3*d+m;o[m]+=(f*a.grid[y]+h*a.grid[y+3])*(c[2*m]*i+c[2*m+1]*r)}}else{let u=mc(a.height,l,128);for(let d=0;d<3;d++)o[d]+=u[d]*(c[2*d]*i+c[2*d+1]*r)}}return o}var U2=(n,e,t)=>n*e+Math.sqrt(Math.max(0,(1-n*n)*(1-e*e)))*t;var Zn=Object.freeze({view:40,sun:45,back:16,below:12,range:.5});function Z_(){let{view:n,sun:e,back:t,below:i,range:s}=Zn,r=new Uint8Array(n*e*t*4);for(let o=0;o<n;o++){let a=Sa(o/(n-1)),l=I2(a,40);D2(l);for(let c=0;c<e;c++){let u=(c-i)/(e-i-1),d=u*Math.abs(u);for(let h=0;h<t;h++){let f=1-2*Sa(h/(t-1)),m=4*(o+n*(c+e*h)),y=L2(l,d,U2(a,d,f));for(let x=0;x<3;x++)r[m+x]=Math.round(255*Math.cbrt(W_(y[x]/s)));r[m+3]=255}}}return r}var cm=Math.PI/180,Js=(n,e,t)=>{let i=Math.max(0,Math.min(1,(t-n)/(e-n)));return i*i*(3-2*i)};function um(n,e=225,t=39,i=0,s={}){let r=23.44*cm*Math.sin(2*Math.PI*(e-81)/365),o=t*cm,a=(n-12)*Math.PI/12,l=i*cm,c=-Math.cos(r)*Math.sin(a),u=Math.sin(r)*Math.cos(o)-Math.cos(r)*Math.sin(o)*Math.cos(a);return s.x=Math.cos(l)*c+Math.sin(l)*u,s.z=Math.sin(l)*c-Math.cos(l)*u,s.y=Math.sin(r)*Math.sin(o)+Math.cos(r)*Math.cos(o)*Math.cos(a),s}function Th(n,e,t){let i=um(n.hour,n.day,e,t,n.sun);um(n.hour+11.47,n.day+172,e,t,n.moon);let s=1-Js(-.19,.051,i.y),r=(1-Js(.055,.52,i.y))*Js(-.175,.017,i.y),o=Js(-.053,.104,i.y),a=Js(-.01,.22,n.moon.y)*s,l=Js(.52,.98,n.clouds);n.night=s,n.sunset=r,n.daylight=o,n.moonlight=a,j_(n.tint,i.y);let c=1-(1-l*.63)*(1-n.fog)*(1-.59*n.rain)*(1-.42*n.snow),u=1-.46*n.rain-.23*n.storm+.23*n.snow,d=(1-s)*u,h=d*(.6-.15*l),{horizon:f}=n;if(f.r=.009+d*(.232+.331*r)*(1-c)+h*c*.934,f.g=.015+d*(.356+.001*r)*(1-c)+h*c,f.b=.037+d*(.631-.247*r)*(1-c)+h*c*1.091,n.sunlight=o*(1-.82*l)*(1-.88*n.rain)*(1-.77*n.snow)*(1-.92*n.fog),n.ambient=.065+.51*(1-s)*(.82+.18*o)*u,n.cloudscape&&!n.passage){let m=n.cloudscape.shelf*Js(.28,.74,n.clouds),x=1-(1-(1-.85*m)*(.33+.67*Js(-.04,.23,i.y)))*(1-s);f.r*=x,f.g*=x,f.b*=x,n.ambient*=x;let g=n.cloudscape.stratus*Math.min(1,n.clouds/.15);n.sunlight*=Js(-.029,.146,i.y)*Math.exp(-2.36*g),n.ambient+=.082*g*o*(1-m)}}var Pr=n=>Math.min(1,Math.max(0,n));var Bi=(n,e)=>n<0?0:Math.exp(-n/e);function K_(n,e,t,i){let s=n>=-.116&&n<2.4&&e>0;if(i.age=s?n:2.4,i.leader=i.returnStroke=i.impact=i.afterglow=i.bolt=i.charge=0,!s)return i;let r=(t&1)===1,o=Pr((n+.116)/.116);if(i.leader=o*(.91+.09*o),n<0)return i.bolt=e*(.008+.041*o)*o,i.charge=e*.066*o*o,i;let a=n-(r?.143:.154),l=n-(r?.379:.307),c=Bi(n,.052)*1.41+Bi(a,.042)*(r?1.06:.86)+Bi(l,.064)*(r?.73:.32),u=Bi(n,.269)+.42*Bi(a,.19)+.53*Bi(l,.31);return i.returnStroke=Pr(c)*e,i.bolt=e*Pr(c+.117*u)*Pr((.96-n)*4),i.impact=e*Pr(1.38*Bi(n,.081)+.84*Bi(a,.068)+(r?.67:.29)*Bi(l,.108)),i.afterglow=e*Pr((1-Math.exp(-n*39))*.82*Bi(n,.47)+.19*Bi(a,.31)+.17*Bi(l,.41))*Pr((2.4-n)*1.8),i.charge=Pr(.71*i.returnStroke+.66*i.afterglow+.12*i.impact),i}function Ma(n){return n=Math.imul(n^n>>>16,2146121005),n=Math.imul(n^n>>>15,2221713035),((n^n>>>16)>>>0)/4294967296}function J_(n,e){let t=0,i=1/0,s=!1,r={},o={};function a(u,d){let h=Ma(n+11*t+7);i=u+(d?1.8+h*2.7:7+h*14),o.time=1/0}function l(u,d){if(o.time===i)return;let h=n+11*t,f=2*Math.PI*Ma(h+1),m=420+1590*Ma(h+2);o.x=(d?.x??0)+m*Math.sin(f),o.z=(d?.z??0)-m*Math.cos(f),o.y=385+Ma(h+3)*197,o.strength=u.storm*(.62+.38*Ma(h+4)),o.time=i,o.id=u.flash.id+1}function c(u,d){let h=u.flash;if(u.storm<.15){u.charge=0,h.strength=0,s=!1,i=1/0,u.strike=null;return}s||(a(u.time,!0),s=!0);let f=!1;for(;i<=u.time;)l(u,d),Object.assign(h,o),t++,a(i,!1),f=!0;let m=u.time>=i-.116;m&&l(u,d);let y=m?o:h,x=u.time-y.time;if(x<2.4&&y.strength>0){u.strike=K_(x,y.strength,y.id-1,r),r.source=y,r.id=y.id;let g=2*Math.PI*Ma(n+11*y.id+5);r.cloudX=y.x+y.y*.36*Math.sin(g),r.cloudZ=y.z+y.y*.36*Math.cos(g),u.charge=m?0:r.charge}else u.charge=0,u.strike=null;f&&u.time-h.time<1.8&&e&&e({...h})}return c.reset=()=>{s=!1,i=1/0},c}function Q_(n,e,t){n?(e.set(n.axisX,n.axisZ,n.originX,n.originZ),t.set(n.phase,n.weight,n.twist,n.scale)):(e.set(0,0,0,0),t.set(0,0,0,0))}var hm=`
uniform vec4 stormAxis,stormTiming;
vec2 stormCell(vec2 positionXZ){
  vec2 rel=(positionXZ-stormAxis.zw)*stormTiming.w;
  float side=dot(rel,vec2(-stormAxis.y,stormAxis.x));
  float localPhase=stormTiming.x-dot(rel,stormAxis.xy)
    +.61*sin(side*.68+stormTiming.z)+.24*sin(side*2.08-stormTiming.z);
  return vec2(localPhase,side);
}
float stormRain(vec2 positionXZ){
  float age=stormCell(positionXZ).x;
  return smoothstep(9.,11.8,age)-smoothstep(18.1,22.4,age);
}
`,nG=hm+`
vec2 stormBend(vec2 stem){
  if(stormTiming.y<=0.)return vec2(0.);
  vec2 cell=stormCell(stem);
  float t=cell.x;
  float gust=smoothstep(3.1,5.,t)-smoothstep(5.6,7.45,t);
  float blast=smoothstep(8.35,10.7,t)-smoothstep(19.5,23.,t);
  float curl=sin(t*2.38+cell.y*1.41+stormTiming.z)+.46*sin(t*4.8-cell.y*3.1);
  float shove=.125*gust+blast*(.122+.045*curl);
  vec2 side=vec2(-stormAxis.y,stormAxis.x);
  return stormTiming.y*shove*(stormAxis.xy+side*.37*sin(t*1.51-cell.y*2.2+stormTiming.z));
}`;var Mh=(n,e=0,t=1)=>Math.min(t,Math.max(e,n)),wa=(n,e)=>n-e*Math.floor(n/e),Kn=(n,e,t)=>n+(e-n)*t,fm=(n,e)=>-Math.expm1(-n/e),ev=["clouds","speed","rain","fog","snow","storm"];function Fr(...n){return Object.freeze(Object.fromEntries(ev.map((e,t)=>[e,n[t]])))}var gc=Object.freeze({clear:Fr(.06,2.1,0,0,0,0),fair:Fr(.42,4.6,0,0,0,0),cloudy:Fr(.77,5.1,0,.03,0,0),fog:Fr(.6,1.3,0,.89,0,0),drizzle:Fr(.74,3.8,.22,.16,0,0),rain:Fr(.92,7.3,.79,.15,0,0),storm:Fr(.98,13.2,1,.1,0,1),snow:Fr(.86,2.6,0,.21,.9,0)});function dm(n){if(typeof n=="string"){if(!Object.hasOwn(gc,n))throw new RangeError("Unknown weather preset: "+n);return gc[n]}if(!n||typeof n!="object")throw new TypeError("Expected a preset or weather controls");let e={};for(let t of Object.keys(n)){if(!ev.includes(t))throw new RangeError("Unknown weather control: "+t);if(!Number.isFinite(n[t]))throw new TypeError("Expected a finite "+t);e[t]=Mh(n[t],0,t==="speed"?45:1)}return e}function Sh(n,e,t,i,s){return Kn(e,t,fm(n,t>e?i:s))}function tv({preset:n="fair",hour:e=17+40/60,day:t=225,latitude:i=39,north:s=0,season:r=0,direction:o=249,seed:a=0,timeScale:l=1,forecastEvery:c=0,localRain:u=!1,transition:d=3,flashes:h=!0,onLightning:f,stormFront:m=null,rainbow:y=0,cloudscape:x=null}={}){if(![e,t,i,s,r,o,a,l,c,d,y].every(Number.isFinite)||Math.abs(i)>90||!Number.isInteger(r)||r<0||r>3||y<0||y>1||d<0||l<0||c<0||c>0&&c<1)throw new RangeError("Invalid climate or time settings");let g=u?bh():null,w={...gc.fair,...dm(n)},E=typeof n=="string"?n:"custom",b=0,A=o*Math.PI/180,S=J_(a|0,f),R=le=>(le=Math.imul(le^le>>>16,2146121005),le=Math.imul(le^le>>>15,2221713035),(le^le>>>16)/2147483648),_=R(a|0)*12672,C=R(Math.imul(a|0,587))*12672,T={...w,time:0,hour:wa(e,24),day:1+wa(t-1,365),season:r,rainbow:y,flow:{x:_,y:0,z:C},airTravel:0,windX:0,windZ:0,wind:0,sun:{},moon:{},horizon:{},tint:{},passage:null,strike:null,front:w.rain,charge:0,flash:{id:0,x:0,y:0,z:0,time:-2,strength:0},wetness:w.rain,leafWater:w.rain,fabric:w.rain,snowCover:w.snow};x!=null&&(T.cloudscape=V_(x,T.flow));function I(){T.wind=Mh(T.speed/7.5,0,2),T.windX=.45*T.speed*Math.sin(A),T.windZ=-.45*T.speed*Math.cos(A)}let L=null,$=0,Z=-1,k=!1,Y={},j={},te={x:0,z:0};function ue(le,me){le.clouds=me.clouds,le.speed=me.speed,le.front=me.front,le.fog=me.fog,le.snow=me.snow,le.storm=me.storm}function pe(le){if(le!==null&&(typeof le?.sample!="function"||!Number.isFinite(le.duration)||le.duration<=0||!Array.isArray(le.events)))throw new TypeError("Expected a storm front or null");return!le&&!L?T:(L&&ue(T,j),L=le,$=T.time,Z=-1,k=!1,T.passage=T.strike=null,T.charge=0,T.flash.strength=0,S.reset(),le&&(ue(j,T),Y.travel=Y.coveredTime=0),he(0,te))}function ye(le,me,ot){ue(j,T);let tt=Y.travel,lt=Y.coveredTime,De=T.passage=L.sample(T.time+le-$,me?.x,me?.z,Y),qe=De.weight,mt=De.travel-tt,Bt=le>0?ot*Mh((De.coveredTime-lt)/le):0;if(T.airTravel+=(mt-Bt)*.306,T.flow.x-=1.531*(mt*De.axisX-Bt*Math.sin(A)),T.flow.z-=1.531*(mt*De.axisZ+Bt*Math.cos(A)),T.flow.y=-.038*T.airTravel,T.speed=Kn(T.speed,De.speed,qe),T.wind=Mh(T.speed/7.5,0,2),T.windX=Kn(T.windX,De.windX,qe),T.windZ=Kn(T.windZ,De.windZ,qe),T.front=Kn(T.front,De.band,qe),T.rain=Kn(T.rain,De.rain,qe),T.storm=Kn(T.storm,De.storm,qe),T.snow*=1-qe,T.clouds=Kn(T.clouds,De.clouds,qe),T.fog=Kn(T.fog,De.fog,qe),!h){De.bolt=De.charge=De.leader=De.returnStroke=De.impact=De.afterglow=0,De.source=null,T.strike=null;return}if(T.charge=De.charge,De.event>Z){Z=De.event;let Ot=L.events[De.event];Object.assign(T.flash,Ot,{time:$+Ot.time,id:T.flash.id+1}),k=!0}De.id=T.flash.id+(De.age<0?1:0),T.strike=De.source?De:null}function Ee(le,me){L&&ue(T,j);let ot=d===0?1:fm(le,d),tt=d===0?1:fm(le,d*1.35),lt=le*w.speed+d*(T.speed-w.speed)*ot;T.speed=Kn(T.speed,w.speed,ot),T.airTravel+=lt*.306,T.flow.x-=Math.sin(A)*lt*1.531,T.flow.y=-.038*T.airTravel,T.flow.z+=Math.cos(A)*lt*1.531,I(),T.front=Kn(T.front,w.rain,tt),T.snow=Kn(T.snow,w.snow,tt),T.storm=Kn(T.storm,w.storm,tt),T.clouds=Kn(T.clouds,w.clouds,ot),T.fog=Kn(T.fog,w.fog,ot),T.rain=T.front*dt(me),L&&ye(le,me,lt);let De=1.28-.82*T.clouds;T.wetness=Sh(le,T.wetness,T.rain,4.4,39/De),T.fabric=Sh(le,T.fabric,T.rain,3.3,25/De),T.leafWater=Sh(le,T.leafWater,T.rain,1.45,12/De),T.snowCover=Sh(le,T.snowCover,T.snow,42,110/(De+T.rain*2.7)),T.time+=le;let qe=T.hour+le*l/3600;T.day=1+wa(T.day-1+Math.floor(qe/24),365),T.hour=wa(qe,24),!L&&h&&S(T,me)}function at(le,me){let ot=T.time+le;for(;L&&T.time<ot;){let tt=$+L.duration,lt=Math.min(tt,ot,T.time+.1);Ee(lt-T.time,me),T.time=lt,lt>=tt-1e-9&&(L=null,T.passage=T.strike=null,T.charge=0,T.flash.strength=0,T.cloudscape?.shower&&(T.rain=T.front*dt(me)))}(le===0||T.time<ot)&&Ee(ot-T.time,me)}function dt(le){return T.cloudscape?.shower&&!L?k_(T,le?.x??0,le?.z??0):g&&T.front>0?U_(L_(g,le?.x??0,le?.z??0,T.flow,T.windX,T.windZ)):1}function ft(le,{immediate:me=!1}={}){let ot=dm(le);return Object.keys(ot).length?(L&&pe(null),ie(le,ot,me)):T}function ie(le,me,ot){return Object.assign(w,me),E=typeof le=="string"?le:"custom",ot&&(Object.assign(T,me),"rain"in me&&(T.front=me.rain),I(),T.cloudscape?.shower&&(T.rain=T.front*dt(te)),h&&T.storm<.15&&S(T),Th(T,i,s)),T}function he(le,me){if(!Number.isFinite(le)||le<0||le>86400)throw new RangeError("dt must be 0 to 86400 seconds");if(me&&(!Number.isFinite(me.x)||!Number.isFinite(me.z)))throw new TypeError("Expected observer.x and observer.z");te.x=me?.x??0,te.z=me?.z??0;let ot=T.time+le;for(;c>0&&(b+1)*c<=ot;){at((b+1)*c-T.time,me);let tt=pc({season:r,hour:T.hour,day:T.day,weather:E},++b+(a|0));ie(tt,dm(tt),!1)}return at(ot-T.time,me),Th(T,i,s),k&&(k=!1,L&&f&&T.time-T.flash.time<1.6&&f({...T.flash})),T}function W(le){if(!Number.isFinite(le))throw new TypeError("Expected a finite hour");return T.hour=wa(le,24),Th(T,i,s),T}function je(le){if(!Number.isFinite(le))throw new TypeError("Expected a finite bearing");A=wa(le,360)*Math.PI/180,L||g||T.cloudscape?.shower?he(0,te):I()}return m!==null?pe(m):he(0),T.cloudscape?.shower&&(T.wetness=T.leafWater=T.fabric=T.rain),{state:T,set:ft,setHour:W,setDirection:je,setStormFront:pe,update:he,get stormFront(){return L},get preset(){return E}}}Ts();function pm(n,e){function t(){return e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296}let i=n+2,s=i*i,r=i*s,o=new Float32Array(r),a=new Float32Array(r),l=new Float32Array(r),c=new Float32Array(r),u=new Float32Array(r),d=new Float32Array(r);for(let x=1;x<=n;x++)for(let g=1;g<=n;g++)for(let w=1;w<=n;w++){let E=w+g*i+x*s;o[E]=.08+.84*t(),a[E]=.08+.84*t(),l[E]=.08+.84*t();let b=t()*Math.PI*2,A=t()*2-1,S=Math.sqrt(1-A*A);c[E]=Math.cos(b)*S,u[E]=Math.sin(b)*S,d[E]=A}let h=x=>x===0?n:x>n?1:x;for(let x=0;x<i;x++)for(let g=0;g<i;g++)for(let w=0;w<i;w++){let E=w+g*i+x*s,b=h(w)+h(g)*i+h(x)*s;o[E]=o[b],a[E]=a[b],l[E]=l[b],c[E]=c[b],u[E]=u[b],d[E]=d[b]}function f(x,g,w){x*=n,g*=n,w*=n;let E=Math.floor(x),b=Math.floor(g),A=Math.floor(w);x-=E,g-=b,w-=A;let S=E+1+(b+1)*i+(A+1)*s,R=2;for(let _=-1;_<=1;_++)for(let C=-1;C<=1;C++){let T=S+_*s+C*i;for(let I=-1;I<=1;I++){let L=T+I,$=I+o[L]-x,Z=C+a[L]-g,k=_+l[L]-w;R=Math.min(R,$*$+Z*Z+k*k)}}return 1-Math.sqrt(R)}let m=x=>x*x*x*(x*(x*6-15)+10);function y(x,g,w){x*=n,g*=n,w*=n;let E=Math.floor(x),b=Math.floor(g),A=Math.floor(w);x-=E,g-=b,w-=A;let S=E+1+(b+1)*i+(A+1)*s,R=m(x),_=m(g),C=m(w),T=0;for(let I=0;I<2;I++)for(let L=0;L<2;L++){let $=S+I*s+L*i,Z=(L?_:1-_)*(I?C:1-C),k=x*c[$]+(g-L)*u[$]+(w-I)*d[$],Y=(x-1)*c[$+1]+(g-L)*u[$+1]+(w-I)*d[$+1];T+=Z*(k+(Y-k)*R)}return T}return{cells:f,waves:y}}function nv(n=96){let e=pm(21,621),t=pm(11,1701),i=pm(5,1982),s=new Uint8Array(n**3*2),r=a=>Math.max(0,Math.min(255,Math.round(a*255))),o=0;for(let a=0;a<n;a++)for(let l=0;l<n;l++)for(let c=0;c<n;c++){let u=(c+.5)/n,d=(l+.5)/n,h=(a+.5)/n,f=i.waves(u,d,h),m=t.waves(u,d,h),y=.59*i.cells(u,d,h)+.29*t.cells(u,d,h)+.12*e.cells(u,d,h);s[o++]=r(.48+1.3*(y-.5)+.19*m),s[o++]=r(.5+.83*f+.3*m+.15*e.waves(u,d,h))}return s}function mm(){return{daylight:Z_(),noise:nv()}}var Rt=Object.freeze({radius:6360,top:100,rayleigh:[.005802,.013558,.0331],ozone:[65e-5,.001881,85e-6],aerosol:.003996,extinction:.00444,albedo:.3}),Oi=Object.freeze({beam:[256,64],bounce:[32,32]}),{radius:gn,top:ts,rayleigh:iv,ozone:B2,aerosol:O2,extinction:V2,albedo:k2}=Rt,wh=Math.sqrt(ts*(2*gn+ts)),xc=n=>Math.max(0,Math.min(1,n));function z2(n,e){let t=Math.exp(-n/8),i=Math.exp(-n/1.2),s=Math.max(0,1-Math.abs(n-25)/15);for(let r=0;r<3;r++)e[r]=t*iv[r]+i*O2,e[r+3]=t*iv[r]+i*V2+s*B2[r];return e}var sv=n=>-Math.sqrt(n*(2*gn+n))/(gn+n);function rv(n,e){let t=gn+n,i=t*e;return Math.sqrt(i*i+(ts-n)*(2*gn+ts+n))-i}function G2(n,e){let t=gn+n,i=t*e,s=i*i-n*(2*gn+n);return e<0&&s>=0?n*(2*gn+n)/(-i+Math.sqrt(s)):-1}function H2(){let[n,e]=Oi.beam,t=new Float32Array(4*n*e);for(let i=0,s=0;i<e;i++){let r=i/(e-1)*wh,o=Math.sqrt(gn*gn+r*r)-gn,a=ts-o,l=r+wh;for(let c=0;c<n;c++,s+=4){let u=a+c/(n-1)*(l-a),d=u<=1e-6?1:((ts-o)*(2*gn+ts+o)-u*u)/(2*(gn+o)*u),h=o>=ts?[1,1,1]:mc(o,Math.max(sv(o)+1e-12,Math.min(1,d)),48);t[s]=h[0],t[s+1]=h[1],t[s+2]=h[2],t[s+3]=1}}return t}function gm(n,e,t,i){let[s,r]=Oi.beam,o=sv(e),a=xc((t-o+.0046)/.0092);if(a<=0)return i[0]=i[1]=i[2]=0,i;let l=Math.sqrt(e*(2*gn+e)),c=ts-e,u=xc((rv(e,Math.max(t,o))-c)/(l+wh-c))*(s-1),d=xc(l/wh)*(r-1),h=Math.min(s-2,Math.floor(u)),f=Math.min(r-2,Math.floor(d)),m=u-h,y=d-f,x=4*(h+s*f),g=a*a*(3-2*a);for(let w=0;w<3;w++){let E=n[x+w]*(1-m)+n[x+4+w]*m,b=n[x+4*s+w]*(1-m)+n[x+4*s+4+w]*m;i[w]=g*(E*(1-y)+b*y)}return i}function W2(n){let[e,t]=Oi.bounce,i=new Float32Array(4*e*t),s=8,r=8,o=24,a=new Float64Array(6),l=new Float64Array(3);for(let c=0,u=0;c<t;c++){let d=.001+(ts-.002)*(c/(t-1))**2;for(let h=0;h<e;h++,u+=4){let f=-1+2*h/(e-1),m=Math.sqrt(Math.max(0,1-f*f)),y=[0,0,0],x=[0,0,0];for(let g=0;g<s;g++)for(let w=0;w<r;w++){let E=-1+2*(g+.5)/s,b=Math.sqrt(1-E*E),A=E*f+b*m*Math.cos(2*Math.PI*(w+.5)/r),S=G2(d,E),R=S>0?S:rv(d,E),_=[1,1,1];for(let C=0;C<o;C++){let T=R*(2*C+1)/(o*o),I=R*(C/o)**2+T*.5,L=Math.sqrt((gn+d)**2+I*I+2*(gn+d)*I*E),$=Math.max(0,L-gn);z2($,a),gm(n,$,((gn+d)*f+I*A)/L,l);for(let Z=0;Z<3;Z++){let k=-Math.expm1(-a[Z+3]*T),Y=_[Z]*a[Z]*k/a[Z+3];y[Z]+=Y*l[Z]/(4*Math.PI),x[Z]+=Y,_[Z]*=1-k}}if(S>0){let C=((gn+d)*f+S*A)/gn;gm(n,0,C,l);for(let T=0;T<3;T++)y[T]+=_[T]*l[T]*Math.max(0,C)*k2/Math.PI}}for(let g=0;g<3;g++)i[u+g]=y[g]/(s*r)/(1-x[g]/(s*r));i[u+3]=1}}return i}function $2(n,e,t,i){let[s,r]=Oi.bounce,o=xc(.5+.5*t)*(s-1),a=Math.sqrt(xc(e/ts))*(r-1),l=Math.min(s-2,Math.floor(o)),c=Math.min(r-2,Math.floor(a)),u=o-l,d=a-c,h=4*(l+s*c);for(let f=0;f<3;f++)i[f]=(n[h+f]*(1-u)+n[h+4+f]*u)*(1-d)+(n[h+4*s+f]*(1-u)+n[h+4*s+4+f]*u)*d;return i}function xm(){let n=H2();return{beam:n,bounce:W2(n)}}function ov(n,e){let t=i=>{let s=$2(n.bounce,0,i,[0,0,0]),r=gm(n.beam,0,i,[0,0,0]);return .2126*s[0]+.7152*s[1]+.0722*s[2]+.02*(.2126*r[0]+.7152*r[1]+.0722*r[2])+1e-6};return 7.5*Math.min(16,(t(.75)/t(e))**.48)}var uv={};function av({daylight:n,noise:e}){if(!(n instanceof Uint8Array)||n.length!==4*Zn.view*Zn.sun*Zn.back||!(e instanceof Uint8Array)||e.length!==2*96**3)throw new TypeError("Expected RGBA8 daylight and RG8 volume data from prepareSky()")}function lv({beam:n,bounce:e}){let t=([i,s])=>4*i*s;if(!(n instanceof Float32Array)||n.length!==t(Oi.beam)||!(e instanceof Float32Array)||e.length!==t(Oi.bounce))throw new TypeError("Expected atmosphere:true or the tables from prepareAtmosphere()")}var ym;function cv({worker:n=!0}={}){return!n||typeof Worker>"u"?Promise.resolve().then(xm):(ym||(ym=new Promise((e,t)=>{let i=new Worker(new URL("./clouds/atmosphere-worker.js",uv.url),{type:"module"});i.onmessage=s=>{i.terminate(),e(s.data)},i.onerror=s=>{i.terminate(),t(new Error(s.message||"Atmosphere worker unavailable"))}}).catch(()=>xm())),ym)}var _m;function Ah({worker:n=!0}={}){return!n||typeof Worker>"u"?Promise.resolve().then(mm):(_m||(_m=new Promise((e,t)=>{let i=new Worker(new URL("./clouds/bake-worker.js",uv.url),{type:"module"});i.onmessage=s=>{i.terminate(),e(s.data)},i.onerror=s=>{i.terminate(),t(new Error(s.message||"Sky worker unavailable"))}}).catch(()=>mm())),_m)}Ts();bm();Ts();function X2(n){let{view:e,sun:t,back:i}=Zn,s=new Qr(n,e,t,i);return s.name="Daylight \xB7 view, sun and azimuth",s.minFilter=s.magFilter=bt,s.needsUpdate=!0,s}function Y2(n,e){let t=new Qr(n,e,e,e);return t.name="Cumulus \xB7 density and convection",t.format=Nn,t.wrapS=t.wrapT=t.wrapR=Ys,t.magFilter=bt,t.minFilter=li,t.generateMipmaps=!0,t.needsUpdate=!0,t}function pv({daylight:n,noise:e}){let t=bh(),i=new Di(t.data,t.width,t.height);i.minFilter=i.magFilter=bt,i.wrapS=i.wrapT=Ys,i.needsUpdate=!0;let s=Y2(e,96),r=X2(n);return{volume:{value:s},daylight:{value:r},coverage:i,dispose(){i.dispose(),s.dispose(),r.dispose()}}}var mv=`
uniform vec4 strata,aloft,drySlot,showerCell;
uniform float midCover;
vec2 layerAxes(vec2 p){
  return vec2(dot(p,aloft.xy),p.x*aloft.y-p.y*aloft.x);
}
vec2 cellPoint(vec2 p,vec4 cell){
  return layerAxes(p-cell.xy)*cell.zw;
}
float showerSource(vec2 p){
  vec2 q=cellPoint(p,showerCell);
  return 1.-smoothstep(.16,1.,dot(q,q));
}
float cloudVolume(vec3 p,float h,float level,bool fine,float swell){
  if(h<0.||h>1.||cloud<.001)return 0.;
  float growth=strata.x,rows=strata.y,bank=strata.z;
  vec3 adv=p+flow+fieldBias;
  vec2 lane=layerAxes(adv.xz)*strata.w;
  // A slow horizontal modulation breaks the cloud streets into families.
  vec2 air=cloudGrain(vec3(lane.x*.00029,lane.y*.00017,adv.y*.00014),0.);
  float shear=(air.g-.5)*113.+h*(updraft.x+54.);
  float across=lane.x+shear;
  float along=lane.y+74.*(air.r-.5)+h*updraft.z;
  float height=h*layerDepth;
  vec3 q=vec3(across,along,height+flow.y);
  vec2 bend=cloudGrain(q*vec3(.00089,.00052,.00063)+.17,0.);
  float belt=rows*(bend.g-.5);
  q+=vec3(bend.r-.49,bend.g-.5,0.)*51.;
  // The footprint persists up the column. Its condensation level has
  // little relief. Above it, distinct turrets expand at unequal rates.
  vec2 roots=cloudGrain(vec3(q.xy*vec2(.00061,.00067-.00017*rows),.267+flow.y*.0008),level*.55);
  float moisture=.57*(roots.g-.49)+.44*(roots.r-.47)+.25*(air.g-.49)+.31*belt;
  float supply=moisture+.69*(cloud-.43);
  float base=.127+.043*(bend.g-.49)+.029*(air.r-.48);
  float tower=.051+growth*.177+(.143+1.23*growth)*max(0.,moisture);
  float u=(h-base)/max(.08,tower);
  vec2 heads=cloudGrain(q*vec3(.00211,.00187,.00247)+vec3(.47,.13,.61),level*.83);
  float relief=.36*(heads.r-.48)+.22*(heads.g-.5);
  float mass=supply-.118+relief*(.54+.89*h)+.088*u-.251*u*u;
  float foot=h-base+.068*relief;
  float feed=0.;
  float reach=0.;
  if(showerCell.z>0.){
    vec2 uv=cellPoint(p.xz,showerCell);
    reach=dot(uv,uv);
    feed=1.-smoothstep(.25,2.54,reach);
    // Lifting a finite moisture source can produce a single tall
    // cumulus even before the first drops reach the ground.
    float rise=(h-base)/(.122+.76*growth);
    vec2 tilt=uv+vec2(.47*(bend.g-.5)+.26*rise,.42*(air.r-.48)-.19*rise);
    float plume=.379-.418*dot(tilt,tilt)-.46*rise*rise+.135*rise;
    float puff=.47*(bend.r-.5)+.4*(roots.g-.5)+relief*(.84+1.4*h);
    float apron=.12-.143*reach+.28*(roots.r-.47)+.4*(bend.g-.46)-.78*abs(h-.211);
    mass=max(mass,max(plume+puff,apron)-.74*bank);
  }
  if(bank>.0){
    // A broad stratiform layer with a curling leading lip and a deeper
    // convective mass above the supply of the local shower.
    float edge=0.,arc=0.;
    if(showerCell.z>0.){
      arc=sqrt(reach+.01)-1.08+.31*(bend.g-.5)+.086*sin(15.*h);
      edge=1.-smoothstep(.0,.56,abs(arc));
    }
    float curl=.48*(air.g-.5)+.32*(bend.g-.46)+.24*(bend.r-.5)+.39*relief;
    float under=.216-.104*feed-.095*edge+.41*curl+.18*(air.r-.52);
    float span=.167+.233*growth+.188*feed;
    float t=(h-under)/span;
    float cover=.151+.53*(cloud-.61)+curl+.19*feed+.071*edge-.67*(t-.42)*(t-.42);
    if(showerCell.z>0.)cover-=.43*smoothstep(1.3,4.9,sqrt(reach));
    cover-=.48*(1.-bank);
    mass-=.389*bank;
    float gather=smoothstep(-.08,.044,cover-mass);
    foot=mix(foot,h-under+.027*relief,gather);
    mass=max(mass,cover);
    if(showerCell.z>0.&&bank>.45&&abs(arc)<.73){
      // Cold air at the moving boundary lifts a broken roll below the
      // deck. Its leading face curls back into the parent cloud.
      float curlHeight=h-.136+.054*(air.g-.52)-.082*arc;
      float rim=arc-.16+.17*sin(12.*h+1.6*bend.g);
      float roll=.228-1.83*rim*rim-7.9*curlHeight*curlHeight;
      roll+=.71*relief+.29*(bend.r-.483)+.26*(bend.g-.48)-.66*(1.-bank);
      float fringe=smoothstep(-.07,.049,roll-mass);
      foot=mix(foot,h-.029+.12*relief+.04*(heads.r-.5),fringe);
      mass=max(mass,roll);
    }
  }
  if(drySlot.z>0.){
    // Sloping dry air cuts through the whole bank. Its broken rim
    // filters the actual sunlight rays, including those hitting terrain.
    vec2 gap=cellPoint(p.xz,drySlot);
    gap.y-=(h-.16)*layerDepth*2.35*drySlot.w;
    gap.x+=.52*(bend.g-.5)+.56*(air.r-.5);
    gap.y+=.84*(bend.r-.5)+.43*(air.g-.5)-.27*gap.x;
    float ragged=1.15*(bend.r-.47)+.78*(heads.g-.49)+.54*(air.g-.52);
    float opening=1.-smoothstep(.04,1.71,dot(gap,gap)+ragged);
    mass-=opening*(.379+.21*growth);
    if(opening>.0){
      // Narrow streamers crossing an opening split the sunlight below.
      vec2 scud=cloudGrain(q*vec3(.00317,.00123,.00536)+.41,.4+level*.38);
      float rift=.37*(scud.g-.48)+.19*(scud.r-.51)+.25*(bend.g-.5);
      float remnant=rift+.027-1.42*abs(h-.285-.089*(heads.r-.5))-.31*(1.-bank);
      mass=max(mass,remnant-.36*(1.-opening));
    }
  }
  mass+=swell-.51*(1.-smoothstep(.0,.21,cloud));
  if(mass<-.11||foot<-.032)return 0.;
  if(fine){
    // Erode lobes in a separate, advected coordinate frame. Thin
    // edges fray, while the undersides of small fair cells stay flat.
    vec3 fold=q+vec3(heads.g,heads.r,bend.g)*46.;
    vec2 grit=cloudGrain(fold/202.+.19,level*.64+.05);
    vec2 eddy=cloudGrain((fold.zxy+12.*grit.g+flow.zxy*.067)/69.,level+.16);
    float shred=.17*(grit.r-.47)+.098*(grit.g-.5)+.086*(eddy.r-.48)+.044*(eddy.g-.5);
    mass+=shred*(.84+.81*h-.26*bank);
    foot+=shred*(.11+.22*bank);
  }
  return smoothstep(-.019,.129,mass)*smoothstep(-.008,.022+.023*bank,foot)*(1.-smoothstep(.88,1.,h));
}
`,gv=`
vec3 upperSky(vec3 background,vec3 ray,float h,float mu,float pixelAngle){
  if(h<=.0||heightASL>=1550.)return background;
  float elevation=dot(solarDir,skyAxis);
  float facing=max(.0,mu);
  float daylight=smoothstep(-.144,.057,elevation);
  float dusk=smoothstep(-.145,-.057,elevation)*(1.-smoothstep(.026,.191,elevation));
  float blueHour=1.-smoothstep(-.079,-.016,elevation);
  float inside=smoothstep(-.031,.066,elevation);
  float reach=pow(facing,4.);
  float low=exp(-max(.0,h)*5.4);
  float bright=pow(facing,38.);
  float gold=pow(facing,16.)*exp(-h*8.6);
  vec3 col=background;
  col+=vec3(.057,.129,.19)*daylight*(1.-dusk)*(.48+1.21*low);
  float veilLight=clamp(.24*aloft.z+.63*haze,.0,.55)*daylight;
  col=mix(col,vec3(.38,.47,.588)+vec3(.73,.65,.56)*bright,veilLight);
  // The upper layer sees the sun after it has left the lower bank.
  // The high blue band falls into the Earth's shadow before the horizon.
  vec3 zenith=mix(vec3(.061,.155,.38),vec3(.049,.024,.126),blueHour);
  vec3 horizon=mix(vec3(.438,.357,.293),vec3(.358,.053,.092),blueHour);
  vec3 twilight=mix(zenith,horizon,low);
  vec3 firelight=mix(vec3(1.53,.469,.074),vec3(.71,.117,.086),blueHour);
  twilight+=firelight*(gold*1.51+.39*reach*low);
  twilight+=vec3(1.,.382,.063)*bright*inside*(.39+low);
  twilight+=vec3(2.42,.97,.193)*pow(facing,487.)*inside;
  col=mix(col,twilight,dusk*.975);
  float highLight=pow(.5+.5*mu,3.);
  float warmth=dusk*(.28+.72*highLight);
  vec3 silver=vec3(.87,.916,1.)*daylight+vec3(.014,.02,.05)*night;
  vec3 rose=mix(vec3(.42,.131,.162),vec3(1.62,.501,.187),low);
  rose=mix(rose,vec3(.584,.069,.178)*(.54+1.8*low),blueHour);
  rose=mix(rose,vec3(1.17,.668,.394)+vec3(.429,.169,.034)*bright,inside*.76);
  float filterWidth=clamp(pixelAngle*128.,.13,1.6);
  if(aloft.z>.0){
    float distance=airRoots(heightASL,h,1550.).y;
    vec2 uv=layerAxes(origin.xz+ray.xz*distance+flow.xz*2.37);
    vec3 warp=vec3(uv*.000106,flow.y*.00024+.137);
    vec2 bend=cloudGrain(warp,0.);
    vec3 fibre=vec3(uv.x*.00061,uv.y*.000169,warp.z+.074*bend.g);
    fibre.x+=.26*bend.g+.16*bend.r;
    vec2 longWave=cloudGrain(fibre,.12);
    float blur=clamp(log2(1.+distance*filterWidth*.0011),.01,2.7);
    vec2 wisp=cloudGrain(fibre*vec3(4.1,1.82,2.33)+.04*longWave.g,blur*.69);
    float veil=.33*bend.g+.41*longWave.g+.18*wisp.g+.08*wisp.r;
    float ice=smoothstep(.57-.23*aloft.z,.81-.12*aloft.z,veil);
    vec3 lit=mix(silver+vec3(.43,.4,.32)*bright*daylight,rose,warmth);
    col=mix(col,lit,ice*aloft.z*(.33+.36*bend.g)*smoothstep(.016,.17,h));
  }
  if((aloft.w>.0||midCover>.0)&&heightASL<1050.){
    float distance=airRoots(heightASL,h,1050.).y;
    vec2 uv=layerAxes(origin.xz+ray.xz*distance+flow.xz*1.52);
    vec3 band=vec3(uv.x*.00036,uv.y*.000185,.61+flow.y*.00037);
    vec2 curl=cloudGrain(band,0.);
    vec2 warp=cloudGrain(band*2.7+.17*curl.r,0.);
    vec3 q=vec3(uv.x*.00254,uv.y*.00232,.23+curl.g*.13);
    q+=vec3(curl.g-.49,warp.g-.51,curl.r-.5)*.381;
    float blur=clamp(log2(1.+distance*filterWidth*.00142),.03,3.);
    vec2 flock=cloudGrain(q,blur*.32);
    vec2 grain=cloudGrain(q.zxy*vec3(1.73,3.8,2.64)+.11*flock.g,blur*.74);
    float width=.17*curl.g+.24*warp.g+.28*flock.r+.16*flock.g+.15*grain.r;
    float lay=smoothstep(.596-.23*aloft.w,.809-.193*aloft.w,width);
    float crown=smoothstep(.32,.68,.33*warp.r+.41*flock.r+.26*grain.r);
    float rim=(1.-lay)*(.51+.49*crown);
    float back=pow(facing,8.);
    vec3 lit=silver*(.533+.6*crown+rim*(.52+.5*back));
    lit+=daylight*strata.z*pow(facing,22.)*vec3(1.12,.69,.17)*(.41+rim);
    vec3 shade=mix(vec3(.054,.093,.222),vec3(.196,.115,.213),low);
    shade=mix(shade,vec3(.047,.021,.12),blueHour);
    vec3 ember=rose*(.45+.37*crown+.68*rim);
    float fire=smoothstep(.27,.96,low*.56+.53*highLight+.77*(warp.g-.58)-h*.61+.11*grain.g+.23*blueHour);
    lit=mix(lit,mix(shade,ember,fire),dusk);
    float cover=lay*aloft.w*.96*smoothstep(.009,.108,h);
    col=mix(col,lit,cover);
    if(midCover>.0){
      // When cells merge, a broader, flatter sheet obscures the blue
      // gaps. Its underside receives diffuse light from the whole vault.
      float weight=.48*curl.g+.27*warp.g+.16*curl.r+.09*grain.r;
      float layer=smoothstep(.67-.61*midCover,.93-.65*midCover,weight);
      float pearl=.36+.67*(1.-weight)+.21*flock.r;
      vec3 grey=mix(vec3(.176,.206,.268),vec3(.686,.694,.724),pearl*pearl);
      grey*=.46+.64*smoothstep(.069,.599,elevation);
      grey+=vec3(.68,.638,.53)*pow(facing,14.)*(.46+.87*rim);
      grey=mix(grey,grey*vec3(1.,.72,.69)+.089*rose,.73*dusk);
      vec3 sheet=grey*daylight+vec3(.012,.017,.041)*night;
      col=mix(col,sheet,layer*midCover);
    }
  }
  // At grazing sun angles the long path through the lower air filters
  // the bright, forward-facing part of the upper sky much more strongly.
  float pathLight=smoothstep(-.045,.017,elevation)*(1.-smoothstep(.064,.163,elevation));
  float glare=pathLight*reach*exp(-h*4.6);
  col*=exp(-vec3(.49,1.54,2.67)*glare);
  col+=pathLight*pow(facing,732.)*vec3(2.8,.672,.071);
  float moisture=strata.z*smoothstep(.37,.69,cloud);
  float path=moisture*(1.-smoothstep(.10,.39,h));
  vec3 hazeColour=mix(vec3(.17,.218,.268),vec3(.481,.238,.14),dusk*reach);
  col=mix(col,hazeColour*daylight+vec3(.013,.023,.042)*night,.79*path);
  return col;
}
`;var Z2=42e3,xv=478,WG=307+xv;function K2(n){if(!Number.isFinite(n)||n<1)throw new RangeError("Atmosphere radius must be positive");return`
uniform highp sampler3D cloudNoise;
uniform sampler2D weatherFieldMap;
uniform vec3 origin,skyAxis,sunDir,flow;
uniform vec3 updraft;
uniform vec2 groundWind;
uniform float charge;
uniform vec3 flashPoint;
uniform vec3 solarDir,moonDir;
uniform vec2 lightMix;
uniform vec3 horizonColor;
uniform float heightASL,cloud,night,haze,sunset,clearDay,rainfall,snowfall,clock;
uniform float rainFront,airSpeed;
uniform vec4 vortexDisc,vortexTurn;
const vec3 fieldBias=vec3(${fc});
const float airRadius=${n.toFixed(5)},baseHeight=${307}.0,layerDepth=${xv}.0;
const float topHeight=baseHeight+layerDepth;
${hm}
vec2 cloudGrain(vec3 uv,float level){
  return textureLod(cloudNoise,uv,level).rg;
}
vec2 weatherUV(vec3 p){
  return (p.xz+vec2(${yh})*p.y)/${52428.8}+vec2(${xh});
}
float rainCell(float alpha){return smoothstep(${_h},${om},alpha);}
float weatherAt(vec3 p){
  return textureLod(weatherFieldMap,weatherUV(p),0.).r;
}
// Ray in coordinates centred under the observer. The factorised expression
// avoids subtracting two squares of planetary radii at low altitude.
vec2 airRoots(float alt,float cosine,float shell){
  float b=cosine*(airRadius+alt);
  float k=(alt-shell)*(2.*airRadius+alt+shell);
  float det=b*b-k;
  if(det<0.)return vec2(-1.);
  float root=sqrt(det);
  return vec2(-b-root,-b+root);
}
// First connected volume segment. Preserve upward, tangent and descending
// views, including a camera inside the layer or above the highest tower.
vec2 cloudRange(float alt,float cosine,float limit){
  vec2 outer=airRoots(alt,cosine,topHeight);
  vec2 inner=airRoots(alt,cosine,baseHeight);
  float start=max(0.,outer.x),end=min(limit,outer.y);
  if(inner.x>start)end=min(end,inner.x);
  else if(inner.y>start)start=inner.y;
  return vec2(start,end);
}
float cloudLevel(float d,float cosine,float altitude){
  float r=airRadius+altitude;
  float y=d*(d+2.*r*cosine);
  float rise=y/(sqrt(max(0.,r*r+y))+r);
  return (altitude+rise-baseHeight)/layerDepth;
}
float cloudExtinction(){
  return .045*(1.+.21*smoothstep(.43,.93,cloud));
}
`}var Rh=K2(Z2),J2=`
// The top billows drift across the column faster than the nearly flat
// condensation base. Low and high frequency erosion advance independently.
float cloudVolume(vec3 p,float h,float level,bool fine,float swell){
  if(h<0.||h>1.)return 0.;
  float front=smoothstep(.42,.95,cloud);
  vec3 advected=p+flow+fieldBias;
  vec3 column=advected-skyAxis*(h*layerDepth*.918)+
    (vec3(-51.,6.,32.)+updraft)*(h*h);
  vec4 climate=textureLod(weatherFieldMap,weatherUV(column),0.);
  float weather=climate.r;
  float water=rainCell(climate.a);
  vec2 lift=cloudGrain(column/4480.+vec3(.23,.36,.83),0.);
  // A convective bank has shared shoulders but unequal columns.
  // Align those shoulders with the wind, retaining gaps downwind.
  vec2 cell=cloudGrain(column.zxy*vec3(.000147,.000096,.000168)+vec3(.14,.81,.24),0.);
  float convection=smoothstep(.29,.72,cell.g+.31*(cell.r-.43));
  // Rounded shoulders form above the lifting condensation level.
  // Overcast days form a lower, less sharply defined layer.
  float rising=(lift.g-.5)*.792+(weather-.5)*.779+.132*(lift.r-.46)
          +.358*(cell.g-.493)+.125*(cell.r-.473);
  float heat=1.-.55*snowfall;
  float head=heat*(.156+1.424*max(0.,rising)+.145*convection);
  // The downwind shoulder bends over its rising column. The base is
  // anchored to the moisture field while distinct lobes open above it.
  float liftHeight=h*h*(.6+.76*convection);
  vec3 q=advected+(vec3(-153.,12.,72.)+updraft*1.54)*liftHeight;
  q+=91.*vec3(lift.g-.45,.4*(lift.r-.53),.52-lift.g);
  q+=skyAxis*(32.*(cell.g-.48)+updraft.y*h*(lift.g-.27));
  vec2 billow=cloudGrain(q/1320.+vec3(.74,.132,.57),level);
  float belly=(1.-.72*front)*(.13*(billow.r-.47)+.042*(billow.g-.48));
  float base=h-.109+belly+.135*(lift.r-.45)+(.115+.14*front)*(billow.g-.5)+.077*(billow.r-.468)
          +.092*(weather-.48)+.089*(convection-.45);
  float shelf=1.-smoothstep(-.058,.113,base);
  float towering=(.31-.094*heat-.187*convection)*h*h+(.357-.114*convection)*h*h*h;
  float mass=rising+(billow.r-.46)*(.261+.451*h)+.192*(billow.g-.5)
          -.151-towering+head*h*.37-(.30-.12*front)*shelf;
  // Dilute the lifted column into the surrounding lower cloud.
  float shoulder=smoothstep(.023,.24,h)*(1.-smoothstep(.247,.599,h));
  mass+=shoulder*(.024+.077*(billow.r-.49))*(1.-front);
  mass+=.433*(cloud-.32)+(.022+.071*front)*(water-.5);
  // Avoid the same soft ball at every altitude. Narrow the top of
  // weak cells and give the strongest ones several uneven turrets.
  float cap=clamp(2.44*h-.51,0.,1.);
  mass+=cap*(.178*(convection-.46)+.107*(lift.g-.41)+.082*(billow.g-.5));
  // Small fair-weather cells disperse as the convective lift falls.
  // Density is shared by the marching view, water and sunlight maps.
  float calm=1.-smoothstep(.318,.587,cloud);
  mass-=calm*(.058+.061*smoothstep(.04,.79,sunset));
  // A broader, lower deck closes holes from below when a front advances.
  float stratus=.097-.57*abs(h-.27)+.28*(billow.r-.465)+.31*(weather-.5)+.25*(lift.g-.5);
  stratus+=front*(water-.5)*.136;
  mass=max(mass,stratus-.296*(1.-front));
  mass-=.98*(1.-smoothstep(.0,.31,cloud));
  mass+=swell;base+=.3*swell;
  if(stormTiming.y>0.){
    // A cold outflow rolls under the growing towers. The anvil extends
    // ahead of the rain. Use the same volume for view and light rays.
    vec2 localCell=stormCell(p.xz);
    float age=localCell.x+1.67*(lift.r-.48)+.72*(billow.r-.48);
    float line=smoothstep(6.7,10.4,age)-smoothstep(17.,21.3,age);
    float wake=smoothstep(18.,22.,age);
    float curl=.25*(billow.g-.47)+.15*(lift.g-.43)+.11*(weather-.47);
    float rollAge=age-7.5+.62*sin(h*10.+2.8*billow.g);
    float roll=.22-.087*rollAge*rollAge-2.9*(h-.26)*(h-.26)+curl;
    float trunk=.23-.46*abs(h-.41)+curl+.21*(cell.g-.48)-.57*(1.-line);
    float capAge=age+1.55*(billow.g-.49);
    float anvil=.104-.84*abs(h-.794)+.58*curl
      -.48*(1.-smoothstep(2.9,6.1,capAge)+smoothstep(18.9,23.,capAge));
    float ragged=-.072+.66*(billow.r-.495)+.4*(billow.g-.46)+.34*(lift.r-.48);
    float leading=1.-smoothstep(5.4,8.2,age);
    float gap=1.-smoothstep(.18,1.34,abs(dot(p.xz-stormAxis.zw,vec2(-sunDir.z,sunDir.x))*.004
      +.21+.53*(billow.r-.47)));
    float opening=smoothstep(19.,22.7,stormTiming.x);
    float split=opening*(1.-smoothstep(24.,28.,stormTiming.x));
    float torn=mass-.24*leading-.075*wake+.095*(cell.r-.5);
    float back=.092-.59*abs(h-.27)+1.08*curl+.27*(cell.g-.48)-.32*(1.-split);
    float body=max(max(back,torn),max(roll,max(trunk,anvil)))-.48*opening*wake*gap;
    mass=mix(mass,body,stormTiming.y);
    base+=stormTiming.y*ragged*max(line,smoothstep(-.04,.15,roll));
  }
  if(mass<-.17)return 0.;
  if(fine){
    vec3 fold=q+(billow.g-.45)*92.*vec3(1.,-.7,.45);
    vec2 grit=cloudGrain((fold.yzx+flow.yzx*.09)/345.+vec3(.26,.205,.05),level*.55+.08);
    vec2 fray=cloudGrain((fold.zxy+flow.zxy*.19+28.*(grit.g-.48))/94.+vec3(.03,.61,.205),level*.96+.24);
    float erosion=(grit.r-.49)*.202+.095*(grit.g-.5);
    // Curl shreds along the edge without drilling holes in dense interiors.
    float shred=fray.r-.503+.64*(fray.g-.5);
    float curls=erosion*(.64+.79*h)+.09*shred;
    if(stormTiming.y>0.)curls*=1.+.87*stormTiming.y*(1.-smoothstep(.15,.43,h));
    base+=.49*curls;
    mass+=1.01*curls;
    if(mass<.115||base<.078){
      vec2 fringe=cloudGrain((fold+flow*.092+9.*shred)/34.,level);
      float fineEdge=(fringe.r-.48)*.061+(fringe.g-.53)*.028;
      mass+=fineEdge*.53;base+=.485*fineEdge;
    }
  }
  float body=smoothstep(-.02,.177,mass);
  return body*smoothstep(-.033,.088,base)*(1.-smoothstep(.9,1.,h));
}
`,yv=`
vec3 aroundVortex(vec3 p,vec2 rel,float angle){
  float c=cos(angle);
  float s=sin(angle);
  return vec3(vortexDisc.x+rel.x*c-rel.y*s,p.y,vortexDisc.y+rel.x*s+rel.y*c);
}
// Two inflow arms, strongest between the core and the rim.
float vortexArms(vec2 rel,float far){
  // sin(2 angle + turn) without atan, whose two-argument form WGSL lacks.
  float turn=9.*far+2.*vortexTurn.x*vortexTurn.y;
  vec2 unit=rel/max(1.,length(rel));
  float twice=2.*unit.x*unit.y*cos(turn)+(unit.x*unit.x-unit.y*unit.y)*sin(turn);
  return twice*smoothstep(.04,.2,far);
}
float vortexShade(vec2 spot){
  vec2 rel=spot-vortexDisc.xy;
  float far=length(rel)/vortexDisc.z;
  if(far>=1.)return 0.;
  return vortexDisc.w*(1.-far*far)*(.8+.35*vortexArms(rel,far));
}
// vortexDisc = centre.xz, radius, weight. vortexTurn = seconds, rate.
// The deck turns faster towards the centre. Two copies take turns and start
// over while hidden, so the spiral never winds up without limit.
float cloudDensity(vec3 p,float h,float level,bool fine){
  vec2 rel=p.xz-vortexDisc.xy;
  float share=1.,swell=0.;
  vec3 first=p,second=p;
  int copies=1;
  if(vortexDisc.w>0.&&dot(rel,rel)<vortexDisc.z*vortexDisc.z){
    float far=length(rel)/vortexDisc.z;
    float fall=(1.-far*far)*(1.-far*far);
    swell=vortexDisc.w*fall*(.24+.2*vortexArms(rel,far));
    float period=44.;
    float beat=vortexTurn.x/period;
    float phase=fract(beat);
    share=smoothstep(0.,1.,1.-abs(2.*phase-1.));
    float rate=vortexTurn.y*period*fall;
    float coil=1.5*fall;
    first=aroundVortex(p,rel,vortexDisc.w*(coil+(phase-.5)*rate));
    if(share<.99){
      second=aroundVortex(p,rel,vortexDisc.w*(coil+(fract(beat+.5)-.5)*rate));
      copies=2;
    }
  }
  // Keep one call site for the density kernel. D3D shader compilers can
  // otherwise inline four copies at every light and primary sample.
  float sum=0.;
  for(int j=0;j<copies;j++){
    float weight=j==0?share:1.-share;
    if(weight>.01)sum+=weight*cloudVolume(j==0?first:second,h,level,fine,swell);
  }
  return sum;
}
`,Ch=J2+yv,Nh=mv+yv;Ts();var[Q2,e3]=Oi.beam,[t3,n3]=Oi.bounce,Tm=n=>n.map(e=>e.toFixed(6)).join(","),Sm=`
uniform sampler2D airBeam,airBounce;
uniform float airGain;
vec2 airCell(vec2 p,vec2 size){
  return (clamp(p,vec2(0.),vec2(1.))*(size-1.)+.5)/size;
}
// Sunlight left at height z. The edge of the planet's shadow has the
// width of the solar disc.
vec3 airSunAt(float z,float mu){
  const float R=${Rt.radius}.;
  float rho=sqrt(max(0.,z*(2.*R+z)));
  float edge=-rho/(R+z);
  float b=(R+z)*max(mu,edge);
  float room=(${Rt.top}.-z)*(2.*R+${Rt.top}.+z);
  float way=sqrt(b*b+room)-b;
  float low=${Rt.top}.-z;
  float far=rho+${Math.sqrt(Rt.top*(2*Rt.radius+Rt.top)).toFixed(4)};
  vec2 p=vec2((way-low)/max(.001,far-low),rho/${Math.sqrt(Rt.top*(2*Rt.radius+Rt.top)).toFixed(4)});
  return smoothstep(-.0046,.0046,mu-edge)*textureLod(airBeam,airCell(p,vec2(${Q2}.,${e3}.)),0.).rgb;
}
vec3 airSoftAt(float z,float mu){
  vec2 p=vec2(.5+.5*mu,sqrt(clamp(z/${Rt.top}.,0.,1.)));
  return .01*textureLod(airBounce,airCell(p,vec2(${t3}.,${n3}.)),0.).rgb;
}
float airRise(float z,float h,float t){
  float r=${Rt.radius}.+z;
  float k=t*(t+2.*r*h);
  return max(0.,z+k/(sqrt(max(0.,r*r+k))+r));
}
vec3 airLoss(float z){
  return vec3(${Tm(Rt.rayleigh)})*exp(-z*.125)+vec3(${Rt.extinction})*exp(-z*.8333333)
    +vec3(${Tm(Rt.ozone)})*max(0.,1.-abs(z-25.)*.0666667);
}
// Distance to the ground, or to the top of the atmosphere.
vec2 airEnd(float z,float h){
  float r=${Rt.radius}.+z;
  float b=r*h;
  float down=z*(${2*Rt.radius}.+z);
  float k=b*b-down;
  if(h<0.&&k>=0.)return vec2(down/(sqrt(k)-b),1.);
  return vec2(sqrt(b*b+(${Rt.top}.-z)*(${2*Rt.radius+Rt.top}.+z))-b,0.);
}
vec3 airPass(float z,float h,float span){
  vec3 depth=vec3(0.);
  for(int i=0;i<8;i++){
    float u=(float(i)+.5)*.125;
    depth+=airLoss(airRise(z,h,span*u*u))*(u*.25*span);
  }
  return exp(-depth);
}
// Light scattered towards the eye between two distances on a ray. h, s and
// mu are the cosines up-view, up-sun and view-sun.
vec3 airGlow(float z,float h,float s,float mu,float begin,float finish,int count){
  const float g=.8;
  float ray=.0596831*(1.+mu*mu);
  float mie=ray*2.*(1.-g*g)/((2.+g*g)*pow(1.+g*g-2.*g*mu,1.5));
  float r=${Rt.radius}.+z;
  vec3 total=vec3(0.);
  vec3 through=vec3(1.);
  if(begin>0.)through=airPass(z,h,begin);
  for(int i=0;i<40;i++){
    if(i>=count)break;
    float a=float(i)/float(count);
    float b=float(i+1)/float(count);
    float dt=(finish-begin)*(b*b-a*a);
    float t=begin+(finish-begin)*a*a+.5*dt;
    float y=airRise(z,h,t);
    float sunUp=(r*s+t*mu)/(${Rt.radius}.+y);
    vec3 clean=vec3(${Tm(Rt.rayleigh)})*exp(-y*.125);
    float dust=${Rt.aerosol}*exp(-y*.8333333);
    vec3 loss=airLoss(y);
    vec3 kept=exp(-loss*dt);
    vec3 light=(clean*ray+vec3(dust*mie))*airSunAt(y,sunUp)+(clean+vec3(dust))*airSoftAt(y,sunUp);
    total+=through*light*(vec3(1.)-kept)/loss;
    through*=kept;
  }
  return total*airGain;
}
// A closed deck removes the direct light below it. What is left is dim and
// nearly colourless. Above the deck the air is clear again.
vec3 airUnderDeck(vec3 light,float cover,float above){
  float grey=dot(light,vec3(.2126,.7152,.0722));
  return mix(light,grey*vec3(.46,.5,.58),cover*(1.-above));
}
`,i3=Object.freeze({size:32,slices:24,far:120}),{size:Aa,slices:ho,far:vv}=i3,s3=`
precision highp float;
varying vec2 uvSky;
uniform mat4 airUnproject;
uniform vec3 solarDir,skyAxis,airForward;
uniform float heightASL,cloud;
${Sm}
void main(){
  float column=uvSky.x*${ho}.;
  float layer=floor(column);
  vec2 p=(vec2(fract(column),uvSky.y)*${Aa}.-.5)/${Aa-1}.;
  vec4 q=airUnproject*vec4(p*2.-1.,.5,1.);
  vec3 ray=normalize(q.xyz/q.w);
  float z=max(.0005,heightASL*.001);
  float h=dot(skyAxis,ray);
  float part=(layer+1.)/${ho}.;
  float slant=1./max(.01,dot(ray,airForward));
  float span=min(part*part*${vv}.*slant,airEnd(z,h).x);
  vec3 glow=airGlow(z,h,dot(skyAxis,solarDir),dot(solarDir,ray),0.,span,14);
  glow=airUnderDeck(glow,.85*smoothstep(.5,.96,cloud),smoothstep(.5,1.2,z));
  gl_FragColor=vec4(glow,dot(airPass(z,h,span),vec3(.3333333)));
}`,bv=`
uniform sampler2D airVolume;
vec4 awAir(vec2 screen,float depthMetres){
  float w=sqrt(clamp(depthMetres*${(.001/vv).toExponential(8)},0.,1.))*${ho}.;
  float upper=clamp(ceil(w),1.,${ho}.);
  // Near the camera the light grows in proportion to the depth.
  float t=clamp((w*w-(upper-1.)*(upper-1.))/(2.*upper-1.),0.,1.);
  vec2 cell=(clamp(screen,0.,1.)*${Aa-1}.+.5)/${Aa}.;
  vec4 b=texture2D(airVolume,vec2((cell.x+upper-1.)/${ho}.,cell.y));
  vec4 a=vec4(0.,0.,0.,1.);
  if(upper>1.5)a=texture2D(airVolume,vec2((cell.x+upper-2.)/${ho}.,cell.y));
  return mix(a,b,t);
}
vec3 awAerial(vec3 surface,vec2 screen,float depthMetres){
  vec4 air=awAir(screen,depthMetres);
  return surface*air.a+air.rgb;
}
`;function _v(n,[e,t],i){let s=new Uint16Array(n.length);for(let o=0;o<n.length;o++)s[o]=fl.toHalfFloat(o%4===3?1:n[o]*i);let r=new Di(s,e,t,An,Wt);return r.minFilter=r.magFilter=bt,r.needsUpdate=!0,r}function Tv(n,{makePass:e,target:t,uniforms:i,vertex:s}){let r=_v(n.beam,Oi.beam,1),o=_v(n.bounce,Oi.bounce,100),a=t({type:Wt,depthBuffer:!1,stencilBuffer:!1,minFilter:bt,magFilter:bt});a.setSize(Aa*ho,Aa);let l=new Qe,c=new Qe,u=new Qe,d=new D,h=new D,f={airBeam:{value:r},airBounce:{value:o},airGain:{value:1}},m=e({...i,...f,airUnproject:{value:l},airForward:{value:h}},s3,s,"air"),y=new _i,x=new oi(-1,1,1,-1,0,1);y.add(m);let g=NaN,w=NaN,E=NaN;return{uniforms:f,host:{airVolume:{value:a.texture}},invalidate(){g=NaN},release(){a.dispose(),g=NaN},draw(b,A){u.copy(A.matrixWorldInverse).invert().setPosition(0,0,0),l.multiplyMatrices(u,A.projectionMatrixInverse),h.setFromMatrixColumn(u,2).normalize().negate();let S=i;g===S.heightASL.value&&w===S.cloud.value&&E===f.airGain.value&&c.equals(l)&&d.equals(S.solarDir.value)||(b.setRenderTarget(a),b.render(y,x),g=S.heightASL.value,w=S.cloud.value,E=f.airGain.value,c.copy(l),d.copy(S.solarDir.value))},dispose(){m.geometry.dispose(),m.material.dispose(),a.dispose(),r.dispose(),o.dispose()}}}var Sv=.0061;function Mv(n,e,t){let i=e*e*(3-2*e);return n.setRGB(1,.907-.51*i,.765-.711*i).multiplyScalar((.35+.16*e)*t)}var wv=`float sunPower(){return (1.-night)*lightMix.x*(1.-.86*rainfall)*(1.-.62*snowfall);}
vec3 beamColour(){
  vec3 amber=airSun*vec3(1.,.649,.385);
  return mix(vec3(1.,.95,.86),mix(airSun,amber,sunset),.969);
}
float glint(float angleCos,float radius,float blur){
  return smoothstep(cos(radius+blur),cos(max(.0004,radius-blur)),angleCos);
}
// High ice fibres stretch across whole weather systems. Two slightly
// different shears prevent a rigid stripe from sliding over the cumulus.
float iceVeil(vec3 ray,float h){
  float t=airRoots(heightASL,h,1550.).y;
  if(t<=0.)return 0.;
  vec3 w=origin+ray*t+flow*2.16;
  vec3 p=w*.00024;
  vec2 bend=cloudGrain(p*.48,0.);
  vec3 u=vec3(.69*p.x+.58*p.z,p.z-.37*p.x,.38*p.y);
  u.y+=bend.g*.047+.018*bend.r;
  u.z+=bend.g*.04;
  vec2 threads=cloudGrain(u*vec3(.87,4.7,2.8),.05);
  vec2 ripples=cloudGrain(u*vec3(2.31,13.4,6.41),.37);
  float folds=.42*bend.g+.32*threads.g+.26*ripples.r;
  return smoothstep(.504,.751,folds)*smoothstep(.338,.624,bend.g)*smoothstep(.02,.43,h);
}
`,r3=`  if(h>0.&&night>.01){
    float lunar=dot(ray,moonDir);
    float haloMoon=.22*pow(max(lunar,0.),148.)+.082*pow(max(lunar,0.),21.);
    float disc=glint(lunar,.021,pixelAngle);
    float albedo=0.;
    if(disc>0.){
      vec3 tangent=(ray-moonDir*lunar)/.021;
      float nz=sqrt(max(0.,1.-dot(tangent,tangent)));
      vec3 surface=tangent-nz*moonDir;
      vec2 mare=cloudGrain(surface*.285,1.3);
      albedo=(.68+.46*nz)*(.42+.64*smoothstep(.21,.62,mare.g)+.22*mare.r);
    }
    col+=lightMix.y*night*smoothstep(.015,.18,h)*(
      vec3(.54,.69,.97)*haloMoon+vec3(1.,.964,.86)*disc*albedo*1.84);
  }
`,o3=`
  if(h>.02){
    float wisps=iceVeil(ray,h);
    vec3 shine=mix(vec3(1.41,1.30,1.27),vec3(2.12,.85,.53),sunset);
    shine=mix(shine,vec3(.024,.039,.079),night);
    float strength=mix(.014,.054,smoothstep(.265,.64,cloud));
    col=mix(col,shine,wisps*strength*(1.-.88*rain));
  }
  return col;
}
`,a3=`vec3 skyLight(vec3 ray,float h,float mu,float pixelAngle){
  float facing=max(0.,mu);
  float rain=smoothstep(.5,.96,cloud);
  float altitude=dot(solarDir,skyAxis);
  float evening=1.-smoothstep(-.123,-.008,altitude);
  vec3 vault=clearAir(h,mu,altitude);
  // Attenuate the broad aerosol halo inside a clear gap. The compact
  // solar aureole below stays independent of the vault.
  float warmth=smoothstep(.04,.67,sunset);
  vault=mix(vault,vec3(.028,.078,.199),warmth*.962*smoothstep(.079,.372,h));
  // Cloud cover desaturates the sky most strongly close to the horizon.
  vault=mix(vault,vec3(.164,.204,.295),rain*.85);
  vault=mix(vault,vec3(.003,.0075,.026),evening);
  // Backlit lower air carries the colour of the beam filtered by the
  // same column above the land. Preserve the opposite sky's Earth shadow.
  float lowSun=1.-smoothstep(.0,.42,altitude);
  float airborne=smoothstep(-.082,.045,altitude);
  float veil=pow(facing,37.)*lowSun*airborne*(1.-rain*.97);
  vec3 umber=mix(vec3(1.,.54,.21),airSun,.44);
  float nearSun=veil*exp(-2.87*max(h,0.));
  vault*=mix(vec3(1.),vec3(1.,.74,.22),clamp(nearSun*1.73,0.,1.));
  vault+=nearSun*vec3(.63,.308,.061)*umber;
  float zen=smoothstep(-.062,mix(.156,.095,facing*lowSun),h);
  vec3 col=mix(horizonColor,vault,zen);
  col+=smoothstep(-.016,.098,h)*pow(facing,36.)*lowSun*airborne*(1.-rain*.98)*airSun*vec3(.216,.128,.054);
  float halo=pow(facing,41.)*.027+pow(facing,286.)*.144+pow(facing,1484.)*1.04;
  col+=beamColour()*halo*(.72+sunset*.54)*sunPower();
`,l3=`
uniform vec3 airSun;
uniform highp sampler3D daylightAir;
vec3 clearAir(float h,float mu,float elevation){
  const vec3 size=vec3(${Zn.view}.,${Zn.sun}.,${Zn.back}.);
  float v=max(0.,h),s=clamp(elevation,-1.,1.);
  float axis=inversesqrt(max(1.e-7,(1.-v*v)*(1.-s*s)));
  float az=clamp((mu-h*s)*axis,-1.,1.);
  float day=${Zn.below}.+${Zn.sun-Zn.below-1}.*sign(s)*sqrt(abs(s));
  vec3 coord=vec3((size.x-1.)*sqrt(v),day,(size.z-1.)*sqrt(.5-.5*az));
  vec3 l=texture(daylightAir,(coord+.5)/size).rgb;
  vec3 single=l*l*l*${Zn.range};
  // Scale the neutral solar spectrum to match the exposure of the scenes.
  // A low-frequency fill stands in for diffuse sky and ground bounce.
  float twilight=1.-smoothstep(.0,.32,s);
  vec3 solar=mix(vec3(11.9,16.9,20.5),vec3(19.2,18.3,17.1),twilight);
  float low=exp(-v*5.);
  vec3 fill=mix(vec3(.016,.052,.109),vec3(.039,.069,.096),low);
  vec3 afterglow=mix(vec3(.014,.032,.089),vec3(.105,.078,.099),low);
  vec3 soft=mix(fill,afterglow,twilight)*smoothstep(-.139,.021,s);
  // Preserve the chromatic change across the forward lobe without
  // applying a second tone mapper to the scene.
  vec3 air=single*solar;
  float flare=dot(air,vec3(.23,.66,.11));
  return (air/(1.+.85*flare)+soft)*vec3(.29,.475,.813);
}
`+wv+a3,c3=`
uniform vec3 airSun;
${Sm}`+wv+`
vec3 skyLight(vec3 ray,float h,float mu,float pixelAngle){
  float facing=max(0.,mu);
  float rain=smoothstep(.5,.96,cloud);
  float z=max(.0005,heightASL*.001);
  float above=smoothstep(.5,1.2,z);
  float s=dot(solarDir,skyAxis);
  vec2 finish=airEnd(z,h);
  vec3 col=airGlow(z,h,s,mu,0.,finish.x,32);
  if(finish.y>.5){
    // Bare ground of the planet, for views past the host's terrain.
    float rise=(${Rt.radius}.*s+finish.x*mu)/${Rt.radius}.;
    col+=airPass(z,h,finish.x)*airGain*vec3(.052,.06,.048)*
      (airSunAt(0.,rise)*max(0.,rise)+3.14*airSoftAt(0.,rise));
  }
  col=airUnderDeck(col,rain*.85,above);
  col=mix(col,horizonColor,rain*(1.-above)*(1.-smoothstep(-.062,.156,h)));
  col+=vec3(.003,.0075,.026)*night;
  float halo=pow(facing,286.)*.1+pow(facing,1484.)*1.04;
  col+=beamColour()*halo*(1.-rain*.9)*(.72+sunset*.54)*sunPower()*smoothstep(-.02,.01,h);
`;function Av(n,e){return(e?gv:"")+(n?c3:l3)+r3+(e?`  return upperSky(col,ray,h,mu,pixelAngle);
}
`:o3)}var Ev=n=>`
// Three orders of scattering. Transport through thick cloud cools to the
// light from the sky. A much stronger forward lobe is confined to thin
// sunward edges, allowing small bright gaps even under a dark front.
vec3 lightCloud(float depth,float localDensity,float h,float mu,float front,float sunGain,float ceiling){
  float facing=max(mu,0.);
  vec3 direct=beamColour();
  vec3 penetration=exp(-depth*vec3(1.06,.376,.098));
  float rim=pow(facing,11.)*.455+pow(facing,132.)*1.52+pow(facing,690.)*1.67;
  float lobe=.74+.135*mu*mu+rim;${n?`
  // A second, backward lobe gives relief to clouds opposite the sun.
  float behind=smoothstep(.2,-.8,mu);
  lobe+=.5*max(0.,.91/pow(1.09+.6*mu,1.5)-1.);`:""}
  float scatter=dot(penetration,vec3(2.1*lobe,.59+.224*rim,.095));
  float softened=.78+.22*smoothstep(.0,.48,localDensity);
  float veil=(1.-ceiling)*(.24+.76*localDensity);
  vec3 ambient=mix(vec3(.061,.08,.157),vec3(.276,.305,.525),smoothstep(.026,.68,h));
  ambient+=vec3(.081,.096,.142)*veil;
  ambient+=.467*direct*exp(-.302*depth)*sunGain*localDensity;
  ambient=mix(ambient,ambient*vec3(.846,.965,1.061),sunset);
  float shadow=1.-.392*smoothstep(.15,.83,ceiling);
  vec3 glow=direct*mix(vec3(1.),vec3(1.13,.683,.31),sunset);
  vec3 light=ambient*shadow*(1.-front*.24)+glow*scatter*sunGain*softened;${n?`
  light*=1.-.28*behind;`:""}
  float lead=smoothstep(.57,.97,cloud);
  light*=1.-.43*lead;
  light*=mix(vec3(1.),vec3(.49,.64,.823),rainfall);
  vec3 lunar=mix(vec3(.008,.015,.037),vec3(.057,.082,.149),
    lightMix.y*(penetration.y*.72+.22*h+rim*.09*penetration.y));
  return mix(light,lunar,night);
}
`,Rv=Ev(!1),Cv=Ev(!0),Nv=`
vec3 lightCloud(float depth,float density,float h,float mu,float front,float sunGain,float ceiling){
  float facing=max(0.,mu);
  float bank=strata.z*smoothstep(.31,.73,cloud);
  float floorLight=smoothstep(.07,.59,h);
  float lid=smoothstep(.04,.88,ceiling);
  float elevated=dot(solarDir,skyAxis);
  float dusk=1.-smoothstep(.0,.25,elevated);
  float soft=exp(-.31*depth);
  float through=exp(-1.04*depth);
  float rim=pow(facing,14.)*.61+pow(facing,134.)*2.7+pow(facing,612.)*3.1;
  float scatter=through*(1.71+rim*(3.2-2.03*strata.z))+soft*(.47+.31*rim)+.107*exp(-.14*depth);
  float body=1.-.81*bank*(.43+.57*lid);
  vec3 ambient=mix(vec3(.092,.123,.179),vec3(.39,.451,.56),floorLight);
  ambient*=mix(vec3(1.),vec3(.36,.66,.82),bank);
  ambient*=body*(1.-.42*lid)*(1.-.48*dusk);
  ambient+=vec3(.029,.049,.067)*(.31+.69*floorLight)*(1.-.76*bank);
  vec3 sun=mix(vec3(1.,.959,.911),airSun,.53+.4*dusk);
  sun=mix(sun,vec3(1.,.452,.192),.51*dusk);
  sun=mix(sun,vec3(1.,.735,.234),.89*bank*(1.-dusk));
  float gain=sunGain*(1.23-.43*bank)*(.89+.11*density);
  vec3 beam=sun*scatter*gain*mix(.53,1.,body);
  beam*=1.-.61*strata.z*dusk;
  beam*=mix(vec3(1.),vec3(.29,.52,.78),bank*(1.-soft));
  float underside=1.-smoothstep(.115,.187+.176*strata.x,h);
  beam*=1.-(.86-.74*strata.z)*underside*(.58+.42*density);
  vec3 diffuse=vec3(.162,.191,.261)*(.45+.44*floorLight+.25*soft);
  vec3 lit=ambient+beam*exp(-2.36*midCover)+diffuse*midCover*(1.-.49*bank);
  lit*=mix(vec3(1.),vec3(.49,.64,.823),rainfall);
  vec3 lunar=mix(vec3(.008,.015,.037),vec3(.057,.082,.149),
    lightMix.y*(soft*.72+.22*h+rim*.09*through));
  return mix(lit,lunar,night);
}
`;var yc=`
uniform sampler2D cloudShadeMap;
uniform vec3 cloudCentre,cloudAxisU,cloudAxisV;
uniform float cloudStrength;
vec2 sunGrid(vec3 p){
  vec3 v=p-cloudCentre;
  return vec2(dot(v,cloudAxisU),dot(v,cloudAxisV));
}
float cloudShade(vec2 uv,float blur){
  return textureLod(cloudShadeMap,uv+.5,blur).r;
}
float cloudShadow(vec3 p){
  vec2 uv=sunGrid(p);
  float nearGrid=1.-smoothstep(.428,.495,max(abs(uv.x),abs(uv.y)));
  return cloudStrength*nearGrid*cloudShade(uv,.65);
}
`,_c=`
uniform vec3 cloudAir;
uniform float cloudPath;
// Integrate light through the same gaps above the foothills and in front
// of the cloud base. The sun's shadow plane is also a light-space field
// for points in the air. Stop at the actual receiver, including tree hits.
vec3 sunWindow(vec3 ro,vec3 ray,float distance,float mu){
  if(cloudAir.r<.002||distance<=34.||mu<=.46)return vec3(0.);
  if(cloudPath>0.){
    // Sample one continuous light shaft up to the first receiver. Spacing
    // grows with depth, with a matching filter footprint in the sun atlas.
    float reach=min(2550.,distance);
    vec2 grid=sunGrid(ro);
    vec2 span=sunGrid(ro+ray*reach)-grid;
    float column=0.;
    float visibility=1.;
    for(int k=0;k<20;k++){
      float f=(float(k)+.5)/20.;
      float u=f*(.74+.26*f);
      float stepLength=(.74+.52*f)/20.;
      vec2 uv=grid+span*u;
      float blur=clamp(log2(max(1.,length(span)*stepLength*355.)),.29,2.95);
      float clear=1.-cloudShade(uv,blur);
      float scatter=1.-exp(-cloudPath*reach*stepLength);
      float valid=1.-smoothstep(.43,.50,max(abs(uv.x),abs(uv.y)));
      column+=visibility*scatter*clear*valid;
      visibility*=1.-scatter;
    }
    float phase=.14*pow(mu,4.)+.7*pow(mu,12.)+.29*pow(mu,85.);
    return cloudAir*column*phase*smoothstep(34.,130.,distance);
  }
  float lengthMetres=min(1100.,distance);
  vec2 a=sunGrid(ro),b=sunGrid(ro+ray*lengthMetres);
  float sum=0.;
  float footprint=clamp(log2(1.+length(b)*52.)-2.,.22,1.9);
  for(int j=0;j<8;j++){
    float u=(float(j)+.5)/8.;
    sum+=1.-cloudShade(mix(a,b,u),footprint+u*.37);
  }
  float visible=sum*.125;
  float forward=pow(mu,6.)*.56+pow(mu,38.)*.69+pow(mu,245.)*.5;
  float air=1.-exp(-.00167*(lengthMetres-34.));
  float gain=.065*visible+.79*smoothstep(.16,.88,visible);
  float top=max(0.,ray.y);
  return cloudAir*air*gain*forward*smoothstep(.62,.85,mu)*(1.-.91*smoothstep(.12,.43,top));
}
`;var Pv=1920,Fv=`vec3(groundWind.x,0.,groundWind.y)*${Ks}.`,Iv=n=>`
vec2 rainAlongGround(vec2 cell){
  if(rainFront<.001||heightASL>=baseHeight)return vec2(0.);
  vec3 start=origin+flow+fieldBias+(baseHeight-heightASL)*skyAxis-(${Fv});
  vec3 leg=(sunAcross*cell.x+cross(skyAxis,sunAcross)*cell.y)*${2*Pv}.;
  float sum=0.,body=0.;
  for(int j=0;j<7;j++){
    float u=(float(j)+.5)/7.;
    vec3 p=start+leg*u;
    vec4 field=textureLod(weatherFieldMap,weatherUV(p),0.);
    float core=rainCell(field.a);
    ${n?`if(showerCell.z>0.)core=showerSource(origin.xz+leg.xz*u-groundWind*${Ks}.);`:""}
    if(stormTiming.y>0.)core=mix(core,stormRain(origin.xz+leg.xz*u),stormTiming.y);
    vec2 wisps=cloudGrain(p/784.,.79);
    float streak=.36+.64*smoothstep(.22,.62,.65*wisps.g+.35*wisps.r);
    body=core*streak;
    sum+=body;
  }
  return vec2(body,1.-exp(-.000306*sum*length(leg)))*rainFront;
}
`,Dv=`
vec2 groundShower(vec3 leg){
  vec3 u=normalize(cloudAxisU);
  vec3 v=cross(vec3(0.,1.,0.),u);
  vec2 side=vec2(dot(leg,u),dot(leg,v));
  float m=length(side);
  vec2 uv=side*(.5/max(${Pv}.,m*1.013))+.5;
  return textureLod(cloudShadeMap,uv,.35).ba;
}
vec3 rainDistanceColour(vec3 horizon,float core,float air){
  return horizon*(vec3(.83,.848,.86)-vec3(.32,.288,.253)*core+.135*air);
}
`,Lv=`
// Intersect the actual sloping rain column first. Sampling only the chord
// keeps narrow shafts continuous without tracing the entire horizon.
vec4 localShower(vec3 ray,float h,float mu,float reach){
  if(rainFront<.001||reach<1.||heightASL>=baseHeight)return vec4(0.);
  vec2 sweep=groundWind*${Ks}.;
  vec2 foot=origin.xz-sweep*(1.-heightASL/baseHeight);
  vec2 trail=ray.xz+sweep*(h/baseHeight);
  vec2 start=cellPoint(foot,showerCell);
  vec2 path=layerAxes(trail)*showerCell.zw;
  float a=max(1.e-12,dot(path,path));
  float b=dot(start,path);
  float disc=b*b-a*(dot(start,start)-1.);
  if(disc<=0.)return vec4(0.);
  float left=max(0.,(-b-sqrt(disc))/a);
  float right=min(reach,(-b+sqrt(disc))/a);
  if(h<-.00001)right=min(right,heightASL/-h);
  if(right<=left)return vec4(0.);
  float stride=(right-left)*.125;
  // Follow a band of drops back to the same part of the parent cell,
  // including when the view only clips its upper section. A column's
  // projected width thus survives integration along many metres of rain.
  float centre=max(0.,-b/a);
  vec2 root=layerAxes(foot+trail*centre+flow.xz);
  float altitude=clamp((heightASL+h*centre)/baseHeight,0.,1.);
  vec3 uvw=vec3(root.x*.00124,root.y*.00041,.34+.024*altitude);
  vec2 band=cloudGrain(uvw,.19);
  vec2 fineBand=cloudGrain(uvw*vec3(4.713,1.702,1.38)+.031*band.g,.61);
  float shafts=smoothstep(.11,.84,.38*band.g+.27*band.r+.21*fineBand.g+.14*fineBand.r);
  float depth=0.;
  float margin=0.;
  for(int j=0;j<8;j++){
    float d=left+(float(j)+.5)*stride;
    float fall=clamp(1.-(heightASL+h*d)/baseHeight,0.,1.);
    vec2 column=foot+trail*d;
    float core=showerSource(column);
    vec2 uv=layerAxes(column+flow.xz);
    vec3 q=vec3(uv*vec2(.00161,.00054),.37+.03*fall);
    vec2 curl=cloudGrain(q,.5);
    vec2 fine=cloudGrain(q*vec3(5.3,1.78,1.47)+.044*curl.r,1.);
    float streak=.59*curl.g+.23*curl.r+.18*fine.g;
    float broken=smoothstep(.22,.7,streak+.3*core-.27*fall);
    float humidity=smoothstep(-.17,.23,core+streak*.56-.56*fall);
    float top=(heightASL+h*d-baseHeight)/layerDepth;
    float density=core*(.31+.83*broken)*humidity*(1.-smoothstep(.0,.175,top));
    depth+=density;
    margin+=density*(1.-core);
  }
  float edge=margin/max(.001,depth);
  float wet=1.-exp(-depth*stride*rainFront*(.0037+.005*shafts));
  float lit=pow(max(0.,mu),5.);
  float elevation=dot(solarDir,skyAxis);
  float dusk=smoothstep(-.117,.04,elevation)*(1.-smoothstep(.067,.234,elevation));
  float gap=1.-shafts;
  float waterLight=.38+.39*edge+.24*gap+.36*(1.-altitude);
  float daylight=smoothstep(-.043,.39,elevation);
  vec3 mist=vec3(.078,.106,.159)*waterLight;
  mist+=vec3(.121,.16,.199)*(1.-lit)*(.67+.54*edge);
  // Forward scattering keeps a translucent silver foot beneath a cold
  // deck, even when the observer stands in the rain shadow.
  float silver=pow(max(0.,mu),14.)*daylight*(1.-.76*altitude);
  mist+=vec3(.274,.241,.179)*silver*(.71+.29*gap);
  vec3 warm=vec3(.091,.059,.053)+vec3(.42,.161,.064)*
    (.55*edge+.34*gap+.42*(1.-altitude));
  mist=mix(mist,warm,dusk*lit);
  mist*=1.-.31*smoothstep(.16,1.12,altitude);
  mist+=vec3(.165,.173,.18)*midCover*daylight*(.96-.42*altitude);
  mist*=1.-.94*night;
  return vec4(mist,wet);
}
`,Uv=`
vec3 showerLight(vec3 background,vec3 ray,float h,float mu,float reach,float clear){
  float wet=max(rainFront,.66*snowfall);
  if(wet<.001||reach<1.||heightASL>=baseHeight)return background;
  vec3 start=origin+flow+fieldBias;
  vec3 sweep=${Fv};
  float span=min(3350.,reach);
  float thickness=0.,shaft=0.;
  float behind=0.;
  // Keep the rays aligned with the column at the base. The last part
  // of the fall follows the low wind. Strong cores reach the earth and
  // weak wisps evaporate higher up. A continuous weight avoids popping
  // as the camera passes the toe of a shaft.
  for(int j=0;j<5;j++){
    float d=(float(j)+.5)*(.2*span);
    float below=-layerDepth*cloudLevel(d,h,heightASL);
    float fallen=clamp(below/baseHeight,0.,1.);
    vec3 p=start+ray*d+skyAxis*below-sweep*fallen;
    vec4 source=textureLod(weatherFieldMap,weatherUV(p),0.);
    float water=rainCell(source.a);
    if(stormTiming.y>0.){
      vec2 foot=origin.xz+ray.xz*d+sweep.xz*(1.-fallen);
      water=mix(water,stormRain(foot),stormTiming.y);
    }
    float density=water*(.31+.69*smoothstep(.22,.96,water+source.r*.52-.32*fallen));
    float fades=smoothstep(.03,.46,water+.37-.53*fallen);
    float fade=smoothstep(64.,293.,d)*(1.-smoothstep(1530.,3450.,d));
    // wisps are stretched down the falling column, never painted in
    // screen coordinates. Integrate their contribution before tonemapping.
    vec2 wisps=cloudGrain((p+skyAxis*below*.077)/784.,clamp(d*.00064,0.,2.2));
    float strands=.24+1.01*smoothstep(.26,.64,.65*wisps.g+.35*wisps.r);
    float slice=density*fades*strands*fade;
    thickness+=slice;
    shaft+=slice*(1.-water);
    behind+=slice*smoothstep(250.,1700.,d);
  }
  float depth=wet*span*.000348*thickness;
  float light=shaft/max(.001,thickness),farAir=behind/max(.001,thickness);
  float rim=pow(max(0.,mu),7.)*sunPower();
  vec3 mist=horizonColor*(vec3(.39,.437,.48)+.46*farAir+.43*light);
  mist+=beamColour()*rim*(.17+.54*light);
  // Retain a cooler, almost opaque mass directly below dark cloud.
  float amount=(1.-exp(-depth))*(1.-.52*clear)*(1.-.77*haze);
  return mix(background,mist,amount);
}
`;var vc=`
varying vec2 uvSky;
void main(){
  uvSky=uv;
  gl_Position=vec4(position.xy,0.,1.);
}`,u3=`
float groundLimit(float h){
  return h<-.00001?max(0.,heightASL)/-h:1.e7;
}`,h3=`if(trans<.997){
    float eyeKm=max(.0005,heightASL*.001);
    float cloudKm=.001*distanceSum/(1.-trans);
    vec3 front=airGlow(eyeKm,h,dot(solarDir,skyAxis),sunCos,0.,cloudKm,10);
    front=airUnderDeck(front,.85*smoothstep(.5,.96,cloud),smoothstep(.5,1.2,eyeKm));
    colour=colour*airPass(eyeKm,h,cloudKm)+front*(1.-trans);
  }
  `;function Mm({volume:n=Rh,intersection:e=u3,shadow:t=yc,curtain:i=Uv,column:s=Dv,beams:r=_c,atmosphere:o=!1,layered:a=!1}={}){return`
precision highp float;
varying vec2 uvSky;
uniform mat4 cameraBasis;
uniform float aspect,tanFov,jitter;
uniform vec2 pixelSize,offset;
uniform int steps,mode,lightSteps;
uniform float sampleBudget,bow;
uniform vec4 discharge;
${n}
${a?Nh:Ch}
${Av(o,a)}
${a?Nv:o?Cv:Rv}
${i}
${a?Lv:""}
${t}
${s}
${r}
${e}
// Longer intervals near the horizon sample a prefiltered version of the
// volume. The close light taps are kept tight to recover the small lobes.
vec3 lightDischarge(vec3 p,float rho,float height){
  vec3 delta=p-flashPoint;
  vec3 q=delta*vec3(.003,.004,.003);
  float nearby=dot(q,q);
  if(nearby>11.)return vec3(.016,.022,.035)*charge;
  // Two channels of scattered light. The short blue-white return
  // originates at the channel, the slower lobe fans out in the cloud.
  float age=max(0.,discharge.w);
  // Hold the charge pockets in world space while the density field moves.
  // All strokes sample the same mask, with a different intensity in time.
  vec2 wisps=cloudGrain(delta*.0024+.53,.35);
  float depth=.17+.83*smoothstep(.16,.71,wisps.x+.42*wisps.y-.25);
  float arc=exp(-nearby*5.7);
  float spread=exp(-nearby*(1.97-.85*smoothstep(.0,.47,age)));
  vec3 branch=q-vec3(.75,.31,-.23);
  vec3 pocket=q+vec3(.63,-.23,-.09);
  float reach=exp(-dot(branch,branch)*3.49);
  float fork=exp(-dot(pocket,pocket)*4.95);
  float scattered=(.088+.91*rho)*depth;
  float energy=charge*(.023+1.16*spread+3.89*arc)+discharge.x*(.38+6.6*arc)*spread;
  float flicker=(2.3*fork+reach)*discharge.x;
  vec3 glow=vec3(.318,.346,1.)*discharge.z*(1.37*spread+reach*1.72+fork*.79);
  return (vec3(.474,.564,1.)*(energy+flicker)+glow)*scattered*(1.+.32*height);
}
float sunlight(vec3 p,float h,float solarRise,float density){
  float tau=1.27*density;
  float d=6.4;
  // xy advance the probe distance and zw weight the optical path in metres.
  vec4 stride=vec4(1.81,6.,.835,6.);
  float lod=.0,lodStep=.445;
  ${a?`// Truncating the high-quality sequence reaches only 38 m at
  // low and 141 m at medium. Spread the same taps across the bank
  // so even the three-tap path checks the far side (~257 m).
  if(lightSteps<4){
    d=13.;stride=vec4(3.9,12.,1.45,17.);
    lod=.245;lodStep=.91;
  }else if(lightSteps<6){
    stride=vec4(2.2,4.4,.935,5.6);
    lodStep=.53;
  }`:""}
  for(int i=0;i<6;i++){
    if(i>=lightSteps)break;
    float y=h+d*solarRise/layerDepth;
    if(y>=1.||y<0.)break;
    float mass=cloudDensity(p+sunDir*d,y,float(i)*lodStep+lod,i<2&&lightSteps>3);
    tau+=mass*(d*stride.z+stride.w);
    if(tau>126.)break;
    d=stride.x*d+stride.y;
  }
  return .060*tau;
}
vec4 trace(vec3 ray){
  float h=dot(skyAxis,ray),mu=dot(sunDir,ray),sunCos=dot(solarDir,ray);
  ${o?"":`if(mode==0&&h<-.075&&heightASL<baseHeight-90.${a?"&&showerCell.z<=0.":""})return vec4(horizonColor,12000.);`}
  vec2 bounds=cloudRange(heightASL,h,groundLimit(h));
  float halfPixel=pixelSize.y*tanFov*1.4;
  vec3 sky=skyLight(ray,h,sunCos,halfPixel);
  float trans=1.,distanceSum=0.;
  vec3 colour=vec3(0.);
  float span=bounds.y-bounds.x;
  float n=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+jitter);
  ${a?`// Scramble the first sample across rows. Thin, oblique decks
  // otherwise expose the repeating interleaved pattern at a camera cut.
  vec2 texel=gl_FragCoord.xy;
  vec3 rnd=fract(texel.xyx*vec3(.1031,.103,.0973));
  rnd+=dot(rnd,rnd.yzx+33.33);
  n=fract(n+(rnd.x+rnd.y)*rnd.z);`:""}
  if(span>0.){
    float slope=dot(skyAxis,sunDir);
    float front=smoothstep(.43,.93,cloud);
    float sunGain=(1.-.63*front)*(.92+.18*slope)*lightMix.x;
    float stepSize=span/float(steps);
    float distance=bounds.x+stepSize*(.054+.892*n);
    // At a grazing angle a step spans a long slanted segment. Keep
    // lateral detail when its footprint is still resolvable. The
    // resolved pixel spans twice a moving half-resolution sample grid.
    float lateral=halfPixel*(bounds.x+span*.245);
    // An additional integration sample at a cut must not change the
    // physical spectrum. The spatial LOD follows the nominal spacing.
    float spacing=span/sampleBudget;
    float filterLevel=clamp(log2(max(spacing/14.,lateral*.57))*.55,0.,2.77);
    float absorb=cloudExtinction();
    for(int i=0;i<128;i++){
      if(i>=steps||trans<.008)break;
      float y=cloudLevel(distance,h,heightASL);
      vec3 p=origin+ray*distance;
      float density=cloudDensity(p,y,filterLevel,true);
      if(density>.002){
        float mass=1.-exp(-density*stepSize*absorb);
        float solarRise=slope+distance*(mu-h*slope)/airRadius;
        float lightDepth=sunlight(p,y,solarRise,density);
        float ceiling=lightSteps<4?density:cloudDensity(p+skyAxis*33.,y+33./layerDepth,.83,false);
        ${a?`// Reuse the measured column at low quality. A single
        // density sample on the frayed underside can miss a solid roof.
        if(lightSteps<4)ceiling=max(ceiling,strata.z*.88*smoothstep(.7,4.,lightDepth));`:""}
        vec3 radiance=lightCloud(lightDepth,density,y,mu,front,sunGain,ceiling);
        if(stormTiming.y>0.){
          float belly=(1.-smoothstep(.09,.62,y))*stormTiming.y;
          float heavy=belly*smoothstep(.13,2.1,lightDepth+.71*ceiling);
          radiance*=mix(vec3(1.),vec3(.39,.5,.68),heavy);
        }
        if(vortexDisc.w>0.){
          // The thick turning deck lets less light through its base.
          radiance*=mix(vec3(1.),vec3(.3,.36,.45),min(1.,vortexShade(p.xz))*(1.-smoothstep(.2,.8,y)));
        }
        if(charge>0.)radiance+=lightDischarge(p,density,y);
        float air=exp(-distance*(${o?".000086*front+.00112*haze":".000059+.000086*front+.00112*haze+.000056*(1.-smoothstep(.023,.16,h))"}));
        radiance=mix(horizonColor*vec3(.58,.68,.87),radiance,air);
        colour+=trans*mass*radiance;
        distanceSum+=trans*mass*distance;
        trans*=1.-mass;
      }
      distance+=stepSize;
    }
  }
  ${o?h3:""}colour+=sky*trans;
  float disk=glint(sunCos,${Sv},max(.00053,halfPixel));
  vec3 core=mix(beamColour(),vec3(1.,.945,.755),.53);
  colour+=core*disk*sunPower()*21.*trans*smoothstep(.011,.09,trans)${a?"*exp(-5.3*midCover)":""};
  ${a?"if(showerCell.z<=0.)":""}colour=showerLight(colour,ray,h,sunCos,bounds.x,trans);
  if(heightASL<baseHeight&&span>0.){
    float roof=${a?"distanceSum+trans*bounds.y":"bounds.x"};
    colour+=sunWindow(origin,ray,roof,mu);
  }
  float aerial=(1.-smoothstep(-.046,.044,h))*(1.-smoothstep(baseHeight-90.,baseHeight,heightASL))${o?"*smoothstep(.5,.96,cloud)":""};
  // The storm is viewed through the same low, wet valley as the distant
  // terrain. Integrate two exponential layers up to open sky. At grazing
  // angles the curvature of the atmosphere limits the effective path.
  float height=max(0.,heightASL-12.);
  float wetColumn=(.070*rainfall+.109*snowfall)*exp(-height/118.);
  float fogColumn=.315*haze*exp(-height/9.);
  float lowAir=wetColumn*inversesqrt(max(h,0.)*max(h,0.)+.0032)
    +fogColumn*inversesqrt(max(h,0.)*max(h,0.)+.00026);
  aerial=1.-(1.-aerial)*exp(-lowAir);
  colour=mix(colour,horizonColor,max(aerial,haze*.71));
  float droplets=1.;
  ${a?`if(showerCell.z>0.){
    float reach=min(bounds.x*1.35,distanceSum+trans*12000.);
    vec4 veil=localShower(ray,h,sunCos,reach);
    droplets=veil.a;
    colour=mix(colour,veil.rgb,droplets);
  }else `:""}if(rainFront>.001&&h<.40&&heightASL<baseHeight){
    vec2 cell=groundShower(ray*min(2050.,bounds.x));
    vec3 mist=rainDistanceColour(horizonColor,cell.x,cell.y);
    float belt=(1.-smoothstep(.012,.39,h))*smoothstep(-.075,.026,h);
    colour=mix(colour,mist,belt*(.32*rainfall+.52*cell.y));
  }
  if(charge>.001){
    // Let the wet air in front of the deck carry light from the actual
    // strike. The angle follows the world-space source during a pan.
    vec3 channel=flashPoint-origin;
    float align=clamp(dot(ray,normalize(channel)),0.,1.);
    float corona=pow(align,83.)+.32*pow(align,19.);
    colour+=vec3(.37,.47,1.)*corona*(.27*charge+.15*discharge.z)*(.71+.29*rainfall);
  }
  // Primary bow in angular space about the antisolar direction. Falling
  // droplets are in front of the sky but behind opaque scene geometry.
  if(bow>.001&&sunCos<${a?"-.57&&h>-.075":"-.69&&h>.0"}){
    float radius=acos(clamp(-sunCos,.0,1.));
    vec3 channel=(vec3(.736,.719,.701)-radius)*${a?"58.":"69."};
    vec3 spectrum=exp(-channel*channel);
    vec2 drops=cloudGrain((origin+ray*1050.+flow)*.00046,1.4);
    float column=.54+.53*smoothstep(.22,.62,drops.g);
    float visible=smoothstep(${a?"-.056,.014":"0.,.072"},h)*bow*column*droplets${a?"*.66":""};
    float inner=1.-smoothstep(.684,.734,radius);
    colour+=visible*(spectrum*vec3(.24,.182,.194)+vec3(.035,.035,.038)*inner);
    ${a?`vec3 outer=(vec3(.876,.903,.929)-radius)*44.;
    colour+=visible*exp(-outer*outer)*vec3(.027,.021,.022);`:""}
  }
  if(mode==1)colour=vec3(1.-trans);
  if(mode==2)colour=vec3(weatherAt(origin+ray*800.+flow));
  float depth=distanceSum+trans*12000.;
  return vec4(max(colour,vec3(0.)),depth);
}
void main(){
  vec2 screen=(uvSky+pixelSize*offset)*2.-1.;
  vec3 ray=normalize(mat3(cameraBasis)*vec3(screen*vec2(aspect,1.)*tanFov,-1.));
  gl_FragColor=trace(ray);
}`}var Bv=Mm();function Ph(n,e,t,i,s){let r=[],o;return{select(a){let l=a?1:0,c=r[l]??(r[l]=e(t,i(a),vc,s+(a?"Layers":"")));o!==c&&(o?.removeFromParent(),n.add(c),o=c)},dispose(){for(let a of r)a&&(a.removeFromParent(),a.geometry.dispose(),a.material.dispose())}}}Ts();var Vv=1344,Ov=1/(2*Vv),d3=n=>`
precision highp float;
varying vec2 uvSky;
uniform vec3 sunAcross,sunVertical;
uniform int shadeTaps;
${Rh}
${n?Nh:Ch}
${Iv(n)}
void main(){
  vec2 uv=(uvSky-.5)*${2*Vv}.;
  vec3 plane=sunAcross*uv.x+sunVertical*uv.y;
  // The axis is the sunlight direction, so the linear term in the shell
  // intersection is constant across the whole map.
  float r=airRadius+heightASL;
  float b=dot(sunDir,skyAxis)*r;
  float d=b*b-dot(plane,plane)-2.*r*dot(skyAxis,plane);
  float nearD=d-(heightASL-baseHeight)*(r+airRadius+baseHeight);
  float farD=d-(heightASL-topHeight)*(r+airRadius+topHeight);
  vec2 rainPath=rainAlongGround(uvSky-.5);
  if(farD<=0.){gl_FragColor=vec4(0.,0.,rainPath);return;}
  float entry=sqrt(max(nearD,0.))-b;
  float stride=(sqrt(farD)-b-entry)/float(shadeTaps);
  float thick=0.;
  float extinction=cloudExtinction();
  float t=entry+.5*stride;
  for(int i=0;i<32;i++){
    if(i>=shadeTaps||thick>5.)break;
    float rise=sqrt((airRadius+baseHeight)*(airRadius+baseHeight)+(b+t)*(b+t)-nearD);
    float h=(rise-airRadius-baseHeight)/layerDepth;
    vec3 p=origin+plane+sunDir*t;
    float rho=cloudDensity(p,h,.62,true);
    thick+=rho*stride*extinction;
    t+=stride;
  }
  gl_FragColor=vec4(1.-exp(-thick),0.,rainPath);
}`;function kv(n,{makePass:e,target:t}){let i=t({depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!0,format:An,minFilter:li}),s=new _i,r=new oi(-1,1,1,-1,0,1),o=new D,a=new D,l=new D,c=new D,u=new D,d=new Je,h=new He(0,0,0,0),f=new He(0,0,0,0),m=new He(0,0,0,0),y={cloudShadeMap:{value:i.texture},cloudAxisU:{value:new D},cloudAxisV:{value:new D},cloudCentre:{value:l},cloudStrength:{value:0},cloudAir:{value:new rt},cloudPath:{value:0}},x={value:16},g=Ph(s,e,{...n,sunAcross:{value:o},sunVertical:{value:a},shadeTaps:x},d3,"shadow"),w=0,E=0,b=0,A=0,S=0,R=0,_=-1,C=null,T=null;return{uniforms:y,invalidate(){C=null},release(){i.dispose(),C=null},draw(I,L){let $=L==="high"?384:L==="low"?144:256,{origin:Z,sunDir:k,skyAxis:Y,cloud:j,flow:te,clock:ue,snowfall:pe,night:ye,rainFront:Ee}=n;w++;let at=n.lightMix.value;y.cloudStrength.value=(1-ye.value)*at.x*(.765+.099*j.value)+ye.value*at.y*.46;let dt=n.sunset.value,ft=at.x*(1-ye.value)*(1-.96*n.rainfall.value)*(1-.65*pe.value)*(1-n.haze.value)*(1-.61*_s.smoothstep(j.value,.55,.95));if(Mv(y.cloudAir.value,dt,ft),y.cloudPath.value=0,n.strata.value.w){let he=n.drySlot.value.z>0,W=n.strata.value.z*_s.smoothstep(j.value,.42,.71),je=he?(.23+4.22*W*W)*(1-.967*dt*dt):.21;y.cloudPath.value=89e-5+.001*n.haze.value,y.cloudAir.value.setRGB(1,.895-.215*dt,.53-.34*dt).multiplyScalar(je*ft*Math.exp(-2.36*n.midCover.value))}if(n.stormTiming?.value.y>0){let he=n.stormTiming.value.x,W=_s.smoothstep(he,20,22.5)-_s.smoothstep(he,24,28);y.cloudAir.value.multiplyScalar(1+1.9*W)}if(E&&i.width===$&&C===n.cloudNoise.value&&T===n.weatherFieldMap.value&&(n.showerCell.value.z<=0||d.distanceToSquared(n.groundWind.value)<4e-4)&&(!n.vortexDisc||Math.hypot(m.x-n.vortexDisc.value.x,m.y-n.vortexDisc.value.y,m.z-n.vortexDisc.value.z)<6&&Math.abs(m.w-n.vortexDisc.value.w)<.02)&&(!n.stormTiming||h.equals(n.stormTiming.value)&&f.equals(n.stormAxis.value))&&Math.abs(Ee.value-S)<.009&&Math.abs(j.value-b)<.006&&Math.abs(A-pe.value)<.02&&Math.abs(R-dt)<.009&&c.distanceToSquared(k.value)<3e-6&&u.distanceToSquared(te.value)<.52&&l.distanceToSquared(Z.value)<.56&&Math.abs(ue.value-_)<.185)return;R=dt,d.copy(n.groundWind.value),n.vortexDisc&&m.copy(n.vortexDisc.value),n.stormTiming&&(h.copy(n.stormTiming.value),f.copy(n.stormAxis.value)),l.copy(Z.value),c.copy(k.value),o.crossVectors(Y.value,c),o.lengthSq()<1e-6&&o.set(Math.abs(c.x)<.75?1:0,0,Math.abs(c.x)<.75?0:1).projectOnPlane(c),o.normalize(),a.crossVectors(c,o).normalize(),y.cloudAxisU.value.copy(o).multiplyScalar(Ov),y.cloudAxisV.value.copy(a).multiplyScalar(Ov);let ie=1-_s.smoothstep(Math.abs(c.dot(Y.value)),.07,.42);x.value=L==="high"?26+Math.round(6*ie):L==="low"?10+Math.round(4*ie):17+Math.round(10*ie),u.copy(te.value),b=j.value,_=ue.value,A=pe.value,S=Ee.value,i.setSize($,$),g.select(n.strata.value.w>0),I.setRenderTarget(i),I.render(s,r),E++,C=n.cloudNoise.value,T=n.weatherFieldMap.value},stats:()=>({width:i.width,taps:x.value,frames:w,writes:E}),dispose(){g.dispose(),i.dispose()}}}Ts();var zv=`
precision highp float;
varying vec2 uvSky;
uniform sampler2D presentFrame,previousFrame;
uniform mat3 toPrevious,previousBasis;
uniform int scaledView;
uniform vec3 moved;
uniform vec2 oldLens,pixelSize,offset,scale;
uniform vec4 oldOffset;
uniform float retention;
vec4 tap(vec2 p){
  return texture2D(presentFrame,scale*clamp(p,pixelSize*.5,1.-pixelSize*.5));
}
void main(){
  vec2 p=uvSky-offset*pixelSize;
  vec4 now=tap(p);
  vec2 ds=pixelSize*.5;
  vec3 a=tap(p+vec2(ds.x,ds.y)).rgb;
  vec3 b=tap(p+vec2(-ds.x,ds.y)).rgb;
  vec3 c=tap(p-vec2(ds.x,ds.y)).rgb;
  vec3 d=tap(p-vec2(-ds.x,ds.y)).rgb;
  vec3 mean=(a+b+c+d)*.25;
  if(retention<=0.){
    gl_FragColor=vec4(mix(now.rgb,mean,.38),now.a);
    return;
  }
  vec3 low=min(min(a,b),min(c,d));
  vec3 high=max(max(a,b),max(c,d));
  // The lens transform carries rotation exactly. Translation is correct
  // at the measured cloud depth and tends to zero against clear sky.
  vec3 ray=normalize(toPrevious*vec3(uvSky*2.-1.,-1.));
  // Extinction distance is in world metres, even under a scaled rig.
  if(scaledView!=0)ray/=length(previousBasis*ray);
  vec3 prev=ray*now.a+moved;
  vec2 q=.5+(oldLens*prev.xy+oldOffset.zw*prev.yx)/max(.01,-prev.z)-oldOffset.xy;
  vec2 margin=min(q,1.-q);
  if(prev.z>=0.||min(margin.x,margin.y)<=0.){
    gl_FragColor=now;
    return;
  }
  vec4 history=texture2D(previousFrame,q);
  vec3 span=high-low;
  vec3 guard=span*.43+.056*mean+.009;
  vec3 limited=clamp(history.rgb,low-guard,high+guard);
  vec2 local=fract(p/pixelSize)-.5;
  float contribution=1.-smoothstep(.0,.62,dot(local,local));
  float miss=length(limited-history.rgb)/(length(mean)+.14);
  float reuse=retention-.167*contribution;
  reuse*=1.-.81*smoothstep(.031,.28,miss);
  // Very bright sources such as the small solar disc do not follow the wind.
  reuse*=1.-.75*smoothstep(1.7,5.1,max(now.r,history.r));
  // Accumulate extinction depth as well. A faint edge must not
  // reveal a star for a single subpixel sample.
  float depth=mix(now.a,history.a,clamp(reuse,0.,.77));
  gl_FragColor=vec4(mix(now.rgb,limited,reuse),depth);
}`;function Gv(){let n=new Qe,e=new Qe,t=new Qe,i=0,s=0,r=!1,o=new Qe,a=new rt,l=new D,c=new D,u=new D,d=new Je,h=new D,f=new D,m=new He(0,0,0,0),y=new Je,x=new Je,g=new He(0,0,0,0),w=new He(0,0,0,0),E=new He(0,0,0,0),b=new He(0,0,0,0),A=new ze,S=new D,R=new ze,_=[[-.25,.25],[.25,-.25],[-.25,-.25],[.25,.25]],C={presentFrame:{value:null},previousFrame:{value:null},toPrevious:{value:A},oldLens:{value:d},oldOffset:{value:m},moved:{value:S},previousBasis:{value:new ze},scaledView:{value:0},retention:{value:0},scale:{value:new Je(1,1)}},T={first:0,reused:0,stationary:0,traced:[0,0]},I=-1,L=0,$=-1,Z,k,Y,j,te,ue,pe,ye,Ee,at,dt;function ft(he,W,je,le,me){let ot=dt===me&&Z===W.cloudNoise.value&&k===W.weatherFieldMap.value&&$===W.mode.value,tt=W.showerCell?.value.z>0?x.distanceTo(W.groundWind.value):0,lt=W.clock.value-I,De=ot?Math.max(l.distanceTo(W.sunDir.value),y.distanceTo(W.lightMix.value),Math.abs(W.cloud.value-Y),Math.abs(W.night.value-te),Math.abs(W.sunset.value-ue),Math.abs(W.haze.value-j),Math.abs((W.charge?.value??0)-i)*.8,Math.abs(W.rainfall.value-pe),Math.abs(W.snowfall.value-ye),Math.abs((W.bow?.value??0)-s),Math.abs(W.rainFront.value-Ee),Math.abs(W.airSpeed.value-at)*.25,tt*.15):1/0,qe=he.projectionMatrix.elements,mt=o.elements,Bt=Math.max(Math.abs(qe[8]-mt[8]),Math.abs(qe[9]-mt[9]),Math.abs(qe[1]-mt[1]),Math.abs(qe[4]-mt[4]));if(ot&&lt===0&&De===0&&(!W.stormTiming||g.equals(W.stormTiming.value)&&w.equals(W.stormAxis.value))&&(!W.vortexDisc||E.equals(W.vortexDisc.value)&&b.equals(W.vortexTurn.value))&&u.equals(W.flow.value)&&a.equals(W.horizonColor.value)&&he.matrixWorld.equals(t)&&Bt<1e-12&&Math.abs(qe[0]-mt[0])<1e-12&&Math.abs(qe[5]-mt[5])<1e-12)return T.stationary++,"hold";f.setFromMatrixColumn(he.matrixWorld,2),he.scaled&&f.normalize();let Ot=ot&&$===0&&lt>0&&lt<.19&&De<.058&&u.distanceToSquared(W.flow.value)<9&&c.distanceToSquared(W.origin.value)<36&&f.dot(h)>.925&&Bt<.25&&Math.abs(qe[5]/mt[5]-1)<.13&&Math.abs(qe[0]/mt[0]-1)<.13;if(Ot){R.setFromMatrix4(e),n.multiplyMatrices(e,he.matrixWorld),A.setFromMatrix4(n),he.asymmetric&&A.multiply(he.rayBasis);let jt=A.elements;for(let O=0;O<3;O++)jt[O]/=qe[0],jt[3+O]/=qe[5];d.set(mt[0]*.5,mt[5]*.5),m.set(mt[8]*.5,mt[9]*.5,mt[4]*.5,mt[1]*.5),C.scaledView.value=r?1:0,r&&C.previousBasis.value.setFromMatrix4(t),S.copy(W.origin.value).sub(c).add(W.flow.value).sub(u).applyMatrix3(R),C.retention.value=Math.max(.56,.928-De*3.1-lt*.43),W.offset.value.fromArray(_[L%4]),L++,W.jitter.value=L*.61803398875%1,T.reused++}else L=0,C.retention.value=0,W.offset.value.set(0,0),W.jitter.value=0,T.first++;let sn=Ot?Math.ceil(je*.5):je,Vt=Ot?Math.ceil(le*.5):le;return W.pixelSize.value.set(1/sn,1/Vt),C.scale.value.set(sn/je,Vt/le),T.traced[0]=sn,T.traced[1]=Vt,Ot?"motion":"first"}function ie(he,W,je){c.copy(W.origin.value),l.copy(W.sunDir.value),u.copy(W.flow.value),y.copy(W.lightMix.value),W.groundWind&&x.copy(W.groundWind.value),e.copy(he.matrixWorldInverse),h.copy(f),r=he.scaled,t.copy(he.matrixWorld),o.copy(he.projectionMatrix),a.copy(W.horizonColor.value),i=W.charge?.value??0,s=W.bow?.value??0,W.vortexDisc&&(E.copy(W.vortexDisc.value),b.copy(W.vortexTurn.value)),W.stormTiming&&(g.copy(W.stormTiming.value),w.copy(W.stormAxis.value)),I=W.clock.value,$=W.mode.value,Z=W.cloudNoise.value,k=W.weatherFieldMap.value,Y=W.cloud.value,j=W.haze.value,te=W.night.value,ue=W.sunset.value,pe=W.rainfall.value,ye=W.snowfall.value,Ee=W.rainFront.value,at=W.airSpeed.value,dt=je}return{resolve:C,stats:T,prepare:ft,save:ie,invalidate:()=>{dt=void 0}}}Ts();function Hv(){let n={matrixWorld:new Qe,matrixWorldInverse:new Qe,projectionMatrix:new Qe,rayBasis:new ze,asymmetric:!1,scaled:!1},e=new ze,t=new Qe,i=new D,s=new ze,r=new ze,o=new D,a={value:new ze},l={value:new ze},c={value:new ze},u={value:0};function d(h,f){n.projectionMatrix.copy(h.projectionMatrix);let m=n.projectionMatrix.elements,y=m[0],x=m[5],g=m[4],w=m[1],E=m[8],b=m[9];if(!Number.isFinite(y+x+E+b+g+w)||y<=0||x<=0||y*x<=g*w)throw new RangeError("Expected a finite perspective projection");let A=s.setFromMatrix4(h.matrixWorld).determinant();if(!A||!Number.isFinite(A))throw new RangeError("Expected an invertible camera transform");let S=Math.abs(A-1)>1e-10||Math.abs(i.setFromMatrixColumn(h.matrixWorld,0).lengthSq()-1)>1e-10||Math.abs(i.setFromMatrixColumn(h.matrixWorld,1).lengthSq()-1)>1e-10||Math.abs(i.setFromMatrixColumn(h.matrixWorld,2).lengthSq()-1)>1e-10;n.scaled=S,S?n.matrixWorld.copy(h.matrixWorldInverse).invert():n.matrixWorld.copy(h.matrixWorld);let R=n.rayBasis;n.asymmetric=!!(E||b||g||w),n.asymmetric?R.set(y,g,E,w,x,b,0,0,1).invert().multiply(r.set(y,0,0,0,x,0,0,0,1)):R.identity(),S?(i.copy(f.skyAxis.value).applyMatrix3(s.setFromMatrix4(h.matrixWorldInverse)),o.copy(f.skyAxis.value).applyMatrix3(s.setFromMatrix4(n.matrixWorld).transpose())):(i.copy(f.skyAxis.value).transformDirection(h.matrixWorldInverse),o.copy(i));let{x:_,y:C,z:T}=i,{x:I,y:L,z:$}=o,Z=$+I*R.elements[6]+L*R.elements[7]>0&&f.mode.value===0&&f.heightASL.value<217;Z?(e.set(1-2*_*I,-2*_*L,-2*_*$,2*C*I,2*C*L-1,2*C*$,-2*T*I,-2*T*L,1-2*T*$),t.setFromMatrix3(e),S?t.invert():t.transpose(),n.matrixWorld.multiply(t),m[1]*=-1,m[4]*=-1,m[9]*=-1):e.identity(),n.matrixWorldInverse.copy(n.matrixWorld).invert();let k=a.value.set(y*.5,m[4]*.5,(m[8]-1)*.5,m[1]*.5,x*.5,(m[9]-1)*.5,0,0,-1);if(u.value=S||n.asymmetric?1:0,u.value&&c.value.copy(k).invert().premultiply(s.setFromMatrix4(n.matrixWorld)),k.multiply(e),l.value.copy(k),f.cameraBasis.value.copy(n.matrixWorld),n.asymmetric){if(l.value.multiply(R),Z){let Y=R.elements;Y[1]*=-1,Y[3]*=-1,Y[7]*=-1}f.cameraBasis.value.multiply(t.setFromMatrix3(R))}return f.aspect.value=x/y,f.tanFov.value=1/x,n}return{projection:a,screen:l,skyToWorld:c,correctView:u,aim:d}}var Wv=`
 varying vec3 skyCoord;
 varying vec3 worldRay;
 uniform mat3 toSky;
 uniform float aspect,tanFov;
 void main(){
   vec3 ray=vec3(position.xy*vec2(aspect,1.)*tanFov,-1.);
   skyCoord=toSky*ray;
   worldRay=transpose(mat3(viewMatrix))*ray;
   #ifdef USE_REVERSED_DEPTH_BUFFER
     gl_Position=vec4(position.xy,0.,1.);
   #else
     gl_Position=vec4(position.xy,1.,1.);
   #endif
 }`,$v=`
 varying vec3 skyCoord,worldRay;
 uniform sampler2D skyTexture;
 uniform vec3 horizonColor,skyAxis;
 uniform float night,haze;
 uniform int mode;
 uniform mat3 skyToWorld;
 uniform int correctView;
 // Evaluate pin lights at the actual screen resolution, outside the
 // moving history of the clouds. Pixel footprint controls both the
 // radius and the total energy of an unresolved point.
 vec3 starlight(vec3 ray){
   vec3 grid=ray*78.;
   vec3 cell=floor(grid);
   vec3 p=fract(cell*vec3(.1031,.11369,.13787));
   p+=dot(p,p.yxz+33.33);
   vec3 seed=fract((p.xxy+p.yxx)*p.zyx);
   vec3 d=grid-cell-.26-.48*seed;
   float axial=dot(d,ray);
   float dsq=dot(d,d);
   float fall=(1.-smoothstep(.0064,.018,axial*axial))*(1.-smoothstep(.026,.06,dsq));
   float size=.045+.039*seed.z;
   vec3 dx=dFdx(grid),dy=dFdy(grid);
   float spread=size*size+.125*(dot(dx,dx)+dot(dy,dy));
   float k=exp2(-max(0.,dsq-axial*axial)/spread)*size*size/spread;
   float lum=seed.y*seed.y;
   return mix(vec3(.62,.78,1.),vec3(1.,.79,.52),seed.x)*k*fall*lum*lum*1.72;
 }
 void main(){
   vec2 p=skyCoord.xy/max(.0001,skyCoord.z);
   vec4 sky=texture2D(skyTexture,p);
   vec3 radiance=sky.rgb;
   if(night>.61&&mode==0){
     vec3 r=normalize(worldRay);
     if(correctView!=0)r=normalize(skyToWorld*skyCoord);
     float clear=clamp((sky.a-2350.)/9650.,0.,1.)*smoothstep(.054,.26,dot(r,skyAxis));
     float dark=1.-smoothstep(.017,.153,dot(sky.rgb,vec3(.213,.715,.072)));
     radiance+=starlight(r)*clear*smoothstep(.67,.996,night)*dark*(1.-haze);
   }
   vec2 edge=min(p,1.-p);
   if(skyCoord.z<=0.||min(edge.x,edge.y)<0.)radiance=horizonColor;
   gl_FragColor=vec4(radiance,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`;var qv={low:{height:216,steps:24,lights:3},medium:{height:432,steps:48,lights:5},high:{height:768,steps:76,lights:6}};function f3(n,e,t=vc){let i=new Yn({depthWrite:!1,depthTest:!1,uniforms:n,vertexShader:t,fragmentShader:e}),s=new ln(new xs(2,2),i);return s.frustumCulled=!1,s}var wm=n=>new qn(1,1,n);function p3(n){let e=new He,t=new He,i=new He,s=new He,r,o,a,l;function c(d){if(r=o=a=!1,l=n.getScissorTest?.()??!1,!n.isWebGLRenderer){l&&n.setScissorTest(!1);return}let h=n.getPixelRatio();n.getViewport(e),n.getCurrentViewport(s),r=!s.equals(d?.viewport??i.copy(e).multiplyScalar(h).floor()),n.getScissor(t),i.copy(t).multiplyScalar(h);let f=d?.scissor??s.copy(i).floor();if(!i.round().equals(f)){let m=n.getContext();o=!i.fromArray(m.getParameter(m.SCISSOR_BOX)).equals(f)}if(d&&l!==d.scissorTest){let m=n.getContext();a=m.isEnabled(m.SCISSOR_TEST)===l}}function u(){r&&n.setViewport(e),o&&n.setScissor(t),(a||!n.isWebGLRenderer&&l)&&n.setScissorTest(l)}return{save:c,restore:u}}function Xv(n,e,t,i,s,r=null,o=null){let a=r?.makePass??f3,l=()=>(r?.target??wm)({type:Wt,depthBuffer:!1,stencilBuffer:!1}),c=pv(s);r||dv(t,c.volume.value);let u={clearDay:{value:0},rainfall:{value:0},snowfall:{value:0},rainFront:{value:0},airSpeed:{value:1},solarDir:i.sunDir,moonDir:{value:new D(.45,.65,-.5).normalize()},lightMix:{value:new Je(1,0)},...i,weatherFieldMap:{value:c.coverage},cloudNoise:c.volume,daylightAir:c.daylight,origin:{value:new D},skyAxis:{value:new D},heightASL:{value:0},updraft:{value:new D},cameraBasis:{value:new Qe},aspect:{value:1},tanFov:{value:1},steps:{value:0},sampleBudget:{value:1},lightSteps:{value:0},mode:{value:0},jitter:{value:0},pixelSize:{value:new Je},offset:{value:new Je}},d=kv(u,{makePass:a,target:r?.target??wm});Object.assign(u,d.uniforms);let h=o&&Tv(o,{makePass:a,target:r?.target??wm,uniforms:u,vertex:vc});h&&Object.assign(u,h.uniforms);let f=l(),m=new _i,y=new oi(-1,1,1,-1,0,1),x=Ph(m,a,u,L=>!L&&!h?Bv:Mm({atmosphere:!!h,layered:L}),h?"traceAir":"trace"),g=Gv(),w=new _i,E=a({...g.resolve,pixelSize:u.pixelSize,offset:u.offset},zv,vc,"resolve");w.add(E);let b=l(),A=l();g.resolve.presentFrame.value=f.texture;let S=Hv(),R={skyTexture:{value:f.texture},toSky:S.projection,waterHorizon:u.horizonColor},_=a({...R,toSky:S.screen,skyToWorld:S.skyToWorld,correctView:S.correctView,aspect:u.aspect,tanFov:u.tanFov,horizonColor:u.horizonColor,night:u.night,haze:u.haze,mode:u.mode,skyAxis:u.skyAxis},$v,Wv,"display");_.name="AllWeatherJS \xB7 Sky",_.renderOrder=1e3,_.material.depthTest=!0,_.raycast=()=>{},n.add(_);let C=p3(t),T=()=>{g.invalidate(),d.invalidate(),h?.invalidate()},I=r?null:t.domElement;return I?.addEventListener("webglcontextrestored",T),{uniforms:u,sky:_,shadow:d,reflection:R,air:h,invalidateHistory(L=!1){T(),L&&(d.release(),h?.release(),b.dispose(),A.dispose())},setCamera(L){e!==L&&(e=L,T())},render(L="medium"){let $=qv[L]??qv.medium,Z=r?.maxTextureSize??t.capabilities.maxTextureSize;e.updateWorldMatrix(!0,!1),u.origin.value.setFromMatrixPosition(e.matrixWorld),u.skyAxis.value.set(0,1,0),u.heightASL.value=u.origin.value.y,h&&(h.uniforms.airGain.value=ov(o,u.solarDir.value.y));let k=S.aim(e,u),Y=u.aspect.value,j=Math.abs(e.aspect-Y)<1e-10?e.aspect:Y,te=Math.max(1,Math.floor(Math.min($.height*Math.min(1,Math.sqrt(2.4/j)),Z/j))),ue=Math.min(Z,Math.max(1,Math.round(te*j))),pe=u.airTravel.value;u.updraft.value.set(76*Math.sin(pe*.013),48*Math.sin(pe*.017),-59*Math.sin(pe*.021));let ye=te*65536+ue,Ee=g.prepare(k,u,ue,te,ye);if(Ee==="hold")return;f.setSize(ue,te),b.setSize(ue,te),A.setSize(ue,te),f.viewport.set(0,0,...g.stats.traced),u.steps.value=Ee==="first"?Math.round($.steps*1.5):$.steps,u.sampleBudget.value=$.steps,u.lightSteps.value=$.lights,g.resolve.previousFrame.value=Ee==="first"?null:b.texture;let at=t.getRenderTarget(),dt=t.getActiveCubeFace(),ft=t.getActiveMipmapLevel(),ie=t.xr.enabled,he=t.getMRT?.();C.save(at),t.xr.enabled=!1;try{he&&t.setMRT(null),d.draw(t,L),h?.draw(t,e),x.select(u.strata.value.w>0),t.setRenderTarget(f),t.render(m,y),t.setRenderTarget(A),t.render(w,y),[b,A]=[A,b],R.skyTexture.value=b.texture,g.save(k,u,ye)}catch(W){throw T(),W}finally{t.xr.enabled=ie,he&&t.setMRT(he),t.setRenderTarget(at,dt,ft),C.restore()}},stats:()=>({cloudTarget:[f.width,f.height],primarySteps:u.steps.value,lightSamples:u.lightSteps.value,layers:u.strata.value.w?3:2,integration:u.strata.value.w?"world-space cloud bank, altocumulus and cirrus":"world-space volumetric cumulus and high cirrus",noiseResolution:c.volume.value?.image.width,shadow:d.stats(),history:g.stats}),dispose(){I?.removeEventListener("webglcontextrestored",T),_.removeFromParent(),e=null,x.dispose();for(let L of[E,_])L.geometry.dispose(),L.material.dispose();f.dispose(),b.dispose(),A.dispose(),d.dispose(),h?.dispose(),c.dispose()}}}var Ff=()=>({value:new D}),Gw=()=>({value:new rt}),rr=()=>({value:0}),Hw=n=>n?.isPerspectiveCamera&&!n.isArrayCamera;function Ww(n){if(!["low","medium","high"].includes(n))throw new RangeError("Unknown sky quality: "+n)}function tV(){return{cloud:rr(),clock:rr(),sunset:rr(),night:rr(),haze:rr(),charge:rr(),bow:rr(),airTravel:rr(),groundWind:{value:new Je},discharge:{value:new He(0,0,0,0)},strata:{value:new He(0,0,0,0)},aloft:{value:new He(1,0,0,0)},midCover:rr(),drySlot:{value:new He(0,0,0,0)},showerCell:{value:new He(0,0,0,0)},vortexDisc:{value:new He(0,0,0,0)},vortexTurn:{value:new He(0,0,0,0)},stormAxis:{value:new He(0,0,0,0)},stormTiming:{value:new He(0,0,0,0)},horizonColor:Gw(),airSun:Gw(),solarDir:Ff(),sunDir:Ff(),flow:Ff(),flashPoint:Ff()}}function $w(n,e,t,i){e?n.set(e.x-t,e.z-i,e.across,e.along):n.set(0,0,0,0)}function nV(n,e,t){if(t){n.strata.value.set(t.development,t.streets,t.shelf,320/t.spacing);let o=Math.min(1,e.clouds/.15);n.aloft.value.set(t.axisX,t.axisZ,t.cirrus*o,t.ripples*o),n.midCover.value=t.stratus*o;let a=e.flow.x-t.originX,l=e.flow.z-t.originZ;$w(n.drySlot.value,t.opening,a,l),$w(n.showerCell.value,t.shower,a,l)}else n.strata.value.w&&(n.strata.value.set(0,0,0,0),n.aloft.value.set(1,0,0,0),n.midCover.value=0,n.drySlot.value.set(0,0,0,0),n.showerCell.value.set(0,0,0,0));n.sunDir.value.copy(e.night>.7?e.moon:e.sun),n.solarDir.value.copy(e.sun),n.moonDir.value.copy(e.moon),n.lightMix.value.set(e.daylight,e.moonlight),n.horizonColor.value.copy(e.horizon),n.airSun.value.copy(e.tint),n.clock.value=e.time,n.night.value=e.night,n.sunset.value=e.sunset,n.haze.value=e.fog,n.cloud.value=e.clouds,n.clearDay.value=Math.max(0,1-e.clouds*1.9),n.rainFront.value=e.front,n.rainfall.value=e.rain,n.snowfall.value=e.snow,n.airSpeed.value=e.speed*.2,n.airTravel.value=e.airTravel,n.flow.value.copy(e.flow),n.groundWind.value.set(e.windX,e.windZ),Q_(e.passage,n.stormAxis.value,n.stormTiming.value);let i=e.vortex;n.vortexDisc.value.set(i?.x??0,i?.z??0,i?.radius??0,i?.weight??0),n.vortexTurn.value.set(i?.time??0,i?.rate??0,0,0),n.charge.value=e.charge,n.bow.value=(e.rainbow??0)*(e.sunlight??0);let s=e.strike,r=s?.source??e.flash;n.flashPoint.value.set(s?.cloudX??r.x,r.y,s?.cloudZ??r.z),n.discharge.value.set(s?.returnStroke??0,s?.impact??0,s?.afterglow??0,s?.age??0)}async function qw({scene:n,renderer:e,camera:t,quality:i="medium",fields:s,atmosphere:r=!1}={}){if(!n?.isScene||!Hw(t)||!(e?.isWebGLRenderer||e?.isWebGPURenderer))throw new TypeError("Expected a Scene, PerspectiveCamera and a Three.js renderer");Ww(i);let o=null;if(e.isWebGPURenderer){if(await e.init(),!e.backend.isWebGPUBackend)throw new Error("Use WebGLRenderer when native WebGPU is unavailable");let{createSkyBackend:d}=await Promise.resolve().then(()=>(zw(),kw));o=await d(e)}else if(!e.extensions.has("EXT_color_buffer_float"))throw new Error("The sky needs renderable half-float textures");s??(s=await Ah()),av(s);let a=r?r===!0?await cv():r:null;a&&lv(a);let l=Xv(n,t,e,tV(),s,o,a),c,u=null;return{sky:l.sky,shadowUniforms:l.shadow.uniforms,reflection:l.reflection,airUniforms:l.air?.host??null,invalidateHistory(d){l?.invalidateHistory(d?.releaseTargets===!0)},stats(){return l?l.stats():c},setCamera(d){if(!l)throw new Error("Sky already disposed");if(!Hw(d))throw new TypeError("Expected a PerspectiveCamera");l.setCamera(d)},update(d,h=i){if(!l)throw new Error("Sky already disposed");Ww(h);let f=d.passage?null:d.cloudscape??null;f!==u&&(l.invalidateHistory(),u=f),nV(l.uniforms,d,f),l.render(h)},dispose(){if(!l)return;c=l.stats();let d=l;l=null,d.dispose()}}}return s1(iV);})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
three/build/three.webgpu.js:
three/build/three.tsl.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
