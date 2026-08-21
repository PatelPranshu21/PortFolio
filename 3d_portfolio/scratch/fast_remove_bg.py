import os
import time
from PIL import Image, ImageFilter

IMAGES_DIR = r"d:\pp\3d_portfolio\public\images"
TOTAL_FRAMES = 240
W, H = 1920, 1080

print(f"Building master bounding box mask for {W}x{H}...")
t0 = time.time()

# Pre-build spatial bounding box mask ONCE for all 240 frames
bbox_mask = Image.new('L', (W, H), 0)
for y in range(H):
    for x in range(W):
        if y < 140 or x < 760 or x > 1160:
            pass
        elif y < 450 and (x < 810 or x > 1110):
            pass
        elif y >= 450 and (x < 740 or x > 1180):
            pass
        else:
            bbox_mask.putpixel((x, y), 255)

print(f"Master mask built in {time.time() - t0:.2f} seconds.")
print(f"Converting studio background to pure #000000 black across all {TOTAL_FRAMES} frames...")

black_bg = Image.new('L', (W, H), 0)
pure_black = Image.new('RGB', (W, H), (0, 0, 0))

processed_count = 0
for i in range(1, TOTAL_FRAMES + 1):
    fname = f"ezgif-frame-{i:03d}.jpg"
    fpath = os.path.join(IMAGES_DIR, fname)
    
    if not os.path.exists(fpath):
        continue
        
    img = Image.open(fpath).convert('RGB')
    gray = img.convert('L')
    
    # Vectorized point threshold: pixels <= 44 are studio background candidates
    bg_region = gray.point(lambda p: 0 if p <= 44 else 255)
    
    # Combine with spatial bounding box
    mask = Image.composite(bg_region, black_bg, bbox_mask)
    mask_smoothed = mask.filter(ImageFilter.GaussianBlur(radius=2))
    
    # Composite subject onto pure black
    result = Image.new('RGB', (W, H), (0, 0, 0))
    result.paste(img, (0, 0), mask_smoothed)
    
    result.save(fpath, format='JPEG', quality=93, optimize=True)
    processed_count += 1
    
    if i % 40 == 0 or i == 1 or i == TOTAL_FRAMES:
        print(f"  Processed frame {i}/{TOTAL_FRAMES}: {fname}")

elapsed = time.time() - t0
print(f"\nSUCCESS: Converted studio background to pure black on {processed_count} frames in {elapsed:.2f} seconds!")
