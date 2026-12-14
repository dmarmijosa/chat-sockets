const express = require('express');
const socketIO = require('socket.io');
const http = require('node:http');
const path = require('node:path');
const { registrarEventos } = require('./sockets/socket');

function crearServidor() {
    const app = express();
    app.use(express.static(path.resolve(__dirname, '../public')));
    const servidor = http.createServer(app);
    const io = socketIO(servidor);
    registrarEventos(io);
    return { servidor, io };
}

if (require.main === module) {
    const { servidor } = crearServidor();
    const puerto = Number(process.env.PORT ?? 3000);
    servidor.listen(puerto, () => {
        console.log(`Servidor corriendo en puerto ${servidor.address().port}`);
    });
}

module.exports = { crearServidor };
