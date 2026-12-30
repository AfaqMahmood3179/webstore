'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Palette, Ruler, Scissors, Shirt } from 'lucide-react';

type Garment = 'Leather Jacket' | 'Hoodie' | 'Sports Uniform';
const options: Record<Garment, { image: string; materials: string[]; details: string[] }> = {
  'Leather Jacket': { image: '/images/rack/moto-jacket.png', materials: ['Full-grain cowhide', 'Lambskin', 'Sheepskin', 'PU leather'], details: ['Moto collar', 'Shirt collar', 'Stand collar', 'Hooded'] },
  Hoodie: { image: '/images/rack/hoodie.png', materials: ['Cotton fleece', 'French terry', 'Cotton-poly blend', 'Organic cotton'], details: ['Pullover', 'Full zip', 'Half zip', 'Oversized'] },
  'Sports Uniform': { image: '/images/rack/sports-uniform.png', materials: ['Polyester interlock', 'Polyester mesh', 'Performance knit', 'Recycled polyester'], details: ['Crew neck', 'V-neck', 'Polo collar', 'Quarter zip'] },
};
const colors = [{name:'Jet Black',hex:'#171717'},{name:'Navy',hex:'#182a45'},{name:'Cognac',hex:'#9a5b35'},{name:'Forest',hex:'#254638'},{name:'Burgundy',hex:'#642d3b'},{name:'Stone',hex:'#b8aa98'},{name:'White',hex:'#f0eee9'},{name:'Custom Pantone',hex:'conic-gradient(#e66,#edc,#6a9,#69c,#a7c,#e66)'}];

export function ProductCustomizer() {
  const [garment,setGarment]=useState<Garment>('Leather Jacket');
  const [material,setMaterial]=useState(options['Leather Jacket'].materials[0]);
  const [color,setColor]=useState(colors[0]);
  const [style,setStyle]=useState(options['Leather Jacket'].details[0]);
  const [lining,setLining]=useState('Quilted lining');
  const [hardware,setHardware]=useState('Antique brass');
  const [branding,setBranding]=useState('');
  const [sizes,setSizes]=useState('S, M, L, XL, 2XL');
  const [quantity,setQuantity]=useState('100');
  const [notes,setNotes]=useState('');
  const current=options[garment];
  const summary=useMemo(()=>[
    ['Product',garment],['Material',material],['Color',color.name],['Style',style],['Lining / finish',lining],['Hardware',hardware],['Branding',branding||'Not specified'],['Size range',sizes],['Estimated quantity',quantity],['Notes',notes||'None']
  ] as const,[garment,material,color,style,lining,hardware,branding,sizes,quantity,notes]);
  const design=encodeURIComponent(JSON.stringify({product:garment,material,color:color.name,style,lining,hardware,branding,sizes,quantity,notes}));
  function changeGarment(value:Garment){setGarment(value);setMaterial(options[value].materials[0]);setStyle(options[value].details[0]);setLining(value==='Leather Jacket'?'Quilted lining':value==='Hoodie'?'Brushed fleece':'Moisture-wicking finish');setHardware(value==='Leather Jacket'?'Antique brass':'No hardware');}
  return <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
    <section className="glass-panel overflow-hidden p-5 sm:p-7">
      <div className="flex items-center justify-between"><span className="text-[10px] font-semibold uppercase tracking-[.25em] text-brand-tan">Design preview</span><span className="glass-pill px-3 py-1 text-[10px] text-slate-300">Concept board</span></div>
      <div className="relative mt-5 flex min-h-[340px] items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(circle_at_50%_40%,rgba(190,140,90,.2),rgba(10,12,17,.9)_70%)]">
        <div className="absolute inset-x-10 bottom-10 h-8 rounded-[50%] bg-black/40 blur-xl"/>
        <Image key={garment} src={current.image} alt={garment+' preview'} width={420} height={420} className="relative z-10 max-h-[310px] w-auto max-w-[82%] object-contain drop-shadow-[0_28px_28px_rgba(0,0,0,.55)]"/>
        <div className="absolute bottom-4 left-4 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-[10px] text-slate-300">Selected color <span className="ml-1 font-semibold text-white">{color.name}</span></div>
        <span className="absolute right-4 top-4 h-8 w-8 rounded-full border border-white/30 shadow-lg" style={{background:color.hex}}/>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">{summary.slice(0,6).map(([label,value])=><div key={label} className="rounded-xl border border-white/10 bg-white/[.035] p-3"><p className="text-[9px] uppercase tracking-wider text-slate-500">{label}</p><p className="mt-1 truncate text-xs font-semibold text-slate-200">{value}</p></div>)}</div>
      <p className="mt-4 text-[11px] leading-5 text-slate-400">This is a design brief preview, not a photorealistic garment render. Final colors, trims and construction are confirmed during sampling.</p>
    </section>
    <section className="glass-panel space-y-6 p-5 sm:p-7">
      <div><p className="text-[10px] font-semibold uppercase tracking-[.25em] text-brand-tan">Your product, your details</p><h2 className="mt-2 font-serif text-2xl font-bold text-white">Build your specification</h2><p className="mt-1 text-xs leading-5 text-slate-400">Choose the starting options. Add your own instructions and send the design brief to our team for sampling and quotation.</p></div>
      <div><label className="mb-2 block text-xs font-semibold text-slate-300">01 · Choose a product</label><div className="grid grid-cols-3 gap-2">{(['Leather Jacket','Hoodie','Sports Uniform'] as Garment[]).map(item=><button type="button" key={item} onClick={()=>changeGarment(item)} className={`rounded-xl border px-2 py-3 text-xs font-semibold transition ${garment===item?'border-brand-cognac bg-brand-cognac/20 text-brand-tan':'border-white/10 bg-white/[.03] text-slate-300 hover:border-white/30'}`}><Shirt className="mx-auto mb-2 h-4 w-4"/>{item}</button>)}</div></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="mb-2 block text-xs font-semibold text-slate-300">02 · Material</label><select value={material} onChange={e=>setMaterial(e.target.value)} className="glass-input">{current.materials.map(x=><option key={x}>{x}</option>)}</select></div>
        <div><label className="mb-2 block text-xs font-semibold text-slate-300">03 · Cut / style</label><select value={style} onChange={e=>setStyle(e.target.value)} className="glass-input">{current.details.map(x=><option key={x}>{x}</option>)}</select></div>
      </div>
      <div><label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-300"><Palette className="h-3.5 w-3.5 text-brand-tan"/>04 · Main color</label><div className="flex flex-wrap gap-3">{colors.map(c=><button type="button" key={c.name} onClick={()=>setColor(c)} title={c.name} aria-label={c.name} className={`flex flex-col items-center gap-1 rounded-lg p-1 ${color.name===c.name?'ring-1 ring-brand-tan':''}`}><span className="h-8 w-8 rounded-full border border-white/25" style={{background:c.hex}}/><span className="text-[9px] text-slate-400">{c.name}</span></button>)}</div></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="mb-2 block text-xs font-semibold text-slate-300">05 · Lining / finish</label><select value={lining} onChange={e=>setLining(e.target.value)} className="glass-input">{(garment==='Leather Jacket'?['Quilted lining','Satin lining','Cotton lining','Unlined']:garment==='Hoodie'?['Brushed fleece','French terry interior','Lightweight loopback']:['Moisture-wicking finish','Breathable mesh panels','Anti-odor finish']).map(x=><option key={x}>{x}</option>)}</select></div>
        <div><label className="mb-2 block text-xs font-semibold text-slate-300">06 · Hardware / trim</label><select value={hardware} onChange={e=>setHardware(e.target.value)} className="glass-input">{(garment==='Leather Jacket'?['Antique brass','Silver metal','Black nickel','Custom hardware']:['No hardware','Matching drawcord','Contrast piping','Custom trim']).map(x=><option key={x}>{x}</option>)}</select></div>
      </div>
      <div><label className="mb-2 block text-xs font-semibold text-slate-300">07 · Branding / artwork</label><input value={branding} onChange={e=>setBranding(e.target.value)} placeholder="e.g. embroidered chest logo, woven neck label, sleeve print" className="glass-input"/></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-300"><Ruler className="h-3.5 w-3.5 text-brand-tan"/>08 · Size range</label><input value={sizes} onChange={e=>setSizes(e.target.value)} className="glass-input" placeholder="S, M, L, XL"/></div>
        <div><label className="mb-2 block text-xs font-semibold text-slate-300">09 · Estimated quantity</label><input type="number" min="1" value={quantity} onChange={e=>setQuantity(e.target.value)} className="glass-input"/></div>
      </div>
      <div><label className="mb-2 block text-xs font-semibold text-slate-300">10 · Special instructions</label><textarea rows={3} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Pockets, stitching, panels, fit, measurements, packaging or other details..." className="glass-input"/></div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5"><span className="inline-flex items-center gap-2 text-[11px] text-[#C7BCB0]"><Scissors className="h-4 w-4 text-brand-tan"/>Custom made to your brief</span><Link href={`/rfq?design=${design}`} className="inline-flex items-center gap-2 rounded-sm bg-[#CC9E4A] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#0B0B0D] transition hover:bg-[#DFB66A]">Continue to RFQ <ArrowRight className="h-4 w-4"/></Link></div>
    </section>
  </div>;
}
