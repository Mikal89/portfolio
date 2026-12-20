# Splits the real NIO route screen into a base and its route, so the route can be drawn on.
# The review annotation (a thin red line across the export) is patched from the same map.
import subprocess
import numpy as np

W, H = 2880, 1778

def read(path, w, h, fmt="rgb24", n=3):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo", "-pix_fmt", fmt, "-"])
    return np.frombuffer(raw, np.uint8).reshape(h, w, n).copy()

def write(path, a):
    h, w, n = a.shape
    fmt = "rgba" if n == 4 else "rgb24"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", fmt, "-s", f"{w}x{h}", "-i", "-", "-frames:v", "1", path], input=a.tobytes(), check=True)

def grow(m, r):
    out = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            out |= np.roll(np.roll(m, dy, 0), dx, 1)
    return out

route = read("public/nio/route.png", W, H)
plate = read("public/nio/plate.png", 2880, 1800)[:H]
c = route.astype(int)

red = (c[..., 0] > 200) & (c[..., 1] < 110) & (c[..., 2] < 110)
rows = np.where(red[:, 1950:2600].sum(1) > 200)[0]
y0, y1 = rows.min() - 4, rows.max() + 5
dots = np.where(red[y0 - 12:y1 + 12].any(0))[0]
x0 = dots[dots > 1000].min() - 4
CARD = 1856  # right edge of the options card

def heal(a, top, bottom, left, right):
    # Blends the rows above and below across the gap.
    up, down = a[top - 1, left:right].astype(float), a[bottom, left:right].astype(float)
    for y in range(top, bottom):
        k = (y - top + 1) / (bottom - top + 1)
        a[y, left:right] = (up * (1 - k) + down * k).astype(np.uint8)

heal(route, y0 - 10, y1 + 10, x0, x0 + 34)
heal(route, y0 + 2, y1 - 2, x0 + 34, CARD + 30)
route[y0:y1, CARD + 30:] = plate[y0:y1, CARD + 30:]

green = (c[..., 0] < 90) & (c[..., 1] > 95) & (c[..., 1] < 165) & (c[..., 2] < 110)
green[:812] = False
green[:, :1400] = False
green[:, 2674:] = False
wide = grow(green, 4)
base = route.copy()
base[wide] = plate[wide]
write("public/nio/route-base.png", base)
write("public/nio/route-line.png", np.dstack([route, (grow(green, 1) * 255).astype(np.uint8)]))
print("route split; patched rows", y0, y1, "from x", x0)
