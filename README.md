# Órbita: o Sistema Solar em 3D

Data de Atualização: 22-12-2026_Versão 1.01

Página interativa com o Sol, os oito planetas e 20 luas, com os planetas nas posições reais da data escolhida. Mostra
também quanto tempo um sinal de rádio leva da Terra até cada planeta, na ida e na volta.

- **Data:** de 1800 a 2049, com as posições calculadas pelos elementos orbitais do JPL.
- **Atraso de sinal:** distância na data dividida pela velocidade da luz, com um pulso animado.
- **Escala real:** alterna entre a escala ilustrativa e as proporções verdadeiras de tamanho e distância.
- **Comparador:** dois astros lado a lado, na mesma escala.

O que foi ajustado para caber na tela está em "Entenda a escala", na própria página.

## Como abrir
No navegador: https://orbita-sistema-solar-3d.vercel.app/

Sem internet: baixe o `index.html` e abra com dois cliques. No Windows, com Python instalado, o
`abrir-orbita.bat` abre a página também no celular da mesma rede.

## Como gerar
O `index.html` é gerado; as mudanças são feitas em `src/`. Só precisa do Node, sem instalar pacotes:

```
node ferramentas/montar.mjs
```

Para comparar as posições com o JPL Horizons (precisa de internet):

```
node ferramentas/comparar-horizons.mjs
```

Em 22-12-2026, o maior erro de distância foi de 0,108%, em 7 planetas e 5 datas.

## Fontes
- [NASA, Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/): dados dos planetas, do Sol e dos anéis
- [JPL, Approximate Positions of the Planets](https://ssd.jpl.nasa.gov/planets/approx_pos.html): órbitas
- [JPL, Planetary Satellite Discovery Circumstances](https://ssd.jpl.nasa.gov/sats/discovery.html): luas conhecidas
- [Natural Earth](https://www.naturalearthdata.com/): contorno dos continentes, em domínio público

As superfícies são geradas por código e não são mapas. O 3D usa o [Three.js](https://threejs.org/) r188, com licença MIT
em `vendor/three/LICENSE`.
