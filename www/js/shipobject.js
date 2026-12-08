


class ShipObject extends PhysObject360 {

	constructor(scene, x, y, alt = 0, tile = "playership", scale = 1){
		super(scene, x, y, alt, tile, scale)

		//reference to the default game shipclasses config in _shipSettings.js
		this.defaultProps = {}
		//specific copy of the coreConfig that get's alter as components are installed, damaged etc.
		this.props = {}

		this.cycle = 1;

		this.velocity = new Phaser.Math.Vector2();
		this.forwardThrust = new Phaser.Math.Vector2();
		this.dragV = new Phaser.Math.Vector2();	
		this.workingV = new Phaser.Math.Vector2();
		this.workingV3 = new Phaser.Math.Vector3();
		this.windV = new Phaser.Math.Vector2();

		//actually direction of motion
		this.motionHeading = 0;
		//heading that velocity is pointing, vs ship body; better keel tracks this better
		this.velocityHeading = 0;

		this.throttle = 0;
		this.rudderAmt = 0;
		this.rudderDest = 0;
		this.yokeAmt = 0;
		this.depth = 0;

		//emergent props
		this.speed = 0;
		this.angularSpeed = 0;
		this.vertSpeed = 0;
		this.povAngle = 0;
		this.maxSpeed = 0;
		this.braking = false;

		this.hasAirEngine = false;
		this.airEngineOn = false;
		this.hasCannon = false;

		this.anchorageDist = 0;
		this.anchorageTarget = null;

		//for anchor and others
//		this.graphics = scene.add.graphics();

		//flags
		this.waitingForZero = false;
		this.reverse = false;
		this.active = true;
		this.state = SHIP_STATE_NONE;

		Traits.canCollide(this, COLLISIONS_SHIPS + COLLISIONS_LAND + COLLISIONS_FLOTSAM + COLLISIONS_WEAPONS + COLLISIONS_ENEMIES, COLLISIONS_SHIPS);

		this.updateObjects = [];
		this.updateVisualObjects = [];
	}


	attachTo(body){
		if(!this.setState(SHIP_STATE_ANCHORED)) return false;

		this.anchorageTarget = { position: {x: body.position.x, y: body.position.y}, alt: body.alt};
		this.getDistVec(body);
		this.anchorageDist = this.workingV3.length();
		return true;
	}
	

	releaseAnchor(){
		if(!this.removeState(SHIP_STATE_ANCHORED)) return false;
		return true;
	}

	setState(state){
		if(this.hasState(state)) return false;
		switch(state){
			case SHIP_STATE_ANCHORED: break;
		}
		//okay to add
		this.state = this.state | state;
		return true;

	}

	hasState(state){
		if((this.state & state) == state) return true;
		return false;
	}

	removeState(state){
		switch(state){
			case SHIP_STATE_ANCHORED: break;
		}
		//okay to remove
		this.state -= this.state & state;
		return true;
	}



	loadConfig(specificConfig){

		this.specificCfg = specificConfig;
		this.defaultProps = specificConfig.props;
		Helpers.setDefaults(this.defaultProps, ShipsSettings.default);
	}
		


	resetConfig(){	
		this.cannon = null;
		this.anchor = null;

		//used for AABB initial overlap check
		this.body.halfWidth = this.body.width * .5;
		this.body.halfHeight = this.body.height * .5;

		this.recalcProps();
	}


	recalcProps(){
		this.props = JSON.parse(JSON.stringify(this.defaultProps));
		this.massInv = 1/this.props.mass;
		this.collisionRadius = this.props.collisionRadius;
		this.accelFac = 1 / this.props.maxForwardSpeed;
		this.hullDepthInv = 1/this.props.hullDepth;

		for(let comp of this.specificCfg.components){
			if(!comp.name || !Usables[comp.name]) continue;
			
			let props = Usables[comp.name].repairStates[comp.repairState].props;
			if(!props) continue;		
			let propNames = Object.keys(props);

			for(let name of propNames){
				if(typeof this.props[name] !== "undefined"){
					this.props[name] += props[name];
					if(comp.class == "Sail"){
					}
				}
			}	
		}
	}


	increaseThrottle(factor = 1){
		//stop at zero
		if(this.throttle < 0 && (this.throttle + this.props.throttleIncs >= 0)){
			this.throttle = 0;
		} else {
			this.throttle = Phaser.Math.Clamp(this.throttle + this.props.throttleIncs * factor, -1, 1);
		}
	}

	decreaseThrottle(factor = 1){
		//stop at zero
		if(this.throttle > 0 && (this.throttle - this.props.throttleIncs <= 0)){
			this.throttle = 0;
		} else {
			this.throttle = Phaser.Math.Clamp(this.throttle - this.props.throttleIncs * factor, -1, 1);
		}
	}

	brake(){
		this.braking = true;
	}


	unbrake(){
		this.braking = false;
	}

	setThrottleNeutral(){
		this.throttle = 0;
	}

	climb(amt = 1){
		this.yokeAmt = amt;
	}

	descend(amt = 1){
		this.yokeAmt = -amt;
	}

	setYoke(amt = 0){
		this.yokeAmt = amt;
	}

	setZeroYoke(){
		this.yokeAmt = 0;
	}

	setRudder(amt){
		this.rudderDest = Phaser.Math.Clamp(amt, -this.props.maxRudder, this.props.maxRudder);
	}


	fire(ptr, sensitivity, angle = false){
		let impulse = this.cannon.getImpulse(.75, sensitivity, .7853);
console.log(impulse);
		this.anchor.fire(impulse);
	}

	toggleSeaEngine(){
		if(!this.hasSeaEngine) return;
	}


	toggleAirEngine(){
	}


	calcThrust(dtfac){
		//thrust
		if(this.throttle > 0){
			let fwdAccel = this.props.forwardAccel;
			this.forwardThrust.setTo(this.throttle * dtfac * fwdAccel, 0);
		} else if(this.throttle < 0){
			let accel = this.props.reverseAccel;
			this.forwardThrust.setTo(this.throttle * dtfac * accel, 0);
		} else {
			this.forwardThrust.setTo(0, 0);
		}
		this.forwardThrust.rotate(this.heading);	
		this.velocity.add(this.forwardThrust);

		if(this.braking){
			this.workingV.copy(this.velocity);
			this.workingV.scale(this.props.brakeFac * dtfac);
			this.velocity.subtract(this.workingV);
		}
	}

	steer(dtfac){
		this.rudderAmt += (this.rudderDest - this.rudderAmt) * this.props.rudderResponsiveness * dtfac;
		// if(this.rudderAmt < this.rudderDest) this.rudderAmt = Math.min(this.rudderDest, this.rudderAmt + this.props.rudderResponsiveness * dtfac);
		// else if(this.rudderAmt > this.rudderDest) this.rudderAmt = Math.max(this.rudderDest, this.rudderAmt - this.props.rudderResponsiveness * dtfac);

		let angAcc = this.props.angularAccel * this.rudderAmt * dtfac;
		angAcc = Phaser.Math.Clamp(angAcc, - this.props.maxAngularSpeed, this.props.maxAngularSpeed);
		this.angularSpeed = angAcc;
		this.heading += angAcc;
		this.velocity.rotate(angAcc * this.props.keelGrip);
	}


	setWind(windV){
		this.windV.copy(windV);
	}


	flightUpdate(t, dtfac, cycle){
		this.steer(dtfac);
		this.calcThrust(dtfac);

		this.motionHeading = Math.atan2(this.velocity.y, this.velocity.x);

		this.calcDrag(dtfac);
		

		if(this.yokeAmt != 0){
			this.cyclicAccel += this.yokeAmt * this.props.vertAccel *  dtfac;
		}
	}


	anchorageUpdate(t, dtfac, cycle){
		
		this.setRudder(0);
		this.setThrottleNeutral(0);
		//this sets workingV3
		this.getDistVec(this.anchorageTarget);
		let dist = this.workingV3.length();

		if(dist > this.anchorageDist){
			this.workingV.setTo(this.workingV3.x, this.workingV3.y);

			this.workingV.rotate(-this.heading);
			this.workingV.x *= .002 * dtfac;
			this.workingV.y *= 0;
			this.workingV.rotate(this.heading);
			this.velocity.add(this.workingV);
		}

		this.velocity.scale(.98 * dtfac);
	}





	update(t, dtfac, cycle){
//		if(this.offScreen) return false;
		this.cyclicAccel = 0;
		this.updateOthers(t, dtfac, cycle);


		if((this.state & SHIP_STATE_ANCHORED) == SHIP_STATE_ANCHORED){
			this.anchorageUpdate(t, dtfac, cycle);
		} 
		else {
			this.flightUpdate(t, dtfac, cycle);
			this.workingV.copy(this.windV);
			this.workingV.scale(dtfac * this.props.windCatch);
			this.position.add(this.workingV);
		}

		this.calcVerticality(t, dtfac);

		this.position.add(this.velocity);
		this.speed = this.velocity.length();
		this.maxSpeed = this.alt <= this.seaLevel ? this.props.maxForwardSeaSpeed : this.props.maxForwardSpeed;

		if(this.speed > this.maxSpeed){
			this.velocity.setLength(this.maxSpeed);
		}


		for(let i=0;i<this.updateObjects.length; i++){
			this.updateObjects[i].update(t, dtfac);
		}
	}
}