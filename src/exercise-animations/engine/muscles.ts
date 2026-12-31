// Matière du corps : peau et muscles sur une seule surface. Même rendu que le squat, étendu au haut du corps.
import { Color, Vector2, type MeshStandardMaterial } from 'three'
import type { Bones } from './pose'
import type { Muscle } from './types'

export const MUSCLES: readonly Muscle[] = ['quadriceps', 'fessiers', 'adducteurs', 'ischios', 'erecteurs', 'abdominaux', 'mollets', 'pectoraux', 'dorsaux', 'hautdos', 'deltoides', 'biceps', 'triceps', 'avantbras', 'obliques']
/** Chef musculaire (ordre du fichier du corps) -> groupe. */
const HEADS = [0, 0, 0, 2, 2, 3, 3, 6, 6, 6, 6, 1, 4, 5, 11, 12, 12, 10, 10, 10, 13, 13, 13, 13, 7, 8, 9, 9, 14]

export const U = {
  act: { value: new Float32Array(15) }, role: { value: new Float32Array(15) }, vol: { value: new Float32Array(33) }, kk: { value: new Vector2() }, belly: { value: 0 },
  fm: { value: 0 }, flow: { value: 0 }, cMain: { value: new Color() }, cStab: { value: new Color() }, cShort: { value: new Color('#28292d') },
}

/** Effort indicatif (0 à 1) : un ordre de grandeur pour la couleur, sans valeur de mesure. */
export function setEffort(main: readonly Muscle[], help: readonly Muscle[], effort: number, push: number): void {
  MUSCLES.forEach((m, i) => {
    const a = main.includes(m) ? 0.12 + 0.68 * effort + 0.24 * push : help.includes(m) ? 0.12 + 0.36 * effort + 0.14 * push : 0
    U.act.value[i] = Math.min(1, a)
    U.role.value[i] = main.includes(m) ? 1 : 0
  })
}

/** Gonflement : la contraction épaissit le muscle, l'étirement l'affine. */
export function setVolume(o: Bones): void {
  const knee = (o.thighL.q.angleTo(o.shinL.q) + o.thighR.q.angleTo(o.shinR.q)) / 2, hip = (o.pelvis.q.angleTo(o.thighL.q) + o.pelvis.q.angleTo(o.thighR.q)) / 2
  const elbow = (o.armL.q.angleTo(o.foreL.q) + o.armR.q.angleTo(o.foreR.q)) / 2
  const len: Partial<Record<Muscle, number>> = { quadriceps: 0.11 * knee, fessiers: 0.12 * hip, adducteurs: 0.06 * hip, ischios: 0.07 * hip - 0.05 * knee, biceps: -0.09 * elbow, triceps: 0.06 * elbow }
  const g = MUSCLES.map((m, i) => Math.max(-0.035, Math.min(0.13, 0.015 + 0.115 * U.act.value[i] ** 1.2 - 0.17 * (len[m] ?? 0))) * (i > 6 ? 0.75 : 1))
  HEADS.forEach((k, i) => { U.vol.value[i + 1] = g[k] })
}

const VERTEX_HEAD = `#include <common>
attribute vec4 sa,sb,sc,sd,se,c1,c2; uniform float vol[33]; uniform vec2 kk; uniform float belly; varying vec4 vA,vB,vC,vD,vE; varying vec3 vP;`
const VERTEX = `vP=position; vA=sa*.5; vB=sb*.5; vC=sc; vD=sd*.5; vE=se*.5;
vec4 f1=c1/27306., f2=c2/27306.; float swell=vol[int(sc.w*32.+.5)]*f1.w;
vec3 transformed=position+f1.xyz*kk.x+f2.xyz*kk.y+normal*swell;
if(belly>0.){ float bx=position.x/1.25, by=(position.y-2.75)/.95; transformed.z-=belly*1.25*exp(-bx*bx-by*by)*smoothstep(.1,.9,position.z); }`
const FRAGMENT_HEAD = `#include <common>
uniform float act[15],role[15],fm,flow; uniform vec3 cMain,cStab,cShort; varying vec4 vA,vB,vC,vD,vE; varying vec3 vP;
float d[15],best=-1.,main_=0.,tissu=0.,inside=0.,chair=0.,lv=0.,relief=0.,glowF=0.,emu=0.; vec3 mc=vec3(0.),gQ=vec3(0.);
float h1(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
// une nappe de fibres : x = position en travers de la fibre (-1..1), y = tirage au sort propre à la fibre
vec2 nappe(float q,float f,float own){ float s=q*f; return vec2(fract(s)*2.-1.,h1(floor(s)+own*61.)); }`
const COLOR = `#include <color_fragment>
d[0]=vA.x;d[1]=vA.y;d[2]=vA.z;d[3]=vA.w;d[4]=vB.x;d[5]=vB.y;d[6]=vB.z;d[7]=vD.x;d[8]=vD.y;d[9]=vD.z;d[10]=vD.w;d[11]=vE.x;d[12]=vE.y;d[13]=vE.z;d[14]=vE.w;
best=-1.; float ac=0.; for(int i=0;i<15;i++){ if(d[i]>best){best=d[i];ac=act[i];main_=role[i];} }
float mv=main_; vec3 peau=diffuseColor.rgb, peauF=vec3(.33,.335,.365);
// short : une bande de tissu peinte sur le corps ; il devient transparent en affichage Fibres
{ float ax=abs(vP.x), bas=vP.y+1.75-.16*ax, haut=2.05-vP.y, bord=min(bas,haut), f=fwidth(bord)+.004, ici=step(ax,2.6)*(1.-fm); tissu=smoothstep(-f,f,bord)*ici;
float lis=(1.-smoothstep(.045-f,.045+f,abs(bas-.17)))*ici*smoothstep(.55,1.15,ax); peau=mix(peau,mix(cShort,cMain*.75,lis),tissu); } float creux0=1.-.34*smoothstep(.05,.8,vC.z);
float q=vB.w*4., v=vC.x, w=max(fwidth(best),.004), fwC=fwidth(vC.w); vec2 dq=vec2(dFdx(q),dFdy(q));
if(best<-.35*w){ diffuseColor.rgb=mix(peau,peauF,fm)*mix(creux0,1.,tissu*.6); } else {
float own=floor(vC.w*32.+.5); chair=smoothstep(.04,.75,vC.y); inside=smoothstep(-.25*w,max(.06,1.3*w),best);
float ventre=smoothstep(0.,.26,best)*chair;
float creux=creux0*(1.-.36*exp(-pow(best/.034,2.))*(.25+.75*chair));
// fibres : la finesse s'adapte à la distance pour rester nette sans scintiller
float px=length(dq)+1e-5, lod=max(log2(px*5./.055),0.), l0=floor(lod), l1=lod-l0, f0=18.*exp2(-l0);
vec2 n0=nappe(q,f0,own), n1=nappe(q,f0*.5,own); float mixL=smoothstep(.35,1.,l1); float net=(1.-smoothstep(3.,4.6,lod))*smoothstep(-.005,.03,best)*(1.-step(.0008,fwC));
relief=mix(n0.x,n1.x,mixL)*net; float r=mix(n0.y,n1.y,mixL), rond=sqrt(max(1.-relief*relief,0.)); gQ=vec3(dq,0.)/px;
// Muscles : la couleur monte du ventre du muscle et se fond dans la peau aux bords et aux tendons
vec3 rest=mix(vec3(.37,.42,.43),vec3(.43,.43,.38),mv), full=mix(cStab,cMain,mv)*.72; lv=smoothstep(.05,.9,ac);
mc=mix(rest,full,pow(lv,.75)*mix(.74,1.,ventre)); mc*=.62+.38*rond+.10*(r-.5)*net; mc=mix(mc,mc*mc*1.05,.25*(1.-ventre));
float vu=smoothstep(0.,.1,ac), allume=clamp(lv*1.25,0.,1.); vec3 cM=mix(peau,mc,inside*chair*vu*mix(1.,allume,tissu));
// Fibres
vec3 tendon=vec3(.60,.63,.70)*(.72+.28*rond), froid=mix(vec3(.10,.105,.12),mix(cStab,cMain,mv)*.20,vu), chaud=mix(cStab,cMain,mv)*.72;
float onde=fract(v*1.6-flow*4.+r); onde=smoothstep(0.,.10,onde)*smoothstep(.42,.10,onde);
float e=clamp(lv*(.72+.5*r),0.,1.); vec3 fb=mix(froid,chaud,pow(e,.8))*(.42+.58*rond)*(.75+.4*r);
vec3 cF=mix(peauF,mix(tendon,fb,chair),inside*smoothstep(-.02,.10,best)*(.35+.65*smoothstep(0.,.35,vC.y+ventre)));
glowF=fm*inside*chair*(pow(e,2.)*.13+onde*(.06+.42*e*e))*(.3+.7*rond)*vu;
diffuseColor.rgb=mix(cM,cF,fm)*creux; emu=.36*pow(lv,1.7)*(.25+.75*pow(ventre,.8))*(.55+.45*rond)*creux; inside*=mix(vu,1.,fm);
}`

export function tissue(m: MeshStandardMaterial): MeshStandardMaterial {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', VERTEX_HEAD).replace('#include <begin_vertex>', VERTEX)
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', FRAGMENT_HEAD).replace('#include <color_fragment>', COLOR)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor=mix(mix(roughnessFactor,.92,tissu),mix(.50,.38,fm),inside*(1.-tissu*.6));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
// chaque fibre est un petit cylindre : on incline la normale en travers de la fibre
vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition); if(inside>.01){ vec3 R1=cross(sy,normal), R2=cross(normal,sx); float det=dot(sx,R1); vec3 g=sign(det)*(gQ.x*R1+gQ.y*R2); g/=max(length(g),1e-6); normal=normalize(normal+g*relief*inside*mix(.20*chair,.62,fm)); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
totalEmissiveRadiance+=mix(cStab,cMain,main_)*(inside*chair*emu*(1.-fm)+glowF);`)
  }
  return m
}
