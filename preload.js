const { contextBridge, ipcRenderer } = require('electron/renderer')
const fs = require('fs');

contextBridge.exposeInMainWorld('electronAPI', {
	saveGame: (name, data, callback) => {
		//ipcRenderer.send('set-title', title);
		try { fs.writeFile(name, data, 'utf-8', callback); 
		}
		catch(e) { alert('Failed to save the file !');
		console.log(e); 
		}
	},
	loadGame: (name, func) => {
		try { 
			fs.readFile(name, 'utf-8', func);
		} catch(e) { alert('Failed to load the file !'); 
		}
	}
})