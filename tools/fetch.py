import json, urllib.request, sys
ids = "9449424 9449880 9447130 9446484 9444900 9443090 9441102 9440910 9439040 9437540 9435380 9432780 9431647 9419750 9418767 9416841 9415020 9414290 9414750 9413450 9412110 9411340 9410840 9410660 9410230 9410170".split()
B = "https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/"
def get(u):
    return json.load(urllib.request.urlopen(u, timeout=30))
# Friendlier names where the NOAA name hides the nearest town.
NAMES = {"9449424": "Cherry Point (Bellingham)"}
out = []
for i in ids:
    try:
        meta = get(B + i + ".json")["stations"][0]
        h = get(B + i + "/harcon.json?units=english")["HarmonicConstituents"]
        d = {x["name"]: x["value"] for x in get(B + i + "/datums.json?units=english")["datums"]}
        out.append(dict(id=i, name=NAMES.get(i, meta["name"]), state=meta["state"], lat=meta["lat"], lng=meta["lng"],
            msl=d.get("MSL"), mllw=d.get("MLLW"), mhhw=d.get("MHHW"),
            h=[[c["name"], c["amplitude"], c["phase_GMT"], c["speed"]] for c in h if c["amplitude"] > 0]))
        print(i, meta["name"], meta["state"], len(out[-1]["h"]), d.get("MSL"), d.get("MLLW"), file=sys.stderr)
    except Exception as e:
        print("FAIL", i, e, file=sys.stderr)
json.dump(out, open("data/stations.json", "w"))
