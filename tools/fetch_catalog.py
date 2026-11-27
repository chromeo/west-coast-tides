"""Downloads NOAA's list of tide prediction stations into data/catalog.json.

Keeps US states and territories. Each row: [id, name, state, lat, lng, ref, tz]
- ref is "" for a station with its own harmonic constants, or the reference station's ID for a
  subordinate station (predicted from the reference station with time and height corrections).
- tz is an IANA time zone, worked out from the state and NOAA's time zone correction.
"""
import json, re, urllib.request

B = "https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type="
get = lambda u: json.load(urllib.request.urlopen(u, timeout=60))["stations"]
harcon = {s["id"] for s in get(B + "harcon")}
rows = get(B + "tidepredictions")

BY_CORR = {-5: "America/New_York", -6: "America/Chicago", -8: "America/Los_Angeles"}

def zone(state, corr):
    if state == "AK": return "America/Anchorage" if corr == -9 else "America/Adak"
    if state == "HI": return "Pacific/Honolulu"
    if state == "AS": return "Pacific/Pago_Pago"
    if state == "GU": return "Pacific/Guam"
    if state in ("PR", "VI"): return "America/Puerto_Rico"
    if state == "TX": return "America/Chicago"
    return BY_CORR.get(corr)

out, skipped = [], 0
for s in rows:
    st, tz = s.get("state") or "", zone(s.get("state") or "", s.get("timezonecorr"))
    harmonic = s["type"] == "R" and s["id"] in harcon
    subordinate = s["type"] == "S" and s.get("reference_id")
    if not st or not tz or not (harmonic or subordinate):
        skipped += 1
        continue
    name = s["name"].strip()
    # Some NOAA names are partly in capitals ("SEATTLE (Madison St.)").
    name = re.sub(r"\b[A-Z]{3,}\b", lambda m: m.group(0).capitalize(), name)
    out.append([s["id"], name, st, round(s["lat"], 4), round(s["lng"], 4),
                "" if harmonic else s["reference_id"], tz])
out.sort(key=lambda r: (r[2], -r[3]))
json.dump(out, open("data/catalog.json", "w"), separators=(",", ":"))
print(len(out), "stations,", skipped, "skipped (outside the US or no usable data)")
