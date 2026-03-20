// ⚠️ COLE SUA API KEY AQUI
const API_KEY = 'd6034ac010f3fce6e88a7ac9c3f02326';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';

// Elementos DOM
const mainContent = document.getElementById('mainContent');
const genresNav = document.getElementById('genresNav');
const mobileGenres = document.getElementById('mobileGenres');
const mobileMenu = document.getElementById('mobileMenu');
const movieModal = document.getElementById('movieModal');
const modalBody = document.getElementById('modalBody');

// Ano no footer
document.getElementById('year').textContent = new Date().getFullYear();

// Carregar gêneros
async function loadGenres() {
  try {
    const res = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=pt-BR`);
    const data = await res.json();
    const genres = data.genres.slice(0, 6);

    // Desktop
    genresNav.innerHTML = genres.map(g => 
      `<button onclick="loadByGenre(${g.id}, '${g.name}')">${g.name}</button>`
    ).join('');

    // Mobile
    mobileGenres.innerHTML = data.genres.map(g => 
      `<button onclick="loadByGenre(${g.id}, '${g.name}'); toggleMenu()">${g.name}</button>`
    ).join('');

  } catch (error) {
    console.error('Erro ao carregar gêneros:', error);
  }
}

// Carregar Home
async function loadHome() {
  mainContent.innerHTML = '<div class="loading">Carregando...</div>';
  
  try {
    const [nowPlaying, popular, topRated] = await Promise.all([
      fetch(`${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=pt-BR`).then(r => r.json()),
      fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=pt-BR`).then(r => r.json()),
      fetch(`${BASE_URL}/movie/top_rated?api_key=${API_KEY}&language=pt-BR`).then(r => r.json())
    ]);

    mainContent.innerHTML = `
      <section class="section">
        <h2 class="section-title">🎬 Em Cartaz</h2>
        <div class="movies-grid">
          ${nowPlaying.results.slice(0, 10).map(movie => createMovieCard(movie)).join('')}
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">🔥 Mais Populares</h2>
        <div class="movies-grid">
          ${popular.results.slice(0, 10).map(movie => createMovieCard(movie)).join('')}
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">⭐ Melhor Avaliados</h2>
        <div class="movies-grid">
          ${topRated.results.slice(0, 10).map(movie => createMovieCard(movie)).join('')}
        </div>
      </section>
    `;

  } catch (error) {
    mainContent.innerHTML = '<div class="error">Erro ao carregar filmes. Verifique sua API Key.</div>';
    console.error(error);
  }
}

// Criar Card de Filme
function createMovieCard(movie) {
  const year = movie.release_date ? movie.release_date.split('-')[0] : 'N/A';
  const poster = movie.poster_path ? `${IMAGE_BASE}${movie.poster_path}` : null;
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';

  return `
    <div class="movie-card" onclick="loadMovieDetails(${movie.id})">
      <div class="movie-poster">
        ${poster 
          ? `<img src="${poster}" alt="${movie.title}" loading="lazy">` 
          : '<div class="no-image">🎬</div>'
        }
        <div class="movie-rating">⭐ ${rating}</div>
      </div>
      <div class="movie-info">
        <h3 class="movie-title">${movie.title}</h3>
        <p class="movie-year">📅 ${year}</p>
      </div>
    </div>
  `;
}

// Carregar por Gênero
async function loadByGenre(genreId, genreName) {
  mainContent.innerHTML = '<div class="loading">Carregando...</div>';
  
  try {
    const res = await fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&language=pt-BR&with_genres=${genreId}`);
    const data = await res.json();

    mainContent.innerHTML = `
      <section class="section">
        <h2 class="section-title">🎭 ${genreName}</h2>
        <div class="movies-grid">
          ${data.results.map(movie => createMovieCard(movie)).join('')}
        </div>
      </section>
    `;

  } catch (error) {
    mainContent.innerHTML = '<div class="error">Erro ao carregar filmes.</div>';
    console.error(error);
  }
}

// Carregar Detalhes do Filme
async function loadMovieDetails(movieId) {
  movieModal.classList.add('active');
  modalBody.innerHTML = '<div class="loading">Carregando...</div>';

  try {
    const [movie, credits, videos] = await Promise.all([
      fetch(`${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=pt-BR`).then(r => r.json()),
      fetch(`${BASE_URL}/movie/${movieId}/credits?api_key=${API_KEY}`).then(r => r.json()),
      fetch(`${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}`).then(r => r.json())
    ]);

    const trailer = videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
    const cast = credits.cast.slice(0, 10);
    const poster = movie.poster_path ? `${IMAGE_BASE}${movie.poster_path}` : null;
    const backdrop = movie.backdrop_path ? `${BACKDROP_BASE}${movie.backdrop_path}` : null;
    const year = movie.release_date ? movie.release_date.split('-')[0] : 'N/A';

    modalBody.innerHTML = `
      <div class="modal-body">
        <div class="modal-poster">
          ${poster ? `<img src="${poster}" alt="${movie.title}">` : '<div class="no-image">🎬</div>'}
        </div>
        
        <div class="modal-info">
          <h2 class="modal-title">${movie.title}</h2>
          
          <div class="modal-meta">
            <span class="rating">⭐ ${movie.vote_average.toFixed(1)}</span>
            <span>📅 ${year}</span>
            <span>⏱️ ${movie.runtime} min</span>
            <span>📌 ${movie.status}</span>
          </div>

          <div class="modal-genres">
            ${movie.genres.map(g => `<span>${g.name}</span>`).join('')}
          </div>

          <h3>Sinopse</h3>
          <p class="modal-overview">${movie.overview || 'Sinopse não disponível.'}</p>

          ${trailer ? `
            <div class="modal-trailer">
              <h3>🎥 Trailer</h3>
              <iframe src="https://www.youtube.com/embed/${trailer.key}" allowfullscreen></iframe>
            </div>
          ` : ''}

          ${cast.length > 0 ? `
            <div class="modal-cast">
              <h3>🎭 Elenco Principal</h3>
              <div class="cast-list">
                ${cast.map(actor => `
                  <div class="cast-item">
                    ${actor.profile_path 
                      ? `<img src="${IMAGE_BASE}${actor.profile_path}" alt="${actor.name}">` 
                      : '<div class="no-photo">👤</div>'
                    }
                    <p class="cast-name">${actor.name}</p>
                    <p class="cast-character">${actor.character}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

  } catch (error) {
    modalBody.innerHTML = '<div class="error">Erro ao carregar detalhes.</div>';
    console.error(error);
  }
}

// Fechar Modal
function closeModal() {
  movieModal.classList.remove('active');
}

// Fechar modal ao clicar fora
movieModal.addEventListener('click', (e) => {
  if (e.target === movieModal) closeModal();
});

// Busca
function handleSearch(event) {
  event.preventDefault();
  const query = document.getElementById('searchInput').value.trim();
  if (query) loadSearch(query);
}

// Carregar Busca
async function loadSearch(query) {
  mainContent.innerHTML = '<div class="loading">Buscando...</div>';
  
  try {
    const res = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&language=pt-BR&query=${encodeURIComponent(query)}`);
    const data = await res.json();

    mainContent.innerHTML = `
      <section class="section">
        <h2 class="section-title">🔍 Resultados para "${query}"</h2>
        ${data.results.length > 0 
          ? `<div class="movies-grid">${data.results.map(movie => createMovieCard(movie)).join('')}</div>`
          : '<p class="error">Nenhum filme encontrado.</p>'
        }
      </section>
    `;

  } catch (error) {
    mainContent.innerHTML = '<div class="error">Erro na busca.</div>';
    console.error(error);
  }
}

// Menu Mobile
function toggleMenu() {
  mobileMenu.classList.toggle('active');
}

// Inicializar
loadGenres();
loadHome();