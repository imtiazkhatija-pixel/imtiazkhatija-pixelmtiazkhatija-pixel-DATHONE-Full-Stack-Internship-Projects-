const $ = selector => document.querySelector(selector);
const form = $("#searchForm");
const button = $("#searchButton");
const message = $("#message");
const weatherCodes = {
  0:["Clear sky","☀"],1:["Mainly clear","🌤"],2:["Partly cloudy","⛅"],3:["Overcast","☁"],
  45:["Fog","🌫"],48:["Rime fog","🌫"],51:["Light drizzle","🌦"],53:["Drizzle","🌦"],55:["Dense drizzle","🌧"],
  56:["Freezing drizzle","🌧"],57:["Freezing drizzle","🌧"],61:["Light rain","🌦"],63:["Rain","🌧"],65:["Heavy rain","🌧"],
  66:["Freezing rain","🌧"],67:["Heavy freezing rain","🌧"],71:["Light snow","🌨"],73:["Snow","❄"],75:["Heavy snow","❄"],
  77:["Snow grains","❄"],80:["Rain showers","🌦"],81:["Rain showers","🌧"],82:["Heavy rain showers","⛈"],
  85:["Snow showers","🌨"],86:["Heavy snow showers","❄"],95:["Thunderstorm","⛈"],96:["Thunderstorm with hail","⛈"],99:["Thunderstorm with hail","⛈"]
};
function conditionFor(code){return weatherCodes[code] || ["Variable conditions","🌡"];}
function setMessage(text,isError=false){message.textContent=text;message.classList.toggle("error",isError);}
function displayDate(value,options={weekday:"long",month:"short",day:"numeric"}){
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined,options);
}
async function getCoordinates(city){
  const url=new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.search=new URLSearchParams({name:city,count:"1",language:"en",format:"json"});
  const response=await fetch(url);
  if(!response.ok) throw new Error("Location search is temporarily unavailable.");
  const data=await response.json();
  if(!data.results?.length) throw new Error("We couldn't find that city. Check the spelling and try again.");
  return data.results[0];
}
async function getWeather(latitude,longitude){
  const url=new URL("https://api.open-meteo.com/v1/forecast");
  url.search=new URLSearchParams({
    latitude,longitude,
    current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,surface_pressure,wind_speed_10m",
    daily:"weather_code,temperature_2m_max,temperature_2m_min,uv_index_max",
    forecast_days:"5",timezone:"auto"
  });
  const response=await fetch(url);
  if(!response.ok) throw new Error("Weather data could not be loaded. Please try again.");
  return response.json();
}
function renderCurrent(place,data){
  const current=data.current;
  const [condition,icon]=conditionFor(current.weather_code);
  $("#placeName").textContent=[place.name,place.admin1,place.country].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(", ");
  $("#currentDate").textContent=`Updated ${new Date(current.time).toLocaleString(undefined,{weekday:"long",hour:"numeric",minute:"2-digit"})}`;
  $("#currentIcon").textContent=icon;
  $("#temperature").textContent=`${Math.round(current.temperature_2m)}°`;
  $("#condition").textContent=condition;
  $("#feelsLike").textContent=`Feels like ${Math.round(current.apparent_temperature)}°C`;
  $("#humidity").textContent=`${current.relative_humidity_2m}%`;
  $("#wind").textContent=`${Math.round(current.wind_speed_10m)} km/h`;
  $("#pressure").textContent=`${Math.round(current.surface_pressure)} hPa`;
  $("#uv").textContent=data.daily.uv_index_max?.[0] ?? "N/A";
}
function renderForecast(daily){
  const grid=$("#forecastGrid");grid.innerHTML="";
  daily.time.forEach((date,index)=>{
    const [condition,icon]=conditionFor(daily.weather_code[index]);
    const card=document.createElement("article");card.className="forecast-card";
    const day=document.createElement("div");day.className="day";day.textContent=displayDate(date,{weekday:"short"});
    const symbol=document.createElement("div");symbol.className="icon";symbol.textContent=icon;symbol.setAttribute("aria-label",condition);
    const temp=document.createElement("strong");temp.textContent=`${Math.round(daily.temperature_2m_max[index])}° / ${Math.round(daily.temperature_2m_min[index])}°`;
    const note=document.createElement("small");note.textContent=condition;
    card.append(day,symbol,temp,note);grid.append(card);
  });
}
async function searchCity(city){
  if(!city.trim())return;
  button.disabled=true;button.textContent="Loading...";
  setMessage(`Finding weather for ${city.trim()}...`);
  try{
    const place=await getCoordinates(city.trim());
    const data=await getWeather(place.latitude,place.longitude);
    renderCurrent(place,data);renderForecast(data.daily);
    setMessage("Weather data updated successfully. Source: Open-Meteo.");
  }catch(error){
    setMessage(error.message || "Something went wrong. Please try again.",true);
  }finally{
    button.disabled=false;button.innerHTML='Search <span>↗</span>';
  }
}
form.addEventListener("submit",event=>{event.preventDefault();searchCity($("#cityInput").value);});
searchCity("Lahore");
