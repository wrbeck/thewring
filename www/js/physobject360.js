
class PhysObject360 extends Object360 {

	constructor(scene, x, y, alt = 1, tile = "cloud", scale = 1){
		super(scene, x, y, alt, tile, scale);
		this.velocity = new Phaser.Math.Vector2();
		this.vertSpeed = 0;
		this.cyclicAccel = 0;
		this.workingV = new Phaser.Math.Vector2();
		this.workingV3 = new Phaser.Math.Vector3();
		this.vertVel = 0;
		this.grav = 1;
		this.bound = false;
		this.bobs = false;
		this.bobFac = 0;
		this.bobPhs1 = 0;
		this.bobPhs2 = 0;
		this.onSea = false;
		this.submergedDepth = 0;

		this.props = {
			airDragMaxSpeed: 5,
			seaDragMaxSpeed: 1,
			vertAccel: .25,
			maxVertSpeed: 300,
			hullDepth: 50,
			buoyancy: 2,
			airEqualization: false,
			seaEqualization: false
		}
		this.airEqualization = false;
		this.seaEqualization = false;

		// this.airDragMaxSpeedInv = 1/ this.props.airDragMaxSpeed;
		// this.seaDragMaxSpeedInv = 1/ this.props.seaDragMaxSpeed;
		this.hullDepthInv = 1/this.props.hullDepth;
		this.vertAccelFac = 1/ this.props.maxVertSpeed;
	}

	stop(){
		this.velocity.set(0,0,0);
		this.vertVel = 0;
	}

	bind(){
		this.bound = true;
	}

	unbind(){
		this.bound = false;
	}

	bounce(amt = .1){
		this.velocity.negate();
		this.velocity.scale(amt);
	}


	applyForce(vec3){
		//dont assume vec, just assume obj with x, y, z
		this.velocity.x += vec3.x;
		this.velocity.y += vec3.y;
		this.cyclicAccel += vec3.z * ZEP.worldToAlt;
	}

	bob(t){
		let x = this.position.x * this.scene.weather.waveLength;
		let y = this.position.y * this.scene.weather.waveLength;
		this.bobPhs1 = this.scene.weather.modPhase + x;
		this.bobPhs2 = this.scene.weather.wavePhaseX + this.scene.weather.wavePhaseY + y;
		this.bobFac = Math.sin(this.bobPhs1) * Math.sin(this.bobPhs2);
		return this.bobFac * this.scene.weather.waveMaxAmp;
	}



	calcDrag(dtfac){
		let dragFac = this.scene.environment.airDragFac;
		if(this.submergedDepth) dragFac = this.scene.environment.seaDragFac;

		let dir = Math.sign(this.speed);
		let mag = Math.abs(this.speed);
		let drag = dragFac * mag * dir * this.scene.environment.vertToHorzDragFac;

		this.dragV.copy(this.velocity);
		this.dragV.setLength(-drag * dtfac);
		this.velocity.add(this.dragV);
	}


	calcVerticality(t, dtfac){
		let accel = this.cyclicAccel;

		let gravity = this.scene.environment.gravity;
		let dragSpeedMax = this.props.airDragMaxSpeed;
		let dragFac = this.scene.environment.airDragFac;


		if(this.airEqualization){
			gravity = 0;
			buoyancy = 0;
		}

		// acceleration from the environment
		accel += gravity * dtfac;

		//figure out speed relative to max possible as factor 0-1
		let dir = Math.sign(this.vertSpeed);
		let mag = Math.abs(this.vertSpeed);
		
		// let speedRatio = this.vertSpeed * dragSpeedInv;
		// dragFac *= Math.pow(speedRatio, 1);
		let drag = dragFac * mag * dir;
		this.vertSpeed -= drag * dtfac;

		this.vertSpeed += accel * dtfac;

		this.vertSpeed = Phaser.Math.Clamp(this.vertSpeed, -dragSpeedMax, dragSpeedMax);		

		this.alt += this.vertSpeed * dtfac;
	}



	update(t, dtfac, cycle){
		super.update(t, dtfac, cycle);
		if(!this.active) return;
		if(this.bound) return;
		this.cyclicAccel = 0;
		this.position.x += this.velocity.x * dtfac;
		this.position.y += this.velocity.y * dtfac;
		this.calcVerticality(t, dtfac);
	}

	getVecBodyToThis(body){
		this.workingV3.set(this.position.x, this.position.y, this.alt * ZEP.altToWorld);
		this.workingV3.x -= body.position.x;
		this.workingV3.y -= body.position.y;
		this.workingV3.z -= body.alt * ZEP.altToWorld;
	}


	getDistVec(body){
		this.workingV3.set(body.position.x, body.position.y, body.alt * ZEP.altToWorld);
		this.workingV3.x -= this.position.x;
		this.workingV3.y -= this.position.y;
		this.workingV3.z -= this.alt * ZEP.altToWorld;
	}

	


	constrainToBody(body, extendLen){
		this.getVecBodyToThis(body);
		//check head constraint
		let len = Math.sqrt(this.workingV3.x * this.workingV3.x + this.workingV3.y * this.workingV3.y + this.workingV3.z * this.workingV3.z);
		if(len > extendLen){
			let ratio = extendLen / len;
			this.workingV3.x *= ratio; this.workingV3.y *= ratio; this.workingV3.z *= ratio;
			this.setPosition(this.workingV3.x + body.position.x, this.workingV3.y + body.position.y, this.workingV3.z * ZEP.worldToAlt + body.alt);
			this.workingV3.set(body.position.x, body.position.y, body.alt * ZEP.altToWorld);
			this.workingV3.x -=  this.position.x;
			this.workingV3.y -=  this.position.y;
			this.workingV3.z -=  this.alt * ZEP.altToWorld;
			return true;
		}
		return false;
	}

}

