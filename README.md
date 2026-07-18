# Music Viz 3D

Visualizador de musica 3D en tiempo real. Sube una cancion y mira las visuales que reaccionan al ritmo.

## Pruebalo

https://music-viz-tan.vercel.app

## Que hace

Sube un archivo de audio (MP3, WAV, OGG) y la app analiza el audio en tiempo real usando Web Audio API. La escena 3D reacciona:

- El nucleo late con el bajo
- Las particulas se mueven con las frecuencias
- Los colores cambian segun la musica
- Los anillos rotan al ritmo

## Stack

- Next.js
- TypeScript
- React Three Fiber + Three.js
- Web Audio API
- Tailwind CSS

## Local

```bash
git clone https://github.com/UnPendejoHola/music-viz
cd music-viz
npm install
npm run dev
```

Abre http://localhost:3000, sube un archivo de audio y disfruta.

## Deploy

Conecta el repo a Vercel. No necesita configuracion.
