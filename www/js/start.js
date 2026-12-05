
(function(){


	ZEP.saves.loadGame("autosave.json", (save) => {
		if(false === save){
			ZEP.saves.data = DefaultSaveData;
		}

		ZEP.start();
	});


})();


