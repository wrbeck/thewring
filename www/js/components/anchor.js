
class Anchor {
	constructor(scene, parent){
		this.scene = scene;
		this.parent = parent;
		this.active = false;


		this.launched = false;
		this.retracting = false;
		this.attached = false;

		this.maxLength = 2;
		this.maxLengthInv = 1/this.maxLength;
		this.angle = 0;

		this.workingV = new Phaser.Math.Vector2();
		this.workingV3 = new Phaser.Math.Vector3();

		this.pointCnt = 100;
		this.rope = scene.add.graphics();//scene.add.rope(0, 0, "sprites", "tools (chain)", this.pointCnt, true);
		this.rope.setVisible(false);
		ZEP.toAction(this.rope);
		this.points = [];
		this.ptGrav = .1;

		this.head = new PhysObject360(scene, 0, 0, 1, "tools (grapple)");//scene.add.image(0, 0, "sprites", "tools (grapple)");
		this.head.grav = -.001;
		this.head.setVisible(false);

		Traits.canCollide(this.head, COLLISIONS_LAND + COLLISIONS_FLOTSAM + COLLISIONS_ENEMIES, 0);
		this.head.camScaleThreshold = .2;
		this.head.isAnchor = true;
		this.scene.Cam.add(this.head);
		this.scene.Cam.addCollidable(this.head);
		this.head.canCollide = false;
		this.head.collidedWith = (obj) => {
			this.attachTo(obj);
		}
		this.head.ship = parent;
		
		this.head.updateVisuals = function updateVisuals(screenX, screenY, scale, depth){
			this.body.setDepth(depth);
			this.body.setScale(scale * this.origScale);
			this.camScale = scale;
			this.body.setPosition(screenX, screenY);
			this.setOnScreen();

			this.workingV.copy(this.body);
			this.workingV.x -= this.ship.body.x;
			this.workingV.y -= this.ship.body.y;
			this.body.rotation = Math.atan2(this.workingV.y, this.workingV.x);
			this.prevScreenX = screenX;
			this.prevScreenY = screenY;
		}

		this.target = null;

		this.debris = scene.add.particles(0, 0, 'sprites', {
            frame: [ 'tools (debris)' ],
            lifespan: 1000,
            speed: { min: 2, max: 30 },
            scale: { start: 0.8, end: .4 },
			alpha: {start: 1, end: 0},
            gravityY: 200,
            blendMode: 'NORMAL',
            emitting: false
        });
		ZEP.toAction(this.debris);

	}

	fire(force){
		if(this.launched){
			if(!this.attached) this.reset();
			else {
				this.release();
				return;
			}
		}

		this.reset();

		this.launched = true;
		this.waitFrames = 3;
		this.extendLen = this.maxLength;

		this.points = [];

		this.updatePos();
		
		this.head.setPosition(this.parent.position.x, this.parent.position.y, this.parent.alt);

		this.head.applyForce(force);

		this.rope.setVisible(true);
		this.head.setVisible(true);
		this.active = true;
		this.head.active = true;

	}

	// THIS IS A COLLISION
	attachTo(obj){
		if(this.retracting) return;
		if(this.attached) return;
		this.debris.setPosition(this.head.body.x, this.head.body.y);
		this.debris.setDepth(this.head.body.depth -1);
		this.debris.explode(16);
		this.head.body.setFrame("tools (grappleStuck)");
		this.twangDepth = .5;
		this.twangSteady = -1;
		this.twangPhaseStep = Math.PI/this.points.length;

		//find ideal tight points
		let last = this.points.length -1;
		let line = new Phaser.Geom.Line(this.points[0].x, this.points[0].y, this.points[last].x, this.points[last].y);
		this.idealPoints = line.getPoints(this.points.length);

		this.target = obj;
		if(this.parent.attachTo(this.head)){
			//the anchor has the collisions trait and this flag
			this.head.canCollide = false;
			this.head.bind();
			this.attached = true;
			return;
		}
	}

	//only if it had been attached
	release(){
		if(!this.attached) return;
		if(this.parent.releaseAnchor()){
			this.head.unbind();
			this.attached = false;
			this.target = null;
			this.retract();
		}
	}

	retract(){
		if(this.retracting) return;
		this.head.canCollide = false;
		this.retracting = true;
	}


	reset(){
		this.rope.setVisible(false);
		this.head.setVisible(false);
		this.head.stop();
		this.launched = false;
		this.active = false;
		this.retracting = false;
		this.attached = false;
		this.head.canCollide = false;
	}

	updatePos(x, y){
		this.rope.setPosition(this.parent.body.x, this.parent.body.y);
		this.rope.setDepth(this.parent.body.depth -1);
	}

	update(t, dtfac){

		if(!this.active) return;

		if(this.attached){
			this.rope.clear();
			this.rope.lineStyle(1, 0x000000);
			this.rope.moveTo(this.points[0].x, this.points[0].y);

			for(let i=0;i<this.points.length;i++){
				this.workingV.copy(this.points[i]);
				this.workingV.lerp(this.idealPoints[i], .01 * dtfac);	
				this.points[i].x = this.workingV.x;
				this.points[i].y = this.workingV.y + Math.sin(i * this.twangPhaseStep) * this.twangDepth;			
				this.rope.lineTo(this.points[i].x, this.points[i].y);
			}
			this.rope.lineTo(this.head.prevScreenX - this.rope.x, this.head.prevScreenY - this.rope.y);
			this.rope.strokePath();
			this.rope.closePath();


			if(this.twangSteady > -1){
				this.twangDepth = Math.sin(this.twangSteady) * .05 + .05;
				this.twangSteady += .01 * dtfac;
			} else {
				this.twangDepth += (0 - this.twangDepth) * .01 * dtfac;
				if(this.twangDepth < .001) this.twangSteady = 0;
			}
			
			return;
		}

		if(!this.launched) return;

		if(this.head.constrainToBody(this.parent, this.extendLen)){
			if(!this.retracting) this.head.bounce(.02);
			// constrainToBody uses workingV3 to calc opposite force
			this.head.workingV3.z = 0;
			this.head.workingV3.scale(dtfac * .001);
			this.head.applyForce(this.head.workingV3);
			
			this.retract();
		}

		if(this.retracting){
			if(this.extendLen > 0){
				this.extendLen -= .002 * dtfac;
			} else {
				this.reset();
			}
		}

		this.updatePos();

		if(this.waitFrames){
			this.waitFrames--;
			return;
		}

		this.points.push({x: this.head.prevScreenX - this.rope.x, y: this.head.prevScreenY - this.rope.y});
		if(this.points.length > 300){
			this.points.shift();
		}
		this.rope.clear();
		this.rope.lineStyle(1, 0x000000);
		this.rope.moveTo(this.points[0].x, this.points[0].y);
		for(let i=0;i<this.points.length;i++){
			this.rope.lineTo(this.points[i].x, this.points[i].y);
			//phs on the points;
			this.workingV.copy(this.points[i]);
			//use dist: more dist, more grav drop
			let lenSq = this.workingV.lengthSq();
			//but also more dist, more restore toward ship
			this.workingV.negate().scale(.01 * dtfac);
			this.points[i].y += this.ptGrav * dtfac * lenSq * .0001;
			this.points[i].x += this.workingV.x;
			this.points[i].y += this.workingV.y;			
		}
		this.rope.strokePath();
		this.rope.closePath();

		//once long enough, collision allowed
		if(this.points.length > 4) this.head.canCollide = true;
	}
}



