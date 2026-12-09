# Verified provider information

Reviewed 2026-12-09 from official pages:

- [Open-Meteo forecast](https://open-meteo.com/en/docs): forecast up to 16 days, daily variables, timezone=auto, current model-based conditions.
- [Historical weather](https://open-meteo.com/en/docs/historical-weather-api): data from 1940; ERA5/ERA5-Land have a five-day delay; newer IFS data has different availability.
- [Geocoding](https://open-meteo.com/en/docs/geocoding-api): city or postal code search, multiple results, GeoNames coverage.
- [Google Gemini generateContent](https://ai.google.dev/api/generate-content): server-side generateContent request contract.
- [PM Accelerator](https://www.pmaccelerator.io/): training, AI product management, mentoring and career services; Dr. Nancy Li as head coach.

Implementation uses a conservative five-day archive cutoff, with forecast data for the recent interval. Historical and forecast values can differ because they represent different models/products. UTC defines the application date availability boundary; API responses and displayed weather timestamps use the selected location's timezone.

A date range crossing the cutoff is split into two calls, preserving the complete raw response from each and its source URL. Returned daily dates and array lengths are checked. The invalid daily variable 'time' in the earlier implementation was removed: time is automatically included in provider responses.

Historical weather is reanalysis. Forecast and current data are model-derived. These must not be presented as official severe-weather alerts or direct station measurements. The UI labels current data accordingly.

The 31-day request cap is an application policy. Full historical coverage from 1940 is accessible in separate requests. Postal codes may be ambiguous or absent; users must select a suggestion or use coordinates.

