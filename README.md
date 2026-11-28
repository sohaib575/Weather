# Weather Portal

A single-page weather app built with HTML, CSS and JavaScript. It fetches live weather and a 5-day forecast from the OpenWeatherMap API using the Fetch API and `async/await`.

Made for **Progree Frontend Development Internship, Task 3**.

## Live Demo

- Live site (Netlify): [https://weather-now-pk.netlify.app](https://weather-now-pk.netlify.app)
- Source code (GitHub): [https://github.com/sohaib575/Weather](https://github.com/sohaib575/Weather)

## Important: API Key Required

This repository does **not** contain a working API key. To run the app, you need to add your own free key from OpenWeatherMap.

1. Create a free account at [openweathermap.org](https://openweathermap.org) and verify your email.
2. Open your profile menu and go to **My API keys**. Copy your key.
3. Open `script.js` and replace the placeholder on the first lines:

   ```js
   const API_KEY = "PASTE_YOUR_API_KEY_HERE";
   ```

   with your key:

   ```js
   const API_KEY = "your_key_here";
   ```

4. Save the file and open `index.html` in your browser (or use the Live Server extension in VS Code).

If you add your own API key, the app will work. Without it, the app shows an "API key is missing" message.

Note: a new key can take a few minutes to a couple of hours to become active. During this time the app shows an "invalid API key" message.

## Features

- Search any city to see current weather: temperature, weather description, icon, feels like, humidity, wind speed and pressure
- 5-day forecast
- Loading indicator while data is being fetched
- Clear error messages for: city not found, empty search, invalid API key, too many requests, no internet connection and slow server (timeout)
- Current weather appears first, forecast loads after it
- Results of recent searches are cached for 10 minutes
- Responsive layout for desktop, tablet and mobile
- Light blue theme

## Tips

- Cities with the same name can exist in different countries. Add a country code to choose the right one, for example `Geneva,CH` or `London,GB`.

## Technologies

- HTML5
- CSS3 (Grid, Flexbox, media queries)
- JavaScript (Fetch API, async/await, DOM manipulation)
- OpenWeatherMap API (current weather and 5-day forecast endpoints)

## Project Structure

```
Weather/
  index.html
  style.css
  script.js
  README.md
```

## Security Note

This is a frontend-only app, so the API key placed in `script.js` is visible to anyone who opens the page. Use a free key, and do not commit your real key to a public repository.
