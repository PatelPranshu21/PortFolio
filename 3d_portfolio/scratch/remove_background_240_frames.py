import os
import time
from PIL import Image, ImageDraw, ImageFilter

IMAGES_DIR = r"d:\pp\3d_portfolio\public\images"
TOTAL_FRAMES = 240

print(f"Starting background removal (converting studio backdrop to pure #000000 black) for {TOTAL_FRAMES} frames...")
start_time = time.time()

for i in range(1, TOTAL_FRAMES + 1):
    fname = f"ezgif-frame-{i:03d}.jpg"
    fpath = os.path.join(IMAGES_DIR, fname)
    
    if not os.path.exists(fpath):
        print(f"Warning: {fname} not found!")
        continue
        
    img = Image.open(fpath).convert('RGB')
    w, h = img.size
    
    # Create mask initialized to 255 (subject)
    mask = Image.new('L', (w, h), 255)
    pixels = img.load()
    
    # Process pixels for studio background removal
    for y in range(h):
        for x in range(w):
            r, g, b = pixels[x, y]
            max_val = max(r, g, b)
            
            # Studio backdrop threshold check
            # Outer black pillars or dark studio wall
            if max_val <= 44:
                # Studio background region (outside inner subject torso/face)
                # Outer sides or top area above hair
                if y < 140 or x < 760 or x > 1160:
                    mask.putpixel((x, y), 0)
                elif y < 450 and (x < 810 or x > 1110):
                    mask.putpixel((x, y), 0)
                elif y >= 450 and (x < 740 or x > 1180):
                    mask.putpixel((x, y), 0)

    # Smooth mask edges slightly for clean antialiasing
    mask_smoothed = mask.filter(ImageFilter.GaussianBlur(radius=2.5))
    
    # Composite onto pure black (0, 0, 0)
    black_canvas = Image.new('RGB', (w, h), (0, 0, 0))
    black_canvas.paste(img, (0, 0), mask_smoothed)
    
    # Overwrite frame
    black_canvas.save(fpath, format='JPEG', quality=92, optimize=True)
    
    if i % 40 == 0 or i == 1 or i == TOTAL_FRAMES:
        print(f"  Processed frame {i}/{TOTAL_FRAMES}: {fname}")

elapsed = time.time() - start_time
print(f"\nCompleted background removal for all {TOTAL_FRAMES} frames in {elapsed:.2f} seconds!")
