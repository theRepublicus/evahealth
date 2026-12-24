<link rel="stylesheet" href="/pathology.css">
<p>A pathology report explains what the lab found in a tissue sample. Choose a line in this fictional report to see what it means.</p>
<div id="walk">
<div class="sheet">
<div class="paperTitle"><svg width="35" height="40" viewBox="0 0 36 42" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path fill="#fff2df" d="M5 2h17l9 9v28H5z"/><path d="M22 2v10h9M10 18h15M10 24h15M10 30h9"/></svg><div><strong>Sample report</strong><small>Breast surgery · Example only</small></div></div>
<div id="jump" hidden><label for="line">Choose a result</label><select id="line"></select><div id="lines"></div></div>
</div>
<div class="readerPanel">
<div id="track" hidden><span id="step"></span><progress aria-label="Report step"></progress></div>
<div id="notes">
<section id="her2">
<h2>HER2</h2><b>IHC 2+ · ISH negative</b>
<ul>
<li>HER2 is a protein that can help breast cancer cells grow.</li>
<li>The first test (IHC) checks how much HER2 protein is on the cells. <strong>2+ means the result is unclear.</strong></li>
<li>The follow-up test (ISH) checks for extra copies of the HER2 gene. Here, it was negative.</li>
<li>The final result in this example is <strong>HER2-negative</strong>.</li>
</ul>
<details><summary>What if my IHC score is different?</summary>
<ul>
<li><strong>0 or 1+</strong> usually means HER2-negative.</li>
<li><strong>2+</strong> may be called “equivocal”. Look for ISH or FISH in the report or a later update. If the result is pending, choose “I’m not sure” in Eva.</li>
<li><strong>3+</strong> usually means HER2-positive.</li>
<li><strong>HER2-low</strong> means some HER2 protein was found, below the level for HER2-positive cancer. Keep the exact score for trial checks.</li>
</ul></details>
</section>
<section id="er">
<h2>Oestrogen receptor (ER)</h2><b>Positive · 90%</b>
<ul>
<li>ER stands for oestrogen receptor. Some reports use the spelling “estrogen”.</li>
<li>These receptors let cells respond to oestrogen, a hormone that can help some breast cancers grow.</li>
<li>Here, <strong>90 in 100 cancer cells</strong> tested positive for ER.</li>
<li>The percentage describes the cells tested. It doesn’t tell you how likely the cancer is to come back.</li>
</ul>
</section>
<section id="pr">
<h2>Progesterone receptor (PR)</h2><b>Positive · 40%</b>
<ul>
<li>PR stands for progesterone receptor. Progesterone is a hormone.</li>
<li>Here, <strong>40 in 100 cancer cells</strong> tested positive for PR.</li>
<li>If ER, PR or both are positive, you may see “hormone receptor-positive” or “HR+”.</li>
<li>If ER, PR and HER2 are all negative, the cancer is called “triple-negative”.</li>
</ul>
</section>
<section id="type">
<h2>Cancer type</h2><b>Invasive ductal carcinoma</b>
<ul>
<li>Look under “Diagnosis” or “Type of cancer”.</li>
<li><strong>Ductal</strong> means the cancer started in a milk duct.</li>
<li><strong>Invasive</strong> means it grew into nearby breast tissue. This word alone doesn’t tell you whether cancer has spread to distant organs.</li>
<li>You may also see <strong>DCIS</strong>. This means abnormal cells are still inside the milk ducts.</li>
</ul>
</section>
<section id="grade">
<h2>Grade</h2><b>Grade 2 of 3</b>
<ul>
<li>Grade describes how different the cancer cells look from healthy cells under a microscope.</li>
<li><strong>Grade 1</strong> cells look more like healthy cells and usually grow slowly.</li>
<li><strong>Grade 2</strong> cells are between grades 1 and 3.</li>
<li><strong>Grade 3</strong> cells look more unusual and often grow faster.</li>
<li>Grade 2 doesn’t mean stage 2. Stage also takes account of the size and spread of the cancer.</li>
</ul>
</section>
<section id="size">
<h2>Tumour size</h2><b>18 mm</b>
<ul>
<li>Look for “invasive size” or “greatest dimension”.</li>
<li>Here, the widest part of the invasive cancer measures <strong>18 mm, or 1.8 cm</strong>.</li>
<li>“Specimen size” describes all the tissue removed. This can be larger than the cancer itself.</li>
<li>A biopsy takes a sample. A surgery report may give a fuller measurement.</li>
</ul>
</section>
<section id="nodes">
<h2>Lymph nodes</h2><b>0 of 3 involved</b>
<ul>
<li>Lymph nodes are small filters that help your body fight infection.</li>
<li>The first nodes that drain fluid from the breast are called sentinel nodes.</li>
<li>Here, the lab found cancer in <strong>none of the three nodes</strong> it checked.</li>
<li>You may see “0/3” or “negative”. This result only describes the nodes tested.</li>
</ul>
</section>
<section id="margins">
<h2>Surgical margins</h2><b>Clear</b>
<ul>
<li>Margins are the edges of the tissue removed during surgery.</li>
<li><strong>Clear or negative</strong> means the lab found no cancer cells at the edge.</li>
<li><strong>Positive</strong> means cancer cells reached the edge.</li>
<li><strong>Close</strong> means cancer cells were near the edge.</li>
</ul>
</section>
<section id="ki67">
<h2>Ki-67</h2><b>20%</b>
<ul>
<li>Ki-67 is a protein found in cells that are preparing to divide or dividing.</li>
<li>Here, <strong>20 in 100 cancer cells</strong> tested positive for Ki-67.</li>
<li>You may see the name “proliferation index”. Some reports leave this test out.</li>
<li>This score alone can’t predict how fast the cancer will grow.</li>
</ul>
</section>
<section id="stage">
<h2>Stage and TNM</h2><b>pT1c pN0</b>
<ul>
<li>Stage describes how much cancer there is and where it is. A small “p” means the result comes from tissue examined after surgery.</li>
<li><strong>T describes the main tumour.</strong> T1c means it measures more than 10 mm and up to 20 mm.</li>
<li><strong>N describes nearby lymph nodes.</strong> Here, N0 means the lab found no cancer in the nodes checked.</li>
<li><strong>M describes distant spread.</strong> Scans may be reported separately. A missing M doesn’t mean M0.</li>
<li>The full stage can also depend on grade and the ER, PR and HER2 results.</li>
</ul>
</section>
</div>
<div id="moves" hidden><button type="button" id="prev">← Back</button><button type="button" id="next"></button></div>
</div>
</div>

<div class="credits">
<h2>Where this information comes from</h2>
<p>Eva cross-referenced this guide with information from the <strong>National Cancer Institute</strong> and <strong>Breast Cancer Network Australia</strong>.</p>
<p>Eva created the sample results. They are fictional.</p>
<details><summary>Information taken from 6 resources</summary>
<h3>Breast Cancer Network Australia</h3>
<ul>
<li><a href="https://www.bcna.org.au/resources/screening-and-diagnosis/waiting-for-breast-cancer-test-results-or-diagnosis/understand-your-pathology-report/">Understand your pathology report</a> — biopsy and surgery reports, tumour size, grade, lymph nodes, margins and test results.</li>
</ul>
<h3>National Cancer Institute</h3>
<ul>
<li><a href="https://www.cancer.gov/about-cancer/diagnosis-staging/diagnosis/pathology-reports-fact-sheet">Surgical pathology reports</a> — tissue samples, diagnosis and surgical margins.</li>
<li><a href="https://www.cancer.gov/types/breast/diagnosis/breast-cancer-biomarker-tests">Breast cancer biomarkers</a> — ER, PR, HER2, triple-negative breast cancer and Ki-67.</li>
<li><a href="https://www.cancer.gov/types/breast/breast-cancer-types">Breast cancer types</a> — invasive ductal cancer and DCIS.</li>
<li><a href="https://www.cancer.gov/types/breast/stages">Breast cancer stages</a> — grade, stage and the TNM system.</li>
<li><a href="https://www.cancer.gov/types/breast/hp/breast-treatment-pdq">Breast cancer treatment (PDQ)</a> — HER2 test scores and the size range for T1c. Written for health professionals.</li>
</ul></details></div>
<script src="../../pathology.js" defer></script>
