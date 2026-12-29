"""Public screening invitation. No registry hospital is inferred from this contact."""
def publish_enquiry(root,page):
    path='/studies/nct06253130/'
    source='https://canopycr.com.au/studies/current-upcoming/current/advanced-ovarian-cancer-and-metastatic-breast-cancer/'
    page(path,'EIK1003 (IMP1734) breast cancer screening in NSW | Eva',
        'Canopy Clinical Research invites enquiries for a HER2-negative metastatic breast cancer study. Check gene changes and ask where visits take place.',
        'EIK1003 for HER2-negative metastatic breast cancer',
        f"""<p><strong>Screening enquiries · Northern Beaches, NSW</strong></p>
        <p>Canopy Clinical Research is inviting enquiries about the breast cancer group of this study. Its first step is a phone call. Ask where treatment and visits would take place before making travel plans.</p>
        <a class="cta" href="{source}">Contact Canopy’s oncology team ↗</a>
        <h2>Who can ask about the study?</h2><p>Adults with HER2-negative breast cancer that has spread and certain changes in genes that help repair DNA. These changes may be inherited or found in the tumour. Previous treatments also matter.</p>
        <h2>What does the study test?</h2><p>Researchers are studying the safety and dose of EIK1003, also called IMP1734. The medicine blocks a protein called PARP1. This early study includes several cancers.</p>
        <h2>What should I ask my oncologist?</h2><p>Does my genetic test result match this study, and would my earlier treatments affect screening?</p>
        <p><a href="/trial.html?id=NCT06253130">Review study requirements and save →</a></p>
        <p>Study NCT06253130 · <a href="{source}">Canopy screening information</a> · <a href="https://canopycr.com.au/locations/northern-beaches/">Northern Beaches listing</a> · Checked 29 December 2026.</p>""")
    for f in ['studies/nsw','studies']:
        p=root/f/'index.html'
        p.write_text(p.read_text().replace('</main>',f'<h2>Screening enquiries in NSW</h2><p><a href="{path}">EIK1003 for HER2-negative metastatic breast cancer</a> · Canopy Clinical Research, Northern Beaches</p></main>',1))
