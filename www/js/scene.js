var s;

//mutually exclusive modes
const SCENE_MODE_SHIP_CONTROL = 1;
const SCENE_MODE_UI_CONTROL = 2;
const SCENE_MODE_SHIP_HOIST = 3;
const SCENE_MODE_ON_FOOT = 4;
const SCENE_MODE_RAPPEL = 5;



class Scene extends Phaser.Scene {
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
			drag: .0,
			airDragFac: .00,
			seaDragFac: .0,
			gravity: 0,
			airBuoyancy: 0,
			seaBuoyancy: .05,
			vertToHorzDragFac: 3
		}

		//globalish things passed to shaders
		game.screenX = game.config.width * .5;
		game.altScreenY = 0;
		game.uWaterline = false; //set true if shader should mimic water; otherwise masks boat hull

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
		
		this.mainCloudAlt = 0;
		this.floorAlt = 0;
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

		this.Cam = new Camera360(this, this.cameras.main, {fov: 3.14, fadeInDist: fadeInDist, horizon: horizonDist, lightenDist: lightenDist});
		this.Cam.alt = 0;

		this.ui = new UI(this, this.Cam);


		this.world = new World(this, this.Cam);
		this.world.setDecalDist(decalDist);

		let startingPos = this.world.getStartingPos(30);
console.log(startingPos);
		let centerPos = this.world.getCenter();

		this.world.buildIslandPool();
//		this.world.buildDecals();
		this.world.newMap("default");

		this.world.popDistantObjects(startingPos, fadeInDist);

//		this.weather = new Weather(this);

		// this.clouds = new Clouds(this, this.Cam);
		// this.clouds.preload(2000);
		// this.clouds.densityExp = 1;
		// //this.clouds.maxAlt = 100;
		// this.clouds.placeBank(2000, centerPos, this.mainCloudAlt, this.world.mapRadius + 100);


		this.playerShip = new Ship(this, startingPos.x, startingPos.y, this.mainCloudAlt, "modern (bow)");
		this.playerShip.loadConfig(ShipDefs[ZEP.saves.data.ships[0]]);
		this.playerShip.resetConfig();
		this.playerShip.buildComponents();
//		this.playerShip.bobs = true;
//		this.playerShip.onSea = true;
		Traits.hasAnchor(this.playerShip, this);


		this.playerShip.isPlayer = true;
		this.playerShip.collisionGroup = COLLISIONS_PLAYER;
		this.playerShip.setMinDistance(0);
		this.Cam.addCollidable(this.playerShip);


		this.playerChar = new Char(this, 0, 0, 0);
		this.playerChar.setShipPart(this.playerShip, this.playerShip.hull);
		this.Cam.add(this.playerChar);



		this.Cam.add(this.playerShip);
		this.Cam.follow(this.playerShip, distCamToShip, (cam, t, dtms)=>{
			let lookAheadSign = Math.sign(this.playerShip.angularSpeed);
			let lookAhead = 15 * Math.pow(2 * Math.abs(this.playerShip.angularSpeed), 1.25);
			this.Cam.heading = this.playerShip.heading + lookAheadSign * lookAhead;
			let smooth = .1;
			if(this.playerShip.alt < 50) smooth = .02;
			else if(this.playerShip.alt > 100) smooth = .4;
			this.Cam.alt += (this.playerShip.alt + camOffset - this.Cam.alt) * smooth * dtms;
		});


		let one = new Object360(this, startingPos.x + 10, startingPos.y, this.floorAlt, "line", 1);
		let two = new Object360(this, startingPos.x + 10, startingPos.y + 1, this.floorAlt, "line", 1);

		this.Cam.add(one);
		this.Cam.add(two);

		this.world.loadAll();

//		this.weather.init(distCamToShip);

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

//		this.cameras.main.setPostPipeline("FXWaterline");

// this.r = this.add.rectangle(0, 0, 2, 2, 0xfff00ff);
// ZEP.toAction(this.r);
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
		let dtms = dt * .059999;//.016667;//.0599999;
		this.dtms = dtms;
		this.t += dt;
		this.dt = dt;
		this.cycle++;

		this.world.update(this.t, dtms, this.cycle);
//		this.weather.update(this.t, dtms, this.cycle);
		this.ui.update(t, dtms, this.cycle);

		//update added-in functions
		for(let i=0;i<this.updateFunctions.length; i++){
			this[this.updateFunctions[i]](this.t, dtms, this.cycle);
		}

//		this.playerShip.setWind(this.weather.windV);
		this.playerShip.update(this.t, dtms);
		this.playerChar.update(this.t, dtms);
		this.Cam.update(this.t, dtms);

		let folY = this.Cam.following.body.y; //seaLevel;
		let followAltDist = Math.abs(this.Cam.following.seaLevel - this.Cam.following.alt);
		game.screenX = (this.Cam.following.body.x - game.config.halfWidth) * ZEP.zoom + game.config.halfWidth;
		game.altScreenY = (folY - game.config.halfHeight) * ZEP.zoom + game.config.halfHeight;


//DEBUG / OPTIMIZE
		//let cam do this????
		for(let s=0;s<this.Cam.sets.length; s++){
			let objects = this.Cam.objectSets[this.Cam.sets[s]];
			for(let i=0;i<objects.length;i++){
				if(objects[i].updates) objects[i].update(this.t, dtms, this.cycle);
			}
		}

//		this.clouds.update(this.t, dtms, this.cycle);
	}


	islandNearPlayer(isl){
		
	}
	
}