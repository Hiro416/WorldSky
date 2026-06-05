const form = document.querySelector("#searchForm");
const input = document.querySelector("#locationInput");
const statusText = document.querySelector("#statusText");
const placeName = document.querySelector("#placeName");
const countryName = document.querySelector("#countryName");
const localTime = document.querySelector("#localTime");
const localDate = document.querySelector("#localDate");
const weatherText = document.querySelector("#weatherText");
const temperatureText = document.querySelector("#temperatureText");
const windText = document.querySelector("#windText");
const skyColorText = document.querySelector("#skyColorText");
const detailTitle = document.querySelector("#detailTitle");
const detailSummary = document.querySelector("#detailSummary");
const sunriseText = document.querySelector("#sunriseText");
const sunsetText = document.querySelector("#sunsetText");
const daylightText = document.querySelector("#daylightText");
const humidityText = document.querySelector("#humidityText");
const cloudCoverText = document.querySelector("#cloudCoverText");
const skyToneText = document.querySelector("#skyToneText");
const latitudeText = document.querySelector("#latitudeText");
const longitudeText = document.querySelector("#longitudeText");
const timezoneText = document.querySelector("#timezoneText");
const resultsList = document.querySelector("#resultsList");
const canvas = document.querySelector("#skyCanvas");
const ctx = canvas.getContext("2d");

const weatherLabels = {
  0: "快晴",
  1: "ほぼ晴れ",
  2: "一部くもり",
  3: "くもり",
  45: "霧",
  48: "霧氷",
  51: "弱い霧雨",
  53: "霧雨",
  55: "強い霧雨",
  56: "冷たい霧雨",
  57: "強い冷たい霧雨",
  61: "小雨",
  63: "雨",
  65: "強い雨",
  66: "冷たい雨",
  67: "強い冷たい雨",
  71: "小雪",
  73: "雪",
  75: "強い雪",
  77: "雪粒",
  80: "にわか雨",
  81: "強いにわか雨",
  82: "激しいにわか雨",
  85: "にわか雪",
  86: "強いにわか雪",
  95: "雷雨",
  96: "ひょうを伴う雷雨",
  99: "強いひょうを伴う雷雨"
};

let activePlace;
let activeWeather;
let clockTimer;
let animationFrame;
let skyState = {
  top: "#68b8eb",
  middle: "#bfe7ff",
  bottom: "#f7c487",
  sun: "#fff2a4",
  cloud: 0.16,
  stars: 0,
  rain: 0,
  wind: 0,
  label: "青空"
};

function resizeCanvas() {
  const scale = window.devicePixelRatio || 1;
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = Math.max(1, Math.floor(width * scale));
  canvas.height = Math.max(1, Math.floor(height * scale));
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
}

function drawSky(time = 0) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, skyState.top);
  gradient.addColorStop(0.55, skyState.middle);
  gradient.addColorStop(1, skyState.bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  drawSun(width, height, time);
  drawStars(width, height, time);
  drawAtmosphere(width, height, time);

  animationFrame = requestAnimationFrame(drawSky);
}

function drawSun(width, height, time) {
  if (skyState.stars > 0.6) return;
  const x = width * 0.74;
  const y = height * (skyState.label.includes("夕") || skyState.label.includes("朝") ? 0.55 : 0.27);
  const pulse = Math.sin(time / 900) * 4;
  const glow = ctx.createRadialGradient(x, y, 0, x, y, 170 + pulse);
  glow.addColorStop(0, "rgba(255, 247, 177, 0.84)");
  glow.addColorStop(0.24, "rgba(255, 224, 149, 0.34)");
  glow.addColorStop(1, "rgba(255, 224, 149, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 170 + pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = skyState.sun;
  ctx.beginPath();
  ctx.arc(x, y, 42, 0, Math.PI * 2);
  ctx.fill();
}

function drawStars(width, height, time) {
  if (skyState.stars <= 0) return;
  ctx.save();
  ctx.globalAlpha = skyState.stars;
  for (let i = 0; i < 90; i += 1) {
    const x = ((i * 193) % width) + Math.sin(i) * 9;
    const y = ((i * 89) % Math.max(180, height * 0.66)) + 20;
    const radius = 0.8 + ((i * 7) % 14) / 12;
    const twinkle = 0.45 + Math.sin(time / 700 + i) * 0.26;
    ctx.fillStyle = `rgba(255, 255, 255, ${twinkle})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAtmosphere(width, height, time) {
  drawHaze(width, height);
  drawCloudVeils(width, height, time);
  drawRain(width, height, time);
}

function drawHaze(width, height) {
  const humidity = skyState.humidity ?? 55;
  const haze = clamp((humidity - 45) / 55) * 0.28 + skyState.cloud * 0.1;
  if (haze <= 0.03) return;

  ctx.save();
  const gradient = ctx.createLinearGradient(0, height * 0.2, 0, height);
  gradient.addColorStop(0, `rgba(255, 255, 255, ${haze * 0.2})`);
  gradient.addColorStop(0.55, `rgba(255, 255, 255, ${haze})`);
  gradient.addColorStop(1, `rgba(255, 255, 255, ${haze * 1.35})`);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();
}

function drawCloudVeils(width, height, time) {
  if (skyState.cloud <= 0.08) return;

  const veilCount = Math.round(2 + skyState.cloud * 5);
  const isNight = skyState.stars > 0.25;
  const windFactor = 0.55 + clamp((skyState.wind ?? 0) / 48, 0, 2) * 1.55;
  ctx.save();
  ctx.globalCompositeOperation = isNight ? "screen" : "source-over";

  for (let i = 0; i < veilCount; i += 1) {
    const drift = (time * windFactor / (115 + i * 21) + i * 283) % (width + 620);
    const x = drift - 310;
    const y = height * (0.18 + ((i * 23) % 52) / 100);
    const veilWidth = width * (0.48 + ((i * 13) % 28) / 100);
    const veilHeight = 80 + skyState.cloud * 130 + ((i * 17) % 40);
    const alpha = 0.06 + skyState.cloud * (isNight ? 0.12 : 0.18);
    drawCloudVeil(x, y, veilWidth, veilHeight, alpha, isNight);
  }

  ctx.restore();
}

function drawCloudVeil(x, y, width, height, alpha, isNight) {
  const fill = isNight ? "210, 222, 238" : "255, 255, 255";
  const gradient = ctx.createRadialGradient(x + width * 0.5, y, height * 0.06, x + width * 0.5, y, width * 0.58);
  gradient.addColorStop(0, `rgba(${fill}, ${alpha * 1.15})`);
  gradient.addColorStop(0.45, `rgba(${fill}, ${alpha})`);
  gradient.addColorStop(1, `rgba(${fill}, 0)`);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(x + width * 0.5, y, width * 0.56, height * 0.5, -0.02, 0, Math.PI * 2);
  ctx.ellipse(x + width * 0.28, y + height * 0.12, width * 0.35, height * 0.36, 0.05, 0, Math.PI * 2);
  ctx.ellipse(x + width * 0.72, y + height * 0.08, width * 0.4, height * 0.42, -0.08, 0, Math.PI * 2);
  ctx.fill();

  const linear = ctx.createLinearGradient(x, y - height * 0.25, x + width, y + height * 0.25);
  linear.addColorStop(0, `rgba(${fill}, 0)`);
  linear.addColorStop(0.35, `rgba(${fill}, ${alpha * 0.38})`);
  linear.addColorStop(0.72, `rgba(${fill}, ${alpha * 0.2})`);
  linear.addColorStop(1, `rgba(${fill}, 0)`);
  ctx.fillStyle = linear;
  ctx.fillRect(x - width * 0.1, y - height * 0.14, width * 1.2, height * 0.32);
}

function drawRain(width, height, time) {
  if (skyState.rain <= 0) return;
  ctx.save();
  const veil = ctx.createLinearGradient(0, 0, 0, height);
  veil.addColorStop(0, `rgba(30, 42, 55, ${0.02 + skyState.rain * 0.08})`);
  veil.addColorStop(1, `rgba(30, 42, 55, ${0.08 + skyState.rain * 0.13})`);
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = `rgba(232, 241, 248, ${0.16 + skyState.rain * 0.24})`;
  ctx.lineWidth = 0.7;
  ctx.lineCap = "round";
  const drops = Math.round(90 * skyState.rain);
  for (let i = 0; i < drops; i += 1) {
    const x = (i * 113 + time / 9) % (width + 90);
    const y = (i * 67 + time / 4.5) % (height + 120);
    const length = 34 + ((i * 11) % 26);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - length * 0.26, y + length);
    ctx.stroke();
  }
  ctx.restore();
}

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.style.color = isError ? "rgba(150, 32, 32, 0.68)" : "";
}

function placeLabel(place) {
  return [place.name, place.admin1, place.country].filter(Boolean).join(", ");
}

async function searchPlaces(query) {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", query);
  url.searchParams.set("count", "6");
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");
  const response = await fetch(url);
  if (!response.ok) throw new Error("地点検索に失敗しました。");
  const data = await response.json();
  return data.results || [];
}

async function fetchWeather(place) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", place.latitude);
  url.searchParams.set("longitude", place.longitude);
  url.searchParams.set("current", "temperature_2m,relative_humidity_2m,weather_code,cloud_cover,wind_speed_10m,is_day");
  url.searchParams.set("daily", "sunrise,sunset");
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("forecast_days", "1");
  const response = await fetch(url);
  if (!response.ok) throw new Error("天気の取得に失敗しました。");
  return response.json();
}

function renderResults(places, selected) {
  resultsList.innerHTML = "";
  if (!places.length) {
    resultsList.textContent = "No matching cities.";
    return;
  }

  places.forEach((place) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "result-button";
    button.setAttribute("aria-current", place.id === selected?.id ? "true" : "false");
    button.innerHTML = `<span>${placeLabel(place)}</span><span>${place.latitude.toFixed(2)}, ${place.longitude.toFixed(2)}</span>`;
    button.addEventListener("click", () => loadPlace(place, places));
    resultsList.append(button);
  });
}

function updateClock() {
  if (!activeWeather) return;
  const now = new Date();
  const formatterTime = new Intl.DateTimeFormat("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: activeWeather.timezone
  });
  const formatterDate = new Intl.DateTimeFormat("ja-JP", {
    weekday: "short",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: activeWeather.timezone
  });
  localTime.textContent = formatterTime.format(now);
  localDate.textContent = formatterDate.format(now);
}

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16)
  };
}

function rgbToHex({ r, g, b }) {
  return `#${[r, g, b].map((value) => Math.round(value).toString(16).padStart(2, "0")).join("")}`;
}

function blendHex(from, to, amount) {
  const start = hexToRgb(from);
  const end = hexToRgb(to);
  const mix = clamp(amount);
  return rgbToHex({
    r: start.r + (end.r - start.r) * mix,
    g: start.g + (end.g - start.g) * mix,
    b: start.b + (end.b - start.b) * mix
  });
}

function applyHumidityToSky(sky, current, { isRain, isSnow, isFog }) {
  const humidity = current.relative_humidity_2m ?? 55;
  const moisture = clamp((humidity - 45) / 45);
  const dryness = clamp((48 - humidity) / 38);
  const settledWeather = isRain || isSnow || isFog || sky.label.includes("くもり");
  const tuned = { ...sky };

  if (current.is_day === 1 && !settledWeather) {
    tuned.top = blendHex(tuned.top, "#d6e9f1", moisture * 0.32);
    tuned.middle = blendHex(tuned.middle, "#edf5f8", moisture * 0.4);
    tuned.bottom = blendHex(tuned.bottom, "#fff7e8", moisture * 0.34);
    tuned.top = blendHex(tuned.top, "#247fca", dryness * 0.18);
    tuned.middle = blendHex(tuned.middle, "#72c3f2", dryness * 0.12);
    tuned.cloud = Math.min(0.96, tuned.cloud + moisture * 0.12);

    if (humidity >= 78) tuned.label = sky.label.includes("夕") || sky.label.includes("朝") ? "霞んだ光" : "霞んだ青空";
    if (humidity <= 34 && !sky.label.includes("夕") && !sky.label.includes("朝")) tuned.label = "澄んだ青空";
  }

  if (current.is_day !== 1 && !isRain) {
    tuned.middle = blendHex(tuned.middle, "#253b55", moisture * 0.24);
    tuned.bottom = blendHex(tuned.bottom, "#44566b", moisture * 0.22);
    tuned.stars = Math.max(0.08, tuned.stars - moisture * 0.38);
    tuned.cloud = Math.min(0.94, tuned.cloud + moisture * 0.08);
    if (humidity >= 78) tuned.label = "霞んだ夜空";
  }

  tuned.humidity = humidity;
  tuned.wind = current.wind_speed_10m ?? 0;
  return tuned;
}

function describeSky(weather, current) {
  const hour = Number(current.time.slice(11, 13));
  const isDay = current.is_day === 1;
  const cloudCover = current.cloud_cover ?? 0;
  const code = current.weather_code;
  const isRain = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99].includes(code);
  const isSnow = [71, 73, 75, 77, 85, 86].includes(code);
  const isFog = [45, 48].includes(code);
  const isTwilight = isDay && (hour <= 7 || hour >= 17);
  let sky;

  if (!isDay) {
    sky = {
      top: "#071324",
      middle: "#10294a",
      bottom: "#243d63",
      sun: "#f7d87a",
      cloud: Math.max(0.12, cloudCover / 100),
      stars: Math.max(0.25, 1 - cloudCover / 115),
      rain: isRain ? 0.9 : 0,
      label: "夜空"
    };
  } else if (isRain) {
    sky = {
      top: "#5f788b",
      middle: "#8299a7",
      bottom: "#b9c7cc",
      sun: "#f5df9e",
      cloud: Math.max(0.78, cloudCover / 100),
      stars: 0,
      rain: code >= 80 || code >= 95 ? 1 : 0.62,
      label: "雨の灰空"
    };
  } else if (isSnow || isFog) {
    sky = {
      top: "#a7bdc9",
      middle: "#d7e2e7",
      bottom: "#f2f2ee",
      sun: "#fff3bc",
      cloud: 0.74,
      stars: 0,
      rain: isSnow ? 0.32 : 0,
      label: isSnow ? "雪の白空" : "霧の淡空"
    };
  } else if (isTwilight) {
    sky = {
      top: "#527fc2",
      middle: "#e49c8d",
      bottom: "#f5c178",
      sun: "#ffd876",
      cloud: Math.max(0.18, cloudCover / 120),
      stars: 0,
      rain: 0,
      label: hour <= 7 ? "朝焼け" : "夕焼け"
    };
  } else if (cloudCover > 74) {
    sky = {
      top: "#8ea6b4",
      middle: "#b7c7cf",
      bottom: "#d8dee0",
      sun: "#fff0ad",
      cloud: 0.92,
      stars: 0,
      rain: 0,
      label: "くもり空"
    };
  } else {
    sky = {
      top: "#4da7e3",
      middle: "#93d5f7",
      bottom: "#d9f0ff",
      sun: "#fff2a4",
      cloud: Math.max(0.08, cloudCover / 115),
      stars: 0,
      rain: 0,
      label: cloudCover > 35 ? "雲のある青空" : "青空"
    };
  }

  return applyHumidityToSky(sky, current, { isRain, isSnow, isFog });
}

function renderWeather(place, weather) {
  const current = weather.current;
  const label = weatherLabels[current.weather_code] || "天気不明";
  activePlace = place;
  activeWeather = weather;
  placeName.textContent = place.name;
  countryName.textContent = [place.admin1, place.country].filter(Boolean).join(", ");
  detailTitle.textContent = `${place.name}の空`;
  detailSummary.textContent = `${placeLabel(place)} の現在の天気、現地時間、太陽の動きをまとめています。`;
  weatherText.textContent = label;
  temperatureText.textContent = `${Math.round(current.temperature_2m)}°C`;
  windText.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  sunriseText.textContent = formatTime(weather.daily.sunrise[0]);
  sunsetText.textContent = formatTime(weather.daily.sunset[0]);
  daylightText.textContent = current.is_day ? "昼" : "夜";
  humidityText.textContent = `${Math.round(current.relative_humidity_2m ?? 0)}%`;
  cloudCoverText.textContent = `${Math.round(current.cloud_cover ?? 0)}%`;
  latitudeText.textContent = place.latitude.toFixed(4);
  longitudeText.textContent = place.longitude.toFixed(4);
  timezoneText.textContent = weather.timezone_abbreviation || weather.timezone;
  skyState = describeSky(weather, current);
  skyColorText.textContent = skyState.label;
  skyToneText.textContent = skyState.label;
  updateClock();
  clearInterval(clockTimer);
  clockTimer = setInterval(updateClock, 1000);
}

function formatTime(value) {
  if (!value) return "--";
  return value.slice(11, 16);
}

async function loadPlace(place, places = []) {
  setStatus(`Loading ${placeLabel(place)}...`);
  form.querySelector("button").disabled = true;
  try {
    const weather = await fetchWeather(place);
    renderWeather(place, weather);
    renderResults(places.length ? places : [place], place);
    setStatus("Press Enter to search another city.");
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    form.querySelector("button").disabled = false;
  }
}

async function handleSearch(event) {
  event.preventDefault();
  const query = input.value.trim();
  if (!query) return;
  setStatus("Searching...");
  form.querySelector("button").disabled = true;
  try {
    const places = await searchPlaces(query);
    if (!places.length) {
      renderResults([], null);
      setStatus("No city found. Try another spelling.", true);
      return;
    }
    await loadPlace(places[0], places);
  } catch (error) {
    setStatus(error.message, true);
  } finally {
    form.querySelector("button").disabled = false;
  }
}

window.addEventListener("resize", resizeCanvas);
form.addEventListener("submit", handleSearch);

resizeCanvas();
drawSky();
searchPlaces("Tokyo").then((places) => {
  if (places[0]) loadPlace(places[0], places);
});
