

class UI {
	
	constructor(scene, cam){
		this.scene = scene;
		this.cam = cam;
		this.uiParts = []
	}

	init(){
		let bottomy = ZEP.bounds.bottom - 45;

		let sx = this.scene.uiCam.worldView.x;
		let sy = this.scene.uiCam.worldView.y;

		this.cockpitBG = this.scene.add.image(sx, sy, "uisprites", "cockpitbg");
		ZEP.toUI(this.cockpitBG);
		this.cockpitBG.setOrigin(0);

		this.panelFG = this.scene.add.image(sx, sy, "uisprites", "instruments");
		ZEP.toUI(this.panelFG);
		this.panelFG.setOrigin(.5, 1);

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
		this.scope.trackObjects(this.scene.world.inusePool);

		//this.input.setDefaultCursor("url(), pointer");
		let pause = this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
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



	showCockpit(){
		let sx = this.scene.uiCam.worldView.x;
		let sy = this.scene.uiCam.worldView.y;
		let cx = this.scene.uiCam.worldView.width * .5 + sx;
		this.cockpitBG.setPosition(sx, sy);
		this.panelFG.setPosition(cx, sy + this.scene.uiCam.worldView.height);
		this.scope.setCenter({x: this.panelFG.x, y: this.panelFG.y  - 100});
	}





	update(t, dtfac, cycle){

		this.scope.update(t, dtfac);


		//compass
		if(cycle % 4 == 1){
			let rot = this.scene.playerShip.speed / this.scene.playerShip.props.maxPossibleSpd;
		}
	}

}