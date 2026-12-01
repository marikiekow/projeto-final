    let txtBusca = document.getElementById('txtBusca');
    let btnBuscar = document.getElementById('btnBuscar');
    let cidade = document.getElementById('cidade');
    let data = document.getElementById('data')
    let temperatura = document.getElementById('temperatura');
    let sensacao = document.getElementById('sensacao');
    let umidade = document.getElementById('umidade');
    let vento = document.getElementById('vento');
    let precipitacao = document.getElementById('precipitacao');
    let diaria = document.getElementById('dias');
    let porHora = document.getElementById('horas');
    let selDia = document.getElementById('selDia');

function preencherDias() {
    let dataDia = new Date()

    for (let i = 0; i < 7; i++) {
        let opcao = document.createElement('option')
        opcao.value = i
        opcao.innerText = new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(dataDia)
        selDia.appendChild(opcao)

        dataDia.setDate(dataDia.getDate() + 1)
    }
}

    let cidadePadrao = 'Porto Alegre, RS, Brasil'
    let dadosTempo = {}

 
let icones = {
    0: 'sunny',
    1: 'partly-cloudy', 2: 'partly-cloudy',
    3: 'overcast',
    45: 'fog', 48: 'fog',
    51: 'drizzle', 53: 'drizzle', 55: 'drizzle', 56: 'drizzle', 57: 'drizzle',
    61: 'rain', 63: 'rain', 65: 'rain', 66: 'rain', 67: 'rain',
    80: 'rain', 81: 'rain', 82: 'rain',
    71: 'snow', 73: 'snow', 75: 'snow', 77: 'snow', 85: 'snow', 86: 'snow',
    95: 'storm', 96: 'storm', 99: 'storm'
}

let descricoes = {
    'sunny': 'Ensolarado',
    'partly-cloudy': 'Parcialmente nublado',
    'overcast': 'Nublado',
    'fog': 'Neblina',
    'drizzle': 'Garoa',
    'rain': 'Chuva',
    'snow': 'Neve',
    'storm': 'Tempestade'
}

async function buscarCidade(cidade) {
    let busca = txtBusca.value.trim () || cidadePadrao

    try{
        let response = await fetch(`https://nominatim.openstreetmap.org/search?q=${busca}&format=jsonv2&addressdetails=1&accept-language=pt-BR`)
        if (!response.ok) {
            throw new Error('Status:' + response.status)
        }

        let locais = await response.json()
        if (locais.length === 0) {
            throw new Error('Cidade não encontrada')
        }
        let local = locais[0]

    mostrarLocal(locais[0])
    buscarTempo(locais[0].lat, locais[0].lon)
    } catch (error) {
        console.log('Erro ao buscar cidade:', error.message)
    }
}

function mostrarLocal(local) {
    let endereco = local.address
    let nomeCidade = endereco.city || endereco.town || endereco.village || endereco.municipality || local.name
    let pais = endereco.country_code.toUpperCase()

    let hoje = new Intl.DateTimeFormat('pt-BR', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    }).format(new Date())

    cidade.innerHTML = `${nomeCidade}, ${pais}`
    data.innerHTML = hoje
}

async function buscarTempo(lat, lon) {
    let url = 'https://api.open-meteo.com/v1/forecast'
        + `?latitude=${lat}&longitude=${lon}`
        + '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,precipitation,wind_speed_10m'
        + '&hourly=temperature_2m,weather_code'
        + '&daily=weather_code,temperature_2m_max,temperature_2m_min'
        + '&temperature_unit=celsius&wind_speed_unit=kmh&precipitation_unit=mm'

    try {
        let response = await fetch(url);
        if (!response.ok) {
        throw new Error('Status:' + response.status)
    }   
    dadosTempo = await response.json()
    mostrarTempoAtual()
    mostrarPrevisaoDiaria()
    mostrarPrevisaoPorHora()
    } catch (error) {
        console.log('Erro ao buscar tempo:', error.message)
    }
}
function mostrarTempoAtual() {
    let atual = dadosTempo.current
    let unidades = dadosTempo.current_units

    temperatura.innerHTML = `${atual.temperature_2m} ${unidades.temperature_2m}`
    sensacao.innerHTML = `${atual.apparent_temperature} ${unidades.apparent_temperature}`
    umidade.innerHTML = `${atual.relative_humidity_2m} ${unidades.relative_humidity_2m}`
    vento.innerHTML = `${atual.wind_speed_10m} ${unidades.wind_speed_10m}`
    precipitacao.innerHTML = `${atual.precipitation} ${unidades.precipitation}`
}

function CriarIcone(codigo, classe) {
    let nomeIcone = icones[codigo]

    let img = document.createElement('img')
    img.classList.add(classe)
    img.src = `assets/icon-${nomeIcone}.webp`
    img.alt = descricoes[nomeIcone]
    img.width = 320
    img.height = 320
    return img
}

function mostrarPrevisaoDiaria() {
    diaria.innerHTML = ''
    let dias = dadosTempo.daily
    for (let i = 0; i < 7; i++) {
        let nomeDia = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' }).format(new Date(dias.time[i]))
        let dia = document.createElement('div')
        dia.classList.add('bloco', 'dia')
        
        let nome = document.createElement('p')
        nome.classList.add('dia-nome')
        nome.innerText = nomeDia

        let temps = document.createElement('div')
        temps.classList.add('dia-temps')

        let maxima = document.createElement('p')
        maxima.innerText = Math.round(dias.temperature_2m_max[i]) + '°'

        let minima = document.createElement('p')
        minima.classList.add('dia-min')
        minima.innerText = Math.round(dias.temperature_2m_min[i]) + '°'

        temps.appendChild(maxima)
        temps.appendChild(minima)

        let icone = CriarIcone(dias.weather_code[i], 'dia-icone')

        dia.appendChild(nome)
        dia.appendChild(icone)
        dia.appendChild(temps)
        diaria.appendChild(dia)
    }
}

function mostrarPrevisaoPorHora() {
    let dadosHora = dadosTempo.hourly

    let primeiraHora = Number(selDia.value) * 24
    porHora.innerHTML = ''

    for (let h = primeiraHora; h < primeiraHora + 24; h++) {
    let hora = document.createElement('div')
        hora.classList.add('hora')

    let icone = CriarIcone(dadosHora.weather_code[h], 'hora-icone')

    let texto = document.createElement('p')
        texto.classList.add('hora-texto')
        texto.innerText = new Date(dadosHora.time[h]).toLocaleString('pt-BR', { hour: '2-digit', minute: '2-digit' })

    let temp = document.createElement('p')
        temp.classList.add('hora-temp')
        temp.innerText = Math.round(dadosHora.temperature_2m[h]) + '°'

        hora.appendChild(icone)
        hora.appendChild(texto)
        hora.appendChild(temp)
        porHora.appendChild(hora)

    }
}


btnBuscar.addEventListener('click', buscarCidade);

selDia.addEventListener('change', mostrarPrevisaoPorHora);

preencherDias();
buscarCidade();
