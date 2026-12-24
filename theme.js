'use strict';
try {
 const palette = localStorage.getItem('ortovin-palette');
 if (['lavender','plum','iris'].includes(palette)) document.documentElement.dataset.palette=palette;
} catch {}
