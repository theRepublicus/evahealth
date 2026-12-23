// The example patient quiz and the coordinator preview share the same library.
function reportGuide(index){
 return [
  'Check your cancer treatment plan or your latest oncology letter.',
  'Look for the stage in your oncologist’s letter or cancer summary.',
  'Look for HER2 on your breast biopsy or surgery pathology report. Ask your team if the result is unclear.',
  'Look for ER and PR on your breast pathology report.',
  'Check your chemotherapy records or treatment summary.',
  'Check your operation report or hospital discharge summary.',
  'Use your age today.'
 ][index]||'Ask your study team where to find this information.'
}
