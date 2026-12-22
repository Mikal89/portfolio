#!/usr/bin/env python3
"""python3 mend.py <composition> <video.mp4> [extra frames, e.g. 198-250,418-520] [--check]
Chrome now and then hands Remotion a frame in which one tile of the picture is repeated across it,
or an empty page. This finds those frames, renders them again on their own, and puts them back.
Extra frames are rendered again too, for a small change to a finished film."""
import subprocess, sys, tempfile, pathlib, numpy as np
FPS = 60
def size(f):
    w, h, p = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height,pix_fmt", "-of", "csv=p=0", f], capture_output=True, text=True).stdout.strip().split(",")[:3]
    return int(w), int(h), p
def broken(y, w):
    """y: luma. The repeated tile is 756 x 413, so a broken frame matches itself at that step and
    at no step beside it; an empty page has no contrast."""
    a = y[:900:4].astype(np.float32); b = y[:900, 1::8].astype(np.float32)
    if a[:, ::8].std() < 1.5: return True
    off = lambda p, q: float(np.minimum(np.abs(p - q), 12).mean())
    along = lambda s: off(a[:, :744:3], a[:, s : s + 744 : 3]); down = lambda s: off(b[:380:3], b[s : s + 380 : 3])
    return along(756) < 0.55 * along(740) and down(413) < 0.55 * down(398)
def frames(f):
    w, h, p = size(f); n = w * h * 3 // 2
    pipe = subprocess.Popen(["ffmpeg", "-v", "error", "-i", f, "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-"], stdout=subprocess.PIPE, bufsize=n)
    while True:
        b = pipe.stdout.read(n)
        if len(b) < n: break
        yield b
def find(f):
    w, h, _ = size(f); return [i for i, b in enumerate(frames(f)) if broken(np.frombuffer(b, np.uint8, w * h).reshape(h, w), w)]
def again(name, want, out, parts=3):
    jobs = []
    for i in range(parts):
        part = want[i::parts]
        if part: jobs.append(subprocess.Popen(["node", "render.mjs", name, "--stills", ",".join(f"{n / FPS:.4f}" for n in part), "--full", "--to", str(out)], cwd=pathlib.Path(__file__).parent, stdout=subprocess.DEVNULL))
    for j in jobs: j.wait()
def still(name, n, out, w, h):
    p = out / f"{name}-{f'{n / FPS:.4f}'.rjust(5, '0')}.png"
    return subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-vf", "scale=out_range=pc:out_color_matrix=bt601,format=yuvj420p", "-f", "rawvideo", "-"], capture_output=True).stdout
if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if a != "--check"]; name, f = args[:2]; w, h, _ = size(f); bad = find(f); print(name, "broken:", bad, flush=True)
    if "--check" in sys.argv: sys.exit(0)
    want = set(bad)
    for r in (args[2].split(",") if len(args) > 2 else []): a, _, b = r.partition("-"); want |= set(range(int(a), int(b or a) + 1))
    if not want: sys.exit(0)
    with tempfile.TemporaryDirectory() as d:
        out = pathlib.Path(d); new = {}; left = sorted(want)
        for _ in range(5):
            again(name, left, out)
            for n in left: new[n] = still(name, n, out, w, h)
            left = [n for n in left if len(new[n]) != w * h * 3 // 2 or broken(np.frombuffer(new[n], np.uint8, w * h).reshape(h, w), w)]
            if not left: break
        if left: sys.exit(f"still broken: {left}")
        tmp = str(pathlib.Path(f).with_suffix(".mended.mp4"))
        enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuvj420p", "-color_range", "pc", "-colorspace", "bt470bg", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "8", "-preset", "fast", "-pix_fmt", "yuvj420p", "-color_range", "pc", "-colorspace", "bt470bg", tmp], stdin=subprocess.PIPE)
        for i, b in enumerate(frames(f)): enc.stdin.write(new.get(i, b))
        enc.stdin.close(); enc.wait(); pathlib.Path(tmp).replace(f)
    print(name, "replaced", len(want), "now broken:", find(f))
