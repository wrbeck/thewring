


function addSaving(object){

	object.saves = {

		data: {"hi": "you"},

		autoSave: function(callback = () => {}){
			dataStr = JSON.stringify(this.data);
			window.electronAPI.saveGame("autosave.json", dataStr, callback);
		},

		saveGame: function(name = "autosave.json", callback  = () => {}){
			let dataStr = JSON.stringify(this.data);
			window.electronAPI.saveGame(name, dataStr, callback);
		},

		loadGame: function(name = "autosave.json", callback  = () => {}){
			window.electronAPI.loadGame(name, (err, dataStr) =>{ 
				if(err) return callback(false);
				this.data = JSON.parse(dataStr);
				callback(true);
			});
		}
	}

	return object;
}
