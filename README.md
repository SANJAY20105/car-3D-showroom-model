# 🏎️ VELORA 3D Luxury Automotive Showroom

> **The Art of Driving** — A photorealistic, award-winning 3D WebGL automotive website landing page featuring interactive vehicle disassembly, real-world asphalt road environment, interior cockpit speedometer focus with rising RPM sweep, color configurator, and sound synthesizer.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=black)

---

## 🌟 Key Features & Architecture

```mermaid
flowchart TD
    A[User Scroll / Interaction] --> B[GSAP ScrollTrigger & Camera Choreography]
    B --> C[Three.js WebGL 3D Render Loop]
    C --> D[Real-World Supercar PBR Model]
    C --> E[Dark Asphalt Road Environment & Streetlamps]
    
    A --> F[Interactive Showroom Controls]
    F --> G[Color Configurator 7 Finishes]
    F --> H[Component Explosion & Re-Joint Matrix]
    F --> I[Gullwing Doors & Engine Hood Actuation]
    
    A --> J[Engine Start & Speedometer View]
    J --> K[Cockpit Camera Focus]
    J --> L[Tachometer RPM Sweep 0 -> 8,200 RPM]
    J --> M[Web Audio V8 Engine Rev Synthesizer]
```

### 1. 🏎️ Real-World 3D Supercar Geometry
- **Photorealistic PBR Materials**: Metallic clearcoat car paint, tempered automotive glass, forged alloy rims, carbon ceramic brake discs, and branded gold brake calipers.
- **Actuatable Components**: Hinged front hood opening to reveal a V8 twin-turbo engine block, scissor/gullwing doors, and active rear carbon GT spoiler.
- **LED Optics**: Front LED matrix projector headlights with full-width rear red LED lightbar.

### 2. 🛣️ Real-World Dark Asphalt Road Environment
- **Asphalt Ground Pavement**: Real-world road texture with high roughness (`0.85`) and wet specular highlights under streetlights.
- **Road Markings**: Yellow shoulder lines and white dashed center lane dividers.
- **Streetlamp Illumination**: Volumetric cone spotlights mounted on metal lamp posts casting realistic shadows beneath tires.

### 3. ⏱️ Cockpit Focus & Dynamic Speedometer
- **Engine Start & Rev Sweep**: Camera glides inside the driver cockpit.
- **Dynamic HUD Overlay**:
  - **Tachometer**: Circular gauge sweeps up from **0 to 8,200 RPM** with glowing redline color shift.
  - **Live Speedometer**: Ramps from **0 to 185 km/h**.
  - **Gear Shift Indicator**: Live shift progression (`N` -> `1` -> `2` -> `3` -> `4`).
- **Web Audio API Synth**: Real-time V8 twin-turbo rev audio synthesized without external media files.

### 4. 🎨 Studio Color & Wheel Configurator
- **7 Metallic Paint Finishes**: Guard's Crimson Red, Obsidian Black, Pearl White, Midnight Blue, Graphite Grey, Champagne Gold, Emerald Green.
- **Wheel Styles**: 21" Diamond Cut Alloy, Matte Stealth Racing, Satin Gold Spoke.
- **Lighting Presets**: Night Asphalt Road, Cyber Neon, Golden Hour Sunset.

---

## 📐 Showroom UI & Layout Wireframe

```text
+-----------------------------------------------------------------------------------+
|  V E L O R A          HOME   DESIGN   PERFORMANCE   MODELS      [START ENGINE]   |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|    THE ART OF DRIVING.                                                            |
|    Engineered for those who expect more.                   [ 3D SUPERCAR ]            |
|                                                          [ ON ASPHALT ROAD ]      |
|    [ EXPLORE MODEL ]  [ 360° VIEW ]  [ EXPLODE & RE-JOINT ]                        |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  | 650 HP Power  |  850 Nm Torque  |  3.2s 0-100 km/h  |  330 km/h Top Speed |  |
|  +-----------------------------------------------------------------------------+  |
|                                                                                   |
|  [ 360° ROTATE ]  [ EXPLODE ]  [ LIGHTS ]  [ DOORS ]  [ RESET ]                    |
+-----------------------------------------------------------------------------------+
```

---

## 📁 Project Structure

```text
car-3D-showroom-model/
├── index.html        # Main HTML layout, Glassmorphism navbar & Cockpit HUD
├── style.css         # Luxury dark obsidian design system, glass backdrop filters
├── app.js            # Three.js 3D WebGL renderer, procedural supercar, GSAP scroll
└── README.md         # Project documentation & visualizer
```

---

## ⚡ Quick Start & Local Development

### Prerequisites
- Modern web browser supporting WebGL (Chrome, Firefox, Edge, Safari).
- Node.js (optional, for local development server).

### Running Locally

1. **Clone the repository**:
   ```bash
   git clone https://github.com/SANJAY20105/car-3D-showroom-model.git
   cd car-3D-showroom-model
   ```

2. **Serve using static server**:
   ```bash
   npx serve . -l 3000
   ```

3. **Open in browser**:
   Navigate to [`http://localhost:3000`](http://localhost:3000)

---

## 📜 License
Created for **VELORA Automotive Corp.** © 2026. All rights reserved.
