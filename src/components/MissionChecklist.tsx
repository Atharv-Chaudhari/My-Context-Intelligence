import {useEffect,useState} from 'react';
export default function MissionChecklist({title,missions}:{title:string;missions:string[]}){
 const key=`mci-missions-${title}`;
 const [done,setDone]=useState<number[]>(()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}});
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(done))}catch{}},[done,key]);
 return <div className="atlas-mission-checklist"><div className="atlas-mission-progress"><span style={{width:`${missions.length?done.length/missions.length*100:0}%`}}/></div><div className="atlas-mission-grid">{missions.map((mission,i)=><label key={i}><input type="checkbox" checked={done.includes(i)} onChange={e=>setDone(old=>e.target.checked?[...old,i]:old.filter(x=>x!==i))}/><span><small>MISSION {String(i+1).padStart(2,'0')}</small><b>{mission}</b></span><em>{done.includes(i)?'DONE':'OPEN'}</em></label>)}</div><div className="atlas-mission-status">{done.length} / {missions.length} completed · Progress saved in this browser</div></div>
}
