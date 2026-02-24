const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let favouritesWindow;

// where favourites are stored
const filePath = path.join(__dirname, 'data', 'favourites.json');

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

function createFavouritesWindow() {
  favouritesWindow = new BrowserWindow({
    width: 600,
    height: 600,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  favouritesWindow.loadFile(path.join(__dirname, 'renderer', 'favourites.html'));
}

app.whenReady().then(createMainWindow);

// open favourites page
ipcMain.on('open-favourites-window', () => {
  createFavouritesWindow();
});

// save new favourite
ipcMain.on('save-favourite', (event, stopData) => {
  let favourites = [];

  if (fs.existsSync(filePath)) {
    favourites = JSON.parse(fs.readFileSync(filePath));
  }

  favourites.push(stopData);
  fs.writeFileSync(filePath, JSON.stringify(favourites, null, 2));
});

// get all favourites
ipcMain.handle('load-favourites', () => {
  if (fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(filePath));
  }
  return [];
});

// update existing favourite
ipcMain.on('update-favourite', (event, updatedStop) => {
  let favourites = JSON.parse(fs.readFileSync(filePath));

  favourites = favourites.map(stop =>
    stop.id === updatedStop.id
      ? { ...stop, nickname: updatedStop.nickname, note: updatedStop.note }
      : stop
  );

  fs.writeFileSync(filePath, JSON.stringify(favourites, null, 2));
});

// remove favourite
ipcMain.on('delete-favourite', (event, id) => {
  let favourites = JSON.parse(fs.readFileSync(filePath));

  favourites = favourites.filter(stop => stop.id !== id);
  fs.writeFileSync(filePath, JSON.stringify(favourites, null, 2));
});
