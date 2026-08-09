const express = require('express');
const cors = require('cors'); // Importando o CORS para liberar o acesso ao React
const app = express();
const PORT = 3000;

// --- MIDDLEWARES ---
app.use(cors()); // Ativa o CORS para evitar erros de segurança no navegador
app.use(express.json());

// --- BANCO DE DADOS EM MEMÓRIA ---
let acervo = [
    { id: 1, titulo: "O Hobbit", autor: "J.R.R. Tolkien", ano: 1937, genero: "Fantasia" },
    { id: 2, titulo: "1984", autor: "George Orwell", ano: 1949, genero: "Distopia" }
];

let proximoId = 3;

// --- ROTAS ---

// GET /livros - Listar todos (com suporte a filtro inteligente por gênero)
app.get('/livros', (req, res) => {
    const { genero } = req.query;
    
    if (genero) {
        // O .includes() torna a busca mais dinâmica (ex: se digitar "fan", acha "Fantasia")
        // O "l.genero?." evita erros caso algum livro antigo tenha o gênero nulo/indefinido
        const filtrados = acervo.filter(l => l.genero?.toLowerCase().includes(genero.toLowerCase()));
        return res.json(filtrados);
    }
    
    res.json(acervo);
});

// GET /livros/:id - Buscar por ID
app.get('/livros/:id', (req, res) => {
    const libroId = parseInt(req.params.id);
    const livro = acervo.find(l => l.id === libroId);
    
    if (!livro) return res.status(404).json({ erro: "Livro não encontrado." });
    res.json(livro);
});

// POST /livros - Cadastrar novo livro
app.post('/livros', (req, res) => {
    const { titulo, autor, ano, genero } = req.body;
    
    // Validação simples para evitar cadastros incompletos
    if (!titulo || !autor || !ano || !genero) {
        return res.status(400).json({ erro: "Todos os campos (titulo, autor, ano, genero) são obrigatórios." });
    }
    
    const novoLivro = {
        id: proximoId++,
        titulo,
        autor,
        ano: Number(ano), // Garante que o ano seja salvo como número, não como string
        genero
    };

    acervo.push(novoLivro);
    res.status(201).json(novoLivro);
});

// PUT /livros/:id - Atualizar tudo
app.put('/livros/:id', (req, res) => {
    const libroId = parseInt(req.params.id);
    const index = acervo.findIndex(l => l.id === libroId);
    
    if (index === -1) return res.status(404).json({ erro: "Livro não encontrado." });

    const { titulo, autor, ano, genero } = req.body;
    
    if (!titulo || !autor || !ano || !genero) {
        return res.status(400).json({ erro: "Todos os campos são obrigatórios para atualização completa." });
    }

    acervo[index] = { 
        id: libroId, // Mantém o mesmo ID original
        titulo, 
        autor, 
        ano: Number(ano), 
        genero 
    };

    res.json(acervo[index]);
});

// PATCH /livros/:id - Atualizar apenas gênero ou título parcialmente
app.patch('/livros/:id', (req, res) => {
    const libroId = parseInt(req.params.id);
    const livro = acervo.find(l => l.id === libroId);
    
    if (!livro) return res.status(404).json({ erro: "Livro não encontrado." });

    const { titulo, genero } = req.body;

    if (titulo) livro.titulo = titulo;
    if (genero) livro.genero = genero;

    res.json(livro);
});

// DELETE /livros/:id - Remover livro
app.delete('/livros/:id', (req, res) => {
    const libroId = parseInt(req.params.id);
    const index = acervo.findIndex(l => l.id === libroId);
    
    if (index === -1) return res.status(404).json({ erro: "Livro não encontrado." });

    acervo.splice(index, 1);
    res.status(204).send(); // 204 No Content (sucesso sem retorno de corpo)
});

// --- INICIALIZAÇÃO DO SERVIDOR ---
app.listen(PORT, () => {
    console.log(`\x1b[32m[SERVER]\x1b[0m Servidor rodando com sucesso em http://localhost:${PORT}`);
});