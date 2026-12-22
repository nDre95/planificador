# Planificador

Planificador personal en español e inglés, con tres diseños que comparten los mismos datos.

- **Proyecto tú** (`proyecto/`): paneles de cristal. Se abre en Visión, el resumen del año.
- **Jardín** (`jardin/`): un paisaje donde cada hábito es una flor.
- **Invierno** (`invierno/`): tu día es un árbol topológico y tus semanas, un relieve; la luz del árbol sigue la hora.

Las tres tienen hábitos, tareas, metas, calendario con cumpleaños, diario, ánimo y estrés, películas, series, libros y música, gimnasio, recetas con macros, dinero, viajes y perfil.

## Abrirlo

Funciona abriendo `index.html` con doble clic. Para instalarlo como aplicación tiene que estar en una dirección web (por ejemplo, GitHub Pages) o en un servidor local:

```powershell
py -m http.server 5173 --bind 127.0.0.1
```

Luego, en Edge o Chrome: menú > Aplicaciones > Instalar.

## Datos

Todo se guarda en el navegador (`localStorage`), no en un servidor. Cada dirección tiene sus propios datos: lo que apuntes en local no aparece en la versión publicada. En Ajustes puedes exportar una copia e importarla en otro sitio.

`privado/`, `ideas/` y `.claude/` están en `.gitignore` y no se publican.

## Código

HTML, CSS y JavaScript sin compilación. Lo común está en `shared/`; cada diseño tiene su `app.js` y su `style.css`. Las fotos de las recetas son provisionales y vienen de Wikimedia Commons.
