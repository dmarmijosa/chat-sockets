# Chat por salas con Socket.IO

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
