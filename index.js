// 1. MODO ESCURO / CLARO COM MEMÓRIA LOCAL
const themeToggle = document.getElementById('themeToggle');

if (localStorage.getItem('tema_a20km') === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.textContent = '☀️';
}

themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('tema_a20km', isDark ? 'dark' : 'light');
});

// 2. NAVEGAÇÃO ENTRE PÁGINAS (SPA ROUTER)
function mudarPagina(pageId) {
    document.querySelectorAll('.page-view').forEach(sec => {
        sec.classList.remove('active');
    });

    const paginaAlvo = document.getElementById(`page-${pageId}`);
    if (paginaAlvo) {
        paginaAlvo.classList.add('active');
    }

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-page') === pageId) {
            link.classList.add('active');
        }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.nav-link, .brand').forEach(el => {
    el.addEventListener('click', function(e) {
        e.preventDefault();
        mudarPagina(this.getAttribute('data-page'));
    });
});

document.querySelectorAll('.go-to-page').forEach(btn => {
    btn.addEventListener('click', function() {
        mudarPagina(this.getAttribute('data-page'));
    });
});

// 3. METEOROLOGIA EM TEMPO REAL PARA ALMEIRIM (API Open-Meteo: Temp + Vento + Estado)
async function carregarMeteorologia() {
    const weatherEl = document.getElementById('weather-widget');
    const courtStatusEl = document.getElementById('court-status');
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=39.2089&longitude=-8.6264&current_weather=true';

    try {
        const resposta = await fetch(url);
        const dados = await resposta.json();
        const temp = Math.round(dados.current_weather.temperature);
        const vento = Math.round(dados.current_weather.windspeed);
        const code = dados.current_weather.weathercode;

        const aChover = code >= 51;
        const ventoForte = vento >= 30;
        const icone = aChover ? '🌧️' : (ventoForte ? '💨' : '☀️');
        const estadoTempo = aChover ? 'Chuva em Almeirim' : 'Bom tempo em Almeirim';

        weatherEl.innerHTML = `<span>${icone} <strong>${temp}°C</strong> • Vento ${vento} km/h — ${estadoTempo}</span>`;

        if (aChover) {
            courtStatusEl.innerHTML = `<span style="background:#ef4444;color:#fff;">⚠️ Piso Molhado (Campos sem cobertura)</span>`;
        } else if (ventoForte) {
            courtStatusEl.innerHTML = `<span>🌬️ Campos Operacionais (Atenção ao vento)</span>`;
        } else {
            courtStatusEl.innerHTML = `<span>✅ 3 Campos Piso Rápido Operacionais</span>`;
        }
    } catch (erro) {
        weatherEl.innerHTML = `<span>🌤️ Almeirim • Consulta condições locais antes do treino</span>`;
    }
}

carregarMeteorologia();

// 4. FILTRO INTERATIVO DOS HORÁRIOS DE TREINO
const filterBtns = document.querySelectorAll('.filter-btn');
const scheduleCards = document.querySelectorAll('.schedule-card');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filtro = btn.getAttribute('data-filter');

        scheduleCards.forEach(card => {
            const categoria = card.getAttribute('data-categoria');
            card.style.display = (filtro === 'todos' || filtro === categoria) ? 'block' : 'none';
        });
    });
});

// 5. NOTÍCIAS & TORNEIOS: UPLOAD DE FOTO, LER MAIS, PESQUISAR, FILTRAR E ELIMINAR
const btnToggleNoticia = document.getElementById('toggleFormNoticia');
const formNoticia = document.getElementById('formNoticia');
const listaNoticias = document.getElementById('listaNoticias');
const inputPesquisa = document.getElementById('pesquisaNoticia');
const newsFilterBtns = document.querySelectorAll('.news-filter-btn');
const semResultadosMsg = document.getElementById('semResultadosMsg');
const reporNoticiasBtn = document.getElementById('reporNoticiasBtn');
const inputFotoFicheiro = document.getElementById('fotoFicheiro');
const nomeFicheiroEscolhido = document.getElementById('nomeFicheiroEscolhido');

const FOTO_PADRAO_NOTICIA = 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=600&q=80';

const NOTICIAS_INICIAIS = [
    {
        id: 'noticia-1',
        tipo: 'campeao',
        resultado: '🏆 Campeão',
        torneio: 'Torneio Regional Ribatejo • Sub-14',
        atleta: 'Rodrigo Santos conquista o 1.º lugar',
        resumo: 'Excelente prestação nos courts de piso rápido, vencendo a final por 6-4 / 6-3 sem ceder qualquer set em todo o torneio.',
        foto: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 'noticia-2',
        tipo: 'finalista',
        resultado: '🥈 Finalista',
        torneio: 'Open Cidade de Almeirim • Absolutos',
        atleta: 'Mariana Costa chega à final feminina',
        resumo: 'Após três encontros muito disputados, a atleta da A20kmAlmeirim alcançou um brilhante 2.º lugar no quadro principal.',
        foto: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 'noticia-3',
        tipo: 'outros',
        resultado: '🎾 Meias-Finais',
        torneio: 'Circuito Jovem • Sub-12',
        atleta: 'Estreia positiva da equipa de Pré-Competição',
        resumo: 'Os nossos jovens atletas somaram as primeiras vitórias oficiais da época num fim de semana cheio de fair-play.',
        foto: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=600&q=80'
    }
];

let filtroResultadoAtual = 'todos';
let noticiasGuardadas = JSON.parse(localStorage.getItem('noticias_a20km')) || [];
let noticiasApagadas = JSON.parse(localStorage.getItem('noticias_apagadas_a20km')) || [];

btnToggleNoticia.addEventListener('click', () => {
    formNoticia.classList.toggle('hidden');
});

inputFotoFicheiro.addEventListener('change', function() {
    if (this.files && this.files[0]) {
        nomeFicheiroEscolhido.textContent = this.files[0].name;
    } else {
        nomeFicheiroEscolhido.textContent = 'Escolher Foto (opcional)';
    }
});

// Converte e redimensiona a foto escolhida para caber bem no localStorage
function lerImagemComoBase64(ficheiro) {
    return new Promise((resolve) => {
        if (!ficheiro) {
            resolve(FOTO_PADRAO_NOTICIA);
            return;
        }
        const reader = new FileReader();
        reader.onload = function(evento) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const maxWidth = 800;
                const scale = Math.min(1, maxWidth / img.width);
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.8));
            };
            img.src = evento.target.result;
        };
        reader.readAsDataURL(ficheiro);
    });
}

function classificarResultado(texto) {
    const t = texto.toLowerCase();
    if (t.includes('campe') || t.includes('1º') || t.includes('1.º') || t.includes('vencedor')) {
        return 'campeao';
    }
    if (t.includes('final') || t.includes('2º') || t.includes('2.º')) {
        return 'finalista';
    }
    return 'outros';
}

function guardarEstadoNoticias() {
    localStorage.setItem('noticias_a20km', JSON.stringify(noticiasGuardadas));
    localStorage.setItem('noticias_apagadas_a20km', JSON.stringify(noticiasApagadas));
}

function filtrarNoticias() {
    const termo = inputPesquisa.value.toLowerCase().trim();
    const cards = listaNoticias.querySelectorAll('.news-card');
    let visiveis = 0;

    cards.forEach(card => {
        const tipo = card.getAttribute('data-tipo');
        const textoCard = card.textContent.toLowerCase();

        const correspondeFiltro = (filtroResultadoAtual === 'todos' || tipo === filtroResultadoAtual);
        const correspondePesquisa = textoCard.includes(termo);

        if (correspondeFiltro && correspondePesquisa) {
            card.style.display = 'block';
            visiveis++;
        } else {
            card.style.display = 'none';
        }
    });

    if (visiveis === 0) {
        semResultadosMsg.classList.remove('hidden');
    } else {
        semResultadosMsg.classList.add('hidden');
    }
}

function criarElementoNoticia(noticia) {
    const tipo = noticia.tipo || classificarResultado(noticia.resultado);
    const novoCard = document.createElement('article');
    novoCard.className = 'news-card';
    novoCard.setAttribute('data-id', noticia.id);
    novoCard.setAttribute('data-tipo', tipo);

    const imgDiv = document.createElement('div');
    imgDiv.className = 'news-img';
    imgDiv.style.backgroundImage = `url('${noticia.foto}')`;

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-delete-news';
    deleteBtn.title = 'Eliminar notícia';
    deleteBtn.setAttribute('aria-label', 'Eliminar notícia');
    deleteBtn.textContent = '🗑️';

    const tagSpan = document.createElement('span');
    tagSpan.className = 'tag-result';
    tagSpan.textContent = noticia.resultado;

    imgDiv.appendChild(deleteBtn);
    imgDiv.appendChild(tagSpan);

    const bodyDiv = document.createElement('div');
    bodyDiv.className = 'news-body';

    const smallEl = document.createElement('small');
    smallEl.textContent = noticia.torneio;

    const h3El = document.createElement('h3');
    h3El.textContent = noticia.atleta;

    const pEl = document.createElement('p');
    pEl.textContent = noticia.resumo;

    bodyDiv.appendChild(smallEl);
    bodyDiv.appendChild(h3El);
    bodyDiv.appendChild(pEl);

    // Se o texto for longo, limita a 3 linhas e cria botão "Ler mais"
    if (noticia.resumo.length > 135) {
        pEl.classList.add('news-text-clamped');

        const readMoreBtn = document.createElement('button');
        readMoreBtn.type = 'button';
        readMoreBtn.className = 'btn-read-more';
        readMoreBtn.textContent = 'Ler mais ▾';

        readMoreBtn.addEventListener('click', () => {
            const expandido = !pEl.classList.toggle('news-text-clamped');
            readMoreBtn.textContent = expandido ? 'Ler menos ▴' : 'Ler mais ▾';
        });

        bodyDiv.appendChild(readMoreBtn);
    }

    novoCard.appendChild(imgDiv);
    novoCard.appendChild(bodyDiv);

    return novoCard;
}

function renderizarMuralCompleto() {
    listaNoticias.innerHTML = '';

    noticiasGuardadas.forEach(noticia => {
        if (!noticiasApagadas.includes(noticia.id)) {
            listaNoticias.appendChild(criarElementoNoticia(noticia));
        }
    });

    NOTICIAS_INICIAIS.forEach(noticia => {
        if (!noticiasApagadas.includes(noticia.id)) {
            listaNoticias.appendChild(criarElementoNoticia(noticia));
        }
    });

    filtrarNoticias();
}

renderizarMuralCompleto();

listaNoticias.addEventListener('click', function(e) {
    const deleteBtn = e.target.closest('.btn-delete-news');
    if (!deleteBtn) return;

    const card = deleteBtn.closest('.news-card');
    const id = card.getAttribute('data-id');

    noticiasGuardadas = noticiasGuardadas.filter(item => item.id !== id);
    if (!noticiasApagadas.includes(id)) {
        noticiasApagadas.push(id);
    }

    guardarEstadoNoticias();
    card.remove();
    filtrarNoticias();
});

reporNoticiasBtn.addEventListener('click', () => {
    noticiasApagadas = [];
    localStorage.removeItem('noticias_apagadas_a20km');
    inputPesquisa.value = '';
    filtroResultadoAtual = 'todos';
    newsFilterBtns.forEach(b => b.classList.remove('active'));
    document.querySelector('.news-filter-btn[data-resultado="todos"]').classList.add('active');
    renderizarMuralCompleto();
});

inputPesquisa.addEventListener('input', filtrarNoticias);

newsFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        newsFilterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filtroResultadoAtual = btn.getAttribute('data-resultado');
        filtrarNoticias();
    });
});

formNoticia.addEventListener('submit', async function(e) {
    e.preventDefault();

    const atletaRaw = document.getElementById('atletaNome').value.trim();
    const resultadoRaw = document.getElementById('resultadoTexto').value.trim();
    const ficheiroFoto = inputFotoFicheiro.files[0];
    const fotoDataUrl = await lerImagemComoBase64(ficheiroFoto);

    const novaNoticia = {
        id: 'noticia-' + Date.now(),
        tipo: classificarResultado(resultadoRaw),
        atleta: `${atletaRaw} em destaque`,
        torneio: document.getElementById('torneioNome').value.trim(),
        resultado: `🎾 ${resultadoRaw}`,
        resumo: document.getElementById('resumoNoticia').value.trim(),
        foto: fotoDataUrl
    };

    noticiasGuardadas.push(novaNoticia);
    guardarEstadoNoticias();

    renderizarMuralCompleto();
    this.reset();
    nomeFicheiroEscolhido.textContent = 'Escolher Foto (opcional)';
    formNoticia.classList.add('hidden');
});

// 6. FORMULÁRIO DE CONTACTO / MARCAÇÃO
document.getElementById('contactoForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const nome = document.getElementById('nomeContacto').value;
    const assunto = document.getElementById('assuntoContacto').value;

    const feedback = document.getElementById('feedbackContacto');
    feedback.textContent = `✅ Obrigado, ${nome}! Recebemos o teu pedido (${assunto}). Para marcações imediatas de court ou aulas, podes também ligar para as Piscinas de Almeirim (243 594 130).`;
    this.reset();
});

// 7. BOTÕES COPIAR TELEFONE E EMAIL
document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
        const valor = btn.getAttribute('data-copy');
        const textoOriginal = btn.textContent;

        try {
            await navigator.clipboard.writeText(valor);
            btn.textContent = '✅ Copiado!';
            setTimeout(() => {
                btn.textContent = textoOriginal;
            }, 1800);
        } catch (err) {
            btn.textContent = '❌ Erro';
            setTimeout(() => {
                btn.textContent = textoOriginal;
            }, 1800);
        }
    });
});
