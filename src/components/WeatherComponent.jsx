import React, { useState } from 'react';
import axios from 'axios';
import './WeatherComponent.css';

// ── CONFIG ──────────────────────────────────────────────────────────────────
// Replace with your free API key from https://openweathermap.org/api
const API_KEY = 'c700e0e9e0821ee58e3f488804612023';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// ── HELPER FUNCTIONS ─────────────────────────────────────────────────────────
function formatTime(unixTimestamp, timezoneOffset) {
  const date = new Date((unixTimestamp + timezoneOffset) * 1000);
  const hours = String(date.getUTCHours()).padStart(2, '0');
  const mins = String(date.getUTCMinutes()).padStart(2, '0');
  return `${hours}:${mins}`;
}

function formatDate() {
  return new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function getWindDirection(degrees) {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return directions[Math.round(degrees / 45) % 8];
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// ── WEATHER COMPONENT ─────────────────────────────────────────────────────────
function WeatherComponent() {
  const [city, setCity]       = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  // ── API CALL ──────────────────────────────────────────────────────────────
  const fetchWeather = async () => {
    if (!city.trim()) {
      setError('Please enter a city name.');
      return;
    }

    setLoading(true);
    setError('');
    setWeather(null);

    try {
      const url = `${BASE_URL}?q=${encodeURIComponent(city.trim())}&appid=${API_KEY}&units=metric`;
      const response = await axios.get(url);
      setWeather(response.data);
    } catch (err) {
      if (err.response) {
        if (err.response.status === 404) {
          setError(`City "${city}" not found. Check the spelling and try again.`);
        } else if (err.response.status === 401) {
          setError('Invalid API key. Update the API_KEY in WeatherComponent.jsx.');
        } else {
          setError(`Error ${err.response.status}: ${err.response.data?.message || 'Something went wrong.'}`);
        }
      } else {
        setError('Network error. Check your internet connection and try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // ── KEYBOARD SUPPORT ──────────────────────────────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') fetchWeather();
  };

  // ── RENDER ────────────────────────────────────────────────────────────────
  return (
    <main className="weather-app">
      {/* Header */}
      <header className="app-header">
        <div className="header-icon">☁</div>
        <h1>Weather Report</h1>
        <p>Real-time weather for any city in the world</p>
      </header>

      {/* Search */}
      <section className="search-section" aria-label="City search">
        <div className="search-bar">
          <input
            type="text"
            className="search-input"
            placeholder="Enter city name (e.g. Mumbai, London...)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="City name"
            autoComplete="off"
          />
          <button
            className="search-btn"
            onClick={fetchWeather}
            disabled={loading}
            aria-label="Search weather"
          >
            {loading ? (
              <span className="btn-loading">
                <span className="spinner-inline"></span>
                Searching...
              </span>
            ) : (
              '🔍 Search'
            )}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-box" role="alert">
            <span className="error-icon">⚠</span>
            {error}
          </div>
        )}
      </section>

      {/* Loading State */}
      {loading && (
        <div className="loading-state" aria-live="polite">
          <div className="spinner"></div>
          <p>Fetching weather for <strong>{city}</strong>…</p>
        </div>
      )}

      {/* Weather Card */}
      {weather && !loading && (
        <section className="weather-card" aria-label={`Weather data for ${weather.name}`}>
          {/* Top: City + Temp */}
          <div className="card-top">
            <div className="city-info">
              <h2 className="city-name">{weather.name}</h2>
              <p className="country">📍 {weather.sys.country}</p>
              <p className="date-text">{formatDate()}</p>
            </div>
            <div className="temp-section">
              <div className="temp-main">{Math.round(weather.main.temp)}°C</div>
              <p className="feels-like">Feels like {Math.round(weather.main.feels_like)}°C</p>
              <div className="condition-row">
                <img
                  src={`https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`}
                  alt={weather.weather[0].description}
                  className="weather-icon"
                />
                <span className="condition-label">
                  {capitalize(weather.weather[0].description)}
                </span>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="stats-grid">
            <StatCell
              icon="💧"
              label="Humidity"
              value={`${weather.main.humidity}%`}
            />
            <StatCell
              icon="💨"
              label="Wind"
              value={`${Math.round(weather.wind.speed * 3.6)} km/h ${getWindDirection(weather.wind.deg)}`}
            />
            <StatCell
              icon="🌡"
              label="Pressure"
              value={`${weather.main.pressure} hPa`}
            />
            <StatCell
              icon="👁"
              label="Visibility"
              value={`${(weather.visibility / 1000).toFixed(1)} km`}
            />
            <StatCell
              icon="🔺"
              label="High"
              value={`${Math.round(weather.main.temp_max)}°C`}
            />
            <StatCell
              icon="🔻"
              label="Low"
              value={`${Math.round(weather.main.temp_min)}°C`}
            />
          </div>

          {/* Sunrise / Sunset */}
          <div className="sun-row">
            <div className="sun-item">
              <span className="sun-icon">🌅</span>
              <div>
                <p className="sun-label">Sunrise</p>
                <p className="sun-value">{formatTime(weather.sys.sunrise, weather.timezone)}</p>
              </div>
            </div>
            <div className="sun-item">
              <span className="sun-icon">🌇</span>
              <div>
                <p className="sun-label">Sunset</p>
                <p className="sun-value">{formatTime(weather.sys.sunset, weather.timezone)}</p>
              </div>
            </div>
            <div className="sun-item">
              <span className="sun-icon">☁</span>
              <div>
                <p className="sun-label">Cloud cover</p>
                <p className="sun-value">{weather.clouds.all}%</p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Empty State */}
      {!weather && !loading && !error && (
        <div className="empty-state">
          <div className="empty-icon">🌍</div>
          <h2>No city selected</h2>
          <p>Enter a city name above and click Search to see the current weather.</p>
        </div>
      )}

      <footer className="app-footer">
        <p>Powered by <a href="https://openweathermap.org" target="_blank" rel="noreferrer">OpenWeatherMap</a></p>
      </footer>
    </main>
  );
}

// ── STAT CELL SUB-COMPONENT ───────────────────────────────────────────────────
function StatCell({ icon, label, value }) {
  return (
    <div className="stat-cell">
      <p className="stat-label">
        <span className="stat-icon" aria-hidden="true">{icon}</span>
        {label}
      </p>
      <p className="stat-value">{value}</p>
    </div>
  );
}

export default WeatherComponent;
