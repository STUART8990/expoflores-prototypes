# 🌹 EXPOFLORES — Prototipos UI/UX

Prototipos mobile-first para el sistema de captura de datos de producción y proyección de rosas.

**Equipo:** Hoja Verde Cia. Ltda. · Finca Flor Mare  
**Fase:** 2  
**Stack:** React 18 + Vite

---

## 🚀 Publicar en GitHub Pages (primera vez)

### 1. Crear el repo en GitHub

1. Ir a [github.com/new](https://github.com/new)
2. Nombre del repo: `expoflores-prototypes`
3. Visibilidad: **Public** (requerido para GitHub Pages gratis)
4. **No** inicialices con README
5. Clic en **Create repository**

---

### 2. Configurar el repo name en `vite.config.js`

Abrí el archivo `vite.config.js` y asegurate de que `base` coincida con el nombre de tu repo:

```js
base: '/expoflores-prototypes/',  // ← nombre exacto del repo
```

---

### 3. Subir el código

```bash
# Desde la carpeta del proyecto:
git init
git add .
git commit -m "feat: prototipos EXPOFLORES v2"

# Conectar con tu repo (reemplazá TU_USUARIO con tu usuario de GitHub)
git remote add origin https://github.com/TU_USUARIO/expoflores-prototypes.git
git branch -M main
git push -u origin main
```

---

### 4. Activar GitHub Pages con Actions

1. En tu repo → **Settings** → **Pages**
2. En "Source" seleccioná: **GitHub Actions**
3. Guardá

GitHub Actions va a detectar el workflow automáticamente y va a deployar.

---

### 5. ¡Listo! Tu URL será:

```
https://TU_USUARIO.github.io/expoflores-prototypes/
```

Compartí esa URL con tu equipo. Cada vez que hagas `git push` a `main`, el sitio se actualiza automáticamente en ~1 minuto.

---

## 💻 Desarrollo local

```bash
npm install
npm run dev
```

Abre: http://localhost:5173/expoflores-prototypes/

---

## ➕ Agregar un nuevo prototipo

1. Copiá el archivo `.jsx` a `src/prototypes/NuevoProto.jsx`
2. Asegurate que el export tenga nombre único: `export default function NuevoProto() {...}`
3. En `src/App.jsx`, agregalo al array `PROTOTYPES`:

```js
import NuevoProto from './prototypes/NuevoProto'

{
  id: 'nuevo-proto',
  name: 'Nombre del prototipo',
  version: 'v1.0',
  desc: 'Descripción corta',
  tags: ['Mobile', 'Nueva función'],
  color: '#1A7A8A',
  icon: '🌱',
  component: NuevoProto,
  status: 'activo',  // 'activo' | 'borrador' | 'archivado'
},
```

4. `git add . && git commit -m "feat: nuevo prototipo" && git push`

---

## 📁 Estructura

```
expoflores-prototypes/
├── src/
│   ├── prototypes/
│   │   ├── ExpofloresV2.jsx        ← Home + Foto + QR + Corte y Pinch
│   │   ├── SelectorComparativa.jsx ← 3 opciones de selector fenológico
│   │   └── RosaTracker.jsx         ← Registro de avance por planta
│   ├── App.jsx                     ← Hub de prototipos
│   ├── main.jsx
│   └── index.css
├── .github/
│   └── workflows/
│       └── deploy.yml              ← Auto-deploy con GitHub Actions
├── vite.config.js
├── package.json
└── index.html
```
