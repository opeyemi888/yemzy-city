# YEMZY CITY asset sources

This file records third-party environment assets used by the game and their licences.

## In use

- **Asphalt 02 — Poly Haven**
  - Source: https://polyhaven.com/a/asphalt_02
  - Runtime maps:
    - Colour: https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/asphalt_02/asphalt_02_diff_1k.jpg
    - OpenGL normal: https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/asphalt_02/asphalt_02_nor_gl_1k.jpg
    - Roughness: https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/asphalt_02/asphalt_02_rough_1k.jpg
  - Licence: CC0 (commercial use and modification permitted).
  - Use: 1K PBR colour, normal and roughness maps repeated across the carriageways. Procedural grain remains as a fallback.

- **Joburg Central Sunset HDRI — Poly Haven**
  - Source: https://polyhaven.com/a/sunset_jhbcentral
  - Runtime file: https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/sunset_jhbcentral_1k.hdr
  - Authors: Dimitrios Savva (photography), Greg Zaal (processing).
  - Licence: CC0 (commercial use and modification permitted).
  - Use: 1K image-based lighting for reflections; a generated RoomEnvironment remains as a fallback if the HDRI cannot load.
  - Fallback: the locally generated procedural grain remains in place if the remote texture cannot load.

## Candidate sources (not yet used)

- **Concrete Pavement 02 — Poly Haven:** https://polyhaven.com/a/concrete_pavement_02
- **Asphalt 033 — ambientCG:** https://ambientcg.com/view?id=Asphalt033
- **Road 010 A — ambientCG:** https://ambientcg.com/view?id=Road010A

Poly Haven and ambientCG describe these assets as CC0. Each asset must still be checked individually before it is added to the game.
