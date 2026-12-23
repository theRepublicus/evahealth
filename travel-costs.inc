<link rel="stylesheet" href="/planner.css">
<p>Enter the number of hospital visits and your costs in Australian dollars. Ask the study team how often you’ll need to travel.</p>
<div class="planner" id="travel">
<div class="inputs">
<label>Hospital visits<input id="visits" type="number" min="1" step="1" value="1" required inputmode="numeric"></label>
<label>Return travel per visit ($)<input id="trip" type="number" min="0" step=".01" placeholder="0" inputmode="decimal"></label>
<label>Parking per visit ($)<input id="parking" type="number" min="0" step=".01" placeholder="0" inputmode="decimal"></label>
<label>Total nights away<input id="nights" type="number" min="0" step="1" placeholder="0" inputmode="numeric"></label>
<label>Cost per night ($)<input id="hotel" type="number" min="0" step=".01" placeholder="0" inputmode="decimal"></label>
</div>
<section class="plan"><h2>Estimated total</h2><div role="status"><strong id="total"></strong><div id="breakdown"></div></div>
<p>Leave unused costs blank. This estimate excludes meals, lost income and reimbursements.</p>
<button class="cta" id="printPlan" disabled>Print or save PDF</button></section></div>
<noscript>Multiply visits by the return fare plus parking. Add the number of nights multiplied by the cost per night.</noscript>
<h2>Before you book</h2><p>Ask which visits can happen closer to home, what the trial pays for and which receipts you’ll need. Check any travel assistance with your hospital social worker.</p>
<p><a href="/tools/appointment-questions/">Prepare questions for your appointment →</a></p>
<script src="../../planner.js" defer></script>
