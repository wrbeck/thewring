/*
*/


class Wave extends PhysObject360 {
	constructor(scene, x, y, alt, tile = "cloud", scl, dist = 10, animated = false){
		super(scene, x, y, alt, tile, scl, animated);
		this.isFluid = true;
		this.workingV = new Phaser.Math.Vector2();
		this.parent = null;
		this.freeTime = 0;
		this.scaleWithFade = false;
		this.distancingCnt = 0;
		this.previousDist = 0;
		this.endOfLife = 0;
		this.phase = 0;
		this.lifespan = 0;
		this.phaseTimeInv = 1;
		this.isFree = true;
		this.offScreen = true;
		super.setAlpha(1);
		this.waveScale = 1;
		this.grav = 0;
		this.bobs = true;
		this.onSea = true;
		this.body.setOrigin(.5, 0);
	}

	calcVerticality(t, dtfac){
		let dv = this.bob(t);
		this.alt = dv - 15;
	}

	use(lifespan, phase = 0){
		this.active = true;
		this.distancingCnt = 0;
		this.isFree = false;
		this.phase = phase;
		this.lifespan = lifespan;
		this.phaseTimeInv = 1/lifespan;
		this.setOnScreen();
	}

	setScale(scl){
		this.body.scaleX = scl;//(this.waveScale * .5 + .5) * scl * this.origScale;
		this.body.scaleY = this.body.scaleX * this.waveScale;
	}


	updatePhase(dt){
		if(this.isFree) return false;

		if(this.phase > this.lifespan){
			this.setOffScreen();
			this.isFree = true;
			return false;
		}

		this.phase += dt;
		let d = Helpers.sinHalf(this.phase * this.phaseTimeInv);
		this.waveScale = d;

		this.body.alpha = d;
		return true;
	}


	setOffScreen(bearing = false){
		if(this.isFree) return;

		if(!this.offScreen){
			this.offScreen = true;
			this.setVisible(false);
		}

		if(false === bearing){
			return;
		}

		if(bearing.dist > this.parent.radiusSq){
			this.isFree = true;
			return;
		}

		if(bearing.dist > this.previousDist){
			this.distancingCnt++;
			this.previousDist = bearing.dist;
		}

		if(this.distancingCnt > 30){
			this.isFree = true;
		}
	}

	update(t, dtfac, cycle){
		super.update(t, dtfac, cycle);
	}
}







class WaveCover extends PhysObject360 {

	constructor(scene, x, y, alt = 1, tile = "cloud", scale = 1){
		super(scene, x, y, alt, tile, scale);
	}

}



class Waves {

	constructor(scene ,camera360, target, cfg){
		this.scene = scene;
		this.camera360 = camera360;
		this.target = target;
		

		this.pool = [];

		this.active = false;
		this.position = new Phaser.Math.Vector2();
		this.alt = 0;

		this.radius = 10;
		this.radiusSq = this.radius * this.radius;
		this.radiusSqInv = 1/this.radiusSq;

		this.altWidth = 100;

		this.point = new Phaser.Math.Vector2();
		this.workingV = new Phaser.Math.Vector2();
		this.setup(cfg);
	}


	setup(config = {}){
		let defaultC = {
			centerOff: 2,
			radius: 5,
			nearRadius: 2.5,
			radiusPow: .25,
			alt: 0,
			altWidth: 100,
			fadeIn: 1.2,
			fadeOut: .3,
			alphaDest: .75,
			fov: Math.PI,
			fixedAlt: false,
			count: 20,
			frames: ["fluids (2)"], 
			name: "fluids",
			spreadWeight: .5,
			scale: 1,
			pace: 500,
			lifespan: 1000,
			keepOffscreen: false,
			animated: false,
			fadedInCallback: null,
			reintroCallback: null
		}
		Helpers.setDefaults(config, defaultC);
		this.cfg = config;

		this.radius = config.radius;
		this.radiusSq = this.radius * this.radius;
		this.remainingRadius = this.radius - this.cfg.nearRadius;
		this.radiusSqInv = 1/this.radiusSq;
		this.fov = config.fov; // this.camera360.cfg.fov;
		this.fovHalf = .5 * this.fov;// this.camera360.cfg.fovHalf;
		this.nextTime = 0;

		this.altWidth = config.altWidth;
	}


	preload(){
		for(let i=0 ; i < this.cfg.count; i++){
			let tile = this.cfg.frames[Phaser.Math.RND.between(0, this.cfg.frames.length - 1)];
			let item = new Wave(this.scene, 0, 0, 0, tile, this.cfg.scale, this.radius, this.cfg.animated);
			item.parent = this;
			if(Math.random() > .5) item.body.flipX = true;
			this.pool.push(item);
		}
		this.camera360.addSet(this.cfg.name, this.pool);
	}


	randomPosition(){
		this.point.setTo(Math.pow(Math.random(), this.cfg.spreadWeight) * this.radius, 0);
		this.point.rotate(this.target.heading + (Math.random() * this.fov - this.fovHalf ));
//		this.point.rotate(Math.random() * 6.283185307179586 - Math.PI);
		this.point.add(this.target.position);
		return this.point;
	}



	preSpread(){
		for(let i=0;i<this.pool.length; i++){
			this.randomPosition();
			this.pool[i].use(this.cfg.lifespan, Math.random() * this.cfg.lifespan);
			let altOff = Math.random() * this.altWidth * 2 - this.altWidth;
			let alt = this.cfg.alt;
			this.pool[i].setPosition(this.point.x, this.point.y, alt + altOff);
		}
	}


	reintroduce(item){
		let framei = Math.floor(Math.random() * this.cfg.frames.length);
		item.setFrame(this.cfg.frames[framei]);
		this.randomPosition();
		// this.point.setTo(this.cfg.nearRadius + Math.pow(Math.random(), this.cfg.radiusPow) * this.remainingRadius,  0);
		// this.point.rotate(this.target.motionHeading + (Math.random() * this.fov - this.fovHalf ));
		// this.point.add(this.target.position);
		// this.workingV.setTo(this.cfg.centerOff, 0);
		// this.workingV.rotate(this.camera360.heading);
		// this.point.add(this.workingV);
		item.use(this.cfg.lifespan, 0);
		let altOff = Math.random() * this.altWidth * 2 - this.altWidth;
		let alt = this.cfg.alt;
		item.setPosition(this.point.x, this.point.y, alt + altOff);
	}


	update(t, dtfac, cycle){
		let  dt = dtfac * 16.66667;
		for(let i=0;i<this.pool.length; i++){
			if(!this.pool[i].updatePhase(dt)) this.reintroduce(this.pool[i]);
		}
	}

}