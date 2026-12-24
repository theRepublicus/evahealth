// Stable answer order for saved profiles. Append new questions at the end.
const screeningQuestions={
 "bcs": [
  "Breast surgery type",
  "Did you have breast-conserving surgery (a lumpectomy) for this cancer?"
 ],
 "nodes": [
  "Underarm lymph nodes",
  "Before treatment, did your team say the lymph nodes under your arm were clear of cancer at diagnosis?"
 ],
 "brca": [
  "BRCA result",
  "Have you tested positive for a harmful BRCA1 or BRCA2 change?"
 ],
 "size": [
  "Tumour size",
  "On your lab report, was the largest tumour measurement 3 cm or less?"
 ],
 "advancedRx": [
  "Treatment for advanced cancer",
  "Have you taken cancer medicines for inoperable locally advanced or metastatic breast cancer? Leave out treatment for early disease."
 ],
 "fulv": [
  "Fulvestrant",
  "Have you ever had fulvestrant (Faslodex)?"
 ],
 "ovaries": [
  "Ovarian surgery or ablation",
  "Have both ovaries been removed or permanently stopped by ovarian ablation?"
 ],
 "plannedICI": [
  "Planned treatment",
  "Is your team planning chemotherapy with immunotherapy such as pembrolizumab before surgery?"
 ],
 "inflammatory": [
  "Inflammatory breast cancer",
  "Did your doctor diagnose this cancer as inflammatory breast cancer?"
 ],
 "response": [
  "Response at surgery",
  "After drug treatment before surgery, did surgery find invasive cancer left in your breast or nearby lymph nodes?"
 ],
 "cdk": [
  "CDK4/6 treatment",
  "Have you taken a CDK4/6 inhibitor such as ribociclib, palbociclib or abemaciclib for breast cancer?"
 ],
 "cdk2": [
  "CDK2 treatment",
  "Have you had a drug specifically targeting CDK2? Standard CDK4/6 medicines such as ribociclib do not count."
 ],
 "type1": [
  "Type 1 diabetes",
  "Have you been diagnosed with type 1 diabetes?"
 ],
 "sentinel": [
  "Sentinel node result",
  "After chemotherapy, did your team find cancer cells in a sentinel lymph node under your arm?"
 ],
 "sameSide": [
  "Earlier breast surgery",
  "Before this diagnosis, did you have surgery for cancer in the same breast in the past 10 years?"
 ],
 "brain": [
  "Cancer in the nervous system",
  "Has this cancer spread to the brain, spinal cord or the membranes around them, even if already treated?"
 ],
 "antiHer": [
  "Earlier HER2 treatment",
  "Have you had HER2-targeted treatment for advanced breast cancer?"
 ],
 "liver": [
  "Chronic liver disease",
  "Has your doctor diagnosed chronic liver disease?"
 ],
 "measure": [
  "Measurable cancer",
  "Did your team say they can measure at least one tumour on scans using the study’s rules (RECIST)?"
 ],
 "immuno": [
  "PD-L1 and treatment",
  "Did your doctor say your PD-L1 result makes standard PD-1 or PD-L1 immunotherapy with chemotherapy unsuitable?"
 ],
 "activeBrain": [
  "Active brain metastases",
  "Has your team confirmed that you currently have active brain metastases? Stable, treated disease is different."
 ],
 "enhertu": [
  "Previous Enhertu",
  "Did your cancer grow on trastuzumab deruxtecan (Enhertu), or did you have to stop it because of side effects?"
 ],
 "preg": [
  "Pregnancy or breastfeeding",
  "Are you currently pregnant or breastfeeding? Choose No if this does not apply to you."
 ],
 "meta": [
  "Metaplastic subtype",
  "Has your doctor called this metaplastic breast cancer? This is a tumour type, different from metastatic cancer."
 ],
 "alter": [
  "Tumour test",
  "Did a tissue test detect a change in PIK3CA, AKT1 or PTEN?"
 ],
 "advancedChemo": [
  "Chemotherapy for advanced cancer",
  "Have you had chemotherapy for breast cancer that could not be removed or had spread to distant organs?"
 ],
 "bcl": [
  "BCL-2 treatment",
  "Have you ever taken a BCL-2 inhibitor such as venetoclax?"
 ],
 "keynote": [
  "Treatment before surgery",
  "Did your team use the KEYNOTE-522 treatment plan with pembrolizumab and chemotherapy before surgery?"
 ],
 "untreated": [
  "Treatment for this cancer",
  "Have you already started cancer treatment for this diagnosis, including radiation?"
 ],
 "lepto": [
  "Spread to the lining of the brain",
  "Has a doctor ever found cancer in the lining around your brain or spinal cord (leptomeningeal disease)?"
 ],
 "ild": [
  "Lung inflammation",
  "Have you had non-infectious lung inflammation (ILD or pneumonitis) that required steroids?"
 ],
 "gene": [
  "Inherited gene change",
  "Did genetic testing confirm an inherited harmful change in BRCA1, BRCA2 or PALB2?"
 ],
 "mds": [
  "Earlier blood cancer",
  "Have you ever been diagnosed with myelodysplastic syndrome (MDS) or acute myeloid leukaemia (AML)?"
 ],
 "progressAI": [
  "Previous hormone combination",
  "Did your cancer grow while you were taking an aromatase inhibitor together with palbociclib or ribociclib?"
 ],
 "lungGrade": [
  "Severe lung inflammation",
  "Has your team diagnosed grade 3 or 4 interstitial lung disease during previous treatment?"
 ],
 "trop": [
  "TROP-2 treatment",
  "Have you previously received a TROP-2 antibody-drug conjugate such as sacituzumab govitecan (Trodelvy)?"
 ],
 "mri": [
  "Breast MRI",
  "Has your doctor said you cannot safely have a breast MRI?"
 ],
 "metsChemo": [
  "Chemotherapy after spread",
  "Have you had chemotherapy specifically for metastatic breast cancer?"
 ],
 "menopause": [
  "Menopause or ovarian suppression",
  "Have you gone through menopause, had your ovaries removed or started ovarian suppression with a GnRH medicine?"
 ],
 "progress": [
  "Latest treatment",
  "Has your doctor confirmed the cancer grew during or after your most recent treatment?"
 ],
 "docetaxel": [
  "Docetaxel suitability",
  "Has your doctor said you can have docetaxel?"
 ],
 "priorRT": [
  "Previous breast radiation",
  "Did you finish radiation to this breast more than five years ago?"
 ],
 "multicentre": [
  "Tumour location",
  "Did your team find cancer in more than one quadrant of the same breast?"
 ],
 "conserve": [
  "Surgical options",
  "Has your surgeon confirmed that breast-conserving surgery is an option for you?"
 ],
 "plannedSurgery": [
  "Planned surgery",
  "Are you due to have a lumpectomy or mastectomy under general anaesthetic for a newly suspected or diagnosed breast cancer?"
 ],
 "repeatSurgery": [
  "Reason for surgery",
  "Is your planned breast operation for cancer that has returned in or near the breast?"
 ],
 "biopsy": [
  "Tumour samples",
  "Are you willing to have new tumour biopsies before and during treatment?"
 ],
 "nectin": [
  "Nectin-4",
  "Has a test confirmed that your breast cancer is Nectin-4 positive?"
 ],
 "skin": [
  "Severe skin reaction",
  "Have you had a skin reaction your care team described as severe skin toxicity?"
 ],
 "herLow": [
  "HER2 expression",
  "Did your pathology team classify this cancer as HER2-positive or HER2-low?"
 ],
 "tp": [
  "TP53 result",
  "Did a tumour test find the specific TP53 change called Y220C?"
 ],
 "her3": [
  "Previous HER3 treatment",
  "Have you previously received an antibody targeting HER3?"
 ],
 "kat": [
  "Previous KAT6 treatment",
  "Have you received a KAT6A/B inhibitor in a previous study or treatment?"
 ],
 "anxiety": [
  "Anxiety screening",
  "Has the team confirmed an anxiety score of 18 or above on the Hamilton Anxiety Scale (HAM-A)?"
 ],
 "trial90": [
  "Other trials",
  "Have you participated in another clinical trial in the three months before planned enrolment?"
 ],
 "lipa": [
  "LIPA deficiency",
  "Have you ever been diagnosed with lysosomal acid lipase deficiency (LIPA deficiency)?"
 ],
 "infections": [
  "Recurrent infections",
  "Have you had repeated infections that your doctor classified as serious?"
 ],
 "transplant": [
  "Organ transplant",
  "Have you ever had a solid organ transplant, such as a liver or kidney transplant?"
 ],
 "b7": [
  "B7-H3 treatment",
  "Have you had a cancer treatment targeting B7-H3?"
 ],
 "inject": [
  "Tumour injection",
  "Has your team identified a tumour that can be injected directly?"
 ],
 "diabetes": [
  "Diabetes control",
  "Has your doctor said you currently have uncontrolled diabetes?"
 ],
 "pneumonitis": [
  "Lung history",
  "Have you ever had interstitial lung disease or pneumonitis?"
 ],
 "hrt": [
  "Hormone replacement",
  "Are you currently using hormone replacement therapy (HRT)? This is different from hormone treatment for cancer."
 ],
 "surgery12": [
  "Recent major surgery",
  "Will you have had major surgery in the 12 weeks before your planned enrolment date?"
 ],
 "virus": [
  "Virus treatment",
  "Have you had treatment with a virus designed to attack cancer cells (oncolytic virus)?"
 ],
 "weight": [
  "Weight threshold",
  "Do you currently weigh at least 35 kg?"
 ],
 "radioDrug": [
  "Radioactive medicines",
  "Have you received a radioactive medicine to treat cancer? Do not include diagnostic scans or external radiation."
 ],
 "extraCranial": [
  "Location of measurable disease",
  "Has your team confirmed a measurable tumour outside the skull on a scan?"
 ],
 "cardiac": [
  "Heart failure",
  "Has your doctor diagnosed current class III or IV heart failure (NYHA class 3 or 4)?"
 ],
 "grpr": [
  "GRPR test",
  "Has your team confirmed that the cancer shows the target called GRPR?"
 ],
 "radiation": [
  "Radiation plan",
  "Are you scheduled to have radiation treatment at a participating centre?"
 ],
 "ctplan": [
  "Radiation scans",
  "Does your radiation plan include a planning CT and at least one cone beam CT during treatment?"
 ],
 "postmeno": [
  "Menopause",
  "Has your team confirmed that you are postmenopausal?"
 ],
 "ecog": [
  "ECOG activity score",
  "What is your most recent ECOG activity score, as confirmed by your team?"
 ],
 "cps": [
  "PD-L1 test",
  "What was the combined positive score (CPS) on your PD-L1 test?"
 ],
 "pik": [
  "PIK3CA change",
  "Has a tumour or blood test found a PIK3CA gene change?"
 ],
 "metastatic": [
  "Metastatic disease",
  "Has the breast cancer spread to a distant organ or bone?"
 ],
 "er": [
  "Oestrogen receptor",
  "Is your tumour oestrogen receptor positive (ER-positive)?"
 ],
 "plannedGnRH": [
  "Ovarian suppression",
  "Is your team planning a GnRH medicine to suppress your ovaries during chemotherapy before surgery?"
 ],
 "infection": [
  "Active infection",
  "Has a doctor confirmed you have a clinically significant active infection right now?"
 ],
 "noStandard": [
  "Standard treatment options",
  "Has your doctor confirmed that standard treatments are no longer effective or none are available for this cancer?"
 ],
 "pdl": [
  "PD-L1 result",
  "Did your team confirm that your cancer is PD-L1 positive?"
 ],
 "cttarget": [
  "Untreated scan target",
  "Has a scan shown at least one tumour that has not had radiation treatment?"
 ],
 "adjust": [
  "Adjustment disorder screening",
  "Has the team confirmed an adjustment disorder screening score (ADNM-20) of at least 47.5?"
 ],
 "archived": [
  "Stored sample",
  "Has your team confirmed that a stored tumour sample is available for the study?"
 ],
 "neuropathy": [
  "Nerve symptoms",
  "Do you currently have doctor-confirmed grade 2 or higher peripheral neuropathy, such as numbness in your hands or feet?"
 ],
 "ejection": [
  "Heart scan",
  "Did your team confirm a left ventricular ejection fraction (LVEF) of at least 55% on the screening heart scan?"
 ],
 "chemoBefore": [
  "Earlier chemotherapy",
  "Have you had chemotherapy for breast cancer before?"
 ],
 "biopsyBC": [
  "Biopsy confirmation",
  "Has a biopsy confirmed the breast cancer diagnosis?"
 ],
 "activeLepto": [
  "Active leptomeningeal disease",
  "Has your team confirmed active cancer in the membranes around the brain or spinal cord?"
 ],
 "severeLung": [
  "Severe pneumonitis",
  "Have you had non-infectious pneumonitis that your doctor graded as 3 or higher?"
 ],
 "checkpoint": [
  "Prior immunotherapy",
  "Have you previously had immune checkpoint treatment such as pembrolizumab or nivolumab?"
 ],
 "mastectomy": [
  "Planned mastectomy",
  "Are you planning a mastectomy for this cancer?"
 ],
 "priorBreast": [
  "Prior breast cancer",
  "Before this diagnosis, did you have invasive breast cancer or DCIS in either breast?"
 ],
 "lineM": [
  "Chemotherapy lines",
  "Have you had exactly one line of chemotherapy for metastatic breast cancer? A line is one course or combination, not one dose."
 ],
 "eye": [
  "Eye history",
  "Has a doctor ever documented severe dry eye syndrome?"
 ],
 "tissue": [
  "Tumour tissue",
  "Are you willing to provide an existing or new tumour sample for testing?"
 ],
 "blood": [
  "Blood sampling",
  "Has your care team confirmed that a vein can be used for blood samples?"
 ],
 "clearNodes": [
  "Lymph node assessment",
  "Has your team confirmed that the lymph nodes under your arm are clear for this diagnosis?"
 ]
}

// Common clinical answers keep one index across all studies. Older topic
// answers for PIK3CA and chemotherapy already use the same yes/no choices.
const questionIndex=new Map([['pik',8],['chemoBefore',10]])
function registerQuestions(){
 const reasons={
  ecog:'ECOG is a clinician’s rating of everyday activity. Use the number your team gave you rather than estimating it.',
  measure:'RECIST is a set of scan measurement rules. Having a visible tumour does not always mean it is measurable under these rules.',
  cps:'CPS is a number on some PD-L1 reports. A positive or negative result alone may not give you this number.',
  advancedRx:'Some studies are for the first treatment of advanced disease. Treatment for early disease can have different rules.',
  cdk:'Researchers may require a previous medicine that blocks CDK4 and CDK6. Your treatment list can help you identify it.',
  cdk2:'CDK2 and CDK4/6 medicines act on different targets. Your team can tell you which drugs you received.',
  preg:'This study limits participation during pregnancy or breastfeeding for safety reasons.',
  bcs:'A lumpectomy removes part of a breast. A mastectomy removes the whole breast.',
  response:'Your surgical pathology report can show whether invasive cancer remained after initial treatment.',
  er:'The ER result describes oestrogen receptors specifically. A positive hormone receptor result can also refer to progesterone alone.',
  tp:'The study requires a particular change in TP53. A different TP53 result does not confirm Y220C.',
  gene:'Inherited changes are also called germline changes. A tumour-only result may need further testing.',
  plannedICI:'Some studies look at the effects of chemotherapy given with immunotherapy before surgery.',
  menopause:'Some treatments depend on whether the ovaries are still making hormones.'
 }
 for(const [key,[label,question]] of Object.entries(screeningQuestions)){
  if(questionIndex.has(key))continue
  const options=key==='ecog'?['0','1','2','3 or 4']:key==='cps'?['Below 10','10 or higher']:['Yes','No']
  questionIndex.set(key,quiz.length)
  quiz.push([question,options,reasons[key]||'Some trials use this information to check who can take part safely.',key])
  sharedFields.push(label)
 }
}
function studyChecks(s,review){
 if(!review?.checks)return []
 const criteria=s.criteria?.replaceAll('\\','').replace(/\s+/g,' ').toLowerCase()
 return review.checks.flatMap(([key,wanted,requirement,kind,anchor])=>{
  const i=questionIndex.get(key)
  if(i===undefined||!(criteria===undefined?s.anchors?.includes(anchor):criteria.includes(anchor.toLowerCase())))return []
  return [[i,sharedFields[i],requirement,v=>key==='ecog'?v>=0&&v<=wanted:v===wanted,kind,key]]
 })
}

// Use the stable question key so shared answers carry the same guidance everywhere.
function answerSource(i){
 const key=quiz[i][3]
 if(i<=10)return [
  'Use your age today in whole years.',
  'Check the stage in your cancer doctor’s letter or cancer summary. Ask your team if the cancer has changed since diagnosis.',
  'Look for HER2 in your lab report (pathology). If it says 2+ or “equivocal”, ask your team for the final result.',
  'Look for ER (oestrogen) and PR (progesterone) in your breast pathology report.',
  'Use the postcode you would travel from.',
  'Choose the distance you feel comfortable travelling for visits.',
  'Check your operation report or hospital discharge summary.',
  'Check your current medicine list or treatment plan.',
  'Look for PIK3CA in your tumour or blood gene test report. It may be separate from your pathology report. If it’s missing, choose “I’m not sure”.',
  'Check your latest cancer summary or ask your cancer doctor whether the cancer has returned.',
  'Look for chemotherapy in your treatment summary or oncology letters.'
 ][i]
 const specific={
  docetaxel:'Check your treatment plan or ask your doctor.',
  er:'Look for ER or oestrogen receptor in your breast pathology report.',
  cps:'Look for “combined positive score” (CPS) on a PD-L1 pathology report. Ask your team if only a percentage is shown.',
  pdl:'Look for PD-L1 on your pathology report or a separate biomarker report.',
  immuno:'Ask your cancer doctor how your PD-L1 result affects your treatment options.',
  herLow:'Check the HER2 section of your pathology report. Ask your cancer doctor to confirm whether it counts as HER2-low.',
  brca:'Look for BRCA1 and BRCA2 on your genetic test report. Ask your team if the result is unclear.',
  gene:'Check your inherited (germline) genetic test report or a letter from your genetics clinic.',
  tp:'Look for TP53 Y220C in the gene test report for your tumour.',
  alter:'Check the molecular pathology report for your tumour tissue. Look for PIK3CA, AKT1 or PTEN.',
  nectin:'Ask the trial team whether your tumour has been tested for Nectin-4.',
  grpr:'Ask your specialist whether you’ve had a test for GRPR.',
  ecog:'Look for “ECOG” in your latest oncology letter or ask your cancer doctor for your score.',
  enhertu:'Check your cancer doctor’s letter for why you stopped Enhertu.',
  cdk:'Look for ribociclib, palbociclib or abemaciclib in your treatment history.',
  fulv:'Look for fulvestrant or Faslodex in your treatment summary.',
  measure:'Ask the trial team to check your scans against the study’s measurement rules.',
  ejection:'Look for LVEF on your heart scan report or ask your cardiologist.',
  weight:'Use your most recent weight from home or a clinic visit.',
  preg:'If you’re unsure about pregnancy, ask your care team about testing.'
 }
 if(specific[key])return specific[key]
 if(/^(nodes|clearNodes|sentinel|response|size|meta|biopsyBC|multicentre)$/.test(key))return 'Check your biopsy or surgery pathology report. Your surgeon can explain the findings.'
 if(/^(bcs|sameSide|ovaries|surgery12|repeatSurgery|transplant)$/.test(key))return 'Check your operation report or hospital discharge summary.'
 if(/^(brain|lepto|activeBrain|activeLepto|metastatic|extraCranial|cttarget|progress|mri)$/.test(key))return 'Check your latest scan report and oncology letter. Ask your cancer doctor to confirm the findings.'
 if(/^(plannedICI|plannedGnRH|plannedSurgery|mastectomy|radiation|ctplan|conserve|noStandard)$/.test(key))return 'Check your treatment plan or ask your cancer specialist what’s planned.'
 if(/^(type1|liver|ild|mds|lungGrade|skin|infections|diabetes|pneumonitis|cardiac|infection|neuropathy|severeLung|eye|priorBreast|inflammatory|lipa)$/.test(key))return 'Check your medical history or a specialist letter. Your GP or cancer team can help.'
 if(/^(adjust|anxiety|tissue|archived|inject|blood|biopsy)$/.test(key))return 'Ask the study team. They may need to check this with you during screening.'
 return 'Check your treatment summary or medicine list. Your oncology team can confirm the details.'
}
function studyGuide(i,item){
 const reason=quiz[i][3]==='docetaxel'?'This study uses docetaxel, a chemotherapy drug.':item[2]
 return `<ul class="studyGuide">
 <li><b>${quiz[i][3]==='docetaxel'?'Why we ask':'Study requirement'}</b> ${medicalText(reason)}</li>
 ${i===0?'':`<li class="${i===2?'reportArea':''}"><b>Where to check</b> ${esc(answerSource(i))}${i===2?her2Example():''}</li>`}
 </ul>`
}
function questionGuide(i,reason=medicalText(quiz[i][2])){
 return `<div class="questionGuide"><div><b>Why we ask</b> ${reason}</div>
 <div class="${i===2?'reportArea':''}"><b>Where to look</b> ${esc(answerSource(i))}${i===2?her2Example():''}</div></div>`
}

function her2Example(){
 return `<span class="reportExample">
 <button type="button" class="reportTrigger" aria-expanded="false" onclick="toggleReport(this)">${icon('why',16)} See a sample report</button>
 <span class="sampleReport" popover="manual" role="tooltip">
 <span class="sampleCaption">Example only · Reports vary</span>
 <strong>Breast pathology report</strong>
 <span class="sampleSubtitle">Biopsy · Biomarker results</span>
 <span class="sampleLine">Oestrogen receptor (ER)<span>Positive</span></span>
 <span class="sampleLine">Progesterone receptor (PR)<span>Positive</span></span>
 <span class="sampleLine her2Line">HER2 (IHC)<span>3+ · Positive</span></span>
 <span class="sampleHint">↑ Look for the HER2 row on your own report. If it says 2+, ask your team for the final result.</span>
 </span></span> <a href="/tools/pathology-report/" target="_blank" rel="noopener">Walk through a report ↗</a>`
}
function showReport(button,show){
 const report=button.nextElementSibling
 if(show){
  if(report.showPopover){
   if(!report.matches(':popover-open'))report.showPopover()
   positionTip(report)
  }else report.classList.add('inlineReport')
 }else{
  report.hidePopover?.()
  report.classList.remove('inlineReport')
  delete button.dataset.pinned
 }
 button.setAttribute('aria-expanded',String(show))
}
function toggleReport(button){
 if(button.dataset.pinned)return showReport(button,false)
 button.dataset.pinned='yes'
 showReport(button,true)
}
function closeReports(){
 document.querySelectorAll('.reportTrigger[aria-expanded=true]').forEach(b=>showReport(b,false))
}
document.addEventListener('pointerover',e=>{
 const area=e.target.closest('.reportArea')
 if(area&&e.pointerType==='mouse'&&!area.contains(e.relatedTarget))showReport(area.querySelector('.reportTrigger'),true)
})
document.addEventListener('pointerout',e=>{
 const area=e.target.closest('.reportArea')
 if(!area||area.contains(e.relatedTarget))return
 const b=area.querySelector('.reportTrigger')
 if(!b.dataset.pinned&&!b.matches(':focus-visible'))showReport(b,false)
})
document.addEventListener('focusin',e=>{
 if(e.target.matches('.reportTrigger'))showReport(e.target,true)
 else closeReports()
})
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.reportExample'))closeReports()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeReports()})
for(const event of ['scroll','resize'])window.addEventListener(event,()=>{
 document.querySelectorAll('.reportTrigger[aria-expanded=true]').forEach(b=>{
  if(!b.nextElementSibling.showPopover)return
  const r=b.getBoundingClientRect()
  if(r.bottom<0||r.top>innerHeight)showReport(b,false)
  else positionTip(b.nextElementSibling)
 })
},{capture:true,passive:true})
