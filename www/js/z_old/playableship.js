


class PlayableShip extends Object360 {

	constructor(scene, x, y, alt = 0, tile = "playership", scale = 1){
		super(scene, x, y, alt, tile, scale)
		this.cycle = 1;
this.text = scene.add.text(5, game.config.height - 20, "text");
this.text.setDepth(9999999);		
		this.velocity = new Phaser.Math.Vector2();
		this.targetVelocity = new Phaser.Math.Vector2();
		this.friction = .01;
		this.throttle = 0;
		this.rudderAmt = 0;
		this.yokeAmt = 0;
		this.motionHeading = 0;

		//flags
		this.waitingForZero = false;
		this.reverse = false;


		this.accel = .2; //lerp factor
		this.maxSpeed =  10 ;//.05;
		this.speed = 0;
		this.targetSpeed = 0;
		this.angularSpeed = 0;
		this.vertSpeed = 0;
		this.maxAlt = 8000;

		this.graphics = scene.add.graphics();


		//SETTINGS THAT MAKE ONE SHIP DIFF FROM ANOTHER

		//the default, read: undamaged, state of the ships capabilites
		this.settingsDefault = {}

		//the current state of the ships capabilities
		this.settings = {}

		this.settings = {
			maneuverability: .0001,
			maxAngularSpeed: 4,
			climbManu: .2,
			maxVertSpeed: 2,
			inertialDampFac: .005
		}


		this.components = [
			{
				x: 0, y: 0, 
				relDepth: 0, //depth relative to center of ship: toward bow is negative
				maxShift: 10, //the sprite part will shift from 0 to this many px when turning left ship goes from 0 -> -60deg from cam line of site 
								// this should be positive for aft parts, negative for fore parts
				flipX: false ,// if true, the sprite will flip when turning right (original is always turning left)
			}
		]

	}

	increaseThrottle(amt){
		//stop at zero
		if(this.throttle > 0 && (this.throttle + amt < 0)){
			this.throttle = 0;
			this.waitingForZero = true;
		} else if(this.throttle < 0 && (this.throttle + amt > 0)){
			this.throttle = 0;
			this.waitingForZero = true;
		} else if(!this.waitingForZero) this.throttle = Phaser.Math.Clamp(this.throttle + amt, -1, 1);
	}

	setThrottleNeutral(){
		this.throttle = 0;
	}


	climb(amt){
		this.yokeAmt = amt;
	}

	turn(amt){
		this.rudderAmt = amt;
	}


	notSteering(){
	}


	setFriction(fric){
		this.friction = fric;
	}


	fireAnchor(){
		if(this.anchorsAway) return;

	}



	updateVisuals(screenX, screenY, scale, depth, rot){
		super.updateVisuals(screenX, screenY, scale, depth, rot);
	}


	update(t, dtfac, cycle){
		super.update(t, dtfac, cycle);


		//speed
		this.targetSpeed = this.throttle * this.maxSpeed;
		this.speed = (this.targetSpeed - this.speed) * this.accel * dtfac;
		//close enough to zero to re-allow throttle input
		if(this.waitingForZero && Math.abs(this.speed) < .000001) this.waitingForZero = false;

		this.velocity.setTo(this.speed, 0);
		this.velocity.rotate(this.heading);
		this.scene.ui.setThrottle(this.throttle);

		//turn
		this.angularSpeed += this.rudderAmt *  this.settings.maneuverability * dtfac;
		this.angularSpeed = Phaser.Math.Clamp(this.angularSpeed, - this.settings.maxAngularSpeed, this.settings.maxAngularSpeed);
		this.heading += this.angularSpeed * dtfac;

		this.vertSpeed += this.yokeAmt * this.settings.climbManu *  dtfac;
		this.vertSpeed = Phaser.Math.Clamp(this.vertSpeed, -this.settings.maxVertSpeed, this.settings.maxVertSpeed);
		this.alt += this.vertSpeed * dtfac;
		this.alt = Math.min(this.alt, this.maxAlt);

		//friction
		let damp = 1 - this.friction * dtfac;
		this.speed *= damp;

		//lerp to neutral
		if(this.rudderAmt == 0) this.angularSpeed += (0 - this.angularSpeed) * this.settings.inertialDampFac * dtfac;
		if(this.yokeAmt == 0) this.vertSpeed += (0 - this.vertSpeed) * this.settings.inertialDampFac * dtfac;

		//update visuals
		this.body.rotation += (this.angularSpeed * 40 - this.body.rotation) * .1;
		this.position.add(this.velocity);

		this.motionHeading = Math.atan2(this.velocity.y, this.velocity.x);


if(cycle % 20 == 1){
	this.text.setText("SPD: " +  this.speed + " POS: " + this.position.x + ", " + this.position.y);
//	console.log("turn: " + this.angularSpeed);
}
		
	}
}