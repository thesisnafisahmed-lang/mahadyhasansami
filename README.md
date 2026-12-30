# Mahady Hasan: portfolio

Personal portfolio website of Mahady Hasan, Industrial and Production Engineering student at Ahsanullah University of Science and Technology (AUST), Dhaka.

It is a plain static site: no build step and nothing to install.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole page: text, styles and page scripts |
| `viewer.js` | 3D viewer for the SolidWorks models (uses three.js from cdnjs) |
| `engine.json`, `workstation.json`, `opener.json` | 3D models exported from the SolidWorks files |
| `engine.jpg`, `workstation.jpg`, `opener.jpg` | Still pictures shown until the 3D models load |
| `drone.js`, `drone.webp` | The drone watering game and the drone photo |
| `mahady-cut.webp` | Portrait on the first screen |

## Run it on your computer

The 3D models load only through a web server, so opening `index.html` by double-clicking is not enough.

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Put it online with GitHub Pages

1. Open **Settings**, then **Pages** in this repository.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose the `main` branch and the `/ (root)` folder, then save.
