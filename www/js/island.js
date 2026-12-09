

class Island extends Object360 {

	constructor(scene, x, y, alt = 1, decalDistSq = 10000, tile = "roid1", scale = 1){
		super(scene, x, y, alt, tile, scale);

		this.active = false;
		this.isIsland = true;

		this.frame = "";
		this.decals = [];
		this.biomeCfg = null;
		
		this.decalDistSq = decalDistSq;
		this.showingDecals = false;
		this.showingHint = false;
		this.offsetAlt = 0;
		this.collisionRadius = .38;

		this.body.setFrame("roid1");

		Traits.canCollide(this, 0, COLLISIONS_LAND);
		this.collidesAsCylinder = 4;
	}


	setup(flip, scale){
		this.body.flipX = flip;
		this.origScale = scale;
	}

	setOnScreen(){
		super.setOnScreen();

	}


	setOffScreen(bearingDist){
		super.setOffScreen(bearingDist);
		if(this.showingDecals) this.hideDecals();
	}


	beyond(){
		this.isBeyond = true;
		if(this.showingDecals) this.hideDecals();
	}



	setFrame(type, frame, polyIndex){
		this.biomeCfg = this.scene.world.currentBiome[type][polyIndex];
		this.glowFrame = frame.replace(")", "-glow)");
		this.glowOffset = this.biomeCfg.glowOffset;
		this.glowObj = null;
		this.body.setFrame(frame);
		this.islandType = type;
		this.polyIndex = polyIndex;
		this.hasPoly = true;
		this.body.halfWidth = this.body.width * .5;
		this.body.halfHeight = this.body.height * .5;
	}

	addDecal(decal, frame, offset){
		decal.setFrame(frame);
		decal.biomeOffset = offset;
		decal.setVisible(true);
		decal.active = true;
		this.decals.push(decal);
	}


	revealDecals(){
		if(this.showingDecals) return;
		this.showingDecals = true;

		for(let i=0;i<this.decals.length;i++){
			this.decals[i].setVisible(true);
		}

}

	hideDecals(){
		this.showingDecals = false;
		for(let i=0;i<this.decals.length;i++){
			this.decals[i].setVisible(false);
		}
	}


	updateVisuals(screenX, screenY, scale, depth, rot = 0, distFac = 1, bearingDist = 0){
		if(!this.active){
			this.setOffScreen(bearingDist);
			return;
		}
		super.updateVisuals(screenX, screenY, scale, depth, rot, distFac);

		//update decals
		for(let i=0;i<this.decals.length;i++){
			let d = this.decals[i];
			d.setScale(this.body.scaleX);
			d.setPosition(screenX + d.biomeOffset.x * this.body.scaleX, screenY + d.biomeOffset.y * this.body.scaleX);
			d.setDepth(depth);

		}
		
		//hide to reveal player; distSq is < 10 * 10, player is at 10 * 10
		if(bearingDist < this.scene.distCamToShipSq){
			if(this.scene.viewMode == VIEWMODE_EXTERNAL && this.scene.Cam.checkAABB(this.scene.playerShip, this)){
				this.setAlpha(.5);
			}
		} 
		// else if(bearingDist < this.decalDistSq && !this.showingDecals) this.revealDecals();
		// else if(bearingDist > this.decalDistSq && this.showingDecals) this.hideDecals();
	}

}