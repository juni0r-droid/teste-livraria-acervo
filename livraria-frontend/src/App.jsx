import { useState, useEffect } from 'react';
import axios from 'axios';

// URL da API que criamos no index.js
const API_URL = 'http://localhost:3000/livros';

function App() {
  // --- ESTADOS (Hooks) ---
  const [livros, setLivros] = useState([]);
  
  // Estado do filtro pega o valor salvo no localStorage se o usuário já usou antes
  const [filtroGenero, setFiltroGenero] = useState(() => {
    return localStorage.getItem('ultimoFiltroGenero') || '';
  });

  // Estado que controla os campos do formulário (Cadastro e Edição)
  const [formData, setFormData] = useState({
    id: null, // Se tiver ID significa que estamos editando
    titulo: '',
    autor: '',
    ano: '',
    genero: ''
  });

  // --- EFEITO (useEffect) ---
  // Roda sempre que o input de filtro mudar. Salva no localStorage e busca na API.
  useEffect(() => {
    localStorage.setItem('ultimoFiltroGenero', filtroGenero);
    buscarLivros();
  }, [filtroGenero]);

  // --- FUNÇÕES DA API ---
  
  // GET - Buscar livros
  const buscarLivros = async () => {
    try {
      const url = filtroGenero ? `${API_URL}?genero=${filtroGenero}` : API_URL;
      const response = await axios.get(url);
      setLivros(response.data);
    } catch (error) {
      console.error('Erro ao buscar livros:', error);
    }
  };

  // POST ou PUT - Salvar as alterações ou criar novo
  const handleSalvarLivro = async (e) => {
    e.preventDefault();
    if (!formData.titulo || !formData.autor || !formData.ano || !formData.genero) {
      alert('Preencha todos os campos!');
      return;
    }

    try {
      if (formData.id) {
        // Se tem ID, atualiza (PUT) enviando o formulário completo
        await axios.put(`${API_URL}/${formData.id}`, {
          ...formData,
          ano: Number(formData.ano)
        });
      } else {
        // Se não tem ID, cria (POST) enviando APENAS os dados do livro sem a propriedade 'id'
        const novoLivro = {
          titulo: formData.titulo,
          autor: formData.autor,
          ano: Number(formData.ano),
          genero: formData.genero
        };
        await axios.post(API_URL, novoLivro);
      }
      resetForm();
      buscarLivros();
    } catch (error) {
      console.error('Erro ao salvar:', error);
    }
  };

  // DELETE - Excluir livro
  const handleExcluirLivro = async (id) => {
    if (window.confirm('Deseja mesmo excluir este livro?')) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        buscarLivros();
      } catch (error) {
        console.error('Erro ao excluir:', error);
      }
    }
  };

  // --- AUXILIARES ---
  const handleIniciarEdicao = (livro) => {
    setFormData(livro); // Joga os dados do livro de volta para o formulário
  };

  const resetForm = () => {
    setFormData({ id: null, titulo: '', autor: '', ano: '', genero: '' });
  };

  return (
    <div style={{ padding: '30px', fontFamily: 'Segoe UI, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
      <h1>📚 Gerenciador de Acervo</h1>

      {/* FILTRO */}
      <section style={{ background: '#f4f4f5', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '5px' }}>Filtrar por Gênero:</label>
        <input
          type="text"
          placeholder="Ex: Fantasia, Distopia..."
          value={filtroGenero}
          onChange={(e) => setFiltroGenero(e.target.value)}
          style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
      </section>

      {/* FORMULÁRIO */}
      <section style={{ border: '1px solid #e4e4e7', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <h3>{formData.id ? '✏️ Editar Livro' : '➕ Adicionar Novo Livro'}</h3>
        <form onSubmit={handleSalvarLivro} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input type="text" placeholder="Título" value={formData.titulo} onChange={e => setFormData({...formData, titulo: e.target.value})} style={{ padding: '8px' }} />
          <input type="text" placeholder="Autor" value={formData.autor} onChange={e => setFormData({...formData, autor: e.target.value})} style={{ padding: '8px' }} />
          <input type="number" placeholder="Ano" value={formData.ano} onChange={e => setFormData({...formData, ano: e.target.value})} style={{ padding: '8px' }} />
          <input type="text" placeholder="Gênero" value={formData.genero} onChange={e => setFormData({...formData, genero: e.target.value})} style={{ padding: '8px' }} />
          
          <div>
            <button type="submit" style={{ padding: '8px 16px', background: '#0070f3', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', marginRight: '10px' }}>
              {formData.id ? 'Atualizar' : 'Salvar'}
            </button>
            {formData.id && <button type="button" onClick={resetForm} style={{ padding: '8px 16px' }}>Cancelar</button>}
          </div>
        </form>
      </section>

      {/* LISTA */}
      <section>
        <h3>Livros Disponíveis ({livros.length})</h3>
        {livros.length === 0 ? <p>Nenhum livro encontrado.</p> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {livros.map(livro => (
              <div key={livro.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', border: '1px solid #eee', borderRadius: '6px' }}>
                <div>
                  <strong>{livro.titulo}</strong> — {livro.autor} ({livro.ano}) <br />
                  <span style={{ fontSize: '12px', background: '#e0e7ff', padding: '2px 6px', borderRadius: '4px' }}>{livro.genero}</span>
                </div>
                <div>
                  <button onClick={() => handleIniciarEdicao(livro)} style={{ marginRight: '5px', background: '#eab308', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>Editar</button>
                  <button onClick={() => handleExcluirLivro(livro.id)} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>Excluir</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default App;