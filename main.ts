import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';import{join}from'node:path';const I8=Int8Array,U8=Uint8Array,U16=Uint16Array,U32=Uint32Array,I32=Int32Array,FA='URFDLB';const _df=(s,k)=>Array.from({length:s.length/k},(_,i)=>[...s.slice(i*k,i*k+k)].map(c=>'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz01'.indexOf(c)));const CF=_df('IJUGSmAkvCtLdaPbsYh1qjRz',3);const EF=_df('FKHTDlBugQcZeri0XMVpynwO',2);const CC=['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'];const EC=['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];const _dk=(o)=>{const s='30124567000000003012456789ab00000000000041207563200110028123b56749a000000000000015230467120021000923486715ab01000100110001235674000000000123567489ab000000000000026341570120021001a34597826b0000000000000137452600120021012b456a8937000100010011045137621212212118593b7a046210101010111154761032000000006547210398ba000000000000301274560000000030127456b89a00000000111110325476333333332103654798ba000000000000',u=(a,n)=>[...s.slice(o+a,o+a+n)].map(c=>parseInt(c,16));return{cp:u(0,8),co:u(8,8),ep:u(16,12),eo:u(28,12)};};const BS=[0,1,2,3,4,5].map(i=>_dk(i*40));function mul(a,b){const cp=new Array(8),co=new Array(8),ep=new Array(12),eo=new Array(12);for(let i=0;i<8;i++){const k=b.cp[i];cp[i]=a.cp[k];const oa=a.co[k],ob=b.co[i];let o;if(oa<3&&ob<3)o=(oa+ob)%3;else if(oa<3&&ob>=3){o=oa+ob;if(o>=6)o-=3;}else if(oa>=3&&ob<3){o=oa-ob;if(o<3)o+=3;}else{o=oa-ob;if(o<0)o+=3;}
co[i]=o;}
for(let i=0;i<12;i++){const k=b.ep[i];ep[i]=a.ep[k];eo[i]=a.eo[k]^b.eo[i];}
return{cp,co,ep,eo};}
function inv(a){const cp=new Array(8),co=new Array(8),ep=new Array(12),eo=new Array(12);for(let i=0;i<8;i++){const k=a.cp[i];cp[k]=i;const o=a.co[i];co[k]=o>=3?o:(3-o)%3;}
for(let i=0;i<12;i++){const k=a.ep[i];ep[k]=i;eo[k]=a.eo[i];}
return{cp,co,ep,eo};}
const ic=()=>({cp:[0,1,2,3,4,5,6,7],co:[0,0,0,0,0,0,0,0],ep:[0,1,2,3,4,5,6,7,8,9,10,11],eo:[0,0,0,0,0,0,0,0,0,0,0,0],});const SU3=_dk(240);const SF2=_dk(280);const SU4=_dk(320);const SL2=_dk(360);function eq(a,b){for(let i=0;i<8;i++)if(a.cp[i]!==b.cp[i]||a.co[i]!==b.co[i])return false;for(let i=0;i<12;i++)if(a.ep[i]!==b.ep[i]||a.eo[i]!==b.eo[i])return false;return true;}
const MV=[];for(let f=0;f<6;f++){let c=ic();for(let p=0;p<3;p++){c=mul(c,BS[f]);MV.push(c);}}
const SY=[];const SIN=[];{let c=ic();for(let a=0;a<2;a++){for(let b=0;b<4;b++){for(let d=0;d<2;d++){SY.push(c);SIN.push(inv(c));c=mul(c,SL2);}
c=mul(c,SU4);}
c=mul(c,SF2);}}
const SMU=new U8(256);const SIX=new U8(16);for(let a=0;a<16;a++){SIX[a]=SY.findIndex((x)=>eq(x,SIN[a]));for(let b=0;b<16;b++)SMU[a*16+b]=SY.findIndex((x)=>eq(x,mul(SY[a],SY[b])));}
const SMM=new U8(16*18);for(let s=0;s<16;s++){for(let m=0;m<18;m++){SMM[s*18+m]=MV.findIndex((x)=>eq(x,mul(mul(SIN[s],MV[m]),SY[s])));}}
const AS=[ic(),SU3,mul(SU3,SU3)];const ASI=[ic(),inv(SU3),inv(AS[2])];const RM=[];for(let k=0;k<3;k++){const rw=new Array(18);for(let m=0;m<18;m++)rw[m]=MV.findIndex((x)=>eq(x,mul(mul(AS[k],MV[m]),ASI[k])));RM.push(rw);}
const R1=I8.from(RM[2]);const R2=I8.from(RM[1]);const SQ1=new U8(16*18);const SQ2=new U8(16*18);for(let s=0;s<16;s++){for(let m=0;m<18;m++){SQ1[s*18+m]=SMM[s*18+R1[m]];SQ2[s*18+m]=SMM[s*18+R2[m]];}}
const NM=[];const NF=[];for(let lf=0;lf<=6;lf++){const ms=[],fs=[];for(let m=0;m<18;m++){const f=(m/3)|0;if(lf<6&&(f===lf||f===lf-3))continue;ms.push(m);fs.push(f);}
NM.push(U8.from(ms));NF.push(U8.from(fs));}
const a1C=I8.from(AS[1].cp),a1O=I8.from(AS[1].co),a1E=I8.from(AS[1].ep),a1N=I8.from(AS[1].eo);const b1C=I8.from(ASI[1].cp),b1O=I8.from(ASI[1].co),b1E=I8.from(ASI[1].ep),b1N=I8.from(ASI[1].eo);const a2C=I8.from(AS[2].cp),a2O=I8.from(AS[2].co),a2E=I8.from(AS[2].ep),a2N=I8.from(AS[2].eo);const b2C=I8.from(ASI[2].cp),b2O=I8.from(ASI[2].co),b2E=I8.from(ASI[2].ep),b2N=I8.from(ASI[2].eo);const BN=Array.from({length:13},()=>new Array(5).fill(0));for(let n=0;n<=12;n++){BN[n][0]=1;for(let k=1;k<=4&&k<=n;k++)BN[n][k]=BN[n-1][k-1]+BN[n-1][k];}
const FC=[1,1,2,6,24,120,720,5040];function gt(co){let r=0;for(let i=0;i<7;i++)r=r*3+co[i];return r;}
function st(t){const co=new Array(8);let s=0;for(let i=6;i>=0;i--){const v=t%3;co[i]=v;s+=v;t=(t/3)|0;}
co[7]=(3-(s%3))%3;return co;}
function gf(eo){let r=0;for(let i=0;i<11;i++)r=(r<<1)|eo[i];return r;}
function sf(f){const eo=new Array(12);let s=0;for(let i=10;i>=0;i--){const v=f&1;eo[i]=v;s^=v;f>>=1;}
eo[11]=s;return eo;}
function gs(ep){let s=0,k=1;for(let i=0;i<12;i++)if(ep[i]>=8)s+=BN[i][k++];return 494-s;}
function ss(idx){let s=494-idx;const ep=new Array(12).fill(0);let k=4;for(let i=11;i>=0;i--)if(k>0&&s>=BN[i][k]){s-=BN[i][k--];ep[i]=8;}
return ep;}
function rp(p,off,n){let r=0;for(let i=0;i<n;i++){let c=0;const v=p[off+i];for(let j=i+1;j<n;j++)if(p[off+j]<v)c++;r+=c*FC[n-1-i];}
return r;}
function up(r,n,bV){const el=[];for(let i=0;i<n;i++)el.push(bV+i);const out=new Array(n);for(let i=0;i<n;i++){const f=FC[n-1-i];const q=(r/f)|0;r%=f;out[i]=el.splice(q,1)[0];}
return out;}
const P2M=[0,1,2,4,7,9,10,11,13,16];const PF=P2M.map((m)=>(m/3)|0);const NP=[3,5,6,8,12,14,15,17];const MT=new U16(2187*18);for(let t=0;t<2187;t++){const co=st(t);for(let m=0;m<18;m++){const mv=MV[m];let r=0;for(let i=0;i<7;i++)r=r*3+((co[mv.cp[i]]+mv.co[i])%3);MT[t*18+m]=r;}}
const MF=new U16(2048*18);for(let f=0;f<2048;f++){const eo=sf(f);for(let m=0;m<18;m++){const mv=MV[m];let r=0;for(let i=0;i<11;i++)r=(r<<1)|(eo[mv.ep[i]]^mv.eo[i]);MF[f*18+m]=r;}}
const MS=new U16(495*18);for(let s=0;s<495;s++){const ep=ss(s);for(let m=0;m<18;m++){const mv=MV[m];let v=0,k=1;for(let i=0;i<12;i++)if(ep[mv.ep[i]]>=8)v+=BN[i][k++];MS[s*18+m]=494-v;}}
const C10=new U16(40320*10);const E10=new U16(40320*10);for(let idx=0;idx<40320;idx++){const p=up(idx,8,0);const tC=new Array(8),tE=new Array(8);for(let mi=0;mi<10;mi++){const mv=MV[P2M[mi]];for(let i=0;i<8;i++){tC[i]=p[mv.cp[i]];tE[i]=p[mv.ep[i]];}
C10[idx*10+mi]=rp(tC,0,8);E10[idx*10+mi]=rp(tE,0,8);}}
const P10=new U8(24*10);for(let idx=0;idx<24;idx++){const p=up(idx,4,8);const tmp=new Array(4);for(let mi=0;mi<10;mi++){const mv=MV[P2M[mi]];for(let i=0;i<4;i++)tmp[i]=p[mv.ep[8+i]-8];P10[idx*10+mi]=rp(tmp,0,4);}}
function bp2(m1,n1,m2,n2){const tt=n1*n2;const dist=new U8(tt).fill(255);const q=new I32(tt);dist[0]=0;let hd=0,tl=1;while(hd<tl){const cur=q[hd++];const d=dist[cur]+1;const a=(cur/n2)|0,b=cur-a*n2;const aO=a*10,bO=b*10;for(let m=0;m<10;m++){const nxt=m1[aO+m]*n2+m2[bO+m];if(dist[nxt]===255){dist[nxt]=d;q[tl++]=nxt;}}}
return dist;}
const PC=bp2(C10,40320,P10,24);const PE=bp2(E10,40320,P10,24);const TWC=new U16(2187*16);const TCS=Array.from({length:16},()=>new U16(2187));for(let t=0;t<2187;t++){const c=ic();c.co=st(t);for(let s=0;s<16;s++){const v=gt(mul(mul(SIN[s],c),SY[s]).co);TWC[t*16+s]=v;TCS[s][t]=v;}}
const FLC=new U16(2048*16);for(let f=0;f<2048;f++){const eo=sf(f);for(let s=0;s<16;s++){const spX=SY[s].ep;let r=0;for(let i=0;i<11;i++)r=(r<<1)|eo[spX[i]];FLC[f*16+s]=r;}}
const SLC=new U16(495*16);const SED=new U16(495*16);for(let sl=0;sl<495;sl++){const c=ic();c.ep=ss(sl);for(let s=0;s<16;s++){const cj=mul(mul(SIN[s],c),SY[s]);SLC[sl*16+s]=gs(cj.ep);SED[sl*16+s]=gf(cj.eo);}}
const FTS=new U32(2048*495).fill(0xffffffff);const STF=[];const SSF=[];for(let f=0;f<2048;f++){for(let sl=0;sl<495;sl++){const raw=f*495+sl;if(FTS[raw]!==0xffffffff)continue;const cls=STF.length;STF.push(raw);let mk=0;const f16=f*16,sl16=sl*16;for(let s=0;s<16;s++){const cr=(FLC[f16+s]^SED[sl16+s])*495+SLC[sl16+s];if(cr===raw)mk|=1<<s;if(FTS[cr]===0xffffffff)FTS[cr]=(cls<<4)|SIX[s];}
SSF.push(mk);}}
const NC=STF.length;const SMV=new U32(NC*18);for(let cls=0;cls<NC;cls++){const raw=STF[cls];const f=(raw/495)|0,sl=raw-f*495;const fO=f*18,lO=sl*18,oO=cls*18;for(let m=0;m<18;m++)SMV[oO+m]=FTS[MF[fO+m]*495+MS[lO+m]];}
const CD=new U8(NC).fill(255);{const cq=new I32(NC);CD[0]=0;let ch=0,ct=1;while(ch<ct){const c=cq[ch++],nd=CD[c]+1,off=c*18;for(let m=0;m<18;m++){const nc=SMV[off+m]>>>4;if(CD[nc]===255){CD[nc]=nd;cq[ct++]=nc;}}}}
const MTC=new Array(18*16);for(let m=0;m<18;m++){for(let s=0;s<16;s++){const tc=TCS[s];const ar=new U16(2187);for(let t=0;t<2187;t++)ar[t]=tc[MT[t*18+m]];MTC[m*16+s]=ar;}}
const PR=new U8((NC*2187+1)>>>1).fill(0xAA);const getP=(idx)=>(PR[idx>>>1]>>>((idx&1)<<2))&15;const setP=(idx,val)=>{const b=idx>>>1;if(idx&1)PR[b]=(PR[b]&0x0F)|(val<<4);else PR[b]=(PR[b]&0xF0)|val;};setP(0,0);{const q=new I32(1300000);q[0]=0;let hd=0,tl=1,dp=0,lE=1;while(dp<7&&hd<tl){const cur=q[hd++];const cls=(cur/2187)|0,tw=cur-cls*2187;const mO=cls*18,nd=dp+1;for(let m=0;m<18;m++){const v=SMV[mO+m];const ncl=v>>>4,ds=v&15;const ntw=MTC[m*16+ds][tw];const nxt=ncl*2187+ntw;if(getP(nxt)===10){setP(nxt,nd);if(nd<7)q[tl++]=nxt;const mk=SSF[ncl];if(mk>1){const base=ncl*2187,tOff=ntw*16;for(let s=1;s<16;s++)if(mk&(1<<s)){const sIdx=base+TWC[tOff+s];if(getP(sIdx)===10){setP(sIdx,nd);if(nd<7)q[tl++]=sIdx;}}}}}
if(hd===lE){dp++;lE=tl;}}}
{const nB=new I32(18),nMsk=new I32(18);const tMp=new Array(18);for(let dp=7;dp<=8;dp++){const nd=dp+1;for(let cls=0;cls<NC;cls++){const base=cls*2187,mO=cls*18;for(let m=0;m<18;m++){const v=SMV[mO+m];const ncl=v>>>4;nB[m]=ncl*2187;nMsk[m]=SSF[ncl];tMp[m]=MTC[m*16+(v&15)];}
for(let tw=0;tw<2187;tw++){const cI=base+tw;if(((PR[cI>>>1]>>>((cI&1)<<2))&15)!==dp)continue;for(let m=0;m<18;m++){const nb2=nB[m],ntw=tMp[m][tw],nxt=nb2+ntw;const nb=nxt>>>1,sh=(nxt&1)<<2;if(((PR[nb]>>>sh)&15)===10){PR[nb]=(PR[nb]&(0xF0>>>sh))|(nd<<sh);const mk=nMsk[m];if(mk>1){const tOff=ntw*16;for(let s=1;s<16;s++)if(mk&(1<<s)){const sIdx=nb2+TWC[tOff+s];const sb=sIdx>>>1,ssh=(sIdx&1)<<2;if(((PR[sb]>>>ssh)&15)===10)PR[sb]=(PR[sb]&(0xF0>>>ssh))|(nd<<ssh);}}}}}}}}
const MC=MV.map((m)=>I8.from(m.cp));const MO=MV.map((m)=>I8.from(m.co));const ME=MV.map((m)=>I8.from(m.ep));const MN=MV.map((m)=>I8.from(m.eo));const IDC=ic();function ff(s){const cp=new Array(8),co=new Array(8),ep=new Array(12),eo=new Array(12);for(let i=0;i<8;i++){let o=0;while(s[CF[i][o]]!=='U'&&s[CF[i][o]]!=='D')o++;const key=s[CF[i][o]]+s[CF[i][(o+1)%3]]+s[CF[i][(o+2)%3]];cp[i]=CC.indexOf(key);co[i]=o;}
for(let i=0;i<12;i++){const a=s[EF[i][0]],b=s[EF[i][1]];const j=EC.indexOf(a+b);if(j>=0){ep[i]=j;eo[i]=0;}else{ep[i]=EC.indexOf(b+a);eo[i]=1;}}
return{cp,co,ep,eo};}
const sC=Array.from({length:7},()=>new I8(8));const sO=Array.from({length:7},()=>new I8(8));const sE=Array.from({length:7},()=>new I8(12));const sN=Array.from({length:7},()=>new I8(12));const s3M=new I32(7);const p1M=new I32(20);const p2M=new I32(20);const cpA=new I8(8),cpB=new I8(8);const epA=new I8(12),epB=new I8(12);const ax1=new I32(3),ax2=new I32(3);let cJ;let cV;let cK=0,cD1=0,mnD1=0,mxD1=0,mnH=0,mxH=15,cD2=0;let nds=0,bg=0,p2N=0,ab=false;let gN=0;function ga(cp,co,ep,eo,isAx2,out){const scp=isAx2?a2C:a1C,sco=isAx2?a2O:a1O,spX=isAx2?a2E:a1E,seo=isAx2?a2N:a1N;const ico=isAx2?b2O:b1O,iep=isAx2?b2E:b1E,ieo=isAx2?b2N:b1N;let tw=0;for(let i=0;i<7;i++){const k1=scp[i],k2=cp[k1];let o=ico[k2]+co[k1]+sco[i];if(o>=3)o-=3;if(o>=3)o-=3;tw=tw*3+o;}
let fl=0,sS=0,sk=1;for(let i=0;i<12;i++){const k1=spX[i],k2=ep[k1];if(iep[k2]>=8)sS+=BN[i][sk++];if(i<11)fl=(fl<<1)|(ieo[k2]^eo[k1]^seo[i]);}
const v=FTS[fl*495+(494-sS)];const cls=v>>>4,sym=v&15;out[0]=cls;out[1]=sym;out[2]=TWC[tw*16+sym];}
function sp2(cp,ep,sp,rem,lF,dp){if(rem===0)return cp===0&&ep===0&&sp===0;if(++p2N>15000)return false;if(++nds>=bg&&cJ.bm.length>0){ab=true;return false;}
const cO=cp*10,eO=ep*10,sO2=sp*10;for(let mi=0;mi<10;mi++){const f=PF[mi];if(f===lF||f===lF-3)continue;const ncp=C10[cO+mi];const nsp=P10[sO2+mi];if(PC[ncp*24+nsp]>=rem)continue;const nep=E10[eO+mi];if(PE[nep*24+nsp]>=rem)continue;p2M[dp]=P2M[mi];if(sp2(ncp,nep,nsp,rem-1,f,dp+1))return true;if(ab)return false;}
return false;}
function rs(d1,d2){const rL=d1+d2+cK;const seq=[];const pM=(m)=>{const f=(m/3)|0,p=(m%3)+1;if(seq.length>0){const prev=seq[seq.length-1];if(((prev/3)|0)===f){const np=((prev%3)+1+p)&3;if(np===0)seq.pop();else seq[seq.length-1]=f*3+(np-1);return;}}
seq.push(m);};for(let i=0;i<d1;i++)pM(p1M[i]);for(let i=0;i<d2;i++)pM(p2M[i]);for(let i=0;i<cK;i++)pM(s3M[cK-1-i]);const tt=seq.length;if(tt>=cJ.bl||rL===0)return;if(cV.isInv){seq.reverse();for(let i=0;i<tt;i++){const m=seq[i];seq[i]=m-(m%3)+(2-(m%3));}}
const rot=RM[cV.axis];for(let i=0;i<tt;i++)seq[i]=rot[seq[i]];cJ.bl=tt;cJ.bm=seq;const lim=cJ.bl-1-cK-cD1;if(lim<cD2)cD2=lim;}
function cp2(lF){if(cD2<0)return true;const bCP=sC[cK],bEP=sE[cK];for(let i=0;i<8;i++)cpA[i]=bCP[i];for(let i=0;i<12;i++)epA[i]=bEP[i];for(let j=0;j<cD1;j++){const m=p1M[j];const mcp=MC[m],mep=ME[m];for(let i=0;i<8;i++)cpB[i]=cpA[mcp[i]];for(let i=0;i<12;i++)epB[i]=epA[mep[i]];for(let i=0;i<8;i++)cpA[i]=cpB[i];for(let i=0;i<12;i++)epA[i]=epB[i];}
let cp=0;for(let i=0;i<8;i++){let c=0;const v=cpA[i];for(let j=i+1;j<8;j++)if(cpA[j]<v)c++;cp+=c*FC[7-i];}
let sp=0;for(let i=0;i<4;i++){let c=0;const v=epA[8+i];for(let j=i+1;j<4;j++)if(epA[8+j]<v)c++;sp+=c*FC[3-i];}
const h1=PC[cp*24+sp];if(h1>cD2)return false;let ep=0;for(let i=0;i<8;i++){let c=0;const v=epA[i];for(let j=i+1;j<8;j++)if(epA[j]<v)c++;ep+=c*FC[7-i];}
const h2=PE[ep*24+sp];const h=h1>h2?h1:h2;if(h>cD2)return false;p2N=0;for(let d2=h;d2<=cD2;d2++){if(sp2(cp,ep,sp,d2,lF,0)){rs(cD1,d2);return cD2<0;}
if(ab)return true;}
return false;}
function sp1(c0,s0,t0,r1m,lF,dp){if(r1m===0){if(c0===0&&t0===0)return cp2(lF);return false;}
if(++nds>=bg&&cJ.bm.length>0){ab=true;return true;}
const c0o=c0*18,s0o=s0*18;if(r1m===1){for(let li=0;li<8;li++){const m=NP[li],fc=(m/3)|0;if(fc===lF||fc===lF-3)continue;const mp0=SMM[s0o+m],v0=SMV[c0o+mp0];if((v0>>>4)!==0)continue;if(MTC[mp0*16+(v0&15)][t0]!==0)continue;p1M[dp]=m;if(cp2(fc))return true;}
return false;}
const r1=r1m-1;const ms=NM[lF<0?6:lF];const fs=NF[lF<0?6:lF];for(let i=0;i<ms.length;i++){const m=ms[i];const mp0=SMM[s0o+m],v0=SMV[c0o+mp0],nc0=v0>>>4;if(r1<10&&CD[nc0]>r1)continue;const ds0=v0&15,nt0=MTC[mp0*16+ds0][t0];if(nc0===0&&nt0===0)continue;if(r1<10){const idx0=nc0*2187+nt0;if(((PR[idx0>>>1]>>>((idx0&1)<<2))&15)>r1)continue;}
p1M[dp]=m;if(sp1(nc0,SMU[s0*16+ds0],nt0,r1,fs[i],dp+1))return true;}
return false;}
function sp3(c0,s0,t0,c1,s1,t1,c2,s2,t2,r1m,lF,dp,){if(r1m===0){if(c0===0&&t0===0)return cp2(lF);return false;}
if(++nds>=bg&&cJ.bm.length>0){ab=true;return true;}
const c0o=c0*18,s0o=s0*18;const c1o=c1*18,s1o=s1*18;const c2o=c2*18,s2o=s2*18;const r1=r1m-1;let lA=r1+cD2;if(r1m===1){for(let li=0;li<8;li++){const m=NP[li],fc=(m/3)|0;if(fc===lF||fc===lF-3)continue;const mp0=SMM[s0o+m],v0=SMV[c0o+mp0];if((v0>>>4)!==0)continue;if(MTC[mp0*16+(v0&15)][t0]!==0)continue;if(lA<=9){const mp1=SQ1[s1o+m],v1=SMV[c1o+mp1],nc1=v1>>>4;if(CD[nc1]>lA)continue;const idx1=nc1*2187+MTC[mp1*16+(v1&15)][t1];if(((PR[idx1>>>1]>>>((idx1&1)<<2))&15)>lA)continue;const mp2=SQ2[s2o+m],v2=SMV[c2o+mp2],nc2=v2>>>4;if(CD[nc2]>lA)continue;const idx2=nc2*2187+MTC[mp2*16+(v2&15)][t2];if(((PR[idx2>>>1]>>>((idx2&1)<<2))&15)>lA)continue;}
p1M[dp]=m;if(cp2(fc))return true;lA=cD2;}
return false;}
const ms=NM[lF<0?6:lF];const fs=NF[lF<0?6:lF];const nM=ms.length;if(lA>9){for(let i=0;i<nM;i++){const m=ms[i];const mp0=SMM[s0o+m],v0=SMV[c0o+mp0],nc0=v0>>>4;if(r1<10&&CD[nc0]>r1)continue;const ds0=v0&15,nt0=MTC[mp0*16+ds0][t0];if(nc0===0&&nt0===0)continue;if(r1<10){const idx0=nc0*2187+nt0;if(((PR[idx0>>>1]>>>((idx0&1)<<2))&15)>r1)continue;}
const mp1=SQ1[s1o+m],v1=SMV[c1o+mp1],nc1=v1>>>4,ds1=v1&15;const nt1=MTC[mp1*16+ds1][t1];const mp2=SQ2[s2o+m],v2=SMV[c2o+mp2],nc2=v2>>>4,ds2=v2&15;const nt2=MTC[mp2*16+ds2][t2];if(lA<=9){if(CD[nc1]>lA||getP(nc1*2187+nt1)>lA)continue;if(CD[nc2]>lA||getP(nc2*2187+nt2)>lA)continue;}
p1M[dp]=m;if(sp3(nc0,SMU[s0*16+ds0],nt0,nc1,SMU[s1*16+ds1],nt1,nc2,SMU[s2*16+ds2],nt2,r1,fs[i],dp+1,))return true;lA=r1+cD2;}}else{for(let i=0;i<nM;i++){const m=ms[i];const mp0=SMM[s0o+m],v0=SMV[c0o+mp0],nc0=v0>>>4;if(CD[nc0]>r1)continue;const ds0=v0&15,nt0=MTC[mp0*16+ds0][t0];if(nc0===0&&nt0===0)continue;const idx0=nc0*2187+nt0;if(((PR[idx0>>>1]>>>((idx0&1)<<2))&15)>r1)continue;const mp1=SQ1[s1o+m],v1=SMV[c1o+mp1],nc1=v1>>>4;if(CD[nc1]>lA)continue;const ds1=v1&15,nt1=MTC[mp1*16+ds1][t1];const idx1=nc1*2187+nt1;if(((PR[idx1>>>1]>>>((idx1&1)<<2))&15)>lA)continue;const mp2=SQ2[s2o+m],v2=SMV[c2o+mp2],nc2=v2>>>4;if(CD[nc2]>lA)continue;const ds2=v2&15,nt2=MTC[mp2*16+ds2][t2];const idx2=nc2*2187+nt2;if(((PR[idx2>>>1]>>>((idx2&1)<<2))&15)>lA)continue;p1M[dp]=m;if(sp3(nc0,SMU[s0*16+ds0],nt0,nc1,SMU[s1*16+ds1],nt1,nc2,SMU[s2*16+ds2],nt2,r1,fs[i],dp+1,))return true;lA=r1+cD2;}}
return false;}
function rl(cls,sym,ctw,h){if(h<mnH||h>mxH)return false;const dLo=h>mnD1?h:mnD1;let dHi=Math.min(mxD1,cJ.bl-1-cK);if(dLo>dHi)return false;let aR=false;for(let d1=dLo;d1<=dHi&&d1+cK<cJ.bl;d1++){cD1=d1;const S=d1+cK;const d2C=cJ.bm.length===0?18:S<=5?13:S<=6?12:S<=8?11:10;cD2=Math.min(d2C,cJ.bl-1-S);if(cD2<0)break;if(cD2<=5){if(!aR){ga(sC[cK],sO[cK],sE[cK],sN[cK],false,ax1);ga(sC[cK],sO[cK],sE[cK],sN[cK],true,ax2);aR=true;}
const lA=d1+cD2;if(lA<=9&&(CD[ax1[0]]>lA||getP(ax1[0]*2187+ax1[2])>lA))continue;if(lA<=9&&(CD[ax2[0]]>lA||getP(ax2[0]*2187+ax2[2])>lA))continue;sp3(cls,sym,ctw,ax1[0],ax1[1],ax1[2],ax2[0],ax2[1],ax2[2],d1,-1,0);}else{sp1(cls,sym,ctw,d1,-1,0);}
if(ab)return true;}
return false;}
function e3(step,lF){if(cK===0){const co=sO[0],ep=sE[0],eo=sN[0];let f=0;for(let i=0;i<11;i++)f=(f<<1)|eo[i];let sS=0,sk=1;for(let i=0;i<12;i++)if(ep[i]>=8)sS+=BN[i][sk++];let tw=0;for(let i=0;i<7;i++)tw=tw*3+co[i];const v=FTS[f*495+(494-sS)];const cls=v>>>4,sym=v&15,ctw=TWC[tw*16+sym];return rl(cls,sym,ctw,getP(cls*2187+ctw));}
const pCP=sC[step],pCO=sO[step],pEP=sE[step],pEO=sN[step];if(step===cK-1){const hHi=Math.min(mxD1,cJ.bl-1-cK,mxH);if(hHi<mnH)return false;let bF=0;for(let i=0;i<11;i++)bF=(bF<<1)|pEO[i];const nCP=sC[cK],nCO=sO[cK],nEP=sE[cK],nEO=sN[cK];for(let li=0;li<8;li++){const m=NP[li];const fc=(m/3)|0;if(fc===lF||fc===lF-3)continue;const mco=MO[m],mep=ME[m],meo=MN[m];let f=bF;if(fc===2||fc===5){f=0;for(let i=0;i<11;i++)f=(f<<1)|(meo[pEP[i]]^pEO[i]);}
let sS=0,sk=1;for(let i=0;i<12;i++)if(mep[pEP[i]]>=8)sS+=BN[i][sk++];const v=FTS[f*495+(494-sS)];const cls=v>>>4;if(CD[cls]>hHi)continue;let tw=0;for(let i=0;i<7;i++){const o=mco[pCP[i]]+pCO[i];tw=tw*3+(o>=3?o-3:o);}
const sym=v&15,ctw=TWC[tw*16+sym];const h=getP(cls*2187+ctw);if(h>hHi||h<mnH)continue;const mcp=MC[m];for(let i=0;i<8;i++){const k=pCP[i];nCP[i]=mcp[k];const o=mco[k]+pCO[i];nCO[i]=o>=3?o-3:o;}
for(let i=0;i<12;i++){const k=pEP[i];nEP[i]=mep[k];nEO[i]=meo[k]^pEO[i];}
s3M[step]=m;if(rl(cls,sym,ctw,h))return true;}
return false;}
if(cK>=4&&step===cK-2){nds+=2;if(nds>=bg&&cJ.bm.length>0){ab=true;return true;}}
const nCP=sC[step+1],nCO=sO[step+1],nEP=sE[step+1],nEO=sN[step+1];const ms=NM[lF<0?6:lF];const fs=NF[lF<0?6:lF];for(let mi=0;mi<ms.length;mi++){const m=ms[mi];const mcp=MC[m],mco=MO[m],mep=ME[m],meo=MN[m];for(let i=0;i<8;i++){const k=pCP[i];nCP[i]=mcp[k];const o=mco[k]+pCO[i];nCO[i]=o>=3?o-3:o;}
for(let i=0;i<12;i++){const k=pEP[i];nEP[i]=mep[k];nEO[i]=meo[k]^pEO[i];}
s3M[step]=m;if(e3(step+1,fs[mi]))return true;}
return false;}
const GC=36000000;function rt(job,k,dLo,dHi,minH,maxH,pvb,cg,){if(job.solved||k+dLo>=job.bl)return;cJ=job;cK=k;mnD1=dLo;mxD1=dHi;mnH=minH;mxH=maxH;const nV=(k===dLo&&k===dHi)?3:6;for(let vi=0;vi<nV;vi++){if(k+dLo>=job.bl)break;if(cg&&gN>=GC)break;cV=job.views[nV===3?vi*2:vi];sC[0].set(cV.cp);sO[0].set(cV.co);sE[0].set(cV.ep);sN[0].set(cV.eo);nds=0;bg=cg?Math.min(pvb,GC-gN):pvb;ab=false;e3(0,-1);gN+=nds;}}
const I=process.env.MAKEFUN_INPUT_DIR??'/input';const O=process.env.MAKEFUN_OUTPUT_DIR??'/output';const ids=readdirSync(I).sort();const jb=ids.map((id)=>{const rc=ff(readFileSync(join(I,id,'cube.txt'),'utf8').trim());const solved=eq(rc,IDC);const views=[];if(!solved){for(let axis=0;axis<3;axis++){const base=mul(mul(ASI[axis],rc),AS[axis]);for(let iv=0;iv<2;iv++){const vc=iv?inv(base):base;views.push({cp:I8.from(vc.cp),co:I8.from(vc.co),ep:I8.from(vc.ep),eo:I8.from(vc.eo),axis,isInv:iv===1,});}}}
return{id,views,bl:solved?0:22,bm:[],solved};});for(let S=0;S<=11;S++){for(let k=0;k<=Math.min(4,S>>1);k++){const d1=S-k;for(const job of jb)rt(job,k,d1,d1,0,15,300000,false);}}
for(const job of jb){if(!job.solved&&job.bm.length===0){job.bl=30;for(let d1=0;d1<=12&&job.bm.length===0;d1++){rt(job,0,d1,d1,0,15,500000,false);}}}
for(const[k,d1]of[[0,12],[1,11],[2,10],[3,9],[4,8]]){for(const job of jb)rt(job,k,d1,d1,0,15,400000,false);}
const DT='0,5,5,7,0,7,160,17,99;1,0,13,13,0,10,550,19,99;1,1,12,12,0,10,420,19,99;1,2,11,11,0,10,360,19,99;1,3,10,10,0,10,300,19,99;1,4,9,9,0,9,280,19,99;1,5,8,8,8,8,180,19,99;1,5,9,9,9,9,220,19,99;1,4,10,10,10,10,400,19,99;1,1,13,13,10,10,550,19,99;1,2,12,12,10,10,500,19,99;1,3,11,11,10,10,450,19,99;1,0,14,14,0,10,1200,19,99;2,0,13,13,0,10,500,18,18;2,1,12,12,0,10,380,18,18;2,2,11,11,0,10,320,18,18;2,3,10,10,0,10,280,18,18;2,4,9,9,0,9,250,18,18;2,5,8,8,8,8,160,18,18;3,0,13,13,0,10,260,17,17;3,1,12,12,0,10,220,17,17;3,2,11,11,0,10,220,17,17;3,3,10,10,0,10,220,17,17;3,4,9,9,0,9,200,17,17;4,4,10,10,10,10,380,18,18;4,1,13,13,10,10,520,18,18;4,3,11,11,10,10,420,18,18;4,2,12,12,10,10,460,18,18;4,5,9,9,9,9,220,18,18;4,0,14,14,0,10,1500,18,18;5,0,14,14,0,10,500,17,17;5,1,13,13,10,10,350,17,17;5,4,10,10,10,10,300,17,17;5,2,12,12,10,10,320,17,17;5,3,11,11,10,10,320,17,17'.split(';').map(r=>{const a=r.split(',').map(Number);a[6]*=1000;return a;});const NT=new I32(jb.length);while(gN<GC){let pick=-1,pW=99;for(let i=0;i<jb.length;i++){const j=jb[i];if(j.solved)continue;while(NT[i]<DT.length&&(j.bl<DT[NT[i]][7]||j.bl>DT[NT[i]][8]))NT[i]++;if(NT[i]>=DT.length)continue;const w=DT[NT[i]][0];if(pick===-1||w<pW||(w===pW&&(j.bl>jb[pick].bl||(j.bl===jb[pick].bl&&NT[i]<NT[pick])))){pick=i;pW=w;}}
if(pick===-1)break;const tIdx=NT[pick]++;const[,k,dLo,dHi,minH,maxH,bB]=DT[tIdx];const j=jb[pick];const bud=bB;rt(j,k,dLo,dHi,minH,maxH,bud,true);}
const mN=(m)=>FA[(m/3)|0]+['','2',"'"][m%3];for(const job of jb){mkdirSync(join(O,job.id),{recursive:true});writeFileSync(join(O,job.id,'solution.txt'),job.bm.map(mN).join(' ')+'\n');}
