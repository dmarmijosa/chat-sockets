const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const conectar = require('socket.io-client');
const { crearServidor } = require('../server/server');

function esperarEvento(cliente, evento) {
    return new Promise((resolve, reject) => {
        const temporizador = setTimeout(() => {
            cliente.removeListener(evento, recibir);
            reject(new Error(`No llegó ${evento}`));
        }, 1500);
        function recibir(datos) {
            clearTimeout(temporizador);
            resolve(datos);
        }
        cliente.once(evento, recibir);
    });
}

function confirmar(cliente, evento, datos) {
    return new Promise((resolve, reject) => {
        const temporizador = setTimeout(() => reject(new Error(`Sin confirmación de ${evento}`)), 1500);
        cliente.emit(evento, datos, respuesta => {
            clearTimeout(temporizador);
            resolve(respuesta);
        });
    });
}

async function fixture(contexto) {
    const { servidor, io } = crearServidor();
    const clientes = [];
    contexto.after(async () => {
        for (const cliente of clientes) cliente.close();
        await new Promise(resolve => io.close(resolve));
    });
    servidor.listen(0, '127.0.0.1');
    await once(servidor, 'listening');
    const url = `http://127.0.0.1:${servidor.address().port}`;
    async function nuevoCliente() {
        const cliente = conectar(url, { forceNew: true, reconnection: false });
        clientes.push(cliente);
        await esperarEvento(cliente, 'connect');
        return cliente;
    }
    return { url, nuevoCliente };
}

test('sirve el inicio, el chat y el cliente de Socket.IO', async contexto => {
    const { url } = await fixture(contexto);
    for (const ruta of ['/', '/chat.html', '/socket.io/socket.io.js']) {
        const respuesta = await fetch(url + ruta);
        assert.equal(respuesta.status, 200);
        assert.ok((await respuesta.text()).length > 100);
    }
});

test('dos participantes entran, conversan y ven la lista al salir', async contexto => {
    const { nuevoCliente } = await fixture(contexto);
    const ana = await nuevoCliente();
    const luis = await nuevoCliente();
    await confirmar(ana, 'entrarChat', { nombre: 'Ana', sala: 'Python' });
    const listaNueva = esperarEvento(ana, 'listaPersona');
    const participantes = await confirmar(luis, 'entrarChat', { nombre: 'Luis', sala: 'Python' });
    assert.deepEqual((await listaNueva).map(persona => persona.nombre), ['Ana', 'Luis']);
    assert.equal(participantes.length, 2);
    const recibido = esperarEvento(luis, 'crearMensaje');
    const enviado = await confirmar(ana, 'crearMensaje', { mensaje: '¡Hola, Luis!' });
    assert.deepEqual(await recibido, enviado);
    assert.equal(enviado.nombre, 'Ana');
    const listaRestante = esperarEvento(ana, 'listaPersona');
    luis.disconnect();
    assert.deepEqual((await listaRestante).map(persona => persona.nombre), ['Ana']);
});

test('repetir la entrada a la misma sala no duplica participantes', async contexto => {
    const { nuevoCliente } = await fixture(contexto);
    const ana = await nuevoCliente();
    const datos = { nombre: 'Ana', sala: 'Python' };
    const primeraLista = await confirmar(ana, 'entrarChat', datos);
    const segundaLista = await confirmar(ana, 'entrarChat', datos);
    assert.equal(primeraLista.length, 1);
    assert.deepEqual(segundaLista, primeraLista);
});

test('entrega un mensaje privado al destinatario conectado', async contexto => {
    const { nuevoCliente } = await fixture(contexto);
    const ana = await nuevoCliente();
    const luis = await nuevoCliente();
    await confirmar(ana, 'entrarChat', { nombre: 'Ana', sala: 'Python' });
    const personas = await confirmar(luis, 'entrarChat', { nombre: 'Luis', sala: 'Python' });
    const destino = personas.find(persona => persona.nombre === 'Luis');
    const recibido = esperarEvento(luis, 'mensajePrivado');
    ana.emit('mensajePrivado', { para: destino.id, mensaje: '¿Revisamos el ejercicio?' });
    assert.equal((await recibido).mensaje, '¿Revisamos el ejercicio?');
});
