# Instalar desde el código fuente

Puedes compilar e instalar **Quiz Creator** directamente desde su código fuente si prefieres no usar [BRAT](./brat.md) o quieres probar los últimos cambios del repositorio.

> [!tip] ¿Prefieres no compilar en local?
> También puedes descargar los archivos `main.js`, `manifest.json` y `styles.css` ya compilados desde la página de [GitHub Releases](https://github.com/Soviji13/quiz-creator/releases) y saltar directamente al [paso 3](#3-copiar-los-archivos-a-tu-boveda-de-obsidian).

## Requisitos previos

Antes de empezar, asegúrate de tener:

- [Obsidian](https://obsidian.md) instalado, con el modo restringido desactivado en **Ajustes** &rarr; **Complementos comunitarios** &rarr; **Salir del modo restringido**.
- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) (v18+ LTS recomendado)
- [pnpm](https://pnpm.io/) (el gestor de paquetes requerido por este repositorio)

## 1. Clonar el repositorio

Abre una terminal y clona el repositorio:

```bash
git clone https://github.com/Soviji13/quiz-creator.git
cd quiz-creator
```

## 2. Instalar dependencias y compilar el plugin

Instala las dependencias del proyecto y genera los archivos de producción:

```bash
pnpm install
pnpm run build
```

Esto genera `main.js` y `styles.css` en la raíz del proyecto. Junto con `manifest.json`, estos son los tres archivos que Obsidian necesita para cargar el plugin.

## 3. Copiar los archivos a tu bóveda de Obsidian {#3-copiar-los-archivos-a-tu-boveda-de-obsidian}

1. Abre la carpeta de tu bóveda de Obsidian y crea el siguiente directorio si aún no existe:

```text
<TuBóveda>/.obsidian/plugins/quiz-creator/
```

> [!note] Carpeta oculta
> La carpeta `.obsidian` está oculta por defecto en macOS, Linux y Windows. Activa la opción de mostrar archivos ocultos en tu explorador de archivos o crea la carpeta desde la terminal.

2. Copia únicamente estos tres archivos del repositorio dentro de `<TuBóveda>/.obsidian/plugins/quiz-creator/`:
   - `main.js`
   - `manifest.json`
   - `styles.css`

## 4. Activar el plugin en Obsidian

1. Recarga Obsidian (o ciérralo y vuelve a abrirlo) para que detecte el nuevo plugin.
2. Ve a **Ajustes** &rarr; **Complementos comunitarios**.
3. En **Complementos instalados**, busca **Quiz Creator** y actívalo.

¡Listo! Ya tienes **Quiz Creator** instalado y listo para usar.
