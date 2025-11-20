const express = require('express');
const bodyParser = require('body-parser');
const oracledb = require('oracledb');
const dbConfig = require('./dbconfig.js'); // Archivo con tus credenciales de Oracle

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public')); // Sirve tu index.html y styles.css

// Configuración de la conexión a Oracle (ejemplo)
async function run(data) {
    let connection;
    try {
        // 1. Obtener una conexión
        connection = await oracledb.getConnection(dbConfig);

        // 2. Consulta SQL de inserción
        const sql = `INSERT INTO POSTULANTES (NOMBRE_APELLIDO, DNI, CUIL, EMAIL, EXPECTATIVA, TIEMPO_DISPONIBLE) 
                     VALUES (:nombre, :dni, :cuil, :email, :expectativa, :tiempo)`;

        // 3. Los datos que vienen del formulario
        const binds = {
            nombre: data.nombre_apellido,
            dni: data.dni,
            cuil: data.cuil,
            email: data.mail,
            expectativa: data.expectativa_logro,
            tiempo: data.tiempo_disponible
            // ... agregar todos los campos ...
        };

        const options = {
            autoCommit: true,
            bindDefs: {
                nombre: { type: oracledb.STRING, maxSize: 100 },
                // ... definir tipos para todos los campos ...
            }
        };

        const result = await connection.execute(sql, binds, options);
        console.log("Filas insertadas: " + result.rowsAffected);
        return result.rowsAffected;

    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        if (connection) {
            try {
                await connection.close(); // Siempre cerrar la conexión
            } catch (err) {
                console.error(err);
            }
        }
    }
}

// Ruta que maneja el envío del formulario
app.post('/submit-postulacion', async (req, res) => {
    try {
        await run(req.body); // Llamar a la función de inserción con los datos del formulario
        res.send('Postulación enviada con éxito. ¡Gracias!');
    } catch (error) {
        res.status(500).send('Error al guardar la postulación: ' + error.message);
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});