// Run from repo root with node scripts/treatment-atlas.mjs
import fs from 'node:fs'
import assert from 'node:assert/strict'
const read=p=>JSON.parse(fs.readFileSync(p))
const {studies,asOf}=read('au.json'), reviews=read('review.json')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const slug=s=>s.toLowerCase().replace(/\+/g,' positive ').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const unique=a=>[...new Set(a)]
assert.equal(unique(studies.map(s=>s.id)).length,studies.length)
const rows=s=>s.trim().split('\n').map(x=>x.split('|'))
const tech=rows(`Antibody-drug conjugates|antibody.drug conjugate;adc;deruxtecan;dxd;sacituzumab;emtansine|An antibody carries a drug to cells with a particular target. Ask which target the study uses and whether previous ADC treatment matters.
CAR-T cell therapy|car.t cells?;chimeric antigen receptor|Researchers modify immune cells to recognise a target. Ask about cell collection, manufacturing time and follow-up near the treating hospital.
Checkpoint immunotherapy|checkpoint inhibitor;pembrolizumab;durvalumab;atezolizumab;nivolumab|These medicines release brakes on the immune response. Ask which immune-related side effects require urgent advice.
Bispecific antibodies|bispecific;bi-specific|These antibodies bind two sites. Ask what each binding site recognises and how the first doses are monitored.
Targeted small molecules|cdk4;pi3k;parp inhibitor;ribociclib;abemaciclib;capivasertib;tucatinib|Some medicines block signals inside cells. Ask whether the study requires a particular gene change.
Radiopharmaceutical research|177lu;225ac;68ga;radioligand;radiopharmaceutical|Radioactive compounds can be used for imaging or treatment. Check which purpose applies before considering a study.
Hormone therapy|endocrine therapy;hormone therapy;letrozole;fulvestrant;tamoxifen;camizestrant|These treatments reduce hormone production or interfere with hormone signals. Ask how menopausal status affects the study plan.
Cancer vaccines|vaccine;vaccination|Treatment vaccines aim to teach the immune system to recognise cancer. Ask which tumour sample is needed and whether preparation adds a wait.`)
const markers=rows(String.raw`HER2-positive|her2.positive;her2\+(?!\w)|Bring the HER2 test result and any follow-up amplification test.
HER2-low|her2.low|Ask for the exact staining score and the result of any confirmatory test.
HER2-ultralow|her2.ultralow;her2.ultra.low|Ask whether a pathology review is required to distinguish very faint staining from absent staining.
Triple-negative|triple.negative;tnbc|Check the oestrogen, progesterone and HER2 results together.
Hormone receptor positive|hr.positive;hr\+;hormone receptor.positive;er.positive|Take a dated list of previous hormone medicines and why each stopped.
HER2-negative|her2.negative|Check the exact HER2 score as a negative label alone may leave out detail.
BRCA1 and BRCA2|brca[12]?|Ask whether the protocol needs an inherited change or accepts a tumour-only result.
ESR1|esr1|Ask whether a recent blood sample can be used and how recent it must be.
PIK3CA|pik3ca|Compare the exact variant on the report with the study’s accepted list.
AKT1|akt1|Ask whether the study specifies a mutation or looks at a broader signalling pathway.
PTEN|pten|Check whether the team measures a gene change or loss of a protein.
PD-L1|pd.l1|Bring the scoring method and number together. Check which test the protocol uses.
HER3|her3|Check whether the target is measured before enrolment or studied afterwards.
TROP-2|trop.2;trop2|Ask whether expression is tested or the name simply describes the drug target.
Androgen receptor|androgen receptor|Ask what proportion of cells must show staining and which sample will be assessed.`)
const drugs=rows(`Trastuzumab deruxtecan|Enhertu|T-DXd|Which HER2 result and prior treatment are required?
Sacituzumab govitecan|Trodelvy|IMMU-132|Does previous treatment with another TROP-2 drug matter?
Datopotamab deruxtecan|Datroway|Dato-DXd|How will mouth and eye symptoms be monitored?
Pembrolizumab|Keytruda|MK-3475|Does the protocol require a PD-L1 score?
Ribociclib|Kisqali|LEE011|When are heart rhythm checks scheduled?
Abemaciclib|Verzenio|LY2835219|Who should I call if diarrhoea starts?
Palbociclib|Ibrance|PD-0332991|When will blood counts be checked during a cycle?
Olaparib|Lynparza|AZD2281|Which BRCA test is accepted?
Capivasertib|Truqap|AZD5363|Which pathway changes qualify and how is blood sugar monitored?
Elacestrant|Orserdu|RAD1901|How recent must an ESR1 result be?
Sacituzumab tirumotecan||MK-2870;Sac-TMT|How does the protocol handle previous sacituzumab govitecan exposure?
Patritumab deruxtecan||HER3-DXd|Does the trial require HER3 testing?
Gedatolisib||PF-05212384|Which medicines are given alongside the infusion?
Inavolisib||GDC-0077|What baseline glucose tests does the team require?
Fulvestrant||ICI 182780|Can injections be given locally between study visits?
Letrozole||CGS 20267|Does the protocol include ovarian suppression?
Tamoxifen||Nolvadex|How will the team check for interactions with my other medicines?
Tucatinib||ONT-380|What are the rules for people with brain metastases?
Camizestrant||AZD9833|Does switching depend on a new blood test or scan?
Saruparib||AZD5305|Which DNA repair changes does the study accept?
Durvalumab||MEDI4736|Does prior checkpoint therapy affect screening?
Palazestrant||OP-1250|Can I join after a previous oral oestrogen receptor treatment?
Lasofoxifene||CP-336156|What previous endocrine treatments must be documented?
Zanidatamab||ZW25|How long does observation take after the first infusion?
Tersolisib||LY4064809;STX-478|Is the exact PI3K variant on my report accepted?
Seviteronel||VT-464|How is androgen receptor status measured?
Alpelisib||BYL719|What is the plan for monitoring blood sugar at home?
Anastrozole||Arimidex|How will bone health be assessed?
Paclitaxel||Taxol|Which formulation and schedule are used in this arm?
Capecitabine||Xeloda|How should symptoms affecting hands or feet be reported?`).map(([n,b,c,q])=>[n,[n,b,c].filter(Boolean).join(';'),q,b])
const matches=(s,t)=>t[1].split(';').some(k=>new RegExp('(?:^|[^a-z0-9])(?:'+k+')(?![a-z0-9])','i').test(s.title+' '+s.summary))
const hits=t=>studies.filter(s=>matches(s,t))
const questions=rows(`How do I read a trial’s treatment arms?|Look for the group names and list the medicines in each. A medicine in the title may be the comparison treatment. Ask which groups are still enrolling.
Can I choose my trial treatment?|Look for random allocation. Ask how groups are assigned and whether you learn your group before starting.
What does placebo mean in a combination study?|Read what both groups receive first. Ask which part is replaced by a placebo and what care continues in either group.
What if my cancer changes during screening?|Tell the study team before your next appointment. Ask whether new scans change eligibility and agree on a backup plan with your oncologist.
Does a registry listing guarantee a place?|No. Ask about open places for your specific group at your chosen hospital and when screening could start.
What is a study cohort?|A cohort is a group within a study. A hospital may be enrolling one group while another is full. Quote the cohort name when contacting the team.
How do I find a local trial contact?|Open the study, choose your hospital and use its published research contact. Include the study identifier so staff can route your enquiry.
What should my referral include?|Ask the receiving centre for its checklist. Confirm the study number, previous treatments and where reports should be sent securely.
How can I estimate trial travel costs?|Count screening, treatment and follow-up trips separately. Include parking and a companion, then ask which expenses are reimbursed in writing.
Can a regional hospital do my blood tests?|Ask the lead site which tests must use its laboratory. Confirm timing and who sends results before arranging local appointments.
What happens after a trial ends?|Ask when study medicine stops, who takes over care and whether continued access is available under the protocol.
Can I leave a treatment study?|Discuss withdrawal with the team. Ask about safe treatment transitions, follow-up visits and what happens to data already collected.
What does first-line treatment mean in a trial?|It refers to the first treatment in a defined setting. Ask whether earlier treatment for local disease counts towards the study limit.
How do I count previous treatment lines?|Write down dates, combinations and reasons for changes. Ask how the protocol counts maintenance treatment or a switch due to side effects.
What is a washout period?|It is a required gap between treatments. Ask the team to calculate the dates with your oncologist. Never stop medicine to qualify on your own.
Do I need another biopsy?|Ask whether stored tissue is suitable. If a new sample is needed, clarify why, where it would be taken and whether it is mandatory.
Can a blood test replace a tumour sample?|It depends on the test and protocol. Ask which sample types are accepted and what happens if the blood test gives no result.
What if two pathology reports differ?|Bring both dated reports with the sample locations. Ask which result the protocol uses and whether central review is available.
How do I find my HER2 score?|Look for HER2 immunohistochemistry or IHC in the pathology report. Check for a separate ISH result or addendum before interpreting it.
Does a target in a drug name mean I need testing?|The target describes what researchers aim to act on. Check the entry criteria separately for a required test and threshold.
How do I compare two trial schedules?|Put both calendars side by side for the first eight weeks. Include infusion time, observation, scans and unplanned visits.
What does dose escalation mean?|Researchers examine different doses in successive groups. Ask which dose is open and how safety findings affect later groups.
How does a phase 1 trial differ from phase 3?|Early studies often focus on dose and safety. Later trials often compare outcomes between groups. Check the actual primary aim before deciding.
What is an umbrella trial?|One protocol can include several treatment groups selected by test results. Ask which groups your hospital offers.
What is a basket trial?|A study may group several cancer types around one shared feature. Confirm the breast cancer group is open locally.
What does progression-free survival measure?|It measures time until disease worsens or death under the study definition. Check the starting point and scan schedule when reading results.
What does overall survival mean?|It measures time from a defined starting point until death from any cause. Check how long participants were followed.
What is response rate?|It is the proportion meeting the study’s tumour response criteria. Look for how long responses lasted and how many people were assessed.
What does median survival tell me?|It describes the midpoint of a group’s estimated survival curve. It cannot predict an individual timeline. Ask how closely the group resembles your situation.
How can I compare side effects across studies?|Check severity grades, follow-up length and treatment duration. Different reporting rules can make percentages hard to compare.
How do I check TGA registration?|Find the active ingredient in the Australian register. Read the current product information and match the indication, combination and treatment history.
How do I check PBS funding?|Search by ingredient and open the item restriction. Ask your prescriber to check the setting, previous medicines and authority requirements.
Does TGA registration mean PBS funding?|No. Registration and subsidy are separate decisions. Look up the exact use in each source and ask the pharmacy for a cost estimate.
Who pays for scans during a trial?|Request an itemised schedule distinguishing research procedures from usual care. Ask about out-of-pocket costs before signing.
What should I ask before an ADC trial?|Identify the target and attached drug. Ask whether earlier ADC exposure matters and which new symptoms need immediate contact.
How do I check a CAR-T study location?|Confirm where cells are collected, where infusion happens and how long you need to stay nearby. These may involve different facilities.
Is a radioactive tracer study a treatment study?|Check the primary aim. A study may measure scan quality or distribution without testing a treatment benefit.
How do I check a cancer vaccine trial timeline?|Ask when tissue is collected, how long preparation takes and what care is planned while waiting.
What should I ask about a combination trial?|List each medicine and mark which is experimental in this setting. Ask what happens if one component must be paused.
Can I take a trial summary to my appointment?|Save the study ID, hospital and dated entry rules. Ask your oncologist to compare the study with your current care plan and identify any missing tests.`)
const pairs=[[0,1,'Which target was tested and what treatment has already been tried?'],[0,2,'Do the two protocols allow previous exposure to a similar payload?'],[1,2,'Which prior TROP-2 therapies are excluded?'],[1,10,'Check the full ingredient name. The shared first word can lead to a mix-up.'],[0,11,'Which HER family target is under investigation?'],[4,5,'Compare monitoring visits and the plan for managing side effects.'],[4,6,'Check which endocrine partner is used in each schedule.'],[5,6,'Ask how breaks and dose changes are handled.'],[7,19,'Compare the DNA repair tests each protocol accepts.'],[8,26,'Which molecular changes qualify in each study?'],[9,14,'Compare oral and clinic-based administration requirements.'],[15,27,'Check whether previous aromatase inhibitor use is permitted.'],[15,16,'Ask how menopausal status changes the treatment plan.'],[3,20,'Check whether the same immune marker test is used.'],[28,29,'Compare home dosing responsibilities with clinic visits.']]
const pages=[], link=(n,label=n)=>'<a href="../'+slug(n)+'/index.html">'+esc(label)+'</a>'
const add=(group,title,answer,body='')=>pages.push({group,title,answer,body})
const count=a=>a.length+' studies · '+a.reduce((n,s)=>n+s.sites.length,0)+' site records'
const list=a=>'<h2>Australian study mentions</h2><p>'+count(a)+'</p>'+(a.length?a.map(s=>'<details><summary>'+esc(reviews[s.id]?.title||s.title)+'</summary>'+esc(s.title)+'<p>'+esc(unique(s.sites.map(l=>l.state).filter(Boolean)).join(' · '))+'</p><a href="https://evahealth.com.au/trial.html?id='+s.id+'">Check '+s.id+' →</a></details>').join(''):'No matching title or summary in this snapshot. Other studies may exist.')
const reading=[
 [
  "https://www.bcna.org.au/resources/about-breast-cancer/types-and-subtypes-of-breast-cancer",
  "Breast Cancer Network Australia · Understand your breast cancer subtype"
 ],
 [
  "https://www.canceraustralia.gov.au/cancer-types/breast-cancer/types-breast-cancer",
  "Cancer Australia · Explore different types of breast cancer"
 ],
 [
  "https://www.cancer.gov/types/breast/diagnosis/breast-cancer-biomarker-tests",
  "US National Cancer Institute · Read about hormone receptors and HER2 tests"
 ],
 [
  "https://www.cancer.gov/types/breast/treatment",
  "US National Cancer Institute · Learn about surgery, medicines and radiation"
 ],
 [
  "https://www.cancer.org.au/cancer-information/screening-tests-and-treatments/treatment/clinical-trials",
  "Cancer Council Australia · Understand what joining a trial involves"
 ],
 [
  "https://www.breastcancertrials.org.au/research/what-is-a-clinical-trial/",
  "Breast Cancer Trials · Learn how trials test treatments"
 ],
 [
  "https://www.tga.gov.au/products/regulations-all-products/about-australian-register-therapeutic-goods-artg/searching-australian-register-therapeutic-goods-artg",
  "Therapeutic Goods Administration · Look up an Australian registration"
 ],
 [
  "https://www.pbs.gov.au/info/about-the-pbs",
  "Pharmaceutical Benefits Scheme · Understand Australian medicine subsidies"
 ],
 [
  "https://www.cancer.gov/publications/dictionaries/cancer-terms/def/antibody-drug-conjugate",
  "US National Cancer Institute · Antibody-drug conjugates"
 ],
 [
  "https://www.cancer.gov/about-cancer/treatment/research/car-t-cells",
  "US National Cancer Institute · CAR-T research"
 ],
 [
  "https://www.cancer.gov/about-cancer/treatment/types/immunotherapy",
  "US National Cancer Institute · Immunotherapy"
 ],
 [
  "https://www.cancer.gov/publications/dictionaries/cancer-terms/def/bispecific-antibody",
  "US National Cancer Institute · Bispecific antibodies"
 ],
 [
  "https://www.cancer.gov/about-cancer/treatment/types/targeted-therapies",
  "US National Cancer Institute · Targeted therapy"
 ],
 [
  "https://www.cancer.gov/news-events/cancer-currents-blog/2020/radiopharmaceuticals-cancer-radiation-therapy",
  "US National Cancer Institute · Radiopharmaceuticals"
 ],
 [
  "https://www.cancer.gov/publications/dictionaries/cancer-terms/def/cancer-treatment-vaccine",
  "US National Cancer Institute · Treatment vaccines"
 ],
 [
  "https://www.cancer.gov/about-cancer/treatment/types/biomarker-testing-cancer-treatment",
  "US National Cancer Institute · Biomarker testing"
 ],
 [
  "https://www.cancer.gov/research/participate/clinical-trials/how-trials-work",
  "US National Cancer Institute · How trials work"
 ],
 [
  "https://www.cancer.gov/publications/dictionaries/cancer-terms/def/progression-free-survival",
  "US National Cancer Institute · Progression-free survival"
 ],
 [
  "https://www.cancer.gov/about-cancer/diagnosis-staging/prognosis",
  "US National Cancer Institute · Understanding prognosis"
 ],
 [
  "https://www.cancer.gov/about-cancer/treatment/drugs/breast",
  "US National Cancer Institute · US breast cancer drug list (US approvals only)"
 ],
 [
  "https://www.cancer.gov/types/breast/treatment/hormone-therapy",
  "US National Cancer Institute · Hormone therapy"
 ]
]
const primary=[["KEYNOTE-522",[39282906]],["OlympiA",[36228963,42636977]],["FAST-Forward",[42134381]],["DESTINY-Breast04",[35665782,41062831]],["ASCENT",[33882206]],["MONALEESA-2",[35263519]],["TROPION-Breast01",[39265124,41448362]]]
const papersByDrug={0:3,1:4,2:6,3:0,4:5,7:1,15:5}
function refs(p){
 const q=questions.findIndex(t=>t[0]===p.title)
 const techId=tech.findIndex(t=>t[0]===p.title)
 const inds=techId>=0?[3,[8,9,10,11,12,13,20,14][techId]]:p.group==='Markers'?[0,2,15]:q>=0?
 q>=30&&q<=32?[6,7]:q>=25&&q<=29?[17,18]:q>=15&&q<=19?[0,2,15]:q>=34&&q<=37?[4,[8,9,13,14][q-34]]:[4,5,16]:
 ['Medicines','Comparisons'].includes(p.group)?[3,6,7,19]:[0,1,4,5]
 const papers=unique(drugs.flatMap(([name,,,brand],i)=> (p.title===name||p.title.split(' vs ').includes(brand||name))&&i in papersByDrug?[papersByDrug[i]]:[]))
 const refs=inds.map(i=>reading[i]).concat(papers.flatMap(i=>primary[i][1].map(n=>['https://pubmed.ncbi.nlm.nih.gov/'+n+'/',primary[i][0]+' · PubMed '+n])))
 assert(refs.every(([url,n])=>url.startsWith('https://')&&n))
 return '<h2>Sources and further reading</h2><p>General background for this topic. Australian access and individual study criteria require separate checks.</p><ul>'+refs.map(([url,name])=>'<li><a href="'+esc(url)+'">'+esc(name)+'</a></li>').join('')+'</ul><a href="https://evahealth.com.au/research/treatment-evidence/">Read the evidence summaries</a> · <a href="https://evahealth.com.au/sources/">Eva registry methods</a>'
}
const access=n=>'<section><h2>Check Australian access</h2>Look up '+esc(n)+' in the <a href="https://www.tga.gov.au/products/regulations-all-products/about-australian-register-therapeutic-goods-artg/searching-australian-register-therapeutic-goods-artg">TGA register</a> and <a href="https://www.pbs.gov.au/pbs/search?term='+encodeURIComponent(n)+'">PBS</a>. Match the cancer type, treatment setting and previous medicines. Registration and subsidy have not been verified here.</section>'
const table=(labels,data)=>'<div class="scroll"><table><thead><tr>'+labels.map(l=>'<th>'+l+'</th>').join('')+'</tr></thead><tbody>'+data.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
const terms=t=>'<p>Search terms and patterns · '+esc(t[1].split(';').join(', '))+'</p>'
for(const t of [...tech,...markers,...drugs]){
const a=hits(t),d=drugs.includes(t)
add(d?'Medicines':tech.includes(t)?'Technology':'Markers',t[0],(t[3]?t[3]+' · ':'')+t[2],terms(t)+(d?access(t[0]):'')+list(a))
}
for(const [i,j,q] of pairs){
const ts=[drugs[i],drugs[j]]
add('Comparisons',ts.map(t=>t[3]||t[0]).join(' vs '),q,table(['Medicine','Study mentions','Ask the team'],ts.map(t=>[link(t[0]),hits(t).length,t[2]]))+'<p>These records cannot establish which medicine works better or whether both are options for you.</p>'+list(studies.filter(s=>ts.some(t=>matches(s,t)))))
}
for(const [q,a] of questions)add('Questions',q,a,'<p><a href="https://evahealth.com.au/tools/appointment-questions/">Prepare appointment questions →</a> · <a href="https://evahealth.com.au/tools/pathology-report/">Explore your pathology report</a></p>')
const research=(n,a,t)=>add('Research',n,a,table(['Topic','Distinct studies','Site records'],t.map(([k,v])=>[k,v.length,v.reduce((n,s)=>n+s.sites.length,0)])))
research('Australian treatment pipeline','Studies grouped by technology mention. Groups overlap.',tech.map(t=>[link(t[0]),hits(t)]))
research('ADC research tracker','Named medicines appearing in the ADC search. Expand the medicine pages to check individual records.',[0,1,2,10,11].map(i=>[link(drugs[i][0]),hits(drugs[i])]))
research('Emerging technologies','Study titles and summaries mentioning cell therapy, vaccines, dual binding or radioactive compounds. Imaging can be included.',[1,3,5,7].map(i=>[link(tech[i][0]),hits(tech[i])]))
const states=unique(studies.flatMap(s=>s.sites.map(l=>l.state).filter(Boolean))).sort()
research('Research by state','Each study counts once per state. Sites are counted only in their recorded state.',states.map(k=>[esc(k),studies.map(s=>({...s,sites:s.sites.filter(l=>l.state===k)})).filter(s=>s.sites.length)]))
const centres=unique(studies.flatMap(s=>s.sites.map(l=>l.name).filter(Boolean)))
research('Hospital listing frequency','Exact registry names may split one hospital or group several locations. Counts describe listings only.',centres.map(k=>[esc(k),studies.map(s=>({...s,sites:s.sites.filter(l=>l.name===k)})).filter(s=>s.sites.length)]).sort((a,b)=>b[1].length-a[1].length))
research('Breast cancer marker report','These counts include markers mentioned in background descriptions. Check study rules for required results.',markers.map(t=>[link(t[0]),hits(t)]))
add('Research','Australian medicine access checklist','Check registration and subsidy separately. The links below open official sources. No access decision has been inferred.',drugs.map(t=>'<details><summary>'+t[0]+'</summary>'+access(t[0])+'</details>').join(''))
const matrix=stage=>table(['Research area',...markers.slice(0,5).map(t=>link(t[0]))],tech.map(t=>[link(t[0]),...markers.slice(0,5).map(m=>{const a=hits(t).filter(s=>matches(s,m)&&stage.test(s.title+' '+s.summary));return '<button data-ids="'+a.map(s=>s.id).join(',')+'" data-label="'+t[0]+' · '+m[0]+'">'+a.length+'</button>'})]))
const root='treatment-preview'
const directory=unique(pages.map(p=>p.group)).map(g=>'<h2>'+g+'</h2><div class="grid">'+pages.filter(p=>p.group===g).map(p=>link(p.title)).join('')+'</div>').join('')
const index='Treatment explorer'
const titles=Object.fromEntries(studies.map(s=>[s.id,reviews[s.id]?.title||s.title]))
add('Home',index,'Select a number to see studies mentioning both terms. Counts describe research activity only.','<label>Stage mentioned <select id="stage"><option>Any stage</option><option>Early</option><option>Advanced or metastatic</option></select></label>'+[/.*/,/\bearly\b/i,/advanced|metastatic/i].map((re,i)=>'<div class="stage" '+(i?'hidden':'')+'>'+matrix(re)+'</div>').join('')+'<section id="results" aria-live="polite">Choose a cell above</section><input placeholder="Find a medicine or question" aria-label="Search pages">'+directory+'<script>document.querySelector("#stage").onchange=e=>{document.querySelectorAll(".stage").forEach((d,i)=>d.hidden=i!==e.target.selectedIndex);document.querySelector("#results").textContent="Choose a cell above"};const names='+JSON.stringify(titles).replaceAll('<','\\u003c')+';document.querySelectorAll("button").forEach(b=>{b.setAttribute("aria-label",b.dataset.label+" "+b.textContent);b.onclick=()=>{const r=document.querySelector("#results");r.textContent=b.dataset.label+" — "+b.textContent+" records";for(const id of b.dataset.ids.split(",").filter(Boolean)){const a=document.createElement("a");a.href="https://evahealth.com.au/trial.html?id="+id;a.textContent=names[id];a.style.display="block";r.append(a)}}});document.querySelector("input").oninput=e=>document.querySelectorAll(".grid a").forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(e.target.value.toLowerCase()))</script>')
assert.equal(pages.length,116)
assert.equal(unique(pages.map(p=>slug(p.title))).length,116)
for(const p of pages){
const dir=root+'/'+slug(p.title)
fs.mkdirSync(dir,{recursive:true})
const html=`<!doctype html><html lang="en-AU"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(p.title)} | Eva breast cancer research</title><meta name="description" content="${esc(p.answer)}"><style>body{max-width:1050px;margin:auto;padding:5vw;background:#fffaf5;color:#371e33;font:18px/1.55 system-ui;overflow-wrap:anywhere}h1,h2{font:500 clamp(32px,5vw,60px)/1.1 Georgia}h2{font-size:28px}a{color:#94204d}section,details,.grid a,input{padding:16px;border:1px solid #ebdad8;background:white;border-radius:16px;margin:6px 0}summary,button{cursor:pointer;font-weight:bold}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:8px}.scroll{overflow:auto}table{background:white;border-spacing:0}td,th{padding:12px;border-bottom:1px solid #eee;min-width:110px;text-align:left}button{font:inherit;color:#075948;background:#dcf5eb;border:none;border-radius:18px;min-width:60px;height:46px}button:hover,button:focus{background:#ffc3ca}input{width:100%;box-sizing:border-box;font:inherit}small{display:block;margin:20px 0}</style><main>${link(index,'✿ eva / Research explorer')} · General information · Clinical review pending<h1>${esc(p.title)}</h1><p>${esc(p.answer)}</p><small>Registry snapshot ${asOf} · ${count(studies)}. We search titles and summaries in Eva’s Australian NCT dataset. Mentions may include prior or comparison treatments. Site records can repeat. Counts do not establish eligibility, effectiveness or open places.</small>${p.body}${refs(p)}</main></html>`
for(const [,s] of html.matchAll(/href="\.\.\/([^/]+)\//g))assert(pages.some(x=>slug(x.title)===s))
fs.writeFileSync(dir+'/index.html',html)
}
const audit=pages.slice(0,-1).map(p=>({title:p.title,category:p.group,clinicalReview:'pending',studyLinks:unique([...p.body.matchAll(/trial\.html\?id=(NCT\d+)/g)].map(m=>m[1]))}))
assert(audit.some(p=>p.studyLinks.length))
fs.writeFileSync(root+'/audit.json',JSON.stringify({asOf,audit},null,2))
for(const t of [...tech,...markers,...drugs])assert(matches({title:t[1].split(';').at(-1).replaceAll('\\\\','').replace('.',' '),summary:''},t)||markers.includes(t)||tech.includes(t))
console.log(asOf,count(studies),pages.length-1,'drafts',tech.map(t=>hits(t).length),drugs.filter(t=>!hits(t).length).map(t=>t[0]))
