

class Sail extends Component {
	constructor(scene, parent){
		super(scene, parent);

		this.sailTrim = 0; //0 is fully loose,  1 is fully trim
		this.angleRange = 1;
		this.angleRangeInv = 1;
		this.beamReachRange = 1;
		this.beamReachRangeInv = 1;
		this.tack = 1;
		this.maxPower = 1;
		this.fullSailLevel = 0;
	}


	init(config){
		super.init(config);
		this.angleRange = Math.PI - this.props.repairStates[this.repairState].props.closeHaulAngle;
		this.angleRangeInv = 1/this.angleRange;
		this.beamReachRange = .5 * this.angleRange;
		this.beamReachRangeInv = 1/this.beamReachRange;

		this.fullSailLevel = 0;
		this.body.play({key: "sailDrop"});
	}


	createBody(config){
		this.vis = config.vis;

		let luffCfg = {
			key: "sailLuff",
			frames: this.scene.anims.generateFrameNames('sprites', { prefix: this.vis.luffAnimPrefix, end: this.vis.luffAnimLastFrame }),
			delay: 0,
			frameRate: 12,
			timeScale: 1,
			repeat: -1, // set to (-1) to repeat forever
		}

		this.luffing = false;
		this.luffAnim = this.scene.anims.create(luffCfg);

		let dropCfg = {
			key: "sailDrop",
			frames: this.scene.anims.generateFrameNames('sprites', { prefix: this.vis.dropAnimPrefix, end: this.vis.dropAnimLastFrame }),
			delay: 0,
			frameRate: 24,
			timeScale: 1,
			repeat: 0, // set to (-1) to repeat forever
		}
		this.dropAnim = this.scene.anims.create(dropCfg);

		let frame = this.vis.dropAnimPrefix + this.vis.dropAnimLastFrame;
this.fullSailLevel = 1;
frame = this.vis.left.frame;
		let img = this.scene.add.sprite(0, 0, "sprites", frame);
		this.body = img;
		ZEP.toAction(this.body);
		this.body.setOrigin(this.vis.origin.x, this.vis.origin.y);
		this.mast = this.scene.add.image(0, 0, "sprites", this.vis.mastFrame);
		this.mast.setOrigin(this.vis.mastOrigin.x, this.vis.mastOrigin.y);
		ZEP.toAction(this.mast);
	}


	increaseTrim(){
		if(this.sailTrim < 1) this.sailTrim += .05;
	}

	decreaseTrim(){
		if(this.sailTrim > 0) this.sailTrim -= .05;
	}


	dropSail(){
		if(this.fullSailLevel == 1){
			this.fullSailLevel = 0;
			this.body.play({key: "sailDrop"});
		}
	}

	hoistOneNotch(){
		if(this.fullSailLevel < .6){
			this.fullSailLevel += .1;
			let frameScope = 1 / this.vis.dropAnimLastFrame;
			let frame = this.vis.dropAnimLastFrame - Math.floor(this.fullSailLevel * 10 * frameScope * this.vis.dropAnimLastFrame);
			this.body.setFrame(this.vis.dropAnimPrefix + frame);
		} else if(this.fullSailLevel < 1){
			this.fullSailLevel = 1;
			this.parent.sailHoisted();
			this.body.setFrame(this.vis.left.frame);
			return true;
		}
		return false;
	}


	getPower(){
		if(this.fullSailLevel < 1) return 0;

		//so as that approaches zero, power increases
		let sailPower = this.props.repairStates[this.repairState].props.power;
		let windMag = this.parent.windV.length();
		//exponentially lose power WITH BAD TRIM
		let trueTrim = Math.pow(this.trimPower, this.props.repairStates[this.repairState].props.powerDropExp);
		//bonus speed near beam reach
		let brPush = Phaser.Math.Clamp(Math.abs(this.beamReachRange - this.angleToWindMag), 0, this.beamReachRange);
		brPush = (this.beamReachRange - brPush) * this.beamReachRangeInv;
		return  trueTrim * (this.maxPower * .5 + brPush * .5 ) * sailPower  * windMag;
	}


	update(t, dtfac){
		//invert wind vec because we want dir TOWARD the wind
		this.angleToWind = Phaser.Math.Angle.Wrap((Math.atan2(-this.parent.windV.y, -this.parent.windV.x)) - this.parent.heading);
		this.angleToWindMag = Math.abs(this.angleToWind);

		let closeHaulAngle = this.props.repairStates[this.repairState].props.closeHaulAngle;
		let effectiveAngle = Math.max(0, this.angleToWindMag - closeHaulAngle);

		//this will be between 0 and 160deg or so, depending on closeHaul ...
		// ... scale to the available range
		this.maxPower = effectiveAngle * this.angleRangeInv;

		//the closer the flip of the sail trim is to the max Power,
		// the more honed the sails
		let trimOff = Math.abs(this.maxPower - (1 - this.sailTrim));
		this.trimPower = (1 - trimOff);

		this.tack = Math.sign(this.angleToWind);
	}


	updateVisuals(c){
		if(this.tack > 0){
			this.body.flipX = true;
			this.mast.flipX = true;
			this.body.setOrigin(1 - this.vis.origin.x, this.vis.origin.y);
			this.mast.setOrigin(1 - this.vis.mastOrigin.x, this.vis.mastOrigin.y);
		} else {
			this.mast.flipX = false;
			this.body.flipX = false;
			this.body.setOrigin(this.vis.origin.x, this.vis.origin.y);
			this.mast.setOrigin(this.vis.mastOrigin.x, this.vis.mastOrigin.y);
		}

		let depth = c.depth + this.vis.depth * c.dir;
		
		this.body.setDepth(depth);
		this.body.rotation = c.rot;
		let scale = c.scale * c.parentScale;
		let scaleX = scale * .35 * (1 - this.sailTrim) + c.scale * .65;
		this.body.setScale(scaleX, scale);
		let partShift = this.vis.shift * c.scale;
		this.body.setPosition(c.screenX + c.shift * partShift * c.flip + c.flipScale * this.vis[c.mode].offsets.x, c.screenY + c.scale * this.vis[c.mode].offsets.y);

		this.mast.setDepth(depth - 1);
		this.mast.setScale(scale);
		this.mast.rotation = c.rot;
		this.mast.setPosition(c.screenX + c.shift * partShift * c.flip + c.flipScale * this.vis[c.mode].offsets.x,  c.screenY + c.scale * this.vis[c.mode].offsets.y + this.vis.mastY * c.scale);

		if(this.fullSailLevel < 1) return;

		if((this.maxPower < .01 || this.trimPower < .85) && !this.luffing){
			this.luffing = true;
			this.body.play({key: "sailLuff"});
		} else if(this.trimPower > .85 && this.luffing && this.maxPower > .01){
			this.luffing = false;
			this.body.stop();
			this.body.setFrame(this.vis.center.frame);
		}
	
	}

}