import axios from 'axios';
const API_KEY = process.env.WEATHER_API_KEY;

const weatherApi = axios.create({
  baseURL: `https://api.openweathermap.org/data/2.5/weather?q=London,uk&APPID=${API_KEY}`,
});

export const getWeather = async (lat: number, lon: number, part: string) => {
  const response = await weatherApi.get(
    `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&exclude=${part}&appid=${API_KEY}`,
  );
  return response.data;
};

export default weatherApi;
