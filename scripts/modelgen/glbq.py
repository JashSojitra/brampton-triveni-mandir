"""Write meshes to a compact GLB using KHR_mesh_quantization (int16 positions, int8 normals, uint8 colours)."""
import json
import struct
import numpy as np


def write(path, meshes):
    """meshes: list of (name, vertices Nx3 float, faces Mx3 int, colours Nx3 float 0..1 linear)."""
    bin_parts, views, accessors, gmeshes, nodes = [], [], [], [], []
    offset = 0

    def add(data, target=None):
        nonlocal offset
        b = data.tobytes()
        pad = (-len(b)) % 4
        bin_parts.append(b + b"\0" * pad)
        v = {"buffer": 0, "byteOffset": offset, "byteLength": len(b)}
        if target:
            v["target"] = target
        views.append(v)
        offset += len(b) + pad
        return len(views) - 1

    for name, v, f, col in meshes:
        v = np.asarray(v, np.float64)
        lo, hi = v.min(0), v.max(0)
        centre = (lo + hi) / 2
        half = np.maximum((hi - lo) / 2, 1e-6).max()
        q = np.round((v - centre) / half * 32767).astype(np.int16)
        q4 = np.zeros((len(q), 4), np.int16)
        q4[:, :3] = q
        # vertex normals
        fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
        vn = np.zeros_like(v)
        for k in range(3):
            np.add.at(vn, f[:, k], fn)
        vn /= np.maximum(np.linalg.norm(vn, axis=1, keepdims=True), 1e-9)
        n4 = np.zeros((len(v), 4), np.int8)
        n4[:, :3] = np.round(vn * 127).astype(np.int8)
        c4 = np.full((len(v), 4), 255, np.uint8)
        c4[:, :3] = np.round(np.clip(col, 0, 1) * 255).astype(np.uint8)
        idx = f.astype(np.uint16 if len(v) < 65535 else np.uint32).ravel()

        pv = add(q4, 34962)
        views[pv]["byteStride"] = 8
        accessors.append({"bufferView": pv, "componentType": 5122, "normalized": True, "count": len(v), "type": "VEC3",
                          "min": [-1, -1, -1], "max": [1, 1, 1]})
        pa = len(accessors) - 1
        nv = add(n4, 34962)
        views[nv]["byteStride"] = 4
        accessors.append({"bufferView": nv, "componentType": 5120, "normalized": True, "count": len(v), "type": "VEC3"})
        na = len(accessors) - 1
        cv = add(c4, 34962)
        accessors.append({"bufferView": cv, "componentType": 5121, "normalized": True, "count": len(v), "type": "VEC4"})
        ca = len(accessors) - 1
        iv = add(idx, 34963)
        accessors.append({"bufferView": iv, "componentType": 5123 if idx.dtype == np.uint16 else 5125, "count": int(idx.size), "type": "SCALAR"})
        ia = len(accessors) - 1
        gmeshes.append({"name": name, "primitives": [{"attributes": {"POSITION": pa, "NORMAL": na, "COLOR_0": ca}, "indices": ia}]})
        # the node scale and translation undo the quantization
        nodes.append({"name": name, "mesh": len(gmeshes) - 1, "translation": centre.tolist(), "scale": [half, half, half]})

    gltf = {
        "asset": {"version": "2.0"},
        "extensionsUsed": ["KHR_mesh_quantization"],
        "extensionsRequired": ["KHR_mesh_quantization"],
        "scene": 0,
        "scenes": [{"nodes": list(range(len(nodes)))}],
        "nodes": nodes,
        "meshes": gmeshes,
        "accessors": accessors,
        "bufferViews": views,
        "buffers": [{"byteLength": offset}],
    }
    js = json.dumps(gltf, separators=(",", ":")).encode()
    js += b" " * ((-len(js)) % 4)
    binary = b"".join(bin_parts)
    total = 12 + 8 + len(js) + 8 + len(binary)
    with open(path, "wb") as fh:
        fh.write(struct.pack("<III", 0x46546C67, 2, total))
        fh.write(struct.pack("<II", len(js), 0x4E4F534A) + js)
        fh.write(struct.pack("<II", len(binary), 0x004E4942) + binary)
