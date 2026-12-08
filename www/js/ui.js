

class UI {
	
	constructor(scene, cam){
		this.scene = scene;
		this.cam = cam;
		this.uiParts = []
		let bottomy = ZEP.bounds.bottom - 45;

		let sx = game.config.halfWidth + ZEP.zoomInv * (166);
		let sy = bottomy;//game.config.halfHeight;


		this.inventoryManager = new Inventory(ZEP.saves.data.inventory, Usables,
			{
				categoryLabels: {1: "Components", 2: "Resources", 4: "Biologicals"}
			}
		);
		this.inventoryManager.buildPanels();
		this.inventoryManager.populateInv();

		this.invElement = document.getElementById(this.inventoryManager.cfg.elementID);


		this.scope = Scope;
		this.scope.meetDeps(this.scene, this.scene.playerShip);
		this.scope.init();

		//this.input.setDefaultCursor("url(), pointer");
		let pause = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
		pause.onDown = ()=>{
			if(this.scene.paused){
				this.scene.paused = false;
				this.invElement.classList.remove("open");
			} else {
				this.scene.paused = true;
				this.invElement.classList.add("open");
			}
		}

	}








	update(t, dtfac, cycle){

		this.scope.update(t, dtfac);


		//compass
		if(cycle % 4 == 1){
			let rot = this.scene.playerShip.speed / this.scene.playerShip.props.maxPossibleSpd;
		}
	}

}