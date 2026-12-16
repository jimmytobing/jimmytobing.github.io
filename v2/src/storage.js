const legacyKey='family-trip-2027-timeline-v2';
const previewKey='family-trip-2027-v2-preview';
function read(key){try{const x=JSON.parse(localStorage.getItem(key)||'{}');return x&&typeof x==='object'?x:{}}catch{return {}}}
export function loadProgress(){return {...read(legacyKey),...read(previewKey)}}
export function saveProgress(id,value){try{localStorage.setItem(previewKey,JSON.stringify({...read(previewKey),[id]:value}));return true}catch{return false}}
