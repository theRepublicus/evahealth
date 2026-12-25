# Screening location snapshot
Fetch public directories to a temporary folder. Keep source downloads outside the web root. Run python scripts/screen_sites.py FOLDER from the project root with BeautifulSoup installed. Check coordinates, service classifications, duplicate sites, restricted bookings, moves, temporary closures and dated van stops against source pages before changing the asOf date and screening review date. Recheck manually maintained locality entries separately. Never infer current van availability from membership in a directory.

- www.breastscreen.nsw.gov.au.locations https://www.breastscreen.nsw.gov.au/api/search/locations
- www.breastscreen.org.au.json https://www.breastscreen.org.au/locations/json
- qcsv https://www.breastscreen.qld.gov.au/_media/data/BSQ-service-locations.csv
- saloc https://www.breastscreen.sa.gov.au/api/locations
- wa https://www.breastscreen.health.wa.gov.au/Waiting-times
- geozip https://download.geonames.org/export/zip/AU.zip

Manual locations from BreastScreen WA screening locations, BreastScreen ACT (Canberra Health Services), NT Government BreastScreenNT and health.gov.au BreastScreen Tasmania. WA mobile points are town centres. GeoNames AU locality and postcode-centre data adapted under CC BY 4.0. Basemap supplied by Geoscience Australia. Never commit patient search data.
