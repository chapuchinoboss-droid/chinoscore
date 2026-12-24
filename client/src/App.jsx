import React, { useEffect, useMemo, useState } from 'react';

const DEMO = [
 {fixture:{id:1,date:new Date().toISOString(),status:{short:'2H',elapsed:67}},league:{name:'Premier League',country:'England',logo:null},teams:{home:{name:'Arsenal',logo:null},away:{name:'Chelsea',logo:null}},goals:{home:2,away:1},events:[],statistics:[]},
 {fixture:{id:2,date:new Date().toISOString(),status:{short:'NS',elapsed:null}},league:{name:'Premier League',country:'England'},teams:{home:{name:'Liverpool'},away:{name:'Tottenham'}},goals:{home:null,away:null}},
 {fixture:{id:3,date:new Date().toISOString(),status:{short:'FT',elapsed:90}},league:{name:'Premier League',country:'England'},teams:{home:{name:'Manchester City'},away:{name:'Newcastle'}},goals:{home:3,away:0}},
 {fixture:{id:4,date:new Date().toISOString(),status:{short:'NS',elapsed:null}},league:{name:'La Liga',country:'Spain'},teams:{home:{name:'Real Madrid'},away:{name:'Sevilla'}},goals:{home:null,away:null}},
 {fixture:{id:5,date:new Date().toISOString(),status:{short:'FT',elapsed:90}},league:{name:'La Liga',country:'Spain'},teams:{home:{name:'Barcelona'},away:{name:'Villarreal'}},goals:{home:2,away:2}},
 {fixture:{id:6,date:new Date().toISOString(),status:{short:'NS',elapsed:null}},league:{name:'Ghana Premier League',country:'Ghana'},teams:{home:{name:'Hearts of Oak'},away:{name:'Asante Kotoko'}},goals:{home:null,away:null}}
];
const liveStatus = new Set(['1H','2H','HT','ET','P','LIVE']);
const statusText = s => s?.elapsed != null && liveStatus.has(s.short) ? `${s.elapsed}'` : ({NS:'Upcoming',FT:'FT',AET:'AET',PEN:'PEN',HT:'HT'}[s?.short] || s?.short || '—');
const badgeEmoji = name => ({Arsenal:'🔴',Chelsea:'🔵',Liverpool:'🔴',Tottenham:'⚪','Manchester City':'🔵',Newcastle:'⚫','Real Madrid':'⚪',Sevilla:'🔴',Barcelona:'🔵🔴',Villarreal:'🟡','Hearts of Oak':'🟡🔵','Asante Kotoko':'🟠'}[name] || '⚽');

export default function App(){
 const [fixtures,setFixtures]=useState(DEMO);
 const [isDemo,setIsDemo]=useState(true);
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState('');
 const [liveOnly,setLiveOnly]=useState(false);
 const [favorites,setFavorites]=useState(()=>JSON.parse(localStorage.getItem('chinoscore-favs')||'[]'));
 const [expanded,setExpanded]=useState(null);
 const [day,setDay]=useState('today');
 const [tab,setTab]=useState('Scores');
 const [standings,setStandings]=useState([]);
 const [standingsDemo,setStandingsDemo]=useState(true);
 const [standingsLeague,setStandingsLeague]=useState('39');
 const [season,setSeason]=useState('2026');
 const [standingsLoading,setStandingsLoading]=useState(false);
 const date=new Date(); if(day==='tomorrow')date.setDate(date.getDate()+1); if(day==='yesterday')date.setDate(date.getDate()-1);
 const dateStr=`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;

 useEffect(()=>{let active=true;setLoading(true);setError('');
 const liveNow=tab==='Live now';
 const endpoint=liveNow?'/api/fixtures?live=all':`/api/fixtures?date=${dateStr}`;
 const load=()=>fetch(endpoint).then(async r=>{if(!r.ok)throw new Error((await r.json()).error||'Unable to load scores');return r.json()})
 .then(data=>{if(!active)return;if(data.demo){setFixtures(DEMO);setIsDemo(true)}else{setFixtures(data.response||[]);setIsDemo(false)}})
 .catch(e=>{if(active){setFixtures([]);setIsDemo(false);setError(e.message)}})
 .finally(()=>active&&setLoading(false));
 load();const timer=setInterval(load,30000);
 return()=>{active=false;clearInterval(timer)}},[dateStr,tab]);

 const visible=useMemo(()=>fixtures.filter(f=>(!liveOnly||liveStatus.has(f.fixture?.status?.short))&&(tab!=='Live now'||liveStatus.has(f.fixture?.status?.short))&&(tab!=='Favorites'||favorites.includes(f.fixture?.id))),[fixtures,liveOnly,tab,favorites]);
 useEffect(()=>{if(tab!=='Standings')return;let active=true;setStandingsLoading(true);fetch(`/api/standings?league=${standingsLeague}&season=${season}`).then(r=>r.json()).then(data=>{if(!active)return;setStandingsDemo(Boolean(data.demo));setStandings(data.response||[])}).catch(()=>{if(active){setStandingsDemo(true);setStandings([])}}).finally(()=>active&&setStandingsLoading(false));return()=>{active=false}},[tab,standingsLeague,season]);
 const groups=useMemo(()=>{const m=new Map();visible.forEach(f=>{const key=f.league?.name||'Other matches';if(!m.has(key))m.set(key,[]);m.get(key).push(f)});return [...m.entries()]},[visible]);
 const liveCount=fixtures.filter(f=>liveStatus.has(f.fixture?.status?.short)).length;
 function toggleFavorite(id){const next=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];setFavorites(next);localStorage.setItem('chinoscore-favs',JSON.stringify(next))}
 return <div className="shell">
  <header><div className="brand"><div className="mark">CS</div><span>CHINO<strong>SCORE</strong></span></div><nav className="topnav">{['Scores','News','Competitions','Teams'].map(x=><button className={tab===x?'active':''} onClick={()=>setTab(x)} key={x}>{x}</button>)}</nav><div className="head-actions"><span className="live-indicator">● LIVE CENTRE</span><button className="profile">C</button></div></header>
  <main><div className="heading"><div><div className="eyebrow">THE FOOTBALL PULSE</div><h1>IT'S A <span>GAME DAY.</span></h1></div><p>Scores, stories and stats. All in one place.</p></div>
  <div className="layout"><aside className="side panel"><div className="section-label">DISCOVER</div>{[['▦','All matches'],['☆','Favorites'],['◉','Live now'],['▤','Standings'],['▧','News']].map(([i,n])=><button key={n} className={`side-link ${tab===n?'active':''}`} onClick={()=>setTab(n)}><span>{i}</span>{n}</button>)}<div className="section-label leagues-label">POPULAR LEAGUES</div>{['🏴 Premier League','🇪🇸 La Liga','🇮🇹 Serie A','🇩🇪 Bundesliga','🌍 Champions League','🇬🇭 Ghana Premier League'].map(l=><div className="league-link" key={l}>{l}<span>☆</span></div>)}</aside>
  <section className="center"><div className="datebar">{[['yesterday','YESTERDAY'],['today',`TODAY · ${new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short'}).toUpperCase()}`],['tomorrow','TOMORROW']].map(([k,v])=><button key={k} className={day===k?'selected':''} onClick={()=>setDay(k)}>{v}</button>)}<button className={`live-filter ${liveOnly?'on':''}`} onClick={()=>setLiveOnly(!liveOnly)}>● {liveOnly?'LIVE ON':'LIVE ONLY'}</button></div>
  <div className="feature"><div className="feature-head"><span>CHINOSCORE MATCH CENTRE</span><span className="lime">● {liveCount} LIVE</span></div><div className="feature-copy"><h2>FOLLOW<br/>THE ACTION.</h2><p>Every league. Every goal.<br/>One matchday destination.</p></div><div className="ball-art">⚽</div><div className="feature-foot"><span>⚡ Match updates</span><span>🌍 Global football</span><span>★ Your favorites</span></div></div>
  {loading&&<div className="status-note">Loading fixtures…</div>}{error&&<div className="status-note">Could not load match data. Check API key, quota, or server logs.</div>}
  {tab==='Standings'?<div className="panel standings-page"><div className="standings-controls"><h3>League standings</h3><select value={standingsLeague} onChange={e=>setStandingsLeague(e.target.value)}><option value="39">Premier League</option><option value="140">La Liga</option><option value="135">Serie A</option><option value="78">Bundesliga</option></select><select value={season} onChange={e=>setSeason(e.target.value)}><option value="2026">2026 season</option><option value="2025">2025 season</option><option value="2024">2024 season</option></select></div>{standingsLoading?<p className="status-note">Loading standings…</p>:standings.length?standings.map((leagueBlock,idx)=><div key={idx}>{(leagueBlock.league?.standings||[]).map((table,ti)=><div key={ti}><div className="standings-head">TEAM <span>P</span><span>W</span><span>D</span><span>L</span><span>PTS</span></div>{table.map(row=><div className="standings-row" key={row.team?.id}><span>{row.rank}. {row.team?.name}</span><span>{row.all?.played}</span><span>{row.all?.win}</span><span>{row.all?.draw}</span><span>{row.all?.lose}</span><b>{row.points}</b></div>)}</div>)}</div>):<div className="empty"><p>{standingsDemo?'Standings preview. Configure API-Football key and choose an available league season to load official table.':'No standings returned for this league and season.'}</p></div>}</div>:tab==='Favorites'&&!favorites.length?<div className="empty panel"><h3>Your saved matches</h3><p>Tap ☆ beside a match to add it here.</p></div>:tab!=='Scores'&&tab!=='All matches'&&tab!=='Live now'&&tab!=='Favorites'?<div className="empty panel"><h3>{tab}</h3><p>This section is planned for a later iteration.</p></div>:groups.map(([league,items])=><div className="league-card panel" key={league}><div className="league-head"><span>⚽</span>{league.toUpperCase()}<small>{items[0]?.league?.country||'International'}</small><b>{items.length} MATCH{items.length===1?'':'ES'}</b></div>{items.map(f=>{const id=f.fixture?.id;const st=f.fixture?.status;const isLive=liveStatus.has(st?.short);return <React.Fragment key={id}><div className={`match ${expanded===id?'expanded':''}`} onClick={()=>setExpanded(expanded===id?null:id)}><div className={`time ${isLive?'live':''}`}>{statusText(st)}</div><div className="clubs"><div><span className="crest">{badgeEmoji(f.teams?.home?.name)}</span>{f.teams?.home?.name}</div><div><span className="crest">{badgeEmoji(f.teams?.away?.name)}</span>{f.teams?.away?.name}</div></div><div className={`score ${isLive?'live':''}`}><div>{f.goals?.home??'—'}</div><div>{f.goals?.away??'—'}</div></div><button className={`favorite ${favorites.includes(id)?'on':''}`} onClick={e=>{e.stopPropagation();toggleFavorite(id)}}>{favorites.includes(id)?'★':'☆'}</button></div>{expanded===id&&<div className="match-details"><b>Match details</b> · {f.fixture?.venue?.name||'Venue details unavailable'} · {f.fixture?.status?.long||statusText(st)}<br/>Statistics and lineups will appear when provided by the data source.</div>}</React.Fragment>})}</div>)}
  {isDemo&&<div className="demo-warning">PREVIEW MODE · These are sample fixtures and scores, not live results. Configure API-Football key on Render to enable real data.</div>}{!loading&&!error&&!isDemo&&!visible.length&&<div className="empty panel"><h3>{tab==='Live now'?'No matches are live right now.':'No matches found for this date.'}</h3><p>Scores refresh automatically every 30 seconds.</p></div>}
  </section>
  <aside className="right panel"><div className="section-label">MATCHDAY NOTES</div><div className="right-feature"><div className="orange-dot">● {liveCount} LIVE</div><h3>Keep your<br/>eyes on the game.</h3><p>Choose a fixture to open its match centre.</p></div><div className="section-label table-label">QUICK LINKS</div>{['Premier League','La Liga','Champions League','Ghana Premier League'].map((l,i)=><div className="quick-link" key={l}><span>{['🏴','🇪🇸','🌍','🇬🇭'][i]} {l}</span><b>↗</b></div>)}<div className="right-foot">CHINOSCORE<br/><span>FOOTBALL WITHOUT THE NOISE.</span></div></aside>
  </div></main><footer>CHINOSCORE · FOOTBALL WITHOUT THE NOISE</footer><nav className="mobile-nav">{[['▦','Scores'],['☆','Favorites'],['◉','Live'],['▤','Leagues'],['☰','More']].map(([i,n])=><button key={n} className={tab===n?'active':''} onClick={()=>setTab(n)}><span>{i}</span>{n}</button>)}</nav>
 </div>
}