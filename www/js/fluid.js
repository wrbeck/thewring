/*
*/


class Fluid extends Object360 {
	constructor(scene, x, y, alt, tile = "cloud", scl, dist = 10, animated = false){
		super(scene, x, y, alt, tile, scl, animated);
		this.isFluid = true;
		this.isFree = true;
		this.workingV = new Phaser.Math.Vector2();
		this.parent = null;
		this.freeTime = 0;
		this.scaleWithFade = false;
		this.distancingCnt = 0;
		this.previousDist = 0;
		this.lifeTime = 0;
	}

	setAlpha(a){
		//a = .75 * a;
		super.setAlpha(a);
	}

	setOffScreen(bearing = false){
		if(this.isFree) return;

		if(!this.offScreen){
			this.offScreen = true;
			this.setVisible(false);
		}

		if(!this.keepOffscreen){
			this.isFree = true;
			return;
		}

		if(false === bearing){
			this.isFree = true;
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
}



class Fluids {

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
			pace: 0,
			lifespan: -1,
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
			let item = new Fluid(this.scene, 0, 0, 0, tile, this.cfg.scale, this.radius, this.cfg.animated);
			item.parent = this;
			item.setAlpha(0);//(this.cfg.alphaDest);
			item.body.setOrigin(.5, 1);
			if(Math.random() > .5) item.body.flipX = true;
			item.setOffScreen();
			this.pool.push(item);
			item.freeTime = 0;
			item.keepOffscreen = this.cfg.keepOffscreen;
		}
		this.camera360.addSet(this.cfg.name, this.pool);
	}


	preSpread(){
		for(let i=0;i<this.pool.length; i++){
			this.point.setTo(Math.pow(Math.random(), this.cfg.spreadWeight) * this.radius, 0);
			this.point.rotate(Math.random() * 6.28 - Math.PI);
			this.point.add(this.target.position);
			this.workingV.setTo(this.cfg.centerOff, 0);
			this.workingV.rotate(this.camera360.heading);
			this.point.add(this.workingV);
			this.pool[i].setOnScreen();
			this.pool[i].isFree = false;
			let altOff = Math.random() * this.altWidth * 2 - this.altWidth;
			let alt = this.cfg.fixedAlt ? this.cfg.alt : this.target.alt;

			this.pool[i].setAlpha(Math.random());
			this.pool[i].setPosition(this.point.x, this.point.y, alt + altOff);
		}
	}


	reintroduce(item, t){
		let framei = Math.floor(Math.random() * this.cfg.frames.length);
		item.lifeTime = t + this.cfg.lifespan;
		item.setFrame(this.cfg.frames[framei]);
		this.point.setTo(this.cfg.nearRadius + Math.pow(Math.random(), this.cfg.radiusPow) * this.remainingRadius,  0);
		this.point.rotate(this.target.motionHeading + (Math.random() * this.fov - this.fovHalf ));
		this.point.add(this.target.position);
		this.workingV.setTo(this.cfg.centerOff, 0);
		this.workingV.rotate(this.camera360.heading);
		this.point.add(this.workingV);

		item.setAlpha(0);
		item.distancingCnt = 0;
		item.isFree = false;
		item.setOnScreen();
		let altOff =  - Math.random() * this.altWidth;
		let alt = this.cfg.fixedAlt ? this.cfg.alt : this.target.alt + this.cfg.alt;
		item.setPosition(this.point.x, this.point.y, alt + altOff);
		if(this.cfg.reintroCallback) this.cfg.reintroCallback(item);
	}


	update(t, dtfac, cycle){
		for(let i=0;i<this.pool.length; i++){
			if(this.pool[i].isFree) {
				if(t > this.nextTime){
					this.reintroduce(this.pool[i], t);
					if(this.cfg.pace > 0) this.nextTime = t + this.cfg.pace;
				}

			} else {
				//lifespan-based alpha fade in/out
				if(this.cfg.lifespan > 0){
					if(t < this.pool[i].lifeTime){
						this.fadeIn(this.pool[i], dtfac);
					} else {
						this.fadeOut(this.pool[i], dtfac);
					}
				}

				else{
					this.fadeIn(this.pool[i], dtfac);
				}
			}
		}
	}


	fadeIn(item, dtfac){
		if(item.alpha < this.cfg.alphaDest){
			item.setAlpha(item.alpha + this.cfg.fadeIn * dtfac);
			if(item.alpha > this.cfg.alphaDest) {
				item.setAlpha(this.cfg.alphaDest);
				if(this.cfg.fadedInCallback) this.cfg.fadedInCallback(item);
			}
		}
	}

	fadeOut(item, dtfac){
		if(item.alpha > 0){
			let a = item.alpha - this.cfg.fadeOut * dtfac;
			if(item.alpha < .01){
				a = 0;
				item.setOffScreen(false);
			}
			item.setAlpha(a);
		}
	}

}