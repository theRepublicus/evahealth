// Locality groups, not whole states or distance radii. Only use named sites.
const areas=[
 ['Sydney','NSW','Blacktown|Campbelltown|Camperdown|Concord|Darlinghurst|Hurstville|Kingswood|Kogarah|Liverpool|Macquarie|Macquarie Park|Macquarie University|Miranda|Mount Druitt|North Ryde|North Sydney|Randwick|Ryde|Saint Leonards|St Leonards|Wahroonga|Westmead|Penrith|Parramatta|Frenchs Forest|Camperdown NSW|Norwest|Chatswood|Bankstown|Eastwood|Haymarket|Newtown|Wollstonecraft|Crows Nest|Bella Vista|Surry Hills|Mount Kuring-Gai'],
 ['Melbourne','VIC','Abbotsford|Bentleigh East|Box Hill|Clayton|East Melbourne|Fitzroy|Frankston|Heidelberg|Malvern|Melbourne N.|Mount Waverly|Mount Waverley|Northcote|Parkville|Ringwood|Ringwood East|Saint Albans|St Albans|Prahran|Richmond|Moorabbin|North Melbourne|Footscray|South Melbourne|Epping|Fitzroy North|Carlton|Coburg|Werribee'],
 ['Brisbane','QLD','Auchenflower|Chermside|Herston|South Brisbane|Woolloongabba|Spring Hill|Greenslopes|Milton|Bowen Hills|Toowong|Redcliffe|South Brisbane QLD|Brisbane City|Annerley'],
 ['Perth','WA','Bentley|Leederville|Murdoch|Nedlands|Subiaco|Wembley|West Perth|East Perth|South Perth|Joondalup|Midland|Fremantle|Shenton Park|Mount Lawley'],
 ['Adelaide','SA','Bedford Park|Elizabeth Vale|Kurralta Park|Woodville|North Adelaide|Woodville South|Eastwood|Norwood|Daw Park|Glenelg'],
 ['Hobart','TAS','South Hobart|North Hobart|Lenah Valley|Battery Point|Sandy Bay'],
 ['Canberra','ACT','Garran|Bruce|Woden|Deakin|Phillip|Belconnen|Macquarie|Hughes|Canberra Hospital'],
 ['Darwin','NT','Tiwi|Casuarina|Rapid Creek|Palmerston'],
 ['Gold Coast','QLD','Southport|Tugun|Benowa|Robina|Bilinga|Varsity Lakes|Parkwood'],
 ['Newcastle','NSW','Waratah|Gateshead|New Lambton|New Lambton Heights|Broadmeadow|Lake Macquarie|Charlestown'],
 ['Central Coast','NSW','Gosford|North Gosford|Wyong|Erina|Kanwal'],
 ['Wollongong','NSW','Shellharbour|Figtree|Coniston'],
 ['Sunshine Coast','QLD','Birtinya|Maroochydore|Nambour|Buderim|Caloundra'],
 ['Geelong','VIC','South Geelong|Waurn Ponds|East Geelong'],
 ['Townsville','QLD','Douglas|Douglass|Hyde Park|Aitkenvale'],
 ['Cairns','QLD','Cairns North'],['Toowoomba','QLD','South Toowoomba'],
 ['Ballarat','VIC','Ballarat Central|Wendouree'],['Bendigo','VIC','North Bendigo'],
 ['Launceston','TAS','South Launceston'],['Mackay','QLD','West Mackay'],
 ['Rockhampton','QLD','The Range'],['Albury','NSW','East Albury'],
 ['Bundaberg','QLD','Bundaberg West'],['Hervey Bay','QLD','Urraween'],
 ['Coffs Harbour','NSW'],['Port Macquarie','NSW'],['Orange','NSW'],['Bowral','NSW'],
 ['Tweed Heads','NSW','Cudgen|Tweed Heads South'],['Shepparton','VIC'],['Traralgon','VIC'],
 ['Mandurah','WA','Greenfields'],['Wagga Wagga','NSW'],['Wodonga','VIC']
].map(([name,state,subs=''],i)=>({name,state,slug:name.toLowerCase().replaceAll(' ','-'),art:i%4,places:[name,...subs.split('|').filter(Boolean)].map(normalise)}))
function normalise(s){return s.trim().toLowerCase().replaceAll('.','').replace(/\s+/g,' ')}
function areaFor(l){
 if(l.review&&(!l.review.available||unnamedSite(l)))return
 let state=l.state,city=l.city
 if(city==='QLD'&&l.zip==='4101'&&/South Brisbane/i.test(l.name))city='South Brisbane'
 if(city==='Newcastle'&&/Calvary Mater Hospital Newcastle/i.test(l.name))state='NSW'
 return areas.find(a=>a.state===state&&a.places.includes(normalise(city)))
}
function displayFacility(l){
 const name=siteLabel(l).replace(/\s*(?:\(\s*site\s*#?\d+\s*\)|\/ID#\s*\d+)\s*$/i,'').trim()
 const aliases=[
 [/^genesiscare north shore$/i,"GenesisCare St Leonards"],[/^genesiscare st john of god hospital$/i,"GenesisCare St John of God Hospital Murdoch"],
 [/^the southern oncology clinical research unit|^socru$/i,"Southern Oncology Clinical Research Unit (SOCRU)"],
 [/^mater hospital,? sydney$/i,'Mater Hospital Sydney'],[/^genesiscare mater( hospital)?$/i,'GenesisCare Mater Hospital'],
 [/^bayside health \(alfred\)/i,'The Alfred'],[/^western health sunshine hospital/i,'Sunshine Hospital'],
 [/^monash (health.*clayton|university.*clayton|medical centre.*clayton)/i,'Monash Health'],
 [/^monash .*moorabbin/i,'Monash Medical Centre – Moorabbin'],


 [/kinghorn cancer/i,'The Kinghorn Cancer Centre'],[/chris o.?brien lifehouse/i,'Chris O’Brien Lifehouse'],
 [/^peter maccallum cancer cent/i,'Peter MacCallum Cancer Centre'],
 [/^calvary mater/i,'Calvary Mater Newcastle'],[/^barwon health/i,'Barwon Health'],
 [/^royal brisbane and women/i,'Royal Brisbane and Women’s Hospital'],
 [/^blacktown (cancer|hospital)/i,'Blacktown Hospital'],[/^concord repatriation/i,'Concord Repatriation General Hospital'],
 [/^flinders medical/i,'Flinders Medical Centre'],[/^cancer research (south australia|sa)/i,'Cancer Research SA'],
 [/^linear clinical research/i,'Linear Clinical Research'],[/^fiona stanley hospital/i,'Fiona Stanley Hospital'],
 [/^the royal melbourne|^royal melbourne hospital/i,'Royal Melbourne Hospital'],
 [/^the alfred|^alfred health/i,'The Alfred'],[/^maroondah/i,'Maroondah Hospital'],
 [/^st\.? john of god.*subiaco/i,'St John of God Subiaco Hospital'],
 [/^breast cancer research centre/i,'Breast Cancer Research Centre WA'],
 [/^genesiscare hollywood/i,'GenesisCare Hollywood'],[/^genesiscare st john of god hospital.*murdoch/i,'GenesisCare St John of God Hospital Murdoch'],
 [/^icon cancer centre -? ?kurralta park/i,'Icon Cancer Centre Kurralta Park'],
 [/^(?:the )?townsville (university )?hospital/i,'Townsville University Hospital'],
 [/^(?:peninsula health[- ]*)?frankston hospital/i,'Frankston Hospital'],
 [/^peninsula (and|&) south eastern/i,'Peninsula & South Eastern Haematology and Oncology Group'],
 [/^austin health/i,'Austin Health'],[/^monash (health|medical centre clayton)$/i,'Monash Health'],
 [/^lake macquarie (private )?hospital/i,'Lake Macquarie Private Hospital']
 ]
 if(l.state==='TAS'&&/^icon cancer centre$/i.test(name))return 'Icon Cancer Centre Hobart'
 if(['VIC','NSW'].includes(l.state)&&/^st\.? vincent.?s hospital/i.test(name)&&!/kinghorn/i.test(name))return 'St Vincent’s Hospital '+(l.state==='VIC'?'Melbourne':'Sydney')
 return aliases.find(([re])=>re.test(name))?.[1]||name
}
function cityData(rows,notes){
 const groups=Object.fromEntries(areas.map(a=>[a.slug,[]]))
 for(const s of rows){
  applySiteSources(s)
  const byArea=new Map(),v=notes[s.id],known=!!(v&&s.updated&&[v.date,v.previousDate].includes(s.updated))
  for(const l of s.sites){
   const area=areaFor(l)
   if(!area)continue
   const name=displayFacility(l),sites=byArea.get(area)||[]
   if(sites.some(x=>x.name===name))continue
   const city=l.city==='QLD'?'South Brisbane':l.city==='Mount Kuring-Gai'&&/kinghorn/i.test(name)?'Sydney':l.city
   sites.push({name,city,state:area.state,verified:verifiedSite(s,l),image:hospitalImage(l),key:encodeURIComponent(JSON.stringify([l.name,l.city,l.zip]))})
   byArea.set(area,sites)
  }
  for(const [a,sites] of byArea){
   sites.sort((a,b)=>b.verified-a.verified)
   groups[a.slug].push({id:s.id,sites,name:known?v.title:s.title,who:known?v.who:'See the registry record for current requirements.',known,research:!known||!v.treatment})
  }
 }
 for(const rows of Object.values(groups))rows.sort((a,b)=>b.sites[0].verified-a.sites[0].verified||Number(b.known)-Number(a.known)||a.name.localeCompare(b.name,'en'))
 return groups
}
function facilities(rows){
 const sites=new Map()
 for(const s of rows)for(const l of s.sites){
  const x=sites.get(l.name)||{...l,count:0}
  x.count++
  if(!x.image.includes('<img'))x.image=l.image
  sites.set(l.name,x)
 }
 return [...sites.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'en'))
}
const totalText=n=>n+(n===1?' study':' studies')
function hospitalSlug(name){
 return name.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
}
function siteButtons(rows){
 return facilities(rows).map(l=>{
  const name=safe(l.name)
  const link=typeof sitePages==="undefined"||sitePages.includes(l.name)?`<a href="../../hospitals/${hospitalSlug(l.name)}/">${name} ↗</a>`:name
  return `<div class="facility">${l.image}<span>${link}<button value="${name}" aria-pressed="false">Show ${totalText(l.count)} ↓</button></span></div>`
 }).join('')
}
function cityCard(s,i,facility){
 const sites=facility?s.sites.filter(l=>l.name===facility):s.sites
 const link='../../trial.html?id='+s.id+'#'+sites[0].key
 return guideCard({...s,sites},'city',i).replaceAll('../../trial.html?id='+s.id,()=>safe(link))
}
function cityLinks(groups,prefix,exclude){
 return areas.filter(a=>a.slug!==exclude).map(a=>`<a href="${prefix}${a.slug}/">${a.name} <small>${totalText(groups[a.slug].length)}</small></a>`).join('')
}
