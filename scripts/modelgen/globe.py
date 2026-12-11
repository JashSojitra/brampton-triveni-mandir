"""Paint the equirectangular texture for the intro globe from a real land mask.

Usage: python3 globe.py public/img/globe.webp
Land is a warm sand-to-green tone, the ocean deep Ganga blue, with a soft coastline glow.
"""
import sys
import numpy as np
import cv2
from global_land_mask import globe

W, H = 2048, 1024
lat = np.linspace(90, -90, H)
lon = np.linspace(-180, 180, W, endpoint=False)
LON, LAT = np.meshgrid(lon, lat)
land = globe.is_land(LAT, LON).astype(np.uint8)

# soften the coast a little, then build colour layers
soft = cv2.GaussianBlur(land.astype(np.float32), (0, 0), 1.2)
coast = cv2.GaussianBlur(land.astype(np.float32), (0, 0), 6.0)

ocean_deep = np.array([0x2B, 0x6F, 0x8C], np.float32)[::-1] / 255  # BGR
ocean_light = np.array([0x3E, 0x94, 0xB8], np.float32)[::-1] / 255
sand = np.array([0xE9, 0xD3, 0x9A], np.float32)[::-1] / 255
leaf = np.array([0x8C, 0xA4, 0x3E], np.float32)[::-1] / 255
ice = np.array([0xF4, 0xF1, 0xE6], np.float32)[::-1] / 255

t = (np.abs(LAT) / 90.0)[..., None]
ocean = ocean_deep * (1 - coast[..., None] * 0.6) + ocean_light * (coast[..., None] * 0.6)
# land: greener near the tropics, sandier in dry belts, ice at the poles
belt = np.clip(1 - np.abs(np.abs(LAT) - 25) / 15, 0, 1)[..., None]
landc = leaf * (1 - belt * 0.55) + sand * belt * 0.55
landc = landc * (1 - np.clip((t - 0.72) * 5, 0, 1)) + ice * np.clip((t - 0.72) * 5, 0, 1)
noise = cv2.GaussianBlur(np.random.default_rng(3).random((H, W)).astype(np.float32), (0, 0), 3)
landc = landc * (0.9 + 0.2 * noise[..., None])

img = ocean * (1 - soft[..., None]) + landc * soft[..., None]
cv2.imwrite(sys.argv[1] if len(sys.argv) > 1 else "globe.webp", np.clip(img * 255, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])
print("wrote", sys.argv[1] if len(sys.argv) > 1 else "globe.webp")
