

class SceneTest extends Phaser.Scene {
    constructor(options){
		super(options);
		ZEP.scene = this;
		s = this;

		//all scenes require these props
		this.paused = false;

		this.mode = SCENE_MODE_SHIP_CONTROL;

		this.t = 0;
		this.dt = 0;
		this.cycle = 0;

		this.horDpAlt = 10;
		this.horDpDist = .01;


		this.updateFunctions = [];

		this.environment = {
			drag: .005,
			vertDrag: .1,
			seaDrag: 2,
			gravity: -.025,
			airBoyancy: .001,
			seaBoyancy: .05
		}

		game.altScreenY = 0;

		// !!! NOTE see other props set in controls.js
	}


	setMode(mode){
		this.mode = mode;
		return true;
	}
	

	preload (){
		this.load.atlas("sprites", "assets/sprites.png", "assets/sprites.json");
		this.load.aseprite("charrun", "assets/char-run2.png", "assets/char-run2.json");
		this.load.json("biome1polys", "assets/sprites-poly.json");    

	}

	create (){
		this.cameras.main.setZoom(ZEP.zoom);
		this.uiCam = this.cameras.add();
		this.uiCam.setZoom(ZEP.zoom);

		// this.gr = this.add.graphics();
		// this.gr.setDepth(9999999);
		
		this.mainCloudAlt = 1770;
		this.floorAlt = 1770;
		this.seaLevel = 0;
		let horizonDist = 400;
		let fadeInDist = 300;
		let decalDist = 100;
		let lightenDist = 100;
		let distCamToShip = 10;
		let camOffset = 70;//150;


		this.input.setDefaultCursor('url(assets/blank_cursor.png), pointer');
		this.cursor = this.add.sprite(0, 0,"sprites", "cursor (aim)");
		this.cursor.setDepth(ZEP_DEPTH_CURSOR);
		this.cursor.dx = 0;
		this.cursor.dy = 0;

		this.Cam = new Camera360(this, this.cameras.main, {fov: 2.5, fadeInDist: fadeInDist, horizon: horizonDist, lightenDist: lightenDist});
		this.Cam.alt = 0;

		this.ui = new UI(this, this.Cam);


		this.world = new World(this, this.Cam);
		this.world.setDecalDist(decalDist);

		let startingPos = this.world.getStartingPos(30);
		let centerPos = this.world.getCenter();

		this.weather = new Weather(this);


		this.playerShip = new Ship(this, startingPos.x, startingPos.y, this.seaLevel, "modern (bow)");
		this.playerShip.loadConfig(ShipDefs[ZEP.saves.data.ships[0]]);
		this.playerShip.resetConfig();
		this.playerShip.buildComponents();
		this.playerShip.bobs = true;
		this.playerShip.onSea = true;
		Traits.hasAnchor(this.playerShip, this);


		this.playerShip.isPlayer = true;
		this.playerShip.collisionGroup = COLLISIONS_PLAYER;
		this.playerShip.setMinDistance(0);
		this.Cam.addCollidable(this.playerShip);


		this.playerChar = new Char(this, 0, 0, 0);
		this.playerChar.setShipPart(this.playerShip, this.playerShip.hull);
		this.Cam.add(this.playerChar);



		this.Cam.add(this.playerShip);
		this.Cam.follow(this.playerShip, distCamToShip, (cam, t, dtfac)=>{
			let lookAheadSign = Math.sign(this.playerShip.angularSpeed);
			let lookAhead = 15 * Math.pow(2 * Math.abs(this.playerShip.angularSpeed), 1.25);
			this.Cam.heading = this.playerShip.heading + lookAheadSign * lookAhead;
			let smooth = .5;
			if(this.playerShip.alt < 10) smooth = .02;
			this.Cam.alt += (this.playerShip.alt + camOffset - this.Cam.alt) * smooth * dtfac;
		});


		ZEPControls.shipControls(this);


		this.T = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.T);
		this.T.on("down", (e)=>{
//console.log(this.T);
//			ZEP.showKeys(this);
			this.sunset()}
		);
		this.topColor = Phaser.Display.Color.ValueToColor(0xffbf86);
		this.botColor = Phaser.Display.Color.ValueToColor(0x84b2fc);
		this.lightness = 100;

// let w = this.add.rectangle(game.config.width * .5, game.config.height * .5, game.config.width * .5, game.config.height * .25, 0xffffff);
// ZEP.toAction(w);
this.cameras.main.setPostPipeline("FXWaterline");

		this.world.horizon.y = game.config.halfHeight + 100;
	}


		
	startFX(type = "PipePhantom", dur = 10000){
		ZEP.actionCam.setPostPipeline(type);
		if(this.fxTimer == 0) this.fxTimer = this.t + dur;
	}

	endFX(){
		ZEP.actionCam.resetPostPipeline();
		this.fxTimer = 0;
	}




	sunset(){
		let tc = Phaser.Display.Color.ValueToColor(this.topColor.color);
		tc.brighten(this.lightness);
		let bc = Phaser.Display.Color.ValueToColor(this.botColor.color);
		bc.brighten(this.lightness);
		for(let i=0;i<this.clouds.clouds.length; i++){
			this.clouds.clouds[i].body.setTint(tc.color,tc.color, bc.color, bc.color);
		}
		this.lightness -= 10;
	}



	update(t, dt){
		this.cursor.dx += (ZEP.zoomInv * this.pointerV.x - this.cursor.dx) * .5;
		this.cursor.dy += (ZEP.zoomInv * this.pointerV.y - this.cursor.dy) * .5;
		this.cursor.setPosition(ZEP.zoomInv * game.config.halfWidth + this.cursor.dx, ZEP.zoomInv * game.config.halfHeight + this.cursor.dy);
		if(this.paused) return;
		let dtfac = dt * .059999;//.016667;//.0599999;
		this.t += dt;
		this.dt = dt;
		this.cycle++;

		this.ui.update(t, dtfac, this.cycle);

		//update added-in functions
		for(let i=0;i<this.updateFunctions.length; i++){
			this[this.updateFunctions[i]](this.t, dtfac, this.cycle);
		}

		this.playerShip.setWind(this.weather.windV);
		this.playerShip.update(this.t, dtfac);
		this.playerChar.update(this.t, dtfac);
		this.Cam.update(this.t, dtfac);


//DEBUG / OPTIMIZE
		//let cam do this????
		for(let s=0;s<this.Cam.sets.length; s++){
			let objects = this.Cam.objectSets[this.Cam.sets[s]];
			for(let i=0;i<objects.length;i++){
				if(objects[i].updates) objects[i].update(this.t, dtfac, this.cycle);
			}
		}
	}


	islandNearPlayer(isl){
		
	}
	
}