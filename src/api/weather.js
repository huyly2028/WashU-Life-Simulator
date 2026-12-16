// Written with Claude Code (Claude Opus 5.5) under my direction; see README "How this was made".
// Real St. Louis weather for each calendar day, from the Open-Meteo
// historical archive. One request covers the whole academic year; each
// in-game day looks itself up by date. If the request fails or a date is
// missing, the day gets neutral weather and the game plays the same.

const ENDPOINT = 'https://archive-api.open-meteo.com/v1/archive';
const PARAMS = {
  latitude: '38.6488', // WashU (Danforth campus)
  longitude: '-90.3108',
  start_date: '2025-08-15',
  end_date: '2026-05-20',
  daily: 'temperature_2m_max,precipitation_sum,snowfall_sum,weather_code',
  timezone: 'America/Chicago',
  temperature_unit: 'fahrenheit',
};

/**
 * Fetches the year. Resolves to { [isoDate]: { tempMax, precip, snow, code } },
 * or {} on any failure (never rejects).
 */
export async function fetchYearWeather(signal) {
  try {
    const res = await fetch(`${ENDPOINT}?${new URLSearchParams(PARAMS)}`, { signal });
    if (!res.ok) return {};
    const { daily } = await res.json();
    const byDate = {};
    daily.time.forEach((date, i) => {
      byDate[date] = {
        tempMax: daily.temperature_2m_max[i],
        precip: daily.precipitation_sum[i],
        snow: daily.snowfall_sum[i],
        code: daily.weather_code[i],
      };
    });
    return byDate;
  } catch {
    return {};
  }
}

// WMO weather codes that mean snow.
const SNOW_CODES = new Set([71, 72, 73, 74, 75, 76, 77, 85, 86]);

/**
 * A day's weather as the game uses it: the four conditions surprise events
 * filter on, plus what the HUD shows. `day` is one entry from
 * fetchYearWeather, or undefined (then everything is neutral).
 *   snow:      snowfall_sum > 0 or a snow weather_code
 *   rain:      precipitation_sum >= 5 mm and not snow
 *   warmClear: max temp >= 65 °F, precipitation_sum < 1 mm, weather_code <= 3
 *   freezing:  max temp <= 25 °F
 */
export function describeWeather(day) {
  if (!day || day.tempMax == null) {
    return { known: false, snow: false, rain: false, warmClear: false, freezing: false, icon: 'weather_cloud', label: 'Weather unavailable' };
  }
  const snow = day.snow > 0 || SNOW_CODES.has(day.code);
  const rain = !snow && day.precip >= 5;
  const warmClear = day.tempMax >= 65 && day.precip < 1 && day.code <= 3;
  const freezing = day.tempMax <= 25;
  const icon = snow ? 'weather_snow' : rain || day.precip >= 1 ? 'weather_rain' : day.code <= 1 ? 'weather_sun' : 'weather_cloud';
  const sky = snow ? 'Snow' : rain ? 'Rain' : day.precip >= 1 ? 'Showers' : day.code <= 1 ? 'Clear' : 'Cloudy';
  return { known: true, snow, rain, warmClear, freezing, icon, tempMax: Math.round(day.tempMax), label: sky };
}
