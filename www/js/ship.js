
/* this add the visuals that player-style ships uses
*/

class Ship extends ShipObject {

	constructor(scene, x, y, alt = 0, tile = "playership", scale = 1){
		super(scene, x, y, alt, tile, scale)
		this.parts = [];
		this.components = [];

		this.spriteMode = "center";
		this.renderOffY = 0;
		this.rotOff = 0;
		this.wobbleDepth = 0;
		this.leanDepth = 0;
		this.waveAltYOffset = 85;

		this.cockpitVirtBody = {x: 0, y: 0, halfWidth: 10, halfHeight: 10}
	}



	resetConfig(){
		super.resetConfig();
	}



	buildComponents(){
		this.spriteMode = "";
		this.hoistTime = 0;

		for(let comp of this.specificCfg.components){
			let visComp;
			if(comp.class){
				console.log("instantiating " + comp.class);
				visComp = eval("new " + comp.class + "(this.scene, this)");
			}
			else visComp = new Component(this.scene, this);
			this.updateObjects.push(visComp);
			let usable = Usables[comp.name];
			let vis = usable.vis;
			if(vis !== undefined) this.updateVisualObjects.push(visComp);
			else console.log("No visuals for " + comp.class);
			visComp.init(comp);

			//specific mappings
			if(0 && comp.isBow){
				this.bow = visComp;
				this.bow.body.setFrame(this.bow.vis.center.frame);
				this.parts.push(this.bow.body);

			} else if(comp.isHull){
				this.hull = visComp;
				this.hull.body.setFrame(this.hull.vis.center.frame);
				this.body = this.hull.body;
				this.cockpitVirtBody.halfWidth = this.scene.extDistCamToShip * this.body.frame.halfWidth;
				this.cockpitVirtBody.halfHeight = this.scene.extDistCamToShip * this.body.frame.halfHeight;
				this.props.hitEdges = [
					{x: -this.body.frame.halfWidth, y: 0}, 
					{x: this.body.frame.halfWidth, y: 0},
					{x: 0, y: -this.body.frame.halfHeight},
					{x: 0, y: this.body.frame.halfHeight},
				]
				this.cockpitVirtBody.hitEdges = [
					{x: -this.scene.extDistCamToShip * this.body.frame.halfWidth, y: 0}, 
					{x: this.scene.extDistCamToShip * this.body.frame.halfWidth, y: 0},
					{x: 0, y: -this.scene.extDistCamToShip * this.body.frame.halfHeight},
					{x: 0, y: this.scene.extDistCamToShip * this.body.frame.halfHeight},
				]


		
			} else if(0 && comp.isStern){
				this.stern = visComp;
				this.stern.body.setFrame(this.stern.vis.center.frame);
				this.parts.push(this.stern.body);

			} else if(0 && comp.isTransom){
				this.transom = visComp;
				this.transom.body.setFrame(this.transom.vis.center.frame);
				this.parts.push(this.transom.body);
			}

			else if(comp.class == "Cannon"){
				this.cannon = visComp;
				this.hasCannon = true;
			}

			else if(comp.class == "AirEngine") this.hasAirEngine = true;

			if(usable.isHullPart) {
				visComp.body.setFrame(visComp.vis.center.frame);
				this.parts.push(visComp);
			}

		}
	}




	setAlpha(alpha){
		this.alpha = alpha;
	}

	setOffScreen(){
		if(this.scene.viewMode == VIEWMODE_EXTERNAL) return;
		super.setOffScreen();
	}

	setOnScreen(){
		if(this.scene.viewMode == VIEWMODE_COCKPIT) return;
		super.setOnScreen();
	}

	setVisible(vis = true){
console.log("VIS: " + vis);
		for(let i=0;i<this.parts.length;i++){
			console.log(this.parts[i]);
			if(this.parts[i].body) this.parts[i].body.setVisible(vis);
		}
	}

	// setOffScreen(){
	// 	if(this.alwaysActive) return;
	// 	super.setOffScreen();
	// }


	windWaveRocking(speedFac){
		let rot = 0;
		let speedFacFlip = 1.5 - speedFac;

		if(this.alt < (this.seaLevel + 5)){
			let rockPhs = Math.sin(this.bobPhs1 + this.scene.t * .002);
			rot = speedFacFlip * .005 * this.scene.weather.waveMaxAmp * (rockPhs * this.bobFac);
		} else {
			let windMag = this.windV.lengthSq();
			rot = speedFacFlip * 333 * windMag * Math.sin(this.scene.t * .002);
		}

		return rot;
	}


	turnLean(speedFac, dir){
		let maxLean = dir * 100 * this.angularSpeed * speedFac;
		if(this.alt <= this.seaLevel) maxLean *= -.25;
		this.leanDepth += (maxLean - this.leanDepth) * .05 * this.scene.dtfac;
	}



	updateVisuals(screenX, screenY, scale, depth, rot = 0, distFac = 1){
		if(this.isPlayer && this.scene.viewMode == VIEWMODE_COCKPIT) return;
		this.depth = 0;
		this.body.setDepth(depth);
//		let headingD = this.rudderAmt; 
		let headingD = Phaser.Math.Angle.Wrap(this.heading - this.scene.Cam.heading);// - this.heading);

		let flip = Math.sign(headingD);
		let angle = Math.abs(headingD);
		this.povAngle = angle;
		this.camScale = scale;

		let dir = 1;
		let mode = "";

		if(angle < .1) mode = "center"; // was .5; .1 good for playership POV
		else if(angle < 1.400) mode = "left"; //1.4
		else if(angle < 1.5708) mode = "left";
		else if(angle < 1.74) {mode = "front"; dir = -1; }
		else if(angle < 3){ mode = "front"; dir = -1;}
		else {
			mode = "centerFront"; dir = -1;
		}
		
		let shift = Helpers.triangle(angle) * -10;


		let speedFac = this.speed / this.maxSpeed;

		// if(this.scene.Cam.following == this){
		// 	flip *= -1;			
		// 	angle *= 3;
		// 	angle = Phaser.Math.Clamp(angle, 0, .7);
		// 	//rot += angle * -flip;
		// }


		let maxWobble = this.windWaveRocking(speedFac);
		this.wobbleDepth += (maxWobble - this.wobbleDepth) * .05 * this.scene.dtfac;
		rot += this.wobbleDepth;

		this.turnLean(speedFac, dir);
		rot += this.leanDepth;

		// if(this.sailUp) rot = 0;
		// else {
		// }


		//for bobbing and other FX
//		screenY += this.renderOffY;
		rot += this.rotOff;

		let modeChange = this.spriteMode != mode ? true : false;
		let parentScale = this.scale;
		let flipScale = flip * scale;

		let changes = {
			dir, depth, flip, flipScale, rot, scale, mode, shift,
			modeChange, parentScale,
			screenX, screenY
		}

 if(this.scene.testKeyDown){
 	console.log("HEADING DIFF: " + headingD);
	console.log("ABS angle: " + angle);
	console.log("Mode: " + mode);
 }

		this.setOnScreen();

		this.spriteMode = mode;

		for(let i=0;i<this.updateVisualObjects.length; i++){
			this.updateVisualObjects[i].updateVisuals(changes);
		}
	}
}
