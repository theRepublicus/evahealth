<link rel="stylesheet" href="/planner.css">
<p>Ask how many visits you’ll need. Enter costs in Australian dollars.</p>
<div class="planner" id="travel">
<div class="inputs">
<label>Hospital visits<input id="visits" type="number" min="1" step="1" value="1" required inputmode="numeric"></label>
<label>Travel both ways per visit ($)<input id="trip" type="number" min="0" step=".01" placeholder="0" inputmode="decimal"></label>
<label>Parking per visit ($)<input id="parking" type="number" min="0" step=".01" placeholder="0" inputmode="decimal"></label>
<label>Total nights away<input id="nights" type="number" min="0" step="1" placeholder="0" inputmode="numeric"></label>
<label>Cost per night ($)<input id="hotel" type="number" min="0" step=".01" placeholder="0" inputmode="decimal"></label>
</div>
<section class="plan"><h2>Estimated total</h2><div role="status"><strong id="total"></strong><div id="breakdown"></div></div>
<p>Leave unused costs blank. The total leaves out meals, lost pay and any money you get back.</p>
<button class="cta" id="printPlan" disabled>Print or save PDF</button></section></div>
<noscript>Multiply visits by the return fare plus parking. Add the number of nights multiplied by the cost per night.</noscript>
<section id="travelAdvice"><h2>Before you book</h2><p>Ask which visits can happen closer to home, what the trial pays for and which receipts you’ll need. Ask a hospital social worker about help with travel costs.</p>
<p>Travel and accommodation assistance has separate eligibility rules. NSW IPTAAS and Victorian VPTAS may cover eligible non-commercial clinical trials, not trials with commercial sponsors or available reimbursement. Ask the service before booking; accommodation is assessed separately. Keep travel and accommodation receipts.</p>
<ul><li><a href="https://iptaas.health.nsw.gov.au/for-patients/translated-information">NSW IPTAAS information in other languages</a></li><li><a href="https://www.betterhealth.vic.gov.au/victorian-patient-transport-assistance-scheme">Victorian VPTAS rules (English)</a></li></ul>
<p>For an interpreter call TIS National on <a href="tel:131450">13 14 50</a>.</p></section>
<p><a href="/tools/appointment-questions/">Prepare questions for your appointment →</a></p>
<script src="../../planner.js" defer></script>
