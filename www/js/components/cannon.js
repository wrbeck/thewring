

class Cannon extends Component {
	constructor(scene, parent){
		super(scene, parent);

		this.cursorMaxLen = 400;
		this.cursorMaxLenInv = 1/this.cursorMaxLen;
		this.power = .075;
		this.heading = 0; //relative to parent's heading being 0
		this.inclination = 0;
		this.workingV = new Phaser.Math.Vector2();
		this.pointer = new Phaser.Math.Vector2();
	}



	update(t, dtfac){
		/*
			imagine a circle around the cannon (ship bow):
			if the cursor is dead center, that's a shot dead ahead
			if the cursor is far right, that's a shot on the horizon 90 degrees starboard of the bow
			if the cursor is center hi above ship, ths a shot directly ahead and up
		*/

		//first, determine angle above/below horizon by interpreting cursor relative to ship
		this.workingV.copy(this.scene.pointerV);
		this.workingV.subtract(this.parent.body);
		let y = Phaser.Math.Clamp(this.workingV.y, - this.cursorMaxLen, this.cursorMaxLen);
		this.inclination = -y * this.cursorMaxLenInv * 1.5708;

		let x = this.workingV.x;
		x = Phaser.Math.Clamp(x, -this.cursorMaxLen, this.cursorMaxLen);
		this.heading = 1.5708 * x * this.cursorMaxLenInv;
	}

	getImpulse(force, sensitivity, fixAngle = false){
		force *= this.power;
		let alt = Phaser.Math.Clamp(this.inclination * sensitivity * 4, 0, 20);
		let angle = this.parent.heading + this.heading;
		if(fixAngle !== false){
			let sign = Math.sign(this.heading);
			angle = this.parent.heading + sign * fixAngle;
		}
		return  {x: force * Math.cos(angle), y: force * Math.sin(angle), z: force * alt}
	}


	updateVisuals(mode, flip, scale, rot){
		super.updateVisuals(mode, flip, scale, rot);
		this.body.rotation = rot + this.heading;
	}	

}