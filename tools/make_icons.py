"""Draws the app icons (navy sky, gold moon, two blue tide waves) as PNGs. No dependencies."""
import math, struct, zlib, sys

NAVY, BLUE, LIGHT, GOLD = (13, 26, 61), (31, 79, 209), (109, 155, 255), (242, 193, 78)

def color_at(x, y, safe):
    # x, y in 0..1. `safe` shrinks the art into the middle for maskable icons.
    u = 0.5 + (x - 0.5) / safe
    v = 0.5 + (y - 0.5) / safe
    if (u - 0.68) ** 2 + (v - 0.30) ** 2 < 0.115 ** 2:
        return GOLD
    if v > 0.60 + 0.07 * math.sin(2 * math.pi * (u * 1.15 + 0.10)):
        return BLUE
    if v > 0.50 + 0.07 * math.sin(2 * math.pi * (u * 1.15 + 0.35)):
        return LIGHT
    return NAVY

def png(path, size, safe=1.0, round_corners=False):
    rows, ss = [], 3
    r = 0.18 * size
    for py in range(size):
        row = bytearray([0])
        for px in range(size):
            acc = [0, 0, 0]
            for sy in range(ss):
                for sx in range(ss):
                    c = color_at((px + (sx + 0.5) / ss) / size, (py + (sy + 0.5) / ss) / size, safe)
                    acc[0] += c[0]; acc[1] += c[1]; acc[2] += c[2]
            n = ss * ss
            a = 255
            if round_corners:
                cx = min(max(px + 0.5, r), size - r); cy = min(max(py + 0.5, r), size - r)
                d = math.hypot(px + 0.5 - cx, py + 0.5 - cy)
                a = int(255 * min(1, max(0, r - d + 0.5)))
            row += bytes([acc[0] // n, acc[1] // n, acc[2] // n, a])
        rows.append(bytes(row))
    raw = zlib.compress(b"".join(rows), 9)
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
                + chunk(b"IDAT", raw) + chunk(b"IEND", b""))

out = sys.argv[1] if len(sys.argv) > 1 else "docs/icons"
png(f"{out}/icon-192.png", 192, round_corners=True)
png(f"{out}/icon-512.png", 512, round_corners=True)
png(f"{out}/maskable-512.png", 512, safe=0.8)
png(f"{out}/apple-touch-icon.png", 180)
png(f"{out}/favicon-32.png", 32, round_corners=True)
print("icons written to", out)
