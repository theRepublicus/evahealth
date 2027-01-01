"""Australian screening service chooser. No form submission or stored answers."""
def finder(states,services):
    assert set(states)==set(services)
    choices=directory=''
    for k in sorted(states):
        v=states[k]
        # The NT's current booking advice is 13 20 50; the 08 number is for group bookings.
        # https://nt.gov.au/wellbeing/cancer-services/breastscreennt
        phone={'ACT':'02 6205 4444'}.get(k,'13 20 50')
        web='' if not services[k] else f'<a class="web" rel="noreferrer" href="https://{services[k]}">Visit BreastScreen {k} →</a>'
        choices+=f'<button type="button" data-place="{k}" aria-label="{v}" aria-pressed="false">{k}</button>'
        help_link='<p class="nswLanguage" lang="en" hidden><a class="nswHelp" href="https://www.breastscreen.nsw.gov.au/community-support/multicultural-women">BreastScreen NSW language help</a> For booking help in your language, contact TIS National on <a href="tel:131450">13 14 50</a>.</p>' if k=='NSW' else ''
        directory+=f'<div class="bsService" id="service{k}"><strong>{v}</strong><div>{web}<a class="phone" href="tel:{phone.replace(" ","")}">Call {phone}</a></div>{help_link}</div>'
    return """<style>
    .au .bs [hidden]{display:none!important}
    .bs{margin:12px auto 28px}
    .bs fieldset{border:0;padding:0;margin:0;min-width:0}
    .bs legend,.bs h2{font:650 18px/1.35 system-ui;letter-spacing:normal;margin:0 0 12px;padding:0}
    .bs .places{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
    .bs button,.bsService a{display:flex;align-items:center;justify-content:center;min-height:48px;color:#462239;font:650 16px/1.3 system-ui;padding:10px 5px;border:1px solid #d4bcc5;border-radius:14px;background:white;cursor:pointer;text-decoration:none}
    .bs button:hover,.bsService a:hover{border-color:#97204a}
    .bs button[aria-pressed=true],.bsService a:first-child{background:#8b1945;color:white;border-color:#8b1945}
    .bs :focus-visible{outline:3px solid #126655;outline-offset:3px}
    .bs .help{padding:14px 16px;border-radius:16px;background:#f8ebe1;font-size:16px;line-height:1.45;margin:12px 0 20px}
    .bs .pick{background:#f8e9ed;padding:clamp(14px,4vw,26px);border-radius:22px}
    .bsService{padding:16px 0;border-bottom:1px solid #e0d5da}
    .bsService>div{display:flex;gap:10px;flex-wrap:wrap;margin-top:10px}
    .bsService a{flex:1 1 210px;padding:12px;text-align:center}
    #booking .bsService{border:0;padding:0}
    #booking{margin-top:18px}
    .bs .ages{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
    .bs .ageGuide{margin:26px 0}
    .bs .advice{border-left:4px solid #19785f;padding:4px 12px;margin:14px 0}
    @media(max-width:490px){.bs .ages{grid-template-columns:1fr 1fr}.bs .places button{font-size:15px}}
    </style>
    <section class="bs" aria-label="BreastScreen Australia">
    <p class="help"><strong>New lump or breast change?</strong> See your GP promptly, even after a normal screen. Don’t wait for routine screening.</p>
    <link rel="stylesheet" href="/screening-map/leaflet.css"><link rel="stylesheet" href="/screening-map/finder.css">
    <div translate="no" id="nearby"><small id="zhReview" hidden></small>
    <form><label for="bsPost" data-word="label">Enter your postcode</label><div><input id="bsPost" placeholder="2000" inputmode="numeric" maxlength="4" autocomplete="off" required><button data-word="find">Find clinics</button></div></form>
    <small data-word="help"></small><div id="bsError" role="alert"></div>
    <div id="bsResults" hidden>
    <div class="modes"><button data-mode="all" data-word="all" aria-pressed="true"></button><button data-mode="fixed" data-word="fixed" aria-pressed="false"></button><button data-mode="mobile" data-word="mobile" aria-pressed="false"></button></div>
    <div id="bsMap" role="region"></div><strong aria-live="polite" id="bsSummary"></strong>
    <small data-word="note"></small><small data-word="coverage"></small>
    <div id="bsList"></div><button id="bsMore" data-word="more"></button><small data-word="ask"></small></div>
    <noscript>Choose a service under All BreastScreen contacts below.</noscript></div>
    <script defer src="/screening-map/leaflet.js"></script><script defer src="/screening-map/finder.js"></script>
    <div class="pick"><fieldset><legend>Where would you like to book?</legend>
    <div class="places">"""+choices+"""</div></fieldset>
    <div id="booking" aria-live="polite" aria-atomic="true"><p>Choose a state or territory for routine mammogram bookings. Your local service confirms availability.</p></div></div>
    <div class="ageGuide"><fieldset><legend>When can I get a free mammogram?</legend>
    <div class="ages"><button type="button" aria-pressed="false">Under 40</button><button type="button" aria-pressed="false">40–49</button><button type="button" aria-pressed="false">50–74</button><button type="button" aria-pressed="false">75 or older</button></div></fieldset>
    <div class="advice" aria-live="polite">
    <p>Women under 40 are outside the routine BreastScreen age range. Speak with your GP about concerns or family history.</p>
    <p>Women aged 40–49 without symptoms can request a free screen. Ask your GP about the benefits and limitations for you.</p>
    <p>Women aged 50–74 without symptoms are invited every two years. You can contact BreastScreen directly if your letter hasn’t arrived.</p>
    <p>Women aged 75 or older without symptoms can request a free screen. Discuss whether to continue with your GP.</p></div>
    <p>If you’ve had breast cancer or have a high inherited risk, ask your care team about your own follow-up plan.</p></div>
    <details><summary>All BreastScreen contacts</summary>"""+directory+"""</details>
    <p><a href="/tools/appointment-questions/">Prepare questions for your doctor →</a></p></section>""","""
    const booking=q('#booking'), advice=[...q('.advice').children];
    function choose(group,action){
      const buttons=[...q(group).querySelectorAll('button')];
      buttons.forEach((button,i)=>button.onclick=()=>{
        const selected=button.getAttribute('aria-pressed')!=='true';
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(selected&&b===button)));
        action(selected?i:-1,button);
      });
    }
    const intro=booking.firstElementChild;
    let region='',age=-1;
    function update(){
      if(age===0){booking.textContent='Under 40? Speak with your GP about your individual needs. Routine BreastScreen appointments start at 40.';return}
      if(!region){booking.replaceChildren(intro);return}
      const service=q('#service'+region).cloneNode(true);
      service.removeAttribute('id');
      if(!document.documentElement.lang.startsWith('zh'))service.querySelector('.nswLanguage')?.remove();
      booking.replaceChildren(service);
    }
    choose('.places',(i,b)=>{region=i<0?'':b.dataset.place;update()});
    choose('.ages',i=>{age=i;advice.forEach((p,j)=>p.hidden=i!==j);q('.advice').hidden=i<0;update()});
    q('.advice').hidden=true;
    """
