"""Render the existing mountain/sun icon into deterministic opaque PNGs (stdlib only)."""
from pathlib import Path
import struct,zlib,math
root=Path(__file__).resolve().parents[1]/'assets'
def chunk(tag,data):
    return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data)&0xffffffff)
def inside(x,y,points):
    return sum((y<a[1])!=(y<b[1]) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0] for a,b in zip(points,points[1:]+points[:1]))%2
def pixel(x,y):
    if inside(x,y,[(188,194),(224,139),(263,195),(239,184),(224,203),(209,184)]): return (212,230,236)
    if inside(x,y,[(70,375),(224,139),(334,295),(387,233),(452,375)]): return (255,255,255)
    if (x-338)**2+(y-159)**2<=52**2: return (246,188,88)
    return (36,83,107)
for name,n,scale in [('icon-192.png',192,1),('icon-512.png',512,1),('icon-maskable-512.png',512,.72),('apple-touch-icon.png',180,1)]:
    raw=bytearray()
    for y in range(n):
        raw.append(0)
        for x in range(n):
            c=pixel(((x+.5)*512/n-256)/scale+256,((y+.5)*512/n-256)/scale+256)
            raw.extend(c)
    (root/name).write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',n,n,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b''))
