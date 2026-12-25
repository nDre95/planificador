# Planificador

Planificador personal en español e inglés, con seis diseños que comparten los mismos datos.

- **Proyecto tú** (`proyecto/`): paneles de cristal. Dashboard con el día y el año.
- **Jardín** (`jardin/`): un paisaje donde cada hábito es una flor.
- **Invierno** (`invierno/`): un árbol topológico que crece con lo que haces, con lo que toca hoy debajo; la luz sigue la hora.
- **Mosaico** (`mosaico/`): recuadros vivos de cristal que se ordenan, se cambian de tamaño y se quitan.
- **Revista** (`revista/`): titulares grandes, fotos y papel crema.
- **Eclipse** (`eclipse/`): negro, grises y un detalle ámbar; una ciudad 3D con un edificio por cada día del año, un checklist de hábitos con objetos 3D y las colecciones (vinilos, libros, películas, ropa) en estanterías que se abren.

Los seis tienen las mismas pestañas y funciones: hábitos, tareas, metas, calendario con cumpleaños, diario, ánimo y estrés, películas, series, libros y música, gimnasio, nutrición, dinero, viajes y perfil.

## Abrirlo

Funciona abriendo `index.html` con doble clic. Para instalarlo como aplicación tiene que estar en una dirección web (por ejemplo, GitHub Pages) o en un servidor local:

```powershell
py -m http.server 5173 --bind 127.0.0.1
```

Luego, en Edge o Chrome: menú > Aplicaciones > Instalar.

## Datos

Todo se guarda en el navegador (`localStorage`), no en un servidor. Cada dirección tiene sus propios datos: lo que apuntes en local no aparece en la versión publicada. En Ajustes puedes exportar una copia e importarla en otro sitio.

`privado/`, `ficheros-usuario/`, `ideas/` y `.claude/` están en `.gitignore` y no se publican.

## Código

HTML, CSS y JavaScript sin compilación. Lo común está en `shared/`; cada diseño tiene su `app.js` y su `style.css`. Las fotos de las recetas son provisionales y vienen de Wikimedia Commons.
