class Object360 {
		
	/*
		x, y, are starting world coords
		alt is world coord, + is up, - down
		scale is how much to scale sprite at dist of 10 units from cam
	*/
	constructor(scene, x, y, alt = 1, tile = "cloud", scale = 1, animated = false){
		this.scene = scene;
		this.position = new Phaser.Math.Vector2(x, y); //world coords
		this.alt = alt;
		this.frame = tile;
		this.farFrame = null;
		this.heading = 0;

		this.scale = scale;
		this.scaleWithFade = true;
		this.origScale = scale;
		this.camScale = 1;
		this.camScaleInv = 1;
		this.prevScreenX = 0;
		this.prevScreenY = 0;
		this.alpha = 1; //track alpha for all elements

		//distance below which camera will not increase scale; this is the 1:1 scale
		this.minDistance = 0;
		this.minDistanceSq = this.minDistance * this.minDistance;
		this.distSqToCam = 0;

		//flags
		this.offScreen = false;
		this.isBeyond = true; //beyond camera horizon

		this.updates = true;
		this.updateFunctions = [];
		this.updateObjects = [];


		this.addBody(tile, animated);
	}


	addBody(tile, animated){
		if(animated){
			this.body = this.scene.add.sprite(0, 0, "sprites", tile);
		} else {
			this.body = this.scene.add.image(0,0, "sprites", tile);//rectangle(0, 0, 80, h, 0xffffff);

		}
		ZEP.toAction(this.body);
		this.body.setScale(this.scale);
	}

	play(animationCfg){
		this.body.play(animationCfg);
	}


	setMinDistance(d){
		this.minDistance = d;
		this.minDistanceSq = this.minDistance * this.minDistance;
	}

	setFarFrame(frame){
		this.farFrame = frame;
	}

	setFrame(frame){
		this.body.setFrame(frame);
	}

	setOnScreen(){
		if(!this.offScreen) return;
		this.offScreen = false;
		this.setVisible(true);
		this.isBeyond = false;
	}

	setOffScreen(){
		if(this.offScreen) return;
		this.offScreen = true;
		this.setVisible(false);
	}

	//call when obj is beyond horizon of camera
	beyond(){
		this.isBeyond = true;
	}

	setPosition(x, y, alt){
		this.position.setTo(x, y);
		this.alt = alt;
	}

	setAlpha(alpha){
		this.alpha = alpha;
		this.body.alpha = alpha;
	}

	setScale(scl){
		this.body.setScale(scl * this.origScale);
	}

	setVisible(vis = true){
		this.body.setVisible(vis);
	}

	updateVisuals(screenX, screenY, scale, depth, rot = 0, distFac = 1){
		// if(scale < .08 && this.farFrame != null) this.body.setFrame(this.farFrame);
		// else this.body.setFrame(this.frame);
		this.body.setDepth(depth);
		this.body.rotation = rot;
		this.setScale(scale);
		this.camScale = scale;
		this.body.setPosition(screenX, screenY);
		this.setOnScreen();
		this.prevScreenX = screenX;
		this.prevScreenY = screenY;
	}

	updateOthers(t, dtfac, cycle){
		for(let i=0;i<this.updateFunctions.length; i++){
			this[this.updateFunctions[i]](t, dtfac, cycle);
		}

		for(let i=0;i<this.updateObjects.length; i++){
			this.updateObjects[i].update(t, dtfac, cycle);
		}
	}

	
	update(t, dtfac, cycle){
		if(this.offScreen) return false;

		this.updateOthers(t, dtfac, cycle);
	}
}







class Object360Horizon extends Object360 {
	constructor(scene, angle, y, alt = 1, distance, tile = "cloud", scale = 1){
		super(scene, 0, 0, alt, tile, scale);
		this.fixedScreenY = y;
		this.fixedObj = true;
		this.fixedAngle = angle;
		this.fixedDistance = distance;
		this.dispYFactor = 0;
		this.fixedDepth = false;
	}

	setFixedDepth(depth){
		this.fixedDepth = depth;
		this.body.setDepth(depth);
	}

	updateVisuals(screenX, screenY, scale, depth, rot){
		this.body.rotation = rot;
		this.body.setPosition(screenX, this.fixedScreenY + this.dispYFactor * screenY);
		this.setOnScreen();
	}
}