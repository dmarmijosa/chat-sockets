# Chat por salas con Socket.IO

[![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express 4](https://img.shields.io/badge/Express-4-333333?logo=express&logoColor=white)](https://expressjs.com/)
[![Socket.IO 2](https://img.shields.io/badge/Socket.IO-2-333333?logo=socketdotio&logoColor=white)](https://socket.io/)
[![Pruebas: node:test](https://img.shields.io/badge/pruebas-node%3Atest-339933)](https://nodejs.org/api/test.html)

Demo local de Express con lista de participantes, mensajes de sala y eventos privados. No incluye cuentas, almacenamiento ni garantías de privacidad para un despliegue. Conserva Socket.IO 2 y su cliente por compatibilidad con el ejercicio original.

## Ejecutar y probar

Con Node.js 24:

```sh
npm ci
npm start
npm test
```

Abre http://localhost:3000 en dos pestañas con nombres distintos y la misma sala.
El servidor confirma la entrada y actualiza la lista al conectar o salir.
Para cambiar de nombre o sala, vuelve a la pantalla de inicio y conéctate de nuevo.
La variable `PORT` permite cambiar el puerto.

Las pruebas usan conexiones reales al servidor en un puerto efímero local.
