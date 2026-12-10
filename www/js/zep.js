const ZEP_DEBUG = true;

const ZEP_360 = Math.PI * 2;
const ZEP_90 = Math.PI * .5;

const ZEP_ALPHA_FADE_IN_RATE = .025;

const ZEP_DEPTH_UI = 9999999;
const ZEP_DEPTH_CURSOR = 10000000;

const COLLISIONS_PLAYER = 1;
const COLLISIONS_SHIPS = 2;
const COLLISIONS_LAND = 4;
const COLLISIONS_FLOTSAM = 8;
const COLLISIONS_WEAPONS = 16;
const COLLISIONS_ENEMIES = 32;
///const COLLISIONS_PLATFORMS = 32; //for character walking etc.

const SHIP_STATE_NONE = 0;
const SHIP_STATE_ANCHORED = 1;


var game = null;

var ZEP = {

	pixelsToWorld: .0072,
	worldToAlt: 138.88889,
	altToWorld: .0072,
	worldToPixels: 138.88889,

	collisionGraceTims: {},

	showKeys(scene){
		let keys = scene.input.keyboard.manager.captures;
		for(let k of keys){
			console.log(KEYBOARD_MAP[k]);
		}
	},

	bounds: {
		top: 0, left: 0, right: 0, bottom: 0
	},


	start(){
//		let idealW = 600;
//		let idealH = 400;

		// let w = Math.floor(window.innerWidth / idealW);
		// let h = Math.floor(window.innerHeight / idealH);
		// let z =  Math.min(w, h);
		let z = 1;
		if(window.innerWidth > 1440) z= 2;
		ZEP.zoom  = z;
		ZEP.zoomInv = 1/z;
		// z = 1; //so instead, we'll set the main phaser cam to zoom in to ZEP.zoom, but keep the rendering 1:1
		// 		//this prevents janky pixel jumping!!



		let idealW = 600 * z;// Math.floor(window.innerWidth / z);
		let idealH = 400 * z;//Math.floor(window.innerHeight / z);

		var config = {
			type: Phaser.AUTO,
			pixelArt: true,
			// roundPixels: true,
			// antialias: false,
			// antialiasGL: false,
			zoom: 1,
			scale: {mode: Phaser.Scale.FIT},
			width: idealW,
			height: idealH,
//			backgroundColor: 0x9bdafe,
			physics: {
			},
			pipeline: { 'FXWaterline': FXWaterline }
		};

		game = new Phaser.Game(config);
		game.config.halfWidth = game.config.width * .5;
		game.config.halfHeight = game.config.height * .5;

		game.scene.add("playGame", Scene, true);
//			game.scene.add("playGame", PolyScene, true);

//		game.scene.add("scene", PlotScene, true);
//		game.scene.add("scene", GlobeScene, true);

		ZEP.setBounds();
		
		ZEP.collisionGraceTims[COLLISIONS_FLOTSAM] = 0;
		ZEP.collisionGraceTims[COLLISIONS_WEAPONS] = 500;
		ZEP.collisionGraceTims[COLLISIONS_LAND] = 500;
		ZEP.collisionGraceTims[COLLISIONS_SHIPS] = 500;
	},


	toAction(obj){
		this.scene.uiCam.ignore(obj);
	},


	toUI(obj){
		this.scene.cameras.main.ignore(obj);
	},


	setBounds(){
		ZEP.bounds.top = game.config.halfHeight - game.config.halfHeight / ZEP.zoom;
		ZEP.bounds.bottom = game.config.halfHeight + game.config.halfHeight / ZEP.zoom;
		ZEP.bounds.right = game.config.halfWidth + game.config.halfWidth / ZEP.zoom;
		ZEP.bounds.left = game.config.halfWidth - game.config.halfWidth / ZEP.zoom;
		ZEP.bounds.centery = (ZEP.bounds.bottom - ZEP.bounds.top) * .5 + ZEP.bounds.top;
		ZEP.bounds.centerx = (ZEP.bounds.right - ZEP.bounds.left) * .5 + ZEP.bounds.left;
	}

}

addSaving(ZEP);