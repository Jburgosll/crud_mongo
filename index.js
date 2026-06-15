const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
app.use(express.json());

// Configuración de MongoDB
const uri = "mongodb://localhost:27017";
const client = new MongoClient(uri);
const dbName = "miApp";
const collectionName = "usuarios";

let collection;


async function conectarDB() {
  try {
    await client.connect();
    const db = client.db(dbName);
    collection = db.collection(collectionName);
    console.log("✓ Conectado a MongoDB");
  } catch (error) {
    console.error("Error conectando a MongoDB:", error);
    process.exit(1);
  }
}

// GET todos los usuarios
app.get("/usuarios", async (req, res) => {
  try {
    const usuarios = await collection.find({}).toArray();
    res.json(usuarios);
  } catch (error) {
    res.status(500).json({ mensaje: "Error al obtener usuarios" });
  }
});

// GET por ID
app.get("/usuarios/:id", async (req, res) => {
  try {
    const usuario = await collection.findOne({ _id: new ObjectId(req.params.id) });
    if (!usuario) return res.status(404).json({ mensaje: "No encontrado" });
    res.json(usuario);
  } catch (error) {
    res.status(400).json({ mensaje: "ID inválido" });
  }
});

// POST crear nuevo usuario
app.post("/usuarios", async (req, res) => {
  try {
    const { nombre, email } = req.body;
    if (!nombre || !email) {
      return res.status(400).json({ mensaje: "Faltan campos" });
    }
    const nuevo = { nombre, email };
    const resultado = await collection.insertOne(nuevo);
    res.status(201).json({ _id: resultado.insertedId, ...nuevo });
  } catch (error) {
    res.status(500).json({ mensaje: "Error al crear usuario" });
  }
});

// PUT actualizar usuario
app.put("/usuarios/:id", async (req, res) => {
  try {
    const { nombre, email } = req.body;
    const actualizar = {};
    if (nombre) actualizar.nombre = nombre;
    if (email) actualizar.email = email;

    const resultado = await collection.findOneAndUpdate(
      { _id: new ObjectId(req.params.id) },
      { $set: actualizar },
      { returnDocument: "after" }
    );

    if (!resultado.value) {
      return res.status(404).json({ mensaje: "No encontrado" });
    }
    res.json(resultado.value);
  } catch (error) {
    res.status(400).json({ mensaje: "Error al actualizar" });
  }
});

// DELETE eliminar usuario
app.delete("/usuarios/:id", async (req, res) => {
  try {
    const resultado = await collection.deleteOne({ _id: new ObjectId(req.params.id) });
    if (resultado.deletedCount === 0) {
      return res.status(404).json({ mensaje: "No encontrado" });
    }
    res.json({ mensaje: "Eliminado correctamente" });
  } catch (error) {
    res.status(400).json({ mensaje: "Error al eliminar" });
  }
});


async function iniciarServidor() {
  await conectarDB();
  app.listen(3000, () => {
    console.log("✓ Servidor corriendo en http://localhost:3000");
  });
}

iniciarServidor().catch(console.error);