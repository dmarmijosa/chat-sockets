const { crearMensaje } = require('../utilidades/utilidades');

function confirmar(callback, resultado) {
    if (typeof callback === 'function') callback(resultado);
}

function textoLimpio(valor) {
    return typeof valor === 'string' ? valor.trim() : '';
}

function registrarEventos(io) {
    const personas = new Map();
    const canalSala = sala => `chat:${sala}`;
    const personasEnSala = sala => [...personas.values()].filter(persona => persona.sala === sala);

    io.on('connection', socket => {
        socket.on('entrarChat', (datos, callback) => {
            const nombre = textoLimpio(datos?.nombre);
            const sala = textoLimpio(datos?.sala);
            if (!nombre || !sala) {
                return confirmar(callback, { error: true, mensaje: 'El nombre/sala es necesario' });
            }
            const personaActual = personas.get(socket.id);
            if (personaActual) {
                const resultado = personaActual.sala === sala && personaActual.nombre === nombre
                    ? personasEnSala(sala)
                    : { error: true, mensaje: 'Vuelve a conectarte para cambiar de sala o nombre' };
                return confirmar(callback, resultado);
            }

            personas.set(socket.id, { id: socket.id, nombre, sala });
            socket.join(canalSala(sala), error => {
                if (error || !socket.connected) {
                    personas.delete(socket.id);
                    return confirmar(callback, { error: true, mensaje: 'No se pudo entrar en la sala' });
                }
                const lista = personasEnSala(sala);
                socket.to(canalSala(sala)).emit('listaPersona', lista);
                socket.to(canalSala(sala)).emit('crearMensaje', crearMensaje('Administrador', `${nombre} se unió`));
                confirmar(callback, lista);
            });
        });

        socket.on('crearMensaje', (datos, callback) => {
            const persona = personas.get(socket.id);
            const mensaje = textoLimpio(datos?.mensaje);
            if (!persona || !mensaje) {
                return confirmar(callback, { error: true, mensaje: 'Entra en una sala y escribe un mensaje' });
            }
            const respuesta = crearMensaje(persona.nombre, mensaje);
            socket.to(canalSala(persona.sala)).emit('crearMensaje', respuesta);
            confirmar(callback, respuesta);
        });

        socket.on('disconnect', () => {
            const persona = personas.get(socket.id);
            if (!persona) return;
            personas.delete(socket.id);
            io.to(canalSala(persona.sala)).emit('crearMensaje', crearMensaje('Administrador', `${persona.nombre} salió`));
            io.to(canalSala(persona.sala)).emit('listaPersona', personasEnSala(persona.sala));
        });

        socket.on('mensajePrivado', datos => {
            const persona = personas.get(socket.id);
            const destinatario = personas.get(datos?.para);
            const mensaje = textoLimpio(datos?.mensaje);
            if (!persona || !destinatario || !mensaje) return;
            socket.to(destinatario.id).emit('mensajePrivado', crearMensaje(persona.nombre, mensaje));
        });
    });
}

module.exports = { registrarEventos };
