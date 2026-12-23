// A single illustration family for patient cards, the study library and previews.
function studyIllustration(index,research=false){
 const k=Math.abs(index)%4
 const [sky,haze,hill,front,petal,sun]=[
 ['#ffe5ad','#fac67d','#ef8764','#942f56','#ffdee2','#fffae5'],
 ['#ffdbce','#fba78e','#d95f70','#812e52','#fff1c6','#ffad39'],
 ['#e6dcf5','#b59adc','#866597','#4a305e','#ffbfcb','#fff2bd'],
 ['#d3eced','#86c8c0','#438b91','#255669','#fff4d5','#ffcd64']
 ][research?[2,3,1,0][k]:k]
 const daisy=(x,y,size)=>`<g transform="translate(${x} ${y}) scale(${size})"><path d="M1 12Q-7 57 3 96" fill="none" stroke="${front}" stroke-width="4"/><path fill="${front}" d="M-2 57Q-39 48-37 24Q-8 29-2 57M-1 49Q5 15 32 18Q30 43-1 49"/>${Array.from({length:10},(_,j)=>`<ellipse rx="8" ry="19" cy="-17" fill="${petal}" transform="rotate(${36*j})"/>`).join('')}<circle r="10" fill="#fc993d"/></g>`
 const book=`<g transform="translate(190 76)"><path fill="${front}" d="M-69-28Q-26-32 0-17Q26-32 69-28L72 37Q24 29 0 46Q-24 29-72 37Z"/><path fill="#ffe8b8" d="M-63-34Q-28-34 0-20Q28-34 63-34L65 30Q23 27 0 40Q-23 27-65 30Z"/><path fill="#fffaf1" d="M0-21Q-24-43-56-42L-56 22Q-24 22 0 39Z"/><path fill="#fff" d="M0-21Q24-43 56-42L56 22Q24 22 0 39Z"/><path fill="none" stroke="${haze}" stroke-width="3" stroke-linecap="round" d="M-44-22Q-23-20-12-12M-44-9Q-23-7-12 1M-44 4Q-23 6-12 14M44-22Q23-20 12-12M44-9Q23-7 12 1M44 4Q23 6 12 14"/><path fill="#d14b69" d="M31-38L31-5L38-12L45-9L45-41Z"/></g>`
 const x=[201,186,173,203][k],y=[72,69,63,61][k]
 const light=`<circle cx="${x}" cy="${y}" r="44" fill="${sun}"/>${k>1?Array.from({length:11},(_,j)=>`<path stroke="${sun}" stroke-linecap="round" stroke-width="4" transform="translate(${x} ${y}) rotate(${j*18-90})" d="M0-52V-60"/>`).join(''):''}`
 return `<svg class="land" aria-hidden="true" viewBox="0 0 380 152" preserveAspectRatio="xMidYMid slice"><path fill="${sky}" d="M0 0H380V152H0Z"/>${research?'':light}
 <g transform="${k%2?'translate(380 0) scale(-1 1)':''}"><path fill="${haze}" d="M0 77Q49 37 149 87T380 54V152H0Z"/><path fill="${hill}" d="M0 136C115 153 226 38 380 94V152H0Z"/><path fill="${front}" d="M0 96Q95 85 201 134T380 105V152H0Z"/></g>
 ${research?book:''}${daisy(84,79,1.04)}${daisy(30,110,.64)}${daisy(295,115,.76)}${daisy(354,77,1)}
 <g fill="#fff">${[[120,41],[270,52],[107,16],[248,19],[174,15]].map(([a,b],j)=>`<path transform="translate(${a} ${b}) scale(${j<2?.9:.55})" d="M0-13Q1 0 10 0Q1 1 0 13Q-1 1-10 0Q-1-1 0-13"/>`).join('')}</g></svg>`
}
