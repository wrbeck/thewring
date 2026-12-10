const Scope = {

	focusObj: null,
	scene: null,
	objects: [],

	meetDeps(scene, focusObj){
		this.scene = scene;
		this.focusObj = focusObj;
	},

	init(){
		this.workingV = new Phaser.Math.Vector2();
		this.graphics = this.scene.add.graphics();
		this.graphics.setDepth(9999999);
		this.compassColor = 0xff0000;
		this.compassNeedleLen = 20;
		this.compassCenter = {x: game.config.width * .5, y: ZEP.bounds.bottom - 50};

		// this.bg = this.scene.add.image(game.config.halfWidth, game.config.height, "uisprites", "scopebg");
		// ZEP.toUI(this.bg);
		// this.bg.setOrigin(.5, 1);

		this.pool = [];
		for(let i=0;i<200;i++){
			let p = this.scene.add.image(0, 0, "uisprites", "dot");
			ZEP.toUI(p);
		}
	},


	trackObjects(objArray){
		
	},

	update(t, dtfac){
		this.graphics.clear();

		//vector pointing up is always player facing dir

		//delta to rotate everything is this:
		let dh = -this.scene.playerShip.heading;


		//go thru all tracked objects

		//get vector to playership
		

		//rotate by dh

		//add to actual center of scope

		//plot item or place sprite






		//north indicatior
		// this.graphics.lineStyle(2, 0xdd0000, 1.0);
		// this.graphics.beginPath();
		// this.graphics.moveTo(this.compassCenter.x, this.compassCenter.y);


		// this.compassV.setTo(x, y);
		// this.compassV.scale(this.compassNeedleLen);
		// this.compassV.add(this.compassCenter);
		// this.graphics.lineTo(this.compassV.x, this.compassV.y);
		// this.graphics.closePath();
		// this.graphics.strokePath();

		// //wind direction
		// this.graphics.lineStyle(2, 0x0000dd, 1.0);
		// this.graphics.beginPath();
		// this.graphics.moveTo(this.compassCenter.x, this.compassCenter.y);

		// h = -1.5708;// + this.scene.weather.windHeading - this.scene.playerShip.heading;
		// h += Math.random() * .05;
		// x = Math.cos(h - Math.PI) * 2;
		// y = Math.sin(h - Math.PI);

		// this.compassV.setTo(x, y);
		// this.compassV.scale(this.compassNeedleLen);
		// this.compassV.add(this.compassCenter);
		// this.graphics.lineTo(this.compassV.x, this.compassV.y);
		// this.graphics.closePath();
		// this.graphics.strokePath();

	}

	
}