"""Downloads what tools/check_sub.js needs: a few subordinate stations, their reference stations,
and NOAA's own December 2026 highs and lows for them."""
import json, urllib.request, os
B = "https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/"
P = ("https://api.tidesandcurrents.noaa.gov/api/prod/datagetter?product=predictions&application=tide_check"
     "&begin_date=20261201&end_date=20261231&datum=MLLW&time_zone=gmt&units=english&interval=hilo&format=json&station=")
get = lambda u: json.load(urllib.request.urlopen(u, timeout=60))
def harmonic(i):
    d = {x["name"]: x["value"] for x in get(B + i + "/datums.json?units=english")["datums"]}
    return dict(id=i, msl=d["MSL"], mllw=d["MLLW"],
                h=[[c["name"], c["amplitude"], c["phase_GMT"]] for c in get(B + i + "/harcon.json?units=english")["HarmonicConstituents"] if c["amplitude"] > 0])
out = {}
for i in ["9449211", "9448794", "9446969", "9414881", "9450369", "8724517", "8575787", "8663101"]:
    o = get(B + i + "/tidepredoffsets.json")
    rec = dict(id=i, ref=harmonic(o["refStationId"]), sub=dict(type=o["heightAdjustedType"],
          hh=o["heightOffsetHighTide"], hl=o["heightOffsetLowTide"], th=o["timeOffsetHighTide"], tl=o["timeOffsetLowTide"]))
    out[i] = dict(rec=rec, noaa=get(P + i)["predictions"])
json.dump(out, open("data/noaa-check/subordinate.json", "w"))
print("saved", len(out))
