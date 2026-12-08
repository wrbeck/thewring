/*
*/


class Clouds {

	constructor(scene ,camera360){
		this.scene = scene;
		this.camera360 = camera360;

		this.clouds = [];

		this.active = false;
		this.placed = 0;
		this.targetCount = 0;
		this.placementRate = 1;
		this.position = new Phaser.Math.Vector2();
		this.alt = 0;

		this.radius = 300;
		this.radiusSq = this.radius * this.radius;
		this.densityExp = 1.25;

		//shapes the clouds around the center of the bank
		// try  10 - 10 for extreme center cumulous
		// try 3 -3
		this.bankScale = 10; //over all scaling
		this.centerPower = 10; //scales larger near center with power function

		this.minAlt = 0;
		this.maxAlt = 0;

		this.fov = this.camera360.cfg.fov;
		this.fovHalf = this.fov * .5;

		this.point = new Phaser.Math.Vector2();
		this.lastPos = new Phaser.Math.Vector2();
		this.lastPos.copy(this.camera360.position);
		this.lastHeading = this.camera360.heading;
	}


	preload(count = 20, frames = ["cloud", "cloud2"]){
		for(let i=0;i<count;i++){
			let tile = frames[Phaser.Math.RND.between(0, frames.length - 1)];
			let scl = 2;
			let cloud = new  Cloud(this.scene, 0, 0, 0, tile, scl);
			cloud.body.setOrigin(.5, 1);
			if(Math.random() > .5) cloud.body.flipX = true;
			cloud.updates = false;
			cloud.setOffScreen();
			this.clouds.push(cloud);
		}
		this.camera360.addSet("clouds", this.clouds);
	}


	placeBank(targetCount, position, alt = 0, radius = 300){
		this.targetCount = targetCount;
		this.alt = alt;
		if(this.targetCount > this.clouds.length) this.targetCount = this.clouds.length;

		this.radius = radius;
		this.radiusSq = this.radius * this.radius;

		this.position.copy(position);

		this.placed = 0;

		for(let i=0;i<this.clouds.length; i++){
			//find next avail to place
  			if(this.placed < this.targetCount){
				this.placeCloud(this.clouds[i]);
			}
		}
		this.active = false //update will change overall radius
	}


	placeCloud(cloud) {
		cloud.isBeyond = false;
		let dist1 = Math.pow(Math.random(), this.densityExp);
		let dist = dist1 * this.radius;
		//cloud.scale = 1 + (1 - dist1) * 2 - Math.random() * .5;
		cloud.setupScales(1 + Math.pow((1 - dist1), this.centerPower) * this.bankScale);
//		cloud.idealScale = cloud.origScale;

		this.point.setTo(dist, 0);
		let angle = Math.random() * ZEP_360;
		this.point.rotate(angle);
		this.point.add(this.position);

		let alt =  this.alt + (Math.sin(angle * 4) + Math.sin(dist * .1)) * dist1 * this.maxAlt;
		//let alt = Phaser.Math.RND.between(this.minAlt, this.maxAlt);
		cloud.setPosition(this.point.x, this.point.y, alt);
		cloud.setOffScreen();
		this.placed++;
	}


	update(t, dtfac, cycle){
		//only check if active every 4 frames
		if(!this.active && cycle % 4 == 1){
			//check radius to cam pos
			this.point.copy(this.position);
			this.point.subtract(this.camera360.position);
			let dist = this.point.length();
			if(dist - this.radius > this.camera360.cfg.horizon){
				return;
			}
			this.active = true;
		}
		// //look for camera movement
		// this.point.copy(this.camera360.position);
		// this.point.subtract(this.lastPos);
		// this.lastPos.copy(this.camera360.position);

		// let headingChange = this.camera360.heading - this.lastHeading;
		// this.lastHeading = this.camera360.heading;
		// if(this.point.length() > this.forwardVelThresh) this.placeAhead();

		let count = 0;
		for(let i=0;i<this.clouds.length; i++){
			if(!this.clouds[i].isBeyond) count++;
			if(this.clouds[i].offScreen) {
				continue;
			}
			this.clouds[i].update(t, dtfac);
		}

		if(count == 0) this.active = false;

// if(cycle % 20 == 1){
// 		if(count == 0) console.log("CLOUD BANK BEYOND SITE");
// 		else console.log("active clouds = " + count);
// }
	}

}




class Cloud extends Object360 {

	constructor(scene, x, y, alt = 1, tile = "cloud", scale = 1){
		super(scene, x, y, alt, tile, scale);
		this.originalPos = new Phaser.Math.Vector2();
		this.stage = Math.random();
		this.fadeAlpha = 0;
		this.lifeRate = .0005;
		this.fadeRate = .025;
		this.windFac = .5
		this.body.setOrigin(.5, 1);
	}

	setupScales(scale){
		this.scaleHalf = .5 * scale;
		this.idealScale = scale;
		this.origScale = this.scaleHalf;
	}

	setPosition(x, y, alt){
		x += 3 * Math.random() - 1.5;
		y += 3 * Math.random() - 1.5;
		this.originalPos.setTo(x, y);
		this.originalPos.x -= 5 * this.scene.weather.windV.x;
		this.originalPos.y -= 5 * this.scene.weather.windV.y;
		super.setPosition(this.originalPos.x, this.originalPos.y, alt);
	}

	updateVisuals(screenX, screenY, scale, depth, rot = 0, distFac = 1, bearingDist = 0, dtfac = 1){

		super.updateVisuals(screenX, screenY, scale, depth, rot, distFac);

		let fadeFac = this.fadeRate * dtfac;
		let windFac = this.windFac * dtfac;
		//move position, fade in out

		let t = Helpers.bellCurve(this.stage);
		this.origScale = this.scaleHalf +  t * this.scaleHalf;

		if(this.stage < .5 && this.fadeAlpha < 1){
			this.fadeAlpha += (1 - this.fadeAlpha) * fadeFac;
		} else if(this.stage > .8 && this.fadeAlpha > 0){
			this.fadeAlpha += (0 - this.fadeAlpha) * fadeFac;
		}
		this.setAlpha(this.fadeAlpha);

		this.stage += this.lifeRate * dtfac;
		if(this.stage > 1){
			this.stage = 0;			
			this.position.copy(this.originalPos);
		}
		this.position.x += this.scene.weather.windV.x * windFac;
		this.position.y += this.scene.weather.windV.y * windFac;

	}

}