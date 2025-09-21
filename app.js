// Application Data
const appData = {
  sensors: [
    {"id": 1, "name": "Downtown Station", "lat": 40.7128, "lng": -74.0060, "type": "Air Quality", "status": "online", "aqi": 85, "pm25": 25.3, "pm10": 45.2, "no2": 42.1, "o3": 78.5, "so2": 12.3, "co": 1.2},
    {"id": 2, "name": "Industrial Zone", "lat": 40.7589, "lng": -73.9851, "type": "Air Quality", "status": "online", "aqi": 142, "pm25": 65.2, "pm10": 89.1, "no2": 58.7, "o3": 95.2, "so2": 28.4, "co": 2.1},
    {"id": 3, "name": "Residential Area", "lat": 40.6892, "lng": -74.0445, "type": "Air Quality", "status": "online", "aqi": 58, "pm25": 15.8, "pm10": 28.9, "no2": 28.3, "o3": 65.1, "so2": 8.2, "co": 0.8},
    {"id": 4, "name": "Park Station", "lat": 40.7831, "lng": -73.9712, "type": "Air Quality", "status": "online", "aqi": 42, "pm25": 12.1, "pm10": 22.5, "no2": 18.9, "o3": 55.3, "so2": 5.1, "co": 0.6},
    {"id": 5, "name": "Waterfront", "lat": 40.7021, "lng": -74.0124, "type": "Water Quality", "status": "online", "ph": 7.2, "turbidity": 1.8, "dissolved_oxygen": 8.5, "temperature": 18.2}
  ],
  weather: {
    current: {
      temperature: 22.5,
      humidity: 68,
      pressure: 1013.2,
      wind_speed: 12.3,
      wind_direction: 245,
      uv_index: 6,
      visibility: 8.5,
      precipitation: 0.0
    },
    forecast: [
      {"date": "2025-09-22", "high": 25, "low": 18, "condition": "sunny", "precipitation": 0, "humidity": 65, "wind": 10},
      {"date": "2025-09-23", "high": 24, "low": 19, "condition": "partly_cloudy", "precipitation": 10, "humidity": 70, "wind": 15},
      {"date": "2025-09-24", "high": 21, "low": 16, "condition": "rainy", "precipitation": 85, "humidity": 85, "wind": 20},
      {"date": "2025-09-25", "high": 23, "low": 17, "condition": "cloudy", "precipitation": 30, "humidity": 75, "wind": 12},
      {"date": "2025-09-26", "high": 26, "low": 20, "condition": "sunny", "precipitation": 0, "humidity": 60, "wind": 8},
      {"date": "2025-09-27", "high": 28, "low": 22, "condition": "sunny", "precipitation": 0, "humidity": 55, "wind": 6},
      {"date": "2025-09-28", "high": 27, "low": 21, "condition": "partly_cloudy", "precipitation": 5, "humidity": 62, "wind": 11}
    ]
  },
  alerts: [
    {"id": 1, "type": "Air Quality", "severity": "high", "message": "PM2.5 levels exceeded safe limits at Industrial Zone", "timestamp": "2025-09-21T23:15:00Z", "location": "Industrial Zone", "status": "active"},
    {"id": 2, "type": "Weather", "severity": "moderate", "message": "Thunderstorm warning for tomorrow evening", "timestamp": "2025-09-21T22:45:00Z", "location": "Region-wide", "status": "active"},
    {"id": 3, "type": "Heat", "severity": "low", "message": "UV index expected to reach 8 tomorrow", "timestamp": "2025-09-21T22:30:00Z", "location": "Region-wide", "status": "active"}
  ],
  recommendations: [
    "Reduce outdoor activities during high pollution hours",
    "Implement air filtration systems in buildings",
    "Monitor sensitive populations closely",
    "Prepare for potential weather-related disruptions"
  ]
};

// Global variables
let airQualityChart, weatherChart, map;
let gauges = {};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
  initializeApp();
});

function initializeApp() {
  setupNavigation();
  updateCurrentTime();
  updateSystemStatus();
  updateMetricCards();
  initializeCharts();
  initializeMap();
  renderForecast();
  renderAlerts();
  renderRecommendations();
  renderWeatherAlerts();
  createPollutantGauges();
  
  // Start real-time updates
  setInterval(simulateRealTimeUpdates, 5000);
  setInterval(updateCurrentTime, 1000);
}

// Navigation functionality
function setupNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const sections = document.querySelectorAll('.content-section');
  
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const targetSection = item.dataset.section;
      
      // Update active nav item
      navItems.forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      
      // Update active section
      sections.forEach(section => section.classList.remove('active'));
      const targetElement = document.getElementById(targetSection);
      if (targetElement) {
        targetElement.classList.add('active');
      }
      
      // Re-initialize charts if switching to sections that need them
      if (targetSection === 'dashboard') {
        setTimeout(() => {
          if (airQualityChart) airQualityChart.resize();
          if (weatherChart) weatherChart.resize();
          if (map) map.invalidateSize();
        }, 100);
      }
    });
  });
}

// Time updates
function updateCurrentTime() {
  const now = new Date();
  const options = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  };
  document.getElementById('currentTime').textContent = now.toLocaleDateString('en-US', options);
}

// System status updates
function updateSystemStatus() {
  document.getElementById('onlineSensors').textContent = '118/125';
  document.getElementById('dataStreams').textContent = '45';
  document.getElementById('activeAlerts').textContent = appData.alerts.length;
  document.getElementById('lastUpdate').textContent = new Date().toLocaleTimeString();
}

// Metric cards updates
function updateMetricCards() {
  const avgAQI = Math.round(appData.sensors.reduce((sum, sensor) => sum + (sensor.aqi || 0), 0) / appData.sensors.filter(s => s.aqi).length);
  document.getElementById('currentAQI').textContent = avgAQI;
  document.getElementById('currentTemp').textContent = `${Math.round(appData.weather.current.temperature * 10) / 10}°C`;
  document.getElementById('currentHumidity').textContent = `${Math.round(appData.weather.current.humidity)}%`;
  document.getElementById('currentUV').textContent = appData.weather.current.uv_index;
  document.getElementById('currentWind').textContent = `${Math.round(appData.weather.current.wind_speed * 10) / 10} km/h`;
  document.getElementById('windDirection').textContent = `${Math.round(appData.weather.current.wind_direction)}°`;
}

// Chart initialization
function initializeCharts() {
  initializeAirQualityChart();
  initializeWeatherChart();
}

function initializeAirQualityChart() {
  const ctx = document.getElementById('airQualityChart').getContext('2d');
  
  const timeLabels = [];
  const currentTime = new Date();
  for (let i = 23; i >= 0; i--) {
    const time = new Date(currentTime - i * 60 * 60 * 1000);
    timeLabels.push(time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
  }

  airQualityChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: timeLabels,
      datasets: [
        {
          label: 'PM2.5',
          data: generateTimeSeriesData(24, 15, 35, 25.3),
          borderColor: '#1FB8CD',
          backgroundColor: 'rgba(31, 184, 205, 0.1)',
          fill: false,
          tension: 0.4
        },
        {
          label: 'PM10',
          data: generateTimeSeriesData(24, 25, 55, 45.2),
          borderColor: '#FFC185',
          backgroundColor: 'rgba(255, 193, 133, 0.1)',
          fill: false,
          tension: 0.4
        },
        {
          label: 'NO₂',
          data: generateTimeSeriesData(24, 20, 60, 42.1),
          borderColor: '#B4413C',
          backgroundColor: 'rgba(180, 65, 60, 0.1)',
          fill: false,
          tension: 0.4
        },
        {
          label: 'O₃',
          data: generateTimeSeriesData(24, 50, 90, 78.5),
          borderColor: '#5D878F',
          backgroundColor: 'rgba(93, 135, 143, 0.1)',
          fill: false,
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            padding: 20
          }
        }
      },
      scales: {
        x: {
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        },
        y: {
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          },
          beginAtZero: true,
          title: {
            display: true,
            text: 'Concentration (μg/m³)'
          }
        }
      }
    }
  });
}

function initializeWeatherChart() {
  const ctx = document.getElementById('weatherChart').getContext('2d');
  
  const timeLabels = [];
  const currentTime = new Date();
  for (let i = 23; i >= 0; i--) {
    const time = new Date(currentTime - i * 60 * 60 * 1000);
    timeLabels.push(time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
  }

  weatherChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: timeLabels,
      datasets: [
        {
          label: 'Temperature (°C)',
          data: generateTimeSeriesData(24, 18, 26, 22.5),
          borderColor: '#DB4545',
          backgroundColor: 'rgba(219, 69, 69, 0.1)',
          yAxisID: 'y',
          tension: 0.4
        },
        {
          label: 'Humidity (%)',
          data: generateTimeSeriesData(24, 60, 80, 68),
          borderColor: '#1FB8CD',
          backgroundColor: 'rgba(31, 184, 205, 0.1)',
          yAxisID: 'y1',
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            usePointStyle: true,
            padding: 20
          }
        }
      },
      scales: {
        x: {
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        },
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          title: {
            display: true,
            text: 'Temperature (°C)'
          },
          grid: {
            color: 'rgba(255, 255, 255, 0.1)'
          }
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          title: {
            display: true,
            text: 'Humidity (%)'
          },
          grid: {
            drawOnChartArea: false,
          }
        }
      }
    }
  });
}

// Map initialization
function initializeMap() {
  map = L.map('mapContainer').setView([40.7128, -74.0060], 11);
  
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);

  // Add sensor markers
  appData.sensors.forEach(sensor => {
    const color = getAQIColor(sensor.aqi || 50);
    const marker = L.circleMarker([sensor.lat, sensor.lng], {
      radius: 8,
      fillColor: color,
      color: '#fff',
      weight: 2,
      opacity: 1,
      fillOpacity: 0.8
    }).addTo(map);

    const popupContent = `
      <div style="min-width: 200px;">
        <h4 style="margin: 0 0 10px 0; color: #333;">${sensor.name}</h4>
        <p style="margin: 0; color: #666;"><strong>Type:</strong> ${sensor.type}</p>
        <p style="margin: 0; color: #666;"><strong>Status:</strong> <span style="color: ${sensor.status === 'online' ? '#4CAF50' : '#f44336'}">${sensor.status}</span></p>
        ${sensor.aqi ? `<p style="margin: 0; color: #666;"><strong>AQI:</strong> ${Math.round(sensor.aqi)}</p>` : ''}
        ${sensor.pm25 ? `<p style="margin: 0; color: #666;"><strong>PM2.5:</strong> ${Math.round(sensor.pm25 * 10) / 10} μg/m³</p>` : ''}
      </div>
    `;
    
    marker.bindPopup(popupContent);
  });
}

// Forecast rendering
function renderForecast() {
  const forecastGrid = document.getElementById('forecastGrid');
  if (!forecastGrid) return;
  
  forecastGrid.innerHTML = '';

  appData.weather.forecast.forEach(day => {
    const forecastItem = document.createElement('div');
    forecastItem.className = 'forecast-item';

    const date = new Date(day.date);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const monthDay = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    forecastItem.innerHTML = `
      <div class="forecast-date">${dayName}<br>${monthDay}</div>
      <div class="forecast-icon">${getWeatherIcon(day.condition)}</div>
      <div class="forecast-temps">
        <span class="temp-high">${day.high}°</span>
        <span class="temp-low">${day.low}°</span>
      </div>
      <div style="font-size: 11px; color: var(--color-text-secondary); margin-top: 4px;">
        ${day.precipitation}% rain
      </div>
    `;

    forecastGrid.appendChild(forecastItem);
  });
}

// Alerts rendering
function renderAlerts() {
  const alertsContainer = document.getElementById('alertsContainer');
  if (!alertsContainer) return;
  
  alertsContainer.innerHTML = '';

  appData.alerts.forEach(alert => {
    const alertItem = document.createElement('div');
    alertItem.className = `alert-item ${alert.severity}`;

    const alertTime = new Date(alert.timestamp).toLocaleString();

    alertItem.innerHTML = `
      <div class="alert-header">
        <span class="alert-type">${alert.type}</span>
        <span class="alert-severity ${alert.severity}">${alert.severity}</span>
      </div>
      <div class="alert-message">${alert.message}</div>
      <div class="alert-details">
        <span>📍 ${alert.location}</span>
        <span>🕒 ${alertTime}</span>
      </div>
    `;

    alertsContainer.appendChild(alertItem);
  });
}

// Recommendations rendering
function renderRecommendations() {
  const recommendationsList = document.getElementById('recommendationsList');
  if (!recommendationsList) return;
  
  recommendationsList.innerHTML = '';

  appData.recommendations.forEach(recommendation => {
    const listItem = document.createElement('li');
    listItem.textContent = recommendation;
    recommendationsList.appendChild(listItem);
  });
}

// Weather alerts rendering
function renderWeatherAlerts() {
  const weatherAlertsContainer = document.getElementById('weatherAlerts');
  if (!weatherAlertsContainer) return;
  
  weatherAlertsContainer.innerHTML = '';

  const weatherAlerts = appData.alerts.filter(alert => alert.type === 'Weather' || alert.type === 'Heat');
  
  if (weatherAlerts.length === 0) {
    weatherAlertsContainer.innerHTML = '<p style="color: var(--color-text-secondary); font-style: italic;">No active weather alerts</p>';
    return;
  }

  weatherAlerts.forEach(alert => {
    const alertDiv = document.createElement('div');
    alertDiv.className = `weather-alert ${alert.severity}`;
    alertDiv.innerHTML = `<div class="weather-alert-text">${alert.message}</div>`;
    weatherAlertsContainer.appendChild(alertDiv);
  });
}

// Pollutant gauges
function createPollutantGauges() {
  createGauge('pm25Gauge', 25.3, 35, 'PM2.5');
  createGauge('pm10Gauge', 45.2, 50, 'PM10');
  createGauge('no2Gauge', 42.1, 100, 'NO₂');
  createGauge('o3Gauge', 78.5, 120, 'O₃');
}

function createGauge(canvasId, value, max, label) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  const centerX = canvas.width / 2;
  const centerY = canvas.height / 2;
  const radius = 50;

  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw background arc
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, Math.PI, 2 * Math.PI);
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Draw value arc
  const angle = Math.PI + (value / max) * Math.PI;
  ctx.beginPath();
  ctx.arc(centerX, centerY, radius, Math.PI, angle);
  ctx.strokeStyle = getGaugeColor(value, max);
  ctx.lineWidth = 8;
  ctx.stroke();

  // Draw center dot
  ctx.beginPath();
  ctx.arc(centerX, centerY, 4, 0, 2 * Math.PI);
  ctx.fillStyle = '#fff';
  ctx.fill();

  gauges[canvasId] = { ctx, centerX, centerY, radius, max, label };
}

function updateGauge(canvasId, newValue) {
  const gauge = gauges[canvasId];
  if (!gauge) return;
  
  const ctx = gauge.ctx;
  const canvas = ctx.canvas;

  // Clear and redraw
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background arc
  ctx.beginPath();
  ctx.arc(gauge.centerX, gauge.centerY, gauge.radius, Math.PI, 2 * Math.PI);
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Value arc
  const angle = Math.PI + (newValue / gauge.max) * Math.PI;
  ctx.beginPath();
  ctx.arc(gauge.centerX, gauge.centerY, gauge.radius, Math.PI, angle);
  ctx.strokeStyle = getGaugeColor(newValue, gauge.max);
  ctx.lineWidth = 8;
  ctx.stroke();

  // Center dot
  ctx.beginPath();
  ctx.arc(gauge.centerX, gauge.centerY, 4, 0, 2 * Math.PI);
  ctx.fillStyle = '#fff';
  ctx.fill();
}

// Real-time updates simulation
function simulateRealTimeUpdates() {
  // Update sensor data with small variations
  appData.sensors.forEach(sensor => {
    if (sensor.aqi) {
      sensor.aqi = Math.max(0, sensor.aqi + (Math.random() - 0.5) * 10);
      sensor.pm25 = Math.max(0, sensor.pm25 + (Math.random() - 0.5) * 3);
      sensor.pm10 = Math.max(0, sensor.pm10 + (Math.random() - 0.5) * 5);
      sensor.no2 = Math.max(0, sensor.no2 + (Math.random() - 0.5) * 4);
      sensor.o3 = Math.max(0, sensor.o3 + (Math.random() - 0.5) * 6);
    }
  });

  // Update weather data with proper rounding
  appData.weather.current.temperature = Math.round((appData.weather.current.temperature + (Math.random() - 0.5) * 0.5) * 10) / 10;
  appData.weather.current.humidity = Math.round(appData.weather.current.humidity + (Math.random() - 0.5) * 2);
  appData.weather.current.wind_speed = Math.round((appData.weather.current.wind_speed + (Math.random() - 0.5) * 1) * 10) / 10;

  // Update displays
  updateMetricCards();
  updateSystemStatus();
  updateChartData();
  updatePollutantGauges();

  // Update map markers
  if (map) {
    map.eachLayer(layer => {
      if (layer instanceof L.CircleMarker) {
        map.removeLayer(layer);
      }
    });
    
    appData.sensors.forEach(sensor => {
      const color = getAQIColor(sensor.aqi || 50);
      const marker = L.circleMarker([sensor.lat, sensor.lng], {
        radius: 8,
        fillColor: color,
        color: '#fff',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.8
      }).addTo(map);

      const popupContent = `
        <div style="min-width: 200px;">
          <h4 style="margin: 0 0 10px 0; color: #333;">${sensor.name}</h4>
          <p style="margin: 0; color: #666;"><strong>Type:</strong> ${sensor.type}</p>
          <p style="margin: 0; color: #666;"><strong>Status:</strong> <span style="color: ${sensor.status === 'online' ? '#4CAF50' : '#f44336'}">${sensor.status}</span></p>
          ${sensor.aqi ? `<p style="margin: 0; color: #666;"><strong>AQI:</strong> ${Math.round(sensor.aqi)}</p>` : ''}
          ${sensor.pm25 ? `<p style="margin: 0; color: #666;"><strong>PM2.5:</strong> ${Math.round(sensor.pm25 * 10) / 10} μg/m³</p>` : ''}
        </div>
      `;
      
      marker.bindPopup(popupContent);
    });
  }
}

function updateChartData() {
  if (airQualityChart) {
    // Add new data point and remove oldest
    const avgPM25 = appData.sensors.reduce((sum, s) => sum + (s.pm25 || 0), 0) / appData.sensors.filter(s => s.pm25).length;
    const avgPM10 = appData.sensors.reduce((sum, s) => sum + (s.pm10 || 0), 0) / appData.sensors.filter(s => s.pm10).length;
    const avgNO2 = appData.sensors.reduce((sum, s) => sum + (s.no2 || 0), 0) / appData.sensors.filter(s => s.no2).length;
    const avgO3 = appData.sensors.reduce((sum, s) => sum + (s.o3 || 0), 0) / appData.sensors.filter(s => s.o3).length;

    airQualityChart.data.datasets[0].data.shift();
    airQualityChart.data.datasets[0].data.push(Math.round(avgPM25 * 10) / 10);
    
    airQualityChart.data.datasets[1].data.shift();
    airQualityChart.data.datasets[1].data.push(Math.round(avgPM10 * 10) / 10);
    
    airQualityChart.data.datasets[2].data.shift();
    airQualityChart.data.datasets[2].data.push(Math.round(avgNO2 * 10) / 10);
    
    airQualityChart.data.datasets[3].data.shift();
    airQualityChart.data.datasets[3].data.push(Math.round(avgO3 * 10) / 10);

    const currentTime = new Date();
    const timeLabel = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    airQualityChart.data.labels.shift();
    airQualityChart.data.labels.push(timeLabel);

    airQualityChart.update('none');
  }

  if (weatherChart) {
    weatherChart.data.datasets[0].data.shift();
    weatherChart.data.datasets[0].data.push(Math.round(appData.weather.current.temperature * 10) / 10);
    
    weatherChart.data.datasets[1].data.shift();
    weatherChart.data.datasets[1].data.push(Math.round(appData.weather.current.humidity));

    const currentTime = new Date();
    const timeLabel = currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    weatherChart.data.labels.shift();
    weatherChart.data.labels.push(timeLabel);

    weatherChart.update('none');
  }
}

function updatePollutantGauges() {
  const avgPM25 = appData.sensors.reduce((sum, s) => sum + (s.pm25 || 0), 0) / appData.sensors.filter(s => s.pm25).length;
  const avgPM10 = appData.sensors.reduce((sum, s) => sum + (s.pm10 || 0), 0) / appData.sensors.filter(s => s.pm10).length;
  const avgNO2 = appData.sensors.reduce((sum, s) => sum + (s.no2 || 0), 0) / appData.sensors.filter(s => s.no2).length;
  const avgO3 = appData.sensors.reduce((sum, s) => sum + (s.o3 || 0), 0) / appData.sensors.filter(s => s.o3).length;

  updateGauge('pm25Gauge', avgPM25);
  updateGauge('pm10Gauge', avgPM10);
  updateGauge('no2Gauge', avgNO2);
  updateGauge('o3Gauge', avgO3);

  // Update values with proper rounding
  const pollutantValues = document.querySelectorAll('.pollutant-value');
  if (pollutantValues[0]) pollutantValues[0].textContent = `${Math.round(avgPM25 * 10) / 10} μg/m³`;
  if (pollutantValues[1]) pollutantValues[1].textContent = `${Math.round(avgPM10 * 10) / 10} μg/m³`;
  if (pollutantValues[2]) pollutantValues[2].textContent = `${Math.round(avgNO2 * 10) / 10} μg/m³`;
  if (pollutantValues[3]) pollutantValues[3].textContent = `${Math.round(avgO3 * 10) / 10} μg/m³`;
}

// Utility functions
function generateTimeSeriesData(points, min, max, current) {
  const data = [];
  for (let i = 0; i < points; i++) {
    const variation = (Math.random() - 0.5) * (max - min) * 0.3;
    const value = Math.max(min, Math.min(max, current + variation));
    data.push(Math.round(value * 10) / 10);
  }
  return data;
}

function getAQIColor(aqi) {
  if (aqi <= 50) return '#4CAF50';      // Good - Green
  if (aqi <= 100) return '#FFEB3B';     // Moderate - Yellow
  if (aqi <= 150) return '#FF9800';     // Unhealthy for Sensitive - Orange
  if (aqi <= 200) return '#F44336';     // Unhealthy - Red
  if (aqi <= 300) return '#9C27B0';     // Very Unhealthy - Purple
  return '#8D4A43';                     // Hazardous - Maroon
}

function getGaugeColor(value, max) {
  const ratio = value / max;
  if (ratio <= 0.3) return '#4CAF50';   // Good
  if (ratio <= 0.6) return '#FFEB3B';   // Moderate
  if (ratio <= 0.8) return '#FF9800';   // Unhealthy for Sensitive
  return '#F44336';                     // Unhealthy
}

function getWeatherIcon(condition) {
  const icons = {
    'sunny': '☀️',
    'partly_cloudy': '⛅',
    'cloudy': '☁️',
    'rainy': '🌧️',
    'stormy': '⛈️',
    'snowy': '❄️'
  };
  return icons[condition] || '☀️';
}