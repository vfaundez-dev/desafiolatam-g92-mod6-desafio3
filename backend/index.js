const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

const pool = new Pool({
  host: 'localhost',
  database: 'likeme',
  user: 'postgres',
  password: 'asdf1234',
  port: 5432,
  allowExitOnIdle: true,
});

// METODOS

const getPosts = async () => {
  const { rows } = await pool.query("SELECT * FROM posts ORDER BY id DESC");
  return rows;
}

const addPost = async (titulo, descripcion, img, likes) => {
  const query = 'INSERT INTO posts (titulo, descripcion, img, likes) VALUES ($1, $2, $3, $4) RETURNING *';
  const values = [titulo, descripcion, img, likes];

  const result = await pool.query(query, values);
  return result;
}

// RUTAS

app.get('/', (req, res) => {
  res.status(200).send({
    autor: 'Vladimir Faundez',
    academia: 'Desafio Latam',
    proyecto: 'Desafio 3 - Like Me - Backend',
  });
});

app.get('/posts', async (req, res) => {
  try {

    const result = await getPosts();
    res.status(200).send({
      message: 'Post obtenidos correctamente',
      data: result,
    });

  } catch (error) {
    res.status(500).send({
      error: 'Error al obtener los posts',
      message: error.message,
    });
  }
});

app.post('/posts', async (req, res) => {
  try {
    const { titulo, descripcion, img, likes = 0 } = req.body;

    // Validamos que vengan los datos
    if (!titulo || !descripcion || !img) {
      return res.status(400).send({
        error: 'Faltan datos',
        message: 'El título, la descripción y la imagen son obligatorios',
      });
    }

    // Agregamos el post
    const result = await addPost(titulo, descripcion, img, likes);
    res.status(201).send({
      message: 'Post agregado correctamente',
      data: result.rows[0],
    });

  } catch (error) {
    res.status(500).send({
      error: 'Error al agregar el post',
      message: error.message,
    });
  }
});


// Server
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto: ${PORT}`);
});