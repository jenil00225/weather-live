// Weather App JavaScript
// API Configuration
const API_KEY = '2ff6fb3ed57f674a3258b660838a475a';
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const errorMessage = document.getElementById('error-message');
const weatherSection = document.getElementById('weather-section');
const loadingSpinner = document.getElementById('loading-spinner');

// Weather display elements
const cityName = document.getElementById('city-name');
const countryName = document.getElementById('country-name');
const currentDate = document.getElementById('current-date');
const weatherIcon = document.getElementById('weather-icon');
const temperature = document.getElementById('temperature');
const weatherDesc = document.getElementById('weather-desc');
const windSpeed = document.getElementById('wind-speed');
const humidity = document.getElementById('humidity');
const visibility = document.getElementById('visibility');
const feelsLike = document.getElementById('feels-like');

// Theme toggle elements
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

// Mobile menu elements
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Initialize the application
function initializeApp() {
    // Load saved theme
    loadTheme();
    
    // Load last searched city
    loadLastSearchedCity();
    
    // Set up event listeners
    setupEventListeners();
    
    // Set current date
    updateCurrentDate();
    
    // Initialize mobile menu
    initializeMobileMenu();
}

// Set up all event listeners
function setupEventListeners() {
    // Search functionality
    if (searchBtn) {
        searchBtn.addEventListener('click', handleSearch);
    }
    
    if (cityInput) {
        cityInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                handleSearch();
            }
        });
    }
    
    // Theme toggle
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Profile link (placeholder)
    const profileLink = document.getElementById('profile-link');
    if (profileLink) {
        profileLink.addEventListener('click', function(e) {
            e.preventDefault();
            alert('Profile feature coming soon!');
        });
    }
}

// Initialize mobile menu
function initializeMobileMenu() {
    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function() {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
        
        // Close menu when clicking on a link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', function() {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }
}

// Handle search functionality
async function handleSearch() {
    const city = cityInput.value.trim();
    
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    try {
        showLoading(true);
        hideError();
        
        const weatherData = await fetchCurrentWeather(city);
        displayWeather(weatherData);
        saveLastSearchedCity(city);
        
    } catch (error) {
        console.error('Error fetching weather:', error);
        showError('City not found. Please check the spelling and try again.');
    } finally {
        showLoading(false);
    }
}

// Fetch current weather data from API
async function fetchCurrentWeather(city) {
    const url = `${API_BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
        if (response.status === 404) {
            throw new Error('City not found');
        } else if (response.status === 401) {
            throw new Error('Invalid API key');
        } else {
            throw new Error('Failed to fetch weather data');
        }
    }
    
    return await response.json();
}

// Display weather data
function displayWeather(data) {
    // Update location information
    cityName.textContent = data.name;
    countryName.textContent = data.sys.country;
    
    // Update weather icon and description
    const weather = data.weather[0];
    updateWeatherIcon(weather.icon, weather.main);
    weatherDesc.textContent = weather.description;
    
    // Update temperature
    temperature.textContent = Math.round(data.main.temp);
    
    // Update weather details
    windSpeed.textContent = `${data.wind.speed} m/s`;
    humidity.textContent = `${data.main.humidity}%`;
    visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
    
    // Update background based on weather
    updateBackground(weather.main);
    
    // Show weather section
    weatherSection.style.display = 'block';
    
    // Scroll to weather section
    weatherSection.scrollIntoView({ behavior: 'smooth' });
}

// Update weather icon based on weather condition
function updateWeatherIcon(iconCode, weatherMain) {
    const iconMap = {
        '01d': 'fas fa-sun',           // clear sky day
        '01n': 'fas fa-moon',          // clear sky night
        '02d': 'fas fa-cloud-sun',     // few clouds day
        '02n': 'fas fa-cloud-moon',    // few clouds night
        '03d': 'fas fa-cloud',         // scattered clouds
        '03n': 'fas fa-cloud',
        '04d': 'fas fa-cloud',         // broken clouds
        '04n': 'fas fa-cloud',
        '09d': 'fas fa-cloud-rain',    // shower rain
        '09n': 'fas fa-cloud-rain',
        '10d': 'fas fa-cloud-sun-rain', // rain day
        '10n': 'fas fa-cloud-moon-rain', // rain night
        '11d': 'fas fa-bolt',          // thunderstorm
        '11n': 'fas fa-bolt',
        '13d': 'fas fa-snowflake',     // snow
        '13n': 'fas fa-snowflake',
        '50d': 'fas fa-smog',          // mist
        '50n': 'fas fa-smog'
    };
    
    const iconClass = iconMap[iconCode] || 'fas fa-cloud';
    weatherIcon.className = iconClass;
    
    // Add weather-specific styling
    weatherIcon.style.color = getWeatherColor(weatherMain);
}

// Get color based on weather condition
function getWeatherColor(weatherMain) {
    const colors = {
        'Clear': '#ffd700',
        'Clouds': '#87ceeb',
        'Rain': '#4682b4',
        'Snow': '#ffffff',
        'Thunderstorm': '#8a2be2',
        'Mist': '#d3d3d3',
        'Fog': '#d3d3d3',
        'Haze': '#d3d3d3'
    };
    
    return colors[weatherMain] || '#87ceeb';
}

// Update background based on weather
function updateBackground(weatherMain) {
    // Remove existing weather classes
    body.classList.remove('weather-clear', 'weather-clouds', 'weather-rain', 'weather-snow', 'weather-thunderstorm', 'weather-mist');
    
    // Add appropriate weather class
    const weatherClass = `weather-${weatherMain.toLowerCase()}`;
    body.classList.add(weatherClass);
}

// Update current date
function updateCurrentDate() {
    if (currentDate) {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        currentDate.textContent = now.toLocaleDateString('en-US', options);
    }
}

// Theme management
function toggleTheme() {
    const currentTheme = body.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    body.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Update theme toggle icon
    const icon = themeToggle.querySelector('i');
    icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    body.setAttribute('data-theme', savedTheme);
    
    // Update theme toggle icon
    const icon = themeToggle.querySelector('i');
    icon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

// Local storage management
function saveLastSearchedCity(city) {
    localStorage.setItem('lastSearchedCity', city);
}

function loadLastSearchedCity() {
    const lastCity = localStorage.getItem('lastSearchedCity');
    if (lastCity && cityInput) {
        cityInput.value = lastCity;
        // Optionally auto-search for the last city
        // handleSearch();
    }
}

// Error handling
function showError(message) {
    if (errorMessage) {
        errorMessage.textContent = message;
        errorMessage.classList.add('show');
    }
}

function hideError() {
    if (errorMessage) {
        errorMessage.classList.remove('show');
    }
}

// Loading state management
function showLoading(show) {
    if (loadingSpinner) {
        loadingSpinner.style.display = show ? 'flex' : 'none';
    }
    
    if (searchBtn) {
        searchBtn.disabled = show;
        searchBtn.innerHTML = show ? '<i class="fas fa-spinner fa-spin"></i>' : '<i class="fas fa-search"></i>';
    }
}

// Utility functions
function formatTime(timestamp) {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatDate(timestamp) {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
    });
}

// Export functions for use in other files
window.WeatherApp = {
    fetchCurrentWeather,
    fetchForecastWeather: async function(city) {
        const url = `${API_BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Failed to fetch forecast data');
        }
        
        return await response.json();
    },
    fetchOneCallWeather: async function(lat, lon) {
        const url = `${API_BASE_URL}/onecall?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&exclude=minutely,alerts`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Failed to fetch detailed weather data');
        }
        
        return await response.json();
    },
    updateWeatherIcon,
    getWeatherColor,
    updateBackground,
    formatTime,
    formatDate
};
