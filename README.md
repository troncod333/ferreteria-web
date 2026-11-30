# Ferretería 24/7 · Cerrillos

Sitio estático en español para presentar el catálogo de una ferretería familiar en Cerrillos, Santiago, y preparar solicitudes de cotización por WhatsApp. No requiere backend ni proceso de compilación: el catálogo que consume la página está embebido en `index.html` y la lógica se ejecuta en el navegador.

> **Estado de ejecución:** la aplicación puede servirse desde la raíz del repositorio, pero el árbol actual no contiene la carpeta `assets/` que `index.html` referencia para el logo y la portada. Por eso esas imágenes no están disponibles en esta versión. Los productos también usan imágenes externas, cuyo acceso depende de cada proveedor. No se encontró una carpeta `dist/`, manifiesto de dependencias ni configuración de compilación; las instrucciones antiguas que indicaban abrir `dist/index.html` no corresponden a la estructura actual.

## Contenido

- [Funciones](#funciones)
- [Estructura](#estructura-actual)
- [Requisitos y ejecución local](#requisitos-y-ejecución-local)
- [Datos y mantenimiento del catálogo](#datos-y-mantenimiento-del-catálogo)
- [Configuración del negocio](#configuración-del-negocio)
- [Publicación](#publicación)
- [Viabilidad y pendientes antes de publicar](#viabilidad-y-pendientes-antes-de-publicar)
- [Limitaciones](#limitaciones)

## Funciones

- Catálogo de productos con búsqueda por nombre o código, filtro por categoría, orden alfabético y carga progresiva.
- Vista de detalle y lista de cotización; las cantidades se mantienen en el almacenamiento local del navegador (`localStorage`).
- Preparación de una solicitud de cotización y apertura de WhatsApp con el texto listo para que la persona lo revise y lo envíe.
- Consulta orientativa de despacho por comuna y monto, incluyendo la regla de recargo nocturno configurada en los datos de la página.
- Formulario de contacto que prepara un mensaje para WhatsApp. No envía datos a un servidor.
- Enlaces a condiciones de compra, privacidad y contacto implementados en la propia página.

El catálogo mostrado es referencial: los precios aparecen sin informar y disponibilidad, marca, modelo, despacho y condiciones deben confirmarse con el negocio. La web no procesa pagos ni confirma pedidos.

## Estructura actual

```text
.
├── README.md              # Esta guía de uso, mantenimiento y publicación
├── index.html             # Página, estructura visual y bloque JSON store-data
├── styles.css             # Estilos y diseño adaptable
├── app.js                 # Interacciones de catálogo, cotización, WhatsApp y despacho
├── core.js                # Funciones reutilizables para búsqueda, carrito y despacho
├── catalogo.json          # Exportación de datos del catálogo
├── catalogo.csv           # Catálogo descargable para consulta
└── fuentes-imagenes.csv   # Referencias y procedencia registrada de imágenes
```

No hay directorios de código fuente, pruebas automatizadas, `package.json`, gestor de paquetes, carpeta `dist/` ni pipeline de compilación en el árbol actual. `index.html` carga `core.js` y `app.js` directamente; el orden de carga importa porque `app.js` utiliza `CatalogCore`, definido por `core.js`.

## Requisitos y ejecución local

Solo se necesita un navegador moderno. Para probar con HTTP, desde la raíz del repositorio:

```bash
python3 -m http.server 8000
```

Luego abre <http://localhost:8000/>. En Windows, si `python3` no está disponible, prueba `python -m http.server 8000`.

No hay instalación de dependencias ni comandos de build o test configurados. Como comprobación básica opcional de sintaxis JavaScript, si tienes Node.js instalado:

```bash
node --check app.js
node --check core.js
```

Esta comprobación no valida el HTML, la experiencia en navegador, los enlaces, la disponibilidad de imágenes ni el funcionamiento real de WhatsApp.

## Datos y mantenimiento del catálogo

La página inicializa la aplicación leyendo el elemento `script#store-data` de `index.html`. El repositorio también guarda una exportación en `catalogo.json` y una versión descargable en `catalogo.csv`; `fuentes-imagenes.csv` registra referencias de imagen y observaciones. No hay un generador que sincronice automáticamente esas representaciones.

Al cambiar productos, revisa y sincroniza las cuatro fuentes relevantes:

1. `index.html` — bloque `store-data`, que es el que lee actualmente la aplicación.
2. `catalogo.json` — exportación JSON para consulta y mantenimiento.
3. `catalogo.csv` — descarga ofrecida a visitantes.
4. `fuentes-imagenes.csv` — fuentes y estado de las imágenes, cuando corresponda.

Conserva el formato de cada archivo, códigos de producto únicos, categorías válidas y valores coherentes. El código trata los precios vacíos/null como información no publicada; no inventes precios ni disponibilidad. Después de editar, comprueba el JSON, la descarga CSV, la búsqueda por código, filtros, carrito y mensaje de cotización en un navegador.

## Configuración del negocio

Los datos de contacto y reglas comerciales están dentro del bloque `store-data` en `index.html` (incluye teléfono, zona horaria, comunas de cobertura, umbral de despacho gratis y recargo nocturno). El número de contacto también aparece en los enlaces telefónicos y puede estar escrito en el contenido HTML. Antes de cambiar estos valores, busca todas sus apariciones y comprueba que los enlaces `tel:` y WhatsApp usen un número internacional válido, solo con dígitos en la URL de `wa.me`.

La lógica horaria de `core.js` considera atención nocturna desde las 23:00 hasta antes de las 09:00 en la zona horaria configurada. La cotización no calcula un precio final de compra ni confirma el costo del despacho: el mensaje se consulta con el negocio.

## Publicación

Es una web estática. Configura el alojamiento para servir la **raíz del repositorio**, donde está `index.html`, y no `dist/`. No necesita variables de entorno ni servidor de aplicación. En GitHub Pages u otro hosting estático, publica los archivos de la raíz y comprueba en el sitio desplegado las rutas relativas, los enlaces y el comportamiento en móvil.

Las imágenes del catálogo son URLs externas de terceros; pueden caducar, bloquear hotlinking o dejar de estar disponibles. Para una publicación estable, usa imágenes propias o con permiso de uso, guárdalas en el repositorio y actualiza las rutas en los datos. El árbol actual no incluye `assets/logo.png` ni `assets/taller.png`, aunque `index.html` intenta cargarlas; añádelas en `assets/` o cambia esas referencias por archivos que sí existan antes de publicar.

## Viabilidad y pendientes antes de publicar

**Viabilidad técnica: adecuada como catálogo informativo estático y prototipo de cotización por WhatsApp. No es una tienda de comercio electrónico transaccional.** Puede ejecutarse con un navegador y un servidor estático, pero requiere corregir los recursos ausentes y verificar la información comercial para ofrecer una presentación completa y confiable.

Prioridades recomendadas:

1. **Alta — recursos locales ausentes:** agregar `assets/logo.png` y `assets/taller.png`, o actualizar las rutas en `index.html`.
2. **Alta — exactitud comercial:** validar teléfono, horarios, comunas, umbral de envío gratis, recargo nocturno, términos y política de privacidad con el negocio. La página presenta reglas comerciales que no deben darse por confirmadas solo por estar en el código.
3. **Alta — catálogo:** revisar que los 130 productos anunciados coincidan con los datos actuales, validar nombres y códigos y definir cómo se informarán precios, marcas y disponibilidad.
4. **Media — mantenimiento de datos:** automatizar la generación de `catalogo.json`, `catalogo.csv` y el bloque embebido desde una sola fuente para evitar divergencias.
5. **Media — imágenes:** revisar que cada imagen cargue, corresponda al producto y cuente con permiso de uso; priorizar alojamiento propio.
6. **Media — pruebas:** agregar una lista de verificación o pruebas para búsqueda, filtros, carrito persistente, cotización, formularios, cobertura y accesibilidad básica.

## Limitaciones

- No hay backend, inventario en tiempo real, autenticación, pagos, registro de pedidos ni envío automático de mensajes.
- La cotización se guarda solo en el navegador donde se creó; borrar los datos del navegador puede eliminarla.
- WhatsApp necesita conexión y la persona debe confirmar el envío del mensaje.
- Las imágenes remotas y Google Fonts dependen de Internet y de servicios externos.
- Sin JavaScript se puede consultar el CSV y usar los datos de contacto, pero las funciones interactivas del catálogo no están disponibles.
- La revisión de estructura y código no sustituye pruebas manuales en navegadores, dispositivos y el alojamiento final.
