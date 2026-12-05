

class UI {
	
	constructor(scene, cam){
		this.scene = scene;
		this.cam = cam;
		this.graphics = scene.add.graphics();
		this.graphics.setDepth(9999999);
		this.compassColor = 0xff0000;
		this.compassNeedleLen = 20;
		this.compassCenter = {x: game.config.width * .5, y: ZEP.bounds.bottom - 50};
		this.compassV = new Phaser.Math.Vector2();
		this.uiParts = []
		let bottomy = ZEP.bounds.bottom - 45;
		let compass = scene.add.image(game.config.halfWidth, bottomy, "sprites", "compass (compass)");
		compass.setDepth(9999998);
		ZEP.toUI(compass);
		let glass = scene.add.image(game.config.halfWidth + 1, ZEP.bounds.bottom - 46, "sprites", "compass (compassGlass)"); 
		glass.setDepth(10000010);
		ZEP.toUI(glass);
		this.chMarker1 = scene.add.image(0, 0, "sprites", "closeHaul");
		this.chMarker1.setDepth(10000005);
		ZEP.toUI(this.chMarker1);
		this.chMarker2 = scene.add.image(0, 0, "sprites", "closeHaul");
		this.chMarker2.setDepth(10000005);
		ZEP.toUI(this.chMarker2);

		let sx = game.config.halfWidth + ZEP.zoomInv * (166);
		let sy = bottomy;//game.config.halfHeight;
		this.speedometer = scene.add.image(sx, sy, "sprites", "compass (speedbase)");
		this.speedometer.setDepth(ZEP_DEPTH_UI);
		ZEP.toUI(this.speedometer);

		this.speedneedle = scene.add.image(sx, sy, "sprites", "compass (speedneedle)");
		this.speedneedle.setOrigin(1, 0);
		this.speedneedle.setDepth(ZEP_DEPTH_UI + 1);
		ZEP.toUI(this.speedneedle);

		this.speedotop = scene.add.image(sx, sy, "sprites", "compass (speedtop)");
		this.speedRangeInv = Math.PI * .75;
		this.speedotop.setDepth(ZEP_DEPTH_UI + 2);
		ZEP.toUI(this.speedotop);

		this.inventoryManager = new Inventory(ZEP.saves.data.inventory, Usables,
			{
				categoryLabels: {1: "Components", 2: "Resources", 4: "Biologicals"}
			}
		);
		this.inventoryManager.buildPanels();
		this.inventoryManager.populateInv();

		this.invElement = document.getElementById(this.inventoryManager.cfg.elementID);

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

//		this.hoister = new Hoister(this.scene, this);
	}

	placeCloseHaulMarkers(angle){
		angle *= 2;
		let portAngle = -.5 * Math.PI - angle;
		let starAngle = -.5 * Math.PI + angle;
		let x = Math.cos(portAngle) * this.compassNeedleLen;
		let y = Math.sin(portAngle) * this.compassNeedleLen;
		this.chMarker1.setPosition(this.compassCenter.x + x, this.compassCenter.y + y);

		x = Math.cos(starAngle) * this.compassNeedleLen;
		y = Math.sin(starAngle) * this.compassNeedleLen;
		this.chMarker2.setPosition(this.compassCenter.x + x, this.compassCenter.y + y);
	}


	// hideHoist(){
	// 	this.hoister.hide();
	// }

	// hoistOneNotch(){
	// 	let full = this.scene.playerShip.sail.hoistOneNotch();
	// 	if(full){
	// 		let mayI = this.scene.setMode(SCENE_MODE_SHIP_CONTROL);
	// 		if(mayI) this.hideHoist();
	// 	}
	// }

	// showHoist(){
	// 	this.hoister.show();
	// }







	update(t, dtms, cycle){

		if(this.scene.mode == SCENE_MODE_SHIP_HOIST){
			this.hoister.update(t, dtms);
		}

		//compass
		if(cycle % 4 == 1){
			this.graphics.clear();

			//north indicatior
			this.graphics.lineStyle(2, 0xdd0000, 1.0);
			this.graphics.beginPath();
			this.graphics.moveTo(this.compassCenter.x, this.compassCenter.y);

			let h = -this.scene.playerShip.heading;
			h += Math.random() * .05;
			let x = Math.cos(h - Math.PI) * 2;
			let y = Math.sin(h - Math.PI);

			this.compassV.setTo(x, y);
			this.compassV.scale(this.compassNeedleLen);
			this.compassV.add(this.compassCenter);
			this.graphics.lineTo(this.compassV.x, this.compassV.y);
			this.graphics.closePath();
			this.graphics.strokePath();

			//wind direction
			this.graphics.lineStyle(2, 0x0000dd, 1.0);
			this.graphics.beginPath();
			this.graphics.moveTo(this.compassCenter.x, this.compassCenter.y);

			h = -1.5708;// + this.scene.weather.windHeading - this.scene.playerShip.heading;
			h += Math.random() * .05;
			x = Math.cos(h - Math.PI) * 2;
			y = Math.sin(h - Math.PI);

			this.compassV.setTo(x, y);
			this.compassV.scale(this.compassNeedleLen);
			this.compassV.add(this.compassCenter);
			this.graphics.lineTo(this.compassV.x, this.compassV.y);
			this.graphics.closePath();
			this.graphics.strokePath();

			let rot = this.scene.playerShip.speed / this.scene.playerShip.props.maxPossibleSpd;
			this.speedneedle.rotation = rot;
		}
	}

}