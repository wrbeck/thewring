class PhantomObject {
		
	/*
		Phantom Object is just a moving world coordinate in cam360 coords.
		Intended for the Cam to follow it as a free Cam/heading pt, and 
		then it can have some basic physics to smooth its motion.

		x, y, are starting world coords
		alt is world coord, + is up, - down
	*/
	constructor(scene, x, y, alt = 1, tile = "cloud", scale = 1, animated = false){
		this.scene = scene;
		this.position = new Phaser.Math.Vector2(x, y); //world coords
		this.alt = alt;
		this.heading = 0;
		this.workingV = new Phaser.Math.Vector2();
		this.velocity = new Phaser.Math.Vector2();
		this.motionDamping = .03;
		this.vertSpeed = 0;
		this.angularSpeed = 0;

		this.speed = 0;
		this.maxSpeed = 5;
		this.maxVertSpeed = 5;
		this.maxAngularSpeed = .01;

		this.angularAccel = 0;
		this.maxAngularAccel = .2;
		this.thrust = 0;
		this.maxThrust = .1;
		this.vertThrust = 0;
		this.maxVertThrust = 1;

		this.active = true;

		this.scale = scale;
		this.scaleWithFade = true;
		this.origScale = scale;
		this.camScale = 1;
		this.camScaleInv = 1;
		this.prevScreenX = 0;
		this.prevScreenY = 0;
		this.alpha = 1; //track alpha for all elements

		//placeholder for phaser.gameojects.image
		this.body = {
			x: 0,
			y: 0,
			setPosition(x,y){
				this.x = x;
				this.y = y;
			}
		}
	}

	setPosition(x, y, alt){
		this.position.setTo(x, y);
		this.alt = alt;
	}

	turn(amt = 0){
		if(amt > 0) this.angularAccel = this.maxAngularAccel;
		else if(amt < 0) this.angularAccel = -this.maxAngularAccel;
		else this.angularAccel = 0;
	}

	setThrust(amt = 0){
		if(amt > 0) this.thrust = this.maxThrust;
		else if(amt < 0) this.thrust = -this.maxThrust;
		else this.thrust = 0;
	}

	setVertThrust(amt = 0){
		if(amt > 0) this.vertThrust = this.maxVertThrust;
		else if(amt < 0) this.vertThrust = -this.maxVertThrust;
		else this.vertThrust = 0;
	}


	
	update(t, dtfac, cycle){
		if(!this.active) return false;

		this.angularSpeed = Phaser.Math.Clamp(this.angularSpeed + this.angularAccel * dtfac, -this.maxAngularSpeed, this.maxAngularSpeed);
		this.heading += this.angularSpeed * dtfac;
		
		this.workingV.setTo(this.thrust * dtfac, 0);
		this.workingV.rotate(this.heading);
		this.velocity.add(this.workingV);
		this.speed = this.velocity.length();
		if(this.speed > this.maxSpeed) this.velocity.setLength(this.speed);
		
		this.vertSpeed = Phaser.Math.Clamp(this.vertSpeed + this.vertThrust * dtfac, -this.maxVertSpeed, this.maxVertSpeed);
		this.alt += this.vertSpeed * dtfac;


		this.position.add(this.velocity);

		let damp = this.motionDamping * dtfac;
		this.angularSpeed *= (1 - 2 * damp);
		this.vertSpeed *= (1 - 10 * damp);
		if(Math.abs(this.vertSpeed) < .01) this.vertSpeed = 0;
		this.velocity.scale(1 - damp);
	}
}


