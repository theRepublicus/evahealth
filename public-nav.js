(()=>{
 const quiz=document.querySelector('.evaNav [href="/#quiz"]'),saved=document.querySelector('.evaNav [href="/#saved"]')
 function sync(){
  let count=0
  try{count=new Set(JSON.parse(localStorage.getItem('eva.registry.bookmarks.1')||'[]').filter(id=>/^NCT\d{8}$/.test(id))).size}catch{}
  quiz.hidden=!!count
  saved.hidden=!count
  saved.querySelector('span').textContent=count?'My trials ('+count+')':'My trials'
 }
 sync()
 addEventListener('pageshow',sync)
 addEventListener('storage',sync)
})()
