// Forecast Page JavaScript
let temperatureChart = null;

// DOM Elements for forecast page
const forecastCityInput = document.getElementById('forecast-city-input');
const forecastSearchBtn = document.getElementById('forecast-search-btn');
const forecastErrorMessage = document.getElementById('forecast-error-message');
const forecastLoadingSpinner = document.getElementById('forecast-loading-spinner');
const chartSection = document.getElementById('chart-section');
const dailyForecastSection = document.getElementById('daily-forecast-section');
const hourlyForecastSection = document.getElementById('hourly-forecast-section');
const dailyForecastGrid = document.getElementById('daily-forecast-grid');
const hourlyForecastScroll = document.getElementById('hourly-forecast-scroll');

// Initialize forecast page when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('forecast.html')) {
        initializeForecastPage();
    }
});

// Initialize the forecast page
function initializeForecastPage() {
    // Load last searched city
    loadLastSearchedCity();
    
    // Set up event listeners
    setupForecastEventListeners();
}

// Set up forecast page event listeners
function setupForecastEventListeners() {
    if (forecastSearchBtn) {
        forecastSearchBtn.addEventListener('click', handleForecastSearch);
    }
    
    if (forecastCityInput) {
        forecastCityInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleForecastSearch();
            }
        });
    }
}

// Handle forecast search
async function handleForecastSearch() {
    const city = forecastCityInput.value.trim();
    
    if (!city) {
        showForecastError('Please enter a city name');
        return;
    }
    
    try {
        showForecastLoading(true);
        hideForecastError();
        
        // Fetch both current weather and forecast data
        const [currentWeather, forecastData] = await Promise.all([
            window.WeatherApp.fetchCurrentWeather(city),
            window.WeatherApp.fetchForecastWeather(city)
        ]);
        
        // Get detailed forecast data using coordinates
        const detailedForecast = await window.WeatherApp.fetchOneCallWeather(
            currentWeather.coord.lat, 
            currentWeather.coord.lon
        );
        
        // Display all forecast data
        displayForecastData(detailedForecast);
        
        // Save last searched city
        localStorage.setItem('lastSearchedCity', city);
        
    } catch (error) {
        console.error('Error fetching forecast:', error);
        showForecastError('City not found. Please check the spelling and try again.');
    } finally {
        showForecastLoading(false);
    }
}

// Display forecast data
function displayForecastData(data) {
    // Display 7-day chart
    displayTemperatureChart(data.daily);
    
    // Display daily forecast cards
    displayDailyForecast(data.daily);
    
    // Display hourly forecast
    displayHourlyForecast(data.hourly);
    
    // Show all sections
    chartSection.style.display = 'block';
    dailyForecastSection.style.display = 'block';
    hourlyForecastSection.style.display = 'block';
    
    // Scroll to chart section
    chartSection.scrollIntoView({ behavior: 'smooth' });
}

// Display temperature chart using Chart.js
function displayTemperatureChart(dailyData) {
    const ctx = document.getElementById('temperatureChart');
    
    // Destroy existing chart if it exists
    if (temperatureChart) {
        temperatureChart.destroy();
    }
    
    // Prepare data for chart
    const labels = dailyData.slice(0, 7).map(day => {
        return window.WeatherApp.formatDate(day.dt);
    });
    
    const maxTemps = dailyData.slice(0, 7).map(day => Math.round(day.temp.max));
    const minTemps = dailyData.slice(0, 7).map(day => Math.round(day.temp.min));
    
    // Create chart
    temperatureChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Max Temperature',
                data: maxTemps,
                borderColor: '#ff6b6b',
                backgroundColor: 'rgba(255, 107, 107, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#ff6b6b',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 6
            }, {
                label: 'Min Temperature',
                data: minTemps,
                borderColor: '#4ecdc4',
                backgroundColor: 'rgba(78, 205, 196, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#4ecdc4',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: getComputedStyle(document.body).getPropertyValue('--text-primary'),
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: getComputedStyle(document.body).getPropertyValue('--text-secondary'),
                        font: {
                            size: 12
                        }
                    },
                    grid: {
                        color: getComputedStyle(document.body).getPropertyValue('--border-color')
                    }
                },
                y: {
                    ticks: {
                        color: getComputedStyle(document.body).getPropertyValue('--text-secondary'),
                        font: {
                            size: 12
                        },
                        callback: function(value) {
                            return value + '°C';
                        }
                    },
                    grid: {
                        color: getComputedStyle(document.body).getPropertyValue('--border-color')
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            },
            elements: {
                point: {
                    hoverRadius: 8
                }
            }
        }
    });
}

// Display daily forecast cards
function displayDailyForecast(dailyData) {
    dailyForecastGrid.innerHTML = '';
    
    dailyData.slice(0, 7).forEach(day => {
        const dayCard = createDailyForecastCard(day);
        dailyForecastGrid.appendChild(dayCard);
    });
}

// Create daily forecast card
function createDailyForecastCard(day) {
    const card = document.createElement('div');
    card.className = 'daily-forecast-card';
    
    const weather = day.weather[0];
    const iconClass = getWeatherIconClass(weather.icon);
    const date = window.WeatherApp.formatDate(day.dt);
    
    card.innerHTML = `
        <div class="daily-date">${date}</div>
        <div class="daily-icon">
            <i class="${iconClass}"></i>
        </div>
        <div class="daily-temp">
            ${Math.round(day.temp.max)}° / ${Math.round(day.temp.min)}°
        </div>
        <div class="daily-desc">${weather.description}</div>
        <div class="daily-details">
            <div class="detail-row">
                <span>Humidity: ${day.humidity}%</span>
            </div>
            <div class="detail-row">
                <span>Wind: ${Math.round(day.wind_speed)} m/s</span>
            </div>
        </div>
    `;
    
    return card;
}

// Display hourly forecast
function displayHourlyForecast(hourlyData) {
    hourlyForecastScroll.innerHTML = '';
    
    hourlyData.slice(0, 24).forEach(hour => {
        const hourCard = createHourlyForecastCard(hour);
        hourlyForecastScroll.appendChild(hourCard);
    });
}

// Create hourly forecast card
function createHourlyForecastCard(hour) {
    const card = document.createElement('div');
    card.className = 'hourly-forecast-card';
    
    const weather = hour.weather[0];
    const iconClass = getWeatherIconClass(weather.icon);
    const time = window.WeatherApp.formatTime(hour.dt);
    
    card.innerHTML = `
        <div class="hourly-time">${time}</div>
        <div class="hourly-icon">
            <i class="${iconClass}"></i>
        </div>
        <div class="hourly-temp">${Math.round(hour.temp)}°</div>
        <div class="hourly-desc">${weather.description}</div>
        <div class="hourly-details">
            <div class="detail-row">
                <span>${hour.humidity}%</span>
            </div>
            <div class="detail-row">
                <span>${Math.round(hour.wind_speed)} m/s</span>
            </div>
        </div>
    `;
    
    return card;
}

// Get weather icon class
function getWeatherIconClass(iconCode) {
    const iconMap = {
        '01d': 'fas fa-sun',
        '01n': 'fas fa-moon',
        '02d': 'fas fa-cloud-sun',
        '02n': 'fas fa-cloud-moon',
        '03d': 'fas fa-cloud',
        '03n': 'fas fa-cloud',
        '04d': 'fas fa-cloud',
        '04n': 'fas fa-cloud',
        '09d': 'fas fa-cloud-rain',
        '09n': 'fas fa-cloud-rain',
        '10d': 'fas fa-cloud-sun-rain',
        '10n': 'fas fa-cloud-moon-rain',
        '11d': 'fas fa-bolt',
        '11n': 'fas fa-bolt',
        '13d': 'fas fa-snowflake',
        '13n': 'fas fa-snowflake',
        '50d': 'fas fa-smog',
        '50n': 'fas fa-smog'
    };
    
    return iconMap[iconCode] || 'fas fa-cloud';
}

// Load last searched city for forecast page
function loadLastSearchedCity() {
    const lastCity = localStorage.getItem('lastSearchedCity');
    if (lastCity && forecastCityInput) {
        forecastCityInput.value = lastCity;
    }
}

// Error handling for forecast page
function showForecastError(message) {
    if (forecastErrorMessage) {
        forecastErrorMessage.textContent = message;
        forecastErrorMessage.classList.add('show');
    }
}

function hideForecastError() {
    if (forecastErrorMessage) {
        forecastErrorMessage.classList.remove('show');
    }
}

// Loading state management for forecast page
function showForecastLoading(show) {
    if (forecastLoadingSpinner) {
        forecastLoadingSpinner.style.display = show ? 'flex' : 'none';
    }
    
    if (forecastSearchBtn) {
        forecastSearchBtn.disabled = show;
        forecastSearchBtn.innerHTML = show ? '<i class="fas fa-spinner fa-spin"></i>' : '<i class="fas fa-search"></i>';
    }
}

// Update chart theme when theme changes
document.addEventListener('DOMContentLoaded', function() {
    // Listen for theme changes
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'attributes' && mutation.attributeName === 'data-theme') {
                if (temperatureChart) {
                    // Update chart colors based on theme
                    const isDark = document.body.getAttribute('data-theme') === 'dark';
                    const textColor = isDark ? '#e2e8f0' : '#2d3748';
                    const secondaryColor = isDark ? '#cbd5e0' : '#4a5568';
                    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.18)';
                    
                    temperatureChart.options.plugins.legend.labels.color = textColor;
                    temperatureChart.options.scales.x.ticks.color = secondaryColor;
                    temperatureChart.options.scales.y.ticks.color = secondaryColor;
                    temperatureChart.options.scales.x.grid.color = gridColor;
                    temperatureChart.options.scales.y.grid.color = gridColor;
                    
                    temperatureChart.update();
                }
            }
        });
    });
    
    observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['data-theme']
    });
});
