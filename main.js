const cities = {
  barcelona: {
    name: "Barcelona",
    country: "Spain",
    lat: 41.38,
    lon: 2.17,
    currency: "EUR"
  },
  london: {
    name: "London",
    country: "UK",
    lat: 51.50,
    lon: -0.12,
    currency: "GBP"
  },
  paris: {
    name: "Paris",
    country: "France",
    lat: 48.85,
    lon: 2.35,
    currency: "EUR"
  },
  newyork: {
    name: "New York",
    country: "USA",
    lat: 40.71,
    lon: -74.00,
    currency: "USD"
  },
  tokyo: {
    name: "Tokyo",
    country: "Japan",
    lat: 35.68,
    lon: 139.69,
    currency: "JPY"
  }
};

const selector = document.getElementById("citySelector");
const summary = document.getElementById("summary");
const weatherDiv = document.getElementById("weather");
const result = document.getElementById("result");
const message = document.getElementById("message");

let selectedCity = null;


for (let key in cities) {
  const option = document.createElement("option");
  option.value = key;
  option.textContent = cities[key].name;
  selector.appendChild(option);
}


selector.addEventListener("change", () => {
  selectedCity = cities[selector.value];
  if (selectedCity) {
    loadWeather();
    updateSummary();
  }
});


async function loadWeather() {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.lat}&longitude=${selectedCity.lon}&current_weather=true&hourly=precipitation_probability`;

    const response = await fetch(url);
    const data = await response.json();

    const temp = data.current_weather.temperature;
    const rain = data.hourly.precipitation_probability[0];

    let rainText = "";
    if (rain < 20) rainText = "☀️ Sense pluja";
    else if (rain < 50) rainText = "🌦️ Possible pluja";
    else rainText = "🌧️ Probable pluja";

    weatherDiv.innerHTML = `
      <h2>🌤️ Temps</h2>
      <p>Temperatura: ${temp}°C</p>
      <p>${rainText}</p>
    `;

    generateMessage(temp);

  } catch (error) {
    weatherDiv.innerHTML = "Error carregant el temps";
  }
}


function updateSummary() {
  summary.innerHTML = `
    <h2>${selectedCity.name}</h2>
    <p>País: ${selectedCity.country}</p>
    <p>Moneda: ${selectedCity.currency}</p>
  `;
}


document.getElementById("convertBtn").addEventListener("click", async () => {
  const amountInput = document.getElementById("amount");
  const amount = parseFloat(amountInput.value);


  if (!selectedCity) {
    result.textContent = "Primer selecciona una ciutat";
    return;
  }

  if (isNaN(amount) || amount <= 0) {
    result.textContent = "Introdueix una quantitat vàlida";
    return;
  }

  try {
    const res = await fetch(`https://api.exchangerate-api.com/v4/latest/EUR`);

    if (!res.ok) throw new Error("Error en l'API");
    
    const data = await res.json();
    const rate = data.rates[selectedCity.currency];
    const converted = (amount * rate).toFixed(2);

    result.textContent = `${amount} EUR = ${converted} ${selectedCity.currency}`;

    message.innerHTML = `
      <p>💡 Amb <strong>${amount} EUR</strong> tindràs aproximadament 
      <strong>${converted} ${selectedCity.currency}</strong> per a la teva estada a ${selectedCity.name}.</p>
    `;

  } catch (error) {
    console.error(error);
    result.textContent = "Error en el canvi de moneda";
  }
  const converted = (selectedCity.currency === 'JPY') 
    ? Math.round(amount * rate) 
    : (amount * rate).toFixed(2);
});


function generateMessage(temp) {
  let text = "";

  if (temp < 10) text = "🧥 Porta jaqueta!";
  else if (temp < 25) text = "🚶 Bon temps per passejar";
  else text = "🥵 Fa molta calor!";

  message.innerHTML = `<p>${text}</p>`;
}