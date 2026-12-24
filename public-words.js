(()=>{const patientTerms=[
 [/sacituzumab govitecan|sacituzumab tirumotecan/i,'Targeted cancer medicine','This medicine attaches to a protein called TROP2 on cells and delivers a cancer drug. It can affect healthy cells too.'],
 [/pembrolizumab/i,'Pembrolizumab','A medicine that helps the immune system recognise and attack cancer cells.'],
 [/hormone receptor-positive/i,'Hormone receptor-positive','The cancer cells have proteins that can use oestrogen or progesterone signals to grow. Hormone treatments may help block these signals.'],
 [/antibody[–-]drug conjugates?/i,'Antibody–drug conjugate','A medicine in two parts. One part finds a target on cells and carries a cancer drug to them.'],
 [/MRI/i,'MRI','A scan that uses magnets and radio waves to make detailed pictures inside the body.'],
 [/HER2-ultralow/i,'HER2-ultralow','A test found a very small amount of HER2 protein on the cancer cells. Your doctor can explain the result.'],
 [/oestrogen receptors?|progesterone receptors?|receptors?/i,'Receptor','A protein that picks up signals. Some breast cancer cells use signals from hormones to grow.'],
 [/PD-L1/i,'PD-L1','A protein that can help cancer cells avoid the immune system. The level on a tumour sample can affect which treatments a study offers.'],
 [/infusions?/i,'Infusion','A medicine given slowly, often through a small tube in a vein.'],
 [/cycles?/i,'Treatment cycle','A block of time in a treatment plan. It may include days on treatment and days off.'],
 [/placebo/i,'Placebo','A look-alike treatment without the active study medicine. Other treatments may still be given.'],
 [/HER2-positive/i,'HER2-positive','The cancer cells have high levels of HER2 protein or extra copies of the HER2 gene. Some medicines target HER2.'],
 [/HER2-negative/i,'HER2-negative','The lab test did not show high enough levels of HER2 for a positive result. Your team can explain the exact score.'],
 [/HER2-low/i,'HER2-low','A small amount of HER2 protein was found on the cancer cells. Your team can check whether your result fits the study.'],
 [/HER2/i,'HER2','A protein involved in cell growth. A lab test on the cancer helps determine which treatments may be suitable.'],
 [/ER-positive|ER-negative|hormone-sensitive|low-ER|hormone receptors?|ER|PR/i,'Hormone receptors','These proteins can let hormones help cancer cells grow. ER refers to oestrogen receptors and PR to progesterone receptors.'],
 [/triple-negative/i,'Triple-negative','The cancer tests negative for oestrogen receptors, progesterone receptors and HER2.'],
 [/PIK3CA/i,'PIK3CA','A gene that helps control cell growth. A tumour or blood test may show a change that a study drug targets.'],
 [/DCIS/,'DCIS','Abnormal cells inside a milk duct that have not spread into surrounding breast tissue.'],
 [/metastatic/i,'Metastatic','Cancer that has spread to distant parts of the body. This is also called stage 4.'],
 [/locally advanced/i,'Locally advanced','Cancer that has grown into nearby tissues or lymph nodes without spreading to distant organs.'],
 [/advanced/i,'Advanced cancer','This can mean cancer that has grown into nearby tissues or spread to distant parts of the body. Each study specifies which stages it includes.'],
 [/lymph nodes?/i,'Lymph nodes','Small parts of the immune system. Doctors often check nodes under the arm for breast cancer cells.'],
 [/CDK4\/6/i,'CDK4/6 inhibitors','Medicines that block proteins cancer cells use to divide, such as ribociclib and palbociclib.'],
 [/immunotherapy/i,'Immunotherapy','Treatment that helps the immune system recognise or attack cancer cells.'],
 [/radiation therapy|radiation|radiotherapy/i,'Radiation therapy','Treatment using high-energy radiation to damage cancer cells. Imaging scans can also use radiation for a different purpose.'],
 [/chemotherapy|chemo/i,'Chemotherapy','Medicines that kill or slow the growth of fast-growing cells, including cancer cells.'],
 [/docetaxel/i,'Docetaxel','A chemotherapy medicine usually given through a drip into a vein.'],
 [/biops(?:y|ies)/i,'Biopsy','A procedure to take a small sample of tissue or cells for testing.'],
 [/pathology report/i,'Pathology report','Lab results from tissue or cells removed during a biopsy or surgery. Your care team can give you a copy.'],
 [/pathology/i,'Pathology','Lab tests on cells or tissue to find out more about a disease.'],
 [/biomarkers?/i,'Biomarker','A feature of a tumour or your body that can help doctors choose tests or treatments.'],
 [/mastectomy/i,'Mastectomy','Surgery to remove the breast.'],
 [/lumpectomy|breast-conserving surgery/i,'Breast-conserving surgery','Surgery to remove the cancer and some surrounding tissue while keeping most of the breast.'],
 [/hormone therapy|endocrine therapy/i,'Hormone therapy','Treatment that blocks hormones or lowers their levels to slow some breast cancers.'],
 [/targeted therapy/i,'Targeted therapy','Treatment that targets specific features of cancer cells.'],
 [/randomised|randomized/i,'Randomised','A computer assigns participants to study groups by chance.'],
 [/recurrence/i,'Recurrence','Cancer that has come back after treatment.'],
 [/BRCA1|BRCA2|BRCA/i,'BRCA genes','Genes that help repair DNA. Certain changes in these genes can affect cancer risk and treatment choices.'],
 [/TP53/i,'TP53','A gene that helps stop damaged cells from growing. Some trials look for a particular change in this gene.'],
 [/ECOG/i,'ECOG score','A rating of how easily you manage daily activities. Your care team can tell you your score.'],
 [/RECIST/i,'RECIST','Rules doctors use to measure tumours on scans and track how they change.'],
 [/androgen receptors?/i,'Androgen receptors','Proteins in cells that respond to hormones such as testosterone. A lab can test for them.'],
 [/neoadjuvant/i,'Neoadjuvant','Treatment given before the main treatment, often before surgery.'],
 [/adjuvant/i,'Adjuvant','Extra treatment after the main treatment to reduce the chance of cancer coming back.'],
 [/oncologists?/i,'Oncologist','A doctor who specialises in treating cancer.'],
 [/invasive/i,'Invasive','Cancer that has grown beyond the tissue where it started. This alone does not mean it has spread to distant organs.'],
 [/PET scan/i,'PET scan','A scan that uses a small amount of a radioactive substance to show activity inside the body.'],
 [/tumou?rs?/i,'Tumour','A growth of cells that can be cancerous or non-cancerous.']
]
const termPattern=new RegExp('\\b(?:'+patientTerms.map(([re])=>'('+re.source+')').join('|')+')\\b','gi')
// Define terms in reading text, leaving links, controls and the original wording intact.
function enableWordHelp(root){
 if(!root)return
 const style=document.createElement('style')
 style.textContent=`button.evaTerm{all:unset!important;display:inline!important;color:inherit!important;font:inherit!important;letter-spacing:inherit!important;cursor:help!important;text-decoration:underline dotted #a82755!important;text-underline-offset:.18em!important}button.evaTerm:is(:focus-visible,:hover,[aria-expanded=true]){background:#ffebf2!important;color:#441a31!important;text-decoration-style:solid!important}button.evaTerm:focus-visible{outline:2px solid #992256!important}`
 ;(root.host?root:document.head).append(style)
 const tip=document.createElement('div')
 tip.setAttribute('role','tooltip')
 tip.id=root.host?'homeWordInfo':'pageWordInfo'
 tip.style.cssText='position:fixed;z-index:2147483647;width:min(310px,calc(100vw - 24px));box-sizing:border-box;max-height:45vh;overflow:auto;padding:14px 17px;border-radius:14px;color:white;background:#381f35;font:16px/1.45 system-ui,sans-serif;box-shadow:0 6px 24px #31152433'
 let active,pinned,timer
 function close(){
  clearTimeout(timer)
  if(!active)return
  active.setAttribute('aria-expanded','false')
  active.removeAttribute('aria-describedby')
  active=null;pinned=false;tip.remove()
  document.removeEventListener('pointerdown',outside,true)
  document.removeEventListener('keydown',escape)
  window.removeEventListener('scroll',move,true)
  window.removeEventListener('resize',move)
 }
 function escape(e){if(e.key==='Escape')close()}
 function outside(e){if(!e.composedPath().includes(active)&&!e.composedPath().includes(tip))close()}
 function move(){
  if(!active)return
  const r=active.getBoundingClientRect(),w=tip.offsetWidth,h=tip.offsetHeight
  if(!r.width||r.top>innerHeight||r.bottom<0)return close()
  tip.style.left=Math.max(12,Math.min(innerWidth-w-12,r.left+(r.width-w)/2))+'px'
  tip.style.top=Math.max(8,r.bottom+h+16<=innerHeight?r.bottom+8:r.top-h-8)+'px'
 }
 function show(b){
  clearTimeout(timer)
  if(b===active)return
  close()
  active=b
  const [,label,copy]=patientTerms[b.dataset.word]
  const title=document.createElement('strong')
  title.textContent=label
  tip.replaceChildren(title,document.createElement('br'),copy)
  document.body.append(tip)
  b.setAttribute('aria-describedby',tip.id)
  b.setAttribute('aria-expanded','true')
  move()
  document.addEventListener('pointerdown',outside,true)
  document.addEventListener('keydown',escape)
  window.addEventListener('scroll',move,true)
  window.addEventListener('resize',move)
 }
 function leave(){if(!pinned)timer=setTimeout(close,210)}
 tip.onpointerenter=()=>clearTimeout(timer)
 tip.onpointerleave=leave
 function mark(node){
  if(!node.parentElement||node.parentElement.closest('#notes h2,#notes section>b,.credits,a,button,label,svg,summary,select,textarea,noscript,script,style,.site,small.fact,[contenteditable]'))return
  const text=node.data
  let end=0,fragment
  for(const m of text.matchAll(termPattern)){
   fragment??=document.createDocumentFragment()
   const b=document.createElement('button')
   b.type='button';b.className='evaTerm';b.textContent=m[0]
   b.dataset.word=m.slice(1).findIndex(Boolean)
   b.setAttribute('aria-expanded','false')
   b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!pinned)show(b)}
   b.onpointerleave=leave
   b.onfocus=()=>show(b)
   b.onblur=()=>{if(active===b)close()}
   b.onclick=e=>{
    e.preventDefault();e.stopPropagation()
    if(active===b&&pinned)return close()
    show(b);pinned=true
   }
   fragment.append(text.slice(end,m.index),b)
   end=m.index+m[0].length
  }
  if(fragment){fragment.append(text.slice(end));node.replaceWith(fragment)}
 }
 function scan(n){
  if(n.nodeType===3)return mark(n)
  const walk=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),nodes=[]
  while(walk.nextNode())nodes.push(walk.currentNode)
  nodes.forEach(mark)
 }
 scan(root)
 const observer=new MutationObserver(records=>{
  observer.disconnect()
  if(active&&!active.isConnected)close()
  for(const r of records)for(const n of r.addedNodes)if(root.contains(n))scan(n)
  observer.observe(root,{childList:true,subtree:true})
 })
 observer.observe(root,{childList:true,subtree:true})
}

enableWordHelp(document.querySelector("main"))})()