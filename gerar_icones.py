#!/usr/bin/env python3
# Gera os ícones da extensão em PNG usando só bibliotecas padrão do Python

import os
import struct
import zlib

def make_png(size, color=(49, 130, 206)):
    """Cria um PNG quadrado simples com fundo colorido."""
    width = height = size

    # Cada pixel: RGBA
    img_data = []
    for y in range(height):
        row = b'\x00'  # filtro de linha (None)
        for x in range(width):
            r, g, b = color
            # Bordas arredondadas simuladas
            margin = size // 6
            corner = size // 4
            in_bounds = (
                margin < x < width - margin or
                margin < y < height - margin
            )
            if in_bounds:
                row += bytes([r, g, b, 255])
            else:
                row += bytes([0, 0, 0, 0])
        img_data.append(row)

    raw = b''.join(img_data)
    compressed = zlib.compress(raw)

    def chunk(name, data):
        c = name + data
        return struct.pack('>I', len(data)) + c + struct.pack('>I', zlib.crc32(c) & 0xffffffff)

    png = b'\x89PNG\r\n\x1a\n'
    png += chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0))
    png += chunk(b'IDAT', compressed)
    png += chunk(b'IEND', b'')
    return png

os.makedirs('icons', exist_ok=True)

for size in [16, 48, 128]:
    with open(f'icons/icon{size}.png', 'wb') as f:
        f.write(make_png(size))
    print(f'  Criado: icons/icon{size}.png')

print('Ícones gerados com sucesso!')
