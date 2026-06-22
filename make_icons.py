from PIL import Image, ImageDraw

INK = (28, 43, 45, 255)       # #1C2B2D
CREAM = (245, 242, 233, 255)  # #F5F2E9
PRIMARY = (31, 111, 107, 255) # #1F6F6B

def make_icon(size, rounded=True, pad_ratio=0.18, bg=INK, fg=CREAM):
    scale = 4
    s = size * scale
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    radius = int(s * (0.22 if rounded else 0))
    d.rounded_rectangle([0, 0, s, s], radius=radius, fill=bg)

    pad = int(s * pad_ratio)
    x0, y0, x1, y1 = pad, pad, s - pad, s - pad
    stroke = max(2, int(s * 0.045))

    # Axis (L shape): vertical + horizontal, like the dashboard mark
    d.line([(x0, y0), (x0, y1)], fill=fg, width=stroke, joint='curve')
    d.line([(x0, y1), (x1, y1)], fill=fg, width=stroke, joint='curve')

    # Growth zigzag line (mirrors header SVG path 7,15 -> 11,10 -> 15,13 -> 20,6 roughly)
    w = x1 - x0
    h = y1 - y0
    pts = [
        (x0 + w * 0.12, y0 + h * 0.62),
        (x0 + w * 0.38, y0 + h * 0.30),
        (x0 + w * 0.58, y0 + h * 0.48),
        (x0 + w * 0.88, y0 + h * 0.10),
    ]
    d.line(pts, fill=PRIMARY, width=stroke, joint='curve')
    for p in pts:
        r = stroke * 0.9
        d.ellipse([p[0]-r, p[1]-r, p[0]+r, p[1]+r], fill=PRIMARY)

    img = img.resize((size, size), Image.LANCZOS)
    return img

for size, path in [
    (192, '/home/claude/efes-app/web/icons/icon-192.png'),
    (512, '/home/claude/efes-app/web/icons/icon-512.png'),
    (1024, '/home/claude/efes-app/electron/icon-1024.png'),
    (32, '/home/claude/efes-app/web/icons/favicon-32.png'),
]:
    make_icon(size).save(path)
    print('saved', path)

# maskable variant (full-bleed bg, safe zone padding) for Android adaptive icons
make_icon(512, rounded=False, pad_ratio=0.28).save('/home/claude/efes-app/web/icons/icon-512-maskable.png')
print('saved maskable')

# Windows .ico (multi-size)
base = make_icon(256)
base.save('/home/claude/efes-app/electron/icon.ico', sizes=[(16,16),(24,24),(32,32),(48,48),(64,64),(128,128),(256,256)])
print('saved icon.ico')
