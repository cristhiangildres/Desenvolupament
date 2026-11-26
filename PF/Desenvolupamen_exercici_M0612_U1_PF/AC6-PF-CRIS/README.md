# 🚀 Kanban Pro (AC6-PF-CRIS)

Proyecto Final M0612. Es mi Kanban de la **AC6** con dos funcionalidades nuevas:

1. **SortableJS:** mover las tareas arrastrándolas.
2. **Driver.js:** tutorial interactivo (botón **❓ Ajuda**) que enseña a arrastrarlas.

🔗 **Demo:** https://cristhiangildres.github.io/Desenvolupament/PF/Desenvolupamen_exercici_M0612_U1_PF/AC6-PF-CRIS/

---

## 1️⃣ SortableJS (Funcionalidad 1)

**¿Por qué?** En un Kanban lo natural es arrastrar las tarjetas. En la AC6 se movían con un `select` y botones ▲▼, así que SortableJS mejora algo que ya existía. Además es ligera y fácil de usar.

**¿Qué uso?**
- `new Sortable(columna, {...})` en las 3 columnas, con:
  - `group: 'kanban'`: permite pasar tarjetas entre columnas.
  - `animation: 150`: movimiento suave.
  - `filter: '.actions'`: no arrastra desde el `select` ni los botones.
  - `onEnd`: se ejecuta al soltar una tarjeta. De su evento uso `e.item` (la tarjeta) y `e.to` (la columna).
- Las clases `sortable-ghost` y `sortable-chosen`, a las que doy estilo en CSS.

**¿Cómo se integra?** SortableJS mueve la tarjeta y mis funciones actualizan `state`:

```
Arrastras una tarjeta ──► SortableJS la mueve ──► onEnd ──► onCardDrop(e)
                                                              ├─ actualiza task.status en state
                                                              ├─ actualiza el <select> de la tarjeta
                                                              ├─ pone/quita la clase .completed
                                                              └─ syncStateOrder() → guarda el orden
```
- `initSortable()`: activa el arrastre. Se llama desde `initApp()`.
- `onCardDrop(e)`: al soltar, actualiza el estado en `state`, el `select` y la clase `.completed` (lo mismo que hace el `select` de la AC6).
- `syncStateOrder()`: guarda en `state` el nuevo orden.

## 2️⃣ Driver.js (Funcionalidad 2)

El tutorial crea una **tarea de ejemplo** y te pide **arrastrarla** a *En procés* y luego a *Completat*. Avanza solo al soltarla, y si pulsas *Següent* la tarjeta se mueve sola.

- `driver({ steps: [...] })` crea el tour y `drive()` lo arranca.
- `onNextClick` crea la tarea con el formulario de la AC6 o mueve la tarjeta.
- `onCardDrop` avisa al tutorial (`onTourDrop`) para que avance al soltar la tarjeta.

## 🎨 Estilos

**Nuevo diseño:** fondo gris carbón mate con grano fino, columnas beige hueso, tarjetas blanco cálido y acento dorado. Tipografía [Manrope](https://fonts.google.com/specimen/Manrope) y punto de color en cada columna según su estado. El tutorial también sigue este diseño.

**Al arrastrar:** mano naranja como cursor, hueco con franjas donde caerá la tarjeta, tarjeta con sombra al cogerla y la tarjeta de ejemplo del tutorial brillando en naranja.

> El nuevo diseño está al final de `styles.css` y sobrescribe los estilos de la AC6 sin borrarlos.

## 📚 Librerías (CDN)
- [SortableJS 1.15.2](https://sortablejs.github.io/Sortable/)
- [Driver.js 1.3.1](https://driverjs.com/)

> El código nuevo añadido está marcado con comentarios en **MAYÚSCULAS entre líneas `====`**.
