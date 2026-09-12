# TransportApp

TransportApp is a desktop bus arrival application built with Electron. It allows users to check real-time KMB bus estimated arrival times and save favourite bus stops with personal nicknames and notes.

## Features

- Real-time bus ETA lookup
- Bus stop selection from the KMB API
- Display of the next upcoming bus arrivals
- Save favourite bus stops
- Add nicknames and notes for saved stops
- View, edit, and delete favourite stops
- Separate favourites window
- Local JSON storage for saved favourites

## Technologies Used

- Electron
- JavaScript
- HTML
- CSS
- Node.js
- KMB ETA API

## How To Run

Install dependencies:

```bash
npm install
```

Start the application:

```bash
npm start
```

## Project Structure

```text
TransportApp/
├── main.js
├── favourites.json
├── package.json
└── renderer/
    ├── index.html
    ├── index.js
    ├── favourites.html
    ├── favourites.js
    └── bus.css
```

## How It Works

The app starts through Electron in `main.js`, which creates the main desktop window. The renderer files handle the user interface, bus stop selection, ETA display, and favourite stop actions.

Bus stop and ETA data are fetched from the public KMB API. Favourite stops are stored locally in a JSON file, allowing users to keep frequently used stops for quick access.
