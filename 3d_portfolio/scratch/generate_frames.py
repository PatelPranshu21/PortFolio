import os
import math
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageOps

# Source photo path
SRC_PATH = r"C:\Users\Jekson Engineers\.gemini\antigravity-ide\brain\4ad47c63-af8b-4059-8b59-db2e1dcb13d3\.user_uploaded\media_1787298383555.jpg"
OUT_DIR = r"d:\pp\3d_portfolio\generated-frames"

os.makedirs(OUT_DIR, exist_ok=True)

# 1. Load & Crop Original Portrait
raw_img = Image.open(SRC_PATH)

# Clean crop: remove top/bottom borders (photo content is from y=74 to y=1020)
photo = raw_img.crop((0, 74, 478, 1020)).convert('RGBA')
pw, ph = photo.size

# 2. Build Smooth Edge Feathering Mask
mask = Image.new('L', (pw, ph), 255)
for y in range(ph):
    for x in range(pw):
        dist_x = min(x, pw - 1 - x) / float(pw * 0.18)
        dist_y_top = y / float(ph * 0.08)
        dist_y_bot = (ph - 1 - y) / float(ph * 0.15)
        
        factor = max(0.0, min(1.0, dist_x, dist_y_top, dist_y_bot))
        alpha = int(255 * (factor ** 1.5))
        mask.putpixel((x, y), alpha)

mask = mask.filter(ImageFilter.GaussianBlur(radius=6))

# Helper: Solve 8x8 matrix for 4-point perspective transformation
def solve_8x8(A, B):
    M = [A[k] + [B[k]] for k in range(8)]
    for k in range(8):
        max_row = max(range(k, 8), key=lambda r: abs(M[r][k]))
        M[k], M[max_row] = M[max_row], M[k]
        pivot = M[k][k]
        if abs(pivot) < 1e-9:
            pivot = 1e-9
        for j in range(k, 9):
            M[k][j] /= pivot
        for r in range(8):
            if r != k:
                factor = M[r][k]
                for j in range(k, 9):
                    M[r][j] -= factor * M[k][j]
    return [M[k][8] for k in range(8)]

def get_perspective_coeffs(src_pts, dst_pts):
    # Maps dst -> src for PIL transform
    A = []
    B = []
    for (x, y), (u, v) in zip(dst_pts, src_pts):
        A.append([x, y, 1, 0, 0, 0, -u*x, -u*y])
        B.append(u)
        A.append([0, 0, 0, x, y, 1, -v*x, -v*y])
        B.append(v)
    return solve_8x8(A, B)

# Base dimensions
CANVAS_W, CANVAS_H = 1920, 1080
TARGET_H_BASE = 840
TARGET_W_BASE = int(pw * (TARGET_H_BASE / float(ph)))

TOTAL_FRAMES = 240

print(f"Starting generation of {TOTAL_FRAMES} frames...")

for i in range(TOTAL_FRAMES):
    # Progress from 0.0 to 1.0
    u = i / float(TOTAL_FRAMES - 1)
    
    # Motion Curves (Smooth sinusoidal 2.5D arc)
    # Loop harmony: sin(2*pi*u) starts and ends at 0
    sin_loop = math.sin(2 * math.pi * u)
    cos_loop = (1.0 - math.cos(2 * math.pi * u)) / 2.0  # 0 -> 1 -> 0
    
    # 1. Scale / Zoom (1.0 to 1.06)
    scale_factor = 1.0 + 0.065 * cos_loop
    
    # 2. Rotation / Roll (-1.2 deg to +1.2 deg)
    rot_angle = 1.2 * sin_loop
    
    # 3. Lateral & Vertical Panning
    dx_subject = 22.0 * sin_loop
    dy_subject = -14.0 * cos_loop
    
    # 4. Parallax Background Shift (Moves oppositely/faster)
    dx_bg = -45.0 * sin_loop
    dy_bg = 15.0 * cos_loop
    
    # 5. Lighting / Brightness modulation (0.98 to 1.04)
    brightness_factor = 1.0 + 0.03 * sin_loop
    
    # --- RENDER BACKGROUND LAYER ---
    bg = Image.new('RGB', (CANVAS_W, CANVAS_H), (2, 2, 3))
    
    # Ambient radial blue glow behind subject
    glow = Image.new('RGBA', (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    g_draw = ImageDraw.Draw(glow)
    
    glow_center_x = (CANVAS_W // 2) + int(dx_bg)
    glow_center_y = (CANVAS_H // 2) + int(dy_bg)
    glow_radius_x = 480
    glow_radius_y = 420
    
    # Blue glow with intensity variation
    glow_alpha = int(90 + 35 * cos_loop)
    g_draw.ellipse(
        [
            glow_center_x - glow_radius_x, glow_center_y - glow_radius_y,
            glow_center_x + glow_radius_x, glow_center_y + glow_radius_y
        ],
        fill=(15, 65, 140, glow_alpha)
    )
    glow = glow.filter(ImageFilter.GaussianBlur(radius=110))
    bg.paste(glow, (0, 0), glow)
    
    # Subtle futuristic grid background pattern
    grid = Image.new('RGBA', (CANVAS_W, CANVAS_H), (0, 0, 0, 0))
    grid_draw = ImageDraw.Draw(grid)
    grid_size = 50
    offset_grid_x = int(dx_bg * 0.5) % grid_size
    offset_grid_y = int(dy_bg * 0.5) % grid_size
    
    for gx in range(offset_grid_x, CANVAS_W, grid_size):
        grid_draw.line([(gx, 0), (gx, CANVAS_H)], fill=(255, 255, 255, 6))
    for gy in range(offset_grid_y, CANVAS_H, grid_size):
        grid_draw.line([(0, gy), (CANVAS_W, gy)], fill=(255, 255, 255, 6))
        
    bg.paste(grid, (0, 0), grid)
    
    # --- PROCESS SUBJECT LAYER ---
    # Rescale subject based on depth zoom
    cur_h = int(TARGET_H_BASE * scale_factor)
    cur_w = int(TARGET_W_BASE * scale_factor)
    
    p_resized = photo.resize((cur_w, cur_h), Image.Resampling.LANCZOS)
    m_resized = mask.resize((cur_w, cur_h), Image.Resampling.LANCZOS)
    
    # Subtle brightness adjustment for specular light shift
    if abs(brightness_factor - 1.0) > 0.001:
        enhancer = ImageEnhance.Brightness(p_resized)
        p_resized = enhancer.enhance(brightness_factor)
        
    # 2.5D Perspective Warp (Trapezoidal tilt when panning)
    tilt_amount = sin_loop * 6.0  # pixel delta for trapezoid
    if abs(tilt_amount) > 0.1:
        # Define warped corners for destination
        dst_corners = [
            (0, int(tilt_amount if tilt_amount > 0 else 0)),
            (cur_w, int(-tilt_amount if tilt_amount < 0 else 0)),
            (cur_w, cur_h - int(-tilt_amount if tilt_amount < 0 else 0)),
            (0, cur_h - int(tilt_amount if tilt_amount > 0 else 0))
        ]
        src_corners = [(0, 0), (cur_w, 0), (cur_w, cur_h), (0, cur_h)]
        
        coeffs = get_perspective_coeffs(src_corners, dst_corners)
        p_resized = p_resized.transform((cur_w, cur_h), Image.PERSPECTIVE, coeffs, Image.Resampling.BICUBIC)
        m_resized = m_resized.transform((cur_w, cur_h), Image.PERSPECTIVE, coeffs, Image.Resampling.BICUBIC)
        
    # Subtle rotation
    if abs(rot_angle) > 0.05:
        p_resized = p_resized.rotate(rot_angle, resample=Image.Resampling.BICUBIC, expand=False)
        m_resized = m_resized.rotate(rot_angle, resample=Image.Resampling.BICUBIC, expand=False)
        
    # Composite Subject onto Canvas
    pos_x = (CANVAS_W - cur_w) // 2 + int(dx_subject)
    pos_y = (CANVAS_H - cur_h) // 2 + 30 + int(dy_subject)
    
    bg.paste(p_resized, (pos_x, pos_y), m_resized)
    
    # Save optimized JPEG frame
    frame_filename = f"ezgif-frame-{(i + 1):03d}.jpg"
    frame_path = os.path.join(OUT_DIR, frame_filename)
    bg.save(frame_path, format='JPEG', quality=85, optimize=True)
    
    if (i + 1) % 40 == 0 or i == 0 or i == TOTAL_FRAMES - 1:
        print(f"  Frame {i+1}/{TOTAL_FRAMES} saved: {frame_filename} ({os.path.getsize(frame_path)} bytes)")

print("\nAll 240 frames generated successfully in generated-frames/")
