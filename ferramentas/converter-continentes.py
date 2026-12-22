# Data de Atualização: 22-12-2026_Versão 1.00
# Converte o contorno das terras do Natural Earth (domínio público) num texto compacto que a
# página embute e desenha num canvas para gerar a superfície da Terra.
# Uso: python ferramentas/converter-continentes.py <ne_50m_land.geojson> src/continentes.txt
# Fonte: https://github.com/nvkelso/natural-earth-vector (geojson/ne_50m_land.geojson)
#
# Formato de saída: anéis separados por '|'. Cada anel é uma sequência de inteiros em
# décimos de grau (lon + 180, lat + 90): o primeiro ponto absoluto, os demais como diferença
# do anterior. Cada inteiro vira zigzag e é escrito em dígitos de 5 bits (base 64, com o bit
# 6 indicando que há continuação). Assim a maioria dos pontos ocupa 2 caracteres.
import json
import math
import sys

TOLERANCIA = 0.08    # graus; abaixo da resolução da textura de 2048 px (0,18 grau por pixel)
AREA_MINIMA = 0.15   # graus quadrados; ilhas menores somem na textura e só pesam no arquivo
ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'


def douglas_peucker(pts, tol):
    if len(pts) < 3:
        return pts
    manter = [False] * len(pts)
    manter[0] = manter[-1] = True
    pilha = [(0, len(pts) - 1)]
    while pilha:
        i, j = pilha.pop()
        ax, ay = pts[i]
        bx, by = pts[j]
        dx, dy = bx - ax, by - ay
        comp = math.hypot(dx, dy) or 1e-12
        pior, idx = -1.0, -1
        for k in range(i + 1, j):
            px, py = pts[k]
            d = abs(dy * (px - ax) - dx * (py - ay)) / comp
            if d > pior:
                pior, idx = d, k
        if pior > tol:
            manter[idx] = True
            pilha.append((i, idx))
            pilha.append((idx, j))
    return [p for p, m in zip(pts, manter) if m]


def simplificar_anel(pts, tol):
    # Anel fechado: o 1º e o último ponto coincidem e o segmento de referência teria
    # comprimento zero. Divide no ponto mais distante do início e simplifica as duas metades.
    if pts[0] == pts[-1]:
        pts = pts[:-1]
    x0, y0 = pts[0]
    k = max(range(len(pts)), key=lambda i: (pts[i][0] - x0) ** 2 + (pts[i][1] - y0) ** 2)
    a = douglas_peucker(pts[:k + 1], tol)
    b = douglas_peucker(pts[k:] + [pts[0]], tol)
    return a[:-1] + b[:-1]


def area(pts):
    s = 0.0
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        s += x1 * y2 - x2 * y1
    return abs(s) / 2


def varint(n):
    z = (n << 1) ^ (n >> 31)  # zigzag: pequenos negativos viram pequenos positivos
    out = ''
    while True:
        parte = z & 31
        z >>= 5
        if z:
            out += ALFABETO[parte | 32]
        else:
            out += ALFABETO[parte]
            return out


def main(origem, destino):
    dados = json.load(open(origem, encoding='utf-8'))
    aneis = []
    total_in = total_out = 0
    for f in dados['features']:
        g = f['geometry']
        poligonos = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for poligono in poligonos:
            for anel in poligono:
                pts = [(p[0], p[1]) for p in anel]
                total_in += len(pts)
                if area(pts) < AREA_MINIMA:
                    continue
                simples = simplificar_anel(pts, TOLERANCIA)
                if len(simples) < 4:
                    continue
                aneis.append(simples)
    partes = []
    for anel in aneis:
        q = [(round((x + 180) * 10), round((y + 90) * 10)) for x, y in anel]
        s = ''
        px = py = 0
        for x, y in q:
            if (x, y) == (px, py) and s:
                continue
            s += varint(x - px) + varint(y - py)
            px, py = x, y
        total_out += len(q)
        partes.append(s)
    texto = '|'.join(partes)
    open(destino, 'w', encoding='utf-8').write(texto)
    print(f'anéis: {len(aneis)}, pontos: {total_in} -> {total_out}, bytes: {len(texto)}')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
