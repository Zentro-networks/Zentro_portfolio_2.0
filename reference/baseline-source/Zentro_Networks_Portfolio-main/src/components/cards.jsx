import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react'
import { Icon } from './ui'
import { projects } from '../data/content'

export function ProjectCard({p,dark}){
  return <Link to={`/projects/${p.slug}`} className={`group flex h-full flex-col border transition duration-300 hover:border-teal ${dark?'hair-d':'hair-l'}`}>
    <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-ink">
      <img src={p.image} alt={`${p.name} project illustration`} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" style={p.imgPos?{objectPosition:p.imgPos}:undefined}/>
    </div>
    <div className="flex flex-1 flex-col p-6">
      <div className="flex items-center justify-between gap-2 text-xs"><span className="text-teal-light">{p.category}</span><span className={`shrink-0 ${dark?'text-mist/60':'text-muted'}`}>{p.status}</span></div>
      <h3 className="mt-3 text-xl font-semibold">{p.name}</h3>
      <p className={`mt-2 flex-1 text-sm leading-relaxed ${dark?'text-mist/70':'text-muted'}`}>{p.description}</p>
      <p className={`mt-4 text-xs ${dark?'text-mist/60':'text-muted'}`}>{p.tech.join(', ')}</p>
      <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-teal transition-all group-hover:gap-2">View Details <ArrowUpRight size={16}/></span>
    </div></Link>
}

function useVisibleProjects(){
  const get=()=>typeof window==='undefined'?3:window.innerWidth>=1024?3:window.innerWidth>=768?2:1
  const [cols,setCols]=useState(get)
  useEffect(()=>{
    const onResize=()=>setCols(get())
    window.addEventListener('resize',onResize)
    return ()=>window.removeEventListener('resize',onResize)
  },[])
  return cols
}

export function ProjectCarousel({dark,items=projects}){
  const cols=useVisibleProjects()
  const maxIndex=Math.max(0,items.length-cols)
  const [index,setIndex]=useState(0)
  const touchStart=useRef(null)

  useEffect(()=>{ setIndex(i=>Math.min(i,maxIndex)) },[maxIndex])

  const prev=()=>setIndex(i=>Math.max(0,i-1))
  const next=()=>setIndex(i=>Math.min(maxIndex,i+1))

  const onTouchStart=e=>{
    if(e.touches.length===1) touchStart.current={x:e.touches[0].clientX,y:e.touches[0].clientY}
  }
  const onTouchEnd=e=>{
    if(!touchStart.current||e.changedTouches.length!==1) return
    const dx=e.changedTouches[0].clientX-touchStart.current.x
    const dy=e.changedTouches[0].clientY-touchStart.current.y
    touchStart.current=null
    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)){
      if(dx<0) next(); else prev()
    }
  }
  const onKeyDown=e=>{
    if(e.key==='ArrowRight'){ e.preventDefault(); next() }
    else if(e.key==='ArrowLeft'){ e.preventDefault(); prev() }
  }

  const arrowCls=disabled=>`inline-flex h-10 w-10 items-center justify-center border transition duration-200 ${dark?'hair-d':'hair-l'} ${disabled?'cursor-not-allowed opacity-35':dark?'hover:border-teal-light hover:text-teal-light':'hover:border-teal hover:text-teal'}`

  return <div role="region" aria-roledescription="carousel" aria-label="Projects carousel" onKeyDown={onKeyDown} className="relative">
    <div className="mb-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className={`text-xs font-medium tracking-wide ${dark?'text-mist/60':'text-muted'}`}>{index+1}&ndash;{Math.min(items.length,index+cols)} of {items.length}</span>
        {maxIndex>0&&<div className="hidden items-center gap-1.5 sm:flex" aria-hidden="true">
          {Array.from({length:maxIndex+1},(_,i)=><button key={i} type="button" tabIndex={-1} onClick={()=>setIndex(i)} aria-label={`Slide ${i+1}`} className={`h-1 transition-all duration-300 ${i===index?'w-6 bg-teal':dark?'w-2.5 bg-white/20 hover:bg-white/40':'w-2.5 bg-text/20 hover:bg-text/40'}`}/>)}
        </div>}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={prev} disabled={index===0} aria-label="Previous project" className={arrowCls(index===0)}><ChevronLeft size={18}/></button>
        <button type="button" onClick={next} disabled={index>=maxIndex} aria-label="Next project" className={arrowCls(index>=maxIndex)}><ChevronRight size={18}/></button>
      </div>
    </div>
    <div className="overflow-hidden touch-pan-y" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="flex w-full gap-6 transition-transform duration-500 ease-out" style={{transform:`translateX(calc(-${index} * (100% + 24px) / ${cols}))`}}>
        {items.map(p=><div key={p.slug} className="shrink-0" style={{width:`calc((100% - ${(cols-1)*24}px) / ${cols})`}}><ProjectCard p={p} dark={dark}/></div>)}
      </div>
    </div>
  </div>
}

export function ScreenshotCarousel({shots,onZoom}){
  const [index,setIndex]=useState(0)
  const touchStart=useRef(null)
  const total=shots.length

  useEffect(()=>{ setIndex(i=>Math.min(i,Math.max(0,total-1))) },[total])

  if(!total) return null
  const prev=()=>setIndex(i=>Math.max(0,i-1))
  const next=()=>setIndex(i=>Math.min(total-1,i+1))

  const onTouchStart=e=>{
    if(e.touches.length===1) touchStart.current={x:e.touches[0].clientX,y:e.touches[0].clientY}
  }
  const onTouchEnd=e=>{
    if(!touchStart.current||e.changedTouches.length!==1) return
    const dx=e.changedTouches[0].clientX-touchStart.current.x
    const dy=e.changedTouches[0].clientY-touchStart.current.y
    touchStart.current=null
    if(Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)){
      if(dx<0) next(); else prev()
    }
  }
  const onKeyDown=e=>{
    if(e.key==='ArrowRight'){ e.preventDefault(); next() }
    else if(e.key==='ArrowLeft'){ e.preventDefault(); prev() }
  }

  const arrowCls=disabled=>`inline-flex h-9 w-9 items-center justify-center border hair-l bg-white transition duration-200 ${disabled?'cursor-not-allowed opacity-35':'hover:border-teal hover:text-teal'}`
  const activeShot=shots[index]||shots[0]

  return <div role="region" aria-roledescription="carousel" aria-label="Project screenshots carousel" onKeyDown={onKeyDown} tabIndex={0} className="outline-none">
    <div className="relative overflow-hidden border hair-l bg-ink touch-pan-y" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="flex w-full transition-transform duration-500 ease-out" style={{transform:`translateX(-${index*100}%)`}}>
        {shots.map((x,i)=><button key={x.src+i} type="button" onClick={()=>onZoom?.(i)} className="group relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-ink text-left" aria-label={`Enlarge screenshot: ${x.label}`}>
          <img src={x.src} alt={x.label} loading="lazy" className="h-full w-full object-cover object-top transition duration-300 group-hover:opacity-90"/>
          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 border border-white/25 bg-ink/85 px-2.5 py-1 text-xs text-mist"><ZoomIn size={14} aria-hidden="true"/> Enlarge</span>
        </button>)}
      </div>
    </div>

    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-text">{activeShot.label}</p>
        <p className="text-xs text-muted">Screenshot {index+1} of {total}</p>
      </div>
      {total>1&&<div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose screenshot">
          {shots.map((s,i)=><button key={s.src+i} type="button" role="tab" aria-selected={i===index} aria-label={`View screenshot ${i+1}: ${s.label}`} onClick={()=>setIndex(i)} className={`h-2 transition-all duration-300 ${i===index?'w-6 bg-teal':'w-2 bg-text/20 hover:bg-text/40'}`}/>)}
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={prev} disabled={index===0} aria-label="Previous screenshot" className={arrowCls(index===0)}><ChevronLeft size={17}/></button>
          <button type="button" onClick={next} disabled={index>=total-1} aria-label="Next screenshot" className={arrowCls(index>=total-1)}><ChevronRight size={17}/></button>
        </div>
      </div>}
    </div>
  </div>
}
export function ServiceCell({s,dark,i}){
  return <Link to="/services#all" className={`group flex flex-col border-t p-6 transition duration-300 hover:bg-teal/10 md:p-8 ${dark?'hair-d':'hair-l'}`}>
    <Icon name={s[0]} className="text-teal-light" size={28} strokeWidth={1.5}/>
    <h3 className="mt-6 text-lg font-semibold">{s[1]}</h3>
    <p className={`mt-2 flex-1 text-sm leading-relaxed ${dark?'text-mist/70':'text-muted'}`}>{s[2]}</p>
    <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-teal-light transition-all group-hover:gap-2">Learn More <ArrowUpRight size={16}/></span>
  </Link>
}
export function TeamCard({m}){
  return <div className="group">
    <div className="flex aspect-[4/5] items-center justify-center overflow-hidden border hair-l bg-ink">
      {m.photo ? <img src={m.photo} alt={m.name} loading="lazy" className="h-full w-full object-cover"/> : <img src="/mark.png" alt="" className="h-14 w-auto opacity-40"/>}
    </div>
    <div className="mt-4 border-l-2 border-teal pl-4"><h3 className="font-semibold">{m.name}</h3><p className="text-sm text-teal">{m.role}</p><p className="mt-2 text-sm leading-relaxed text-muted">{m.bio}</p></div>
  </div>
}
