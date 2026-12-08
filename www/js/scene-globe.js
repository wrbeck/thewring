class GlobeScene extends Phaser.Scene {
    constructor(options){
		super(options);
		s = this;
		this.angleOffset = 0;
	}
	

	preload (){
			this.load.atlas("sprites", "assets/sprites.png", "assets/sprites.json");
	}

	create(){
		let mapW = 50;
		let mapH = 25;
		let seed = .7124;

		this.cameras.main.setBackgroundColor(0x080011);

		let config = {"gridSizeX":35,"options":{"incMin":0.14,"incY":0.4,"incMax":0.15,"skipNeighbor":0},"options2":{"incMin":0.088,"incY":0.1,"incMax":0.15,"skipNeighbor":0},"power":1.12,"below":0,"above":0.99,"hiBottom":0.04,"hiTop":0.13,"shift":-0.45,"skipNeighbor":5,"thinOnesRange":0,"lowsThresh":0.19,"thin2Thresh":0,"min2PerRow":0,"thin3Thresh":8,"min3PerRow":12,"keep3s":0,"isolate3dist":0,"power1":1.84,"power2":0.72,"belowZeroPow":0.32,"belowZeroMult":0,"belowZeroInc":0.015,"BZbelow":0.05,"BZkeepNthRows":2,"BZskipNeighbor":1,"skipKeepChance":0,"skipKeepWhich":0,"clearBZNearVal":9,"clearBZNearValSize":2,"lowerBZValNear":5,"keepRows":3,"useRemap":1}
		
		IsleWorld.init(mapW, mapH, config);

		let canvas = document.createElement("canvas");
		document.body.insertBefore(canvas, document.body.firstChild);
		canvas.style.transformOrigin = "left top";
		canvas.style.transform = "scale(8)";

		IsleWorld.create(seed, canvas, false);

		let rad = 600;
		let centerX = rad * .5;
		let centerY = rad * .5;
		
		this.globe = new Globe(this, rad, rad);
		this.globe.setCenter(centerX, centerY);
		this.sphere = this.add.image(centerX, centerY, "sprites", "navsprites (globe)");
		this.sphere.setDepth(0);
		this.sphere.alpha = .85;
		this.sphere.setOrigin(0);
		this.globe.setupSprites("sprites", "navsprites (icon)");

		this.globe.loadGrid(IsleWorld.map);
		this.globe.renderAll();


		this.turn = 0;
		this.turnSpeed = 0;

		this.input.keyboard.on("keydown", (e) => {
			if(e.key == "ArrowLeft"){
				e.preventDefault();
				this.turn = 1;
			} else if(e.key == "ArrowRight"){
				e.preventDefault();
				this.turn = -1;
			}
		});

		this.input.keyboard.on("keyup", (e) => {
			if(e.key == "ArrowLeft"){
				this.turn = 0;
			} else if(e.key == "ArrowRight"){
				this.turn = 0;
			}
		});

		this.globe.renderAll(this.angleOffset);





	}


	update(t, dt){
		let dtfac = dt * .059999;

		if(this.turn !== 0){
			this.turnSpeed = Phaser.Math.Clamp(this.turnSpeed + dtfac * .005 * this.turn, -.02, .02);		
		} else {
			this.turnSpeed *= (1 - .05 * dtfac);
		}

		this.angleOffset += this.turnSpeed * dtfac;

		if(Math.abs(this.turnSpeed) > .00001){
			this.globe.renderAll(this.angleOffset);
		}
	}

}