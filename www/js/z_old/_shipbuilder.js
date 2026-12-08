var s;


class ShipBuilder extends Phaser.Scene {
    constructor(options){
		super(options);
		s = this;

		//all scenes require these props
		this.t = 0;
		this.cycle = 0;

		this.waveFreqX = 0;
		this.waveFreqY = 0;
		this.waveRateX = .0002;
		this.waveRateY = .00025;
		this.waveLength = .02;
		this.waveAmp = 0; //40;

		this.horDpAlt = 10;
		this.horDpDist = .01;
		this.mainCloudAlt = 1400;
		this.updateFunctions = [];

		this.environment = {
			drag: .0005,
			vertDrag: .00001
		}
	}
	

	preload (){
		this.load.atlas("sprites", "assets/sprites.png", "assets/sprites.json");
		this.load.aseprite("charrun", "assets/char-run2.png", "assets/char-run2.json");
	}

	create (){
		this.input.setDefaultCursor('url(assets/blank_cursor.png), pointer');
		this.cursor = this.add.sprite(0, 0,"sprites", "cursor");
		this.cursor.setDepth(ZEP_DEPTH_CURSOR);

		//this.input.setDefaultCursor("url(), pointer");
		let pause = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
		pause.onDown = ()=>{
			this.paused = this.paused ? false : true;
		}


		this.Cam = new Camera360(this, this.cameras.main, {fov: 2.5, horizon: 200});
		this.Cam.alt = 0;

		this.world = new World(this, this.Cam);

		this.clouds = new Clouds(this, this.Cam);
		this.clouds.preload(4000);
		this.clouds.densityExp = 1;
		//this.clouds.maxAlt = 100;
		this.clouds.placeBank(4000, {x: 600, y: 0}, this.mainCloudAlt, 150);

		this.playerShip = new PlayableShipV2(this, 400, 0, this.mainCloudAlt + 400, "playership");
		this.playerShip.setMinDistance(10);

		Traits.bobs(this.playerShip);
		Traits.hasAnchor(this.playerShip);

		this.Cam.add(this.playerShip);
		this.Cam.follow(this.playerShip, 2, ()=>{
			this.Cam.heading = this.playerShip.heading + 10 * this.playerShip.angularSpeed;
			this.Cam.alt = this.playerShip.alt + this.playerShip.altOff;
		});

		let obj = new Island(this, 450, 0, this.mainCloudAlt -300);
		obj.ZEPTRACK = true;
		obj.populateCam(this.Cam);

		ZEPControls.shipControls(this);
		this.ui = new UI(this, this.Cam);

		ShipEd.init(this);

	}





	update(t, dt){
		this.cursor.x += (this.pointerV.x - this.cursor.x) * .5;
		this.cursor.y += (this.pointerV.y - this.cursor.y) * .5;
		if(this.paused) return;
		let dtfac = dt * .016667;//.0599999;
		this.t += dt;
		this.cycle++;

		this.world.update(t, dt, this.cycle);
		this.ui.update(t, dt, this.cycle);

		//update added-in functions
		for(let i=0;i<this.updateFunctions.length; i++){
			this[this.updateFunctions[i]](t, dtfac, this.cycle);
		}

		this.playerShip.update(this.t, dtfac);
		this.Cam.update(this.t, dtfac);


//DEBUG / OPTIMIZE
		//let cam do this????
		for(let s=0;s<this.Cam.sets.length; s++){
			let objects = this.Cam.objectSets[this.Cam.sets[s]];
			for(let i=0;i<objects.length;i++){
				if(objects[i].updates) objects[i].update(this.t, dtfac, this.cycle);
			}
		}
		this.clouds.update(this.t, dtfac, this.cycle);
	}
	
}