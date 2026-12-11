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
		this.compassCenter = {x: game.config.halfWidth, y: game.config.halfHeight};
		this.dotPtr = -1;

		this.maxDist = 75;
		this.screenoffset = 50;

		this.pool = [];
		for(let i=0;i<2000;i++){
			let p = this.scene.add.image(0, 0, "uisprites", "dot");
			ZEP.toUI(p);
			this.pool.push(p);
		}

		this.shipDot = this.scene.add.image(0, 0, "uisprites", "shipdot");
		ZEP.toUI(this.shipDot);
	},


	trackObjects(objArray){
		this.objects = objArray;	
	},

	setCenter(pt){
		this.compassCenter.x = pt.x;
		this.compassCenter.y = pt.y;
		this.shipDot.setPosition(pt.x, pt.y + this.screenoffset);
	},


	update(t, dtfac){
		this.graphics.clear();

		//vector pointing up is always player facing dir

		//delta to rotate everything is this:
		let dh = -Phaser.Math.Angle.Wrap(this.scene.playerShip.heading);

		//go thru all tracked objects
		for(let i=0;i<this.objects.length; i++){
			this.dotPtr++;
			if(this.dotPtr == this.pool.length) this.dotPtr = 0;

			let obj = this.objects[i];

			//get vector to playership
			this.workingV.copy(obj.position);
			this.workingV.subtract(this.scene.playerShip.position);

			//rotate by dh
			this.workingV.rotate(dh - .5 * Math.PI);

			//add to actual center of scope
			this.workingV.scale(.4);

			let dist = this.workingV.length();
			if(dist > this.maxDist){
				continue;
			}


			let incline = this.workingV.y + 200;
			this.workingV.y *= .5 * (1 + incline * .001);

			this.workingV.add(this.compassCenter);
			this.workingV.y += this.screenoffset;

			//plot item or place sprite
			this.pool[this.dotPtr].setPosition(this.workingV.x, this.workingV.y);
		}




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