const { app, BrowserWindow, Menu, shell, clipboard, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1100,
    height: 750,
    minWidth: 800,
    minHeight: 600,
    icon: path.join(__dirname, 'assets', 'icon.ico'),
    title: 'Tamil Converter — Unicode ↔ Bamini',
    backgroundColor: '#1A0A00',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    show: false,
    titleBarStyle: 'default'
  });

  mainWindow.loadFile('index.html');

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => { mainWindow = null; });
}

// Native menu
function buildMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Open Text File…',
          accelerator: 'CmdOrCtrl+O',
          click: async () => {
            const { filePaths } = await dialog.showOpenDialog(mainWindow, {
              filters: [{ name: 'Text Files', extensions: ['txt'] }],
              properties: ['openFile']
            });
            if (filePaths.length > 0) {
              const content = fs.readFileSync(filePaths[0], 'utf8');
              mainWindow.webContents.send('load-file', content);
            }
          }
        },
        {
          label: 'Save Output As…',
          accelerator: 'CmdOrCtrl+S',
          click: async () => {
            mainWindow.webContents.send('request-save');
          }
        },
        { type: 'separator' },
        { role: 'quit', label: 'Exit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'Convert',
      submenu: [
        {
          label: 'Unicode → Bamini',
          accelerator: 'CmdOrCtrl+1',
          click: () => mainWindow.webContents.send('set-mode', 'u2b')
        },
        {
          label: 'Bamini → Unicode',
          accelerator: 'CmdOrCtrl+2',
          click: () => mainWindow.webContents.send('set-mode', 'b2u')
        },
        { type: 'separator' },
        {
          label: 'Swap Direction',
          accelerator: 'CmdOrCtrl+Shift+S',
          click: () => mainWindow.webContents.send('swap-mode')
        },
        {
          label: 'Copy Output',
          accelerator: 'CmdOrCtrl+Shift+C',
          click: () => mainWindow.webContents.send('copy-output')
        },
        {
          label: 'Clear All',
          accelerator: 'CmdOrCtrl+Shift+X',
          click: () => mainWindow.webContents.send('clear-all')
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { type: 'separator' },
        { role: 'zoomIn', accelerator: 'CmdOrCtrl+=' },
        { role: 'zoomOut' },
        { role: 'resetZoom' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About Tamil Converter',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About Tamil Converter',
              message: 'Tamil Converter v1.0.0',
              detail: 'Bidirectional Tamil Unicode ↔ Bamini font converter.\n\nSupports all Tamil consonants, vowels, matras and special characters.\n\nBuilt with Electron.',
              buttons: ['OK'],
              icon: path.join(__dirname, 'assets', 'icon.ico')
            });
          }
        }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// IPC: save file dialog
ipcMain.handle('save-file', async (event, content) => {
  const { filePath } = await dialog.showSaveDialog(mainWindow, {
    defaultPath: 'converted-output.txt',
    filters: [{ name: 'Text Files', extensions: ['txt'] }]
  });
  if (filePath) {
    fs.writeFileSync(filePath, content, 'utf8');
    return true;
  }
  return false;
});

ipcMain.handle('write-clipboard', async (event, text) => {
  clipboard.writeText(text);
  return true;
});

app.whenReady().then(() => {
  createWindow();
  buildMenu();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
