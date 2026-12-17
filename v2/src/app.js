import {loadProgress,saveProgress} from './storage.js';
import {html,Icon,Dock,routes} from './components.js';
import {Dashboard,Itinerary,Checklist,More} from './pages.js';
const {useState,useEffect}=React;
const path=n=>'./data/day-'+String(n).padStart(2,'0')+'.json';
async function json(url){const r=await fetch(url);if(!r.ok)throw Error('Data tidak tersedia: '+url);return r.json()}
function getRoute(){const id=location.hash.slice(2);return routes.some(r=>r[0]===id)?id:'home'}
function App(){const [days,setDays]=useState([]),[route,setRoute]=useState(getRoute),[selected,select]=useState(1),[progress,setProgress]=useState(loadProgress),[error,setError]=useState(''),[theme,setTheme]=useState(()=>{try{return localStorage.getItem('family-trip-v2-theme')==='dark'?'dark':'light'}catch{return 'light'}});
useEffect(()=>{const onHash=()=>{setRoute(getRoute());window.scrollTo(0,0)};window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[]);
useEffect(()=>{document.documentElement.dataset.theme=theme;try{localStorage.setItem('family-trip-v2-theme',theme)}catch{}},[theme]);
useEffect(()=>{let active=true;Promise.all(Array.from({length:8},(_,i)=>json(path(i+1)))).then(d=>{if(active)setDays(d)}).catch(e=>{if(active)setError(e.message)});return()=>{active=false}},[]);
function toggle(id,value){if(!saveProgress(id,value)){setError('Progres tidak tersimpan di perangkat');return}setProgress(p=>({...p,[id]:value}))}
function openDay(n){select(n);location.hash='/itinerary'}
return html`<header className="navbar bg-base-100 rounded-box shadow-sm mb-4 gap-2"><div className="flex-1 min-w-0 flex flex-col items-start"><small className="text-xs opacity-70">PREVIEW · 13–20 JULI 2027</small><h1 className="text-xl sm:text-2xl font-bold">Family Adventure 2.0</h1></div><button className="btn btn-ghost btn-sm theme-toggle" aria-label="Ganti tema" onClick=${()=>setTheme(t=>t==='dark'?'light':'dark')}><${Icon} name=${theme==='dark'?'Sun':'Moon'}/><span>${theme==='dark'?'Light':'Dark'}</span></button></header>${error&&html`<div className="alert alert-error mb-4" role="alert">${error}</div>`}${route==='more'?html`<${More} theme=${theme} changeTheme=${setTheme}/>`:days.length!==8?html`<p role="status">Memuat itinerary…</p>`:route==='home'?html`<${Dashboard} days=${days} progress=${progress} openDay=${openDay}/>`:route==='itinerary'?html`<${Itinerary} days=${days} selected=${selected} choose=${select} progress=${progress} toggle=${toggle}/>`:html`<${Checklist} days=${days} selected=${selected} choose=${select} progress=${progress} toggle=${toggle}/>`}<footer className="text-xs opacity-70 py-6">Preview ringkasan · progres tersimpan terpisah dari versi lama. <a className="link legacy-link" href="../index.html">Versi lengkap</a></footer><${Dock} route=${route}/>`}
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.error);
