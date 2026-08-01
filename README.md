<p align="center">
  <img src="docs/banner.png" alt="Skylab3D Manager Banner">
</p>

<h1 align="center">Skylab3D Manager</h1>

<p align="center">
  <strong>Software de gestión para emprendimientos de impresión 3D.</strong>
</p>

<p align="center">

![Electron](https://img.shields.io/badge/Electron-43.x-47848F?style=for-the-badge&logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-success?style=for-the-badge)

</p>

---

# 🚀 ¿Qué es Skylab3D Manager?

**Skylab3D Manager** es un software de escritorio desarrollado para facilitar la administración de emprendimientos de impresión 3D.

Permite gestionar clientes, productos, presupuestos, pedidos e impresiones desde una única aplicación, además de generar presupuestos profesionales en PDF totalmente personalizados.

Toda la información se almacena localmente mediante **SQLite**, por lo que no requiere conexión a Internet para funcionar.

---

# ✨ Funcionalidades

## 👥 Clientes

- Crear clientes
- Editar clientes
- Eliminar clientes
- Base de datos organizada

---

## 📦 Productos

- Catálogo de productos
- Precio
- Categorías
- Activar o desactivar productos

---

## 💰 Presupuestos

- Numeración automática
- Productos personalizados
- Descuentos
- Costos de envío
- Observaciones
- Exportación a PDF profesional

---

## 🚚 Pedidos

Conversión automática desde un presupuesto.

Estados disponibles:

- Pendiente
- En producción
- Listo
- Entregado
- Cancelado

---

## 🖨️ Impresiones

Registro de:

- Impresora
- Material
- Color
- Cantidad
- Peso
- Tiempo de impresión
- Resultado

---

## ⚙️ Configuración

Personalización completa del emprendimiento.

- Logo
- Nombre
- Subtítulo
- Teléfono
- Instagram
- Email
- Dirección
- Mensaje personalizado del PDF

---

# 📄 PDF Profesional

Cada presupuesto puede exportarse con un diseño moderno y totalmente personalizable.

Incluye:

- Logo del emprendimiento
- Datos de contacto
- Información del cliente
- Tabla profesional
- Totales
- Observaciones
- Mensaje final personalizado

---

# 🖥 Tecnologías utilizadas

- Electron
- React
- React Router
- Vite
- SQLite
- Better SQLite3
- pdf-lib

---

# 📸 Capturas

## Dashboard

<img src="docs/dashboard.png" width="100%">

---

## Clientes

<img src="docs/clientes.png" width="100%">

---

## Presupuestos

<img src="docs/presupuestos.png" width="100%">

---

## Configuración

<img src="docs/configuracion.png" width="100%">

---

# 📦 Instalación

Cloná el repositorio:

```bash
git clone https://github.com/TU-USUARIO/skylab3d-manager.git
```

Entrá al proyecto:

```bash
cd skylab3d-manager
```

Instalá las dependencias:

```bash
npm install
```

Ejecutá la aplicación:

```bash
npm start
```

---

# 🔨 Compilar el ejecutable

```bash
npm run dist
```

El instalador se generará automáticamente dentro de la carpeta:

```
release/
```

---

# 📂 Estructura del proyecto

```
electron/
src/
public/
docs/
release/
```

---

# 🛣 Roadmap

## ✅ Versión 1.0

- Dashboard
- Clientes
- Productos
- Presupuestos
- Pedidos
- Impresiones
- Configuración del emprendimiento
- PDF profesional
- Base de datos SQLite
- Instalador para Windows

---

## 🔜 Próximamente

- Sistema de usuarios
- Sincronización entre dispositivos
- Base de datos en la nube
- Backups automáticos
- Multiusuario
- Aplicación móvil

---

# 🤝 Contribuciones

Las contribuciones son bienvenidas.

Si encontrás un error o querés proponer una mejora, podés abrir un **Issue** o enviar un **Pull Request**.

---

# 📄 Licencia

Este proyecto se distribuye bajo la licencia **MIT**.

---

# 👨‍💻 Autor

Desarrollado por **Santino Colombo**.

Creado para simplificar la gestión diaria de emprendimientos de impresión 3D.

---

<p align="center">

⭐ Si este proyecto te resulta útil, no olvides dejar una estrella en GitHub.

</p>