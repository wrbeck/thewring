/*

all objects are thought of as being in x/y plane, looking top down, with pos X heading right, pos Y heading down
alt is the 3rd axis

we set an object that is distance of 10 world units to its full scale.

	cam is probably scene.cameras.main, or some Phaser Camera2D

*/



class Camera360 {

	constructor(scene, cam, config = {}){
		this.cycle = 0;

this.text = scene.add.text(ZEP.bounds.left + 10, ZEP.bounds.top + 10, "text", {color: "#000000"});
ZEP.toUI(this.text);
this.text.setDepth(9999999);

		let defaultConfig = {
			fov: Math.PI, //field of view, total edge to edge
			fadeInDist: 80,
			lightenDist: 50,
			horizon: 100, //distance in world (non-screen) units to horizon
		}

		for (let [key, value] of Object.entries(defaultConfig)) {
			if(typeof config[key] == "undefined"){
				config[key] = value;
			}
		}

		this.cfg = config;
		this.scene = scene;
		this.cam = cam;			
		this.heading = 0; //radians angle
		this.headingV = new Phaser.Math.Vector2();
		this.position = new Phaser.Math.Vector2();
		this.workingV = new Phaser.Math.Vector2(); //temp v for general use

		this.alt = 0;
		this.cfg.fovHalf = this.cfg.fov * .5;
		this.cfg.fovInv = Math.PI / this.cfg.fov;
		this.cfg.fovHalfInv = 1/this.cfg.fovHalf;

		this.cfg.horizonInv = 1 / this.cfg.horizon;
		this.cfg.horizonSq = this.cfg.horizon * this.cfg.horizon;
		this.cfg.horizonSqInv = 1/this.cfg.horizonSq;

		this.cfg.fadeInDistSq = this.cfg.fadeInDist * this.cfg.fadeInDist;
		this.cfg.fadeInDistSqInv = 1 / (this.cfg.horizonSq - this.cfg.fadeInDistSq);

		//multipled by the relative angle to set the screen x; see getCamDims()
		this.fovAngleMultiplier = 1;

		this.curvature = 1;
		this.maxAltCurve = 9000;
		this.maxAltCurveInv = 1/this.maxAltCurve;

		/* we track groups, "sets", of arrays that hold the things the cam checks and renders
			we track the names of these in this.sets
		*/
		this.objectSets = { "objects": []}
		this.sets = Object.keys(this.objectSets);

		//refs to objects that get checked for collisions with others; this should be
		// moving objects, vehicles, player etc, since non-moving would only collide 
		// as a result of these items moving into them
		this.collidables = [];

		this.pointer = new Phaser.Math.Vector2();
		this.getCamDims();

		this.freeCam = false;
		this.freeCamObj = new PhantomObject(this.scene, 0, 0);

		this.following = null;
		this.followAngle = 0;
		this.tracking = null;
		this.followDistance = 10;
		this.followCallback = null;
	}

	toggleFreeCam(){
		if(this.freeCam){
			this.freeCam = false;
			return;
		}
		this.freeCam = true;
		this.freeCamObj.heading = this.following.heading;
		this.freeCamObj.position.x = this.following.position.x;
		this.freeCamObj.position.y = this.following.position.y;
		this.freeCamObj.alt = this.following.alt;
	}


	meetWorld(world){
		this.world = world;
	}


	addSet(name, set = []){
		this.objectSets[name] = set;
		this.sets = Object.keys(this.objectSets);
	}


	addCollidable(obj){
		this.collidables.push(obj);
	}


	follow(obj, dist = 10, followCallback){
		this.following = obj;
		this.setFollowDist(dist);
		this.followCallback = followCallback; 
	}

	setFollowDist(dist){
		this.followDistance = dist;
		this.followDistSq = dist * dist;
	}


	track(obj){
		this.tracking = true;
	}


	getCamDims(){
		this.cam.halfWidth = this.cam.width * .5;
		this.cam.halfHeight = this.cam.height * .5;
		this.fovHalfWidth =  this.cam.halfWidth * 1.5;
		this.fovAngleMultiplier = this.cfg.fovHalfInv * this.fovHalfWidth;
	}


	/*
		all objects must have an x, y, alt and heading vector2
	*/
	add(obj, set = "objects"){
		this.objectSets[set].push(obj);
	}

	forward(amt){
		this.pointer.copy(this.headingV).normalize().scale(amt);
		this.position.add(this.pointer);
	}

	changeAlt(amt){
		this.alt += amt;
	}



	getBearing(obj){
		if(obj.fixedObj){

this.countCalc++;
			let angle = Phaser.Math.Angle.Wrap(obj.fixedAngle - this.heading);
			return {angle: angle, dist: obj.fixedDistance}
		} 

		this.pointer.copy(obj.position);
		this.pointer.subtract(this.position);
		
		//simple bounded box distancing to rule out very far objects
		if(Math.abs(this.pointer.x) > this.cfg.horizon){
			obj.beyond();
			return false;
		}
		if(Math.abs(this.pointer.y) > this.cfg.horizon){
			obj.beyond();
			return false;
		}
this.countCalc++;

		//optimize: using lengthSq to avoid a sq root
		let dist = this.pointer.lengthSq();


		//beyond view; we avoid doing the pow .5 (sq root)
		if(dist > this.cfg.horizonSq) {
			obj.beyond();
			return false;
		}

		obj.distSqToCam = dist;

		//see if  out of line of sight before bother calculating distance
		let angle = Math.atan2(this.pointer.y, this.pointer.x);
		angle = Phaser.Math.Angle.Wrap(angle - this.heading);
		return {angle: angle, dist: dist}
	}


	getHorizon(screenx, dist, alt = 0){
		let rot = 0;
		let y = 0;

		let curvature = Math.min(this.alt + (this.alt - alt), this.maxAltCurve) * this.maxAltCurveInv + dist * this.cfg.horizonSqInv;

		if(curvature > 0){
			//rot less with distance
			let distFact = dist * this.cfg.horizonSqInv;
			//curve less with distance
			let angle = (screenx - game.config.halfWidth) * .002;
			let bearingCurve = 2 - 2 * Math.sin(angle + ZEP_90);
			let amt = this.altFac + bearingCurve;
			y -= -curvature * amt * 20;
			//y -= curvature * (amt * 100 - 100);	
			rot = distFact * curvature * angle * bearingCurve * .35;
		}

		return {y: y, rot: rot}
	}




	update(t, dtfac, callObjUpdate = true){
		this.cycle++;

		if(this.freeCam) this.freeCamObj.update(t, dtfac);

//optimize: do this only when change?
		this.heading = Phaser.Math.Angle.Wrap(this.heading);
		this.headingV.x = Math.cos(this.heading);
		this.headingV.y = Math.sin(this.heading);

//		this.curvature = this.alt * .0005;//.0005;

		if(!this.freeCam && this.following){
			this.position.setTo(-this.followDistance, 0);
			this.position.rotate(this.following.heading);
			this.position.add(this.following.position);
			if(this.followCallback) this.followCallback(this, t, dtfac);
			else {
				this.heading = this.following.heading;// + this.lookAhead;
				this.alt += (this.following.alt - this.alt) * .001 * dtfac;
			}
		} else {
			this.position.setTo(-this.followDistance, 0);
			this.position.rotate(this.freeCamObj.heading);
			this.position.add(this.freeCamObj.position);
			this.heading = this.freeCamObj.heading;
			this.alt += (this.freeCamObj.alt - this.alt) * .1 * dtfac;
		}

		this.countCalc = 0;
		this.countVis = 0;

//getHorizon needs this:		this.altFac = (this.maxAltCurve - this.alt) * this.maxAltCurveInv;


		//findout the cam y position for the waterline, which is scale 1
//		let altScreenY = this.getScreenY(this.following?.seaLevel, 1) + this.following.waveAltYOffset;

		//iterate through our object sets
		for(let s=0;s<this.sets.length; s++){
			let objects = this.objectSets[this.sets[s]];

			for(let i=0;i<objects.length;i++){
				let bearing = this.getBearing(objects[i]);

				// if(bearing.dist < this.followDistSq && objects[i].collidesWith !== 0){
				// 	objects[i].setOffScreen();
				// 	continue;
				// }

				if(false === bearing){
					objects[i].setOffScreen();
					continue;
				}

				//skip if out of view
				if(bearing.angle < -this.cfg.fovHalf || bearing.angle > this.cfg.fovHalf) {
					objects[i].setOffScreen(bearing);
					continue;
				}

				// //skip if below water
				// if(objects[i] !== this.following && this.following?.submergedDepth){
				// 	if(objects[i].alt > this.following.seaLevel && objects[i].body.y > altScreenY + this.following.waveAltYOffset){
				// 		objects[i].setOffScreen(bearing);
				// 		continue;
				// 	}
				// }



				let depth = -10 * bearing.dist;//(this.cfg.horizonSq - bearing.dist);
				let distFac = 1;

				let fadeInDistSq = this.cfg.fadeInDistSq;
				let fadeInDistSqInv = this.cfg.fadeInDistSqInv;
				let horizonSq = this.cfg.horizonSq;

				if(objects[i].fadeInDistSq){
					fadeInDistSq = objects[i].fadeInDistSq;
					fadeInDistSqInv = objects[i].fadeInDistSqInv;
					horizonSq = objects[i].horizonSq;
				}


				//fading with distance
				if(objects[i].isFluid){
					distFac = 1;
				} else if(bearing.dist > fadeInDistSq){
					let a = (horizonSq - bearing.dist) * fadeInDistSqInv;
					distFac = a;

					if( a > .95) a = 1;
					else if(a < .01 ){
						objects[i].setOffScreen(bearing.dist);
						continue;
					}
					a *= a;
					//objects[i].setScale(a * objects[i].origScale);
					objects[i].setAlpha(a);
				} else {
					distFac = 1;
					if(objects[i].alpha < 1){
						objects[i].setAlpha(1);
					}
				}

				let scaleFadeIn = distFac;
				if(!objects[i].scaleWithFade) scaleFadeIn = 1;

				// if(bearing.dist > this.cfg.lightenDist){
				// 	let a = (horizonSq - bearing.dist) * fadeInDistSqInv;
				// 	distFac = a;
				// }

				//100 because we base orig scale when at dist of 10units, but distances are squared
				//this is also why  we pow .5; but we only sq root after we are sure obj is visible
//				let scale = scaleFadeIn * Math.pow((100 / Math.max(bearing.dist, objects[i].minDistanceSq)), .5); 
				let realDist = Math.sqrt(Math.max(objects[i].minDistanceSq, bearing.dist));
				let scale = scaleFadeIn * (10/realDist);
				if(scale > 3){
					objects[i].setOffScreen();
					continue;					
				}
//				let scale = scaleFadeIn * Math.pow((100 / Math.max(bearing.dist, objects[i].minDistanceSq)), .5); 

				let relAngle = bearing.angle * this.cfg.fovInv;
				let x = relAngle * this.fovAngleMultiplier + this.cam.halfWidth;
				//	let x = relAngle * this.cfg.fovHalfInv * this.cam.halfWidth + this.cam.halfWidth;
				let y = -(objects[i].alt - this.alt) * scale + this.cam.halfHeight;
//				let curv = this.getHorizon(x, bearing.dist, objects[i].alt);
//				y += curv.y;
				//if(callObjUpdate) 
				objects[i].updateVisuals(x, y, scale, depth, 0, distFac, bearing.dist, dtfac);
				if(objects[i].canCollide) this.checkCollisions(objects[i], bearing.dist);

	this.countVis++;
			}

		}

		if(this.cycle % 10 == 1){
//			this.text.setText("ALT: " + this.alt + "; " +  this.countCalc + " bearings calc'd, " + this.countVis + " visible");
		}
	}

	getScreenY(alt, scale = 1){
		let y = -(alt - this.alt) * scale + this.cam.halfHeight;
		return y;
	}


	checkCollisions(obj, distSq){
		for(let i=0;i<this.collidables.length;i++){
			let c = this.collidables[i];
			if(!c.canCollide) continue;
			if(obj == c) continue;
			//can they collide?
			if(c.collidesWith & obj.collisionGroup == 0) continue;

			//still in timeout period
			if(c.collisionTimouts[obj.collisionGroup] > this.scene.t) continue;

			let camscale = c.camScale;
			let camScaleThreshold = c.camScaleThreshold;

			if(c.isPlayer && this.scene.viewMode == VIEWMODE_COCKPIT){
				camscale = 3;
				camScaleThreshold = .3;
			}

// if(obj.distSqToCam < this.scene.distCamToShipSq){
// 	console.log("++++++++++++++++++");
// }

			if(Math.abs(obj.camScale - camscale) < camScaleThreshold){
//console.log("CHECKING")		
				let cbody = c.body;
				let frameHW = cbody.frame.halfWidth;
				let frameHH = cbody.frame.halfHeight;

				if(c.isPlayer && obj.isIsland){
					this.scene.islandNearPlayer(obj);
				}

				if(c.isPlayer && this.scene.viewMode == VIEWMODE_COCKPIT){
					cbody = {x: game.config.halfWidth, y: game.config.halfHeight}
					frameHW = c.cockpitVirtBody.halfWidth;
					frameHH = c.cockpitVirtBody.halfHeight;
				}

				//check AABB overlap
				let leftEdge = obj.body.x - obj.body.scaleX * obj.body.frame.halfWidth;
				if(cbody.x + frameHW < leftEdge) continue;
				let rightEdge =  obj.body.x + obj.body.scaleX * obj.body.frame.halfWidth;
				if(cbody.x - frameHW > rightEdge) continue;
				let topEdge = obj.body.y - obj.body.frame.halfHeight * obj.body.scaleY;
				if(cbody.y + frameHH < topEdge) continue;
				let bottomEdge = obj.body.y + obj.body.frame.halfHeight * obj.body.scaleY;
				if(cbody.y - frameHH > bottomEdge) continue;

				if(obj.hasPoly){
					let hitEdges;
					if(this.scene.viewMode == VIEWMODE_COCKPIT){
						hitEdges = c.cockpitVirtBody.hitEdges;
					} else hitEdges= c.props.hitEdges;
					this.checkPolyCollision(c, cbody, hitEdges, obj);
				}
//TODO: IMPLIMENT non poly  collision
					
 				continue;
 			}
		}
	}


	checkAABB(c, obj){
		//check AABB overlap
		let leftEdge = obj.body.x - obj.body.scaleX * obj.body.frame.halfWidth;
		if(c.body.x + c.body.frame.halfWidth < leftEdge) return false;
		let rightEdge =  obj.body.x + obj.body.scaleX * obj.body.frame.halfWidth;
		if(c.body.x - c.body.frame.halfWidth > rightEdge) return false;
		let topEdge = obj.body.y - obj.body.frame.halfHeight * obj.body.scaleY;
		if(c.body.y + c.body.frame.halfHeight < topEdge) return false;
		let bottomEdge = obj.body.y + obj.body.frame.halfHeight * obj.body.scaleY;
		if(c.body.y - c.body.frame.halfHeight > bottomEdge) return false;

		return true;
	}



	checkPolyCollision(c, cbody, hitEdges, obj){

console.log("POLY^+_^+_^ CHECK")
		let poly = this.world.polys[obj.islandType][obj.polyIndex];

		//now check for pixel alpha
		for(let i=0;i< hitEdges.length; i++){
			// so distance + edge offset
			let ctox = cbody.x + hitEdges[i].x;
			let ctoy = cbody.y + hitEdges[i].y;
			let x = ctox - obj.body.x;
			let y = ctoy - obj.body.y;
			let scaleInv = 1/obj.body.scaleX;
			x *= scaleInv;
			y *= scaleInv;
			if(obj.body.flipX) x *= -1;

			if(poly.contains(x, y)){

				console.log("POLY COLLISION camscale: " + obj.camScale);
				console.log(obj.collisionGroup);
				c.collisionTimouts[obj.collisionGroup] = this.scene.t + ZEP.collisionGraceTims[obj.collisionGroup];
				c.collidedWith(obj, ctox, ctoy);

				return;
				// this.scene.paused = true;
				// this.scene.gr.fillStyle(0xFF00FF, 1.0);

				// this.scene.gr.fillRect(x * obj.body.scaleX + obj.body.x, y * obj.body.scaleX + obj.body.y, 2, 2);
			}
		}

	}
	
	checkCylinderCollision(c, obj){
		let dx = c.position.x - obj.position.x;
		let dy = c.position.y - obj.position.y;

		let radiusSum = obj.collisionRadius + c.collisionRadius;
		let radiusSq = radiusSum * radiusSum;

		let distSq = dx * dx + dy * dy;
		// //just use spheres
		// if(obj.collidesAsCylinder === false){
		// 	let dz = c.alt - obj.alt;
		// 	distSq += dz * dz;
		// }
		// //check box alt vs height
		// else {
		// 	if(c.alt > (obj.collidesAsCylinder + obj.alt)) continue;
		// 	if(c.alt < (obj.alt - obj.collidesAsCylinder)) continue;
		// }

		if(distSq < radiusSq){
			//also check flat distance using relative scales sent from cam
			if(Math.abs(obj.camScale - c.camScale) < c.camScaleThreshold){

//CALCULATE L/R offset and send to obj as collision
				c.collidedWith(obj);

				console.log(distSq);

				console.log(obj.camScale + " vs. " + c.camScale);
				
			}
		}
	}

}

